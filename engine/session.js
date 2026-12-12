// 練習紀錄、重播、退回。一次練習 = { 病例, 模式, 層級, 種子, 輸入清單 }，狀態永遠由重播算出來。
// 引擎不讀檔：呼叫的一方照 DATA_FILES 讀好 JSON 傳進 buildContext（網頁用 fetch，命令列用 readFile）。
import { buildLexicon } from "./lexicon.js";
import { initialState, schedule } from "./state.js";
import { labResult } from "./answers.js";
import { openPending } from "./orders.js";
import { step } from "./step.js";
import { say, fixedReply } from "./reply.js";
import { enterPhase, modeSetting } from "./phases.js";
import { parse } from "./parser.js";
import { nextHint } from "./hints.js";
import { evaluationOrders } from "./steps.js";
import { score } from "./scoring.js";

/** 引擎需要的資料檔（相對於專案根目錄）。病例另外是 cases/<id>/case.json */
export const DATA_FILES = {
  orders: "lexicon/orders.json",
  drugClasses: "lexicon/drug_classes.json",
  history: "lexicon/history_topics.json",
  exam: "lexicon/exam_topics.json",
  functionWords: "lexicon/function_words.json",
  verbHints: "lexicon/verb_hints.json",
  offtopic: "lexicon/offtopic.json",
  normalLabs: "lexicon/normal_labs.json",
  formulary: "lexicon/formulary.json",
  nurseReplies: "lexicon/nurse_replies.json",
  pacing: "config/pacing.json",
  levels: "config/levels.json",
  modes: "config/modes.json",
  evaluation: "config/evaluation.json",
};

/** data：DATA_FILES 每一項讀出來的 JSON，加上 caseData */
export function buildContext(data) {
  const lex = buildLexicon({
    orders: data.orders, drugClasses: data.drugClasses, history: data.history, exam: data.exam,
    functionWords: data.functionWords, verbHints: data.verbHints, offtopic: data.offtopic,
  });
  const topicLabels = new Map();
  const examFromState = new Set();
  const examOrder = new Map(); // 理學檢查主題在 exam_topics.json 的順序（合併子主題時用）
  for (const [kind, src] of [["history", data.history], ["exam", data.exam]]) {
    for (const g of src.groups) for (const t of g.topics) {
      topicLabels.set(`${kind}:${t.id}`, t.label);
      if (kind === "exam" && t.from_state) examFromState.add(t.id);
      if (kind === "exam") examOrder.set(t.id, examOrder.size);
    }
  }
  return {
    lex,
    caseData: data.caseData,
    config: { pacing: data.pacing, levels: data.levels, modes: data.modes, evaluation: data.evaluation },
    normals: data.normalLabs,
    formulary: new Map(data.formulary.drugs.map((d) => [d.id, d])),
    orderDefaults: new Map(data.orders.orders.map((o) => [o.id, o.default_dose])),
    replies: data.nurseReplies.replies,
    topicLabels,
    examFromState,
    examOrder,
    evaluationOrders: evaluationOrders(data.caseData),
  };
}

export function newRecord({ caseId, mode, level, seed }) {
  return { v: 1, case: caseId, mode, level, seed, inputs: [], meta_log: [] };
}

/**
 * 回饋畫面「示範參考」的練習紀錄：病例 debrief.demo 寫好的標準問答，用使用者的層級、教學模式重播（只能看）。
 * inputs 的字串是打字（{t:"text"}），物件照原樣（例如影像判讀的 {t:"choice", ref, answer}）。病例沒寫示範 → null
 */
export function demoRecord(ctx, { caseId, level }) {
  const demo = ctx.caseData.debrief?.demo;
  if (!demo?.inputs?.length) return null;
  const rec = newRecord({ caseId, mode: demo.mode || "teaching", level, seed: demo.seed ?? 1 });
  rec.inputs = demo.inputs.map((x) => (typeof x === "string" ? { t: "text", text: x } : x));
  return rec;
}

function check(ctx, record) {
  if (!ctx.config.modes[record.mode]) throw new Error(`沒有這個模式：${record.mode}`);
  const allowed = ctx.caseData.levels?.allowed || ["clerk", "pgy", "r"];
  if (!allowed.includes(record.level)) throw new Error(`這個病例沒有開放層級 ${record.level}`);
}

/**
 * 開場：初始狀態和護理師的第一句話。
 * - initial_state.pending_labs：開場前已經送出、報告還沒回來的檢驗，[{id, due_actions, reorder_reply}]：開場時取值，
 *   做了 due_actions 件事後報告回來；期間再開同一項，護理師說已經在跑（orders.handleOrder），不算使用者做的
 * - opening.offer（醫囑 id）或 opening.offer_class（藥物種類 id）：開場這句話是在提議（「可以開 acetaminophen 嗎？」），
 *   跟 rules 的 offer 一樣：回答「好」就是開這個醫囑（種類：Clerk 對應 class_map 的藥，PGY、R 護理師問是哪一個），講別的事提議就失效
 */
export function start(ctx, record) {
  check(ctx, record);
  const state = initialState(ctx.caseData, { caseId: record.case, mode: record.mode, level: record.level, seed: record.seed });
  const out = { events: [] };
  if (state.phase) enterPhase(ctx, state, null, state.phase, "start");
  for (const pl of ctx.caseData.initial_state?.pending_labs || []) {
    const { on_result, ...r } = labResult(ctx, pl.id, state);
    const due = pl.due_actions;
    schedule(state, { due, type: "lab", result: { ...r, delay: due, never: false }, source: pl.id, rec_n: 0, preordered: true,
      ...(pl.reorder_reply ? { reorder_reply: pl.reorder_reply } : {}), ...(on_result ? { on_result } : {}) });
  }
  const op = ctx.caseData.opening;
  if (op.offer || op.offer_class) {
    const cls = op.offer_class ? ctx.lex.classInfo.get(op.offer_class) : null;
    state.seq += 1;
    openPending(state, out, { asking: "confirm", kind: "offer", id: op.offer || null, item: {}, flags: { missing: [], auto: [], confirmed: [] },
      question: op.nurse, no_reask: true, seq: state.seq, ...(cls ? { offer_class: op.offer_class, label: cls.label } : {}) });
  } else say(state, out, op.nurse);
  return { state, events: out.events };
}

/**
 * 提示和退回不是重播的輸入，在 session 這一層處理：按鈕 {t:"button", id:"hint"|"undo"}，
 * 或整句被比對器判斷成 hint_request、undo 的文字（和 step 用同一個追問情境）。其他輸入回 null
 */
export function metaKind(ctx, state, input) {
  if (input.t === "button" && (input.id === "hint" || input.id === "undo")) return input.id;
  if (input.t !== "text" || state.ended) return null;
  const p = state.pending;
  const pctx = p ? { asking: p.asking, id: p.id, ...(p.unit ? { unit: p.unit } : {}), ...(p.proposed ? { proposed: p.proposed } : {}), ...(p.question ? { question: p.question } : {}) } : null;
  const items = parse(input.text, ctx.lex, { level: state.level, context: { pending: pctx }, caseData: ctx.caseData });
  if (items.length !== 1 || items[0].kind !== "function") return null;
  return { hint_request: "hint", undo: "undo" }[items[0].id] || null;
}

/**
 * 提示（純函式，不改 state）。回傳 { events, entry }：entry 是要寫進 record.meta_log 的紀錄，正式模式是 null
 */
export function hintFor(ctx, state, record) {
  if (!modeSetting(ctx, state, "hints")) return { events: [{ type: "say", speaker: "system", text: fixedReply(ctx, "hint_off") }], entry: null };
  const h = nextHint(ctx, state, record.meta_log);
  // label、text、max_level 給介面重新整理後重畫提示用（meta_log 不重播，不影響確定性）
  const entry = { op: "hint", step: h.step, level: h.level, at: record.inputs.length, turn: state.turn, phase: state.phase,
    max_level: h.max_level, label: h.label, text: h.text };
  if (!h.step) return { events: [{ type: "say", speaker: "system", text: fixedReply(ctx, "hint_none") }], entry };
  return { events: [{ type: "hint", step: h.step, label: h.label, level: h.level, max_level: h.max_level, text: h.text }], entry };
}

/** 從頭重播整份紀錄 */
export function replay(ctx, record) {
  const s0 = start(ctx, record);
  let state = s0.state;
  const turns = [];
  for (const input of record.inputs) {
    const r = step(ctx, state, input);
    state = r.state;
    turns.push({ input, events: r.events, trace: r.trace });
  }
  return { state, opening: s0.events, turns };
}

/**
 * 給介面用的包裝：送出輸入、退回（拿掉最後幾筆輸入後重播）。
 * 給了 saved（之前存下來的練習紀錄）就從它重播恢復，opts 不用
 */
export function createSession(ctx, opts, saved = null) {
  const record = saved
    ? { ...saved, inputs: [...saved.inputs], meta_log: [...(saved.meta_log || [])] }
    : newRecord(opts);
  let r = replay(ctx, record);
  return {
    record,
    get state() { return r.state; },
    get opening() { return r.opening; },
    get turns() { return r.turns; },
    /** 結果、分數、回饋（任何時候都可以呼叫；結束前呼叫等於「現在結束」的結果） */
    debrief() { return score(ctx, r.state, { record }); },
    /** 送出一筆輸入。提示、退回（按鈕或文字）在這裡處理，不放進輸入清單；回傳多一個 meta 欄位 */
    send(input) {
      const meta = metaKind(ctx, r.state, input);
      if (meta === "hint") return { ...this.hint(), meta };
      if (meta === "undo") {
        if (!modeSetting(ctx, r.state, "undo")) return { state: r.state, events: [{ type: "say", speaker: "system", text: fixedReply(ctx, "undo_off") }], trace: null, meta };
        this.undo(1);
        return { state: r.state, events: [{ type: "undo", keep: record.inputs.length }, { type: "say", speaker: "system", text: fixedReply(ctx, "undo_done", { value: record.inputs.length }) }], trace: null, meta };
      }
      record.inputs.push(input);
      const t = step(ctx, r.state, input);
      r = { ...r, state: t.state, turns: [...r.turns, { input, events: t.events, trace: t.trace }] };
      return t;
    },
    /** 提示：不改 state，紀錄寫進 meta_log（退回不會抹掉） */
    hint() {
      const h = hintFor(ctx, r.state, record);
      if (h.entry) record.meta_log.push(h.entry);
      return { state: r.state, events: h.events, trace: null };
    },
    /**
     * 看過回饋後「回到醫囑」要保留幾筆輸入：結束流程開始之前。
     * 說「結束」之後可能還有護理師問診斷、總醫師提問，所以從結束那則往前找最後一個「沒有在等回答、沒有暫停」的時間點
     */
    reopenKeep() {
      const last = r.state.ended ? r.state.ended.turn - 1 : record.inputs.length;
      for (let t = last; t > 0; t--) {
        const tr = r.turns[t - 1]?.trace;
        if (tr && !tr.pending && !tr.decision_pending && !tr.paused && !tr.ended) return t;
      }
      return 0;
    },
    /**
     * 回饋畫面「回到醫囑」：退回到結束流程開始之前（reopenKeep）。結束時寫的診斷如果跟著被拿掉，
     * 補一筆 {t:"carry_diagnosis"} 沿用，再說「結束」就不會再問診斷（要改可以再寫一次「診斷：…」，評分看第一次）
     */
    reopen() {
      const dx = r.state.diagnosis[0];
      this.undoTo(this.reopenKeep(), { reopen: true });
      if (dx && !r.state.diagnosis.length) {
        const input = { t: "carry_diagnosis", text: dx.text };
        record.inputs.push(input);
        const t = step(ctx, r.state, input);
        r = { ...r, state: t.state, turns: [...r.turns, { input, events: t.events, trace: t.trace }] };
      }
      return r;
    },
    undo(n = 1) {
      return this.undoTo(Math.max(0, record.inputs.length - n));
    },
    /**
     * 退回到只保留前 keep 筆輸入（教學模式暫停時用 pause.undo_keep）。
     * extra 一起記進 meta_log
     */
    undoTo(keep, extra = {}) {
      const removed = record.inputs.splice(Math.max(0, keep));
      record.meta_log.push({ op: "undo", removed, at: record.inputs.length, ...extra });
      r = replay(ctx, record);
      return r;
    },
  };
}
