// 結果、分數、debrief。純函式：在複製的 state 上補做結束時才判斷的項目，不改原本的 state，任何時候都可以呼叫。
// 只讀 state 裡記下的事實（done、asked、phase_log、delays、exhaustions、findings、watches、bonus_log、rule_log、diagnosis……），不重算病情。
// 規格見 docs/evaluation.md、docs/pacing.md 第六節、config/evaluation.json。
import { clone, matches, compare, topicRef } from "./state.js";
import { stepFor, stepSatisfied } from "./steps.js";
import { addFinding, ruleFor, closeWatchesAtEnd, worstSeverity, SEVERITY_RANK } from "./evaluation.js";
import { phaseDef, modeSetting } from "./phases.js";
import { refLabel } from "./orders.js";
import { defaultDose, classTarget } from "./levels.js";
import { firstFeedback, mistakeIn } from "./decision.js";

const name = (ctx, id) => ctx.lex.orderInfo.get(id)?.spoken || ctx.lex.orderInfo.get(id)?.name || id;
const ev = (ctx) => ctx.caseData.evaluation || {};
const MAX_CLASSES = new Set(["immediate", "required", "conditional"]);

/** 病例提前結束（critical、失敗）：還沒到的必要步驟不判錯 */
export function cutOff(ctx, st) {
  const reasons = ctx.config.evaluation.judging?.cut_off_reasons || [];
  return !!st.ended && reasons.includes(st.ended.reason);
}

/** 結束時才判斷的項目，寫進（複製的）state */
export function finalize(ctx, st) {
  const cut = cutOff(ctx, st);
  const notJudged = [];
  for (const s0 of ev(ctx).steps || []) {
    const s = stepFor(ctx, s0.id, st.level);
    if (stepSatisfied(s, st) || st.findings.some((f) => f.key === `step:${s.id}`)) continue;
    if (s.class === "immediate") {
      // 進過這個階段、步驟沒做、額度也還沒用完就結束了（例如在 p3 直接說「結束」）
      if (!st.phase_log.some((p) => p.phase === s.deadline?.phase)) { notJudged.push(s.id); continue; }
    } else if (s.class !== "required") continue;
    if (cut) { notJudged.push(s.id); continue; }
    addFinding(ctx, st, { key: `step:${s.id}`, kind: "step", ref: s.id, severity: s.severity, points: 0, label: s.label, explanation: s.explanation, phase: null, detail: { reason: "not_done_at_end" } });
  }
  if (cut) { for (const w of st.watches) if (w.status === "open") w.status = "not_judged"; }
  else closeWatchesAtEnd(ctx, st);
  for (const x0 of ev(ctx).prohibited || []) {
    if (!x0.trigger?.at_end || !matches(x0.trigger, st, { atEnd: true })) continue;
    const x = ruleFor(ctx, x0, "prohibited", st.level);
    addFinding(ctx, st, { key: `prohibited:${x.id}`, kind: "prohibited", ref: x.id, severity: x.severity, points: x.points, label: x.label, explanation: x.explanation, phase: null });
  }
  if (st.ended?.reason === "failure" && !st.findings.some((f) => f.severity === "critical")) {
    addFinding(ctx, st, { key: "failure", kind: "failure", ref: st.ended.phase || st.ended.rule || null, severity: "critical", points: 0, label: "病例失敗", phase: st.ended.phase ?? null });
  }
  return { notJudged };
}

/** 診斷：看第一次回答（去空白、不分大小寫，比對子字串） */
function judgeDiagnosis(ctx, st) {
  const dx = ctx.caseData.diagnosis;
  if (!dx) return null;
  const ans = st.diagnosis[0]?.text ?? null;
  const norm = (s) => String(s).toLowerCase().replace(/\s+/g, "");
  const a = ans === null ? "" : norm(ans);
  // accepted_all：每一組都要出現其中一個詞（「嗜中性球低下」＋「發燒」），中間怎麼接都算
  const all = dx.accepted_all || [];
  const correct = !!ans && ((dx.accepted || []).some((t) => a.includes(norm(t)))
    || (all.length > 0 && all.every((g) => g.some((t) => a.includes(norm(t))))));
  const bonus = ans ? Object.entries(dx.bonus_terms || {}).filter(([t]) => a.includes(norm(t))).map(([term, points]) => ({ term, points })) : [];
  return { answer: ans, correct, points: correct ? dx.points || 0 : 0, max: dx.points || 0, bonus_hit: bonus, full_answer: dx.full_answer || null };
}

/**
 * 分數：滿分自動計算。建議步驟和診斷關鍵詞是額外加分，另外列，不算進百分比：
 * 加分不能補回沒做到的事，有錯誤或不理想就不會是 100%（base 是不含加分的得分）
 */
function computeScore(ctx, st, dx) {
  const items = [];
  let max = 0;
  const earn = (source, ref, label, points) => { if (points) items.push({ source, ref, label, points }); };
  for (const s0 of ev(ctx).steps || []) {
    const s = stepFor(ctx, s0.id, st.level);
    const ok = stepSatisfied(s, st) && !st.findings.some((f) => f.key === `step:${s.id}`);
    if (MAX_CLASSES.has(s.class)) {
      max += s.points || 0;
      if (ok) earn("step", s.id, s.label, s.points || 0);
    } else if (s.class === "recommended" && ok) earn("extra", s.id, s.label, s.points || 0);
  }
  for (const p of ctx.caseData.phases || []) {
    if (!p.first_bonus) continue;
    max += p.first_bonus.points || 0;
    if (st.bonus_log.some((b) => b.phase === p.id && b.got)) earn("first_bonus", p.id, p.first_bonus.desc || "第一優先加分", p.first_bonus.points);
  }
  for (const kind of ["paired", "follow_up"]) {
    for (const r0 of ev(ctx)[kind] || []) {
      const r = ruleFor(ctx, r0, kind, st.level);
      const w = st.watches.find((x) => x.id === r.id);
      if (w?.status === "na") continue; // 當下條件不成立（例如血糖已經高），這條不適用
      max += r.points || 0;
      if (w?.status === "met") earn(kind, r.id, r.label || r.id, r.points || 0);
    }
  }
  for (const f of st.findings) earn("finding", f.key, f.label, f.points || 0);
  for (const r of st.rule_log) earn("rule", r.id, r.id, r.points || 0);
  if (dx) {
    max += dx.max;
    earn("diagnosis", "diagnosis", "診斷", dx.points);
    for (const b of dx.bonus_hit) earn("extra", `diagnosis:${b.term}`, `診斷關鍵詞：${b.term}`, b.points);
  }
  const total = items.reduce((a, x) => a + x.points, 0);
  const extra = items.filter((x) => x.source === "extra").reduce((a, x) => a + x.points, 0);
  const cap = ctx.config.evaluation.score?.percent_cap ?? 100;
  const base = total - extra;
  const percent = max > 0 ? Math.max(0, Math.min(cap, Math.round((base / max) * 100))) : null;
  return { total, base, max, percent, extra, breakdown: items };
}

function resultOf(ctx, findings) {
  const sev = ctx.config.evaluation.severity;
  const worst = worstSeverity(findings.filter((f) => sev[f.severity]?.result));
  return worst ? sev[worst].result : ctx.config.evaluation.result_order[ctx.config.evaluation.result_order.length - 1];
}

/** 依 phase_log 切成每一次進入階段（同一個階段可能進入兩次，例如 calcium 效果消失回到 p2） */
function visits(ctx, st) {
  const seen = {};
  return st.phase_log.map((e, i) => {
    const p = phaseDef(ctx, e.phase);
    seen[e.phase] = (seen[e.phase] || 0) + 1;
    const next = st.phase_log[i + 1] || null;
    return {
      phase: e.phase, label: p.label, situation: p.situation,
      visit: seen[e.phase], how_entered: e.how, how_left: next?.how ?? null, turn_from: e.turn, turn_to: next?.turn ?? null, n_from: e.n, n_to: next?.n ?? null,
      urgency: p.urgency, budget_max: p.budget ?? ctx.config.pacing.urgency_levels[p.urgency]?.budget ?? null,
      first: [], actions: [], delays: [], escalations: [], findings: [], bonus: null, _i: i,
    };
  });
}

/** 一件事（第 n 件）屬於哪一次進入：進入時的件數 < n 的最後一個（讓階段轉換的那件事屬於前一個階段） */
const visitByN = (vs, n) => [...vs].reverse().find((v) => v.n_from < n) || vs[0];
/** 有階段和 turn 的紀錄（延誤、額度用完、錯誤）屬於哪一次進入 */
const visitByPhaseTurn = (vs, phase, turn) => [...vs].reverse().find((v) => v.phase === phase && v.turn_from <= turn) || null;

function actionList(ctx, st) {
  const acts = [];
  for (const [id, recs] of Object.entries(st.done)) for (const r of recs) if (!r.alias_of) acts.push({ turn: r.turn, n: r.n, kind: "order", id, label: name(ctx, id) + (r.target ? `（${r.target}）` : "") });
  // 報告回來前取消的檢驗、影像：開的時候算過一件事，時間軸照樣列，標明取消
  for (const d of st.discontinued || []) acts.push({ turn: d.ordered.turn, n: d.ordered.n, kind: "order", id: d.id, label: `${name(ctx, d.id)}（取消）`, discontinued: true });
  for (const [key, recs] of Object.entries(st.asked)) {
    const [kind, id] = [key.slice(0, key.indexOf(":")), key.slice(key.indexOf(":") + 1)];
    for (const r of recs) acts.push({ turn: r.turn, n: r.n, kind, id, label: ctx.topicLabels.get(key) || id });
  }
  for (const w of st.waits) acts.push({ turn: w.turn, n: w.n, kind: "wait", id: "wait", label: "等報告" });
  acts.sort((a, b) => a.n - b.n);
  for (const a of acts) {
    const d = st.delays.find((x) => x.turn === a.turn && x.act.id === a.id && x.act.kind === a.kind);
    a.delay = d ? { relevance: d.relevance, cost: d.cost } : null;
  }
  return acts;
}

/** 提示的使用紀錄（record.meta_log，退回不會抹掉） */
function hintSummary(ctx, record) {
  const log = (record?.meta_log || []).filter((m) => m.op === "hint" && m.step)
    .map((m) => ({ step: m.step, label: refLabel(ctx, m.step), level: m.level, at: m.at, turn: m.turn, phase: m.phase }));
  const by = new Map();
  for (const h of log) {
    const b = by.get(h.step) || { step: h.step, label: h.label, max_level: 0, count: 0 };
    b.max_level = Math.max(b.max_level, h.level);
    b.count += 1;
    by.set(h.step, b);
  }
  return { used: log.length, log, by_step: [...by.values()] };
}

/**
 * 決策點提問：每個有 decision_question 的階段一筆。
 * status：answered、pending（問了還沒回答）、not_needed（進過這個階段、沒做錯，所以沒問）、
 * not_asked（做錯了，但當時護理師在追問或暫停中，之後已經離開這個階段）、not_reached
 * via_trigger（answered、pending）：mistake 做錯之後問、before_end 說結束時還有必要步驟沒做
 * 答對率只算 first 類；multi 另外顯示答到幾項
 */
function decisionSummary(ctx, st) {
  if (!modeSetting(ctx, st, "decision_questions")) return { enabled: false, items: [], summary: null };
  const lab = (xs) => (xs || []).map((id) => ({ id, label: refLabel(ctx, id) }));
  const items = (ctx.caseData.phases || []).filter((p) => p.decision_question).map((p) => {
    const q = p.decision_question;
    const d = st.decisions.find((x) => x.phase === p.id);
    const base = { phase: p.id, label: p.label, prompt: q.prompt, qtype: q.type };
    if (!d) {
      if (st.decision?.phase === p.id) return { ...base, status: "pending", trigger: st.decision.why ?? null };
      const reached = st.phase_log.some((x) => x.phase === p.id);
      return { ...base, status: !reached ? "not_reached" : mistakeIn(ctx, st, p.id) ? "not_asked" : "not_needed" };
    }
    const fb = q.type === "multi" ? q.feedback ?? (d.correct ? q.feedback_correct : q.feedback_wrong) : firstFeedback(q, d.grade ?? (d.correct ? "correct" : "wrong"));
    return {
      ...base, status: "answered", trigger: d.why ?? null, via: d.via, answer: d.answer, texts: d.texts, recognized: lab(d.recognized), correct: d.correct, turn: d.turn,
      ...(d.grade ? { grade: d.grade } : {}),
      ...(q.type === "multi" ? { hits: lab(d.hits), missed: lab(d.missed) } : {}), feedback: fb || "",
    };
  });
  const first = items.filter((x) => x.status === "answered" && x.qtype === "first");
  const correct = first.filter((x) => x.correct).length;
  return {
    enabled: true, items,
    summary: {
      asked: items.filter((x) => x.status === "answered" || x.status === "pending").length,
      answered: items.filter((x) => x.status === "answered").length,
      first_answered: first.length, first_correct: correct, rate: first.length ? Math.round((correct / first.length) * 100) : null,
      first_acceptable: first.filter((x) => x.grade === "acceptable").length, // 已經算在 first_correct 裡（不算錯），另外列出
    },
  };
}

/** 做過、而且病例有寫 actions.feedback 的醫囑（正式模式的講解都在這裡） */
function actionFeedback(ctx, st) {
  return Object.entries(st.done).map(([id, recs]) => ({ id, recs: recs.filter((r) => !r.alias_of) }))
    .filter(({ id, recs }) => recs.length && ctx.caseData.actions?.[id]?.feedback)
    .map(({ id, recs }) => ({ id, label: name(ctx, id), text: ctx.caseData.actions[id].feedback, turn: recs[0].turn, n: recs[0].n }))
    .sort((a, b) => a.n - b.n);
}

/**
 * 回饋畫面點一筆錯誤時，正確醫囑插在哪裡：保留前 keep 筆輸入，後面接正確醫囑。挑的是「補了還算及時」的最後一個時間點，
 * 保留最多已經做的事：
 * - 第一優先步驟沒做（期限是某個階段）：離開那個階段的那則訊息之前；額度用完記錯的，用額度用完的那則訊息之前
 * - 搭配、追蹤、禁忌、劑量……：記錄時的 undo_keep（搭配和追蹤是期限內最後一件事之前）
 * - 結束時才判斷的（必要步驟沒做、結束時還開著的追蹤）：結束之前
 * 病例已經結束時，最多退到結束的那則訊息之前（不然補不了）
 */
function returnPoint(ctx, st, f) {
  const last = st.ended ? st.ended.turn - 1 : st.turn;
  let keep = f.undo_keep ?? last;
  if (f.kind === "step" && f.detail?.reason === "not_done_at_end") {
    const phase = stepFor(ctx, f.ref, st.level)?.deadline?.phase;
    const i = phase ? st.phase_log.findIndex((p) => p.phase === phase) : -1;
    keep = i >= 0 && st.phase_log[i + 1] ? st.phase_log[i + 1].turn - 1 : last;
  }
  keep = Math.max(0, Math.min(keep, last));
  return { keep };
}

/** 照病例標準寫好的醫囑項目：標準劑量、病例接受的第一個途徑、速度（有寫的才帶） */
function standardOrder(ctx, id, target = null) {
  const a = ctx.caseData.actions?.[id] || null;
  const it = { kind: "order", id };
  if (a?.dose) { it.dose = defaultDose(ctx, id, a); it.dose_standard = true; }
  if (a?.route?.accept?.length) it.route = a.route.accept[0];
  const r = a?.rate;
  if (r?.accept_terms?.length) it.rate = { term: r.accept_terms[0] };
  else if (r?.accept_minutes) it.rate = { minutes: r.accept_minutes[0] };
  if (target) it.target = target;
  return it;
}

/**
 * 回饋畫面點一筆錯誤：在 return_to.keep 插進去的正確醫囑（引擎的輸入 {t:"fix", finding, items}）。
 * 要搭配的醫囑（evaluation.paired，applies_if 看最後的狀態）一起帶上，例如 insulin 帶 D50W。
 * 沒辦法用「多下一個醫囑」改正的（禁忌、只能靠 flag 判斷的步驟）回 null
 */
function fixItems(ctx, st, f) {
  // 醫囑 id 照標準寫；"history:主題"、"exam:主題" 改成問病史、做理學檢查
  const refItem = (ref) => {
    const i = ref.indexOf(":");
    if (i > 0 && ["history", "exam"].includes(ref.slice(0, i))) { const [kind, id] = topicRef(ref); return { kind, id }; }
    return standardOrder(ctx, ref);
  };
  const orders = (ids) => ids.map(refItem);
  let items = [];
  if (f.kind === "step") {
    const sb = stepFor(ctx, f.ref, st.level).satisfied_by || {};
    if (sb.any_done?.length) items.push(refItem(sb.any_done[0]));
    items.push(...orders(sb.done || []));
    if (sb.done_target) items.push(standardOrder(ctx, sb.done_target[0], sb.done_target[1]));
    items.push(...(sb.asked || []).map((t) => { const [kind, id] = topicRef(t); return { kind, id }; }));
    // 次數：補到 N 次（每一項各執行一次）；頻率：照標準開一次，帶清單裡第一個頻率
    for (const [id, n] of Object.entries(sb.done_count || {})) {
      for (let k = (st.done[id] || []).length; k < n; k++) items.push(standardOrder(ctx, id));
    }
    for (const [id, fs] of Object.entries(sb.done_freq || {})) items.push({ ...standardOrder(ctx, id), freq: fs[0] });
  } else if (["dose", "route", "rate", "incomplete"].includes(f.kind)) {
    items = [standardOrder(ctx, f.ref)];
  } else if (f.kind === "class_only") {
    const id = classTarget(ctx, f.ref);
    if (id) items = [standardOrder(ctx, id)];
  } else if (f.kind === "paired" || f.kind === "follow_up") {
    items = orders(f.detail?.lacking || []);
  } else if (f.kind === "order") {
    items = orders((ev(ctx).order || []).find((x) => x.id === f.ref)?.before || []);
  }
  const keep = returnPoint(ctx, st, f).keep;
  const doneBy = (id) => items.some((it) => it.id === id) || (st.done[id] || []).some((r) => r.turn <= keep);
  // 醫囑的前提（actions.requires.when 的 any_done／done）在退回點還沒做：先補前提（例如先關節穿刺，再送關節液檢驗）
  for (const it of [...items]) {
    const w = it.kind === "order" ? ctx.caseData.actions?.[it.id]?.requires?.when : null;
    if (!w) continue;
    const need = [...(w.any_done?.length && !w.any_done.some(doneBy) ? [w.any_done[0]] : []), ...(w.done || []).filter((x) => !doneBy(x))];
    if (need.length) items.splice(items.indexOf(it), 0, ...need.filter((x) => !x.includes(":")).map((x) => standardOrder(ctx, x)));
  }
  for (const it of [...items]) {
    if (it.kind !== "order") continue;
    for (const p of ev(ctx).paired || []) {
      if (!p.items.includes(it.id) || (p.applies_if && !compare(p.applies_if, st))) continue;
      for (const x of p.items) if (!doneBy(x)) items.push(standardOrder(ctx, x));
    }
  }
  return items.length ? items : null;
}

/**
 * 回饋的清單：這個病例要求的每一件事，做到沒、拿幾分。介面只排版，不再判斷。
 * - key：第一優先步驟、嚴重度 critical 的必要步驟、first_bonus
 * - must：其他必要步驟、搭配、追蹤、順序、診斷
 * - avoid：不該做的事
 * - extra：建議步驟（加分）
 * key 和 must 的 points 加起來 = 滿分；got 是拿到的分數（扣分記在錯誤上，不在清單）
 * status：done、late（做了但超過時限）、missed、not_reached（這次沒遇到）、not_judged（病例提前結束）、
 * no_trigger（搭配、追蹤的前一步沒做）、skipped（建議沒做）、avoided、violated
 */
function checklist(ctx, st, dx, notJudged) {
  const out = { key: [], must: [], avoid: [], extra: [] };
  const cut = cutOff(ctx, st);
  const found = (key) => st.findings.find((f) => f.key === key);
  const push = (group, id, kind, label, status, points = 0, explanation = "") =>
    out[group].push({ id, kind, label, status, points, got: status === "done" ? points : 0, explanation: explanation || "" });
  const names = (ids, sep) => ids.map((x) => name(ctx, x)).join(sep);

  for (const s0 of ev(ctx).steps || []) {
    const s = stepFor(ctx, s0.id, st.level);
    const ok = stepSatisfied(s, st);
    const late = !!found(`step:${s.id}`);
    if (s.class === "recommended") { push("extra", s.id, "step", s.label, ok ? "done" : "skipped", s.points || 0, s.explanation); continue; }
    if (!MAX_CLASSES.has(s.class)) continue;
    const status = late ? (ok ? "late" : "missed") : ok ? "done" : cut ? "not_judged" : notJudged.includes(s.id) ? "not_reached" : "missed";
    push(s.class === "immediate" || s.severity === "critical" ? "key" : "must", s.id, "step", s.label, status, s.points || 0, s.explanation);
  }
  for (const p of ctx.caseData.phases || []) {
    if (!p.first_bonus) continue;
    const got = st.bonus_log.some((b) => b.phase === p.id && b.got);
    const reached = st.phase_log.some((x) => x.phase === p.id);
    push("key", p.id, "first_bonus", p.first_bonus.desc || "第一優先加分", got ? "done" : reached ? "missed" : cut ? "not_judged" : "not_reached", p.first_bonus.points || 0);
  }
  for (const kind of ["paired", "follow_up"]) {
    for (const r0 of ev(ctx)[kind] || []) {
      const r = ruleFor(ctx, r0, kind, st.level);
      const w = st.watches.find((x) => x.id === r.id);
      if (w?.status === "na") continue;
      const label = r.label || (kind === "paired" ? `${names(r.items, " 要搭配 ")}` : `${name(ctx, r.after)} 之後要追蹤 ${names(r.requires, "、")}`);
      const status = !w ? "no_trigger" : w.status === "met" ? "done" : w.status === "missed" ? "missed" : "not_judged";
      push("must", r.id, kind, label, status, r.points || 0, r.explanation);
    }
  }
  for (const o0 of ev(ctx).order || []) {
    const o = ruleFor(ctx, o0, "order", st.level);
    const label = o.label ? `順序：避免${o.label}` : `順序：先 ${names(o.before, " 或 ")}，再 ${names(o.after, "、")}`;
    // 順序規則是「不要做反」：後面那一步沒做就沒有順序可言，不列（列了會像是要求做那一步，例如 Kalimate）。
    // explanation 是做反時的說明，順序正確時不帶
    const violated = !!found(`order:${o.id}`);
    if (violated || o.after.some((x) => st.done[x]?.length)) push("must", o.id, "order", label, violated ? "violated" : "done", 0, violated ? o.explanation : "");
  }
  if (dx) push("must", "diagnosis", "diagnosis", "寫出正確診斷", dx.correct ? "done" : "missed", dx.max);
  for (const x0 of ev(ctx).prohibited || []) {
    const x = ruleFor(ctx, x0, "prohibited", st.level);
    if (!x.severity) continue;
    const label = x.label || names([...(x.trigger?.done || []), ...(x.trigger?.any_done || [])], "、");
    push("avoid", x.id, "prohibited", label, found(`prohibited:${x.id}`) ? "violated" : "avoided", 0, x.explanation);
  }
  return out;
}

/**
 * 結果、分數、回饋。opts.record：練習紀錄（算退回次數）
 */
export function score(ctx, st0, opts = {}) {
  const st = clone(st0);
  const { notJudged } = finalize(ctx, st);
  const dx = judgeDiagnosis(ctx, st);
  const sc = computeScore(ctx, st, dx);
  const findings = [...st.findings].sort((a, b) => (SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]) || a.turn - b.turn)
    .map((f) => {
      const return_to = returnPoint(ctx, st, f);
      const items = fixItems(ctx, st, f);
      return { ...f, return_to, fix: items ? { keep: return_to.keep, items } : null };
    });
  const result = resultOf(ctx, st.findings);

  // 依階段分組
  const vs = visits(ctx, st);
  for (const a of actionList(ctx, st)) visitByN(vs, a.n)?.actions.push(a);
  for (const d of st.delays) visitByPhaseTurn(vs, d.phase, d.turn)?.delays.push({ id: d.act.id, kind: d.act.kind, relevance: d.relevance, cost: d.cost, budget_after: d.budget_after, turn: d.turn });
  for (const x of st.exhaustions) visitByPhaseTurn(vs, x.phase, x.turn)?.escalations.push({ steps: x.steps, severity: x.severity, escalation: x.escalation, turn: x.turn });
  const atEnd = [];
  for (const f of findings) {
    const v = f.phase ? visitByPhaseTurn(vs, f.phase, f.turn) : null;
    (v ? v.findings : atEnd).push(f.key);
  }
  for (const v of vs) {
    const p = phaseDef(ctx, v.phase);
    v.first = (p.first || []).map((id) => {
      const s = stepFor(ctx, id, st.level);
      const late = st.findings.some((f) => f.key === `step:${id}` && f.phase === v.phase && f.turn >= v.turn_from && (v.turn_to === null || f.turn <= v.turn_to));
      return { step: id, label: s.label, severity: s.severity, done_by_end: stepSatisfied(s, st), late };
    });
    v.budget = { max: v.budget_max, used: v.delays.reduce((a, d) => a + (d.cost === "exhaust" ? v.budget_max || 0 : d.cost), 0), exhausted: v.escalations.length };
    const b = v.visit === 1 ? st.bonus_log.find((x) => x.phase === v.phase) : null;
    if (p.first_bonus && v.visit === 1) v.bonus = { step: p.first_bonus.step, points: p.first_bonus.points, got: !!b?.got };
    delete v._i; delete v.budget_max;
  }

  const stepStatus = (cls) => (ev(ctx).steps || []).map((s0) => stepFor(ctx, s0.id, st.level)).filter((s) => s.class === cls)
    .map((s) => ({ step: s.id, label: s.label, done: stepSatisfied(s, st), severity: s.severity, points: s.points || 0, not_judged: notJudged.includes(s.id) }));
  const levelLabel = ctx.config.levels.levels[st.level]?.label || st.level;
  const modeCfg = ctx.config.modes[st.mode] || {};
  const hints = hintSummary(ctx, opts.record);
  const decisions = decisionSummary(ctx, st);

  return {
    case: st.case, mode: st.mode, level: st.level,
    labels: { mode: modeCfg.label || st.mode, score: modeCfg.score_label || "", level: levelLabel },
    result, ended: st.ended, success: !!st.success, cut_off: cutOff(ctx, st),
    score: sc,
    findings,
    top: findings.filter((f) => f.severity === "critical"),
    checklist: checklist(ctx, st, dx, notJudged),
    phases: vs,
    at_end: atEnd,
    end_checks: { immediate: stepStatus("immediate"), required: stepStatus("required"), recommended: stepStatus("recommended"), not_judged: notJudged },
    relations: st.watches.map((w) => ({ id: w.id, kind: w.kind, trigger: w.trigger, needs: w.needs, status: w.status, turn: w.turn })),
    orders: Object.entries(st.done).flatMap(([id, recs]) => recs.filter((r) => !r.alias_of).map((r) => ({
      id, label: name(ctx, id), turn: r.turn, n: r.n, dose: r.dose, dose_standard: r.dose_standard, route: r.route, rate: r.rate,
      target: r.target, dose_eval: r.dose_eval, route_eval: r.route_eval, missing: r.missing, auto: r.auto, from_class: r.from_class,
    }))).sort((a, b) => a.n - b.n),
    // 病例內不會回來的檢驗（labs.<id>.turnaround: "never"）：抽的時候的數值，只在回饋顯示
    pending_results: st.scheduled.filter((x) => x.type === "lab" && x.never).map((x) => ({
      id: x.result.id, name: x.result.name, value: x.result.value, unit: x.result.unit, ref: x.result.ref, turn: (st.done[x.source] || []).find((r) => r.n === x.rec_n)?.turn ?? null,
    })),
    diagnosis: dx,
    choices: Object.entries(st.choices).map(([ref, c]) => ({ ref, answer: c.answer, correct: c.correct, turn: c.turn })),
    hints: hints,
    decisions,
    action_feedback: actionFeedback(ctx, st),
    counts: {
      actions: st.n_actions,
      undo: (opts.record?.meta_log || []).filter((m) => m.op === "undo" && !m.revisit && !m.reopen).length, // revisit：舊版「回到這裡補」留下的，不算退回
      reopened: (opts.record?.meta_log || []).filter((m) => m.op === "undo" && m.reopen).length, // 看過回饋後回到醫囑畫面繼續
      dose_lookups: st.dose_lookups.length,
      class_only: st.class_only.length,
      hints: hints.used,
      decisions_answered: decisions.summary?.answered ?? 0,
      decisions_correct: decisions.items.filter((x) => x.status === "answered" && x.correct).length,
    },
    teaching: ctx.caseData.debrief || null,
  };
}
