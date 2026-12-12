// evaluation.steps 的讀取和「做到了沒」的判斷。階段（第一優先）、之後的評分、提示共用。
// 規格見 docs/evaluation.md。
import { asked, isDone, topicRef } from "./state.js";
export { asked }; // 問過這個主題了嗎（定義在 state.js，條件判斷也要用）

/** 依層級套用 by_level 之後的步驟（class、severity、points） */
export function stepFor(ctx, id, level) {
  const s = (ctx.caseData.evaluation?.steps || []).find((x) => x.id === id);
  if (!s) throw new Error(`evaluation.steps 沒有 ${id}`);
  const o = s.by_level?.[level] || {};
  const cls = o.class || s.class;
  const severity = o.severity || s.severity || ctx.config.evaluation.class_defaults[cls]?.severity || null;
  return { ...s, class: cls, severity, points: o.points ?? s.points };
}


/** 這個醫囑每一次執行的紀錄（用等同的寫法 alias_of 開的，兩個 id 各記一筆，所以每個 id 都是一次一筆） */
const ownRecs = (st, id) => st.done[id] || [];

/**
 * 步驟做到了沒（satisfied_by 的每個條件都要成立）：
 * - any_done、done：醫囑 id，也可以寫 "history:主題"、"exam:主題"（問過、檢查過就算）
 * - asked：病史主題（沒有前綴）或 "history:主題"、"exam:主題"，全部都要
 * - done_count：{醫囑 id: N}，至少執行 N 次
 * - done_freq：{醫囑 id: [頻率]}，至少一次執行時寫了清單裡的頻率（比對器的寫法：q6h、q8h、QD、BID、continuous……）
 */
export function stepSatisfied(step, st) {
  const sb = step.satisfied_by || {};
  if (sb.any_done && !sb.any_done.some((id) => isDone(st, id))) return false;
  if (sb.done && !sb.done.every((id) => isDone(st, id))) return false;
  if (sb.flags_true && !sb.flags_true.every((f) => st.vars.flags?.[f] === true)) return false;
  if (sb.done_target) {
    const [id, target] = sb.done_target;
    if (!(st.done[id] || []).some((r) => r.target === target)) return false;
  }
  if (sb.asked && !sb.asked.every((t) => asked(st, ...topicRef(t)))) return false;
  for (const [id, n] of Object.entries(sb.done_count || {})) if (ownRecs(st, id).length < n) return false;
  for (const [id, fs] of Object.entries(sb.done_freq || {})) {
    const want = fs.map((f) => String(f).toLowerCase());
    if (!ownRecs(st, id).some((r) => r.freq && want.includes(String(r.freq).toLowerCase()))) return false;
  }
  return true;
}

const SEVERITY_RANK = { note: 0, minor: 1, major: 2, critical: 3 };
export function maxSeverity(list) {
  return list.reduce((a, b) => ((SEVERITY_RANK[b] ?? -1) > (SEVERITY_RANK[a] ?? -1) ? b : a), null);
}

/** evaluation 裡出現的所有醫囑 id（延誤額度的「相關」預設） */
export function evaluationOrders(caseData) {
  const ev = caseData.evaluation || {};
  const ids = new Set();
  const add = (x) => { for (const i of [].concat(x || [])) if (typeof i === "string" && !i.includes(":")) ids.add(i); };
  for (const s of ev.steps || []) {
    const sb = s.satisfied_by || {};
    add(sb.any_done); add(sb.done);
    if (sb.done_target) add(sb.done_target[0]);
    add(Object.keys(sb.done_count || {})); add(Object.keys(sb.done_freq || {}));
  }
  for (const o of ev.order || []) { add(o.before); add(o.after); }
  for (const p of ev.paired || []) add(p.items);
  for (const f of ev.follow_up || []) { add(f.after); add(f.requires); }
  for (const i of ev.interval || []) add(i.item);
  for (const x of ev.prohibited || []) { add(x.trigger?.done); add(x.trigger?.any_done); }
  add(ev.neutral);
  return ids;
}
