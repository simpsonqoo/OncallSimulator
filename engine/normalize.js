// 正規化：全形轉半形、統一標點、統一空白。比對用的「緊縮形式」另外去掉中文字旁邊的空白並轉小寫。

const CJK = "[\\u2e80-\\u9fff\\u3000-\\u303f\\uf900-\\ufaff]";
const RE_SPACE_AROUND_CJK = new RegExp(`\\s*(${CJK})\\s*`, "g");

/** 給人看的正規化：保留大小寫 */
export function normalize(text) {
  let s = String(text ?? "").normalize("NFKC");
  s = s.replace(/[‐‑‒–—―－]/g, "-").replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

/** 比對用的緊縮形式：小寫、中文字前後不留空白。字庫的寫法和輸入都要經過這一步 */
export function compact(text) {
  return normalize(text).toLowerCase().replace(RE_SPACE_AROUND_CJK, "$1").replace(/%\s+/g, "%").trim();
}

/** 英數字（ASCII 字母或數字） */
export function isAlnum(ch) {
  return ch !== undefined && /[a-z0-9]/i.test(ch);
}

/** 寫法在 text 的 i 位置出現時，前後不能黏著英數字（避免 K 對到 Kalimate、NS 對到 NSTEMI） */
export function boundaryOk(text, start, end) {
  const first = text[start], last = text[end - 1];
  if (isAlnum(first) && isAlnum(text[start - 1])) return false;
  if (isAlnum(last) && isAlnum(text[end])) return false;
  return true;
}

/** Damerau（OSA）編輯距離，用在打錯字 */
export function editDistance(a, b, max = 3) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = [];
  for (let i = 0; i <= a.length; i++) d.push([i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}
