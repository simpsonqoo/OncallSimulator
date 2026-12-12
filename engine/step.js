// 一筆輸入 → 新狀態、輸出事件、trace。純函式：不讀檔、不看時間、不用 Math.random。
// 輸入種類：{t:"text", text}、{t:"button", id, target}、{t:"choice", ref, answer}（ref 是 "decision:<階段>" 時是決策點提問的選擇題）、
// {t:"button", id:"order", targets:[醫囑 id...]}（介面的「檢驗、檢查」點選：不經過比對器，其餘和打字下醫囑一樣）、
// {t:"button", id:"reports"}（「看報告」：值班時等得到的報告直接出來，不算一件事）、
// {t:"fix", finding, items:[比對器格式的項目...]}（回饋畫面「看正確做法」插進去的正確醫囑：不經過比對器，暫停中、總醫師提問還在等時也照樣執行）
// 提示和退回不是重播的輸入，由 session.js 處理，不會進到這裡
import { parse } from "./parser.js";
import { compact } from "./normalize.js";
import { clone, advance } from "./state.js";
import { pick, say, formatDose, fixedReply } from "./reply.js";
import { answerHistory, answerExam, examStateValue, noteVitals, vitalsValues, vitalsText } from "./answers.js";
import { handleOrder, processDue, rejectPending, openPending, orderName, discontinue, releaseReports } from "./orders.js";
import { classTarget, mustName } from "./levels.js";
import { unsatisfiedFirst, checkTransitions, relevanceOf, costOf, applyMessageDelays, resume, modeSetting } from "./phases.js";
import { stepSatisfied } from "./steps.js";
import { runRules, checkEndpoints } from "./rules.js";
import { onClassOnly, onExam, afterAction, endMessage } from "./evaluation.js";
import { maybeAsk, askBeforeEnd, reask, answerText, answerChoice, DECISION_PASS } from "./decision.js";

const CANCEL_RE = /^(取消|算了|先不要|不給了|不用了|先不用)$/;

export function step(ctx, state, input) {
  const st = clone(state);
  st.turn += 1;
  const vitalsBefore = JSON.stringify(vitalsValues(st));
  const out = {
    events: [],
    trace: {
      turn: st.turn, input, items: [], executed: [], answered: [], waited: 0, fired: [], changes: [],
      cancelled: [], feedback: [], class_only: [], pending_resolved: null, n_before: st.n_actions,
      phase_before: st.phase, relevance: [], delays: [], phase_changes: [], exhausted: [], rules_fired: [],
    },
    vitalsBefore,
  };
  if (st.ended) {
    say(st, out, pick(ctx, st, "case_ended"), "system");
  } else if (input.t === "carry_diagnosis") {
    // 看過回饋後「回到醫囑」：結束時寫的診斷跟著退回被拿掉了，沿用下來（session.reopen 補的，不是使用者這時候打的）。不回話、不觸發提問
    st.diagnosis.push({ turn: st.turn, text: input.text, carried: true });
  } else if (input.t === "fix") {
    handleItems(ctx, st, out, input.items || []); // 示範用的正確醫囑：一律當醫囑執行（暫停中、總醫師的提問還在等也一樣，提問留著）
  } else if (st.paused && !(input.t === "button" && input.id === "continue")) {
    say(st, out, pick(ctx, st, "paused"), "system");
  } else if (input.t === "choice" && String(input.ref).startsWith("decision:")) {
    const was = st.decision;
    answerChoice(ctx, st, out, input);
    if (was && !st.decision) afterMessage(ctx, st, out);
  } else if (input.t === "text" && st.decision && st.pending?.kind !== "before_end") { // 結束前問診斷：優先於總醫師的提問
    handleDecisionText(ctx, st, out, input.text);
  } else if (input.t === "text") {
    handleText(ctx, st, out, input.text);
  } else if (input.t === "button" && input.id === "order") {
    handleOrderButton(ctx, st, out, (input.targets || []).filter((id) => ctx.lex.orderInfo.has(id)).map((id) => ({ kind: "order", id })));
  } else if (input.t === "button") {
    handleButton(ctx, st, out, input);
  } else if (input.t === "choice") {
    handleChoice(ctx, st, out, input);
  } else {
    throw new Error(`不認得的輸入：${JSON.stringify(input)}`);
  }
  autoVitals(ctx, st, out); // 病情變了：護理師主動報 vital signs（已經在 handleItems 報過就不重複）
  if (input.t !== "carry_diagnosis") maybeAsk(ctx, st, out); // 教學模式：這個階段做錯了（扣額度、被標錯）就問；暫停後選繼續也在這裡問
  out.trace.n_after = st.n_actions;
  out.trace.counted = st.n_actions - out.trace.n_before;
  out.trace.pending = st.pending ? { asking: st.pending.asking, id: st.pending.id, kind: st.pending.kind || null } : null;
  out.trace.clock_min = st.clock_min;
  out.trace.phase = st.phase;
  out.trace.budget = st.budget;
  out.trace.ended = st.ended;
  out.trace.paused = st.paused;
  out.trace.decision_pending = st.decision ? st.decision.phase : null;
  return { state: st, events: out.events, trace: out.trace };
}

/**
 * 這則訊息處理過程中 vital signs 變了（給藥、透析、惡化），而且護理師還沒報過現在的數值：主動報一次。
 * 兩種模式都有：真實的護理師也會回報，不算提示
 */
function autoVitals(ctx, st, out) {
  const now = JSON.stringify(vitalsValues(st));
  if (now === out.vitalsBefore || now === st.vitals_reported || now === "{}") return;
  const lead = out.narratives?.length ? `${out.narratives.join("，")}，` : "";
  out.narratives = [];
  say(st, out, lead + fixedReply(ctx, "vitals_update", { report: vitalsText(st) }));
  noteVitals(st, out);
}

function handleText(ctx, st, out, text) {
  const plain = compact(text).replace(/[?？。.!！]+$/, "");

  // 正在追問時說「不要」「取消」：放棄這個醫囑（劑量偏低、途徑錯誤的反問則改成重新問）
  if (st.pending && st.pending.asking !== "diagnosis" && (ctx.lex.fw.confirm_no.includes(plain) || CANCEL_RE.test(plain))) {
    out.trace.items = [{ kind: "function", id: "confirm_no" }];
    rejectPending(ctx, st, out);
    nextQueued(st, out);
    return;
  }

  const p = st.pending;
  const pctx = p ? { asking: p.asking, id: p.id, ...(p.kind ? { kind: p.kind } : {}), ...(p.unit ? { unit: p.unit } : {}), ...(p.proposed ? { proposed: p.proposed } : {}), ...(p.question ? { question: p.question } : {}) } : null;
  const items = parse(text, ctx.lex, { level: st.level, context: { pending: pctx }, caseData: ctx.caseData });
  handleItems(ctx, st, out, items);
}

/** 「檢驗、檢查」點選：直接當成醫囑項目（字庫沒有的 id 已經濾掉）。決策點提問還沒回答時，當成回答 */
function handleOrderButton(ctx, st, out, items) {
  if (!items.length) { say(st, out, pick(ctx, st, "unknown")); return; }
  if (st.decision) {
    out.trace.items = items;
    answerText(ctx, st, out, items.map((it) => orderName(ctx, it.id)).join("、"), items);
    afterMessage(ctx, st, out);
    return;
  }
  handleItems(ctx, st, out, items);
}

/** 比對器（或點選）得到的項目：逐項處理 → 延誤額度 → 評分 → 決策點提問 → 劇情事件 → 追問 */
function handleItems(ctx, st, out, items) {
  const startSeq = st.pending?.seq ?? null;
  const p = st.pending;
  // 護理師提議的是藥物種類（開場的 opening.offer_class，例如「要不要幫她升級抗生素？」）：回答「好」等於說了這個種類
  if (p?.kind === "offer" && p.offer_class && items.length === 1 && items[0].kind === "function" && items[0].id === "confirm_yes") {
    items = [{ kind: "class", id: p.offer_class, from_offer: true }];
  }
  out.trace.items = items;
  // 護理師的提議（誘答）、「已經會診過，要再聯絡一次嗎？」沒有被接受：講了別的事就失效
  const viewing = items.length === 1 && items[0].id === "reports"; // 按「看報告」不是講別的事：護理師的提議、追問照樣等著，不用再問一次
  if (!viewing && (p?.kind === "offer" || p?.kind === "repeat") && !items.some((it) => it.kind === "order" && it.id === p.id && !it.negated)) st.pending = null;

  const msg = { firstDone: false, deductions: [] };
  for (const it of items) {
    const phaseBefore = st.phase;
    const unsat = unsatisfiedFirst(ctx, st);
    const mark = { n: st.n_actions, ex: out.trace.executed.length, an: out.trace.answered.length, wa: out.trace.waited };
    handleItem(ctx, st, out, it);
    processDue(ctx, st, out);
    if (st.n_actions > mark.n) delayFor(ctx, st, out, msg, mark, unsat, phaseBefore);
    checkTransitions(ctx, st, out);
    if (st.ended) { afterAction(ctx, st); endMessage(ctx, st, out, modeSetting); return; }
  }
  // 搭配、追蹤的期限在整則訊息處理完才檢查：同一則訊息裡寫的事一起算，不看在訊息裡的先後
  afterAction(ctx, st);
  // 一則訊息處理完：延誤額度 → 評分（做錯事的結束、暫停、標示）→ 劇情事件 → 結束條件 → 追問
  applyMessageDelays(ctx, st, out, msg);
  endMessage(ctx, st, out, modeSetting);
  autoVitals(ctx, st, out);
  // 決策點提問優先：這則訊息在這個階段做錯了（而且護理師沒有在追問），先問，劇情事件和結束條件等回答完再檢查
  maybeAsk(ctx, st, out);
  afterMessage(ctx, st, out);
  if (st.ended) return;
  // 追問還沒回答，使用者講了別的：處理完新的事之後再問一次
  if (st.pending && st.pending.seq === startSeq && !st.pending.no_reask && !viewing) {
    const name = orderName(ctx, st.pending.id);
    openPending(st, out, st.pending, pick(ctx, st, "re_ask_prefix", { name }));
  }
  nextQueued(st, out);
}

/** 劇情事件（rules、誘答）→ 階段轉換 → 結束條件。暫停中、決策點提問還沒回答時都不檢查 */
function afterMessage(ctx, st, out) {
  const go = () => !st.ended && !st.paused && !st.decision;
  if (go()) runRules(ctx, st, out);
  if (go()) checkTransitions(ctx, st, out);
  if (go()) checkEndpoints(ctx, st, out);
}

/**
 * 決策點提問還沒回答：這則文字就是回答（不執行醫囑、不算一件事、不跑 rules 和結束條件）。
 * 只有功能詞的輸入（再說一次、查劑量、結束……）照常處理，提問繼續等
 */
function handleDecisionText(ctx, st, out, text) {
  const items = parse(text, ctx.lex, { level: st.level, context: { pending: null }, caseData: ctx.caseData });
  out.trace.items = items;
  if (items.length && items.every((it) => it.kind === "function" && DECISION_PASS.has(it.id))) {
    for (const it of items) {
      if (it.id === "repeat_request") reask(ctx, st, out);
      else handleFunction(ctx, st, out, it);
    }
    return;
  }
  answerText(ctx, st, out, text, items);
  afterMessage(ctx, st, out); // 回答完：等著的劇情事件（例如誘答）現在才出現
}

/**
 * 這個項目算了幾件事、會不會延誤。做到第一優先的那一件不扣；當前階段沒有未完成的第一優先時不扣。
 * 扣點先記在 msg，訊息結束時才套用（同一則訊息做到第一優先就全部不扣）
 */
function delayFor(ctx, st, out, msg, mark, unsat, phaseBefore) {
  const acts = [
    ...out.trace.executed.slice(mark.ex).map((e) => ({ kind: "order", id: e.id })),
    ...out.trace.answered.slice(mark.an).map((a) => ({ kind: a.kind, id: a.id, answered_by: a.answered_by, ...(a.merged ? { merged: a.merged } : {}) })),
    ...Array.from({ length: out.trace.waited - mark.wa }, () => ({ kind: "wait", id: "wait" })),
  ];
  const satisfiedNow = unsat.filter((s) => stepSatisfied(s, st));
  if (satisfiedNow.length) {
    msg.firstDone = true;
    for (const a of acts) out.trace.relevance.push({ ...a, phase: phaseBefore, relevance: "first", cost: 0 });
    return;
  }
  const cur = st.phase;
  st.phase = phaseBefore; // 依做這件事時的階段判斷
  for (const a of acts) {
    const relevance = relevanceOf(ctx, st, a);
    const cost = unsat.length ? costOf(ctx, st, relevance) : 0;
    out.trace.relevance.push({ ...a, phase: phaseBefore, relevance, cost });
    if (cost) msg.deductions.push({ phase: phaseBefore, act: a, relevance, cost });
  }
  st.phase = cur;
}

/** 前一個追問處理完了，問排隊中的下一個 */
function nextQueued(st, out) {
  if (!st.pending && st.pending_queue.length) openPending(st, out, st.pending_queue.shift());
}

function handleItem(ctx, st, out, it) {
  switch (it.kind) {
    case "order":
      if (it.modify && !it.negated && st.done[it.id] && st.pending?.id !== it.id) {
        // 「pRBC 改成 2U」：已經執行過的醫囑沒辦法改，不再開一次
        const last = st.done[it.id].filter((r) => !r.alias_of).at(-1) || st.done[it.id].at(-1);
        const given = last?.dose ? `（${formatDose(last.dose)}${last.route ? ` ${last.route}` : ""}）` : "";
        say(st, out, pick(ctx, st, "modify_done", { name: orderName(ctx, it.id), given }));
        return;
      }
      if (it.negated) {
        if (st.pending?.id === it.id) { rejectPending(ctx, st, out); return; }
        discontinue(ctx, st, out, it.id); // DC、取消：看開過了沒、做完了沒
        return;
      }
      handleOrder(ctx, st, out, it);
      return;
    case "class":
      handleClass(ctx, st, out, it);
      return;
    case "history": {
      advance(ctx, st);
      const a = answerHistory(ctx.caseData, it.id, !!it.detail);
      const key = `history:${it.id}`;
      const covers = ctx.caseData.history?._covers?.[a.answered_by];
      (st.asked[key] ||= []).push({ turn: st.turn, n: st.n_actions, answered_by: a.answered_by, ...(covers ? { covers } : {}) });
      out.trace.answered.push({ kind: "history", id: it.id, detail: !!it.detail, answered_by: a.answered_by });
      say(st, out, a.text, "patient");
      return;
    }
    case "exam": {
      if (it.negated) { // 「不要做肛門指診」：不做、不算一件事
        say(st, out, pick(ctx, st, "negated", { name: ctx.topicLabels.get(`exam:${it.id}`) || it.id }));
        return;
      }
      advance(ctx, st);
      const a = answerExam(ctx, it.id, st);
      const key = `exam:${it.id}`;
      // 病例的 exam._covers：用這個主題（或合併的子主題）的答案回答時，答案已經涵蓋的子主題也算檢查過
      const cov = ctx.caseData.exam?._covers || {};
      const covers = [...new Set([a.answered_by, ...(a.merged || [])].flatMap((t) => cov[t] || []))];
      // 病例有 exam._by_state 時記下檢查當時的狀態值：右邊欄重畫的是當時看到的答案，病情變了要再檢查一次才知道
      const sv = examStateValue(ctx, st);
      (st.asked[key] ||= []).push({ turn: st.turn, n: st.n_actions, answered_by: a.answered_by, ...(a.merged ? { merged: a.merged } : {}), ...(covers.length ? { covers } : {}), ...(sv !== undefined ? { exam_state: sv } : {}) });
      out.trace.answered.push({ kind: "exam", id: it.id, answered_by: a.answered_by, ...(a.merged ? { merged: a.merged } : {}), ...(a.by_state !== undefined ? { by_state: a.by_state } : {}), ...(sv !== undefined ? { exam_state: sv } : {}) });
      onExam(ctx, st, it.id); // 評分：不該做的理學檢查
      say(st, out, a.text, "exam");
      if (it.id === "vitals" && a.answered_by === "state") noteVitals(st, out);
      return;
    }
    case "function":
      handleFunction(ctx, st, out, it);
      return;
    case "ambiguous": {
      // 「取消 K」：候選裡只有一個開過（或正在追問、排隊）就是取消那一個；都沒開過就都先不用
      if (it.negated) {
        const placed = it.candidates.filter((c) => st.done[c] || st.pending?.id === c || st.pending_queue.some((p) => p.id === c));
        if (placed.length === 1) { handleItem(ctx, st, out, { kind: "order", id: placed[0], negated: true }); return; }
        if (!placed.length) { say(st, out, pick(ctx, st, "negated", { name: it.candidates.map((c) => orderName(ctx, c)).join("、") })); return; }
      }
      const names = it.candidates.map((c) => ctx.lex.orderInfo.has(c) ? orderName(ctx, c)
        : ctx.topicLabels.get(`history:${c}`) || ctx.topicLabels.get(`exam:${c}`) || c);
      say(st, out, pick(ctx, st, "ambiguous", { options: names.join(" 還是 ") }));
      return;
    }
    case "condition":
      say(st, out, pick(ctx, st, "condition"));
      return;
    case "clarify_exam":
      say(st, out, it.part ? pick(ctx, st, "clarify_exam_part", { part: it.part }) : pick(ctx, st, "clarify_exam"));
      return;
    case "offtopic":
      say(st, out, pick(ctx, st, "offtopic"));
      return;
    default:
      say(st, out, pick(ctx, st, "unknown"));
  }
}

/** 藥物種類：Clerk 對應到本例的藥；PGY、R 由護理師追問是哪一個（docs/levels.md 第二節） */
function handleClass(ctx, st, out, it) {
  const cls = ctx.lex.classInfo.get(it.id);
  const label = cls?.label || it.id;
  if (it.negated) { say(st, out, pick(ctx, st, "negated", { name: label })); return; }
  if (cls?.too_vague) { say(st, out, pick(ctx, st, "ask_which_class")); return; }
  const target = classTarget(ctx, it.id);
  if (st.level === "clerk") {
    if (!target || mustName(ctx, target)) { say(st, out, pick(ctx, st, "ask_which_drug", { class: label })); return; }
    handleOrder(ctx, st, out, { kind: "order", id: target, ...(it.route ? { route: it.route } : {}), from_class: it.id });
    return;
  }
  // 回答護理師提議的種類（「好」）：PGY、R 由護理師問是哪一個，不算「只寫藥物種類」
  if (it.from_offer) { say(st, out, pick(ctx, st, "ask_which_drug", { class: label })); return; }
  out.trace.class_only.push(it.id);
  onClassOnly(ctx, st, it.id);
  const ta = target ? ctx.caseData.actions?.[target] : null;
  if (ta?.confirm_required) {
    // 例如高血鉀病人說「補鉀」：護理師改說安全反問那句；堅持的話就是開這個藥
    handleOrder(ctx, st, out, { kind: "order", id: target, from_class: it.id });
    return;
  }
  say(st, out, pick(ctx, st, "ask_which_drug", { class: label }));
}

function handleFunction(ctx, st, out, it) {
  switch (it.id) {
    case "wait":
      advance(ctx, st);
      st.waits.push({ turn: st.turn, n: st.n_actions });
      out.trace.waited += 1;
      say(st, out, pick(ctx, st, "wait"));
      return;
    case "reports":
      releaseReports(ctx, st, out);
      return;
    case "dose_query":
      drugCard(ctx, st, out, it.target);
      return;
    case "repeat_request":
      if (st.last_nurse) say(st, out, st.last_nurse);
      else say(st, out, pick(ctx, st, "nothing_to_repeat"));
      return;
    case "end_case":
      if (!st.decision && askBeforeEnd(ctx, st, out)) return; // 教學模式：還有必要步驟沒做，總醫師先問這個階段的提問
      if (askDiagnosisBeforeEnd(ctx, st, out)) return; // 還沒寫診斷：先問診斷，回答完才結束
      endCase(ctx, st, out);
      return;
    case "diagnosis": {
      const endAfter = st.pending?.asking === "diagnosis" && st.pending.kind === "before_end";
      if (st.pending?.asking === "diagnosis") st.pending = null;
      st.diagnosis.push({ turn: st.turn, text: it.text });
      say(st, out, pick(ctx, st, "diagnosis_noted"));
      if (endAfter) endCase(ctx, st, out);
      return;
    }
    case "confirm_yes":
    case "confirm_no":
      say(st, out, pick(ctx, st, "confirm_nothing"));
      return;
    case "vague_lab": // 「抽血」沒講項目：問要抽哪些，不執行
      say(st, out, pick(ctx, st, "ask_which_labs"));
      return;
    case "why": // 護理師不替醫師判斷
      say(st, out, pick(ctx, st, "why"));
      return;
    default: // hint_request、undo 由 session.js 處理（不是重播的輸入），直接呼叫 step 時不做事
      out.trace.deferred = it.id;
      say(st, out, pick(ctx, st, "feature_later"), "system");
  }
}

function endCase(ctx, st, out) {
  st.ended = { reason: "user_end", turn: st.turn, n: st.n_actions };
  say(st, out, pick(ctx, st, "end_case"));
}

/**
 * 說「結束」時病例有診斷題、還沒寫過診斷：護理師先問診斷（追問 kind: before_end），回答完就結束。
 * 其他還在等的追問一併取消（本來說「結束」就不會再回答）。回傳 true 代表這次不結束
 */
function askDiagnosisBeforeEnd(ctx, st, out) {
  if (!ctx.caseData.diagnosis || st.diagnosis.length) return false;
  st.pending_queue = [];
  st.seq += 1;
  openPending(st, out, { asking: "diagnosis", kind: "before_end", id: null, item: {}, flags: {}, seq: st.seq, no_reask: true,
    question: pick(ctx, st, "ask_diagnosis_before_end") });
  return true;
}

function handleButton(ctx, st, out, input) {
  if (input.id === "dose_lookup") { drugCard(ctx, st, out, input.target); return; }
  if (input.id === "end") {
    // 介面的「結束」按鈕：和說「結束」一樣
    handleFunction(ctx, st, out, { kind: "function", id: "end_case" });
    endMessage(ctx, st, out, modeSetting);
    return;
  }
  if (input.id === "reports") {
    if (st.decision) { reask(ctx, st, out); return; } // 先回答總醫師的提問（介面上提問的視窗開著，按不到）
    handleItems(ctx, st, out, [{ kind: "function", id: "reports" }]);
    return;
  }
  if (input.id === "continue") {
    // 教學模式暫停後選「繼續」：額度補滿，病情照目前的樣子往下走
    if (st.paused) { resume(ctx, st); say(st, out, pick(ctx, st, "resumed"), "system"); }
    return;
  }
  out.trace.deferred = input.id; // hint、undo 由 session.js 處理，不會進到這裡
  say(st, out, pick(ctx, st, "feature_later"), "system");
}

/** 劑量查詢：從 formulary.json 產生藥物卡，不執行醫囑、不算一件事 */
function drugCard(ctx, st, out, id) {
  const f = ctx.formulary.get(id);
  out.trace.dose_query = id;
  st.dose_lookups.push({ id, turn: st.turn });
  if (!f) { say(st, out, pick(ctx, st, "dose_query_missing", { name: orderName(ctx, id) })); return; }
  out.events.push({
    type: "drug_card", id, name: f.name, forms: f.forms || [], indications: f.indications || [],
    renal: f.renal ?? null, monitoring: f.monitoring || [], cautions: f.cautions || [],
    weight_kg: ctx.caseData.patient?.weight_kg ?? null,
  });
}

/** 選擇題（例如 EKG 判讀）：只記錄答案和對錯，不算一件事 */
function handleChoice(ctx, st, out, input) {
  const shown = st.open_choices[input.ref];
  const study = ctx.caseData.studies?.[input.ref];
  const r = study?.by_state ? study.by_state[shown] : study;
  const choice = r?.choices?.find((c) => c.id === input.answer);
  if (shown === undefined || !choice) { say(st, out, pick(ctx, st, "unknown"), "system"); return; }
  const correct = !!choice.correct;
  st.choices[input.ref] = { answer: input.answer, correct, turn: st.turn, state: shown };
  delete st.open_choices[input.ref];
  // 正式模式不當場講對錯，留到回饋（debrief 的 choices）
  out.events.push({ type: "choice_result", ref: input.ref, answer: input.answer,
    ...(modeSetting(ctx, st, "immediate_feedback") ? { correct } : {}) });
}
