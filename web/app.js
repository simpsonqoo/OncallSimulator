// 入口：載入資料、切換畫面（開始 → 練習 → 回饋）、存檔和恢復。
// 練習紀錄存在 localStorage（web/store.js）；重新整理後靠重播恢復，狀態永遠由引擎算出來。
import { createSession, demoRecord } from "../engine/session.js";
import { loadShared, loadCatalog, loadSelection, loadQuickOrders, contextFor } from "./data.js";
import { makeStore, memoryStorage, drawCase } from "./store.js";
import { mountStart } from "./start.js";
import { mountPlay } from "./play.js";
import { mountDebrief } from "./debrief.js";
import { h } from "./render.js";

const root = document.getElementById("app");

function storage() {
  try {
    const k = "sim.__test";
    localStorage.setItem(k, "1");
    localStorage.removeItem(k);
    return localStorage;
  } catch {
    return memoryStorage(); // 瀏覽器不讓存（例如隱私模式）：這次能玩，關掉就沒了
  }
}

/** 32 位元的隨機種子（只在開始新練習時用；之後一律重播紀錄裡的種子） */
function newSeed() {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0];
}

function fatal(err) {
  console.error(err);
  root.replaceChildren(h("div", { class: "start" }, h("h1", {}, "模擬值班"),
    h("p", { class: "notice bad" }, `載入失敗：${err.message}`),
    h("p", { class: "muted" }, "請在專案根目錄執行 python3 -m http.server，再打開 http://localhost:8000/web/（用 file:// 打開沒辦法讀資料）。")));
}

async function main() {
  const [shared, catalog, selection, quickOrders] = await Promise.all([loadShared(), loadCatalog(), loadSelection(), loadQuickOrders()]);
  const store = makeStore(storage());
  const entryOf = (caseId) => catalog.cases.find((c) => c.case_id === caseId) || { number: "??", case_id: caseId };
  const labelsOf = (rec) => ({ mode: shared.modes[rec.mode]?.label || rec.mode, level: shared.levels.levels[rec.level]?.label || rec.level });

  function home(message) {
    mountStart({
      root, shared, catalog, selection, store, message,
      onStart: (o) => startNew(o).catch((e) => home(`開始失敗：${e.message}`)),
      onResume: () => resume().catch((e) => home(`沒辦法恢復上次的練習：${e.message}`)),
      onDiscard: () => { store.clearCurrent(); home(); },
    });
  }

  /** 開始畫面的示範模式：直接顯示病例的示範參考（唯讀、不存檔、不動進行中的練習） */
  async function startDemo({ caseId }) {
    const ctx = await contextFor(shared, caseId);
    const record = demoRecord(ctx, { caseId, level: store.prefs().level });
    if (!record) throw new Error("這個病例還沒有示範參考");
    const session = createSession(ctx, null, record);
    mountPlay({
      root, ctx, orders: shared.orders.orders, quickOrders, session,
      meta: { caseId, number: entryOf(caseId).number }, labels: labelsOf(record),
      save: () => {}, onDebrief: () => {}, onLeave: () => {},
      preview: { demo: true, fromStart: true, onBack: () => home() },
    });
    window.scrollTo(0, 0);
  }

  async function startNew({ caseId, random, pick, demo }) {
    if (demo) return startDemo({ caseId });
    const p = store.prefs();
    const allowed = (selection.allowed_status || ["ready"]);
    if (random) {
      const ids = catalog.cases.filter((c) => allowed.includes(c.status)).map((c) => c.case_id);
      const r = drawCase(ids, store.drawn(), Math.random());
      caseId = r.caseId;
      store.saveDrawn(r.drawn);
    }
    const ctx = await contextFor(shared, caseId);
    const levelsAllowed = ctx.caseData.levels?.allowed || ["clerk", "pgy", "r"];
    if (!levelsAllowed.includes(p.level)) throw new Error(`這個病例沒有開放 ${shared.levels.levels[p.level]?.label || p.level} 層級`);
    const session = createSession(ctx, { caseId, mode: p.mode, level: p.level, seed: newSeed() });
    const cur = { record: session.record, number: entryOf(caseId).number, pick, started: new Date().toISOString() };
    store.saveCurrent(cur);
    play(ctx, session, cur);
  }

  async function resume() {
    const cur = store.current();
    if (!cur) return home();
    const ctx = await contextFor(shared, cur.record.case);
    const session = createSession(ctx, null, cur.record);
    play(ctx, session, cur);
  }

  function play(ctx, session, cur) {
    mountPlay({
      root, ctx, orders: shared.orders.orders, quickOrders, session,
      meta: { caseId: session.record.case, number: cur.number },
      labels: labelsOf(session.record),
      save: () => store.saveCurrent({ ...cur, record: session.record }),
      onDebrief: () => debrief(ctx, session, cur),
      onLeave: () => home(),
    });
  }

  function debrief(ctx, session, cur) {
    const d = session.debrief();
    // 同一次練習（started 相同）回到醫囑後再看回饋：取代前一筆，不重複
    store.archive({ ...cur, record: session.record, finished: new Date().toISOString(), result: d.result, score: d.score.base, extra: d.score.extra, max: d.score.max, reopened: d.counts.reopened });
    store.clearCurrent();
    showDebrief(ctx, session, cur, d);
  }

  /** 回饋畫面（只排版；存檔在 debrief() 做一次，從「看正確做法」「示範參考」回來不會再存） */
  function showDebrief(ctx, session, cur, d, scrollY = 0) {
    const e = entryOf(session.record.case);
    // 回到醫囑：退回到結束流程開始之前，回練習畫面繼續下醫囑（記在 meta_log，回饋註明，不列入正式成績）
    const reopen = () => {
      session.reopen();
      const next = { ...cur, record: session.record };
      store.saveCurrent(next);
      play(ctx, session, next);
    };
    // 唯讀的練習畫面（看正確做法、示範參考）：不存檔；「回到檢討」捲回原本的位置
    const showPreview = (s, labels, preview) => {
      const back = window.scrollY;
      mountPlay({
        root, ctx, orders: shared.orders.orders, quickOrders, session: s,
        meta: { caseId: session.record.case, number: cur.number }, labels,
        save: () => {}, onDebrief: () => {}, onLeave: () => {},
        preview: { ...preview, onBack: () => showDebrief(ctx, session, cur, d, back), onReopen: reopen },
      });
    };
    const demo = demoRecord(ctx, { caseId: session.record.case, level: session.record.level });
    mountDebrief({
      root, d, scrollY,
      info: { number: e.number, reveal_label: e.reveal_label, title: ctx.caseData.meta?.title },
      nameOf: (id) => ctx.lex.orderInfo.get(id)?.name || id,
      onAgain: () => {
        store.savePrefs({ mode: session.record.mode, level: session.record.level });
        startNew({ caseId: session.record.case, pick: cur.pick }).catch((err) => home(`開始失敗：${err.message}`));
      },
      onHome: () => home(),
      onReopen: reopen,
      // 看正確做法：原本整串對話，在補了還算及時的時間點插進正確醫囑和它的結果（另外重播一份算出來，不改這次的紀錄、不存檔）
      onShowFix: (f) => {
        const fixed = createSession(ctx, null, { ...session.record, inputs: session.record.inputs.slice(0, f.fix.keep) });
        fixed.send({ t: "fix", finding: f.key, items: f.fix.items });
        showPreview(session, labelsOf(session.record), { finding: f, at: f.fix.keep, turn: fixed.turns.at(-1) });
      },
      // 示範參考：病例寫好的標準問答，用這次的層級重播（另外一份練習紀錄，不存檔）
      onShowDemo: demo ? () => showPreview(createSession(ctx, null, demo), labelsOf(session.record), { demo: true }) : null,
    });
  }

  home();
}

main().catch(fatal);
