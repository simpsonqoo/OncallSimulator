// 回饋畫面（簡單版：結果、分數、做到了哪些、錯誤）。完整版面（docs/pacing.md 第六節，依階段分組、時間軸）在階段 4 第二步做。
// 資料全部來自 session.debrief()（engine/scoring.js），這裡只排版。
import { h } from "./render.js";

const SEVERITY = { critical: "致命錯誤", major: "錯誤", minor: "不理想", note: "備註" };

const GROUPS = [
  ["key", "最重要"],
  ["must", "需要做"],
  ["avoid", "不該做"],
  ["extra", "加分（沒做不扣分）"],
];
// [記號, 樣式, 說明]
const STATUS = {
  done: ["✓", "ok", "有做到"],
  late: ["✗", "late", "有做，但超過時限"],
  missed: ["✗", "bad", "沒做到"],
  violated: ["✗", "bad", "做了"],
  avoided: ["✓", "ok", "有避開"],
  skipped: ["－", "na", "沒做"],
  no_trigger: ["－", "na", "前面的處置沒做，沒有判斷"],
  not_reached: ["－", "na", "沒進到這個階段，沒有判斷"],
  not_judged: ["－", "na", "病例提前結束，沒有判斷"],
};
const RULES = [
  "「最重要」是第一優先的處置，以及沒做就是致命錯誤的項目。",
  "有任何致命錯誤是「未通過」；沒有致命錯誤但有錯誤是「待加強」；兩種都沒有是「通過」。",
  "百分比＝得分 ÷ 滿分。滿分是「最重要」和「需要做」的分數加總。",
  "第一優先的事超過時限才做，拿不到那一項的分數。時限看階段和做了幾件會延誤的事，不看分鐘。",
  "加分項目另外計算，不算進百分比，也不能補回沒做到的事。",
  "不該做的事、順序、劑量、途徑等錯誤另外扣分，扣幾分寫在下面的錯誤清單。",
];

// 結果 → 樣式（綠、黃、紅）
const RESULT_TONE = { 通過: "ok", 待加強: "warn", 未通過: "bad" };

/** 得分條：拿到幾成。數字已經寫在旁邊，報讀軟體略過 */
const meter = (got, max) => h("div", { class: "meter", "aria-hidden": "true" },
  h("span", { style: `width: ${max > 0 ? Math.max(0, Math.min(100, (got / max) * 100)) : 0}%` }));

/** 清單一項一行；有說明的整行可以點開。有做到、有避開只標 ✓，其他狀況才寫字 */
function checkRow(x, group) {
  const [mark, cls, text] = STATUS[x.status] || ["？", "na", x.status];
  const status = x.status === "done" || x.status === "avoided" ? null : x.kind === "order" && x.status === "violated" ? "順序不對" : text;
  const points = !x.points ? null : group === "extra" ? `+${x.points}` : `${x.got}／${x.points}`;
  const line = [
    h("span", { class: "mark", role: "img", "aria-label": text }, mark),
    h("span", { class: "label" }, x.label, status ? h("span", { class: "status" }, status) : null),
    points ? h("span", { class: "pts" }, points) : null,
  ];
  return h("li", { class: `check check-${cls}` },
    x.explanation
      ? h("details", {}, h("summary", { class: "check-line" }, line), h("div", { class: "explain" }, x.explanation))
      : h("div", { class: "check-line" }, line));
}

/** 清單的一欄：最重要｜需要做一排，不該做｜加分一排（窄螢幕疊成一欄） */
function checkGroup(key, title, items) {
  if (!items.length) return null;
  const scored = items.filter((x) => x.points);
  const sum = (f) => scored.reduce((a, x) => a + x[f], 0);
  const violated = items.filter((x) => x.status === "violated").length;
  const note = key === "extra" ? `得到 ${sum("got")} 分`
    : key === "avoid" ? (violated ? `做了 ${violated} 項` : "都避開了")
      : scored.length ? `${sum("got")}／${sum("points")} 分` : "";
  // 標題右邊的顏色：全部拿到是綠，拿到一部分是黃，都沒拿到或做了不該做的是紅；加分用藍，沒拿到就是灰
  const tone = key === "extra" ? (sum("got") ? "extra" : "na")
    : key === "avoid" ? (violated ? "bad" : "ok")
      : !scored.length ? "na" : sum("got") >= sum("points") ? "ok" : sum("got") > 0 ? "warn" : "bad";
  return h("div", { class: `check-group group-${key} tone-${tone}` },
    h("h3", { class: "group-head" }, h("span", {}, title), h("span", { class: "group-note" }, note)),
    (key === "key" || key === "must") && scored.length ? meter(sum("got"), sum("points")) : null,
    h("ul", { class: "checklist" }, items.map((x) => checkRow(x, key))));
}

/**
 * opts：{ root, d（debrief 的回傳值）, info: { number, reveal_label, title }, nameOf(id)：醫囑名稱, onAgain(), onHome(),
 * onShowFix(f)：「看正確做法」，在 f.fix.keep 插入正確醫囑給使用者看（f.fix 是 null 或沒給 onShowFix 就不顯示按鈕）,
 * scrollY：回到這個畫面時捲到哪裡（從「看正確做法」「示範參考」回來時用）, onReopen()：「回到醫囑」，回練習畫面繼續下醫囑（沒給就不顯示）,
 * onShowDemo()：「示範參考」，看病例寫好的標準問答（只能看；病例沒寫 debrief.demo 就不給，不顯示） }
 */
export function mountDebrief({ root, d, info, nameOf, onAgain, onHome, onShowFix = null, scrollY = 0, onReopen = null, onShowDemo = null }) {
  const sc = d.score;
  // 一筆錯誤一行，點開看說明；致命錯誤的說明直接打開
  const findingRow = (f) => {
    const line = [
      h("span", { class: "sev" }, SEVERITY[f.severity] || f.severity),
      h("strong", {}, f.label),
      f.points < 0 ? h("span", { class: "deduct" }, `扣 ${-f.points} 分`) : null,
    ];
    return h("li", { class: `finding sev-${f.severity}` },
      f.explanation
        ? h("details", { open: f.severity === "critical" }, h("summary", {}, line), h("div", { class: "explain" }, f.explanation))
        : h("div", {}, line),
      onShowFix && f.fix ? h("button", { type: "button", class: "btn small show-fix", onclick: () => onShowFix(f) }, "看正確做法") : null);
  };

  const parts = [
    h("header", { class: "debrief-head" },
      h("div", { class: "muted" }, `病例 ${info.number}・${d.labels.mode}・${d.labels.level}`),
      h("h1", {}, info.reveal_label || ""),
      info.title ? h("div", { class: "muted" }, info.title) : null),
    h("section", { class: `panel result tone-${RESULT_TONE[d.result] || "na"}` },
      h("div", { class: "result-main" }, d.result),
      h("div", { class: "score" }, `${sc.base}／${sc.max} 分（${sc.percent}%）`, sc.extra ? h("span", { class: "muted" }, `，另有加分 ${sc.extra}`) : null),
      d.labels.score ? h("div", { class: "muted small" }, d.labels.score) : null,
      d.counts.reopened ? h("div", { class: "muted small" }, `看過回饋後回到醫囑畫面繼續過 ${d.counts.reopened} 次，這是繼續之後的結果`) : null,
      meter(sc.base, sc.max)),
  ];

  parts.push(h("section", { class: "panel" }, h("h2", {}, "做到了哪些", h("span", { class: "muted small" }, "點項目看說明")),
    h("div", { class: "check-cols" }, GROUPS.map(([key, title]) => checkGroup(key, title, d.checklist[key]))),
    h("details", { class: "score-rules" }, h("summary", {}, "評分方式"), h("ul", {}, RULES.map((x) => h("li", {}, x))))));

  if (d.top.length) {
    parts.push(h("section", { class: "panel top" }, h("h2", {}, "最重要的問題"), h("ul", { class: "findings" }, d.top.map(findingRow))));
  }
  const rest = d.findings.filter((f) => f.severity !== "critical");
  parts.push(h("section", { class: "panel" }, h("h2", {}, "錯誤與不理想的地方"),
    rest.length ? h("ul", { class: "findings" }, rest.map(findingRow)) : h("p", { class: "muted" }, d.top.length ? "沒有其他錯誤。" : "沒有錯誤。")));

  const dx = d.diagnosis;
  if (dx) {
    parts.push(h("section", { class: "panel" }, h("h2", {}, "診斷"),
      h("p", {}, dx.answer ? `你的回答：${dx.answer}` : "沒有回答診斷"),
      dx.answer ? h("p", { class: dx.correct ? "ok" : "bad" }, dx.correct ? "✓ 正確" : "✗ 不正確") : null,
      dx.full_answer ? h("p", { class: "muted" }, `參考答案：${dx.full_answer}`) : null));
  }

  const c = d.counts;
  parts.push(h("section", { class: "panel" }, h("h2", {}, "這次練習"),
    h("ul", { class: "counts" },
      h("li", {}, `做了 ${c.actions} 件事`),
      h("li", {}, `查劑量 ${c.dose_lookups} 次`),
      d.mode === "teaching" ? h("li", {}, `提示 ${c.hints} 次、退回 ${c.undo} 次`) : null,
      d.decisions?.enabled ? h("li", {}, c.decisions_answered
        ? `總醫師的提問答對 ${c.decisions_correct}／${c.decisions_answered} 題${d.decisions.summary?.first_acceptable ? `（其中 ${d.decisions.summary.first_acceptable} 題是「合理，但還不夠」）` : ""}`
        : "總醫師沒有出來提問（延誤沒有扣到要提醒的程度，也沒有被標錯）") : null,
      ...d.choices.map((x) => h("li", {}, `${nameOf(x.ref)} 判讀：${x.correct ? "正確" : "不正確"}`)))));

  if (d.teaching?.key_points?.length) {
    parts.push(h("section", { class: "panel" }, h("h2", {}, "重點"), h("ul", {}, d.teaching.key_points.map((x) => h("li", {}, typeof x === "string" ? x : JSON.stringify(x))))));
  }

  if (onShowDemo) {
    parts.push(h("section", { class: "panel demo" }, h("h2", {}, "示範參考"),
      h("p", { class: "muted" }, "照標準做法從頭到尾的問答和護理師的回覆，可以跟自己的對話比較。只能看，不影響成績。"),
      h("button", { type: "button", class: "btn show-demo", onclick: () => onShowDemo() }, "看示範參考")));
  }

  parts.push(h("div", { class: "row-actions" },
    onReopen ? h("button", { type: "button", class: "btn", onclick: () => onReopen() }, "回到醫囑") : null,
    h("button", { type: "button", class: "btn primary", onclick: () => onAgain() }, "同一題再玩一次"),
    h("button", { type: "button", class: "btn", onclick: () => onHome() }, "回開始畫面")));
  root.replaceChildren(h("div", { class: "debrief" }, ...parts));
  window.scrollTo(0, scrollY);
}
