// 瀏覽器裡的紀錄（localStorage）。storage 由外面傳進來，命令列測試可以換成假的。不碰 DOM。
//
// sim.prefs    開始畫面的選擇：層級、選題方式、模式、顯示主訴／難度／預估時間
// sim.current  進行中的練習：{ record, pick, started }。重新整理後靠重播 record 恢復
// sim.drawn    隨機抽已經抽過的病例 id
// sim.history  結束的練習（最多 HISTORY_MAX 筆），之後做匯出用

const PREFIX = "sim.";
export const HISTORY_MAX = 50;

export const DEFAULT_PREFS = {
  level: "clerk", pick: "random", mode: "teaching",
  show_cc: false, show_difficulty: false, show_est: false,
};

export function makeStore(storage) {
  const get = (k, def) => {
    try {
      const raw = storage.getItem(PREFIX + k);
      return raw === null || raw === undefined ? def : JSON.parse(raw);
    } catch { return def; }
  };
  const set = (k, v) => storage.setItem(PREFIX + k, JSON.stringify(v));
  const remove = (k) => storage.removeItem(PREFIX + k);
  return {
    prefs: () => ({ ...DEFAULT_PREFS, ...get("prefs", {}) }),
    savePrefs: (p) => set("prefs", { ...DEFAULT_PREFS, ...get("prefs", {}), ...p }),
    current: () => {
      const c = get("current", null);
      return c && c.record && Array.isArray(c.record.inputs) ? c : null;
    },
    saveCurrent: (c) => set("current", c),
    clearCurrent: () => remove("current"),
    drawn: () => get("drawn", []),
    saveDrawn: (xs) => set("drawn", xs),
    history: () => get("history", []),
    // 同一次練習（started 相同，例如看過回饋後回到醫囑、再看一次回饋）取代舊的那筆
    archive: (entry) => set("history", [...get("history", []).filter((x) => !entry.started || x.started !== entry.started), entry].slice(-HISTORY_MAX)),
  };
}

/** 記憶體裡的 storage（測試用；瀏覽器不能用 localStorage 時也用它） */
export function memoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

/**
 * 隨機抽：抽過的先排除，全部抽完才重新開始（docs/case_selection.md）。
 * rand：0–1 的亂數。回傳 { caseId, drawn }：drawn 是抽完之後要存的清單
 */
export function drawCase(caseIds, drawn, rand) {
  if (!caseIds.length) return { caseId: null, drawn };
  let left = caseIds.filter((id) => !drawn.includes(id));
  let base = drawn.filter((id) => caseIds.includes(id));
  if (!left.length) { left = [...caseIds]; base = []; }
  const caseId = left[Math.min(left.length - 1, Math.floor(rand * left.length))];
  return { caseId, drawn: [...base, caseId] };
}
