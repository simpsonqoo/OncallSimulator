// 有種子的亂數（mulberry32）。狀態只是一個 32 位元整數，存在引擎的 state 裡，所以重播會得到一樣的結果。
// 引擎裡不准用 Math.random、Date。

export function seedState(seed) {
  const s = Number(seed) >>> 0;
  return s || 1;
}

/** 回傳 [0 到 1 之間的數, 新的狀態] */
export function nextRandom(state) {
  const t = (state + 0x6d2b79f5) >>> 0;
  let r = Math.imul(t ^ (t >>> 15), t | 1);
  r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
  return [((r ^ (r >>> 14)) >>> 0) / 4294967296, t];
}
