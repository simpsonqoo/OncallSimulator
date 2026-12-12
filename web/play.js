// 練習畫面：聊天、檢驗卡、影像和選擇題、決策點提問、提示、退回、暫停、查劑量、檢驗和檢查點選、右邊欄「目前已知資料」。
// 只呼叫 session 的函式；畫面每次都由 session 重畫（web/transcript.js → views.js → render.js）。
import { h, renderView } from "./render.js";
import { buildTranscript, insertTurn } from "./transcript.js";
import { buildChart } from "./chart.js";
import { toViews, inputPlaceholder } from "./views.js";
import { buildOrderIndex, searchOrders, completionAt } from "./search.js";
import { caseAsset } from "./data.js";
import { modeSetting } from "../engine/phases.js";
import { fixedReply } from "../engine/reply.js";
import { reportStatus } from "../engine/orders.js";

/** 敘事時間：病例的 clock_start（"02:10"）加上 state.clock_min。只用來顯示 */
function narrativeTime(setting, minutes) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(setting?.clock_start || "");
  if (!m) return null;
  const t = (+m[1] * 60 + +m[2] + (minutes || 0)) % (24 * 60);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/** 病人資料列：每一項一個框，排不下才換行（盡量不超過兩行，留空間給對話） */
function patientInfo(p) {
  if (!p) return null;
  const box = (label, value, cls = "") => value
    ? h("span", { class: `pt-box ${cls}` }, label ? h("span", { class: "pt-label" }, label) : null, value)
    : null;
  return h("div", { class: "chart" },
    box(null, p.bed ? `${p.bed} 床` : null),
    box(null, [p.age ? `${p.age} 歲` : null, p.sex].filter(Boolean).join(" ")),
    box(null, p.weight_kg ? `${p.weight_kg} kg` : null),
    box("入院診斷", p.admission_dx),
    box("過敏", p.allergy, p.allergy && !p.allergy.startsWith("無") ? "pt-allergy" : ""));
}

/**
 * 開始練習畫面。opts：{ root, ctx, orders（lexicon/orders.json 的 orders）, quickOrders（config/quick_orders.json，可以沒有）,
 * session, meta: { caseId, number }, labels: { mode, level }, save(), onDebrief(), onLeave(),
 * preview（從回饋畫面進來，只能看，不能輸入、不存檔。共同欄位：onBack()「回到檢討」、onReopen()「回到醫囑」（沒給就不顯示）
 *   - 看正確做法：{ finding, at, turn }。session 是原本的練習，畫面是原本整串對話，在第 at 筆輸入之後插進 turn（{ input, events }：正確醫囑和它的結果）
 *   - 示範參考：{ demo: true }。session 是病例 debrief.demo 重播出來的標準問答（engine/session.js 的 demoRecord），從頭看起；
 *     從開始畫面的示範模式進來另外給 fromStart（返回鍵寫「回到首頁」） }
 */
export function mountPlay({ root, ctx, orders, quickOrders = null, session, meta, labels, save, onDebrief, onLeave, preview = null }) {
  const cd = ctx.caseData;
  const backLabel = preview?.fromStart ? "回到首頁" : "回到檢討";
  const teaching = () => !!modeSetting(ctx, session.state, "hints");
  const canUndo = () => !!modeSetting(ctx, session.state, "undo");
  const canLookup = () => modeSetting(ctx, session.state, "dose_lookup") !== false;
  const drugIndex = buildOrderIndex(orders, (o) => ctx.formulary.has(o.id)); // 查劑量：藥典查得到的藥
  // 自動補齊：層級設定（config/levels.json）有開的才有（Clerk 沒有）；列所有醫囑，不只病例用得到的
  const acCfg = ctx.config?.levels?.autocomplete || {};
  const acOn = !preview && !!ctx.config?.levels?.levels?.[session.record.level]?.autocomplete;
  const orderIndex = acOn ? buildOrderIndex(orders) : null;

  // ── 版面 ──
  const clock = h("span", { class: "clock" });
  // 窄螢幕：右邊欄收起來，用這個按鈕打開
  const chartToggle = h("button", { type: "button", class: "btn small chart-toggle", onclick: () => toggleChart() }, "已知資料");
  const header = h("header", { class: "play-head" },
    h("div", { class: "play-title" },
      h("strong", {}, `病例 ${meta.number}`),
      h("span", { class: `badge mode-${preview?.demo ? "demo" : session.record.mode}` }, preview?.demo ? "示範" : labels.mode),
      h("span", { class: "badge" }, labels.level),
      clock,
      chartToggle,
      preview
        ? h("button", { type: "button", class: "btn ghost small", onclick: () => preview.onBack() }, backLabel)
        : h("button", { type: "button", class: "btn ghost small", onclick: () => onLeave() }, "離開")),
    // 床號、基本資料和入院診斷（交班單上看得到的）；病房、過去病史要自己問（patient.ward、admission_reason 不顯示）
    patientInfo(cd.patient));
  const chat = h("div", { class: "chat", "aria-live": "polite" });
  const transientBox = h("div", { class: "transient" });
  const input = h("textarea", { class: "input", rows: "2", autocomplete: "off", spellcheck: "false" });
  const sendBtn = h("button", { type: "button", class: "btn primary", onclick: () => submit() }, "送出");
  const hintBtn = h("button", { type: "button", class: "btn", onclick: () => act(() => session.hint()) }, "提示");
  const undoBtn = h("button", { type: "button", class: "btn", onclick: () => act(() => session.send({ t: "button", id: "undo" })) }, "退回");
  const doseBtn = h("button", { type: "button", class: "btn", onclick: () => openDose() }, "查劑量");
  const labBtn = h("button", { type: "button", class: "btn", onclick: () => openWorkup("lab") }, "檢驗");
  const studyBtn = h("button", { type: "button", class: "btn", onclick: () => openWorkup("study") }, "檢查");
  // 看報告：已經送出、值班時等得到的報告直接出來，不用再做別的事等它（不算一件事）。放在對話最後一則的下面，有報告可以看時才出現
  const reportBtn = h("button", { type: "button", class: "btn", title: "直接看已經送出的檢驗、檢查結果（不算一件事）", onclick: () => act(() => session.send({ t: "button", id: "reports" })) }, "看報告");
  const reportRow = h("div", { class: "report-row" }, reportBtn);
  const endBtn = h("button", { type: "button", class: "btn ghost", onclick: () => endNow() }, "結束");
  const debriefBtn = h("button", { type: "button", class: "btn primary big", onclick: () => onDebrief() }, "看回饋");
  const tools = h("div", { class: "tools" }, hintBtn, undoBtn, labBtn, studyBtn, doseBtn, h("span", { class: "spacer" }), endBtn);
  const acList = h("div", { class: "ac-list", role: "listbox", hidden: true });
  const inputRow = h("div", { class: "input-row" }, h("div", { class: "input-wrap" }, input, acList), sendBtn);
  const endRow = h("div", { class: "end-row" }, h("span", {}, "這次練習已經結束。"), debriefBtn);
  // 示範模式（看正確做法、示範參考）：輸入區換成說明和「回到檢討」「回到醫囑」
  const previewRow = preview ? h("div", { class: "preview-row" },
    preview.demo
      ? h("div", {},
        h("strong", {}, "示範參考：標準做法"),
        h("div", { class: "muted small" }, preview.fromStart ? "照標準做法從頭到尾的問答和護理師的回覆，只能看。" : "照標準做法從頭到尾的問答和護理師的回覆，只能看。和你這次的對話無關，不影響成績。"))
      : h("div", {},
        h("strong", {}, `正確做法：${preview.finding.label}`),
        h("div", { class: "muted small" }, "綠色那則是插在正確位置的正確醫囑和護理師的回覆；其他都是你原本的對話。只是示範，不影響這次的成績。"),
        preview.finding.explanation ? h("div", { class: "small" }, preview.finding.explanation) : null),
    h("div", { class: "preview-actions" },
      preview.onReopen ? h("button", { type: "button", class: "btn", onclick: () => preview.onReopen() }, "回到醫囑") : null,
      h("button", { type: "button", class: "btn primary", onclick: () => preview.onBack() }, backLabel))) : null;
  const dock = h("footer", { class: "dock" }, transientBox, inputRow, tools, endRow, previewRow);
  const aside = h("aside", { class: "chart-panel", "aria-label": "目前已知資料" });
  const main = h("div", { class: "play-main" }, chat, dock);
  const body = h("div", { class: "play-body" }, main, aside);
  root.replaceChildren(h("div", { class: "play" }, header, body));
  function toggleChart(force) {
    const open = force ?? !body.classList.contains("chart-open");
    body.classList.toggle("chart-open", open);
    chartToggle.classList.toggle("on", open);
  }

  // ── 對話框：查劑量、放大圖片 ──
  const doseSearch = h("input", { type: "search", class: "input", placeholder: "藥名、商品名或縮寫，例如 Ca glu、Kalimate", autocomplete: "off" });
  const doseList = h("div", { class: "dose-list" });
  const doseDialog = h("dialog", { class: "dialog" },
    h("form", { method: "dialog", class: "dialog-body" },
      h("h2", {}, "查劑量"), doseSearch, doseList,
      h("div", { class: "dialog-actions" }, h("button", { class: "btn", value: "cancel" }, "關閉"))));
  const bigImg = h("img", { alt: "" });
  const imgCaption = h("div", { class: "muted" });
  const imgDialog = h("dialog", { class: "dialog image-dialog", onclick: () => imgDialog.close() }, bigImg, imgCaption);
  // 檢驗、檢查：常做的項目點選，一次送出（{t:"button", id:"order", targets}）。兩個按鈕共用一個對話框，
  // 依字庫的 category 分開（「檢驗」是檢驗，其他是影像與檢查）
  const workupSearch = h("input", { type: "search", class: "input", placeholder: "篩選，例如 K、CT、culture", autocomplete: "off" });
  const workupList = h("div", { class: "workup-list" });
  const workupCount = h("span", { class: "muted" });
  const workupSend = h("button", { type: "button", class: "btn primary", onclick: () => sendWorkup() }, "開立");
  const workupTitle = h("h2", {}, "檢驗");
  const workupDialog = h("dialog", { class: "dialog workup-dialog" },
    h("div", { class: "dialog-body" },
      workupTitle, workupSearch, workupList,
      h("div", { class: "dialog-actions" }, workupCount,
        h("button", { type: "button", class: "btn", onclick: () => workupDialog.close() }, "取消"), workupSend)));
  // 總醫師的提問：另外的視窗。提問還沒回答時打開、不能關；回答完顯示講解，按「回到病房」回到對話。
  // 說「結束」時改問的題目，回答完另外有「結束練習」，不用回到對話再按一次「結束」
  const dlgTitle = h("h2", {}, "總醫師的提問");
  const dlgThread = h("div", { class: "decision-thread" });
  const dlgInput = h("textarea", { class: "input", rows: "2", autocomplete: "off", spellcheck: "false" });
  const dlgSend = h("button", { type: "button", class: "btn primary", onclick: () => submitDecision() }, "回答");
  const dlgInputRow = h("div", { class: "input-row decision-input" }, dlgInput, dlgSend);
  const dlgBack = h("button", { type: "button", class: "btn primary", onclick: () => closeDecision() }, "回到病房");
  const dlgEnd = h("button", { type: "button", class: "btn ghost", onclick: () => endFromDecision() }, "結束練習");
  const decisionDialog = h("dialog", { class: "dialog decision-dialog" },
    h("div", { class: "dialog-body" }, dlgTitle, dlgThread, dlgInputRow, h("div", { class: "dialog-actions" }, dlgEnd, dlgBack)));
  decisionDialog.addEventListener("cancel", (e) => { e.preventDefault(); if (!session.state.decision || preview) closeDecision(); });
  let dlgViewing = null; // 按「看提問」「看講解」打開的階段
  let dlgShown = null; // 目前視窗裡是哪一題（{ phase, done_turn }）
  const dismissed = new Set(); // 已經按過「回到病房」的講解（階段:回答的那一筆）
  const mountedAt = session.turns.length; // 打開畫面時已經有幾筆：之前回答完的講解不再自動跳出來（恢復、回到醫囑）
  const folded = new Set(); // 收合起來的卡片（藥物資料）：整串重畫時維持收合
  // 說「結束」但還沒寫診斷：護理師問診斷的視窗（state.pending 是 asking: diagnosis、kind: before_end）。
  // 一定要回答，不能關；回答完引擎就結束這次練習
  const dxQuestion = h("p", {});
  const dxInput = h("textarea", { class: "input", rows: "2", autocomplete: "off", spellcheck: "false", placeholder: "寫下你的診斷" });
  const dxSend = h("button", { type: "button", class: "btn primary", onclick: () => submitDiagnosis() }, "送出並結束");
  const dxDialog = h("dialog", { class: "dialog diagnosis-dialog" },
    h("div", { class: "dialog-body" }, h("h2", {}, "結束之前：你的診斷"), dxQuestion, dxInput, h("div", { class: "dialog-actions" }, dxSend)));
  dxDialog.addEventListener("cancel", (e) => e.preventDefault());
  root.append(doseDialog, imgDialog, workupDialog, decisionDialog, dxDialog);
  const picked = new Set();
  const WORKUP_KINDS = { lab: { title: "檢驗", placeholder: "篩選，例如 K、CBC、culture" }, study: { title: "檢查", placeholder: "篩選，例如 CT、echo、KUB" } };
  const kindOf = (id) => (ctx.lex.orderInfo.get(id).category === "檢驗" ? "lab" : "study");
  const allGroups = (quickOrders?.groups || []).map((g) => ({
    label: g.label,
    items: g.items.filter((it) => ctx.lex.orderInfo.has(it.id)).map((it) => {
      const info = ctx.lex.orderInfo.get(it.id);
      return { id: it.id, kind: kindOf(it.id), label: it.label || info.spoken || info.name, full: info.name, syn: (info.synonyms || []).join(" ") };
    }),
  }));
  const groupsOf = (kind) => allGroups.map((g) => ({ ...g, items: g.items.filter((it) => it.kind === kind) })).filter((g) => g.items.length);
  let workupKind = "lab";
  let quickGroups = groupsOf(workupKind);
  labBtn.hidden = !groupsOf("lab").length;
  studyBtn.hidden = !groupsOf("study").length;

  function renderWorkup() {
    const q = workupSearch.value.trim().toLowerCase();
    const done = session.state.done || {};
    const pendingIds = new Set((session.state.scheduled || []).filter((x) => x.type === "lab" || x.type === "study").map((x) => x.result.id));
    const groups = quickGroups.map((g) => ({
      ...g, items: g.items.filter((it) => !q || `${it.label} ${it.full} ${it.syn}`.toLowerCase().includes(q) || g.label.includes(q)),
    })).filter((g) => g.items.length);
    workupList.replaceChildren(...(groups.length ? groups.map((g) => h("section", { class: "workup-group" },
      h("div", { class: "blk-title" }, g.label),
      h("div", { class: "chips" }, g.items.map((it) => {
        const status = pendingIds.has(it.id) ? "等報告" : done[it.id] ? "已開過" : null;
        return h("button", {
          type: "button", class: `chip ${picked.has(it.id) ? "on" : ""}`, title: it.full, "aria-pressed": picked.has(it.id) ? "true" : "false",
          onclick: () => { picked.has(it.id) ? picked.delete(it.id) : picked.add(it.id); renderWorkup(); },
        }, it.label, status ? h("span", { class: "chip-note" }, status) : null);
      })))) : [h("p", { class: "muted" }, "找不到符合的項目")]));
    workupCount.textContent = picked.size ? `已選 ${picked.size} 項` : "";
    workupSend.disabled = !picked.size;
    workupSend.textContent = picked.size ? `開立（${picked.size}）` : "開立";
  }
  workupSearch.addEventListener("input", renderWorkup);
  function openWorkup(kind) {
    workupKind = kind;
    quickGroups = groupsOf(kind);
    workupTitle.textContent = WORKUP_KINDS[kind].title;
    workupSearch.placeholder = WORKUP_KINDS[kind].placeholder;
    picked.clear();
    workupSearch.value = "";
    renderWorkup();
    workupDialog.showModal();
    workupSearch.focus();
  }
  function sendWorkup() {
    // 依選單的順序送出（不是點的順序）：同一組輸入重播結果一樣
    const order = quickGroups.flatMap((g) => g.items.map((it) => it.id));
    const targets = [...new Set(order.filter((id) => picked.has(id)))];
    workupDialog.close();
    if (targets.length) act(() => session.send({ t: "button", id: "order", targets }));
  }

  doseSearch.addEventListener("input", () => {
    const hits = searchOrders(drugIndex, doseSearch.value, { max: 12, minLength: 1, wordStart: true });
    doseList.replaceChildren(...(doseSearch.value.trim() && !hits.length ? [h("p", { class: "muted" }, "找不到這個藥")] : []),
      ...hits.map((x) => h("button", {
        type: "button", class: "dose-item",
        onclick: () => { doseDialog.close(); act(() => session.send({ t: "button", id: "dose_lookup", target: x.id })); },
      }, x.name, x.matched ? h("span", { class: "muted" }, `（${x.matched}）`) : null)));
  });
  function openDose() {
    doseSearch.value = "";
    doseList.replaceChildren();
    doseDialog.showModal();
    doseSearch.focus();
  }
  function showImage(src, alt) {
    bigImg.src = src;
    bigImg.alt = alt || "";
    imgCaption.textContent = `${alt || ""}（點一下關閉）`;
    imgDialog.showModal();
  }

  // ── 輸入 ──
  input.addEventListener("keydown", (e) => {
    // 注音組字中：方向鍵、Enter 是選字，不攔截
    if (e.isComposing || e.keyCode === 229) return;
    if (ac) {
      const n = ac.hits.length;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        ac.active = e.key === "ArrowDown" ? (ac.active + 1) % n : (ac.active <= 0 ? n - 1 : ac.active - 1);
        return renderAc();
      }
      // Tab：插入選到的那一筆（還沒選就是第一筆）。Enter：用 ↓↑ 選過才插入，沒選照常送出（避免打完整句按 Enter 被換掉）
      if ((e.key === "Tab" && !e.shiftKey) || (e.key === "Enter" && !e.shiftKey && ac.active >= 0)) {
        e.preventDefault();
        return pickAc(Math.max(ac.active, 0));
      }
      if (e.key === "Escape") { e.preventDefault(); return closeAc(); }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  });
  function submit() {
    const text = input.value.trim();
    closeAc();
    if (!text || session.state.ended || session.state.paused) return;
    input.value = "";
    act(() => session.send({ t: "text", text }));
  }

  // ── 自動補齊（docs/levels.md 第四節）：焦點一直留在輸入框；注音組字中不啟動 ──
  let ac = null; // { start, end, hits, active }
  let composing = false;
  const acSeparators = ctx.lex.fw?.segment_separator || [];
  function updateAc() {
    if (!acOn || composing || input.selectionStart !== input.selectionEnd) return closeAc();
    const r = completionAt(orderIndex, input.value, input.selectionStart,
      { max: acCfg.max_items || 8, minLength: acCfg.min_chars || 2, separators: acSeparators });
    ac = r ? { ...r, active: -1 } : null;
    renderAc();
  }
  function closeAc() { ac = null; renderAc(); }
  function renderAc() {
    acList.hidden = !ac;
    if (!ac) return acList.replaceChildren();
    acList.replaceChildren(...ac.hits.map((x, i) => h("div", {
      class: `ac-item ${i === ac.active ? "on" : ""}`, role: "option", "aria-selected": i === ac.active ? "true" : "false",
      onmousedown: (e) => { e.preventDefault(); pickAc(i); }, // mousedown + preventDefault：焦點不離開輸入框
    }, x.name, x.matched ? h("span", { class: "muted" }, `（${x.matched}）`) : null)),
    h("div", { class: "ac-help muted small" }, "↓↑ 選擇・Tab 插入・Esc 關閉"));
  }
  /** 插入標準名稱和一個空白，游標停在後面，可以接著打劑量 */
  function pickAc(i) {
    const x = ac?.hits[i];
    if (!x) return;
    const v = input.value;
    const ins = `${x.name} `;
    input.value = v.slice(0, ac.start) + ins + v.slice(ac.end).replace(/^ /, "");
    const pos = ac.start + ins.length;
    input.setSelectionRange(pos, pos);
    closeAc();
    input.focus({ preventScroll: true });
  }
  if (acOn) {
    input.addEventListener("compositionstart", () => { composing = true; closeAc(); });
    input.addEventListener("compositionend", () => { composing = false; updateAc(); });
    input.addEventListener("input", (e) => { if (!e.isComposing) updateAc(); });
    input.addEventListener("click", updateAc);
    input.addEventListener("blur", closeAc);
  }
  dlgInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      submitDecision();
    }
  });
  function submitDecision() {
    const text = dlgInput.value.trim();
    if (!text || !session.state.decision) return;
    dlgInput.value = "";
    act(() => session.send({ t: "text", text }));
  }
  function closeDecision() {
    if (dlgShown?.done_turn) dismissed.add(`${dlgShown.phase}:${dlgShown.done_turn}`);
    dlgViewing = null;
    dlgShown = null;
    if (decisionDialog.open) decisionDialog.close();
    if (!session.state.ended && !session.state.paused) input.focus({ preventScroll: true });
  }
  /** 視窗要顯示哪一題：還在等回答的 → 剛回答完、還沒按「回到病房」的 → 使用者按「看提問」打開的 */
  function renderDecision(dialogs, st) {
    const lastTurn = session.turns.length;
    // 示範模式不能回答，也不自動打開：只有按「看提問」「看講解」才打開
    const active = st.decision && !preview ? dialogs.find((d) => d.phase === st.decision.phase) : null;
    const justDone = preview ? null : dialogs.find((d) => d.done_turn === lastTurn && d.done_turn > mountedAt && !dismissed.has(`${d.phase}:${d.done_turn}`));
    const show = active || justDone || (dlgViewing ? dialogs.find((d) => d.phase === dlgViewing) : null);
    dlgShown = show;
    if (!show) { if (decisionDialog.open) decisionDialog.close(); return; }
    dlgTitle.textContent = show.title || "總醫師的提問";
    dlgThread.replaceChildren(...show.views.map((v) => renderView(v, { onAction, onImage: showImage, folded })));
    dlgInputRow.hidden = !active;
    dlgInput.placeholder = active ? inputPlaceholder(st) : "";
    dlgBack.hidden = !!active;
    dlgBack.textContent = show === justDone ? "回到病房" : "關閉";
    dlgEnd.hidden = !!(active || preview || st.ended || show.trigger !== "before_end" || !show.done_turn);
    if (!decisionDialog.open) decisionDialog.showModal();
    dlgThread.scrollTop = dlgThread.scrollHeight;
    if (active) dlgInput.focus({ preventScroll: true });
  }
  dxInput.addEventListener("input", () => { dxSend.disabled = !dxInput.value.trim(); });
  dxInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      submitDiagnosis();
    }
  });
  function submitDiagnosis() {
    const text = dxInput.value.trim();
    if (!text || !askingDiagnosis(session.state)) return;
    dxInput.value = "";
    dxDialog.close();
    act(() => session.send({ t: "text", text }));
  }
  const askingDiagnosis = (st) => !preview && !st.ended && st.pending?.asking === "diagnosis" && st.pending.kind === "before_end";
  /** 結束前問診斷：優先於總醫師的提問視窗 */
  function renderDiagnosis(st) {
    if (!askingDiagnosis(st)) { if (dxDialog.open) dxDialog.close(); return false; }
    if (decisionDialog.open) decisionDialog.close();
    dxQuestion.textContent = st.pending.question || "";
    dxSend.disabled = !dxInput.value.trim();
    if (!dxDialog.open) dxDialog.showModal();
    dxInput.focus({ preventScroll: true });
    return true;
  }
  /** 說「結束」時改問的題目回答完：結束時已經確認過，直接結束（這個階段已經問過，不會再改問） */
  function endFromDecision() {
    closeDecision();
    act(() => session.send({ t: "button", id: "end" }));
  }
  /** 「結束」按鈕：不再跳確認（看過回饋後還可以「回到醫囑」） */
  function endNow() {
    act(() => session.send({ t: "button", id: "end" }));
  }

  /** 卡片上的按鈕：退回到某個時間點、送出（選擇題、繼續）、看回饋 */
  function onAction(a) {
    if (a.op === "decision_open") { dlgViewing = a.phase; return refresh(); }
    if (preview) return; // 示範模式：卡片上的退回、繼續、看回饋都不動
    if (a.op === "debrief") return onDebrief();
    if (a.op === "undo_to") {
      return act(() => {
        session.undoTo(a.keep);
        return { events: [{ type: "say", speaker: "system", text: fixedReply(ctx, "undo_done", { value: session.record.inputs.length }) }], trace: null };
      });
    }
    if (a.op === "send") return act(() => session.send(a.input));
  }

  /**
   * 做一件事，然後整個重畫。session 那一層的回覆（trace 是 null：提示、退回、正式模式不能退回……）
   * 不在時間軸上，只在輸入框上方暫時顯示；提示本身已經在 meta_log，會畫在時間軸上
   */
  function act(fn) {
    const wasEnded = !!session.state.ended;
    let r;
    try { r = fn(); } catch (e) { console.error(e); r = { events: [{ type: "say", speaker: "system", text: `（程式出錯：${e.message}）` }], trace: null }; }
    const transient = r && r.trace === null ? (r.events || []).filter((e) => e.type === "say").map((e) => e.text) : [];
    save();
    refresh(transient);
    // 自己結束的直接進回饋；病例失敗、被迫結束的留在對話畫面，看完護理師最後說的話再按「看回饋」
    if (!preview && !wasEnded && session.state.ended?.reason === "user_end") onDebrief();
  }

  /** 右邊欄：目前已知資料。最後一筆輸入得到的資料標「新」 */
  function renderChart(c) {
    const NEW = () => h("span", { class: "new-badge" }, "新");
    const section = (title, count, ...content) => h("section", { class: "chart-sec" },
      h("h3", {}, title, count ? h("span", { class: "sec-count" }, count) : null), ...content);
    const empty = (t) => h("p", { class: "muted small" }, t);
    const secs = [];

    // vital signs：第一列項目和單位，第二列數值（下面小字是 O₂ 和前一次的數值）
    const vr = c.vitals?.rows || [];
    secs.push(section("Vital signs", null, c.vitals
      ? h("table", { class: "vitals" },
        h("thead", {}, h("tr", {}, vr.map((r) => h("th", {}, r.label, h("span", { class: "unit" }, r.unit))))),
        h("tbody", {}, h("tr", {}, vr.map((r) => h("td", { class: r.isNew ? "is-new" : "" },
          h("span", { class: "num" }, String(r.value)),
          r.note ? h("span", { class: "sub" }, r.note) : null,
          r.prev != null ? h("span", { class: "sub prev" }, `${r.trend === "up" ? "↑" : "↓"} 前 ${r.prev}`) : null)))))
      : empty("還沒量 vital signs")));

    // 檢驗：兩欄並排（先由上到下排完左欄，再排右欄），每格是項目、結果、單位，前一次的值寫在下面
    // 文字報告（Gram stain、結晶、痰培養）放不進兩欄的格子，列在下面、整行顯示
    const isLong = (r) => typeof r.value === "string" && r.value.length > 12;
    const short = c.labs.filter((r) => !isLong(r)), long = c.labs.filter(isLong);
    secs.push(section("檢驗", c.labs.length || null,
      !c.labs.length ? empty("還沒有檢驗結果") : !short.length ? null : h("div", { class: "labs-grid", style: `grid-template-rows: repeat(${Math.ceil(short.length / 2)}, auto)` }, short.map((r) => h("div", {
        class: `lab-cell ${r.isNew ? "is-new" : ""} ${r.flag ? `flag-${r.flag}` : ""}`,
        title: [r.name, `${r.value ?? ""} ${r.unit || ""}`.trim(), r.prev ? `前次 ${r.prev.value}` : ""].filter(Boolean).join("　"),
      },
        h("span", { class: "name" }, r.name),
        h("span", { class: "val" },
          h("span", { class: "num" }, String(r.value ?? "")),
          r.flag ? h("span", { class: "flag" }, r.flag) : null,
          r.unit ? h("span", { class: "unit" }, r.unit) : null),
        r.prev ? h("span", { class: "prev" }, `前 ${r.prev.value}`) : null))),
      long.length ? h("div", { class: "labs-text" }, long.map((r) => h("div", { class: `lab-text ${r.isNew ? "is-new" : ""}` }, h("span", { class: "name" }, r.name), String(r.value)))) : null,
      c.pendingReports.length ? h("p", { class: "pending-reports" }, `等報告：${c.pendingReports.map((x) => x.name).join("、")}`) : null));

    secs.push(section("影像與檢查", c.studies.length || null,
      c.studies.length ? h("div", { class: "studies" }, c.studies.map((x) => h("div", { class: `study ${x.isNew ? "is-new" : ""}` },
        h("div", { class: "study-head" }, h("strong", {}, x.name), x.isNew ? NEW() : null),
        x.image ? h("button", { type: "button", class: "study-img", title: "點一下放大", onclick: () => showImage(caseAsset(meta.caseId, x.image), x.name) },
          h("img", { src: caseAsset(meta.caseId, x.image), alt: x.name, loading: "lazy" })) : null,
        h("p", { class: "small" }, x.awaitingRead ? h("span", { class: "muted" }, "（回答判讀之後顯示報告）") : x.report || "")))) : empty("還沒有影像或檢查")));

    secs.push(section("已執行的處置", c.orders.length || null,
      c.orders.length ? h("ul", { class: "plain" }, c.orders.map((o) => h("li", { class: o.isNew ? "is-new" : "" },
        o.name, o.detail ? h("span", { class: "muted" }, ` ${o.detail}`) : null, o.isNew ? NEW() : null))) : empty("還沒有")));

    secs.push(section("病史與理學檢查", c.findings.length || null,
      c.findings.length ? h("dl", { class: "findings-list" }, c.findings.flatMap((f) => [
        h("dt", { class: f.isNew ? "is-new" : "" }, f.label, f.isNew ? NEW() : null),
        h("dd", {}, f.text)])) : empty("還沒有問")));

    aside.replaceChildren(h("div", { class: "chart-head" }, h("strong", {}, "目前已知資料"),
      h("button", { type: "button", class: "btn ghost small chart-close", onclick: () => toggleChart(false) }, "關閉")), ...secs);
    chartToggle.textContent = c.newCount ? `已知資料（${c.newCount} 新）` : "已知資料";
    chartToggle.classList.toggle("has-new", c.newCount > 0);
  }

  let refreshed = false;
  function refresh(transient = []) {
    const st = session.state;
    const entries = preview && !preview.demo ? insertTurn(buildTranscript(session), preview.at, preview.turn) : buildTranscript(session);
    const { views, unknown, dialogs } = toViews(entries, { ctx, state: st, asset: (rel) => caseAsset(meta.caseId, rel) });
    if (unknown.length) console.warn("介面還不會畫的事件：", unknown);
    const ready = preview || st.ended || st.paused ? 0 : reportStatus(ctx, st).ready.length;
    reportBtn.textContent = `看報告（${ready}）`;
    chat.replaceChildren(...views.map((v) => renderView(v, { onAction, onImage: showImage, folded })), ...(ready ? [reportRow] : []));
    renderChart(buildChart(entries, { ctx, state: st }));
    transientBox.replaceChildren(...transient.map((t) => (typeof t === "string"
      ? h("div", { class: "note tone-system" }, t)
      : h("div", { class: `note tone-${t.tone}` }, t.title ? h("strong", {}, t.title) : null, t.text))));
    // 按鈕和輸入框：一律看 state
    const ended = !!st.ended;
    const paused = !!st.paused && !ended;
    inputRow.hidden = ended || !!preview;
    tools.hidden = ended || !!preview;
    endRow.hidden = !ended || !!preview;
    input.disabled = sendBtn.disabled = paused;
    input.placeholder = inputPlaceholder(st);
    hintBtn.hidden = !teaching();
    undoBtn.hidden = !canUndo();
    undoBtn.disabled = paused || session.record.inputs.length === 0;
    hintBtn.disabled = paused;
    doseBtn.hidden = !canLookup();
    doseBtn.disabled = paused;
    labBtn.disabled = paused;
    studyBtn.disabled = paused;
    endBtn.disabled = paused;
    const t = narrativeTime(cd.setting, st.clock_min);
    clock.textContent = t ? `${cd.setting.shift || ""} ${t}`.trim() : "";
    const fixBubble = preview && !preview.demo ? chat.querySelector(".tone-fix") : null;
    if (fixBubble) fixBubble.scrollIntoView({ block: "start" });
    else if (preview?.demo) { if (!refreshed) chat.scrollTop = 0; } // 示範參考：從頭看起（之後打開提問視窗重畫時不跳）
    else chat.scrollTop = chat.scrollHeight;
    refreshed = true;
    if (!ended && !paused && !preview) input.focus({ preventScroll: true });
    if (!renderDiagnosis(st)) renderDecision(dialogs, st);
  }

  refresh();
}
