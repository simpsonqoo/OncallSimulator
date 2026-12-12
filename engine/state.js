// 病人狀態、旗標、效果排程、條件判斷。
// 狀態是純 JSON（可以複製、匯出、比較）。病例的狀態路徑（vitals.HR、flags.membrane_stabilized）都相對於 state.vars。
import { seedState } from "./rng.js";

export const clone = (x) => JSON.parse(JSON.stringify(x));

export function initialState(caseData, opts) {
  const init = clone(caseData.initial_state);
  const phase = init.phase || null;
  delete init.phase;
  delete init.pending_labs; // 開場時已經送出、報告還沒回來的檢驗：由 session.start 排程（要 ctx 取值），不是病人狀態
  return {
    case: opts.caseId,
    mode: opts.mode,
    level: opts.level,
    seed: opts.seed,
    turn: 0, // 第幾筆輸入
    n_actions: 0, // 做了幾件事（after_actions、報告回來的時間都看它）
    clock_min: 0, // 敘事時間，只用來顯示
    vars: init,
    phase, // 目前階段；進入時由 phases.enterPhase 設定額度
    budget: null, // 延誤額度（null = 不限）
    budget_max: null,
    phase_delay: 0, // 在目前階段延誤了幾次（rules 的 phase_delay_gte）
    phase_log: [], // [{ phase, from, how: start|next|escalation, turn, n }]
    delays: [], // 實際扣掉的延誤 [{ phase, act, relevance, cost, budget_after, turn }]
    exhaustions: [], // 額度用完 [{ phase, steps, severity, escalation, turn, n }]
    escalation_count: {},
    paused: null, // 教學模式 critical：{ reason, phase, steps, undo_keep }
    success: null,
    fired_rules: [],
    rule_log: [],
    done: {}, // 醫囑 id → [{ turn, n, dose, route, rate, target, ... }]
    discontinued: [], // 報告回來前取消的檢驗、影像（紀錄已經從 done 拿掉）[{ id, turn, n, ordered: { turn, n } }]
    asked: {}, // "history:主題" 或 "exam:主題" → [{ turn, n, answered_by }]
    scheduled: [], // { due, seq, type, ... }
    seq: 0,
    pending: null, // 正在等使用者回答的追問
    pending_queue: [],
    choices: {}, // 選擇題的回答（例如 EKG 判讀）：ref → { answer, correct, turn }
    open_choices: {}, // 已經顯示、可以回答的選擇題：ref → 顯示時的狀態（by_state 的 key）
    diagnosis: [],
    // 決策點提問（教學模式，decision.js）：回答是重播的輸入，所以放在 state，退回會一起拿掉
    decision: null, // 正在等回答的提問 { phase, qtype, input: text|choice, turn, texts }
    decisions: [], // 回答過的提問 [{ phase, qtype, via, answer, texts, recognized, correct, hits, missed, turn }]
    // 評分（evaluation.js）：做的當下就判斷的結果
    findings: [], // 錯誤 [{ key, kind, ref, severity, points, label, explanation, detail, via, phase, turn, n }]
    findings_seen: 0, // 已經依模式處理過（結束、暫停、標示）的筆數
    watches: [], // 搭配、追蹤 [{ id, kind, trigger, needs, got, turn, n, within, deadline, status: open|met|missed|na }]
    order_pending: [], // 順序錯誤（暫定，訊息結束時確定）
    bonus_log: [], // first_bonus [{ phase, step, points, got, turn }]
    class_only: [], // PGY、R 只寫藥物種類 [{ class, turn, n }]
    waits: [], // 「等報告」[{ turn, n }]
    dose_lookups: [], // 劑量查詢 [{ id, turn }]
    reply_counters: {},
    rng: seedState(opts.seed),
    last_nurse: null,
    vitals_reported: null, // 護理師最後一次報的 vital signs（JSON 字串）；病情變了、和這個不一樣才主動再報
    ended: null,
  };
}

export function getPath(obj, path) {
  let o = obj;
  for (const k of path.split(".")) {
    if (o === null || o === undefined || typeof o !== "object") return undefined;
    o = o[k];
  }
  return o;
}

export function setPath(obj, path, value) {
  const ks = path.split(".");
  let o = obj;
  for (const k of ks.slice(0, -1)) {
    if (typeof o[k] !== "object" || o[k] === null) o[k] = {};
    o = o[k];
  }
  o[ks[ks.length - 1]] = value;
}

/** 套用一個效果 {set, add}，回傳改了哪些路徑（給 trace） */
export function applyEffect(st, effect) {
  const changes = [];
  for (const [p, v] of Object.entries(effect.set || {})) {
    const before = getPath(st.vars, p);
    setPath(st.vars, p, v);
    changes.push({ path: p, from: before, to: v });
  }
  for (const [p, v] of Object.entries(effect.add || {})) {
    const before = Number(getPath(st.vars, p) || 0);
    const to = Math.round((before + v) * 1000) / 1000; // 避免 7.1 - 1.0 = 6.099999
    setPath(st.vars, p, to);
    changes.push({ path: p, from: before, to });
  }
  return changes;
}

export function schedule(st, item) {
  st.seq += 1;
  st.scheduled.push({ ...item, seq: st.seq });
}

/**
 * 套用一串效果（醫囑的 effects、rules 的 effects、檢驗和影像的 on_result 共用）：
 * 沒寫 after_actions 立即生效；有寫的排程，再做 N 件事才生效（生效時的 nurse、narrative 由 orders.processDue 處理）。
 * when（條件寫法）：生效的那一刻才判斷，不成立就不套用（延後的效果看到期時的狀態，例如休克時輸液的效果不同）
 */
export function runEffects(st, out, effects, source) {
  for (const e of effects || []) {
    if (e.after_actions) schedule(st, { due: st.n_actions + e.after_actions, type: "effect", effect: e, source });
    else if (matches(e.when, st)) out.trace.changes.push({ source, changes: applyEffect(st, e) });
    else out.trace.changes.push({ source, changes: [], skipped: "when" });
  }
}

/** 取出已經到期的排程，依到期時間、排入順序 */
export function takeDue(st) {
  const due = st.scheduled.filter((s) => s.due <= st.n_actions).sort((a, b) => a.due - b.due || a.seq - b.seq);
  st.scheduled = st.scheduled.filter((s) => s.due > st.n_actions);
  return due;
}

/**
 * 問過這個主題了嗎：直接問過；問別的主題時用這個主題的答案回答；
 * 問到的主題的答案涵蓋這個主題（病例的 history._covers、exam._covers，回答時記在紀錄的 covers）；
 * 或理學檢查父主題合併子主題回答（紀錄的 merged，例如「神經學檢查」合併肌力、感覺、反射）
 */
export function asked(st, kind, topic) {
  if (st.asked[`${kind}:${topic}`]) return true;
  return Object.entries(st.asked).some(([k, recs]) => k.startsWith(kind + ":")
    && recs.some((r) => r.answered_by === topic || (r.covers || []).includes(topic) || (r.merged || []).includes(topic)));
}

/** "history:主題"、"exam:主題" → [kind, topic]；沒有前綴的當成病史主題（satisfied_by.asked 原本的寫法） */
export function topicRef(ref) {
  const i = ref.indexOf(":");
  if (i > 0 && ["history", "exam"].includes(ref.slice(0, i))) return [ref.slice(0, i), ref.slice(i + 1)];
  return ["history", ref];
}

/** 做過了嗎？可以是醫囑 id 或 "history:主題"、"exam:主題" */
export function isDone(st, id) {
  const i = id.indexOf(":");
  if (i > 0 && ["history", "exam"].includes(id.slice(0, i))) return asked(st, id.slice(0, i), id.slice(i + 1));
  return !!st.done[id];
}

/** 簡單比較式："glucose < 250" */
export function compare(expr, st) {
  const m = String(expr).match(/^\s*([\w.]+)\s*(<=|>=|==|!=|<|>)\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (!m) throw new Error(`看不懂的條件：${expr}`);
  const v = Number(getPath(st.vars, m[1]));
  const n = Number(m[3]);
  return { "<": v < n, "<=": v <= n, ">": v > n, ">=": v >= n, "==": v === n, "!=": v !== n }[m[2]];
}

/**
 * 條件（清單寫法，docs/schema_case.md「條件寫法」）。全部成立才算成立。
 * phase_delay_gte 要等延誤額度實作，目前沒有延誤紀錄，一律不成立。
 */
export function matches(cond, st, extra = {}) {
  if (!cond) return true;
  for (const [k, v] of Object.entries(cond)) {
    if (k === "phase" && st.phase !== v) return false;
    if (k === "actions_gte" && !(st.n_actions >= v)) return false;
    if (k === "done" && !v.every((id) => isDone(st, id))) return false;
    if (k === "not_done" && v.some((id) => isDone(st, id))) return false;
    if (k === "any_done" && !v.some((id) => isDone(st, id))) return false;
    if (k === "flags_true" && !v.every((f) => st.vars.flags?.[f] === true)) return false;
    if (k === "flags_false" && !v.every((f) => st.vars.flags?.[f] === false)) return false;
    if (k === "actions_after_done") {
      const rec = st.done[v.item];
      if (!rec || st.n_actions - rec[0].n < v.n) return false;
    }
    if (k === "at_end" && v && !extra.atEnd) return false;
    if (k === "phase_delay_gte" && !((st.phase_delay || 0) >= v)) return false;
  }
  return true;
}

/** 做了一件事：事件數加 1，敘事時間前進 */
export function advance(ctx, st) {
  st.n_actions += 1;
  st.clock_min += ctx.config.pacing.narrative_minutes_per_action ?? 1;
}
