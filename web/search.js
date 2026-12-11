// 醫囑名稱搜尋：查劑量的搜尋框用，之後自動補齊也用（docs/levels.md 第四節）。不碰 DOM。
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
