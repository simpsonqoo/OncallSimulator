// 瀏覽器測試：用真的 DOM 掛上練習畫面，照劇本（tests/scenarios/）模擬打字、按 Enter、點按鈕，
// 檢查（1）沒有例外（2）沒有介面不會畫的事件（3）經過介面送出的輸入，和直接送給引擎的結果一樣（4）存檔恢復後畫面一樣。
// 網址參數：scenario=劇本檔名、mode=teaching|formal（換模式時，回答決策點提問的輸入不送）、
//           stop=只做前 N 步、screen=play|debrief|fix|start|workup|drawer（最後顯示哪個畫面，給截圖用；
//           workup：打開「檢驗」，drawer：打開右邊欄的抽屜，fix：回饋畫面按第一個「看正確做法」，
//           檢查原本的對話全部還在、正確醫囑插在第 keep 筆之後、畫面是唯讀的、原本的紀錄沒變；
//           demo：回饋畫面按「看示範參考」；result 另外檢查示範參考、「回到檢討」「回到醫囑」）
import { createSession, demoRecord } from "../../engine/session.js";
import { loadShared, loadCatalog, loadSelection, loadQuickOrders, contextFor, fetchJSON } from "../../web/data.js";
import { makeStore, memoryStorage } from "../../web/store.js";
import { mountPlay } from "../../web/play.js";
import { mountDebrief } from "../../web/debrief.js";
import { mountStart } from "../../web/start.js";

const q = new URLSearchParams(location.search);
const out = document.getElementById("result");
const log = [];
const errors = [];
window.addEventListener("error", (e) => errors.push(`error: ${e.message}`));
window.addEventListener("unhandledrejection", (e) => errors.push(`rejection: ${e.reason?.message || e.reason}`));
const origWarn = console.warn;
console.warn = (...a) => { errors.push(`warn: ${a.map(String).join(" ")}`); origWarn(...a); };
window.confirm = () => true; // 無頭瀏覽器不能按對話框

function finish(ok) {
  out.hidden = q.get("screen") !== "result";
  out.textContent = `${ok && !errors.length ? "PASS" : "FAIL"}\n${[...errors, ...log].join("\n")}`;
  document.title = ok && !errors.length ? "PASS" : "FAIL";
}

const $$ = (sel) => [...document.querySelectorAll(sel)];
const byText = (sel, re) => $$(sel).filter((b) => re.test(b.textContent));

/** 介面不允許這個操作（暫停中、結束後輸入框鎖住；選擇題已經關掉）：劇本在測引擎本身，介面這邊兩邊都不送 */
class NotAllowed extends Error {}

function typeAndEnter(text) {
  // 結束前問診斷的視窗：打在視窗裡，按「送出並結束」
  const dx = document.querySelector("dialog.diagnosis-dialog[open]");
  if (dx) {
    const t = dx.querySelector("textarea");
    t.value = text;
    t.dispatchEvent(new Event("input"));
    click(dx.querySelector(".dialog-actions button"), "送出並結束");
    return;
  }
  // 總醫師的提問視窗打開時，回答打在視窗裡（外面的輸入框被視窗擋住）
  const dlg = document.querySelector("dialog.decision-dialog[open]");
  const ta = dlg ? dlg.querySelector(".decision-input:not([hidden]) textarea") : document.querySelector(".input-row textarea");
  if (!ta || ta.disabled || ta.closest("[hidden]")) throw new NotAllowed(`輸入框鎖住，不能打「${text}」`);
  ta.value = text;
  ta.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
}

function click(el, what) {
  if (!el) throw new Error(`找不到按鈕：${what}`);
  if (el.disabled) throw new Error(`按鈕不能按：${what}`);
  el.click();
}

/** 藥物資料卡可以收合：新的練習查兩次劑量，收合第一張，送出第二次之後重畫，第一張要維持收合、第二張展開 */
async function checkFold(ctx, sc, mode, level, mount) {
  const ids = [...ctx.formulary.keys()].filter((id) => ctx.lex.orderInfo.has(id)).slice(0, 2);
  if (!ids.length) return log.push("藥典沒有藥，略過收合檢查");
  const s = createSession(ctx, { caseId: sc.case, mode, level, seed: sc.seed ?? 1 });
  mount(s);
  const lookup = (id) => {
    click(byText(".tools button", /^查劑量$/)[0], "查劑量");
    const search = document.querySelector("dialog .dialog-body input[type=search]");
    const name = ctx.lex.orderInfo.get(id).name;
    search.value = name;
    search.dispatchEvent(new Event("input"));
    click($$(".dose-item").find((b) => b.firstChild.textContent === name), `藥 ${name}`);
  };
  lookup(ids[0]);
  const card = document.querySelector(".chat details.card.tone-drug");
  if (!card || !card.open) return errors.push("收合：查劑量之後沒有展開的藥物資料卡");
  card.querySelector("summary").click();
  await new Promise((r) => setTimeout(r, 0)); // toggle 事件是非同步的
  lookup(ids[1] || ids[0]);
  const cards = $$(".chat details.card.tone-drug");
  if (cards.length !== 2 || cards[0].open || !cards[1].open) errors.push(`收合：重畫之後狀態不對（${cards.map((c) => (c.open ? "展開" : "收合")).join("、")}）`);
  else log.push("收合：藥物資料卡收合後，重畫仍維持收合");
}

async function main() {
  const shared = await loadShared();
  const quickOrders = await loadQuickOrders();
  const file = q.get("scenario") || "hyperk_ckd4_standard_pgy.json";
  const sc = await fetchJSON(`tests/scenarios/${file}`);
  const mode = q.get("mode") || sc.mode;
  const level = sc.level || (sc.levels || ["pgy"])[0];
  const stop = q.has("stop") ? +q.get("stop") : Infinity;
  const ctx = await contextFor(shared, sc.case);
  const inputOf = (stp) => stp.raw || (typeof stp.input === "string" ? { t: "text", text: stp.input } : stp.input) || null;

  // 換模式時：教學模式裡回答決策點提問的輸入不送（同 tests/run_web_tests.mjs）
  const skip = new Set();
  if (mode !== sc.mode) {
    const t = createSession(ctx, { caseId: sc.case, mode: sc.mode, level, seed: sc.seed ?? 1 });
    sc.steps.forEach((s, i) => { if (s.undo !== undefined) return; const inp = inputOf(s); if (inp && t.send(inp).trace?.decision) skip.add(i); });
  }

  const store = makeStore(memoryStorage());
  const session = createSession(ctx, { caseId: sc.case, mode, level, seed: sc.seed ?? 1 });
  const cur = { record: session.record, number: "01", pick: "self" };
  store.saveCurrent(cur); // 和 web/app.js 一樣：開始時就存
  const root = document.getElementById("app");
  let debriefCalled = false;
  const mount = (s, preview = null) => mountPlay({ preview,
    root, ctx, orders: shared.orders.orders, quickOrders, session: s, meta: { caseId: sc.case, number: "01" },
    labels: { mode: shared.modes[mode].label, level: shared.levels.levels[level].label },
    save: () => store.saveCurrent({ ...cur, record: s.record }),
    onDebrief: () => { debriefCalled = true; }, onLeave: () => {},
  });
  mount(session);

  // 注音組字中按 Enter 不能送出
  const ta = document.querySelector(".input-row textarea");
  ta.value = "測試";
  ta.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true }));
  if (session.record.inputs.length !== 0) errors.push("組字中按 Enter 送出了");
  ta.value = "";

  // 自動補齊（PGY、R 才有）：打 Kali 跳出清單，組字中關掉，Tab 插入標準名稱和空白，Enter 沒選過照常送出
  {
    const typeIn = (v) => { ta.value = v; ta.setSelectionRange(v.length, v.length); ta.dispatchEvent(new Event("input")); };
    const list = document.querySelector(".ac-list");
    const shown = () => !!list && !list.hidden && list.querySelectorAll(".ac-item").length > 0;
    typeIn("給 Kali");
    if (!shared.levels.levels[level].autocomplete) {
      if (shown()) errors.push(`補齊：${level} 不應該有自動補齊`);
    } else {
      if (!shown() || !/Kalimate/.test(list.textContent)) errors.push("補齊：打「給 Kali」沒有跳出 Kalimate");
      ta.dispatchEvent(new CompositionEvent("compositionstart"));
      if (shown()) errors.push("補齊：組字中清單應該關掉");
      ta.dispatchEvent(new CompositionEvent("compositionend"));
      if (!shown()) errors.push("補齊：組字結束後清單沒有回來");
      ta.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", isComposing: true, bubbles: true }));
      if (list.querySelector(".ac-item.on")) errors.push("補齊：組字中攔截了方向鍵");
      const items = [...list.querySelectorAll(".ac-item")];
      const want = items.findIndex((x) => /Kalimate/.test(x.textContent));
      for (let k = 0; k <= want; k++) ta.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
      ta.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
      if (ta.value !== "給 calcium polystyrene sulfonate ") errors.push(`補齊：Tab 插入後是「${ta.value}」`);
      if (shown()) errors.push("補齊：插入後清單應該關掉");
      if (session.record.inputs.length !== 0) errors.push("補齊：選取時送出了");
      typeIn("Bos");
      ta.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      if (shown()) errors.push("補齊：Esc 沒有關掉清單");
      log.push("補齊：Kali → calcium polystyrene sulfonate；組字中不啟動；Tab 插入；Esc 關閉");
    }
    ta.value = "";
    ta.dispatchEvent(new Event("input"));
  }

  // 照劇本操作介面；同時把同樣的輸入直接送給引擎，最後比對
  const direct = createSession(ctx, { caseId: sc.case, mode, level, seed: sc.seed ?? 1 });
  let n = 0;
  for (const [i, stp] of sc.steps.entries()) {
    if (n >= stop) break;
    if (skip.has(i)) continue;
    if (stp.undo !== undefined) {
      if (mode === "formal") continue;
      if (typeof stp.undo === "number") {
        for (let k = 0; k < stp.undo; k++) click(byText(".tools button", /^退回$/)[0], "退回");
        direct.undo(stp.undo);
      } else {
        const re = stp.undo === "pause" ? /^退回到出錯之前/ : /^退回到這步之前/;
        const btn = byText(".card-actions button", re).pop();
        const keep = +btn.textContent.match(/保留前 (\d+) 筆/)[1];
        click(btn, `undo ${stp.undo}`);
        direct.undoTo(keep);
      }
      n++;
      continue;
    }
    const inp = inputOf(stp);
    if (!inp) continue;
    if (mode === "formal" && inp.t === "button" && inp.id === "continue") continue;
    try {
      operate(inp, i);
    } catch (e) {
      if (!(e instanceof NotAllowed)) throw e;
      log.push(`第 ${i + 1} 步：介面不允許：${e.message}`);
      n++;
      continue;
    }
    direct.send(inp);
    n++;
  }

  function operate(inp, i) {
    // 總醫師的講解視窗還開著（已經回答完）：先按「回到病房」，和使用者一樣
    const dlg = document.querySelector("dialog.decision-dialog[open]");
    if (dlg && dlg.querySelector(".decision-input").hidden) click(byText("dialog.decision-dialog .dialog-actions button", /^(回到病房|關閉)$/)[0], "回到病房");
    if (inp.t === "text") typeAndEnter(inp.text);
    else if (inp.t === "choice") {
      const btn = [...document.querySelectorAll(".blk-choices")].filter((b) => b.dataset.ref === String(inp.ref))
        .flatMap((b) => [...b.querySelectorAll("button.choice:not(:disabled)")])
        .find((b) => b.dataset.id === String(inp.answer)); // 顯示的代號依位置重編，用病例的 id 找
      if (!btn) throw new NotAllowed(`畫面上沒有可以按的選項 ${inp.ref} ${inp.answer}`);
      btn.click();
    } else if (inp.t === "button" && inp.id === "continue") click(byText(".card-actions button", /^繼續/).pop(), "繼續");
    else if (inp.t === "button" && inp.id === "dose_lookup") {
      click(byText(".tools button", /^查劑量$/)[0], "查劑量");
      const search = document.querySelector("dialog .dialog-body input[type=search]");
      const name = ctx.lex.orderInfo.get(inp.target)?.name || inp.target;
      search.value = name;
      search.dispatchEvent(new Event("input"));
      click($$(".dose-item").find((b) => b.firstChild.textContent === name), `藥 ${name}`);
    } else if (inp.t === "button" && inp.id === "order") {
      // 檢驗和檢查是兩個按鈕：依第一個項目在字庫的 category 選（同一次送出的項目都在同一個對話框）
      const which = ctx.lex.orderInfo.get(inp.targets[0])?.category === "檢驗" ? "檢驗" : "檢查";
      click(byText(".tools button", new RegExp(`^${which}$`))[0], which);
      const labelOf = (id) => quickOrders.groups.flatMap((g) => g.items).find((x) => x.id === id)?.label;
      for (const id of inp.targets) click($$(".workup-dialog .chip").find((b) => b.firstChild.textContent === labelOf(id)), `項目 ${id}`);
      click(byText(".workup-dialog .dialog-actions button", /^開立/)[0], "開立");
    } else if (inp.t === "button" && inp.id === "reports") click(byText(".chat > .report-row:last-child button", /^看報告/)[0], "看報告");
    else if (inp.t === "button" && inp.id === "hint") click(byText(".tools button", /^提示$/)[0], "提示");
    else if (inp.t === "button" && inp.id === "end") click(byText(".tools button", /^結束$/)[0], "結束");
    else { log.push(`第 ${i + 1} 步：介面沒有對應的操作 ${JSON.stringify(inp)}（引擎直接送）`); session.send(inp); }
  }

  // 自己結束的要直接進回饋；其他結束方式要留在對話畫面
  const byUser = session.state.ended?.reason === "user_end";
  if (byUser !== debriefCalled) errors.push(byUser ? "自己結束後沒有直接進回饋" : "不是自己結束卻直接進了回饋");

  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!same(session.record.inputs, direct.record.inputs)) errors.push(`經過介面的輸入和直接送的不一樣：\n${JSON.stringify(session.record.inputs)}\n${JSON.stringify(direct.record.inputs)}`);
  if (!same(session.state, direct.state)) errors.push("經過介面的 state 和直接送的不一樣");
  if ($$(".card.tone-unknown").length) errors.push(`有介面不會畫的事件：${$$(".card.tone-unknown").map((c) => c.textContent).join("；")}`);

  // 存檔恢復：從 store 讀回紀錄，重播後重畫，畫面要一樣
  const before = document.querySelector(".chat").innerHTML;
  const beforeChart = document.querySelector(".chart-panel").innerHTML;
  const saved = store.current();
  const restored = createSession(ctx, null, saved.record);
  mount(restored);
  if (document.querySelector(".chat").innerHTML !== before) errors.push("存檔恢復後畫面不一樣");
  if (document.querySelector(".chart-panel").innerHTML !== beforeChart) errors.push("存檔恢復後右邊欄不一樣");

  const st = restored.state;
  log.push(`劇本 ${sc.id}，${mode}，${level}：做了 ${n} 步，輸入 ${restored.record.inputs.length} 筆，畫面 ${document.querySelectorAll(".chat > *").length} 則`);
  log.push(`結束：${st.ended ? st.ended.reason : "否"}；暫停：${st.paused ? st.paused.reason : "否"}；輸入框：${document.querySelector(".input-row textarea").placeholder}`);
  if (st.ended) {
    const btn = document.querySelector(".end-row button");
    if (!btn || document.querySelector(".end-row").hidden) errors.push("結束了但沒有「看回饋」按鈕");
    else { btn.click(); if (!debriefCalled) errors.push("按「看回饋」沒有反應"); }
  }

  const screen = q.get("screen") || "play";
  if (screen === "debrief" || screen === "result" || screen === "fix" || screen === "demo") {
    const d = restored.debrief();
    const catalog = await loadCatalog();
    const e = catalog.cases.find((c) => c.case_id === sc.case);
    // 看正確做法、示範參考、回到醫囑：和 web/app.js 一樣
    let fixed = null, backed = false, reopened = false;
    const demo = demoRecord(ctx, { caseId: sc.case, level });
    const showDebrief = () => mountDebrief({ root, d, info: { number: e.number, reveal_label: e.reveal_label, title: ctx.caseData.meta.title }, nameOf: (id) => ctx.lex.orderInfo.get(id)?.name || id, onAgain() {}, onHome() {}, onShowFix, onReopen, onShowDemo: demo ? onShowDemo : null });
    const previewOpts = { onBack: () => { backed = true; showDebrief(); }, onReopen: () => onReopen() };
    const onShowFix = (f) => {
      fixed = createSession(ctx, null, { ...restored.record, inputs: restored.record.inputs.slice(0, f.fix.keep) });
      fixed.send({ t: "fix", finding: f.key, items: f.fix.items });
      mount(restored, { finding: f, at: f.fix.keep, turn: fixed.turns.at(-1), ...previewOpts });
    };
    const onShowDemo = () => mount(createSession(ctx, null, demo), { demo: true, ...previewOpts });
    const onReopen = () => { reopened = true; restored.reopen(); mount(restored); };
    showDebrief();
    if (screen === "demo" || screen === "result") {
      // 示範參考：回饋最後面有按鈕；畫面是病例的標準問答（每筆輸入都畫出來）、唯讀、不改原本的紀錄；「回到檢討」回到回饋
      const inputsBefore = JSON.stringify(restored.record.inputs);
      const btn = document.querySelector(".debrief .show-demo");
      if (!demo) log.push("病例沒有示範參考");
      else if (!btn) errors.push("示範參考：回饋畫面沒有按鈕");
      else {
        click(btn, "看示範參考");
        const users = document.querySelectorAll(".chat .row-user, .chat .note.tone-user").length;
        const texts = demo.inputs.filter((x) => x.t === "text").length;
        if (users < texts) errors.push(`示範參考：應該畫出 ${texts} 則打字的輸入，只有 ${users} 則`);
        if (!document.querySelector(".input-row").hidden || !document.querySelector(".tools").hidden) errors.push("示範參考：輸入框和工具列應該隱藏");
        if (document.querySelector("dialog[open]")) errors.push("示範參考：不應該自動打開視窗");
        if ($$(".card.tone-unknown").length) errors.push("示範參考：有介面不會畫的事件");
        if (JSON.stringify(restored.record.inputs) !== inputsBefore) errors.push("示範參考：改到了原本的紀錄");
        if (!byText(".preview-row button", /^回到醫囑$/).length) errors.push("示範參考：沒有「回到醫囑」");
        log.push(`示範參考：${demo.inputs.length} 筆輸入，畫面 ${document.querySelectorAll(".chat > *").length} 則`);
        if (screen === "result") {
          backed = false;
          click(byText(".preview-row button", /^回到檢討$/)[0], "回到檢討");
          if (!backed || !document.querySelector(".debrief")) errors.push("示範參考：按「回到檢討」沒有回到回饋畫面");
          backed = false; // 後面「看正確做法」另外檢查
        }
      }
    }
    log.push(`回饋：${d.result}，${d.score.base}／${d.score.max}`);
    if (screen === "fix" || screen === "result") { // result 是測試用的：每份劇本都檢查一次
      const f = d.findings.find((x) => x.fix);
      if (!f) log.push(`沒有可以示範正確做法的錯誤（錯誤 ${d.findings.length} 筆）`);
      else {
        const inputsBefore = JSON.stringify(restored.record.inputs);
        const userBubbles = (sel) => document.querySelectorAll(`.chat .bubble.tone-user, .chat .note.tone-user, .chat .divider${sel || ""}`).length;
        mount(restored);
        const nOriginal = userBubbles();
        showDebrief();
        click(document.querySelector(".finding .show-fix"), "看正確做法");
        if (JSON.stringify(restored.record.inputs) !== inputsBefore) errors.push("看正確做法：改到了原本的紀錄");
        if (document.querySelectorAll(".chat .tone-fix").length !== 1) errors.push("看正確做法：對話裡應該剛好一則插入的正確醫囑");
        if (userBubbles() !== nOriginal) errors.push(`看正確做法：原本的對話應該全部還在（原本 ${nOriginal} 則，現在 ${userBubbles()} 則）`);
        // 插在第 keep 筆輸入之後：前面剛好 keep 則使用者的輸入（不含查劑量以外不畫成泡泡的）
        const all = [...document.querySelectorAll(".chat > *")];
        const at = all.findIndex((x) => x.querySelector(".tone-fix"));
        const before = all.slice(0, at).filter((x) => x.matches(".row-user, .note.tone-user, .divider")).length;
        if (before > f.fix.keep) errors.push(`看正確做法：插入的位置不對（前面有 ${before} 則輸入，應該最多 ${f.fix.keep} 則）`);
        if (!document.querySelector(".input-row").hidden) errors.push("看正確做法：輸入框應該隱藏");
        log.push(`看正確做法：${f.label}，插在第 ${f.fix.keep} 筆之後，插入 ${f.fix.items.map((x) => x.id).join("、")}，原本 ${restored.record.inputs.length} 筆都在`);
        if (screen === "result") {
          // 每一筆錯誤都插一次：不能出錯；插了之後那筆錯誤還在的列出來
          for (const g of d.findings.filter((x) => x.fix)) {
            const s2 = createSession(ctx, null, { ...restored.record, inputs: restored.record.inputs.slice(0, g.fix.keep) });
            s2.send({ t: "fix", finding: g.key, items: g.fix.items });
            const still = s2.debrief().findings.some((x) => x.key === g.key);
            log.push(`  ${still ? "✗ 插了還在" : "✓ 改正"}：${g.key} ← ${g.fix.items.map((x) => x.id).join("、")}`);
          }
          click(byText(".preview-row button", /^回到檢討$/)[0], "回到檢討");
          if (!backed || !document.querySelector(".debrief")) errors.push("看正確做法：按「回到檢討」沒有回到回饋畫面");
        }
      }
    }
    if (screen === "result") {
      const keep = restored.reopenKeep();
      click(byText(".row-actions button", /^回到醫囑$/)[0], "回到醫囑");
      const st2 = restored.state;
      const carried = restored.record.inputs.at(-1)?.t === "carry_diagnosis"; // 結束時寫的診斷沿用：多一筆
      if (!reopened || restored.record.inputs.length !== keep + (carried ? 1 : 0)) errors.push(`回到醫囑：輸入應該剩 ${keep} 筆，實際 ${restored.record.inputs.length}`);
      if (st2.ended || st2.pending || st2.decision) errors.push(`回到醫囑：還在結束流程裡（ended ${!!st2.ended}、pending ${st2.pending?.asking || "無"}、提問 ${!!st2.decision}）`);
      else {
        typeAndEnter("vital signs");
        if (restored.record.inputs.length !== keep + (carried ? 2 : 1)) errors.push("回到醫囑：沒辦法繼續送出");
        if (restored.debrief().counts.reopened !== 1) errors.push("回到醫囑：回饋沒有記到「回到醫囑」");
        log.push(`回到醫囑：保留前 ${keep} 筆，可以繼續送出`);
      }
    }
  }
  if (screen === "result") await checkFold(ctx, sc, mode, level, mount);
  if (screen === "workup") click(byText(".tools button", /^檢驗$/)[0], "檢驗");
  if (screen === "drawer") click(document.querySelector(".chart-toggle"), "已知資料");
  if (screen === "start") {
    const [catalog, selection] = await Promise.all([loadCatalog(), loadSelection()]);
    store.savePrefs({ show_cc: q.has("cc") });
    mountStart({ root, shared, catalog, selection, store, onStart() {}, onResume() {}, onDiscard() {} });
  }
  finish(true);
}

main().catch((e) => { errors.push(`例外：${e.message}\n${e.stack}`); finish(false); });
