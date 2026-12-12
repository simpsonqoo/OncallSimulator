// 開始畫面：層級、選題方式（自己選／隨機抽）、練習模式；有還沒結束的練習時可以繼續。
// 規格見 docs/levels.md 第五節、docs/case_selection.md。列表預設只顯示編號；打開「顯示主訴」才顯示 chief_complaint。診斷（reveal_label）只在回饋顯示。
import { h } from "./render.js";
import { doctorFigure } from "./figure.js";

function segmented(name, options, value, onChange) {
  return h("div", { class: "seg", role: "radiogroup" }, options.map(([v, label]) =>
    h("label", { class: `seg-item ${v === value ? "on" : ""}` },
      h("input", { type: "radio", name, value: v, checked: v === value, onchange: () => onChange(v) }), label)));
}

function toggle(label, checked, onChange) {
  return h("label", { class: "toggle" }, h("input", { type: "checkbox", checked, onchange: (e) => onChange(e.target.checked) }), label);
}

function difficultyGuide(levels) {
  if (!levels) return null;
  return h("p", { class: "difficulty-guide muted small" },
    Object.entries(levels).map(([n, text]) => h("span", {}, `難度 ${n}：${text}`)));
}

/**
 * opts：{ root, shared, catalog, selection, store, onStart({ caseId, number }), onResume(), onDiscard(), message }
 */
export function mountStart({ root, shared, catalog, selection, store, onStart, onResume, onDiscard, message }) {
  const allowed = selection.allowed_status || ["ready"];
  const cases = catalog.cases.filter((c) => allowed.includes(c.status));
  const levelOpts = Object.entries(shared.levels.levels).map(([k, v]) => [k, v.label || k]);
  // 示範模式不是引擎的模式（不在 config/modes.json）：直接看病例的示範參考，不存檔
  // 按鈕上不重複寫「模式」（欄位名稱已經是「練習模式」）
  const modeOpts = [...["teaching", "formal"].filter((m) => shared.modes[m]).map((m) => [m, (shared.modes[m].label || m).replace(/模式$/, "")]), ["demo", "示範"]];
  const modeHelp = { teaching: "有提示、可以退回，做完一步馬上講解。", formal: "沒有提示、不能退回，講解全部留到回饋。", demo: "直接看標準做法的問答，只能看。" };

  const figure = doctorFigure(); // 重畫時沿用同一個，動畫不會重來

  function draw() {
    const p = store.prefs();
    const set = (patch) => { store.savePrefs(patch); draw(); };
    const cur = store.current();
    const demo = p.mode === "demo";
    const locked = !!cur && !demo; // 看示範不存檔，有沒結束的練習也可以看
    const parts = [];

    if (message) parts.push(h("p", { class: "notice" }, message));
    if (cur) {
      const r = cur.record;
      parts.push(h("section", { class: "panel resume" },
        h("div", {}, h("strong", {}, "還有一次沒結束的練習"),
          h("div", { class: "muted" }, `病例 ${cur.number}・${shared.modes[r.mode]?.label || r.mode}・${shared.levels.levels[r.level]?.label || r.level}・已輸入 ${r.inputs.length} 筆`)),
        h("div", { class: "row-actions" },
          h("button", { type: "button", class: "btn primary", onclick: () => onResume() }, "繼續"),
          h("button", { type: "button", class: "btn ghost", onclick: () => { if (window.confirm("放棄這次練習？紀錄會刪掉。")) onDiscard(); } }, "放棄"))));
    }

    parts.push(h("section", { class: "panel settings" },
      h("h2", { class: "panel-title" }, h("span", { class: "step" }, "1"), "設定"),
      h("div", { class: "settings-grid" },
        h("div", { class: "field" }, h("div", { class: "field-label" }, "層級"), segmented("level", levelOpts, p.level, (v) => set({ level: v })),
          h("p", { class: "muted small field-help level-help" }, shared.levels.levels[p.level]?.description || "")),
        h("div", { class: "field" }, h("div", { class: "field-label" }, "練習模式"), segmented("mode", modeOpts, p.mode, (v) => set({ mode: v })),
          h("p", { class: "muted small field-help" }, modeHelp[p.mode] || "")),
        h("div", { class: "field" }, h("div", { class: "field-label" }, "選題方式"), demo
          ? segmented("pick", [["self", "自己選"]], "self", () => {}) // 示範只能自己選；不改存下來的選題方式
          : segmented("pick", [["self", "自己選"], ["random", "隨機抽"]], p.pick, (v) => set({ pick: v }))))));

    if (p.pick === "self" || demo) {
      const sel = selection.self_select || {};
      parts.push(h("section", { class: "panel" },
        h("h2", { class: "panel-title" }, h("span", { class: "step" }, "2"), "選病例", h("span", { class: "panel-count" }, `${cases.length} 題`)),
        h("div", { class: "toggles" },
          sel.chief_complaint_toggle !== false ? toggle("顯示主訴", p.show_cc, (v) => set({ show_cc: v })) : null,
          toggle("顯示預估時間", p.show_est, (v) => set({ show_est: v }))),
        difficultyGuide(selection.difficulty_levels),
        cases.length ? h("div", { class: "case-grid" }, cases.map((c) => h("button", {
          type: "button", class: "case-btn", disabled: locked, title: locked ? "先繼續或放棄上次的練習" : null,
          onclick: () => onStart({ caseId: c.case_id, number: c.number, pick: "self", demo }),
        },
          h("span", { class: "case-num" }, h("span", { class: "case-kicker" }, "病例"), h("strong", {}, c.number)),
          p.show_cc && c.chief_complaint ? h("span", { class: "case-cc" }, c.chief_complaint) : null,
          c.difficulty ? h("span", { class: "muted small" }, `難度 ${c.difficulty}`) : null,
          p.show_est && c.est_minutes ? h("span", { class: "muted small" }, `約 ${c.est_minutes} 分鐘`) : null,
        ))) : h("p", { class: "muted" }, "目前沒有可以玩的病例。")));
    } else {
      const drawn = store.drawn().filter((id) => cases.some((c) => c.case_id === id));
      parts.push(h("section", { class: "panel" },
        h("h2", { class: "panel-title" }, h("span", { class: "step" }, "2"), "抽一題"),
        h("p", {}, "從可以玩的病例裡抽一題，抽過的不會再抽，全部抽完才重新開始。診斷等回饋才顯示。"),
        h("div", { class: "row-actions" },
          h("button", { type: "button", class: "btn primary big", disabled: !cases.length || !!cur, onclick: () => onStart({ random: true, pick: "random" }) }, "抽一題開始"),
          h("span", { class: "muted small" }, `已抽 ${drawn.length}／${cases.length}`),
          drawn.length ? h("button", { type: "button", class: "btn ghost small", onclick: () => { store.saveDrawn([]); draw(); } }, "重置抽過的紀錄") : null)));
    }
    const hero = h("header", { class: "hero" },
      h("div", { class: "hero-text" },
        h("div", { class: "hero-kicker" }, "ON CALL"),
        h("h1", {}, "模擬值班"),
        h("p", { class: "hero-sub" }, "用打字的方式問病史、下醫囑，由護理師回覆。練習值班時的判斷。"),
        h("ul", { class: "hero-tags" }, h("li", {}, "自由輸入"), h("li", {}, "不計時"), h("li", {}, "可離線"))),
      figure);
    root.replaceChildren(h("div", { class: "start" }, hero, ...parts));
  }
  draw();
}
