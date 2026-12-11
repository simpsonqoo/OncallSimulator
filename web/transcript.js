// 由 session 算出整串要顯示的內容：開場、每一筆輸入和它的事件，加上插在對應位置的提示。不碰 DOM。
// 畫面永遠由這裡重畫：退回之後畫面一定和重播出來的狀態一致。

/**
 * 目前時間軸上的提示。提示不是重播的輸入，記在 meta_log（{op:"hint", at, ...}，at = 當時的輸入筆數）；
 * 退回到保留 k 筆（{op:"undo", at:k}）時，at > k 的提示屬於被拿掉的那段，不再顯示。
 * 沒有步驟的提示（「提示的步驟都做完了」）不顯示在這裡，送出當下由介面暫時顯示
 */
export function liveHints(metaLog = []) {
  let hints = [];
  for (const m of metaLog) {
    if (m.op === "undo") hints = hints.filter((h) => h.at <= m.at);
    else if (m.op === "hint" && m.step) hints.push(m);
  }
  return hints;
}

/**
 * → [{ kind: "event", turn, event } | { kind: "input", turn, input } | { kind: "hint", turn, entry }]
 * turn 0 是開場；第 i 筆輸入是 turn i。提示放在它當時那筆輸入的事件之後。
 * 回答決策點提問的那筆輸入和它的事件多兩個欄位（介面把提問放在另外的視窗）：
 * decisionAnswer = 送出時在等哪個階段的提問；stillAsking = 這筆輸入之後提問還沒結束
 */
export function buildTranscript({ opening, turns, record }) {
  return buildEntries({ opening, turns, record });
}

/**
 * 「看正確做法」：原本整串對話不動，在第 at 筆輸入之後插進一則（turn 用 at + 0.5，不會和前後合併成同一張卡片）。
 * turn：{ input, events }。插進去那則的總醫師提問、暫停、結束不畫（那是另一條時間線，原本的對話會接著往下）
 */
export const SKIP_IN_INSERT = new Set(["decision", "decision_result", "pause", "end"]);
export function insertTurn(entries, at, turn) {
  const t = at + 0.5;
  const add = [{ kind: "input", turn: t, input: turn.input, inserted: true },
    ...turn.events.filter((e) => !SKIP_IN_INSERT.has(e.type)).map((event) => ({ kind: "event", turn: t, event, inserted: true }))];
  const i = entries.findIndex((e) => e.turn > at);
  return i < 0 ? [...entries, ...add] : [...entries.slice(0, i), ...add, ...entries.slice(i)];
}

function buildEntries({ opening, turns, record }) {
  const hints = liveHints(record.meta_log);
  const out = [];
  const addHints = (turn) => {
    for (const h of hints) if (h.at === turn) out.push({ kind: "hint", turn, entry: h });
  };
  for (const event of opening) out.push({ kind: "event", turn: 0, event });
  addHints(0);
  turns.forEach((t, i) => {
    const d = turns[i - 1]?.trace?.decision_pending ?? null;
    const extra = d ? { decisionAnswer: d, stillAsking: !!t.trace?.decision_pending } : {};
    out.push({ kind: "input", turn: i + 1, input: t.input, ...extra });
    for (const event of t.events) out.push({ kind: "event", turn: i + 1, event, ...extra });
    addHints(i + 1);
  });
  return out;
}
