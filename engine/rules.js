// 劇情事件（case.rules）和結束條件（case.endpoints）。每則訊息處理完之後檢查。
import { matches, applyEffect } from "./state.js";
import { say, fill } from "./reply.js";
import { ask } from "./orders.js";

const SPEAKERS = { 護理師: "nurse", 總醫師: "senior", 學長: "senior", 病人: "patient", 家屬: "family" };

export function runRules(ctx, st, out) {
  for (const r of ctx.caseData.rules || []) {
    if (st.ended) return;
    if (r.modes && !r.modes.includes(st.mode)) continue;
    if (r.once !== false && st.fired_rules.includes(r.id)) continue;
    if (!matches(r.when, st)) continue;
    st.fired_rules.push(r.id);
    st.rule_log.push({ id: r.id, turn: st.turn, n: st.n_actions, points: r.points ?? null });
    out.trace.rules_fired.push(r.id);
    for (const e of r.effects || []) out.trace.changes.push({ source: `rule:${r.id}`, changes: applyEffect(st, e) });
    const text = r.nurse ?? r.message;
    const speaker = r.nurse ? "nurse" : SPEAKERS[r.speaker] || "nurse";
    if (text) {
      if (r.offer) {
        // 護理師提議某個醫囑（誘答）：回答「好」就是開這個醫囑；講別的事提議就失效，不會再問
        ask(ctx, st, out, { asking: "confirm", kind: "offer", id: r.offer, item: {}, flags: { missing: [], auto: [], confirmed: [] }, question: fill(text, st), no_reask: true });
      } else say(st, out, fill(text, st), speaker);
    }
    if (r.outcome === "failure") st.ended = { reason: "failure", rule: r.id, turn: st.turn, n: st.n_actions };
  }
}

/**
 * 結束條件：
 * - success.when 成立，而且條件裡的醫囑排程中的效果都已經生效（護理師說「K 降下來了」時，病情要真的降下來）
 *   → 護理師問診斷，使用者可以繼續處理到說「結束」
 * - max_actions：安全上限
 */
export function checkEndpoints(ctx, st, out) {
  const ep = ctx.caseData.endpoints || {};
  if (!st.ended && ep.max_actions && st.n_actions >= ep.max_actions) {
    st.ended = { reason: "max_actions", turn: st.turn, n: st.n_actions };
    return;
  }
  const s = ep.success;
  if (!s || st.success || st.ended || !matches(s.when, st)) return;
  const sources = new Set([...(s.when.done || []), ...(s.when.any_done || [])]);
  if (st.scheduled.some((x) => x.type === "effect" && sources.has(x.source))) return;
  st.success = { turn: st.turn, n: st.n_actions };
  out.trace.success = true;
  const text = fill(s.nurse || ctx.caseData.diagnosis?.prompt || "目前的診斷是什麼？", st);
  if ((s.then || []).includes("ask_diagnosis")) {
    ask(ctx, st, out, { asking: "diagnosis", id: null, item: {}, flags: {}, question: text, no_reask: true });
  } else say(st, out, text);
}
