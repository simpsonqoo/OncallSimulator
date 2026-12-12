// 右邊欄「目前已知資料」：從 transcript（web/transcript.js）和目前的 state 整理出 vital signs、檢驗、影像、
// 已執行的醫囑、病史和理學檢查。不碰 DOM，不判斷對錯；畫法在 play.js。
// 「新」：在最後一筆輸入（turn 最大）得到的資料。退回之後一樣由重播的結果算，不另外存。
import { labRows } from "./views.js";
import { answerHistory, answerExam } from "../engine/answers.js";
import { formatDose, formatRate } from "../engine/reply.js";

export const VITAL_ROWS = [
  { key: "BT", label: "BT", unit: "°C", get: (v) => v.BT },
  { key: "HR", label: "HR", unit: "/min", get: (v) => v.HR },
  { key: "BP", label: "BP", unit: "mmHg", get: (v) => (v.SBP != null ? `${v.SBP}/${v.DBP ?? "?"}` : null), num: (v) => v.SBP },
  { key: "RR", label: "RR", unit: "/min", get: (v) => v.RR },
  { key: "SpO2", label: "SpO₂", unit: "%", get: (v) => v.SpO2, note: (v) => v.o2 || null },
];

const orderLabel = (ctx, id) => ctx.lex.orderInfo.get(id)?.name || id;

function orderDetail(rec) {
  const parts = [];
  if (rec.dose) parts.push(formatDose(rec.dose));
  else if (rec.dose_standard) parts.push("標準劑量");
  if (rec.route) parts.push(rec.route);
  const rate = formatRate(rec.rate);
  if (rate) parts.push(rate);
  if (rec.freq) parts.push(typeof rec.freq === "string" ? rec.freq : JSON.stringify(rec.freq));
  if (rec.target) parts.push(rec.target);
  return parts.join(" ");
}

/**
 * → { latestTurn, newCount, vitals: { rows, turn, isNew } | null, labs: [...], pendingReports: [...],
 *     studies: [...], orders: [...], findings: [...] }
 */
export function buildChart(entries, { ctx, state }) {
  const latestTurn = state.turn || 0;
  const isNew = (turn) => turn === latestTurn && latestTurn > 0;

  // vital signs：每次報的數值（vitals 事件）
  const vit = [];
  for (const e of entries) if (e.kind === "event" && e.event.type === "vitals") vit.push({ turn: e.turn, values: e.event.values });
  let vitals = null;
  if (vit.length) {
    const cur = vit[vit.length - 1];
    const last = vit.length > 1 ? vit[vit.length - 2] : null;
    vitals = {
      turn: cur.turn, isNew: isNew(cur.turn), count: vit.length,
      rows: VITAL_ROWS.map((r) => {
        const value = r.get(cur.values);
        if (value == null) return null;
        const n = (x) => (r.num ? r.num(x) : r.get(x));
        // 前一次：往前找最近一次「不一樣」的數值（連續兩次量到一樣的，還是看得到變化）
        const before = [...vit].slice(0, -1).reverse().find((x) => r.get(x.values) != null && String(r.get(x.values)) !== String(value));
        // 新：這一次報的，而且和上一次報的不一樣（或是第一次報）
        const changedNow = !last || String(r.get(last.values)) !== String(value);
        return {
          key: r.key, label: r.label, unit: r.unit, value, note: r.note ? r.note(cur.values) : null,
          prev: before ? r.get(before.values) : null, trend: before ? (n(cur.values) > n(before.values) ? "up" : "down") : null,
          isNew: isNew(cur.turn) && changedNow,
        };
      }).filter(Boolean),
    };
  }

  // 檢驗：每個項目（CBC 拆成子項目）一列，留上一次的值
  const labMap = new Map();
  for (const e of entries) {
    if (e.kind !== "event" || e.event.type !== "lab") continue;
    for (const r of labRows(e.event)) {
      const x = labMap.get(r.name);
      if (x) labMap.set(r.name, { ...r, id: e.event.id, turn: e.turn, prev: { value: x.value, flag: x.flag }, history: [...x.history, x.value] });
      else labMap.set(r.name, { ...r, id: e.event.id, turn: e.turn, prev: null, history: [] });
    }
  }
  const labs = [...labMap.values()].map((x) => ({ ...x, isNew: isNew(x.turn) }));

  // 還沒回來的報告
  const pendingReports = (state.scheduled || []).filter((s) => s.type === "lab" || s.type === "study")
    .map((s) => ({ id: s.result.id, name: s.result.name }));

  // 影像與檢查：選擇題還沒回答時不顯示報告（報告會講出答案）
  const studies = [];
  for (const e of entries) {
    if (e.kind !== "event" || e.event.type !== "study") continue;
    const ev = e.event;
    const open = ev.choices?.length && state.open_choices?.[ev.id] !== undefined && studies.filter((s) => s.id === ev.id).length === countStudies(entries, ev.id) - 1;
    studies.push({ id: ev.id, name: ev.name, image: ev.image, report: open ? null : ev.report, awaitingRead: !!open, turn: e.turn, isNew: isNew(e.turn) });
  }

  // 已執行的醫囑（檢驗、影像另外列；量 vital signs 不列）
  const orders = [];
  for (const [id, recs] of Object.entries(state.done || {})) {
    if (id.startsWith("lab_") || id.startsWith("img_") || id === "nurse_vital_signs") continue;
    for (const r of recs) if (!r.alias_of) orders.push({ id, name: orderLabel(ctx, id), detail: orderDetail(r), turn: r.turn, n: r.n, isNew: isNew(r.turn) });
  }
  orders.sort((a, b) => a.n - b.n);

  // 病史、理學檢查：問過的主題和回答（從 state 的狀態讀的 vital signs、monitor 不列）
  const findings = [];
  for (const [key, recs] of Object.entries(state.asked || {})) {
    const [kind, topic] = [key.slice(0, key.indexOf(":")), key.slice(key.indexOf(":") + 1)];
    if (kind === "exam" && ctx.examFromState?.has(topic)) continue;
    const a = kind === "history" ? answerHistory(ctx.caseData, topic) : answerExam(ctx, topic, state, recs[recs.length - 1].exam_state); // 依狀態回答的理學檢查：顯示最後一次檢查當時的答案
    if (a.answered_by === "_default") continue; // 「病歷上沒有記載」不算已知資料
    const turn = recs[recs.length - 1].turn;
    findings.push({ key, kind, label: ctx.topicLabels.get(key) || topic, text: a.text, turn, first: recs[0].n, isNew: isNew(turn) && recs.length === 1 });
  }
  findings.sort((a, b) => a.first - b.first);

  const newCount = (vitals?.rows.some((r) => r.isNew) ? 1 : 0) + labs.filter((x) => x.isNew).length
    + studies.filter((x) => x.isNew).length + orders.filter((x) => x.isNew).length + findings.filter((x) => x.isNew).length;
  return { latestTurn, newCount, vitals, labs, pendingReports, studies, orders, findings };
}

const countStudies = (entries, id) => entries.filter((e) => e.kind === "event" && e.event.type === "study" && e.event.id === id).length;
