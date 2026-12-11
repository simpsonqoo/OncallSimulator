// 回饋畫面（簡單版：結果、分數、錯誤）。完整版面（docs/pacing.md 第六節，依階段分組、時間軸）在階段 4 第二步做。
// 資料全部來自 session.debrief()（engine/scoring.js），這裡只排版。
import { h } from "./render.js";

const SEVERITY = { critical: "致命錯誤", major: "錯誤", minor: "不理想", note: "備註" };

/**
 * opts：{ root, d（debrief 的回傳值）, info: { number, reveal_label, title }, nameOf(id)：醫囑名稱, onAgain(), onHome(),
 * onShowFix(f)：「看正確做法」，在 f.fix.keep 插入正確醫囑給使用者看（f.fix 是 null 或沒給 onShowFix 就不顯示按鈕）,
 * scrollY：回到這個畫面時捲到哪裡（從「看正確做法」「示範參考」回來時用）, onReopen()：「回到醫囑」，回練習畫面繼續下醫囑（沒給就不顯示）,
 * onShowDemo()：「示範參考」，看病例寫好的標準問答（只能看；病例沒寫 debrief.demo 就不給，不顯示） }
 */
export function mountDebrief({ root, d, info, nameOf, onAgain, onHome, onShowFix = null, scrollY = 0, onReopen = null, onShowDemo = null }) {
  const sc = d.score;
  const passed = d.result === "通過";
  const findingRow = (f) => h("li", { class: `finding sev-${f.severity}` },
    h("span", { class: "sev" }, SEVERITY[f.severity] || f.severity),
    h("strong", {}, f.label),
    f.explanation ? h("div", { class: "muted" }, f.explanation) : null,
    onShowFix && f.fix ? h("button", { type: "button", class: "btn small show-fix", onclick: () => onShowFix(f) }, "看正確做法") : null);

  const parts = [
    h("header", { class: "debrief-head" },
      h("div", { class: "muted" }, `病例 ${info.number}・${d.labels.mode}・${d.labels.level}`),
      h("h1", {}, info.reveal_label || ""),
      info.title ? h("div", { class: "muted" }, info.title) : null),
    h("section", { class: `panel result ${passed ? "pass" : "fail"}` },
      h("div", { class: "result-main" }, d.result),
      h("div", { class: "score" }, `${sc.base}／${sc.max} 分（${sc.percent}%）`, sc.extra ? h("span", { class: "muted" }, `，另有加分 ${sc.extra}`) : null),
      d.labels.score ? h("div", { class: "muted small" }, d.labels.score) : null,
      d.counts.reopened ? h("div", { class: "muted small" }, `看過回饋後回到醫囑畫面繼續過 ${d.counts.reopened} 次，這是繼續之後的結果（不列入正式成績）`) : null),
  ];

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
        : "總醫師沒有出來提問（沒有扣延誤額度、也沒有被標錯）") : null,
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
