// 跑病例引擎的劇本（tests/scenarios/）。格式見 tests/scenarios/README.md。
// 用法（在專案根目錄）：python3 tools/run_scenarios.py [-v] [劇本檔名 ...]
// 也可以直接跑：jsc -m tests/run_scenarios.mjs -- 檔名.json ...（jsc 不能列資料夾，所以檔名由 Python 傳進來）
import { DATA_FILES, buildContext, newRecord, start, replay, metaKind, hintFor, demoRecord } from "../engine/session.js";
import { step } from "../engine/step.js";
import { getPath, setPath } from "../engine/state.js";
import { score } from "../engine/scoring.js";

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
const files = args.filter((a) => !a.startsWith("-"));
const J = (p) => JSON.parse(read(p));

const shared = {};
for (const [k, p] of Object.entries(DATA_FILES)) shared[k] = J(p);
const ctxCache = new Map();
/** case_patch：只給這份劇本用、改在記憶體裡的病例欄位（{"evaluation.order": [...]}，路徑對應的值整個換掉），測引擎機制用，不改病例檔 */
function ctxFor(caseId, patch = null) {
  const key = patch ? `${caseId}|${JSON.stringify(patch)}` : caseId;
  if (!ctxCache.has(key)) {
    const caseData = J(`cases/${caseId}/case.json`);
    for (const [p, v] of Object.entries(patch || {})) setPath(caseData, p, v);
    ctxCache.set(key, buildContext({ ...shared, caseData }));
  }
  return ctxCache.get(key);
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sortIds = (xs) => [...xs].sort();
/** 部分相符：expect 裡寫的欄位都要一樣 */
const partial = (obj, exp) => Object.entries(exp).every(([k, v]) => same(obj?.[k], v));
/** "K"、"flags.x" 讀 state.vars；"$.n_actions" 讀 state 本身 */
const statePath = (st, p) => (p.startsWith("$.") ? getPath(st, p.slice(2)) : getPath(st.vars, p));

function checkStep(exp, r, st, newFindings = []) {
  const errs = [];
  if (exp.findings_new) {
    const got = newFindings.map((f) => ({ key: f.key, severity: f.severity }));
    if (!exp.findings_new.length ? got.length : !(got.length === exp.findings_new.length && exp.findings_new.every((e) => newFindings.some((f) => partial(f, e)))))
      errs.push(`這一步新增的錯誤應該是 ${JSON.stringify(exp.findings_new)}，實際 ${JSON.stringify(got)}`);
  }
  // 回覆的文字：說話、提示、講解的 text，決策點提問的 prompt 和 feedback
  const says = r.events.flatMap((e) => [e.text, e.prompt, e.feedback]).filter((x) => typeof x === "string");
  if (exp.executed) {
    const got = r.trace.executed.map((e) => e.id);
    if (!same(sortIds(got), sortIds(exp.executed))) errs.push(`executed 應該是 ${JSON.stringify(exp.executed)}，實際 ${JSON.stringify(got)}`);
  }
  if ("pending" in exp) {
    const got = r.trace.pending ? { asking: r.trace.pending.asking, id: r.trace.pending.id } : null;
    if (!(exp.pending === null ? got === null : got && partial(r.trace.pending, exp.pending))) errs.push(`pending 應該是 ${JSON.stringify(exp.pending)}，實際 ${JSON.stringify(r.trace.pending)}`);
  }
  if (exp.counted !== undefined && r.trace.counted !== exp.counted) errs.push(`算了 ${r.trace.counted} 件事，應該是 ${exp.counted}`);
  for (const [p, v] of Object.entries(exp.state || {})) {
    const got = statePath(st, p);
    if (!same(got, v)) errs.push(`狀態 ${p} 應該是 ${JSON.stringify(v)}，實際 ${JSON.stringify(got)}`);
  }
  for (const s of exp.say_includes || []) if (!says.some((t) => t.includes(s))) errs.push(`沒有出現「${s}」`);
  for (const s of exp.say_excludes || []) if (says.some((t) => t.includes(s))) errs.push(`不應該出現「${s}」`);
  for (const e of exp.events_include || []) if (!r.events.some((x) => partial(x, e))) errs.push(`沒有事件 ${JSON.stringify(e)}`);
  for (const e of exp.events_exclude || []) if (r.events.some((x) => partial(x, e))) errs.push(`不應該有事件 ${JSON.stringify(e)}`);
  // 給介面的選擇題不能帶正確答案（決策點提問、影像判讀）
  for (const x of r.events) if (x.type === "decision" && (x.choices || []).some((c) => "correct" in c)) errs.push("決策點提問的選項帶了正確答案");
  for (const x of r.events) if (x.type === "study" && (x.choices || []).some((c) => "correct" in c)) errs.push("影像選擇題的選項帶了正確答案");
  for (const a of exp.answered || []) if (!r.trace.answered.some((x) => partial(x, a))) errs.push(`沒有回答 ${JSON.stringify(a)}，實際 ${JSON.stringify(r.trace.answered)}`);
  for (const f of exp.fired_include || []) if (!r.trace.fired.some((x) => partial(x, f))) errs.push(`沒有觸發 ${JSON.stringify(f)}`);
  for (const f of exp.fired_exclude || []) if (r.trace.fired.some((x) => partial(x, f))) errs.push(`不應該觸發 ${JSON.stringify(f)}`);
  for (const [id, fields] of Object.entries(exp.done_record || {})) {
    const rec = st.done[id]?.[st.done[id].length - 1];
    if (!rec || !partial(rec, fields)) errs.push(`${id} 的執行紀錄應該包含 ${JSON.stringify(fields)}，實際 ${JSON.stringify(rec)}`);
  }
  return errs;
}

function checkFinal(exp, st, db) {
  const errs = [];
  if (exp.result !== undefined && db.result !== exp.result) errs.push(`結果應該是 ${exp.result}，實際 ${db.result}`);
  for (const k of ["total", "max", "percent", "extra"]) {
    const want = k === "total" ? exp.score : exp[k];
    if (want !== undefined && db.score[k] !== want) errs.push(`分數 ${k} 應該是 ${want}，實際 ${db.score[k]}（${db.score.breakdown.map((b) => `${b.ref} ${b.points}`).join("、")}）`);
  }
  for (const f of exp.findings_include || []) if (!db.findings.some((x) => partial(x, f))) errs.push(`最後應該有錯誤 ${JSON.stringify(f)}，實際 ${JSON.stringify(db.findings.map((x) => [x.key, x.severity]))}`);
  for (const f of exp.findings_exclude || []) if (db.findings.some((x) => partial(x, f))) errs.push(`最後不應該有錯誤 ${JSON.stringify(f)}`);
  if (exp.findings_exact) {
    const got = db.findings.map((x) => `${x.key}:${x.severity}`).sort();
    if (!same(got, [...exp.findings_exact].sort())) errs.push(`全部的錯誤應該是 ${JSON.stringify(exp.findings_exact)}，實際 ${JSON.stringify(got)}`);
  }
  for (const [path, v] of Object.entries(exp.debrief || {})) {
    const got = getPath(db, path);
    if (!same(got, v)) errs.push(`回饋 ${path} 應該是 ${JSON.stringify(v)}，實際 ${JSON.stringify(got)}`);
  }
  for (const [p, v] of Object.entries(exp.state || {})) {
    const got = statePath(st, p);
    if (!same(got, v)) errs.push(`最後狀態 ${p} 應該是 ${JSON.stringify(v)}，實際 ${JSON.stringify(got)}`);
  }
  for (const id of exp.done_includes || []) if (!st.done[id] && !st.asked[id]) errs.push(`最後應該做過 ${id}`);
  for (const id of exp.done_excludes || []) if (st.done[id] || st.asked[id]) errs.push(`最後不應該做過 ${id}`);
  return errs;
}

function show(r) {
  for (const e of r.events) {
    if (e.type === "say") out(`      [${e.speaker}] ${e.text}`);
    else if (e.type === "lab") out(`      [檢驗] ${e.name}：${e.text}`);
    else if (e.type === "study") out(`      [影像] ${e.name}（${e.state ?? "-"}）：${e.report}${e.choices ? `（選擇題 ${e.choices.length} 項）` : ""}`);
    else if (e.type === "drug_card") out(`      [藥物卡] ${e.name}`);
    else if (e.type === "choice_result") out(`      [判讀] ${e.answer} ${e.correct ? "正確" : "錯誤"}`);
    else if (e.type === "pause") out(`      [暫停] ${[...e.steps, ...(e.findings || [])].join("、")}：${e.explanation.join(" ")}`);
    else if (e.type === "flag") out(`      [標示 ${e.severity}] ${[...e.steps, ...(e.findings || [])].join("、")}`);
    else if (e.type === "end") out(`      [結束] ${e.reason}：${(e.findings || []).join("、")}`);
    else if (e.type === "hint") out(`      [提示 ${e.level}/${e.max_level}] ${e.label}：${e.text}`);
    else if (e.type === "decision") out(`      [${e.speaker}提問 ${e.phase}] ${e.prompt}${e.choices ? `　選項：${e.choices.map((c) => `${c.label}（${c.id}）. ${c.text}`).join("　")}` : ""}`);
    else if (e.type === "decision_result") out(`      [提問結果] ${e.grade === "acceptable" ? "可接受" : e.correct ? "答對" : "答錯"}（${e.recognized.map((x) => x.label).join("、") || e.answer}${e.missed ? `；漏了 ${e.missed.map((x) => x.label).join("、") || "無"}` : ""}）：${e.feedback}`);
    else if (e.type === "explain") out(`      [講解] ${e.label}：${e.text}`);
    else if (e.type === "undo") out(`      [退回] 保留前 ${e.keep} 筆輸入`);
  }
  const t = r.trace;
  if (!t.turn) return; // 提示、退回不是重播的輸入，沒有 trace
  out(`      ── 算 ${t.counted} 件（累計 ${t.n_after}）　階段 ${t.phase} 額度 ${t.budget ?? "不限"}${t.pending ? `　等待 ${t.pending.asking} ${t.pending.id ?? ""}` : ""}${t.fired.length ? `　生效：${t.fired.map((f) => f.type + ":" + f.source).join("、")}` : ""}`);
  const ds = t.relevance.filter((x) => x.cost);
  if (ds.length) out(`      ── 延誤：${ds.map((d) => `${d.id}（${d.relevance} ${d.cost}）`).join("、")}${t.delays.some((d) => !d.applied) ? "　→ 同一則訊息做到第一優先，不扣" : ""}`);
  if (t.phase_changes.length) out(`      ── 階段：${t.phase_changes.map((c) => `${c.from} → ${c.to}（${c.how}）`).join("、")}`);
  if (t.exhausted.length) out(`      ── 額度用完：${t.exhausted.map((x) => `${x.phase} ${x.severity}`).join("、")}`);
  if (t.rules_fired.length) out(`      ── 劇情事件：${t.rules_fired.join("、")}`);
  if (t.success) out("      ── 達成成功條件");
  if (t.ended) out(`      ── 結束：${t.ended.reason}`);
}

function showDebrief(db) {
  out(`      ══ 結果 ${db.result}　分數 ${db.score.total}/${db.score.max}（${db.score.percent}%，額外 ${db.score.extra}）`);
  for (const f of db.findings) out(`      ══ ${f.severity} ${f.key}：${f.label}`);
}

/** 跑一份劇本的一個層級，回傳錯誤、最後的狀態和回饋 */
function runOne(sc, level) {
  const ctx = ctxFor(sc.case, sc.case_patch);
  const record = newRecord({ caseId: sc.case, mode: sc.mode, level, seed: sc.seed });
  let { state, events } = start(ctx, record);
  const errs = [];
  const states = [state];
  let lastFlag = null; // 最後一個可以退回的標示（{"undo": "flag"}）
  if (verbose) show({ events, trace: {} });
  if (sc.expect_opening) for (const e of checkStep(sc.expect_opening, { events, trace: {} }, state)) errs.push(`開場：${e}`);
  const emptyR = (events = []) => ({ events, trace: { executed: [], answered: [], fired: [], relevance: [], delays: [], phase_changes: [], exhausted: [], rules_fired: [], pending: state.pending, counted: 0 } });
  sc.steps.forEach((s, i) => {
    const input0 = s.input !== undefined ? { t: "text", text: s.input } : s.raw;
    const meta = input0 ? metaKind(ctx, state, input0) : null;
    // 提示：session 層處理，不放進輸入清單、不改 state，紀錄寫進 meta_log
    if (meta === "hint") {
      const before = JSON.stringify(state);
      const h = hintFor(ctx, state, record);
      if (h.entry) record.meta_log.push(h.entry);
      if (JSON.stringify(state) !== before) errs.push(`第 ${i + 1} 步：提示改到了 state`);
      const r = emptyR(h.events);
      if (verbose) { out(`  ${i + 1}. ${input0.t === "text" ? input0.text : JSON.stringify(input0)}（提示）`); show(r); }
      for (const e of checkStep(s.expect || {}, r, state)) errs.push(`第 ${i + 1} 步（提示）：${e}`);
      return;
    }
    // 文字或按鈕的退回：教學模式等於 {"undo": 1}，正式模式只回一句話
    if (meta === "undo" && ctx.config.modes[sc.mode].undo === false) {
      const r = emptyR([{ type: "say", speaker: "system", text: ctx.replies.undo_off[0] }]);
      if (verbose) { out(`  ${i + 1}. ${input0.text ?? JSON.stringify(input0)}（正式模式不能退回）`); show(r); }
      for (const e of checkStep(s.expect || {}, r, state)) errs.push(`第 ${i + 1} 步：${e}`);
      return;
    }
    // 退回：{"undo": n} 拿掉最後 n 筆輸入；{"undo": "pause"} 退回到暫停時引擎建議的時間點。之後從頭重播
    if (s.undo !== undefined || meta === "undo") {
      const u = meta === "undo" ? 1 : s.undo;
      const keep = u === "pause" ? state.paused?.undo_keep : u === "flag" ? lastFlag?.undo_keep : record.inputs.length - u;
      if (keep === undefined || keep === null) { errs.push(`第 ${i + 1} 步：沒有暫停，不能退回到暫停點`); return; }
      record.inputs.splice(keep);
      states.splice(keep + 1);
      state = replay(ctx, record).state;
      if (!same(state, states[keep])) errs.push(`第 ${i + 1} 步：退回後重播的狀態和當時的狀態不同`);
      if (verbose) out(`  ${i + 1}. （退回，保留前 ${keep} 筆輸入）　階段 ${state.phase} 額度 ${state.budget ?? "不限"}`);
      for (const e of checkStep(s.expect || {}, emptyR(), state)) errs.push(`第 ${i + 1} 步（退回）：${e}`);
      return;
    }
    const input = input0;
    record.inputs.push(input);
    const before = state.findings.length;
    const r = step(ctx, state, input);
    state = r.state;
    states.push(state);
    lastFlag = [...r.events].reverse().find((e) => e.type === "flag" && e.undo_keep !== undefined) || lastFlag;
    if (verbose) { out(`  ${i + 1}. ${input.t === "text" ? input.text : JSON.stringify(input)}`); show(r); }
    const exp = { ...(s.expect || {}), ...(s.expect_by_level?.[level] || {}) };
    for (const e of checkStep(exp, r, state, state.findings.slice(before))) errs.push(`第 ${i + 1} 步「${s.input ?? JSON.stringify(s.raw)}」：${e}`);
    if (exp.delays_applied !== undefined) {
      const got = r.trace.delays.filter((d) => d.applied).map((d) => ({ id: d.act.id, relevance: d.relevance, cost: d.cost }));
      if (JSON.stringify(got) !== JSON.stringify(exp.delays_applied)) errs.push(`第 ${i + 1} 步：實際扣的延誤 ${JSON.stringify(got)}，應該是 ${JSON.stringify(exp.delays_applied)}`);
    }
  });
  const db = score(ctx, state, { record });
  if (verbose) showDebrief(db);
  const expFinal = { ...(sc.expect_final || {}), ...(sc.expect_final_by_level?.[level] || {}) };
  for (const e of checkFinal(expFinal, state, db)) errs.push(e);
  // 回饋是純函式：算兩次要一樣，而且不能改到 state
  if (!same(score(ctx, state, { record }), db)) errs.push("回饋算兩次的結果不同");

  // 重播：從輸入清單重算，結果要完全一樣（確定性）
  const re = replay(ctx, record);
  if (!same(re.state, state)) errs.push("重播的結果和逐步執行不同（引擎不是確定性的）");
  // 退回：拿掉最後一筆重播，要等於倒數第二步的狀態
  if (record.inputs.length) {
    const back = replay(ctx, { ...record, inputs: record.inputs.slice(0, -1) });
    if (!same(back.state, states[states.length - 2])) errs.push("退回一步後重播的狀態，和當時的狀態不同");
  }

  return { errs, state, db };
}

let failed = 0, total = 0;
for (const f of files) {
  const sc = J(`tests/scenarios/${f}`);
  total++;
  // levels：同一份輸入在多個層級各跑一次；same_across_levels 列的狀態欄位要完全相同
  const levels = sc.levels || [sc.level];
  const errs = [];
  const runs = {};
  for (const lv of levels) {
    if (verbose) out(`== ${sc.id}（${lv}）：${sc.title}`);
    const r = runOne(sc, lv);
    runs[lv] = r;
    for (const e of r.errs) errs.push(levels.length > 1 ? `[${lv}] ${e}` : e);
    if (verbose) out("");
  }
  for (const path of sc.same_across_levels || []) {
    const base = getPath(runs[levels[0]].state, path);
    for (const lv of levels.slice(1)) if (!same(getPath(runs[lv].state, path), base)) errs.push(`${path} 在 ${levels[0]} 和 ${lv} 不同：${JSON.stringify(base)} ／ ${JSON.stringify(getPath(runs[lv].state, path))}`);
  }
  if (errs.length) failed++;
  const last = runs[levels[levels.length - 1]];
  out(`${errs.length ? "✗" : "✓"} ${sc.id}：${sc.title}（${levels.join("、")}；${sc.steps.length} 步、${last.state.n_actions} 件事；${last.db.result} ${last.db.score.percent}%）`);
  for (const e of errs) out(`    ${e}`);
}
// 示範參考（病例的 debrief.demo）：每個開放的層級都要照標準做完、沒有任何錯誤，
// 總醫師不出來提問、不暫停、沒有標錯，最後結束而且不是在等回答（回饋畫面只能看，有錯就是示範寫錯了）
for (const c of J("cases/catalog.json").cases) {
  let caseData;
  try { caseData = J(`cases/${c.case_id}/case.json`); } catch { continue; } // 還沒有 case.json
  if (!caseData.debrief?.demo) continue;
  total++;
  const ctx = ctxFor(c.case_id);
  const errs = [];
  const levels = caseData.levels?.allowed || ["clerk", "pgy", "r"];
  for (const lv of levels) {
    const rec = demoRecord(ctx, { caseId: c.case_id, level: lv });
    const r = replay(ctx, rec);
    const db = score(ctx, r.state, { record: rec });
    const bad = r.turns.flatMap((t) => t.events).filter((e) => ["decision", "pause", "flag"].includes(e.type)).map((e) => e.type);
    if (verbose) { out(`== 示範 ${c.case_id}（${lv}）`); for (const t of r.turns) { out(`  ${t.input.t === "text" ? t.input.text : JSON.stringify(t.input)}`); show(t); } showDebrief(db); }
    if (db.findings.length) errs.push(`[${lv}] 有錯誤：${db.findings.map((f) => `${f.key}:${f.severity}`).join("、")}`);
    if (bad.length) errs.push(`[${lv}] 出現 ${[...new Set(bad)].join("、")}`);
    if (!r.state.ended || r.state.pending) errs.push(`[${lv}] 沒有結束（ended ${!!r.state.ended}、pending ${r.state.pending?.asking || "無"}）`);
    if (db.result !== "通過") errs.push(`[${lv}] 結果是 ${db.result}`);
  }
  if (errs.length) failed++;
  out(`${errs.length ? "✗" : "✓"} 示範參考 ${c.case_id}（${levels.join("、")}；${caseData.debrief.demo.inputs.length} 筆輸入）`);
  for (const e of errs) out(`    ${e}`);
}
out(`== 劇本 ${total - failed}/${total} 通過`);
