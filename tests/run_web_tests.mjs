// 網頁介面裡不碰 DOM 的部分（web/search.js、store.js、transcript.js、views.js、chart.js）的測試，
// 加上「用劇本從頭玩一次」：把 tests/scenarios 的輸入送進 createSession，整串轉成畫面資料，印成純文字對話紀錄。
// 用法（在專案根目錄）：python3 tools/run_web_tests.py [-v] [劇本檔名 ...]
import { DATA_FILES, buildContext, createSession } from "../engine/session.js";
import { buildOrderIndex, searchOrders, completionAt } from "../web/search.js";
import { makeStore, memoryStorage, drawCase } from "../web/store.js";
import { buildTranscript, liveHints } from "../web/transcript.js";
import { toViews, perKg, inputPlaceholder, EVENT_VIEWS } from "../web/views.js";
import { labFlag } from "../engine/answers.js";
import { choiceOptions } from "../engine/rng.js";
import { buildChart } from "../web/chart.js";
import { setPath } from "../engine/state.js";

let read, args, out;
if (typeof readFile === "function") {
  read = (p) => readFile(p);
  args = Array.isArray(globalThis.arguments) ? globalThis.arguments : [];
  out = (s) => print(s);
} else {
  const fs = await import("node:fs");
  read = (p) => fs.readFileSync(p, "utf8");
  args = process.argv.slice(2);
  out = (s) => console.log(s);
}
const verbose = args.includes("-v");
const playFiles = args.filter((a) => !a.startsWith("-"));
const J = (p) => JSON.parse(read(p));

const shared = {};
for (const [k, p] of Object.entries(DATA_FILES)) shared[k] = J(p);
// patch：劇本的 case_patch（只改在記憶體裡的病例欄位，見 tests/scenarios/README.md）
const ctxFor = (caseId, patch = null) => {
  const caseData = J(`cases/${caseId}/case.json`);
  for (const [p, v] of Object.entries(patch || {})) setPath(caseData, p, v);
  return buildContext({ ...shared, caseData });
};
const ctx = ctxFor("hyperk_ckd4");

let pass = 0, fail = 0;
function t(name, fn) {
  try {
    const r = fn();
    if (r === true || r === undefined) { pass++; if (verbose) out(`  ✓ ${name}`); }
    else { fail++; out(`  ✗ ${name}：${r}`); }
  } catch (e) { fail++; out(`  ✗ ${name}：${e && e.stack ? e.stack.split("\n")[0] : e}`); }
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b) || `應該是 ${JSON.stringify(b)}，實際 ${JSON.stringify(a)}`;

// ── 引擎介面的小修改 ──
out("== 引擎介面");
t("labFlag 範圍", () => eq([labFlag(7.1, "3.5–5.1"), labFlag(3.0, "3.5–5.1"), labFlag(4, "3.5-5.1"), labFlag(250, "< 200"), labFlag(50, ">60"), labFlag(5, null)], ["H", "L", null, "H", "L", null]));
t("labFlag 子項目", () => eq(labFlag({ WBC: 12, Hb: 10 }, { WBC: "4.0–10.0", Hb: "13.5–17.5" }), { WBC: "H", Hb: "L" }));
t("createSession 從紀錄恢復 = 原本的狀態", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "teaching", level: "pgy", seed: 3 });
  for (const text of ["先做 EKG", "EKG、monitor、抽 K", "家族史"]) a.send({ t: "text", text });
  a.hint();
  const saved = JSON.parse(JSON.stringify(a.record));
  const b = createSession(ctx, null, saved);
  if (JSON.stringify(b.state) !== JSON.stringify(a.state)) return "state 不同";
  if (b.record === saved || b.record.inputs === saved.inputs) return "沒有複製紀錄";
  return eq(b.record.meta_log.filter((m) => m.op === "undo").length, 0);
});
t("提示紀錄帶 text、label、max_level", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "teaching", level: "pgy", seed: 3 });
  a.hint();
  const h = a.record.meta_log[0];
  return h.text && h.label && h.max_level ? true : JSON.stringify(h);
});
t("結束按鈕 = 說「結束」：還沒寫診斷先問診斷，回答完結束", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "formal", level: "pgy", seed: 3 });
  a.send({ t: "button", id: "end" });
  const asked = [!!a.state.ended, a.state.pending?.asking, a.state.pending?.kind];
  a.send({ t: "text", text: "高血鉀" });
  return eq([...asked, a.state.ended?.reason, a.state.diagnosis[0]?.text, a.state.pending], [false, "diagnosis", "before_end", "user_end", "高血鉀", null]);
});
t("已經寫過診斷：說「結束」直接結束", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "formal", level: "pgy", seed: 3 });
  a.send({ t: "text", text: "診斷是高血鉀" });
  a.send({ t: "text", text: "結束" });
  return eq([a.state.ended?.reason, a.state.diagnosis.length], ["user_end", 1]);
});
t("回到醫囑：結束時寫的診斷沿用，再結束不再問；重播一樣", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "formal", level: "pgy", seed: 3 });
  a.send({ t: "text", text: "EKG" });
  a.send({ t: "button", id: "end" });
  a.send({ t: "text", text: "高血鉀" });
  const ended = a.state.ended?.reason;
  a.reopen();
  const back = [!!a.state.ended, a.state.pending, a.state.decision, a.state.diagnosis.map((d) => d.text), a.record.inputs.at(-1)];
  const view = toViews(buildTranscript(a), { ctx, state: a.state }).views.filter((v) => v.kind === "note" && /沿用/.test(v.text)).length;
  a.send({ t: "button", id: "end" });
  const b = createSession(ctx, null, a.record);
  return eq([ended, ...back, view, a.state.ended?.reason, a.state.pending, JSON.stringify(b.state) === JSON.stringify(a.state), a.debrief().diagnosis.answer],
    ["user_end", false, null, null, ["高血鉀"], { t: "carry_diagnosis", text: "高血鉀" }, 1, "user_end", null, true, "高血鉀"]);
});
t("回到醫囑：之前寫過的診斷還在就不補", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "formal", level: "pgy", seed: 3 });
  a.send({ t: "text", text: "診斷是高血鉀" });
  a.send({ t: "text", text: "結束" });
  const n = a.reopenKeep();
  a.reopen();
  return eq([a.record.inputs.length, a.state.diagnosis.length, !!a.state.ended], [n, 1, false]);
});
t("「為什麼」護理師回一句", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "formal", level: "pgy", seed: 3 });
  const r = a.send({ t: "text", text: "為什麼" });
  return eq(r.events.map((e) => e.text), ["醫師，這要你判斷喔"]);
});
// 選擇題的選項順序依種子打亂：label 依位置編 A、B、C；同一個種子永遠同一個順序；回答送的是病例的 id
const ekgChoices = (seed) => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "teaching", level: "pgy", seed });
  return a.send({ t: "text", text: "EKG" }).events.find((e) => e.type === "study" && e.id === "img_ekg")?.choices;
};
t("選擇題：label 依顯示位置編 A、B、C…，不帶 correct", () => {
  const c = ekgChoices(1);
  if (!c) return "沒有選項";
  if (c.some((x) => "correct" in x)) return "帶了 correct";
  return eq(c.map((x) => x.label), ["A", "B", "C", "D", "E"]);
});
t("選擇題：同一個種子每次順序相同", () => eq(ekgChoices(7), ekgChoices(7)));
t("選擇題：不同種子會打亂（正確答案 a 不會永遠在第一個）", () => {
  const firsts = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => ekgChoices(s)[0].id));
  return firsts.size > 1 || `10 個種子的第一個選項都是 ${[...firsts]}`;
});
t("選擇題：打亂後照病例的 id 回答，對錯不變", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "teaching", level: "pgy", seed: 5 });
  a.send({ t: "text", text: "EKG" });
  a.send({ t: "choice", ref: "img_ekg", answer: "a" });
  return eq(a.state.choices.img_ekg.correct, true);
});
t("正式模式的選擇題結果不帶對錯", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "formal", level: "pgy", seed: 3 });
  a.send({ t: "text", text: "EKG" });
  const r = a.send({ t: "choice", ref: "img_ekg", answer: "a" });
  const ev = r.events.find((e) => e.type === "choice_result");
  if (!ev) return "沒有 choice_result";
  if ("correct" in ev) return "帶了 correct";
  return eq(a.state.choices.img_ekg.correct, true);
});

// ── search.js ──
out("== search.js");
const allIndex = buildOrderIndex(shared.orders.orders);
const drugIndex = buildOrderIndex(shared.orders.orders, (o) => ctx.formulary.has(o.id));
t("打 Kali 跳出 Kalimate", () => searchOrders(allIndex, "Kali").some((h) => h.id === "med_cps") || JSON.stringify(searchOrders(allIndex, "Kali")));
t("打 Bos 跳出 epinephrine（Bosmin）", () => eq(searchOrders(allIndex, "Bos").find((h) => h.id === "med_epinephrine")?.matched, "Bosmin"));
t("1 個字不跳", () => eq(searchOrders(allIndex, "K"), []));
t("最多 8 筆、字母排序", () => {
  const r = searchOrders(allIndex, "me", { max: 8 });
  const names = r.map((x) => x.name.toLowerCase());
  return r.length <= 8 && JSON.stringify(names) === JSON.stringify([...names].sort((a, b) => a.localeCompare(b, "en"))) || JSON.stringify(names);
});
t("全形和大小寫", () => searchOrders(drugIndex, "ＣＡ ＧＬＵ").some((h) => h.id === "med_calcium_gluconate"));
t("查劑量：字的開頭也算（glu → calcium gluconate）", () => searchOrders(drugIndex, "glu", { wordStart: true }).some((h) => h.id === "med_calcium_gluconate"));
t("查劑量只列藥典有的", () => drugIndex.every((e) => ctx.formulary.has(e.id)) && drugIndex.length === ctx.formulary.size || `${drugIndex.length} / ${ctx.formulary.size}`);
// 自動補齊：游標前正在打的醫囑
const acAt = (text, caret = text.length) => completionAt(allIndex, text, caret, { separators: ctx.lex.fw.segment_separator });
const acWord = (text) => { const r = acAt(text); return r ? text.slice(r.start, r.end) : null; };
t("補齊：打 Kali 跳出 Kalimate", () => acAt("Kali")?.hits.some((h) => h.id === "med_cps") || "沒有");
t("補齊：前面有動詞（打Kali、給 Bos）", () => eq([acWord("打Kali"), acWord("給 Bos")], ["Kali", "Bos"]));
t("補齊：多個字的寫法（給 ca gl → ca gl）", () => eq(acWord("給 ca gl"), "ca gl"));
t("補齊：逗號、頓號、「然後」之後重新開始", () => eq([acWord("Ca glu 1 amp IV, Kali"), acWord("RI 10U、Kali"), acWord("RI 10U IV 然後 Kali")], ["Kali", "Kali", "Kali"]));
t("補齊：劑量之後不跳（1 amp IV、300 mg PO）", () => eq([acAt("Ca glu 1 amp IV"), acAt("Aspirin 300 mg PO"), acAt("RI 10")], [null, null, null]));
t("補齊：打完整的寫法不跳（Enter 照常送出）", () => eq([acAt("Kalimate"), acAt("給 ca glu")], [null, null]));
t("補齊：游標前是空白、1 個字不跳", () => eq([acAt("Kali "), acAt("K")], [null, null]));
t("補齊：看游標位置，不看後面", () => eq(acAt("Kali 30g", 4)?.start, 0));

// ── store.js ──
out("== store.js");
t("prefs 預設和儲存", () => {
  const s = makeStore(memoryStorage());
  if (s.prefs().level !== "clerk") return `預設層級是 ${s.prefs().level}，應該是 clerk`;
  s.savePrefs({ level: "r" });
  return eq([s.prefs().level, s.prefs().mode], ["r", "teaching"]);
});
t("壞掉的 JSON 回預設", () => {
  const m = memoryStorage(); m.setItem("sim.current", "{壞掉");
  return eq(makeStore(m).current(), null);
});
t("history 最多 50 筆", () => {
  const s = makeStore(memoryStorage());
  for (let i = 0; i < 55; i++) s.archive({ i });
  return eq([s.history().length, s.history()[0].i], [50, 5]);
});
t("隨機抽不重複，抽完重來", () => {
  const ids = ["a", "b", "c"];
  let drawn = [];
  const got = [];
  for (let i = 0; i < 3; i++) { const r = drawCase(ids, drawn, 0.99); got.push(r.caseId); drawn = r.drawn; }
  const again = drawCase(ids, drawn, 0);
  return eq([new Set(got).size, again.drawn.length], [3, 1]);
});
t("隨機抽：清單裡已經沒有的病例不算", () => eq(drawCase(["a"], ["x", "a"], 0.5).drawn, ["a"]));

// ── transcript.js ──
out("== transcript.js");
t("退回會拿掉之後的提示，之前的保留", () => eq(liveHints([
  { op: "hint", step: "x", at: 0 }, { op: "hint", step: "y", at: 3 }, { op: "undo", at: 2 }, { op: "hint", step: "z", at: 2 }, { op: "hint", step: null, at: 2 },
]).map((h) => h.step), ["x", "z"]));
t("提示插在當時那筆輸入之後", () => {
  const tr = buildTranscript({ opening: [{ type: "say", text: "o" }], turns: [{ input: { t: "text", text: "a" }, events: [] }], record: { meta_log: [{ op: "hint", step: "s", at: 1, level: 1, max_level: 3, text: "h" }] } });
  return eq(tr.map((e) => e.kind), ["event", "input", "hint"]);
});

// ── views.js ──
out("== views.js");
t("每種引擎事件都有畫法", () => {
  const types = ["say", "lab", "study", "drug_card", "ask", "choice_result", "pause", "flag", "end", "hint", "decision", "decision_result", "explain", "undo", "vitals"];
  const missing = types.filter((x) => !EVENT_VIEWS[x]);
  return missing.length ? `缺 ${missing}` : true;
});
t("不認得的事件有備用畫法", () => {
  const st = createSession(ctx, { caseId: "hyperk_ckd4", mode: "teaching", level: "pgy", seed: 1 }).state;
  const r = toViews([{ kind: "event", turn: 0, event: { type: "zzz" } }], { ctx, state: st });
  return eq([r.unknown, r.views[0].tone], [["zzz"], "unknown"]);
});
t("perKg", () => eq([perKg("0.5–1 mg/kg IV", 62), perKg("10 U/kg", 62), perKg("30 mL", 62), perKg("1 mg/kg", null)], ["（62 kg → 31–62 mg）", "（62 kg → 620 U）", null, null]));
t("輸入框提示文字", () => eq(inputPlaceholder({ pending: { asking: "dose" } }), "護理師在等你回答（劑量）"));
t("總醫師的提問放在視窗裡：回答和講解不在對話裡，對話只留摘要卡片", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "teaching", level: "pgy", seed: 1 });
  for (const x of ["家族史", "不知道", "嗯"]) a.send({ t: "text", text: x });
  const before = toViews(buildTranscript(a), { ctx, state: a.state });
  const dg0 = before.dialogs.find((d) => d.phase === "p1_call");
  a.send({ t: "choice", ref: "decision:p1_call", answer: "a" });
  const r = toViews(buildTranscript(a), { ctx, state: a.state });
  const dg = r.dialogs.find((d) => d.phase === "p1_call");
  const text = (vs) => vs.map((v) => v.text || v.title || "").join("|");
  const summary = r.views.filter((v) => v.tone === "decision");
  // 選項順序依種子打亂：病例 id 是 a 的選項，顯示的代號不一定是 A
  const q = ctx.caseData.phases.find((p) => p.id === "p1_call").decision_question;
  const picked = `選擇 ${choiceOptions(q.choices, 1, "decision:p1_call").find((c) => c.id === "a").label}`;
  return eq([!!dg0 && dg0.done_turn === null, dg.done_turn, summary.length, summary[0].actions[0].label,
    text(r.views).includes("不知道") || text(r.views).includes(picked), text(dg.views).includes(picked), dg.views.some((v) => v.title === "總醫師的講解"),
    summary[0].blocks.some((b) => b.text === `你的回答：${picked.replace("選擇 ", "")}. ${q.choices.find((c) => c.id === "a").text}`)],
  [true, 4, 1, "看講解", false, true, true, true]);
});
t("總醫師的提問：摘要卡片在 ✗ 前面寫「你的回答」（自由輸入照原文），才不會像在說提問前那件事做錯", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "teaching", level: "pgy", seed: 1 });
  for (const x of ["家族史", "先重抽 K"]) a.send({ t: "text", text: x });
  const s = toViews(buildTranscript(a), { ctx, state: a.state }).views.find((v) => v.tone === "decision");
  return eq(s.blocks.slice(1).map((b) => b.text), ["你的回答：先重抽 K", "不是最優先的處置"]);
});

t("說「結束」時改問：前面那句系統訊息放進視窗（不被視窗蓋住），回答完再結束就結束", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "teaching", level: "pgy", seed: 1 });
  a.send({ t: "button", id: "end" });
  const r = toViews(buildTranscript(a), { ctx, state: a.state });
  const dg = r.dialogs.find((d) => d.phase === "p1_call");
  const text = (vs) => vs.map((v) => v.text || v.title || "").join("|");
  const asked = [!!a.state.ended, dg?.trigger, text(dg?.views || []).includes("結束之前"), text(r.views).includes("結束之前")];
  a.send({ t: "text", text: "不知道" });
  a.send({ t: "choice", ref: "decision:p1_call", answer: "a" });
  const done = toViews(buildTranscript(a), { ctx, state: a.state }).dialogs.find((d) => d.phase === "p1_call");
  a.send({ t: "button", id: "end" });
  const dx = a.state.pending?.kind; // 還沒寫診斷：先問診斷
  a.send({ t: "text", text: "高血鉀" });
  return eq([...asked, !!done.done_turn, dx, !!a.state.ended], [false, "before_end", true, false, true, "before_end", true]);
});

// ── chart.js（右邊欄）──
out("== chart.js");
const chartOf = (inputs, opts = {}) => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: opts.mode || "teaching", level: "pgy", seed: 1 });
  for (const i of inputs) a.send(typeof i === "string" ? { t: "text", text: i } : i);
  return { c: buildChart(buildTranscript(a), { ctx, state: a.state }), a };
};
t("開場：什麼都還沒有", () => {
  const { c } = chartOf([]);
  return eq([c.vitals, c.labs.length, c.studies.length, c.orders.length, c.findings.length, c.newCount], [null, 0, 0, 0, 0, 0]);
});
t("量 vital signs：數值、標新", () => {
  const { c } = chartOf(["vital sign"]);
  return eq([c.vitals.rows.map((r) => `${r.key}=${r.value}`).join(" "), c.vitals.rows.every((r) => r.isNew)], ["BT=36.6 HR=108 BP=108/66 RR=20 SpO2=96", true]);
});
t("給 calcium：護理師主動報 vital signs，變的那一項標新、有前一次的值", () => {
  const { c } = chartOf(["vital sign", "EKG、monitor", "Ca glu 30 mL"]);
  const hr = c.vitals.rows.find((r) => r.key === "HR"), bp = c.vitals.rows.find((r) => r.key === "BP");
  return eq([hr.value, hr.prev, hr.trend, hr.isNew, bp.isNew], [96, 108, "down", true, false]);
});
t("再量一次一樣的數值：不標新，但還看得到前一次不同的值", () => {
  const { c } = chartOf(["vital sign", "EKG、monitor", "Ca glu 30 mL", "vital sign"]);
  const hr = c.vitals.rows.find((r) => r.key === "HR");
  return eq([hr.value, hr.prev, hr.isNew], [96, 108, false]);
});
t("EKG 判讀前不顯示報告；判讀後顯示；之後不再標新", () => {
  const { c: c1 } = chartOf(["EKG"]);
  const { c: c2 } = chartOf(["EKG", { t: "choice", ref: "img_ekg", answer: "a" }]);
  return eq([c1.studies[0].awaitingRead, c1.studies[0].report, c1.studies[0].isNew, !!c2.studies[0].report, c2.studies[0].isNew], [true, null, true, true, false]);
});
t("檢驗：等報告 → 回來後標新、CBC 拆成子項目", () => {
  const { c: c1 } = chartOf([{ t: "button", id: "order", targets: ["lab_cbc", "lab_k"] }]);
  const { c: c2 } = chartOf([{ t: "button", id: "order", targets: ["lab_cbc", "lab_k"] }, "等報告", "等報告"], { mode: "formal" }); // 教學模式等報告會扣額度，總醫師出來問，下一句會被當成回答
  return eq([c1.pendingReports.map((x) => x.id).sort().join(","), c2.labs.some((x) => x.name.startsWith("CBC ")), c2.labs.find((x) => x.name === "K")?.value], ["lab_cbc,lab_k", true, "7.0"]);
});
t("看報告：等得到的報告直接出來，不算一件事、不扣額度；沒在等的時候不會壞", () => {
  const { c, a } = chartOf([{ t: "button", id: "order", targets: ["lab_cbc", "lab_k"] }, { t: "button", id: "reports" }, { t: "button", id: "reports" }]);
  return eq([c.pendingReports.length, c.labs.find((x) => x.name === "K")?.value, a.state.n_actions, a.state.delays.length], [0, "7.0", 2, 0]);
});
t("看報告：藥效不會跟著提早", () => {
  const { a } = chartOf(["EKG、monitor", "Ca glu 30 mL", "RI 10U IV、D50W 2 amp IV", "抽 K"], { mode: "formal" });
  const effects = () => JSON.stringify(a.state.scheduled.filter((s) => s.type !== "lab" && s.type !== "study"));
  const before = effects(), k = a.state.vars.K;
  a.send({ t: "button", id: "reports" });
  return eq([before !== "[]", effects() === before, a.state.vars.K === k], [true, true, true]);
});
t("已執行的處置、病史（病歷沒有記載的不列）", () => {
  const { c } = chartOf(["EKG、monitor", "Ca glu 30 mL", "有沒有吃什麼藥", "家族史", "有沒有開過刀"], { mode: "formal" }); // 教學模式做錯時下一句會被當成總醫師提問的回答
  return eq([c.orders.map((o) => `${o.id}:${o.detail}`).join(","), c.findings.map((f) => f.key).join(",")],
    ["nurse_monitor:,med_calcium_gluconate:30 mL IV", "history:meds,history:family,history:pmh.surgery"]);
});
t("點選的醫囑和打字一樣（件數、執行）", () => {
  const a = createSession(ctx, { caseId: "hyperk_ckd4", mode: "teaching", level: "pgy", seed: 1 });
  const r = a.send({ t: "button", id: "order", targets: ["img_ekg", "nurse_monitor", "zzz"] });
  return eq([r.trace.executed.map((e) => e.id), r.trace.counted, a.state.phase], [["img_ekg", "nurse_monitor"], 2, "p2_ekg_changes"]);
});
t("config/quick_orders.json 的 id 都在字庫", () => {
  const bad = J("config/quick_orders.json").groups.flatMap((g) => g.items).filter((it) => !ctx.lex.orderInfo.has(it.id)).map((it) => it.id);
  return bad.length ? `不在字庫：${bad}` : true;
});

// ── 用劇本從頭玩 ──
const ROLE = { user: "你", system: "系統" };
function viewText(v) {
  if (v.kind === "bubble") return `${v.side === "user" ? "  >> " : ""}${v.who}：${v.text}`;
  if (v.kind === "note") return v.tone === "divider" ? `---- ${v.text} ----` : `  [${v.label || ROLE[v.tone] || v.tone}] ${v.text}`;
  const lines = [`  ┌ 〔${v.tone}〕${v.title}`];
  for (const b of v.blocks) {
    if (b.type === "text") lines.push(`  │ ${b.hidden ? b.placeholder : b.text}`);
    else if (b.type === "list") lines.push(...b.items.map((x) => `  │ • ${x}`));
    else if (b.type === "image") lines.push(`  │ 〔圖片 ${b.src}〕`);
    else if (b.type === "lab") lines.push(...b.rows.map((r) => `  │ ${r.name}  ${r.value} ${r.unit}${r.flag ? " " + r.flag : ""}  (${r.ref})`));
    else if (b.type === "choices") lines.push(...b.options.map((o) => `  │ ${b.enabled ? "[ ]" : "   "} ${o.label}. ${o.text}${o.mark ? `  ← ${o.mark}` : ""}`));
    else if (b.type === "table") lines.push(...b.rows.map((r) => `  │ ${r.filter(Boolean).join(" ｜ ")}`));
    else if (b.type === "result") lines.push(`  │ ${b.correct === null ? "•" : b.correct ? "✓" : "✗"} ${b.text}`);
  }
  for (const a of v.actions) lines.push(`  │ 〔按鈕：${a.label}〕`);
  lines.push("  └");
  return lines.join("\n");
}

const inputOf = (stp) => stp.raw || (typeof stp.input === "string" ? { t: "text", text: stp.input } : stp.input) || null;
/** 劇本的 {"undo": n | "pause" | "flag"}：和介面的按鈕一樣，用 undoTo */
function undoStep(s, u) {
  if (typeof u === "number") return s.undo(u);
  if (u === "pause") return s.undoTo(s.state.paused.undo_keep);
  if (u === "flag") {
    const f = s.turns.flatMap((t) => t.events).filter((e) => e.type === "flag" && e.undo_keep !== undefined).pop();
    return s.undoTo(f.undo_keep);
  }
}

function play(file, modeOverride) {
  const sc = J(`tests/scenarios/${file}`);
  const level = sc.level || (sc.levels || ["pgy"])[0];
  const mode = modeOverride || sc.mode;
  const c = ctxFor(sc.case, sc.case_patch);
  const s = createSession(c, { caseId: sc.case, mode, level, seed: sc.seed ?? 1 });
  // 換成正式模式時，教學模式裡回答決策點提問的輸入不送（正式模式沒有提問，送了會變成醫囑）
  let skip = new Set();
  if (modeOverride && modeOverride !== sc.mode) {
    const tch = createSession(c, { caseId: sc.case, mode: sc.mode, level, seed: sc.seed ?? 1 });
    sc.steps.forEach((stp, i) => {
      if (stp.undo !== undefined) { undoStep(tch, stp.undo); return; }
      const input = inputOf(stp);
      if (!input) return;
      const r = tch.send(input);
      if (r.trace?.decision) skip.add(i);
    });
  }
  const transient = [];
  sc.steps.forEach((stp, i) => {
    if (skip.has(i)) return;
    if (stp.undo !== undefined && mode === "formal") return; // 正式模式沒有退回按鈕
    if (stp.undo !== undefined) { undoStep(s, stp.undo); transient.push(`（第 ${i + 1} 步：退回 ${stp.undo}）`); return; }
    const input = inputOf(stp);
    if (!input) return;
    const r = s.send(input);
    if (r.trace === null) for (const e of r.events) if (e.type === "say") transient.push(`（第 ${i + 1} 步，暫時顯示）${e.text}`);
  });
  const { views, unknown } = toViews(buildTranscript(s), { ctx: c, state: s.state, asset: (x) => `cases/${sc.case}/${x}` });
  const d = s.debrief();
  return { sc, mode, level, s, views, unknown, transient, d };
}

for (const file of playFiles) {
  // 劇本本身的模式各玩一次；教學模式的劇本另外用正式模式玩一次（去掉回答決策點提問的輸入）。
  // 正式模式的劇本不能反過來玩：教學模式會把第一句話當成提問的回答
  const own = J(`tests/scenarios/${file}`).mode;
  for (const mode of own === "teaching" ? ["teaching", "formal"] : [own]) {
    const r = play(file, mode);
    out(`\n== 從頭玩：${r.sc.id}（${r.mode}，${r.level}）`);
    t(`${r.sc.id}／${mode}：沒有介面不會畫的事件`, () => eq(r.unknown, []));
    t(`${r.sc.id}／${mode}：從存檔恢復後畫面一樣`, () => {
      const b = createSession(ctxFor(r.sc.case, r.sc.case_patch), null, JSON.parse(JSON.stringify(r.s.record)));
      const v2 = toViews(buildTranscript(b), { ctx: ctxFor(r.sc.case, r.sc.case_patch), state: b.state, asset: (x) => `cases/${r.sc.case}/${x}` }).views;
      return JSON.stringify(v2) === JSON.stringify(r.views) || "畫面不同";
    });
    // 回饋的清單和分數要對得起來：key、must 的分數加總 = 滿分；拿到的分數 + 扣分 = 不含加分的得分
    t(`${r.sc.id}／${mode}：回饋清單的分數和總分一致`, () => {
      const scored = [...r.d.checklist.key, ...r.d.checklist.must];
      const sum = (xs, f) => xs.reduce((a, x) => a + x[f], 0);
      const other = r.d.score.breakdown.filter((b) => ["finding", "rule"].includes(b.source));
      return eq([sum(scored, "points"), sum(scored, "got") + sum(other, "points")], [r.d.score.max, r.d.score.base]);
    });
    if (mode === "formal") {
      t(`${r.sc.id}／formal：沒有講解、提示、提問、標示`, () => {
        const bad = r.views.filter((v) => ["explain", "hint", "decision", "major", "pause"].includes(v.tone) || (v.tone === "minor"));
        return bad.length ? bad.map((v) => v.title || v.text).join("；") : true;
      });
    }
    if (verbose) {
      for (const v of r.views) out(viewText(v));
      for (const x of r.transient) out(x);
      out(`  ⇒ 輸入框：${inputPlaceholder(r.s.state)}`);
      out(`  ⇒ 回饋：${r.d.result}，${r.d.score.total}／${r.d.score.max}（${r.d.score.percent}%），錯誤 ${r.d.findings.map((f) => `${f.severity} ${f.label}`).join("、") || "無"}`);
    }
  }
}

out(`\n== 網頁測試 ${pass}/${pass + fail} 通過`);
