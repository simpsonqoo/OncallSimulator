// 從範本挑一句並填入數值。
// 輪替：每種回覆第一次用到時，用種子亂數決定起點，之後依序輪流（確定性，可以重播）。
import { nextRandom } from "./rng.js";
import { getPath } from "./state.js";

/** 從 lexicon/nurse_replies.json 挑一句 */
export function pick(ctx, st, key, vars = {}) {
  const list = ctx.replies[key];
  if (!list || !list.length) throw new Error(`nurse_replies.json 沒有 ${key}`);
  let c = st.reply_counters[key];
  if (!c) {
    const [r, next] = nextRandom(st.rng);
    st.rng = next;
    c = st.reply_counters[key] = { offset: Math.floor(r * list.length), n: 0 };
  }
  const text = list[(c.offset + c.n) % list.length];
  c.n += 1;
  return fill(text, st, vars);
}

/**
 * 不輪替、不改 state 的回覆（session 層的提示、退回用：它們不是重播的輸入，不能動到 rng 和輪替計數）
 */
export function fixedReply(ctx, key, vars = {}) {
  const list = ctx.replies[key];
  if (!list || !list.length) throw new Error(`nurse_replies.json 沒有 ${key}`);
  return list[0].replace(/\{([A-Za-z_][\w.]*)\}/g, (m, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m));
}

/** 把 {name}、{dose}、{glucose}、{vitals.HR} 這類變數換成值。vars 優先，再找病人狀態 */
export function fill(text, st, vars = {}) {
  return text.replace(/\{([A-Za-z_][\w.]*)\}/g, (m, k) => {
    if (vars[k] !== undefined && vars[k] !== null) return String(vars[k]);
    const v = getPath(st.vars, k);
    return v === undefined || v === null ? m : String(v);
  });
}

export function formatDose(dose) {
  if (!dose) return "";
  return dose.unit ? `${dose.value} ${dose.unit}` : String(dose.value);
}

export function formatRate(rate) {
  if (!rate) return "";
  if (rate.minutes) return `${rate.minutes} 分鐘`;
  if (rate.hours) return `${rate.hours} 小時`;
  if (rate.unit) return `${rate.value} ${rate.unit}`;
  return rate.term || "";
}

/** 加一句話到輸出。護理師講的話記在 last_nurse，給「再說一次」用 */
export function say(st, out, text, speaker = "nurse") {
  out.events.push({ type: "say", speaker, text });
  if (speaker === "nurse") st.last_nurse = text;
}
