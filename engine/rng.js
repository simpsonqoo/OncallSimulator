// 有種子的亂數（mulberry32）。狀態只是一個 32 位元整數，存在引擎的 state 裡，所以重播會得到一樣的結果。
// 引擎裡不准用 Math.random、Date。

export function seedState(seed) {
  const s = Number(seed) >>> 0;
  return s || 1;
}

/**
 * 選擇題的選項：依種子和題目（key）打亂順序，label 依顯示位置編 A、B、C…；id 不變（回答送的是 id）。
 * 不動 state 的 rng：護理師回覆的輪替不受影響。同一個種子、同一題，每次（含重播）都是同一個順序。
 */
export function choiceOptions(choices, seed, key) {
  let s = seedState(seed);
  for (const ch of String(key)) s = Math.imul(s ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  s = s || 1;
  const list = choices.map((c) => ({ id: c.id, text: c.text }));
  for (let i = list.length - 1; i > 0; i--) {
    const [r, next] = nextRandom(s);
    s = next;
    const j = Math.floor(r * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.map((c, i) => ({ ...c, label: String.fromCharCode(65 + i) }));
}

/** 回傳 [0 到 1 之間的數, 新的狀態] */
export function nextRandom(state) {
  const t = (state + 0x6d2b79f5) >>> 0;
  let r = Math.imul(t ^ (t >>> 15), t | 1);
  r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
  return [((r ^ (r >>> 14)) >>> 0) / 4294967296, t];
}
