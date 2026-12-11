// 提示（只有教學模式）。規格見 docs/modes.md「提示」。
// 純函式、不改 state：提示不改變病人狀態、不扣延誤額度、不算一件事，也不是重播的輸入。
// 使用紀錄由 session 寫進 record.meta_log（{op: "hint", step, level, at, turn, phase}），退回不會抹掉。
import { matches, isDone } from "./state.js";
import { asked } from "./steps.js";
import { refLabel } from "./orders.js";
import { modeSetting } from "./phases.js";

/** 這個提示步驟做完了沒：有 done_when 用它，否則看醫囑做過、或病史／理學檢查問過（含用這個主題的答案回答） */
function stepDone(def, ref, st) {
  if (def.done_when) return matches(def.done_when, st);
  const i = ref.indexOf(":");
  if (i > 0 && ["history", "exam"].includes(ref.slice(0, i))) return asked(st, ref.slice(0, i), ref.slice(i + 1));
  return isDone(st, ref);
}

/**
 * 這一步是別的步驟的前提（別的步驟的 available_when.done 有它），而那個步驟已經做完：前提不用再提示。
 * 例如「問升鉀藥物」→「停用升鉀藥物」：已經停了藥，就不再叫使用者去問用藥
 */
function supersededBy(h, ref, st) {
  return Object.entries(h.steps || {}).some(([other, def]) =>
    other !== ref && (def.available_when?.done || []).includes(ref) && stepDone(def, other, st));
}

/** 照 hints.order 找第一個還沒做、而且現在可以做（available_when）的步驟 */
export function hintTarget(ctx, st) {
  const h = ctx.caseData.hints || {};
  for (const ref of h.order || []) {
    const def = h.steps?.[ref];
    if (!def || stepDone(def, ref, st) || supersededBy(h, ref, st)) continue;
    if (def.available_when && !matches(def.available_when, st)) continue;
    return ref;
  }
  return null;
}

/**
 * 下一個提示。同一步驟連續問（meta_log 裡上一次提示也是這個步驟）就往下一層，最多到最後一層；
 * 目標換了（例如做完那一步）就從第 1 層開始。
 * 回傳 { step, label, level, max_level, text }；沒有可以提示的步驟時 step 是 null
 */
export function nextHint(ctx, st, metaLog = []) {
  const ref = hintTarget(ctx, st);
  if (!ref) return { step: null, label: null, level: 0, max_level: 0, text: null };
  const levels = ctx.caseData.hints.steps[ref].levels || [];
  const max = Math.min(levels.length, modeSetting(ctx, st, "hint_levels") ?? levels.length);
  const last = [...metaLog].reverse().find((m) => m.op === "hint");
  const level = last && last.step === ref ? Math.min(max, last.level + 1) : 1;
  return { step: ref, label: refLabel(ctx, ref), level, max_level: max, text: levels[level - 1] };
}
