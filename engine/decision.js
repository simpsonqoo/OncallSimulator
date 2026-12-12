// 決策點提問（只有教學模式）。規格見 docs/pacing.md 第五節。
// - 做錯才問：這次進入階段之後累計扣到門檻（config/pacing.json 的 decision_question.min_delay_points：urgent 2 點、immediate 1 點），或有 minor 以上的錯誤（被標錯、暫停）時，
//   在這則訊息的醫囑處理完之後、劇情事件之前問。一路做對就不會出現；同一個階段只問一次
//   護理師正在追問（含排隊中的）、暫停中先不問，追問回答完、選了繼續之後再問；已經離開這個階段就不問了
// - 說「結束」時，當前階段的提問還沒問過、而且還有必要步驟（required）沒做：先不結束，改問這題（askBeforeEnd）
// - 提問還沒回答時，下一則文字就是回答：用同一套比對器判斷，不執行醫囑、不算一件事、不扣額度、不計分
//   （只有功能詞的輸入照常處理：再說一次、查劑量、結束……）
// - 比對不到改成選擇題（choices 的 correct 標出答案）；回答後顯示 feedback_correct／feedback_wrong（multi 是 feedback）
// 回答是重播的輸入，提問和回答都記在 state（decision、decisions），退回會一起拿掉。
import { phaseDef, modeSetting } from "./phases.js";
import { classTarget } from "./levels.js";
import { refLabel } from "./orders.js";
import { pick, say } from "./reply.js";
import { stepFor, stepSatisfied } from "./steps.js";
import { choiceOptions } from "./rng.js";

/** 提問還沒回答時，這些功能詞照常處理，提問繼續等（提示、退回在 session 那一層處理） */
export const DECISION_PASS = new Set(["repeat_request", "dose_query", "end_case", "diagnosis", "why", "hint_request", "undo"]);

const questionOf = (ctx, phase) => phaseDef(ctx, phase).decision_question;
const speakerOf = (q) => q.speaker || "總醫師";

/** 選項順序依種子打亂（choiceOptions），不帶 correct */
function questionEvent(q, d, seed) {
  return {
    type: "decision", phase: d.phase, qtype: q.type, speaker: speakerOf(q), prompt: q.prompt, input: d.input, trigger: d.why,
    ...(d.input === "choice" ? { choices: choiceOptions(q.choices, seed, `decision:${d.phase}`) } : {}),
  };
}

/** 算「做錯」的錯誤嚴重度（note 只在回饋提，不算） */
const MISTAKE = new Set(["minor", "major", "critical"]);

/** 這個階段（從 sinceTurn 那則訊息起）有沒有做錯：累計扣到門檻，或有 minor 以上的錯誤。urgent 的階段只問一件相關的事（1 點）不算 */
export function mistakeIn(ctx, st, phase, sinceTurn = 0) {
  const points = st.delays.filter((d) => d.phase === phase && d.turn >= sinceTurn)
    .reduce((sum, d) => sum + (d.cost === "exhaust" ? Infinity : d.cost), 0);
  return points >= ctx.config.pacing.decision_question.min_delay_points[phaseDef(ctx, phase).urgency]
    || st.findings.some((f) => f.phase === phase && f.turn >= sinceTurn && MISTAKE.has(f.severity));
}

const asked = (st, phase) => st.decision?.phase === phase || st.decisions.some((d) => d.phase === phase);
const canAsk = (ctx, st) => modeSetting(ctx, st, "decision_questions") && st.phase && !st.ended && !st.paused
  && !st.pending && !st.pending_queue.length && !st.decision; // 護理師的追問（含排隊中的）優先

function ask(ctx, st, out, q, why) {
  st.decision = { phase: st.phase, qtype: q.type, input: "text", turn: st.turn, texts: [], why };
  out.events.push(questionEvent(q, st.decision, st.seed));
  if (out.trace) out.trace.decision_asked = st.phase;
}

/** 每筆輸入處理完（和開場）時呼叫：這次進入階段之後做錯了，就問 */
export function maybeAsk(ctx, st, out) {
  if (!canAsk(ctx, st)) return;
  const q = questionOf(ctx, st.phase);
  if (!q || asked(st, st.phase)) return;
  const entry = st.phase_log.filter((p) => p.phase === st.phase).at(-1);
  if (!entry || !mistakeIn(ctx, st, st.phase, entry.turn)) return;
  ask(ctx, st, out, q, "mistake");
}

/** 說「結束」時：還有必要步驟沒做、這個階段的提問還沒問過，先問（回傳 true 代表這次不結束） */
export function askBeforeEnd(ctx, st, out) {
  if (!canAsk(ctx, st)) return false;
  const q = questionOf(ctx, st.phase);
  if (!q || asked(st, st.phase)) return false;
  const missing = (ctx.caseData.evaluation?.steps || []).map((s) => stepFor(ctx, s.id, st.level))
    .filter((s) => s.class === "required" && !stepSatisfied(s, st));
  if (!missing.length) return false;
  say(st, out, pick(ctx, st, "decision_before_end"), "system");
  ask(ctx, st, out, q, "before_end");
  return true;
}

/** 「再說一次」：重講題目 */
export function reask(ctx, st, out) {
  out.events.push(questionEvent(questionOf(ctx, st.decision.phase), st.decision, st.seed));
}

const toRef = (ctx, c) => (ctx.lex.orderInfo.has(c) ? c : ctx.topicLabels.has(`history:${c}`) ? `history:${c}` : `exam:${c}`);

/**
 * 比對器的項目 → 回答提到的 id（醫囑 id、history:主題、exam:主題、wait）。
 * 否定、條件句、聽不懂的部分忽略。歧義的候選全部在答案裡、或全部不在，才判斷得出來；一半一半算聽不懂（unresolved）
 */
export function recognize(ctx, items, targets) {
  const ids = [];
  let unresolved = false;
  const add = (x) => { if (!ids.includes(x)) ids.push(x); };
  for (const it of items) {
    if (it.negated) continue;
    if (it.kind === "order") add(it.id);
    else if (it.kind === "class") {
      const t = classTarget(ctx, it.id);
      if (!t || ctx.lex.classInfo.get(it.id)?.too_vague) unresolved = true;
      else add(t);
    } else if (it.kind === "history" || it.kind === "exam") add(`${it.kind}:${it.id}`);
    else if (it.kind === "function" && it.id === "wait") add("wait");
    else if (it.kind === "ambiguous") {
      const refs = it.candidates.map((c) => toRef(ctx, c));
      const inT = refs.filter((r) => targets.includes(r)).length;
      if (inT === 0 || inT === refs.length) refs.forEach(add);
      else unresolved = true;
    }
  }
  return { ids, unresolved };
}

/** 自由輸入的回答（items：比對器的結果） */
export function answerText(ctx, st, out, text, items) {
  const d = st.decision;
  const q = questionOf(ctx, d.phase);
  // acceptable（合理但不完整）也算認得出的答案：歧義判斷、要不要改成選擇題都一樣看待
  const targets = q.type === "first" ? [...(q.accept || []), ...(q.acceptable || [])] : q.expected || [];
  const { ids, unresolved } = recognize(ctx, items, targets);
  d.texts.push(text);
  const correct = ids.some((x) => targets.includes(x));
  // 比對不到（或歧義又沒有答對）：改成選擇題；沒有選擇題就直接講解
  if ((!ids.length || (unresolved && !correct)) && q.choices?.length) {
    say(st, out, pick(ctx, st, d.input === "choice" ? "decision_choice_retry" : "decision_choice_intro"), "system");
    d.input = "choice";
    out.events.push(questionEvent(q, d, st.seed));
    return;
  }
  finish(ctx, st, out, q, { via: "text", answer: text, recognized: ids });
  if (ids.some((x) => !x.includes(":") && x !== "wait")) say(st, out, pick(ctx, st, "decision_no_execute"), "system");
}

/** 選擇題的回答：{t: "choice", ref: "decision:<階段>", answer} */
export function answerChoice(ctx, st, out, input) {
  const d = st.decision;
  const phase = String(input.ref).slice("decision:".length);
  const q = d && d.phase === phase && d.input === "choice" ? questionOf(ctx, phase) : null;
  const c = q?.choices?.find((x) => x.id === input.answer);
  if (!c) { say(st, out, pick(ctx, st, "unknown"), "system"); return; }
  finish(ctx, st, out, q, { via: "choice", answer: input.answer, recognized: [], choiceCorrect: !!c.correct });
}

/** first 類的講解：correct、acceptable、wrong 各一段（acceptable 沒寫講解時用 feedback_correct） */
export function firstFeedback(q, grade) {
  if (grade === "correct") return q.feedback_correct;
  if (grade === "acceptable") return q.feedback_acceptable ?? q.feedback_correct;
  return q.feedback_wrong;
}

function finish(ctx, st, out, q, { via, answer, recognized, choiceCorrect }) {
  const d = st.decision;
  const rec = { phase: d.phase, qtype: q.type, why: d.why ?? null, via, answer, texts: d.texts, recognized, turn: st.turn };
  let feedback;
  if (q.type === "multi") {
    rec.hits = (q.expected || []).filter((x) => recognized.includes(x));
    rec.missed = (q.expected || []).filter((x) => !recognized.includes(x));
    rec.correct = via === "choice" ? choiceCorrect : rec.missed.length === 0;
    feedback = q.feedback ?? (rec.correct ? q.feedback_correct : q.feedback_wrong);
  } else {
    // first：對到 accept 是 correct；只對到 acceptable（合理但不完整，例如先量 vital signs）是 acceptable，不算錯；都沒有是 wrong
    rec.grade = via === "choice" ? (choiceCorrect ? "correct" : "wrong")
      : recognized.some((x) => (q.accept || []).includes(x)) ? "correct"
      : recognized.some((x) => (q.acceptable || []).includes(x)) ? "acceptable" : "wrong";
    rec.correct = rec.grade !== "wrong";
    feedback = firstFeedback(q, rec.grade);
  }
  st.decisions.push(rec);
  st.decision = null;
  const lab = (xs) => xs.map((id) => ({ id, label: refLabel(ctx, id) }));
  out.events.push({
    type: "decision_result", phase: rec.phase, qtype: rec.qtype, speaker: speakerOf(q), via, answer,
    recognized: lab(recognized), correct: rec.correct, ...(rec.grade ? { grade: rec.grade } : {}),
    ...(q.type === "multi" ? { hits: lab(rec.hits), missed: lab(rec.missed) } : {}),
    feedback: feedback || "",
  });
  if (out.trace) out.trace.decision = rec;
}
