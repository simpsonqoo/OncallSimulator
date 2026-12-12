// 執行醫囑：確認、追問缺的欄位（pending）、劑量和途徑的安全反問、套用效果、排程報告。
// actions 只管「做了會發生什麼」；對錯和分數之後由 evaluation 讀 state.done 裡記下的事實判斷。
import { pick, fill, say, formatDose, formatRate } from "./reply.js";
import { applyEffect, schedule, runEffects, compare, isDone, matches, advance, takeDue } from "./state.js";
import { labResult, studyResult, formatLab, labFlag, answerExam, noteVitals } from "./answers.js";
import { fieldPlan, evalDose } from "./levels.js";
import { onExecute, onDiscontinue } from "./evaluation.js";
import { modeSetting, unsatisfiedFirst } from "./phases.js";

// 病例沒寫回覆時，這些醫囑直接報目前的狀態（量 vital signs 就報數值）
const STATE_REPORT_ORDERS = { nurse_vital_signs: "vitals" };

/** 病例內不會回來的報告（labs.<id>.turnaround: "never"）排在這個事件數：永遠不會到期，但右邊欄列為「等報告」、可以 DC */
export const NEVER_DUE = 1e9;

/** 護理師講的名稱：xlsx「口語名稱」欄（Kalimate、K）→ 標準名稱 */
export const orderName = (ctx, id) => ctx.lex.orderInfo.get(id)?.spoken || ctx.lex.orderInfo.get(id)?.name || id;

/** 醫囑 id 或 "history:主題"、"exam:主題" 的顯示名稱（提示、決策點提問、回饋用） */
export function refLabel(ctx, ref) {
  if (ref === "wait") return "等報告";
  if (ref.startsWith("history:") || ref.startsWith("exam:")) return ctx.topicLabels.get(ref) || ref.slice(ref.indexOf(":") + 1);
  return orderName(ctx, ref);
}

/** 只留醫囑本身的欄位（追問時存起來，回答後併回去） */
function orderFields(item) {
  const o = {};
  for (const k of ["dose", "route", "rate", "freq", "target", "from_class"]) if (item[k] !== undefined) o[k] = item[k];
  return o;
}

/**
 * 設一個追問。已經有追問在等時排隊，等前一個回答完再問。
 * p：{ asking: confirm|dose|route|rate, kind, id, item, flags, question, via, unit, proposed }
 */
export function ask(ctx, st, out, p) {
  st.seq += 1;
  p.seq = st.seq;
  if (st.pending) { st.pending_queue.push(p); return; }
  openPending(st, out, p);
}

export function openPending(st, out, p, prefix = "") {
  st.pending = p;
  say(st, out, prefix + p.question);
  out.events.push({ type: "ask", asking: p.asking, id: p.id });
}

/** 使用者拒絕或取消正在等的追問 */
export function rejectPending(ctx, st, out) {
  const p = st.pending;
  st.pending = null;
  out.trace.pending_resolved = { id: p.id, asking: p.asking, kind: p.kind || null, result: "rejected" };
  const name = p.label || orderName(ctx, p.id); // label：提議的是藥物種類時（opening.offer_class）的名稱
  // 護理師說「劑量偏少，確定嗎？」→「不要」：重新問劑量；途徑同理
  if (p.kind === "below_range") {
    const item = { ...p.item }; delete item.dose;
    return ask(ctx, st, out, { asking: "dose", id: p.id, item, flags: { ...p.flags }, question: pick(ctx, st, "ask_dose", { name }) });
  }
  if (p.kind === "wrong_route") {
    const item = { ...p.item }; delete item.route;
    return ask(ctx, st, out, { asking: "route", id: p.id, item, flags: { ...p.flags }, question: pick(ctx, st, "ask_route", { name }) });
  }
  out.trace.cancelled.push(p.id);
  say(st, out, pick(ctx, st, "cancelled", { name }));
}

/**
 * 停止、取消醫囑（「DC insulin」「取消 K」「EKG 不用了」）。不算一件事。
 * - 還在排隊等追問：拿掉，不會再問
 * - 報告還沒回來的檢驗、影像：取消。紀錄從 state.done 移到 state.discontinued，評分、提示、步驟都當成沒做；
 *   已經靠它完成的搭配、追蹤重新打開；順序規則的 before 被取消、after 已經做過 → 順序錯誤（evaluation.onDiscontinue）
 * - 已經做完（給了藥、報告出來了）：沒辦法取消，之後不再追加
 * - 沒開過：先不用
 */
export function discontinue(ctx, st, out, id) {
  const qi = st.pending_queue.findIndex((p) => p.id === id);
  if (qi !== -1) {
    st.pending_queue.splice(qi, 1);
    out.trace.cancelled.push(id);
    say(st, out, pick(ctx, st, "cancelled", { name: orderName(ctx, id) }));
    return;
  }
  const all = st.done[id] || [];
  const pre = st.scheduled.find((x) => x.type === "lab" && x.source === id && x.preordered);
  if (!all.length && pre) {
    // 開場前已經送出的檢驗（initial_state.pending_labs）：取消報告，沒有執行紀錄要拿掉
    st.scheduled = st.scheduled.filter((x) => x !== pre);
    (st.discontinued ||= []).push({ id, turn: st.turn, n: st.n_actions, ordered: { turn: 0, n: 0 }, preordered: true });
    out.trace.discontinued = [...(out.trace.discontinued || []), id];
    say(st, out, pick(ctx, st, "dc_cancelled", { name: orderName(ctx, id) }));
    return;
  }
  if (!all.length) { say(st, out, pick(ctx, st, "negated", { name: orderName(ctx, id) })); return; }
  const base = all.at(-1).alias_of || id; // 用等同的寫法開的（alias_of）：取消的是它等同的醫囑
  const name = orderName(ctx, base);
  const s = [...st.scheduled].reverse().find((x) => (x.type === "lab" || x.type === "study") && x.source === base);
  if (!s) { say(st, out, pick(ctx, st, "dc_already", { name })); return; }

  st.scheduled = st.scheduled.filter((x) => x !== s);
  const recs = st.done[base] || [];
  const rec = recs.find((r) => r.n === s.rec_n) || recs.at(-1);
  const removed = [];
  for (const [k, rs] of Object.entries(st.done)) {
    const left = rs.filter((r) => !(k === base ? r === rec : r.alias_of === base && r.n === rec.n));
    if (left.length < rs.length) removed.push(k);
    if (left.length) st.done[k] = left; else delete st.done[k];
  }
  (st.discontinued ||= []).push({ id: base, turn: st.turn, n: st.n_actions, ordered: { turn: rec.turn, n: rec.n } });
  out.trace.discontinued = [...(out.trace.discontinued || []), base];
  reopenWatches(st, base);
  for (const k of removed) onDiscontinue(ctx, st, k); // 順序規則：DC 掉的 before 等於沒做，已經做過的 after 重新判斷
  say(st, out, pick(ctx, st, "dc_cancelled", { name }));
}

/** 取消的醫囑已經沒有其他紀錄：靠它完成的搭配、追蹤改回還沒完成（期限在訊息結束時照常檢查） */
function reopenWatches(st, id) {
  if (st.done[id]) return;
  for (const w of st.watches) {
    if (!w.got.includes(id)) continue;
    w.got = w.got.filter((x) => x !== id);
    if (w.status === "met") { w.status = "open"; delete w.met_turn; delete w.met_n; }
  }
}

/** 處理一個醫囑（比對器的 order 項目，或 Clerk 種類對應出來的醫囑） */
export function handleOrder(ctx, st, out, item0) {
  let item = orderFields(item0);
  let id = item0.id;
  let flags = { missing: [], auto: [], confirmed: [] };
  let via = null;

  // 正在追問同一個醫囑：把先前的欄位和已確認的事併進來
  if (st.pending && st.pending.id === id) {
    const p = st.pending;
    st.pending = null;
    item = { ...p.item, ...item };
    flags = JSON.parse(JSON.stringify(p.flags));
    if (p.asking === "confirm") flags.confirmed.push(p.kind);
    via = p.via || null;
    out.trace.pending_resolved = { id, asking: p.asking, kind: p.kind || null, result: "answered" };
  }
  const ok = (k) => flags.confirmed.includes(k);
  let action = ctx.caseData.actions?.[id] || null;
  let name = orderName(ctx, id);

  // 打錯字（模糊比對）：先確認
  if (item0.confirm && !ok("typo")) {
    return ask(ctx, st, out, { asking: "confirm", kind: "typo", id, item, flags, question: pick(ctx, st, "confirm_typo", { name }) });
  }
  // 會診、通報已經聯絡過：先問要不要再聯絡一次（不要就不執行；講別的事也不再追問）。alias 看的是它等同的醫囑
  const effId = action?.alias_of || id;
  if (st.done[effId] && ctx.lex.orderInfo.get(effId)?.category === "會診與通報" && !ok("repeat")) {
    return ask(ctx, st, out, { asking: "confirm", kind: "repeat", id: effId, via: action?.alias_of ? id : via, item, flags, no_reask: true,
      question: pick(ctx, st, "confirm_repeat_consult", { name: orderName(ctx, effId) }) });
  }
  // alias_of：等同另一個醫囑。有自己的回覆時（例如「緊急洗腎要先會診腎臟科，我幫你聯絡嗎？」）先確認
  if (action?.alias_of) {
    const target = action.alias_of;
    if (action.reply && !ok("alias")) {
      return ask(ctx, st, out, { asking: "confirm", kind: "alias", id: target, via: id, item, flags, question: fill(action.reply, st, { name }) });
    }
    via = id;
    id = target;
    action = ctx.caseData.actions?.[id] || null;
    name = orderName(ctx, id);
  }
  // 醫囑的前提（actions.<id>.requires）：例如還沒做關節穿刺就送關節液檢驗。不執行、不算一件事
  if (action?.requires && !matches(action.requires.when, st)) {
    out.trace.blocked = [...(out.trace.blocked || []), { id, reason: "requires" }];
    say(st, out, fill(action.requires.reply, st, { name }));
    return;
  }
  // 開場前已經送出、報告還沒回來的檢驗（initial_state.pending_labs）：再開一次時護理師說已經在跑，不執行
  const pre = id.startsWith("lab_") && st.scheduled.find((x) => x.type === "lab" && x.source === id && x.preordered);
  if (pre) {
    out.trace.blocked = [...(out.trace.blocked || []), { id, reason: "preordered" }];
    say(st, out, pre.reorder_reply ? fill(pre.reorder_reply, st, { name })
      : ctx.replies.lab_already_pending ? pick(ctx, st, "lab_already_pending", { name }) : `${name} 已經抽了，報告還在跑。`);
    return;
  }
  // 危險醫囑：護理師先反問，確認後才執行
  if (action?.confirm_required && !ok("confirm_required")) {
    return ask(ctx, st, out, { asking: "confirm", kind: "confirm_required", id, item, flags, question: fill(action.reply, st, { name }) });
  }
  // 要指定對象的醫囑（停藥）
  if (action?.targets && !item.target) {
    say(st, out, pick(ctx, st, "ask_target"));
    return;
  }

  // 補齊欄位
  const plan = fieldPlan(ctx, st.level, id, action, item);
  item = plan.item;
  for (const m of plan.missing) if (!flags.missing.includes(m)) flags.missing.push(m);
  for (const a of plan.auto) if (!flags.auto.includes(a)) flags.auto.push(a);
  const base = { id, item, flags, via };

  // 劑量：只講數字時推單位；換算不了就請使用者講單位
  let doseEval = null;
  if (action?.dose && item.dose && !item.dose_standard) {
    doseEval = evalDose(action.dose, item.dose);
    if (doseEval.status === "unit_unclear") {
      const it = { ...item }; delete it.dose;
      return ask(ctx, st, out, { ...base, item: it, asking: "dose", question: pick(ctx, st, "ask_dose_unit", { name, value: item.dose.value }) });
    }
    if (!item.dose.unit) item.dose = { ...item.dose, unit: doseEval.unit };
  }
  if (plan.ask) {
    const question = plan.ask.reply ? fill(plan.ask.reply, st, { name }) : pick(ctx, st, `ask_${plan.ask.asking}`, { name });
    const p = { ...base, asking: plan.ask.asking, question };
    if (plan.ask.asking === "dose" && action?.dose?.unit) p.unit = null; // 單位交給 evalDose 推，不預設
    return ask(ctx, st, out, p);
  }
  // 劑量偏低：護理師的安全反問（兩種模式都有）
  if (doseEval?.status === "below" && action.dose.below_range_reply && !ok("below_range")) {
    return ask(ctx, st, out, { ...base, asking: "confirm", kind: "below_range", question: fill(action.dose.below_range_reply, st, { name }) });
  }
  // 途徑錯誤或不是病例接受的途徑：先反問
  let routeEval = null;
  if (action?.route && item.route) {
    const accept = action.route.accept || [];
    routeEval = accept.includes(item.route) ? "ok" : "not_accepted";
    if (routeEval !== "ok" && !ok("wrong_route")) {
      const w = action.route.wrong?.[item.route];
      const question = w?.reply
        ? fill(w.reply, st, { name })
        : pick(ctx, st, "wrong_route_generic", { name, value: item.route, options: accept.join("、") });
      return ask(ctx, st, out, { ...base, asking: "confirm", kind: "wrong_route", question });
    }
  }
  execute(ctx, st, out, { id, item, flags, via, action, doseEval, routeEval });
}

/** 真正執行：算一件事、記錄、回覆、效果、報告 */
function execute(ctx, st, out, { id, item, flags, via, action, doseEval, routeEval }) {
  advance(ctx, st);
  const rec = {
    turn: st.turn, n: st.n_actions,
    dose: item.dose || null, dose_standard: !!item.dose_standard, route: item.route || null, rate: item.rate || null,
    freq: item.freq || null, target: item.target || null, from_class: item.from_class || null,
    dose_eval: doseEval, route_eval: routeEval,
    missing: flags.missing, auto: flags.auto, confirmed: flags.confirmed, via,
  };
  (st.done[id] ||= []).push(rec);
  if (via) (st.done[via] ||= []).push({ ...rec, alias_of: id });
  out.trace.executed.push({ id, ...rec });
  onExecute(ctx, st, out, id, rec, action); // 評分：禁忌、順序、搭配、追蹤、劑量、途徑（在效果之前，applies_if 看執行當下的狀態）

  // 回覆
  const name = orderName(ctx, id);
  let text = null;
  if (action?.targets && item.target) text = action.targets[item.target]?.reply || null;
  else if (!action?.confirm_required) text = action?.reply || null; // confirm_required 的 reply 是反問那句
  const vars = {
    name,
    dose: item.dose ? formatDose(item.dose) : item.dose_standard ? "標準劑量" : "",
    route: item.route || "",
    rate: formatRate(item.rate),
  };
  if (text) say(st, out, fill(text, st, vars).replace(/\s{2,}/g, " "));
  else if (STATE_REPORT_ORDERS[id]) say(st, out, answerExam(ctx, STATE_REPORT_ORDERS[id], st).text);
  else say(st, out, pick(ctx, st, id.startsWith("lab_") ? "lab_sent" : id.startsWith("img_") ? "study_ordered" : "order_done", vars));
  if (STATE_REPORT_ORDERS[id] === "vitals") noteVitals(st, out); // 量了 vital signs：右邊欄更新
  if (action?.feedback) {
    out.trace.feedback.push({ id, text: action.feedback });
    // 教學模式：第一次做這個醫囑時馬上講解；正式模式留到回饋（scoring.js 的 action_feedback）
    if (modeSetting(ctx, st, "immediate_feedback") && st.done[id].length === 1) {
      out.events.push({ type: "explain", source: "action", ref: id, label: name, text: action.feedback });
    }
  }

  // 效果：沒寫 after_actions 立即生效，有寫的排程
  const effects = [...(action?.effects || []), ...(flags.confirmed.includes("confirm_required") ? action?.if_confirmed?.effects || [] : [])];
  runEffects(st, out, effects, id);
  // 沒有搭配的醫囑時，幾件事之後病情變化（例如 insulin 沒給 D50W → 低血糖）
  const rw = action?.requires_with;
  if (rw && (!rw.condition || compare(rw.condition, st)) && !isDone(st, rw.item)) {
    schedule(st, { due: st.n_actions + rw.if_missing_after_actions, type: "requires_with", item: rw.item, consequence: rw.consequence, nurse: rw.nurse_event, source: id });
  }
  // 檢驗、影像：開單當下取值，報告依事件數回來
  // turnaround "never"：病例內不會回來（例如 cortisol 明天才發、培養要 1–3 天），不會到期，右邊欄一直列為「等報告」
  // on_result：報告回來時套用的效果（例如 Gram stain 回來才設旗標換階段），開單時一起存進排程
  if (id.startsWith("lab_")) {
    const { on_result, ...r } = labResult(ctx, id, st);
    schedule(st, { due: r.never ? NEVER_DUE : st.n_actions + r.delay, type: "lab", result: r, source: id, rec_n: rec.n,
      ...(r.never ? { never: true } : {}), ...(on_result ? { on_result } : {}) });
  } else if (id.startsWith("img_")) {
    const { on_result, ...r } = studyResult(ctx, id, st);
    schedule(st, { due: st.n_actions + r.delay, type: "study", result: r, source: id, rec_n: rec.n, ...(on_result ? { on_result } : {}) });
  }
}

/**
 * 還沒回來的報告，依「現在能不能直接看」分三類（「看報告」按鈕用）：
 * - ready：值班時等得到，可以直接看
 * - running：開場前已經送出的（pending_labs），第一優先還沒做完之前不能提早看。「等 CBC 才給抗生素」是陷阱，不能用按鈕繞過
 * - never：病例內不會回來（培養、明天才發的檢驗）
 */
export function reportStatus(ctx, st) {
  const r = { ready: [], running: [], never: [] };
  const firstOpen = !!st.phase && unsatisfiedFirst(ctx, st).length > 0;
  for (const s of st.scheduled) {
    if (s.type !== "lab" && s.type !== "study") continue;
    r[s.never ? "never" : s.preordered && firstOpen ? "running" : "ready"].push(s);
  }
  return r;
}

/**
 * 「看報告」：等得到的報告改成現在到期，接著由 processDue 照平常的方式出報告（含 on_result）。
 * 不算一件事、不扣延誤額度；藥效、病情變化的排程不動。數值是開單當時取的，不會變
 */
export function releaseReports(ctx, st, out) {
  const { ready, running, never } = reportStatus(ctx, st);
  const names = (list) => [...new Set(list.map((s) => s.result.name))].join("、");
  if (ready.length) {
    // 敘事時間（只用來顯示）前進到最後一份報告出來的時候
    st.clock_min += Math.max(...ready.map((s) => s.due - st.n_actions)) * (ctx.config.pacing.narrative_minutes_per_action ?? 1);
    for (const s of ready) s.due = st.n_actions;
  }
  out.trace.released = ready.map((s) => s.source);
  if (running.length) say(st, out, pick(ctx, st, "reports_running", { name: names(running) }));
  if (never.length) say(st, out, pick(ctx, st, "reports_never", { name: names(never) }));
  if (!ready.length && !running.length && !never.length) say(st, out, pick(ctx, st, "reports_none"));
}

/** 處理到期的排程：效果、搭配檢查、報告 */
export function processDue(ctx, st, out) {
  for (const s of takeDue(st)) {
    if (s.type === "effect") {
      if (!matches(s.effect.when, st)) { out.trace.fired.push({ type: "effect", source: s.source, due: s.due, changes: [], skipped: "when" }); continue; }
      const changes = applyEffect(st, s.effect);
      out.trace.fired.push({ type: "effect", source: s.source, due: s.due, changes });
      if (s.effect.nurse) say(st, out, fill(s.effect.nurse, st));
      else if (s.effect.narrative) (out.narratives ||= []).push(s.effect.narrative); // 主動回報 vital signs 時當開頭（step.js autoVitals）
    } else if (s.type === "requires_with") {
      if (isDone(st, s.item)) continue;
      const changes = applyEffect(st, s.consequence);
      out.trace.fired.push({ type: "requires_with", source: s.source, missing: s.item, due: s.due, changes });
      if (s.nurse) say(st, out, fill(s.nurse, st));
    } else if (s.type === "lab") {
      const r = s.result;
      const text = formatLab(r, pick(ctx, st, "lab_normal"));
      out.events.push({ type: "lab", id: r.id, name: r.name, value: r.value, unit: r.unit, ref: r.ref, flag: labFlag(r.value, r.ref), text, ...(r.image ? { image: r.image } : {}) });
      out.trace.fired.push({ type: "lab", source: s.source, due: s.due, value: r.value });
      if (r.delay > 0) say(st, out, pick(ctx, st, "lab_back", { name: r.name, report: text }));
      runEffects(st, out, s.on_result, `result:${s.source}`);
    } else if (s.type === "study") {
      const r = s.result;
      const report = r.report || pick(ctx, st, "study_normal");
      if (r.delay > 0) say(st, out, pick(ctx, st, "study_back", { name: r.name }));
      out.events.push({ type: "study", id: r.id, name: r.name, image: r.image, report, choices: r.choices, state: r.state });
      if (r.choices) st.open_choices[r.id] = r.state;
      out.trace.fired.push({ type: "study", source: s.source, due: s.due, state: r.state });
      runEffects(st, out, s.on_result, `result:${s.source}`);
    }
  }
}
