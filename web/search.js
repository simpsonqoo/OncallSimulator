// 醫囑名稱搜尋：查劑量的搜尋框和下醫囑輸入框的自動補齊（docs/levels.md 第四節）用。不碰 DOM。
// 排序一律依標準名稱的字母順序，不依病例排序，不把病例用到的醫囑排前面（避免洩題）。
import { compact } from "../engine/normalize.js";

/**
 * 建立索引。orders：lexicon/orders.json 的 orders；keep(order) 決定要不要收（例如只收藥典查得到的藥）
 * → [{ id, name, keys: [{ text, c }] }]，keys 是標準名稱、同義詞（含商品名），c 是比對用的緊縮形式
 */
export function buildOrderIndex(orders, keep = () => true) {
  const index = [];
  for (const o of orders) {
    if (!keep(o)) continue;
    const seen = new Set();
    const keys = [];
    for (const text of [o.name, ...(o.synonyms || [])]) {
      const c = compact(text || "");
      if (!c || seen.has(c)) continue;
      seen.add(c);
      keys.push({ text, c });
    }
    index.push({ id: o.id, name: o.name, keys });
  }
  return index;
}

const WORD_SPLIT = /[\s\-/()（）,，]+/;

/**
 * 搜尋。wordStart=false：寫法的開頭要相符（自動補齊）；wordStart=true：寫法裡任一個字的開頭相符也算（查劑量的搜尋框）。
 * 回傳 [{ id, name, matched }]：matched 是相符的寫法，和標準名稱不同時介面可以附在後面，例如「epinephrine（Bosmin）」
 */
export function searchOrders(index, query, { max = 8, minLength = 2, wordStart = false } = {}) {
  const q = compact(query || "");
  if ([...q].length < minLength) return [];
  const hits = [];
  for (const e of index) {
    let matched = null;
    for (const k of e.keys) {
      const ok = k.c.startsWith(q) || (wordStart && k.c.split(WORD_SPLIT).some((w) => w.startsWith(q)));
      if (ok) { matched = k.text; break; }
    }
    if (matched !== null) hits.push({ id: e.id, name: e.name, matched: compact(matched) === compact(e.name) ? null : matched });
  }
  hits.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase(), "en") || a.id.localeCompare(b.id));
  return hits.slice(0, max);
}

// ── 自動補齊（docs/levels.md 第四節）──
// 一則多個醫囑：切段的詞（lexicon/function_words.json 的 segment_separator：逗號、頓號、分號、「然後」……）和換行之後重新開始
const DEFAULT_SEPARATORS = [",", "，", "、", ";", "；"];
const CJK_CHAR = /[\u2e80-\u9fff\uf900-\ufaff]/;
const SPACE = /\s/;

/**
 * 輸入框游標前正在打的醫囑：從這一則醫囑的開頭，往後試每個「字的開頭」（空白之後、中英文交界），
 * 取最長、而且有相符醫囑的那一段，例如「給 ca glu」→「ca glu」、「打Kali」→「Kali」。
 * 已經打完整的寫法（和某個醫囑的寫法完全一樣）不跳，這時 Enter 照常送出；游標前是空白也不跳。
 * 這一則醫囑裡出現數字開頭的字（劑量）之後就不補齊：後面是劑量、單位、途徑（1 amp IV、300 mg PO），不是醫囑名稱。
 * → { start, end, hits } 或 null；start、end 是要被換掉的範圍（text 的位置）
 */
export function completionAt(index, text, caret, { max = 8, minLength = 2, separators = [] } = {}) {
  const before = String(text ?? "").slice(0, caret);
  if (!before || SPACE.test(before[before.length - 1])) return null;
  const lower = before.toLowerCase();
  let segStart = 0;
  for (const sep of [...DEFAULT_SEPARATORS, ...separators, "\n"]) { // 字庫的切段詞是緊縮形式（全形已轉半形），全形標點另外列
    const at = sep ? lower.lastIndexOf(sep.toLowerCase()) : -1;
    if (at >= 0) segStart = Math.max(segStart, at + sep.length);
  }
  const exact = (q) => index.some((e) => e.keys.some((k) => k.c === q));
  for (let i = segStart; i < before.length; i++) {
    const ch = before[i], prev = before[i - 1];
    if (SPACE.test(ch)) continue;
    const wordStart = i === segStart || SPACE.test(prev) || CJK_CHAR.test(ch) !== CJK_CHAR.test(prev);
    if (!wordStart) continue;
    if (/[0-9]/.test(ch)) return null;
    const q = compact(before.slice(i));
    if ([...q].length < minLength) return null;
    const hits = searchOrders(index, q, { max, minLength });
    if (!hits.length) continue;
    if (exact(q)) return null;
    return { start: i, end: caret, hits };
  }
  return null;
}
