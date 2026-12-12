// 回答病史、理學檢查，產生檢驗和影像報告。病例是封閉的：只回病例寫的內容，沒寫的往上找，最後回 _default。
import { getPath } from "./state.js";
import { choiceOptions } from "./rng.js";

/** ros.X ↔ hpi.X */
function swap(id) {
  if (id.startsWith("ros.")) return "hpi." + id.slice(4);
  if (id.startsWith("hpi.")) return "ros." + id.slice(4);
  return null;
}

/**
 * 病史要依序試的主題：自己 → ros/hpi 互換 → 父主題（每一層也試互換）。
 * detail（問症狀的細節，例如「腳沒力多久了」）時 hpi.X 優先。
 * hpi.duration（每次發作持續多久）沒有 ros.duration 可換，也不往 hpi.onset 找，沒填就回 _default（2026-12-11 決定）。
 */
export function historyCandidates(id, detail = false) {
  const out = [];
  const push = (x) => { if (x && !out.includes(x)) out.push(x); };
  let cur = id;
  let first = true;
  while (cur) {
    const sw = swap(cur);
    if (first && detail && cur.startsWith("ros.")) { push(sw); push(cur); }
    else { push(cur); push(sw); }
    first = false;
    const i = cur.lastIndexOf(".");
    cur = i > 0 ? cur.slice(0, i) : null;
  }
  return out;
}

export function answerHistory(caseData, id, detail = false) {
  const h = caseData.history || {};
  for (const c of historyCandidates(id, detail)) {
    if (typeof h[c] === "string") return { text: h[c], answered_by: c };
  }
  return { text: h._default ?? "病歷上沒有記載。", answered_by: "_default" };
}

function examCandidates(id) {
  const out = [];
  let cur = id;
  while (cur) {
    out.push(cur);
    const i = cur.lastIndexOf(".");
    cur = i > 0 ? cur.slice(0, i) : null;
  }
  return out;
}

/** 讀目前狀態的理學檢查主題（exam_topics.json 的 from_state） */
function examFromState(id, st) {
  const v = st.vars.vitals || {};
  if (id === "vitals") {
    const parts = [];
    if (v.HR != null) parts.push(`HR ${v.HR}`);
    if (v.SBP != null) parts.push(`BP ${v.SBP}/${v.DBP}`);
    if (v.RR != null) parts.push(`RR ${v.RR}`);
    if (v.SpO2 != null) parts.push(`SpO₂ ${v.SpO2}%${v.o2 ? `（${v.o2}）` : ""}`);
    if (v.BT != null) parts.push(`BT ${v.BT}`);
    return parts.join("，") + "。";
  }
  if (id === "monitor") {
    if (!st.done.nurse_monitor) return "病人還沒有接 monitor。";
    return `monitor：${st.vars.rhythm || "節律不明"}${v.HR != null ? `，HR ${v.HR}` : ""}。`;
  }
  if (id === "consciousness") return `${st.vars.consciousness || "意識狀態沒有記載"}。`;
  return null;
}

/** 目前的 vital signs（數值，給介面的右邊欄） */
export function vitalsValues(st) {
  const v = st.vars.vitals || {};
  const o = {};
  for (const k of ["HR", "SBP", "DBP", "RR", "SpO2", "o2", "BT"]) if (v[k] != null) o[k] = v[k];
  return o;
}

/**
 * 護理師報了 vital signs：送一個 vitals 事件（右邊欄用），記下報過的數值（之後病情變了才主動再報）。
 * 文字由呼叫的一方說
 */
export function noteVitals(st, out) {
  const values = vitalsValues(st);
  st.vitals_reported = JSON.stringify(values);
  out.events.push({ type: "vitals", values, text: examFromState("vitals", st) });
}

export const vitalsText = (st) => examFromState("vitals", st);

/**
 * 理學檢查依狀態回答（病例 exam._by_state）：{ state_key, <主題>: { <狀態值>: 文字 } }。
 * 回傳現在的狀態值（病例沒有 _by_state 時是 undefined）。at 是之前記下的狀態值（右邊欄重畫當時的答案用）
 */
export function examStateValue(ctx, st, at) {
  const bs = ctx.caseData.exam?._by_state;
  if (!bs?.state_key) return undefined;
  return at !== undefined ? at : getPath(st.vars, bs.state_key) ?? null;
}

export function answerExam(ctx, id, st, at) {
  if (ctx.examFromState.has(id)) {
    const t = examFromState(id, st);
    if (t) return { text: t, answered_by: "state" };
  }
  const e = ctx.caseData.exam || {};
  const bs = e._by_state || {};
  const sv = examStateValue(ctx, st, at);
  // 這個主題現在的答案：_by_state 有寫目前狀態就用它，否則用 exam 的固定文字
  const text = (k) => {
    const m = k !== "state_key" ? bs[k] : null;
    if (m && typeof m === "object" && sv != null && typeof m[sv] === "string") return m[sv];
    return typeof e[k] === "string" && !k.startsWith("_") ? e[k] : null;
  };
  const stateOf = (k) => (bs[k] && typeof bs[k] === "object" && sv != null && typeof bs[k][sv] === "string" ? { by_state: sv } : {});
  if (text(id) !== null) return { text: text(id), answered_by: id, ...stateOf(id) };
  // 父主題（例如 neuro）病例沒有寫答案：合併病例有寫的子主題，依 exam_topics.json 的順序
  const keys = [...new Set([...Object.keys(e), ...Object.keys(bs)])];
  const kids = keys.filter((k) => k.startsWith(id + ".") && text(k) !== null)
    .sort((a, b) => (ctx.examOrder.get(a) ?? 1e9) - (ctx.examOrder.get(b) ?? 1e9) || (a < b ? -1 : 1));
  if (kids.length) return { text: kids.map((k) => { const t = text(k); return /[。.!！?？]$/.test(t) ? t : t + "。"; }).join(""), answered_by: id, merged: kids };
  for (const c of examCandidates(id).slice(1)) {
    if (text(c) !== null) return { text: text(c), answered_by: c, ...stateOf(c) };
  }
  return { text: e._default ?? "這一項沒有明顯異常。", answered_by: "_default" };
}

/**
 * 檢驗：開單當下取值（抽血的時候），報告依事件數之後才回來。
 * turnaround "never"：病例內不會回來（never: true，delay 是 null）；on_result：報告回來時要套用的效果（病例 labs.<id>.on_result）
 */
export function labResult(ctx, id, st) {
  const c = ctx.caseData.labs?.[id];
  const n = ctx.normals.labs?.[id];
  const info = ctx.lex.orderInfo.get(id);
  const name = info?.spoken || info?.name || n?.name || id;
  let value = null, unit = null, ref = null, turnaround = null, source = null;
  if (c) {
    source = "case";
    if (c.value_from_state) {
      value = getPath(st.vars, c.value_from_state);
      // 重抽：狀態還沒被處置改過（等於第一次的值）時，回 repeat_result（例如 K 7.1 重抽 7.0，排除溶血）
      if (c.repeat_result != null && c.first_result != null && value === c.first_result) value = c.repeat_result;
    } else value = c.value ?? null;
    unit = c.unit ?? n?.unit ?? null;
    ref = c.ref ?? n?.ref ?? null;
    turnaround = c.turnaround ?? n?.turnaround ?? null;
  } else if (n) {
    source = "normal_labs";
    value = n.value ?? null;
    unit = n.unit ?? null;
    ref = n.ref ?? null;
    turnaround = n.turnaround ?? null;
  } else source = "none";
  turnaround = turnaround || "stat";
  if (turnaround === "never") return { id, name, value, unit, ref, turnaround, delay: null, source, never: true };
  const delay = ctx.config.pacing.turnaround_actions[turnaround] ?? ctx.config.pacing.turnaround_actions.stat;
  return { id, name, value, unit, ref, turnaround, delay, source, ...(c?.image ? { image: c.image } : {}), ...(c?.on_result ? { on_result: c.on_result } : {}) }; // image：檢驗附圖（例如關節液結晶的顯微鏡照片）
}

/**
 * 檢驗值高低：參考值寫成「3.5–5.1」「< 200」「> 60」時，數值超出就回 "H" 或 "L"，否則 null。
 * 多個子項目（CBC）回 { 子項目: "H"|"L"|null }
 */
export function labFlag(value, ref) {
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, labFlag(v, ref && typeof ref === "object" ? ref[k] : null)]));
  }
  if (typeof value !== "number" || typeof ref !== "string") return null;
  const r = ref.replace(/\s/g, "");
  let m = r.match(/^(-?\d+(?:\.\d+)?)[–\-~～](-?\d+(?:\.\d+)?)$/);
  if (m) return value < +m[1] ? "L" : value > +m[2] ? "H" : null;
  m = r.match(/^(<|≤|<=)(\d+(?:\.\d+)?)$/);
  if (m) return value > +m[2] || (m[1] === "<" && value === +m[2]) ? "H" : null;
  m = r.match(/^(>|≥|>=)(\d+(?:\.\d+)?)$/);
  if (m) return value < +m[2] || (m[1] === ">" && value === +m[2]) ? "L" : null;
  return null;
}

/** 數字依參考值的小數位數顯示（K 參考值 3.5–5.1 → 7.0 顯示成「7.0」） */
function fmtNum(v, ref) {
  if (typeof v !== "number") return String(v);
  const m = typeof ref === "string" ? ref.match(/\d+\.(\d+)/) : null;
  const d = m ? m[1].length : 0;
  return d && Number.isFinite(v) ? v.toFixed(Math.max(d, (String(v).split(".")[1] || "").length)) : String(v);
}

export function formatLab(r, normalText) {
  if (r.value === null || r.value === undefined) return normalText;
  if (typeof r.value === "object") {
    return Object.entries(r.value).map(([k, v]) => `${k} ${fmtNum(v, r.ref?.[k])}${r.unit && typeof r.unit === "object" && r.unit[k] ? " " + r.unit[k] : ""}`).join("，");
  }
  return `${fmtNum(r.value, r.ref)}${r.unit && typeof r.unit === "string" ? " " + r.unit : ""}`;
}

/**
 * 影像與檢查：依狀態給不同結果（by_state）。用哪個狀態變數由 studies.<id>.state_key 決定，沒寫就用 ekg_state。
 * 病例沒有的檢查回「沒有明顯異常」。
 */
export function studyResult(ctx, id, st) {
  const s = ctx.caseData.studies?.[id];
  const name = ctx.lex.orderInfo.get(id)?.spoken || ctx.lex.orderInfo.get(id)?.name || id;
  const stat = ctx.config.pacing.turnaround_actions.stat;
  if (!s) return { id, name, image: null, report: null, choices: null, state: null, delay: stat, source: "none" };
  let r = s, state = null;
  if (s.by_state) {
    const key = s.state_key || "ekg_state";
    state = getPath(st.vars, key);
    r = s.by_state[state] || {};
  }
  return {
    id, name, state,
    image: r.image ?? null,
    report: r.report ?? null,
    choices: r.choices ? choiceOptions(r.choices, st.seed, `study:${id}:${state}`) : null, // 選項順序依種子打亂，不帶 correct
    delay: s.turnaround_actions ?? stat,
    source: "case",
    ...((r.on_result || s.on_result) ? { on_result: r.on_result || s.on_result } : {}), // 報告回來時的效果：by_state 的結果自己有寫就用它的
  };
}
