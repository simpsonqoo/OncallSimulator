// 把畫面資料（web/views.js）做成 DOM。這裡只管長相，不判斷任何事。

/** 建元素的小工具：h("div", { class: "x", onclick }, 子元素或文字...) */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

const MARK = { correct: "✓", wrong: "✗", chosen: "•" };

function block(b, onAction, onImage) {
  switch (b.type) {
    case "text":
      return h("p", { class: `blk-text ${b.cls || ""} ${b.hidden ? "muted" : ""}` }, b.hidden ? b.placeholder : b.text);
    case "list":
      return h("div", { class: "blk-list" }, b.title ? h("div", { class: "blk-title" }, b.title) : null, h("ul", {}, b.items.map((x) => h("li", {}, x))));
    case "image":
      return h("button", { class: "blk-image", type: "button", title: "點一下放大", onclick: () => onImage(b.src, b.alt) },
        h("img", { src: b.src, alt: b.alt || "", loading: "lazy" }));
    case "lab":
      return h("table", { class: "blk-lab" },
        h("thead", {}, h("tr", {}, h("th", {}, "項目"), h("th", {}, "結果"), h("th", {}, ""), h("th", {}, "單位"), h("th", {}, "參考值"))),
        h("tbody", {}, b.rows.map((r) => h("tr", { class: r.flag ? `flag-${r.flag}` : "" },
          h("td", {}, r.name), h("td", { class: "num" }, r.value), h("td", { class: "flag" }, r.flag || ""), h("td", {}, r.unit), h("td", { class: "ref" }, r.ref)))));
    case "choices":
      return h("div", { class: "blk-choices", "data-ref": b.ref },
        b.prompt ? h("div", { class: "blk-title" }, b.prompt) : null,
        b.options.map((o) => h("button", {
          type: "button", class: `choice ${o.mark ? `mark-${o.mark}` : ""}`, disabled: !b.enabled, "data-id": o.id,
          onclick: () => onAction({ op: "send", input: { t: "choice", ref: b.ref, answer: o.id } }),
        }, h("span", { class: "choice-id" }, o.label ?? o.id.toUpperCase()), h("span", { class: "choice-text" }, o.text), o.mark ? h("span", { class: "choice-mark" }, MARK[o.mark]) : null)));
    case "table":
      return h("div", { class: "blk-table-wrap" }, h("table", { class: "blk-table" },
        h("thead", {}, h("tr", {}, b.head.map((x) => h("th", {}, x)))),
        h("tbody", {}, b.rows.map((r) => h("tr", {}, r.map((x) => h("td", {}, x)))))));
    case "result": {
      const k = b.partial ? "partial" : b.correct === true ? "ok" : b.correct === false ? "bad" : "neutral";
      return h("p", { class: `blk-result ${k}` }, { ok: "✓ ", bad: "✗ ", partial: "△ ", neutral: "" }[k], b.text);
    }
    default:
      return h("pre", {}, JSON.stringify(b));
  }
}

/**
 * 一則畫面資料 → 元素。onAction(act)：按鈕；onImage(src, alt)：放大圖片；
 * folded：收合起來的卡片 key 的 Set（有 fold 的卡片用 <details> 畫，點標題收合／展開，記在這個 Set，重畫後維持）
 */
export function renderView(v, opts) {
  const el = viewEl(v, opts);
  if (v.inserted) el.classList.add("inserted");
  return el;
}

function viewEl(v, { onAction, onImage, folded = null }) {
  if (v.kind === "bubble") {
    return h("div", { class: `row ${v.side === "user" ? "row-user" : "row-left"}` },
      h("div", { class: `bubble tone-${v.tone}` }, v.side === "user" && v.tone !== "fix" ? null : h("div", { class: "who" }, v.who), h("div", { class: "text" }, v.text)));
  }
  if (v.kind === "note") {
    if (v.tone === "divider") return h("div", { class: "divider" }, h("span", {}, v.text));
    return h("div", { class: `note tone-${v.tone}` }, v.label ? h("span", { class: "note-label" }, v.label) : null, h("span", { class: "text" }, v.text));
  }
  const body = [
    h("div", { class: "card-body" }, v.blocks.map((b) => block(b, onAction, onImage))),
    v.actions.length ? h("div", { class: "card-actions" }, v.actions.map((a) =>
      h("button", { type: "button", class: a.primary ? "btn primary" : "btn", onclick: () => onAction(a.act) }, a.label))) : null,
  ];
  if (v.fold) {
    const el = h("details", { class: `card fold tone-${v.tone}`, open: !folded?.has(v.fold) },
      h("summary", { class: "card-title" }, v.title), ...body);
    el.addEventListener("toggle", () => { if (folded) el.open ? folded.delete(v.fold) : folded.add(v.fold); });
    return el;
  }
  return h("section", { class: `card tone-${v.tone}` }, h("header", { class: "card-title" }, v.title), ...body);
}
