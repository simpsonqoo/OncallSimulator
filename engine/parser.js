// 比對器主程式：一句輸入 → 認出的項目清單。規格見 tests/parser_cases/README.md。
// 原則：寧可聽不懂，也不要聽錯。問句裡的藥名不會變成醫囑；否定詞的範圍寧寬勿窄。
// 確定性：相同輸入、相同字庫 → 相同結果（不用亂數、不看時間）。
import { normalize, compact, boundaryOk, editDistance } from "./normalize.js";
import { segment } from "./segment.js";
import { parseAttributes, UNIT_WORDS } from "./dose.js";
import { core } from "./lexicon.js";
import { planCultures } from "./culture.js";
import { planSynovial } from "./synovial.js";

const DOSED_PREFIX = /^(med_|fluid_|blood_)/;
const DETAIL_WORDS = ["什麼時候", "甚麼時候", "多久", "哪裡", "哪邊", "哪一側", "何時", "幾點", "位置", "部位", "性質", "多嚴重", "幾分", "症狀", "怎麼開始", "開始"];
const QUESTION_PREFIX = /^(請問)?(有沒有|是否|會不會|有無|是不是)/;
const BODY_PARTS = ["下肢", "上肢", "小腿", "大腿", "四肢", "手臂", "胸部", "背部", "頭頸", "呼吸", "肛門"];
// 只說了部位（「肛門」「檢查一下肛門」）：去掉這些字之後剛好是部位，就反問要看什麼，不當成前一個醫囑的途徑（「acetaminophen 500 mg，從肛門給」仍是途徑）
const BARE_PART_FILLER = /檢查|檢|查|看看|看|摸|評估|一下|病人|他的|她的|那邊|那裡|部位|呢|[\s?.!。！()]/g;
const EXAM_GENERIC = ["pe", "理學檢查", "身體檢查", "physical exam", "physical examination"];
const SCHEDULE_RE = /(\d+|[一二兩三四五六七八九十半])\s*(分鐘|min|小時|hr)\s*(後|以後|之後)/;
// 「再給」「之後再」單獨出現多半是順序（先給鈣再給胰島素）或重複（再給一次），要搭配其他條件詞才算條件句
const WEAK_CONDITION = new Set(["再給", "之後再"]);
// 改醫囑（「pRBC 改成 2U」「改用 Ca glu」）：醫囑項目加 modify，已經執行過的由引擎回「已經給了，沒辦法改」，不會再開一次
const STOP_WORDS = new Set(["dc", "d/c"]); // 醫囑寫法裡同時是「停止、取消」的字（比對用的小寫）
const MODIFY_RE = /改成|改為|改用|改|換成|換用|調成|調為|調整成|調整為/;
// 理學檢查的動詞：否定詞後面又有自己的動詞（「不要做肛門指診、看肛門周圍」「不用做 CT 看肚子就好」），這個檢查不算否定
const EXAM_VERB_RE = /看|聽|摸|敲|檢查|評估|確認|check|examine/;
const NEG_FALSE_FRIENDS = /(特|個|分|區|類|級|性)別|別人/;
const FUZZY_STOP = new Set(["with", "and", "over", "push", "slow", "bolus", "loading", "dose", "stat", "run", "check", "pulse", "call", "max", "the", "for", "total", "direct", "level", "protocol", "repeat", "portable", "follow", "then", "give", "start", "keep", "please", "consult", "drip", "units", "unit", "amps", "pack", "packs", "hours", "hour", "mins", "minutes", "one", "two", "from", "set", "sets", "each", "both", "also", "via", "stain", "gram", "crcl", "tab", "tabs", "tablet", "tablets", "cap"]); // stain：「Gram stain」差一個字就是 statin

function has(text, words) {
  return words.some((w) => {
    const i = text.indexOf(w);
    return i !== -1 && boundaryOk(text, i, i + w.length);
  });
}

function findWord(text, words) {
  for (const w of words) {
    let i = text.indexOf(w);
    while (i !== -1) {
      if (boundaryOk(text, i, i + w.length)) return { word: w, index: i };
      i = text.indexOf(w, i + 1);
    }
  }
  return null;
}

/** 在一段文字裡找所有寫法，長的優先、不重疊 */
function matchSpans(text, lex) {
  const cands = [];
  for (let i = 0; i < text.length; i++) {
    const list = lex.byFirst.get(text[i]);
    if (!list) continue;
    for (const p of list) {
      if (text.startsWith(p, i) && boundaryOk(text, i, i + p.length)) {
        // 數字後面的單位（300 mg、1 g）不是醫囑名稱
        if (UNIT_WORDS.has(p) && /\d\s*$/.test(text.slice(0, i))) continue;
        cands.push({ start: i, end: i + p.length, phrase: p, entries: lex.phrases.get(p) });
      }
    }
  }
  cands.sort((a, b) => (b.end - b.start) - (a.end - a.start) || a.start - b.start);
  const chosen = [];
  for (const c of cands) {
    if (!chosen.some((x) => c.start < x.end && x.start < c.end)) chosen.push(c);
  }
  chosen.sort((a, b) => a.start - b.start);
  return chosen;
}

/**
 * 文字裡（扣掉醫囑名稱）出現的動詞 → 傾向的類別。
 * leadingOnly：只看第一個醫囑名稱前面的動詞（清單後面的項目沿用的那些：「給 A、B」的「給」；「A IV、B」的 IV 是 A 的途徑，不往後帶）
 */
function verbCategories(text, spans, lex, { leadingOnly = false } = {}) {
  let rest = text;
  for (const s of [...spans].sort((a, b) => b.start - a.start)) rest = rest.slice(0, s.start) + " ".repeat(s.end - s.start) + rest.slice(s.end);
  if (leadingOnly && spans.length) rest = rest.slice(0, Math.min(...spans.map((s) => s.start)));
  const cats = new Set();
  for (const v of lex.verbs) {
    if (v.categories.includes("護理醫囑（停藥）")) continue;
    const i = rest.indexOf(v.word);
    if (i !== -1 && boundaryOk(rest, i, i + v.word.length)) v.categories.forEach((c) => cats.add(c));
  }
  if (/檢查|驗/.test(rest)) cats.add("檢驗");
  return cats;
}

function negationBefore(text, lex) {
  text = text.replace(/要不要|需不需要|能不能|可不可以|([用給做加打抽開照量看驗])不\1/g, " "); // 問句，不是否定
  if (NEG_FALSE_FRIENDS.test(text)) text = text.replace(NEG_FALSE_FRIENDS, "");
  return has(text, lex.fw.negation);
}

/** 醫囑名稱後面接否定詞（「Kalimate 先不用」）。後面還接途徑時，否定的是途徑（「insulin 不要 SC」）。last：這一段最後一個寫法 */
function negationAfter(text, lex, last = false) {
  const m = text.match(/^\s*(先|就|也|都)?\s*(.*)$/);
  const t = m[2];
  const w = lex.fw.negation.find((n) => t.startsWith(n) && boundaryOk(t, 0, n.length));
  if (!w) {
    // 中間隔著劑量（「acetaminophen 500 mg 不要塞劑」）：只看被否定的途徑，不否定整個醫囑
    for (const n of lex.fw.negation) {
      const i = t.indexOf(n);
      if (i <= 0 || !boundaryOk(t, i, i + n.length)) continue;
      const route = parseAttributes(t.slice(i + n.length)).routes[0]?.route;
      if (route && !parseAttributes(t.slice(0, i)).routes.some((r) => r.route === route)) return { negated: false, negatedRoute: route };
    }
    // 劑量寫完才說不要（「cefepime 2 g IV 先不要」）：後面還有別的醫囑時，否定詞是後面那個的，不算
    const tail = t.replace(/(了|喔|吧|給|打|用|[.。!！])+$/, "");
    return { negated: last && lex.fw.negation.some((n) => tail.endsWith(n) && boundaryOk(tail, tail.length - n.length, tail.length)) };
  }
  const after = t.slice(w.length);
  const attrs = parseAttributes(after);
  if (attrs.routes.length) return { negated: false, negatedRoute: attrs.routes[0].route };
  return { negated: true };
}

/** 這個理學檢查有沒有被否定。before：前一個寫法到它之間的字；phrase：對到的寫法（「看肛門周圍」自己就有動詞）；first：是這一段的第一個寫法 */
function examNegated(before, phrase, first, segNegated, carried, negated, lex) {
  if (negationBefore(before, lex)) return true;
  // 否定是前面帶過來的（前一段，或同一段的前一個項目），而這個檢查有自己的動詞：另一件事，照做
  if (segNegated && (carried || !first) && EXAM_VERB_RE.test(before + phrase)) return false;
  return !!negated;
}

function resolveOrders(entries, ctx) {
  // 同一個寫法對到好幾個醫囑：依劑量、動詞、整句的類別決定；決定不了就是歧義
  let c = entries;
  if (c.length > 1 && ctx.hasDose) {
    const d = c.filter((e) => /^(藥物|輸液|輸血)$/.test(e.category) || e.id === "proc_defibrillation");
    if (d.length) c = d;
  }
  if (c.length > 1 && ctx.verbCats.size) {
    const v = c.filter((e) => ctx.verbCats.has(e.category));
    if (v.length) c = v;
  }
  if (c.length > 1 && ctx.listCategory) {
    const l = c.filter((e) => e.category === ctx.listCategory);
    if (l.length) c = l;
  }
  return c;
}

function orderItem(id, attrs, opts = {}) {
  const it = { kind: "order", id };
  if (DOSED_PREFIX.test(id) || id === "proc_defibrillation") {
    if (attrs.dose) it.dose = attrs.dose;
  }
  if (DOSED_PREFIX.test(id)) {
    const route = attrs.routes.map((r) => r.route).find((r) => r !== opts.negatedRoute);
    if (route) it.route = route;
    if (attrs.rate) it.rate = attrs.rate;
  }
  if (attrs.freq && (DOSED_PREFIX.test(id) || id.startsWith("nurse_"))) it.freq = attrs.freq;
  if (opts.target) it.target = opts.target;
  if (opts.negated) it.negated = true;
  if (opts.confirm) it.confirm = true;
  return it;
}

// 「等 CBC」：等的對象前後可以有的字（傍晚抽的 CBC、CBC 報告出來、CBC 出來就好）
const WAIT_HEAD = /^(那|就|先|還是|我們|我|再)*(等等|等一下|等候|等待|等|wait(ing)? for|wait)(一下)?/;
const NOT_WAIT_HEAD = /^(那|就|先|我們|我)*(不用|不要|不必|不需要|不|別)(再)?等(等|一下)?/;
const WAIT_FILLER = /port-?\s?a|周邊|傍晚|今天|下午|早上|剛剛|剛才|昨天|抽|送|驗|做|照|檢驗科|病人|那個|這個|他|她|的|報告|結果|數值|數據|data|report|results?|完全|全部|都|出來|回來|出|好了|完|後|了|吧|喔|就好|一下|看看|看|to come|come|be back|back|the|[\s.!。！()]/g;

/**
 * 等檢驗或檢查的報告（「等 CBC」「先等 CBC 報告」）：回 "wait"；「不等 CBC」回 "no_wait"；其他回 null（仍然是條件句）。
 * 只有「等＋檢驗或檢查」才算，後面還有「再…」（「等 K 回來再決定要不要洗腎」）是條件句
 */
function waitForReport(t, spans, nextText, isList) {
  const reports = spans.every((s) => s.entries.some((e) => e.kind === "order" && /^(lab|img)_/.test(e.id)));
  if (!spans.length || !reports) return null;
  const no = t.match(NOT_WAIT_HEAD), m = no || t.match(WAIT_HEAD);
  if (!m && !isList) return null;
  let rest = t;
  for (const s of [...spans].sort((a, b) => b.start - a.start)) rest = rest.slice(0, s.start) + " " + rest.slice(s.end);
  if (!m && /抽|送|驗|做|照/.test(rest)) return null; // 「等 CBC、抽 blood culture」：後面那項是要做的
  rest = rest.slice(m ? m[0].length : 0).replace(WAIT_FILLER, "");
  if (rest) return null;
  if (no) return "no_wait";
  return /^(之後|然後|到時候?)?再/.test(nextText || "") ? null : "wait";
}

/** 打錯字：英文字詞和字庫英文寫法比編輯距離。找到就標 confirm，請使用者確認 */
function fuzzyAscii(text, spans, lex) {
  let rest = text;
  for (const s of spans) rest = rest.slice(0, s.start) + " ".repeat(s.end - s.start) + rest.slice(s.end);
  const words = [...rest.matchAll(/[a-z][a-z\-]*[a-z]/g)].filter((w) => !FUZZY_STOP.has(w[0]) && w[0].length >= 3);
  const found = [];
  for (let n = 3; n >= 1; n--) {
    for (let i = 0; i + n <= words.length; i++) {
      const group = words.slice(i, i + n);
      if (group.some((g) => g.used)) continue;
      const start = group[0].index, end = group[n - 1].index + group[n - 1][0].length;
      const str = rest.slice(start, end).replace(/\s+/g, " ");
      const len = str.replace(/[^a-z]/g, "").length;
      const max = len >= 8 ? 2 : 1;
      const hits = new Map();
      for (const a of lex.asciiPhrases) {
        if (Math.abs(a.phrase.length - str.length) > max) continue;
        const d = editDistance(str, a.phrase, max);
        if (d > 0 && d <= max) for (const e of a.entries) hits.set(e.kind + ":" + e.id, { e, d, phrase: a.phrase });
      }
      if (!hits.size) continue;
      const best = Math.min(...[...hits.values()].map((h) => h.d));
      const top = [...hits.values()].filter((h) => h.d === best);
      const ids = new Set(top.map((h) => h.e.id));
      if (len <= 4 && ids.size !== 1) continue; // 短字只有唯一候選才算
      group.forEach((g) => (g.used = true));
      found.push({ start, end, phrase: str, entries: top.map((h) => h.e), fuzzy: true });
    }
  }
  return found;
}

/**
 * 完全比對到的短英文寫法，後面（或前面）緊接著沒對到的英文字：合起來再比一次打錯字。
 * 例如「calcium glucanate」：calcium 單獨是檢驗 Ca，但合起來接近 calcium gluconate，要改成模糊比對（先確認），不能當成開檢驗。
 */
function absorbIntoFuzzy(text, spans, lex) {
  const covered = (i) => spans.some((s) => i >= s.start && i < s.end);
  const words = [...text.matchAll(/[a-z][a-z\-]*[a-z]/g)]
    .filter((w) => !covered(w.index) && !FUZZY_STOP.has(w[0]) && w[0].length >= 3)
    .map((w) => ({ start: w.index, end: w.index + w[0].length }));
  const out = [];
  for (const s of spans) {
    if (s.fuzzy || !/^[a-z][a-z0-9 \-]*$/.test(s.phrase)) { out.push(s); continue; }
    const gap = (a, b) => /^\s*$/.test(text.slice(a, b));
    const next = words.find((w) => w.start >= s.end && gap(s.end, w.start));
    const prevW = [...words].reverse().find((w) => w.end <= s.start && gap(w.end, s.start));
    let best = null;
    for (const [a, b] of [next && [s.start, next.end], prevW && [prevW.start, s.end]].filter(Boolean)) {
      const str = text.slice(a, b).replace(/\s+/g, " ");
      const len = str.replace(/[^a-z]/g, "").length;
      const max = len >= 8 ? 2 : 1;
      for (const ap of lex.asciiPhrases) {
        if (ap.phrase.length <= s.phrase.length || Math.abs(ap.phrase.length - str.length) > max) continue;
        const d = editDistance(str, ap.phrase, max);
        if (d > 0 && d <= max && (!best || d < best.d)) best = { d, start: a, end: b, phrase: str, entries: ap.entries, ids: new Set(ap.entries.map((e) => e.id)) };
        else if (best && d === best.d && d > 0 && d <= max) for (const e of ap.entries) best.ids.add(e.id);
      }
    }
    if (best && best.ids.size === 1) out.push({ start: best.start, end: best.end, phrase: best.phrase, entries: best.entries, fuzzy: true });
    else out.push(s);
  }
  return out;
}

/** 「為什麼住院」「住院原因」：問理由的詞全部落在病史問法裡，是問病歷上的事實，照病史回答 */
function whyIsHistory(text, lex) {
  const spans = matchSpans(text, lex).filter((s) => s.entries.some((e) => e.kind === "history"));
  return lex.fw.why.every((w) => {
    for (let i = text.indexOf(w); i !== -1; i = text.indexOf(w, i + 1)) {
      if (!spans.some((s) => s.start <= i && i + w.length <= s.end)) return false;
    }
    return true;
  });
}

const WHOLE_HEAD = /^(那|病人|她|他)*(現在|目前|剛剛)?(的)?(看一下|看|量一下|量|測)?(病人|她|他)?(的)?/;
const WHOLE_TAIL = /(是|有)?(多少|如何|怎麼樣|怎樣|幾下|狀況|情況|呢|嗎)$/;

/** 整段都沒對到時，比對病史、理學檢查問法的「核心」，允許差一個字 */
function fuzzyTopic(text, lex) {
  const c = core(text);
  // questions_whole：整段就是這個寫法，前後可以有「現在、看」「多少、如何」（「現在血壓多少」）
  for (const w of [c, c.replace(WHOLE_HEAD, "").replace(WHOLE_TAIL, "")]) if (lex.wholeIndex?.has(w)) return lex.wholeIndex.get(w);
  if (c.length < 3) return null;
  if (lex.coreIndex.has(c)) return lex.coreIndex.get(c);
  if (c.length < 4) return null;
  let best = null;
  for (const [k, e] of lex.coreIndex) {
    if (k.length < 4 || Math.abs(k.length - c.length) > 1) continue;
    if (editDistance(c, k, 1) <= 1) {
      if (best && best.id !== e.id) return null; // 有兩個候選就不猜
      best = e;
    }
  }
  return best;
}

const OBSERVE_HEAD = /^(請|幫我|我要|我想|我|先|再|繼續)*觀察(一下)?/;
const STATUS_TAIL = /的?(狀況|情況|情形|狀態|如何|怎麼樣|怎樣)(如何|怎麼樣|怎樣|好不好|呢)?[?？]?$/;

/**
 * 「觀察 Port-A 狀況」「Port-A 狀況如何」：後面有要看的東西時，等於「看 Port-A」，不是等待。
 * 只在原本沒認出東西（或只認成病史）時改寫，而且改寫後要真的對得到；「先觀察」「觀察病人狀況」仍是等待
 */
function observeAsLook(si, lex) {
  const observe = OBSERVE_HEAD.test(si.text);
  if (si.spans.length && !(observe && si.spans.every((s) => s.entries.every((e) => e.kind === "history")))) return si;
  const target = si.text.replace(OBSERVE_HEAD, "").replace(STATUS_TAIL, "").trim();
  if (!target || (!observe && target === si.text)) return si;
  // 「病人意識怎樣」：剩下的剛好是整句的問法（意識 → GCS、Port-A → 管路），直接用它，不要認成「看病人」
  const whole = lex.wholeIndex?.get(core(target));
  if (whole && whole.kind !== "order") return { ...si, text: target, spans: [{ start: 0, end: target.length, phrase: target, entries: [whole] }] };
  for (const text of ["看" + target, target]) {
    const spans = matchSpans(text, lex);
    if (spans.length) return { ...si, text, spans };
  }
  return si;
}

/**
 * 主程式
 * input：使用者輸入的一句話
 * opts：{ level, context: { nurse_last, pending }, caseData }
 */
export function parse(input, lex, opts = {}) {
  const raw = normalize(input);
  let text = compact(input);
  const pending = opts.context?.pending || null;
  const fw = lex.fw;
  const items = [];
  const push = (it) => {
    const key = JSON.stringify(it, Object.keys(it).sort());
    if (!items.some((x) => JSON.stringify(x, Object.keys(x).sort()) === key)) items.push(it);
  };
  const plain = text.replace(/[?。.!！]+$/, "");

  // ── 一、整句層級的功能
  if (pending?.asking === "diagnosis") return [{ kind: "function", id: "diagnosis", text: raw }];
  if (fw.undo.some((w) => plain === w) || /退回|取消上一|undo|復原/.test(plain)) return [{ kind: "function", id: "undo" }];
  // 「先找原因」「找發燒的原因」是在講要做什麼，不是問為什麼
  const noFind = text.replace(/找(出|到)?(發燒|感染|疼痛)?的?(原因|來源)/g, "");
  if (noFind.trim()) text = noFind;
  if (has(text, fw.why) && noFind.trim() && !whyIsHistory(text, lex)) return [{ kind: "function", id: "why" }];
  const dx = findWord(text, fw.diagnosis_trigger);
  if (dx) {
    const after = raw.slice(raw.toLowerCase().indexOf(dx.word) + dx.word.length).replace(/^\s*(是|為|:|：)\s*/, "").trim();
    if (after) return [{ kind: "function", id: "diagnosis", text: after }];
  }

  // 護理師剛問完問題的簡短回答
  if (pending) {
    // 用問句裡的動詞回答也是「好」：「我幫你聯絡嗎？」→「聯絡」
    const echo = pending.asking === "confirm" && pending.question && /[\u4e00-\u9fff]/.test(plain)
      && compact(pending.question).includes(plain + "嗎");
    const yes = fw.confirm_yes.includes(plain) || echo, no = fw.confirm_no.includes(plain);
    if (pending.asking === "confirm") {
      if (yes) return pending.id ? [{ kind: "order", id: pending.id }] : [{ kind: "function", id: "confirm_yes" }];
      if (no) return [{ kind: "function", id: "confirm_no" }];
    }
    const spans0 = matchSpans(text, lex);
    if (!spans0.length && pending.id) {
      const a = parseAttributes(text);
      if (pending.asking === "dose" && a.dose) {
        return [orderItem(pending.id, { ...a, dose: { value: a.dose.value, unit: a.dose.unit || pending.unit || null } })];
      }
      if (pending.asking === "route") {
        if (a.route) return [orderItem(pending.id, a)];
        if (yes && pending.proposed) return [{ kind: "order", id: pending.id, route: pending.proposed }];
      }
      // 護理師反問途徑（「確定要用塞劑嗎？」）時直接講要改的途徑：「改口服」「IV」
      if (pending.asking === "confirm" && pending.kind === "wrong_route" && a.route && !has(text, fw.negation)) return [orderItem(pending.id, a)];
      if (pending.asking === "rate" && a.rate) return [orderItem(pending.id, a)];
    }
  }

  // CBC 後面緊接的 DC 是分類計數
  text = text.replace(/\bcbc\s*[,，、]?\s*dc\b/g, "cbc/dc");

  // ── 二、切段、逐段比對
  const segs = segment(text, lex);
  // 停藥對象和它的別名（targets.<藥>.aliases，例如 ibuprofen 的「NSAID」「止痛藥」）：比對到別名也是停這個藥
  const holdTerms = Object.entries(opts.caseData?.actions?.nurse_hold_med?.targets || {})
    .flatMap(([name, def]) => [name, ...(def?.aliases || [])].map((term) => ({ term: compact(term), target: name.toLowerCase() })));
  const segInfos = segs.map((s) => observeAsLook({ ...s, spans: matchSpans(s.text, lex) }, lex));

  planCultures(segInfos, (x) => negationBefore(x, lex)); // 血液培養：整句一起看部位（周邊、Port-A）
  planSynovial(segInfos, opts); // 關節液檢驗：「關節液送 Gram stain、培養、結晶」分開寫的項目

  // 全身理學檢查（exam:full）：病例有寫答案才算，沒有寫照舊反問要檢查哪裡
  const hasFullExam = typeof opts.caseData?.exam?.full === "string";
  // 「看腳」：病例有蜂窩組織炎部位的答案就是看那裡，沒有就是四肢檢查
  const topicItem = (it, phrase = "") => {
    if (it.kind === "exam" && it.id === "full" && !hasFullExam) return { kind: "clarify_exam" };
    if (it.kind === "exam" && it.id === "skin.cellulitis" && /^看.*腳$/.test(phrase) && opts.caseData?.exam && !opts.caseData.exam["skin.cellulitis"]) return { ...it, id: "extremities" };
    return it;
  };

  // 整句的類別（列清單時用）：沒有歧義的醫囑裡最多的類別
  const catCount = new Map();
  for (const si of segInfos) for (const sp of si.spans) {
    const os = sp.entries.filter((e) => e.kind === "order");
    if (os.length === 1) catCount.set(os[0].category, (catCount.get(os[0].category) || 0) + 1);
  }
  const listCategory = [...catCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  let prev = null; // 前一段的狀態：動詞、否定、問句開頭、最後一個醫囑
  let lastOrder = null;
  let noWait = false; // 說了「不等 CBC」
  for (const [idx, si] of segInfos.entries()) {
    let t = si.text;
    let spans = si.spans;
    const fromList = si.sep === "list" || si.sep === "colon" || si.sep === "comma";
    let verbCats = verbCategories(t, spans, lex);
    let carry = verbCategories(t, spans, lex, { leadingOnly: true }); // 給清單下一段沿用的動詞
    if (!verbCats.size && prev && fromList) verbCats = carry = prev.verbCats;

    // 條件句、排定之後的醫囑：有醫囑或種類時，整段改成 condition
    const hasOrderish = spans.some((s) => s.entries.some((e) => e.kind === "order" || e.kind === "class"));
    const strongCond = fw.condition.filter((w) => !WEAK_CONDITION.has(w));
    // 「等 CBC」「先等 CBC、lactate 報告」：等報告（wait），不是條件句。「不等 CBC，直接給…」：沒有要做的事，跳過
    const waiting = (has(t, strongCond) || /^(先|再)*wait/.test(t) || (prev?.waiting && si.sep === "list"))
      && waitForReport(t, spans, segInfos[idx + 1]?.text, !!prev?.waiting && si.sep === "list");
    if (waiting) {
      if (waiting === "wait") push({ kind: "function", id: "wait" });
      else noWait = true;
      prev = { verbCats: carry, negated: false, question: null, waiting: waiting === "wait" };
      continue;
    }
    if (hasOrderish && (has(t, strongCond) || SCHEDULE_RE.test(t))) {
      push({ kind: "condition" });
      prev = { verbCats: carry, negated: false, question: null, condition: true };
      continue;
    }
    if (si.vagueFluid) { push({ kind: "function", id: "vague_lab" }); prev = { verbCats: carry, negated: false, question: null }; continue; }
    // 「血壓掉的話抽 blood culture、Port-A 一套」：只寫部位的段落屬於前面的條件句
    if (si.culture?.siteOnly && prev?.condition && si.sep === "list") continue;

    const isQuestion = has(t, fw.question);
    const proposal = /要不要|需不需要|([用給做加打抽開照量驗])不\1/.test(t); // 「要不要洗腎?」：當成醫囑，但要先確認
    if (isQuestion && /多少|幾/.test(t)) verbCats = new Set([...verbCats, "檢驗"]);

    // 查劑量：有藥名、有查詢詞、沒有數字劑量
    const attrsAll = parseAttributes(t.replace(/[^\s]/g, (ch, i) => (spans.some((s) => i >= s.start && i < s.end) ? " " : ch)));
    const meds = spans.filter((s) => s.entries.some((e) => e.kind === "order" && DOSED_PREFIX.test(e.id)));
    if (meds.length && has(t.replace(/檢查/g, ""), fw.dose_query) && !attrsAll.dose) {
      for (const m of meds) {
        const os = m.entries.filter((e) => e.kind === "order" && DOSED_PREFIX.test(e.id));
        push({ kind: "function", id: "dose_query", target: os[0].id });
      }
      prev = { verbCats: carry, negated: false, question: null };
      continue;
    }

    // 血液培養：依整句寫到的部位開（或取消）周邊、Port-A，這一段其他的醫囑照常處理
    if (si.culture) {
      for (const c of si.culture.items) {
        const it = { kind: "order", ...c };
        if (!c.negated && proposal) it.confirm = true;
        if (!c.negated && MODIFY_RE.test(t)) it.modify = true;
        push(it);
        lastOrder = it;
      }
      const negated = negationBefore(t.slice(0, spans.length ? spans[0].start : t.length), lex);
      t = si.culture.masked;
      spans = si.culture.spans;
      if (!spans.length) {
        spans = fuzzyAscii(t, [], lex);
        if (!spans.length) { prev = { verbCats: carry, negated, question: null }; continue; }
      }
    }

    // 「neb」「打 IV」同時是醫囑名稱：同一段有別的藥或劑量時，當成途徑
    const ROUTE_LIKE = new Set(["resp_neb_generic", "proc_peripheral_iv"]);
    const hasOtherMed = spans.some((s) => s.entries.some((e) => e.kind === "class" || (e.kind === "order" && DOSED_PREFIX.test(e.id))));
    if (hasOtherMed || attrsAll.dose) {
      spans = spans.filter((s) => !s.entries.every((e) => e.kind === "order" && ROUTE_LIKE.has(e.id)));
    }

    // 停藥對象（病例的 nurse_hold_med targets）
    const holdAt = new Map(); // 停藥對象 → 在這段出現的位置（最前面的寫法）
    for (const { term, target } of holdTerms) {
      const i = t.indexOf(term);
      if (i !== -1 && boundaryOk(t, i, i + term.length) && !(holdAt.get(target) <= i)) holdAt.set(target, i);
    }
    let holdHits = [...holdAt.keys()].sort((a, b) => holdAt.get(a) - holdAt.get(b));
    // 停藥對象也可以是醫囑（「Rocephin 2 g IV」「繼續 Rocephin」「clarithromycin 250 mg PO」）：沒有停、否定的字就不是要停藥，照醫囑處理
    if (holdHits.length && spans.length && !has(t, lex.fw.question) && !has(t, lex.fw.negation) && !(prev?.negated && si.sep === "list")
      && !spans.some((s) => s.entries.some((e) => e.id === "nurse_hold_med"))) holdHits = [];

    // 「hold」「D/C」「暫停」同時是 nurse_hold_med 和否定詞；單獨的「DC」同時是 CBC/DC 和電擊：
    // 同一段還有別的醫囑或停藥對象時（「DC insulin」「insulin DC」），當成否定詞
    // 同一段另一個醫囑正是「DC」本身的意思（「DC 200J defib」）時，DC 是那個醫囑，不是否定詞
    const ownIds = (s) => s.entries.map((e) => e.id);
    const isStopWord = (s) => s.entries.some((e) => e.id === "nurse_hold_med")
      || (STOP_WORDS.has(t.slice(s.start, s.end)) && !spans.some((o) => o !== s && ownIds(o).some((id) => ownIds(s).includes(id))));
    const otherOrders = spans.filter((s) => !isStopWord(s) && s.entries.some((e) => e.kind === "order" || e.kind === "class"));
    let holdWordUsed = false;
    if (otherOrders.length || holdHits.length) {
      const before = spans.length;
      spans = spans.filter((s) => !isStopWord(s));
      holdWordUsed = spans.length < before;
    }

    // 問句裡的藥名不是醫囑：改找病史問法
    const topicSpans = spans.filter((s) => s.entries.some((e) => e.kind === "history" || e.kind === "exam"));
    const drugSpans = spans.filter((s) => s.entries.every((e) => e.kind === "class" || (e.kind === "order" && DOSED_PREFIX.test(e.id))));
    if (isQuestion && !proposal && (drugSpans.length || holdHits.length) && !attrsAll.dose) {
      const c = lex.coreIndex.get(core(t));
      if (c) { push({ kind: c.kind, id: c.id }); prev = { verbCats: carry, negated: false, question: t.match(QUESTION_PREFIX)?.[0] || null }; continue; }
      if (!topicSpans.length) {
        push({ kind: "history", id: "meds" });
        prev = { verbCats: carry, negated: false, question: null };
        continue;
      }
      spans = spans.filter((s) => !drugSpans.includes(s));
    }

    // 沒有任何寫法：依序試「前一段的問句開頭」「去掉細節詞」「問句核心／差一個字」「打錯字」
    let detail = has(t, DETAIL_WORDS);
    let fuzzySpans = [];
    if (!spans.length && !holdHits.length) {
      if (prev?.question && fromList) {
        const sp = matchSpans(prev.question + t, lex);
        if (sp.length) spans = sp;
      }
      if (!spans.length && detail) {
        let stripped = t;
        for (const w of DETAIL_WORDS) stripped = stripped.split(w).join("");
        const sp = matchSpans(stripped, lex).filter((s) => s.entries.some((e) => e.kind === "history"));
        if (sp.length) spans = sp;
      }
      if (!spans.length) {
        const ft = fuzzyTopic(t, lex);
        if (ft) { push(topicItem({ kind: ft.kind, id: ft.id })); prev = { verbCats: carry, negated: false, question: null }; continue; }
      }
      if (!spans.length) {
        fuzzySpans = fuzzyAscii(t, [], lex);
        spans = fuzzySpans;
      }
    } else if (spans.length) {
      spans = absorbIntoFuzzy(t, spans, lex);
      const extra = fuzzyAscii(t, spans, lex);
      if (extra.length) { fuzzySpans = extra; spans = [...spans, ...extra].sort((a, b) => a.start - b.start); }
    }

    // 種類和同一類的藥寫在一起（「抗生素改成 Tazocin」「給止痛藥 acetaminophen」）：只算那個藥
    const named = new Set(spans.flatMap((s) => s.entries.filter((e) => e.kind === "order").map((e) => e.id)));
    if (named.size) spans = spans.filter((s) => !s.entries.every((e) => e.kind === "class" && (lex.classInfo.get(e.id)?.members || []).some((m) => named.has(m))));

    // 否定
    const firstSpanStart = spans.length ? spans[0].start : t.length;
    let negCarried = false; // 否定是從清單的前一段沿用來的（「不要做肛門指診、肛溫」）
    let segNegated = holdWordUsed || negationBefore(t.slice(0, Math.min(firstSpanStart, holdHits.length ? holdAt.get(holdHits[0]) : t.length)), lex);
    if (!segNegated && prev?.negated && si.sep === "list" && !verbCategories(t, spans, lex).size) segNegated = negCarried = true;

    // 停藥對象
    for (const h of holdHits) {
      if (segNegated || has(t, lex.fw.negation)) push({ kind: "order", id: "nurse_hold_med", target: h });
    }
    if (holdHits.length) { prev = { verbCats: carry, negated: true, question: null }; continue; }

    // 症狀＋細節：ros.X 加 detail，不另外算 hpi.*
    const hasSymptom = spans.some((s) => s.entries.some((e) => e.kind === "history" && e.id.startsWith("ros.")));
    if (hasSymptom && spans.some((s) => s.entries.some((e) => e.kind === "history" && e.id.startsWith("hpi.")))) detail = true;

    let segOrders = 0;
    for (let k = 0; k < spans.length; k++) {
      const s = spans[k];
      const winStart = k === 0 ? 0 : spans[k - 1].end;
      const winEnd = k + 1 < spans.length ? spans[k + 1].start : t.length;
      const before = t.slice(winStart, s.start), after = t.slice(s.end, winEnd);
      const attrs = parseAttributes(before + " " + after);
      const neg = segNegated || (k > 0 && negationBefore(before, lex)) ? { negated: true } : negationAfter(after, lex, k + 1 === spans.length);

      const topics = s.entries.filter((e) => e.kind === "history" || e.kind === "exam");
      let orders = s.entries.filter((e) => e.kind === "order");
      const classes = s.entries.filter((e) => e.kind === "class");

      // 問法和醫囑同義詞完全相同（「尿量」）：有「記」這類護理動詞就是醫囑，問句就是病史，否則歧義
      if (topics.length && orders.length) {
        if (isQuestion) orders = [];
        else if ([...verbCats].some((c) => orders.some((o) => o.category === c))) topics.length = 0;
        else {
          push({ kind: "ambiguous", candidates: [...topics.map((e) => e.id), ...orders.map((e) => e.id)].sort() });
          continue;
        }
      }
      for (const e of topics) {
        if (e.kind === "history" && e.id.startsWith("hpi.") && hasSymptom) continue;
        const it = { kind: e.kind, id: e.id };
        if (detail && e.kind === "history" && e.id.startsWith("ros.")) it.detail = true;
        // 「不要做肛門指診」「DRE 先不用」：不做。病史不套用（「有沒有」「沒有」容易誤判）
        if (e.kind === "exam" && examNegated(before, s.phrase, k === 0, segNegated, negCarried, neg.negated, lex)) it.negated = true;
        push(topicItem(it, s.phrase));
      }
      if (orders.length) {
        const r = resolveOrders(orders, { hasDose: !!attrs.dose, verbCats, listCategory });
        if (r.length > 1) {
          // 否定的歧義（「取消 K」）：引擎看已經開過哪一個來決定
          push({ kind: "ambiguous", candidates: [...new Set(r.map((e) => e.id))].sort(), ...(neg.negated ? { negated: true } : {}) });
          continue;
        }
        // 檢驗項目後面接了帶單位的劑量或給藥途徑（「calcium 1 g IV」），或前面是給藥的動詞、沒有檢驗的動詞（「給 calcium」）：
        // 不能開檢驗。同一個寫法也是藥物種類時，列出檢驗和種類裡的藥讓護理師反問；否則聽不懂
        const medVerb = verbCats.has("藥物") && !verbCats.has("檢驗");
        if (r[0].id.startsWith("lab_") && !neg.negated && ((attrs.dose && attrs.dose.unit) || attrs.route || medVerb)) {
          const members = classes.flatMap((c) => lex.classInfo.get(c.id)?.members || []);
          push(members.length ? { kind: "ambiguous", candidates: [...new Set([r[0].id, ...members])].sort() } : { kind: "unknown" });
          continue;
        }
        const it = orderItem(r[0].id, attrs, { negated: neg.negated, negatedRoute: neg.negatedRoute, confirm: !!s.fuzzy || proposal });
        if (!neg.negated && MODIFY_RE.test(t)) it.modify = true;
        push(it);
        lastOrder = it;
        segOrders++;
      } else if (classes.length) {
        const it = { kind: "class", id: classes[0].id };
        if (attrs.route) it.route = attrs.route;
        if (neg.negated) it.negated = true;
        if (s.fuzzy) it.confirm = true;
        push(it);
        segOrders++;
      }
    }

    // 只有劑量、途徑的段落（「打 IV 10 U」）補給前一段的醫囑
    const barePart = spans.length ? null : BODY_PARTS.find((p) => t.replace(BARE_PART_FILLER, "") === p);
    const attrsOnly = spans.length || barePart ? null : parseAttributes(t);
    if (attrsOnly && lastOrder && DOSED_PREFIX.test(lastOrder.id) && (attrsOnly.dose || attrsOnly.route || attrsOnly.rate)) {
      if (attrsOnly.dose && !lastOrder.dose) lastOrder.dose = attrsOnly.dose;
      if (attrsOnly.route && !lastOrder.negated) lastOrder.route = attrsOnly.route;
      if (attrsOnly.rate && !lastOrder.rate) lastOrder.rate = attrsOnly.rate;
    } else if (!spans.length) {
      // 只說了部位或「PE」：反問要檢查什麼
      const part = barePart || BODY_PARTS.find((p) => t.includes(p));
      // 「血壓、心跳、呼吸」：在問 vital signs，不用反問呼吸要看什麼
      const inVitals = barePart === "呼吸" && si.sep === "list" && items.at(-1)?.id === "nurse_vital_signs";
      if (inVitals) ;
      else if (part) push({ kind: "clarify_exam", part });
      else if (has(t, EXAM_GENERIC)) push(topicItem({ kind: "exam", id: "full" }));
    }

    prev = { verbCats: carry, negated: segNegated, question: t.match(QUESTION_PREFIX)?.[0] || null };
  }

  // ── 三、什麼都沒認出：功能詞、離題、聽不懂
  if (!items.length) {
    if (noWait) return [{ kind: "condition" }]; // 只說「不等 CBC」：請使用者講要做什麼
    if (fw.vague_lab && has(plain, fw.vague_lab)) return [{ kind: "function", id: "vague_lab" }]; // 「抽血」：護理師問要抽哪些
    if (has(plain, fw.hint_request)) return [{ kind: "function", id: "hint_request" }];
    if (has(plain, fw.repeat_request)) return [{ kind: "function", id: "repeat_request" }];
    if (has(plain, fw.end_case)) return [{ kind: "function", id: "end_case" }];
    if (has(plain, fw.wait)) return [{ kind: "function", id: "wait" }];
    for (const o of lex.offtopic) if (has(plain, o.patterns)) return [{ kind: "offtopic", id: o.id }];
    return [{ kind: "unknown" }];
  }
  return items;
}
