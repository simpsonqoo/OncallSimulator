// 把 transcript（web/transcript.js）轉成「畫面資料」：每種引擎事件一個函式，用對照表分派。不碰 DOM，
// render.js 再把畫面資料做成 DOM。這裡不判斷對錯：對錯、能不能退回、題目還開不開，一律照引擎的事件和 state。
//
// 畫面資料：
//   { kind: "bubble", side: "user"|"left", who, tone, text }
//   { kind: "note", tone: "system"|"exam"|"minor"|"divider", label?, text }
//   { kind: "card", tone, title, blocks: [...], actions: [...], fold? }
//   每一種都可以有 inserted: true（「看正確做法」插進去的那則，畫成不同底色）
//     fold：可以摺疊收合的卡片，值是這張卡片的 key（重畫時用來記住收合了沒，例如 "drug:3:med_calcium_gluconate"）
//     blocks：{ type: "text", text, cls? } | { type: "list", items } | { type: "image", src, alt }
//             | { type: "lab", rows: [{ name, value, unit, ref, flag }] }
//             | { type: "choices", ref, options: [{ id, label, text, mark }], enabled }（label：依顯示位置的 A、B、C，順序由引擎打亂）
//             | { type: "table", head, rows } | { type: "result", correct, partial?, text }（partial：合理但不完整）
//     actions：{ label, act: { op: "undo_to", keep } | { op: "send", input } | { op: "debrief" }, primary? }
import { modeSetting } from "../engine/phases.js";
import { formatDose, formatRate } from "../engine/reply.js";
import { refLabel } from "../engine/orders.js";

// 引擎的 speaker（engine/rules.js、reply.js）→ 顯示的名稱
const SPEAKERS = { nurse: "護理師", patient: "病人", senior: "總醫師", family: "家屬" };
const PAUSE_REASONS = {
  critical_delay: "第一優先的處置拖太久，病人惡化了",
  critical_action: "這個處置可能造成嚴重傷害",
};
const SEVERITY = { critical: "致命錯誤", major: "錯誤", minor: "不理想", note: "備註" };
const letter = (id) => String(id).toUpperCase();

/** 劑量寫成「x mg/kg」時，附上這個病人的換算：62 kg → 31 mg。範圍（0.5–1 mg/kg）兩端都算 */
export function perKg(text, weight) {
  if (!weight || typeof text !== "string") return null;
  const re = /(\d+(?:\.\d+)?)(?:\s*[–\-~～]\s*(\d+(?:\.\d+)?))?\s*(mg|mcg|μg|g|U|units?|IU|mEq|mmol|mL)\s*\/\s*kg/gi;
  const parts = [];
  for (const m of text.matchAll(re)) {
    const r = (x) => +(x * weight).toFixed(2);
    const lo = r(+m[1]);
    parts.push(m[2] ? `${lo}–${r(+m[2])} ${m[3]}` : `${lo} ${m[3]}`);
  }
  return parts.length ? `（${weight} kg → ${parts.join("；")}）` : null;
}

/** 檢驗值：單一數值一列；多個子項目（CBC）每個子項目一列 */
export function labRows(ev) {
  if (ev.value && typeof ev.value === "object") {
    return Object.entries(ev.value).map(([k, v]) => ({
      name: `${ev.name} ${k}`, value: v, unit: typeof ev.unit === "object" ? ev.unit?.[k] ?? "" : ev.unit ?? "",
      ref: typeof ev.ref === "object" ? ev.ref?.[k] ?? "" : ev.ref ?? "", flag: ev.flag?.[k] ?? null,
    }));
  }
  if (ev.value === null || ev.value === undefined) return [{ name: ev.name, value: ev.text, unit: "", ref: ev.ref ?? "", flag: null }];
  const shown = ev.text && typeof ev.unit === "string" && ev.text.endsWith(ev.unit) ? ev.text.slice(0, -ev.unit.length).trim() : ev.value;
  return [{ name: ev.name, value: shown, unit: ev.unit ?? "", ref: ev.ref ?? "", flag: ev.flag ?? null }];
}

function itemsList(ev) {
  const items = ev.items?.length ? ev.items : (ev.explanation || []).map((x) => ({ label: null, explanation: x }));
  return items.map((it) => [it.severity ? `【${SEVERITY[it.severity] || it.severity}】` : "", it.label || "", it.label && it.explanation ? "：" : "", it.explanation || ""].join(""));
}

/** 每種事件怎麼畫。acc：目前累積的畫面資料和索引；env：{ ctx, state, asset, orderName, undoOk } */
export const EVENT_VIEWS = {
  say(ev, acc) {
    if (ev.speaker === "system") return acc.push({ kind: "note", tone: "system", text: ev.text });
    if (ev.speaker === "exam") return acc.push({ kind: "note", tone: "exam", label: "理學檢查", text: ev.text });
    acc.push({ kind: "bubble", side: "left", who: SPEAKERS[ev.speaker] || ev.speaker, tone: ev.speaker, text: ev.text });
  },

  lab(ev, acc, env, turn) {
    const last = acc.views[acc.views.length - 1];
    const image = ev.image ? [{ type: "image", src: env.asset(ev.image), alt: ev.name }] : []; // 檢驗附圖（labs.<id>.image），放在表格下面
    if (last?.tone === "lab" && last.turn === turn) { last.blocks[0].rows.push(...labRows(ev)); last.blocks.push(...image); return; }
    acc.push({ kind: "card", tone: "lab", turn, title: "檢驗報告", blocks: [{ type: "lab", rows: labRows(ev) }, ...image], actions: [] });
  },

  study(ev, acc, env) {
    const blocks = [];
    if (ev.image) blocks.push({ type: "image", src: env.asset(ev.image), alt: ev.name });
    const report = { type: "text", text: ev.report, cls: "report" };
    let choices = null;
    if (ev.choices?.length) {
      // 選擇題還沒回答時先不顯示報告（報告會講出答案），答完才顯示
      const open = env.state.open_choices?.[ev.id] !== undefined;
      choices = { type: "choices", ref: ev.id, prompt: "你的判讀是？", options: ev.choices.map((c) => ({ id: c.id, label: c.label ?? letter(c.id), text: c.text, mark: null })), enabled: open };
      blocks.push(choices);
      report.hidden = true;
      report.placeholder = "（回答判讀之後顯示報告）";
    }
    blocks.push(report);
    const card = { kind: "card", tone: "study", title: ev.name, blocks, actions: [] };
    acc.push(card);
    if (choices) acc.choiceCards.set(ev.id, { card, choices, report });
  },

  choice_result(ev, acc) {
    const c = acc.choiceCards.get(ev.ref);
    if (!c) return acc.push({ kind: "note", tone: "system", text: `（已記錄你的回答：${letter(ev.answer)}）` });
    c.choices.enabled = false;
    for (const o of c.choices.options) {
      if (o.id === ev.answer) o.mark = ev.correct === undefined ? "chosen" : ev.correct ? "correct" : "wrong";
    }
    c.report.hidden = false;
    // 正式模式沒有 correct：只說記下來了，對錯留到回饋
    c.card.blocks.push(ev.correct === undefined
      ? { type: "result", correct: null, text: "已記錄你的判讀，對錯在回饋裡看" }
      : { type: "result", correct: ev.correct, text: ev.correct ? "判讀正確" : "判讀不正確" });
  },

  drug_card(ev, acc, env, turn) {
    const w = ev.weight_kg;
    const blocks = [];
    if (ev.forms?.length) blocks.push({ type: "text", text: `規格：${ev.forms.join("；")}` });
    if (ev.indications?.length) {
      blocks.push({
        type: "table", head: ["適應症", "劑量", "途徑", "速度", "重複"],
        rows: ev.indications.map((x) => [x.indication, [x.dose, perKg(x.dose, w)].filter(Boolean).join(" "), x.route, x.rate, x.repeat].map((v) => v ?? "")),
      });
      const srcs = [...new Set(ev.indications.map((x) => x.source).filter(Boolean))];
      if (srcs.length) blocks.push({ type: "text", text: `來源：${srcs.join("；")}`, cls: "source" });
    } else blocks.push({ type: "text", text: "藥典還沒有填這個藥的劑量。" });
    if (ev.renal) blocks.push({ type: "text", text: `腎功能調整：${typeof ev.renal === "string" ? ev.renal : JSON.stringify(ev.renal)}` });
    if (ev.monitoring?.length) blocks.push({ type: "list", title: "監測", items: ev.monitoring });
    if (ev.cautions?.length) blocks.push({ type: "list", title: "注意事項", items: ev.cautions });
    if (w) blocks.push({ type: "text", text: `病人體重 ${w} kg`, cls: "source" });
    acc.push({ kind: "card", tone: "drug", title: `藥物資料：${ev.name}`, blocks, actions: [], fold: `drug:${turn}:${ev.id}` });
  },

  // 引擎在等的回答：不另外畫，輸入框的提示文字照 state.pending 改（play.js）
  ask() {},

  // vital signs 的數值：護理師那句話已經是 say，這裡只給右邊欄用（web/chart.js）
  vitals() {},

  decision(ev, acc, env) {
    const d = env.state.decision;
    const blocks = [{ type: "text", text: ev.prompt }];
    let choices = null;
    if (ev.choices?.length) {
      choices = { type: "choices", ref: `decision:${ev.phase}`, options: ev.choices.map((c) => ({ id: c.id, label: c.label ?? letter(c.id), text: c.text, mark: null })), enabled: false };
      blocks.push(choices);
    } else blocks.push({ type: "text", text: "（直接在下面的輸入框回答）", cls: "source" });
    const card = { kind: "card", tone: "decision", title: `${ev.speaker}的提問`, blocks, actions: [] };
    acc.push(card);
    // 同一題改成選擇題時會再送一次：只有最後一張、而且引擎還在等選擇題的回答時才能按
    const prev = acc.decisionCards.get(ev.phase);
    if (prev?.choices) prev.choices.enabled = false;
    if (choices) choices.enabled = !!(d && d.phase === ev.phase && d.input === "choice");
    acc.decisionCards.set(ev.phase, { card, choices });
  },

  decision_result(ev, acc) {
    const c = acc.decisionCards.get(ev.phase);
    const blocks = [];
    if (ev.qtype === "multi") {
      if (ev.hits?.length) blocks.push({ type: "text", text: `答到：${ev.hits.map((x) => x.label).join("、")}` });
      if (ev.missed?.length) blocks.push({ type: "text", text: `漏掉：${ev.missed.map((x) => x.label).join("、")}` });
    }
    if (ev.grade === "acceptable") blocks.push({ type: "result", correct: true, partial: true, text: "合理，但還不夠" });
    else blocks.push({ type: "result", correct: ev.correct, text: ev.correct ? (ev.qtype === "multi" ? "全部答到了" : "答對了") : (ev.qtype === "multi" ? "還有漏掉的項目" : "不是最優先的處置") });
    if (ev.feedback) blocks.push({ type: "text", text: ev.feedback });
    // 選項標在提問卡片上；講解另外一張，放在使用者的回答之後
    if (c?.choices) {
      c.choices.enabled = false;
      for (const o of c.choices.options) if (ev.via === "choice" && o.id === ev.answer) o.mark = ev.correct ? "correct" : "wrong";
    }
    acc.push({ kind: "card", tone: "decision", title: `${ev.speaker}的講解`, blocks, actions: [] });
  },

  explain(ev, acc) {
    acc.push({ kind: "card", tone: "explain", title: `講解：${ev.label}`, blocks: [{ type: "text", text: ev.text }], actions: [] });
  },

  hint(ev, acc) {
    // 不顯示步驟名稱：第 1 層只是引導，名稱會直接講出答案
    acc.push({ kind: "card", tone: "hint", title: `提示（第 ${ev.level}／${ev.max_level} 層）`, blocks: [{ type: "text", text: ev.text ?? "（這次提示的內容沒有存下來）" }], actions: [] });
  },

  flag(ev, acc, env) {
    const lines = itemsList(ev);
    if (ev.severity === "minor" || ev.severity === "note") {
      return acc.push({ kind: "note", tone: "minor", label: SEVERITY[ev.severity], text: lines.join("\n") || ev.label || "" });
    }
    const actions = [];
    if (ev.undo_keep !== undefined && ev.undo_keep !== null && env.undoOk) {
      actions.push({ label: `退回到這步之前（保留前 ${ev.undo_keep} 筆）`, act: { op: "undo_to", keep: ev.undo_keep } });
    }
    acc.push({ kind: "card", tone: "major", title: SEVERITY[ev.severity] || "錯誤", blocks: [{ type: "list", items: lines }], actions });
  },

  pause(ev, acc, env) {
    const blocks = [{ type: "text", text: PAUSE_REASONS[ev.reason] || "病例暫停" }, { type: "list", items: itemsList(ev) }];
    const card = { kind: "card", tone: "pause", title: "暫停", blocks, actions: [] };
    acc.push(card);
    // 只有目前還在暫停中的最後一張有按鈕
    for (const v of acc.views) if (v.tone === "pause") v.actions = [];
    const p = env.state.paused;
    if (p) {
      card.actions = [
        { label: `退回到出錯之前（保留前 ${p.undo_keep} 筆）`, act: { op: "undo_to", keep: p.undo_keep }, primary: true },
        { label: "繼續，看病情怎麼發展", act: { op: "send", input: { t: "button", id: "continue" } } },
      ];
    }
  },

  // 正式模式的說明全部留到回饋
  end(ev, acc) {
    acc.push({ kind: "card", tone: "end", title: "練習結束", blocks: [{ type: "text", text: "病人情況惡化，這次練習到這裡結束。原因和說明在回饋裡。" }], actions: [{ label: "看回饋", act: { op: "debrief" }, primary: true }] });
  },

  // 退回由 session 處理，不在時間軸上（介面當下暫時顯示一行）
  undo() {},
};

/** 使用者的輸入怎麼畫 */
function inputView(input, acc, env) {
  if (input.t === "text") return acc.push({ kind: "bubble", side: "user", who: "你", tone: "user", text: input.text });
  if (input.t === "choice") {
    const ref = String(input.ref);
    const src = ref.startsWith("decision:") ? acc.decisionCards.get(ref.slice(9))?.choices : acc.choiceCards.get(ref)?.choices;
    const opt = src?.options.find((o) => o.id === input.answer);
    return acc.push({ kind: "bubble", side: "user", who: "你", tone: "user", text: `選擇 ${opt?.label ?? letter(input.answer)}${opt ? `：${opt.text}` : ""}` });
  }
  if (input.t === "fix") {
    const parts = (input.items || []).map((it) => (it.kind === "order"
      ? [env.orderName(it.id), it.target ? `（${it.target}）` : "", it.dose ? formatDose(it.dose) : it.dose_standard ? "標準劑量" : "", it.route || "", formatRate(it.rate)].filter(Boolean).join(" ")
      : `問病史：${refLabel(env.ctx, `history:${it.id}`)}`));
    return acc.push({ kind: "bubble", side: "user", who: "正確做法", tone: "fix", text: parts.join("\n") });
  }
  if (input.t === "carry_diagnosis") return acc.push({ kind: "note", tone: "system", text: `（沿用結束時寫的診斷：${input.text}）` });
  if (input.t === "button") {
    if (input.id === "dose_lookup") return acc.push({ kind: "note", tone: "user", text: `查劑量：${env.orderName(input.target)}` });
    if (input.id === "order") return acc.push({ kind: "bubble", side: "user", who: "你", tone: "user", text: `開立：${(input.targets || []).map((id) => env.ctx.lex.orderInfo.get(id)?.spoken || env.orderName(id)).join("、")}` });
    if (input.id === "reports") return acc.push({ kind: "note", tone: "user", text: "看報告" });
    if (input.id === "continue") return acc.push({ kind: "note", tone: "divider", text: "繼續" });
    if (input.id === "end") return acc.push({ kind: "bubble", side: "user", who: "你", tone: "user", text: "結束" });
  }
  acc.push({ kind: "note", tone: "system", text: `（輸入：${JSON.stringify(input)}）` });
}

/** 決策點提問的回答：自由輸入照原文，選擇題寫「A. 選項內容」 */
function decisionAnswerText(ev, card) {
  if (ev.via !== "choice") return ev.answer || "";
  const o = card?.choices?.options.find((x) => x.id === ev.answer);
  return o ? (o.label ? `${o.label}. ${o.text}` : o.text) : "";
}

/** 不認得的事件：照原樣顯示，不讓畫面壞掉 */
function unknownView(ev, acc) {
  acc.push({ kind: "card", tone: "unknown", title: `（介面還不會畫的事件：${ev.type}）`, blocks: [{ type: "text", text: JSON.stringify(ev), cls: "source" }], actions: [] });
}

/**
 * 決策點提問放在另外的視窗（play.js），對話裡只留一張摘要卡片。放進視窗的：提問和講解、回答的輸入、
 * 回答那則訊息裡的系統訊息（「改成選擇題」……）；提問還沒結束的話，那則訊息的所有事件（例如在視窗裡查劑量）；
 * 說「結束」時改問的，提問前面那句系統訊息（「結束之前，總醫師想先問你一題」），不然會被視窗蓋住
 */
function dialogPhase(e, next) {
  if (e.kind === "event" && (e.event.type === "decision" || e.event.type === "decision_result")) return e.event.phase;
  if (e.kind === "event" && e.event.type === "say" && e.event.speaker === "system"
    && next?.kind === "event" && next.turn === e.turn && next.event.type === "decision" && next.event.trigger === "before_end") return next.event.phase;
  if (!e.decisionAnswer) return null;
  if (e.kind === "input" || e.stillAsking || (e.kind === "event" && e.event.type === "say" && e.event.speaker === "system")) return e.decisionAnswer;
  return null;
}

/**
 * transcript → 畫面資料。env：{ ctx, state, asset(rel) }。
 * 回傳 { views, unknown, dialogs }：unknown 是介面還不會畫的事件種類（測試用）；
 * dialogs 是決策點提問視窗的內容 [{ phase, title, views, done_turn, trigger }]（done_turn：回答完的那一筆，還沒回答是 null；
 * trigger：mistake 或 before_end（說「結束」時改問的））
 */
export function toViews(entries, { ctx, state, asset = (x) => x }) {
  const views = [];
  const main = (v) => views.push(v);
  const acc = { views, push: main, choiceCards: new Map(), decisionCards: new Map() };
  const dialogs = new Map();
  const env = {
    ctx, state, asset,
    orderName: (id) => ctx.lex.orderInfo.get(id)?.name || id,
    undoOk: !!modeSetting(ctx, state, "undo"),
  };
  const unknown = new Set();
  entries.forEach((e, i) => {
    const ph = dialogPhase(e, entries[i + 1]);
    if (ph) {
      if (!dialogs.has(ph)) dialogs.set(ph, { phase: ph, title: "", views: [], done_turn: null, trigger: null, summary: null });
      const dg = dialogs.get(ph);
      acc.push = (v) => dg.views.push(v);
      if (e.kind === "event" && e.event.type === "decision" && !dg.summary) {
        // 對話裡的摘要卡片：提問的內容；回答完補上結果。按「看提問」打開視窗
        dg.title = `${e.event.speaker}的提問`;
        dg.trigger = e.event.trigger || null;
        dg.summary = { kind: "card", tone: "decision", title: dg.title, blocks: [{ type: "text", text: e.event.prompt }], actions: [{ label: "看提問", act: { op: "decision_open", phase: ph } }] };
        main(dg.summary);
      }
      if (e.kind === "event" && e.event.type === "decision_result") {
        dg.done_turn = e.turn;
        const ev = e.event;
        // 先寫回答了什麼，不然 ✗ 看起來像在說提問前做的那件事做錯了
        const ans = decisionAnswerText(ev, acc.decisionCards.get(ph));
        if (ans) dg.summary?.blocks.push({ type: "text", text: `你的回答：${ans}` });
        dg.summary?.blocks.push({ type: "result", correct: ev.correct, partial: ev.grade === "acceptable",
          text: ev.grade === "acceptable" ? "合理，但還不夠" : ev.correct ? (ev.qtype === "multi" ? "全部答到了" : "答對了") : (ev.qtype === "multi" ? "還有漏掉的項目" : "不是最優先的處置") });
        if (dg.summary) dg.summary.actions = [{ label: "看講解", act: { op: "decision_open", phase: ph } }];
      }
    }
    if (e.inserted) { const push = acc.push; acc.push = (v) => push({ ...v, inserted: true }); } // 「看正確做法」插進去的那則
    if (e.kind === "input") inputView(e.input, acc, env);
    else if (e.kind === "hint") EVENT_VIEWS.hint(e.entry, acc, env, e.turn);
    else if (EVENT_VIEWS[e.event.type]) EVENT_VIEWS[e.event.type](e.event, acc, env, e.turn);
    else { unknown.add(e.event.type); unknownView(e.event, acc); }
    acc.push = main;
  });
  return { views, unknown: [...unknown], dialogs: [...dialogs.values()].map(({ summary, ...d }) => d) };
}

/** 輸入框的提示文字：照引擎正在等什麼 */
const ASKING = { dose: "劑量", route: "途徑", rate: "速度", confirm: "確認", diagnosis: "診斷" };
export function inputPlaceholder(state) {
  if (state.ended) return "這次練習已經結束";
  if (state.paused) return "暫停中：請選擇退回或繼續";
  if (state.decision) return state.decision.input === "choice" ? "請從選項裡選一個，或直接打字回答" : "回答上面的提問（自由輸入）";
  if (state.pending) return `護理師在等你回答${ASKING[state.pending.asking] ? `（${ASKING[state.pending.asking]}）` : ""}`;
  return "下醫囑、問病史、做理學檢查……";
}
