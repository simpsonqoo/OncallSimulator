// 把字庫 JSON 整理成比對用的索引。只做一次，之後每句話都用同一份索引。
import { compact } from "./normalize.js";

const SEPARATOR_CHARS = /[,，、;；。\n+\/:]/;

/** 問句的核心：去掉開頭的「有沒有、是否」和結尾的「嗎、呢、?」，讓「有吃止痛藥嗎」和「有沒有吃止痛藥」一樣 */
export function core(s) {
  let t = s.replace(/[?!.。！？]+$/g, "");
  t = t.replace(/^(請問|問一下|問|看一下)?(病人|他|她|阿伯|阿嬤|阿公|奶奶|爺爺|伯伯)?(最近)?(有沒有|是否|有無|會不會|是不是|有)?(在)?/, "");
  t = t.replace(/(了)?(嗎|呢)$/, "");
  t = t.replace(/[早午晚](餐|飯)/g, "飯"); // 「幾點吃晚餐」＝「幾點吃飯」
  return t.trim();
}

function add(map, phrase, entry) {
  const key = compact(phrase);
  if (!key) return;
  if (!map.has(key)) map.set(key, []);
  const list = map.get(key);
  if (!list.some((e) => e.kind === entry.kind && e.id === entry.id)) list.push(entry);
}

/**
 * raw：{ orders, drugClasses, history, exam, functionWords, verbHints, offtopic }，都是 lexicon/ 裡 JSON 的內容
 */
export function buildLexicon(raw) {
  const phrases = new Map(); // 緊縮寫法 → [entry]
  const orderInfo = new Map(); // 醫囑 id → { category, name }
  const topicHasPhrases = new Map(); // "history:id" → bool

  for (const o of raw.orders.orders) {
    orderInfo.set(o.id, { category: o.category, name: o.name, spoken: o.spoken || null });
    const entry = { kind: "order", id: o.id, category: o.category };
    for (const s of [o.name, ...o.synonyms]) add(phrases, s, entry);
  }
  const classInfo = new Map();
  for (const c of raw.drugClasses.classes) {
    classInfo.set(c.id, c);
    for (const t of c.terms) add(phrases, t, { kind: "class", id: c.id });
  }
  const coreIndex = new Map(); // 問句核心 → entry（只有病史、理學檢查）
  const wholeIndex = new Map(); // questions_whole 的問句核心 → entry（整句就是這個寫法才算）
  for (const [kind, data] of [["history", raw.history], ["exam", raw.exam]]) {
    for (const g of data.groups) {
      for (const t of g.topics) {
        const qs = [...(t.questions || []), ...(t.questions_colloquial || [])];
        topicHasPhrases.set(`${kind}:${t.id}`, qs.length > 0);
        const entry = { kind, id: t.id };
        for (const q of qs) {
          add(phrases, q, entry);
          const c = core(compact(q));
          if (c.length >= 2 && !coreIndex.has(c)) coreIndex.set(c, entry);
        }
        // questions_whole：只有整句就是這個寫法時才算，不放進一般比對
        for (const q of t.questions_whole || []) {
          const c = core(compact(q));
          // as_order：問數值等於開這個醫囑（「血壓多少」＝量 vital signs）
          if (c && !wholeIndex.has(c)) wholeIndex.set(c, t.as_order ? { kind: "order", id: t.as_order } : entry);
        }
      }
    }
  }

  // 依第一個字分組，長的寫法排前面
  const byFirst = new Map();
  for (const p of phrases.keys()) {
    const k = p[0];
    if (!byFirst.has(k)) byFirst.set(k, []);
    byFirst.get(k).push(p);
  }
  for (const list of byFirst.values()) list.sort((a, b) => b.length - a.length);

  // 含有切段符號的寫法要保護（BUN/Cr、50% G/W、CBC/DC、跟誰住…）
  const protectedPhrases = [...phrases.keys()].filter(
    (p) => SEPARATOR_CHARS.test(p) || /和|跟|及|還有|然後|順便|加上/.test(p)
  );

  // 打錯字用：英文寫法（醫囑和種類）
  const asciiPhrases = [];
  for (const [p, entries] of phrases) {
    if (/^[a-z][a-z0-9 \-]*[a-z0-9]$/.test(p) && p.replace(/[^a-z]/g, "").length >= 3) {
      const es = entries.filter((e) => e.kind === "order" || e.kind === "class");
      if (es.length) asciiPhrases.push({ phrase: p, entries: es });
    }
  }

  const fw = {};
  for (const [k, v] of Object.entries(raw.functionWords)) {
    if (v && Array.isArray(v.words)) fw[k] = v.words.map(compact).filter(Boolean);
  }

  const verbs = [];
  for (const v of raw.verbHints.verb_hints) {
    for (const kw of v.keywords) verbs.push({ word: compact(kw), categories: v.categories });
  }
  verbs.sort((a, b) => b.word.length - a.word.length);

  const offtopic = (raw.offtopic?.categories || []).map((c) => ({ id: c.id, patterns: c.patterns.map(compact) }));

  return { phrases, byFirst, coreIndex, wholeIndex, protectedPhrases, asciiPhrases, orderInfo, classInfo, topicHasPhrases, fw, verbs, offtopic };
}
