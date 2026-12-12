// 評分：做的當下就判斷的部分。規格見 docs/evaluation.md、config/evaluation.json。
// 判斷結果寫進 state（findings、watches、bonus_log），重播時一起重算，退回時自動抹掉。
// 結束時才判斷的部分（必要步驟、at_end 禁忌、還沒到期的搭配和追蹤、診斷）在 scoring.js。
//
// 呼叫點（都在 step.js、orders.js、phases.js）：
//   onExecute    執行一個醫囑之後：禁忌、順序（暫定）、搭配和追蹤的 watch、劑量／途徑／速度／醫囑不完整
//   onExam       做了理學檢查之後：禁忌（trigger 寫 exam:主題，例如嗜中性球低下做肛門指診）
//   onDiscontinue  DC 掉報告還沒回來的檢驗、影像：順序規則的 before 重新判斷
//   onClassOnly  PGY、R 只寫藥物種類
//   afterAction  每則訊息處理完：搭配和追蹤超過期限（同一則訊息裡寫的一起算）
//   onDelayExhausted  額度用完：沒做的第一優先步驟各記一筆
//   onPhaseLeave 離開階段：first_bonus
//   endMessage   一則訊息結束：確定順序錯誤、設定 watch 的期限、依模式處理新的錯誤（結束、暫停、標示）
import { stepFor, stepSatisfied } from "./steps.js";
import { matches, compare } from "./state.js";
import { levelConfig } from "./levels.js";

export const SEVERITY_RANK = { note: 0, minor: 1, major: 2, critical: 3 };

const name = (ctx, id) => ctx.lex.orderInfo.get(id)?.spoken || ctx.lex.orderInfo.get(id)?.name || id;
const ev = (ctx) => ctx.caseData.evaluation || {};
const classDefault = (ctx, key) => ctx.config.evaluation.class_defaults[key]?.severity ?? null;

/** evaluation 的 order、paired、follow_up、prohibited 套用 by_level 之後的嚴重度和分數 */
export function ruleFor(ctx, rule, kind, level) {
  const o = rule.by_level?.[level] || {};
  const key = kind === "prohibited" ? rule.class : kind;
  return {
    ...rule,
    severity: o.severity || rule.severity || classDefault(ctx, key),
    points: o.points ?? rule.points ?? 0,
    penalty: rule.penalty ?? 0,
  };
}

/** 沒有寫分數的錯誤用 config 的預設扣分 */
export function defaultPoints(ctx, severity) {
  return ctx.config.evaluation.default_points?.[severity] ?? 0;
}

/**
 * 記一筆錯誤。key 相同的只記一次（同一個步驟、同一條規則、同一個醫囑的同一個欄位）
 * f：{ key, kind, ref, severity, points, label, explanation, detail, via }
 */
export function addFinding(ctx, st, f) {
  if (!f.severity) return null;
  if (st.findings.some((x) => x.key === f.key)) return null;
  const rec = {
    key: f.key, kind: f.kind, ref: f.ref, severity: f.severity,
    points: f.points ?? defaultPoints(ctx, f.severity),
    label: f.label || "", explanation: f.explanation || "", detail: f.detail ?? null,
    via: f.via || "action", phase: f.phase === undefined ? st.phase : f.phase, turn: st.turn, n: st.n_actions,
    undo_keep: f.undo_keep === undefined ? st.turn - 1 : f.undo_keep, // 教學模式退回到這則訊息之前（搭配、追蹤另外算）
  };
  st.findings.push(rec);
  return rec;
}

const doneAfter = (st, id, turn, n) => (st.done[id] || []).some((r) => !r.alias_of && (r.n > n || r.turn === turn));

// ── 執行醫囑

export function onExecute(ctx, st, out, id, rec, action) {
  prohibited(ctx, st, id);
  order(ctx, st, id, rec);
  watches(ctx, st, id, rec);
  orderQuality(ctx, st, id, rec, action);
}

/** 理學檢查也可能是不該做的事（prohibited 的 trigger 寫 "exam:主題"）。只看直接做的那個主題 */
export function onExam(ctx, st, topic) {
  prohibited(ctx, st, `exam:${topic}`);
}

function prohibited(ctx, st, id) {
  for (const x0 of ev(ctx).prohibited || []) {
    const t = x0.trigger || {};
    if (t.at_end) continue;
    if (![...(t.done || []), ...(t.any_done || [])].includes(id)) continue;
    if (!matches(t, st)) continue;
    const x = ruleFor(ctx, x0, "prohibited", st.level);
    addFinding(ctx, st, { key: `prohibited:${x.id}`, kind: "prohibited", ref: x.id, severity: x.severity, points: x.points, label: x.label || name(ctx, id), explanation: x.explanation });
  }
}

/**
 * 順序規則「同一則訊息」的判斷（docs/evaluation.md 第六節）：規則的 same_message，沒寫用 config 的 judging.order_same_message
 *   ok       同一則訊息裡寫到 before 就算對，不管寫的先後（預設；台灣病房同時開，護理師先抽培養再給藥）
 *   in_order 同一則訊息照寫的順序：before 寫在 after 前面才算對
 *   not_ok   before 要在更早的訊息做；同一則訊息一起下也算錯
 */
export function orderMode(ctx, o) {
  return o.same_message || ctx.config.evaluation.judging?.order_same_message || "ok";
}

/** before 的紀錄有沒有一筆「算在 after 之前」。a 是 after 那一筆的 { turn, n } */
function orderCovered(ctx, st, o, a) {
  const mode = orderMode(ctx, o);
  return o.before.some((b) => (st.done[b] || []).some((r) =>
    mode === "not_ok" ? r.turn < a.turn
      : mode === "in_order" ? r.n < a.n
        : r.n < a.n || r.turn === a.turn));
}

const orderOpen = (st, o) => !st.findings.some((f) => f.key === `order:${o.id}`) && !st.order_pending.some((p) => p.id === o.id);

/** 順序：做了 after 裡的醫囑、before 還沒有一筆算在它之前 → 暫定，訊息結束時再判斷一次（同一則訊息後面寫的 before 依 same_message） */
function order(ctx, st, id, rec) {
  for (const o0 of ev(ctx).order || []) {
    if (!o0.after.includes(id) || !orderOpen(st, o0)) continue;
    if (orderCovered(ctx, st, o0, rec)) continue;
    st.order_pending.push({ id: o0.id, after: id, turn: st.turn, n: rec.n, phase: st.phase });
  }
}

/**
 * DC 掉 before 裡的檢驗、影像（紀錄已經從 done 拿掉，等於沒做）：已經做過的 after 重新判斷，
 * 剩下的 before 沒有一筆算在它之前 → 順序錯誤（例如抽了 blood culture、給了抗生素，再把 culture DC 掉）。
 * 在 DC 的那則訊息結束時確定，退回點是 DC 那則訊息之前
 */
export function onDiscontinue(ctx, st, id) {
  for (const o0 of ev(ctx).order || []) {
    if (!o0.before.includes(id) || !orderOpen(st, o0)) continue;
    const afters = o0.after.flatMap((x) => (st.done[x] || []).filter((r) => !r.alias_of).map((r) => ({ id: x, r })));
    const bad = afters.sort((p, q) => p.r.n - q.r.n).find(({ r }) => !orderCovered(ctx, st, o0, r));
    if (bad) st.order_pending.push({ id: o0.id, after: bad.id, turn: bad.r.turn, n: bad.r.n, phase: st.phase, discontinued: id });
  }
}

/** 搭配、追蹤：第一次做到時開 watch；做到另一半時關掉 */
function watches(ctx, st, id, rec) {
  // 先看這個醫囑能不能滿足已經開著的 watch
  for (const w of st.watches) {
    if (w.status !== "open" || !w.needs.includes(id)) continue;
    w.got = [...new Set([...w.got, id])];
    if (w.needs.every((x) => w.got.includes(x))) { w.status = "met"; w.met_turn = st.turn; w.met_n = st.n_actions; }
  }
  const opened = (rid) => st.watches.some((w) => w.id === rid);
  for (const p0 of ev(ctx).paired || []) {
    if (!p0.items.includes(id) || opened(p0.id)) continue;
    const p = ruleFor(ctx, p0, "paired", st.level);
    const others = p.items.filter((x) => x !== id);
    const applies = !p.applies_if || compare(p.applies_if, st);
    const got = others.filter((x) => doneAfter(st, x, st.turn, rec.n));
    open(st, { id: p.id, kind: "paired", trigger: id, needs: others, got, applies, within: p.within_actions ?? null, rec });
  }
  for (const f0 of ev(ctx).follow_up || []) {
    if (f0.after !== id || opened(f0.id)) continue;
    const f = ruleFor(ctx, f0, "follow_up", st.level);
    const applies = !f.applies_if || compare(f.applies_if, st);
    const got = f.requires.filter((x) => (st.done[x] || []).some((r) => r.turn === st.turn)); // 同一則訊息先寫的也算
    open(st, { id: f.id, kind: "follow_up", trigger: id, needs: f.requires, got, applies, within: f.within_actions ?? null, phase_end: f.before_phase_end ? st.phase : null, rec });
  }
}

function open(st, { id, kind, trigger, needs, got, applies, within, phase_end = null, rec }) {
  const w = { id, kind, trigger, needs, got, turn: st.turn, n: rec.n, within, deadline: null, phase_end, status: applies ? "open" : "na", phase: st.phase };
  if (applies && needs.every((x) => got.includes(x))) { w.status = "met"; w.met_turn = st.turn; w.met_n = st.n_actions; }
  st.watches.push(w);
}

/** 劑量、途徑、速度、醫囑不完整（依層級，docs/levels.md 第二節） */
function orderQuality(ctx, st, id, rec, action) {
  const L = levelConfig(ctx, st.level);
  const nm = name(ctx, id);
  const de = rec.dose_eval;
  if (de && !rec.dose_standard && ["below", "above", "danger"].includes(de.status)) {
    const key = { below: "below_range", above: "above_range", danger: "danger" }[de.status];
    const severity = action?.dose?.severity_override?.[key] ?? L.dose_severity?.[key] ?? null;
    const word = { below: "劑量偏低", above: "劑量偏高", danger: "危險劑量" }[de.status];
    addFinding(ctx, st, {
      key: `dose:${id}:${de.status}`, kind: "dose", ref: id, severity, label: `${nm} ${word}`,
      explanation: action?.dose?.standard ? `標準：${action.dose.standard}` : "",
      detail: { dose: rec.dose, value: de.value, unit: de.case_unit, accept_range: action?.dose?.accept_range || null },
    });
  }
  if (rec.route_eval === "not_accepted") {
    const w = action?.route?.wrong?.[rec.route];
    addFinding(ctx, st, {
      key: `route:${id}`, kind: "route", ref: id, severity: w?.severity || classDefault(ctx, "route_not_accepted"),
      label: `${nm} 途徑錯誤（${rec.route}）`, explanation: w?.explanation || `可以接受的途徑：${(action?.route?.accept || []).join("、")}`,
      detail: { route: rec.route, accept: action?.route?.accept || [] },
    });
  }
  const r = action?.rate;
  if (r && rec.rate && !rateOk(r, rec.rate)) {
    addFinding(ctx, st, {
      key: `rate:${id}`, kind: "rate", ref: id, severity: classDefault(ctx, "rate_out_of_range"),
      label: `${nm} 給藥速度不理想`, explanation: r.standard ? `標準：${r.standard}` : "", detail: { rate: rec.rate },
    });
  }
  for (const m of rec.missing || []) {
    const c = m === "rate" ? L.rate : L[`missing_${m}`];
    if (!c?.severity) continue;
    addFinding(ctx, st, { key: `incomplete:${id}:${m}`, kind: "incomplete", ref: id, severity: c.severity, label: `${nm}：${c.label || "醫囑不完整"}`, detail: { field: m } });
  }
}

function rateOk(spec, rate) {
  if (rate.term) return (spec.accept_terms || []).some((t) => t.toLowerCase() === rate.term.toLowerCase());
  const min = rate.minutes ?? (rate.hours != null ? rate.hours * 60 : null);
  if (min != null && spec.accept_minutes) return min >= spec.accept_minutes[0] && min <= spec.accept_minutes[1];
  return true; // 病例沒寫可以接受的範圍、或寫法無法比較（mL/hr）：不判斷
}

// ── 其他呼叫點

/** PGY、R 只寫藥物種類（護理師追問是哪一個）：依層級記「醫囑不完整」 */
export function onClassOnly(ctx, st, classId) {
  st.class_only.push({ class: classId, turn: st.turn, n: st.n_actions });
  const c = levelConfig(ctx, st.level).class_only;
  const label = ctx.lex.classInfo.get(classId)?.label || classId;
  addFinding(ctx, st, { key: `class_only:${classId}`, kind: "class_only", ref: classId, severity: c?.severity || null, label: `${c?.label || "只寫藥物種類"}（${label}）` });
}

/** 每則訊息處理完：搭配、追蹤超過期限。同一則訊息寫了很多事，只要其中有另一半就不算超過 */
export function afterAction(ctx, st) {
  for (const w of st.watches) {
    if (w.status !== "open") continue;
    if (w.deadline !== null && st.n_actions > w.deadline) miss(ctx, st, w);
  }
}

/** 第 n 件事是在第幾則訊息做的（醫囑、病史、理學檢查、等報告都有記 turn 和 n） */
function turnOfN(st, n) {
  for (const recs of [...Object.values(st.done), ...Object.values(st.asked), st.waits, (st.discontinued || []).map((d) => d.ordered)]) {
    const r = recs.find((x) => x.n === n);
    if (r) return r.turn;
  }
  return null;
}

function miss(ctx, st, w, atEnd = false) {
  w.status = "missed";
  // 教學模式的退回點：期限內最後一件事之前（退回後，那一件改做另一半就來得及）
  const t = w.deadline !== null ? turnOfN(st, w.deadline) : null;
  const undoKeep = atEnd ? null : t !== null ? t - 1 : st.turn - 1;
  const rule = ruleFor(ctx, (ev(ctx)[w.kind] || []).find((x) => x.id === w.id), w.kind, st.level);
  const lacking = w.needs.filter((x) => !w.got.includes(x));
  addFinding(ctx, st, {
    key: `${w.kind}:${w.id}`, kind: w.kind, ref: w.id, severity: rule.severity, points: rule.penalty,
    label: rule.label || `${name(ctx, w.trigger)} 之後沒有${w.kind === "paired" ? "搭配" : "追蹤"} ${lacking.map((x) => name(ctx, x)).join("、")}`,
    explanation: rule.explanation, detail: { trigger: w.trigger, lacking, within: w.within, at_end: atEnd }, undo_keep: undoKeep,
  });
}

/** 結束時還開著的 watch（scoring.js 在複製的 state 上呼叫） */
export function closeWatchesAtEnd(ctx, st) {
  for (const w of st.watches) if (w.status === "open") miss(ctx, st, w, true);
}

/** 額度用完：沒做的第一優先步驟各記一筆（嚴重度用步驟自己的；扣分就是拿不到這個步驟的分數） */
export function onDelayExhausted(ctx, st, steps) {
  for (const s of steps) {
    addFinding(ctx, st, { key: `step:${s.id}`, kind: "step", ref: s.id, severity: s.severity, points: 0, label: s.label, explanation: s.explanation, via: "delay", detail: { reason: "budget_exhausted" } });
  }
}

/**
 * 離開階段（換階段之前）：before_phase_end 的追蹤到期；first_bonus。
 * 第一次進入這個階段、因為 next（第一優先做到了）離開、這段期間沒有扣過任何延誤 → 拿到加分。
 * free、focused 的事和跟第一優先寫在同一則訊息的事不扣延誤，所以不影響加分
 */
export function onPhaseLeave(ctx, st, phase, how) {
  for (const w of st.watches) if (w.status === "open" && w.phase_end === phase.id) miss(ctx, st, w); // follow_up 的 before_phase_end
  const fb = phase?.first_bonus;
  if (!fb || st.bonus_log.some((b) => b.phase === phase.id)) return;
  const visits = st.phase_log.filter((p) => p.phase === phase.id).length;
  if (visits !== 1) return;
  const step = stepFor(ctx, fb.step, st.level);
  const got = how === "next" && stepSatisfied(step, st) && !st.delays.some((d) => d.phase === phase.id);
  st.bonus_log.push({ phase: phase.id, step: fb.step, points: fb.points, got, turn: st.turn });
}

/**
 * 一則訊息結束（延誤額度處理完之後）：
 * 確定順序錯誤 → 設定 watch 的期限 → 依模式處理這則訊息新增的錯誤
 */
export function endMessage(ctx, st, out, modeSetting) {
  for (const p of st.order_pending) {
    const o0 = (ev(ctx).order || []).find((x) => x.id === p.id);
    if (orderCovered(ctx, st, o0, p)) continue; // 同一則訊息後面寫到 before（same_message 是 ok 時）
    const o = ruleFor(ctx, o0, "order", st.level);
    addFinding(ctx, st, {
      key: `order:${o.id}`, kind: "order", ref: o.id, severity: o.severity, points: o.points, phase: p.phase,
      label: o.label || `${o.after.map((x) => name(ctx, x)).join("、")} 在 ${o.before.map((x) => name(ctx, x)).join("、")} 之前`,
      explanation: o.explanation,
      detail: { after: p.after, same_message: orderMode(ctx, o0), ...(p.discontinued ? { discontinued: p.discontinued } : {}) },
    });
  }
  st.order_pending = [];
  for (const w of st.watches) if (w.status === "open" && w.deadline === null && w.within !== null) w.deadline = st.n_actions + w.within;

  const fresh = st.findings.slice(st.findings_seen).filter((f) => f.via !== "delay"); // 額度用完的由 phases.js 處理
  st.findings_seen = st.findings.length;
  if (!fresh.length) return;
  const crit = fresh.filter((f) => f.severity === "critical");
  const explain = (fs) => fs.map((f) => f.explanation || f.label).filter(Boolean);
  const items = (fs) => fs.map(findingItem);
  if (crit.length && !st.ended) {
    const ids = crit.map((f) => f.key);
    if (modeSetting(ctx, st, "on_critical") === "end") {
      st.ended = { reason: "critical_action", findings: ids, turn: st.turn, n: st.n_actions };
      out.events.push({ type: "end", reason: "critical_action", findings: ids, explanation: explain(crit), items: items(crit) });
    } else if (st.paused) {
      st.paused.findings = [...(st.paused.findings || []), ...ids];
      out.events.push({ type: "pause", reason: "critical_action", steps: [], findings: ids, explanation: explain(crit), items: items(crit), undo_keep: st.paused.undo_keep });
    } else {
      const keep = Math.min(...crit.map((f) => f.undo_keep ?? st.turn - 1));
      st.paused = { reason: "critical_action", findings: ids, undo_keep: keep };
      out.events.push({ type: "pause", reason: "critical_action", steps: [], findings: ids, explanation: explain(crit), items: items(crit), undo_keep: keep });
    }
  }
  if (modeSetting(ctx, st, "immediate_feedback")) {
    for (const f of fresh.filter((x) => x.severity === "major" || x.severity === "minor")) {
      out.events.push({ type: "flag", severity: f.severity, steps: [], findings: [f.key], label: f.label, explanation: explain([f]), items: items([f]), ...(f.severity === "major" ? { undo_keep: f.undo_keep } : {}) });
    }
  }
}

/** 事件裡每一筆錯誤的說明（介面逐項顯示） */
export function findingItem(f) {
  return { key: f.key, severity: f.severity, label: f.label || "", explanation: f.explanation || "" };
}

export function worstSeverity(findings) {
  return findings.reduce((a, f) => ((SEVERITY_RANK[f.severity] ?? -1) > (SEVERITY_RANK[a] ?? -1) ? f.severity : a), null);
}
