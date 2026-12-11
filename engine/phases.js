// 階段與延誤額度（不計時）。規格見 docs/pacing.md、config/pacing.json。
// - 階段轉換是事件驅動：每做完一件事就檢查 next，一直檢查到穩定
// - 當前階段還有第一優先沒做時，每件事依「急迫程度 × 相關程度」扣額度
// - 同一則訊息做到了第一優先，整則訊息都不扣
// - 額度用完：依第一優先的嚴重度和模式，套用 escalation、強制進入下一階段、結束或暫停
import { matches, applyEffect } from "./state.js";
import { say, fill } from "./reply.js";
import { stepFor, stepSatisfied, maxSeverity } from "./steps.js";
import { onPhaseLeave, onDelayExhausted } from "./evaluation.js";

export function phaseDef(ctx, id) {
  const p = (ctx.caseData.phases || []).find((x) => x.id === id);
  if (!p) throw new Error(`phases 沒有 ${id}`);
  return p;
}

export function modeSetting(ctx, st, key) {
  const o = ctx.caseData.modes?.[st.mode];
  if (o && o[key] !== undefined) return o[key];
  return ctx.config.modes[st.mode][key];
}

function defaultBudget(ctx, p) {
  if (p.budget !== undefined) return p.budget;
  return ctx.config.pacing.urgency_levels[p.urgency]?.budget ?? null;
}

/** 進入階段：額度補滿、延誤次數歸零、記錄（回饋的時間軸用） */
export function enterPhase(ctx, st, out, id, how = "next") {
  const p = phaseDef(ctx, id);
  const from = st.phase;
  if (from) onPhaseLeave(ctx, st, phaseDef(ctx, from), how);
  st.phase = id;
  st.budget_max = defaultBudget(ctx, p);
  st.budget = st.budget_max;
  st.phase_delay = 0;
  st.phase_log.push({ phase: id, from, how, turn: st.turn, n: st.n_actions });
  if (out) out.trace.phase_changes.push({ from, to: id, how });
}

/** 當前階段還沒做到的第一優先步驟 */
export function unsatisfiedFirst(ctx, st) {
  const p = phaseDef(ctx, st.phase);
  return (p.first || []).map((id) => stepFor(ctx, id, st.level)).filter((s) => !stepSatisfied(s, st));
}

/** 依 next 轉換階段，直到穩定（例如先給了 calcium 才做 EKG，會直接跳過 p2） */
export function checkTransitions(ctx, st, out) {
  for (let guard = 0; guard < 20; guard++) {
    const p = phaseDef(ctx, st.phase);
    const nx = (p.next || []).find((n) => matches(n.when, st));
    if (!nx) return;
    enterPhase(ctx, st, out, nx.to, "next");
  }
  throw new Error("階段轉換超過 20 次，可能是 next 條件互相循環");
}

/** 一件事的相關程度：free、focused、relevant、non_urgent（docs/pacing.md 第二節） */
export function relevanceOf(ctx, st, act) {
  const pc = ctx.config.pacing;
  const p = phaseDef(ctx, st.phase);
  const focused = new Set(p.focused || []);
  const relevant = new Set(ctx.caseData.relevance?.relevant || []);
  if (act.kind === "wait") return "non_urgent";
  if (act.kind === "order") {
    const id = act.id;
    if (pc.free.order_ids.includes(id) || pc.free.order_id_prefixes.some((x) => id.startsWith(x))) return "free";
    if (focused.has(id)) return "focused";
    if (relevant.has(id) || ctx.evaluationOrders.has(id)) return "relevant";
    return pc.default_relevance.orders_not_in_case === "non_urgent" ? "non_urgent" : "relevant";
  }
  // 病史、理學檢查：問的主題或回答用的主題，有一個在清單裡就算
  if (act.kind === "exam" && pc.free.exam_topics_from_state && ctx.examFromState.has(act.id)) return "free";
  const keys = [`${act.kind}:${act.id}`];
  if (act.answered_by && !["_default", "state"].includes(act.answered_by)) keys.push(`${act.kind}:${act.answered_by}`);
  for (const m of act.merged || []) keys.push(`${act.kind}:${m}`); // 父主題合併子主題回答：子主題有一個在清單裡就算
  if (keys.some((k) => focused.has(k))) return "focused";
  if (keys.some((k) => relevant.has(k))) return "relevant";
  return pc.default_relevance[act.kind] || "non_urgent";
}

export function costOf(ctx, st, relevance) {
  const p = phaseDef(ctx, st.phase);
  return ctx.config.pacing.weights[p.urgency]?.[relevance] ?? 0;
}

/**
 * 一則訊息處理完：套用延誤、處理額度用完。
 * msg.deductions：[{ phase, act, relevance, cost }]；msg.firstDone：這則訊息做到了第一優先
 */
export function applyMessageDelays(ctx, st, out, msg) {
  if (msg.firstDone) {
    for (const d of msg.deductions) out.trace.delays.push({ ...d, applied: false, why: "同一則訊息做到了第一優先" });
    return;
  }
  for (const d of msg.deductions) {
    if (d.phase !== st.phase || st.budget === null) { out.trace.delays.push({ ...d, applied: false, why: "階段已經改變或額度不限" }); continue; }
    if (d.cost === "exhaust") st.budget = 0;
    else st.budget -= d.cost;
    st.phase_delay += 1;
    const rec = { ...d, applied: true, budget_after: st.budget };
    st.delays.push({ ...rec, turn: st.turn });
    out.trace.delays.push(rec);
  }
  if (st.budget !== null && st.budget <= 0 && msg.deductions.some((d) => d.phase === st.phase)) exhaust(ctx, st, out);
}

/** 額度用完（docs/pacing.md「額度用完時」） */
function exhaust(ctx, st, out) {
  const p = phaseDef(ctx, st.phase);
  const missing = unsatisfiedFirst(ctx, st);
  if (!missing.length) return;
  const severity = maxSeverity(missing.map((s) => s.severity));
  const k = st.escalation_count[p.id] || 0;
  st.escalation_count[p.id] = k + 1;
  const esc = (p.escalation || [])[Math.min(k, (p.escalation || []).length - 1)] || null;
  const rec = { phase: p.id, steps: missing.map((s) => s.id), severity, escalation: esc ? Math.min(k, p.escalation.length - 1) : null, turn: st.turn, n: st.n_actions };
  st.exhaustions.push(rec);
  onDelayExhausted(ctx, st, missing);
  out.trace.exhausted.push(rec);

  // 病情變化（when 不成立就不套用，例如 calcium 已經給了，心跳就不會再往下掉；額度一樣算用完）
  if (esc && matches(esc.when, st)) {
    for (const e of esc.effects || []) out.trace.changes.push({ source: `escalation:${p.id}`, changes: applyEffect(st, e) });
    if (esc.nurse) say(st, out, fill(esc.nurse, st));
  }
  const failure = esc?.outcome === "failure" && matches(esc.when, st);
  if (failure) {
    st.ended = { reason: "failure", phase: p.id, turn: st.turn, n: st.n_actions };
    return;
  }
  if (severity === "critical") {
    if (modeSetting(ctx, st, "on_critical") === "end") {
      st.ended = { reason: "critical_delay", phase: p.id, steps: rec.steps, turn: st.turn, n: st.n_actions };
      return;
    }
    // 教學模式：暫停，讓使用者選擇退回（回到這則訊息之前）或繼續
    st.paused = { reason: "critical_delay", phase: p.id, steps: rec.steps, undo_keep: st.turn - 1 };
    out.events.push({ type: "pause", reason: "critical_delay", steps: rec.steps, explanation: missing.map((s) => s.explanation).filter(Boolean), items: stepItems(missing), undo_keep: st.turn - 1 });
  } else if (modeSetting(ctx, st, "immediate_feedback")) {
    out.events.push({ type: "flag", severity, steps: rec.steps, explanation: missing.map((s) => s.explanation).filter(Boolean), items: stepItems(missing) });
  }

  // 第一優先沒做完就不會進入下一個階段，只會留在這裡越來越糟（escalation 的 return_to 是退回前面的階段）
  if (esc?.return_to) enterPhase(ctx, st, out, esc.return_to, "escalation");
  else st.budget = st.budget_max; // 同一階段：額度補滿，再用完就觸發下一段
  checkTransitions(ctx, st, out);
}

/** 額度用完時沒做的第一優先，給事件逐項顯示（格式同 evaluation.findingItem） */
const stepItems = (steps) => steps.map((s) => ({ key: `step:${s.id}`, severity: s.severity, label: s.label || s.id, explanation: s.explanation || "" }));

/** 教學模式暫停後選「繼續」：因為延誤暫停的，額度補滿 */
export function resume(ctx, st) {
  const reason = st.paused?.reason;
  st.paused = null;
  if (reason === "critical_delay") st.budget = st.budget_max; // 做錯事暫停的不補額度
}
