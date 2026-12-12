// 切段：一句話依分隔符號切成幾段，各段分別比對。字庫裡含有分隔符號的寫法（BUN/Cr、50% G/W）不切開。
import { boundaryOk } from "./normalize.js";

// 依長度排，長的先比
const SEPARATORS = [
  ["以及", "list"], ["還有", "seq"], ["然後", "seq"], ["再來", "seq"], ["接著", "seq"], ["順便", "seq"], ["加上", "seq"],
  ["、", "list"], ["和", "list"], ["跟", "list"], ["及", "list"],
  [",", "comma"], ["，", "comma"], [";", "comma"], ["；", "comma"], ["。", "comma"], ["\n", "comma"],
  [":", "colon"], ["+", "seq"], ["/", "list"],
];

// 單位裡的「/」不能切：U/kg、mg/kg、mL/hr
const UNIT_SLASH = /\d+(?:\.\d+)?\s*(?:u|iu|mg|mcg|ml|cc|g)\s*\/\s*(?:kg|hr|h|min)\b/g;
// 每 24 小時的總量（hydrocortisone 200 mg/24h）也不能切：dose.js 把它當成連續輸注
const UNIT_SLASH_24 = /\d+(?:\.\d+)?\s*(?:u|iu|mg|mcg|g)\s*\/\s*24\s*(?:hrs|hr|h|小時)(?![a-z])/g;

function protectedRanges(text, lex) {
  const ranges = [];
  for (const p of lex.protectedPhrases) {
    let i = text.indexOf(p);
    while (i !== -1) {
      if (boundaryOk(text, i, i + p.length)) ranges.push([i, i + p.length]);
      i = text.indexOf(p, i + 1);
    }
  }
  for (const re of [UNIT_SLASH, UNIT_SLASH_24]) for (const m of text.matchAll(re)) ranges.push([m.index, m.index + m[0].length]);
  return ranges;
}

/** 回傳 [{ text, sep }]，sep 是這一段前面的分隔種類：start、list、comma、seq、colon */
export function segment(text, lex) {
  const prot = protectedRanges(text, lex);
  const inProt = (i) => prot.some(([a, b]) => i >= a && i < b);
  const out = [];
  let cur = "", sep = "start", i = 0;
  while (i < text.length) {
    let hit = null;
    if (!inProt(i)) {
      for (const [s, kind] of SEPARATORS) {
        if (text.startsWith(s, i)) { hit = [s, kind]; break; }
      }
    }
    if (hit) {
      const rank = { start: 0, list: 1, colon: 1, seq: 2, comma: 3 };
      if (cur.trim()) {
        out.push({ text: cur.trim(), sep });
        sep = hit[1];
      } else if (sep !== "start" || out.length) {
        // 連續分隔符號（例如「, 」後面又接「和」）：保留比較強的那個
        if (rank[hit[1]] > rank[sep]) sep = hit[1];
      } else {
        sep = hit[1];
      }
      cur = "";
      i += hit[0].length;
    } else {
      cur += text[i];
      i++;
      // 「現在用什麼藥？acetaminophen 500 mg PO」：問號後面還有別的話就切開，問號留在前一段（判斷問句要用）
      if (text[i - 1] === "?" && text.slice(i).trim()) { out.push({ text: cur.trim(), sep }); cur = ""; sep = "comma"; }
    }
  }
  if (cur.trim()) out.push({ text: cur.trim(), sep });
  return out;
}
