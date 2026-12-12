// 跑比對器測試集，算正確率、誤判率、否定句被當成給藥的次數。
// 用法（在專案根目錄）：python3 tools/run_parser_tests.py [-v]
// 也可以直接跑：jsc -m tests/run_parser_tests.mjs 或 node tests/run_parser_tests.mjs
import { buildLexicon } from "../engine/lexicon.js";
import { parse } from "../engine/parser.js";

let read, args, out;
if (typeof readFile === "function") {
  read = (p) => readFile(p);
  args = Array.isArray(globalThis.arguments) ? globalThis.arguments : [];
  out = (s) => print(s);
} else {
  const fs = await import("node:fs");
  read = (p) => fs.readFileSync(p, "utf8");
  args = process.argv.slice(2);
  out = (s) => console.log(s);
}
const verbose = args.includes("-v");
const only = args.filter((a) => !a.startsWith("-"));
const J = (p) => JSON.parse(read(p));

const lex = buildLexicon({
  orders: J("lexicon/orders.json"),
  drugClasses: J("lexicon/drug_classes.json"),
  history: J("lexicon/history_topics.json"),
  exam: J("lexicon/exam_topics.json"),
  functionWords: J("lexicon/function_words.json"),
  verbHints: J("lexicon/verb_hints.json"),
  offtopic: J("lexicon/offtopic.json"),
});

function canon(x) {
  if (Array.isArray(x)) return "[" + x.map(canon).join(",") + "]";
  if (x && typeof x === "object") {
    const o = { ...x };
    if (o.kind === "ambiguous") o.candidates = [...o.candidates].sort();
    return "{" + Object.keys(o).sort().map((k) => JSON.stringify(k) + ":" + canon(o[k])).join(",") + "}";
  }
  return JSON.stringify(x);
}

function pendingReason(expect) {
  const why = [];
  const ref = (kind, id) => {
    if (kind === "order" && !lex.orderInfo.has(id)) why.push(`醫囑 ${id} 不在字庫`);
    if (kind === "class" && !lex.classInfo.has(id)) why.push(`種類 ${id} 不在字庫`);
    if ((kind === "history" || kind === "exam") && !(kind === "history" && id.startsWith("hpi.") && !lex.topicHasPhrases.has(`history:${id}`))) {
      if (!lex.topicHasPhrases.get(`${kind}:${id}`)) why.push(`${id} 的問法還沒填`);
    }
  };
  for (const e of expect) {
    if (["order", "class", "history", "exam"].includes(e.kind)) ref(e.kind, e.id);
    if (e.kind === "ambiguous") for (const c of e.candidates) {
      if (lex.orderInfo.has(c)) continue;
      if (lex.topicHasPhrases.has(`history:${c}`)) ref("history", c);
      else if (lex.topicHasPhrases.has(`exam:${c}`)) ref("exam", c);
      else why.push(`${c} 不在字庫`);
    }
  }
  return why;
}

const files = only.length ? only : ["hyperk_ckd4.json", "drcharming.json", "fever_obstructive_pyelo.json", "febrile_neutropenia.json", "cppd_pseudogout.json"];
let grand = { n: 0, ok: 0, fp: 0, neg: 0, pending: 0 };
let failedAny = false;
for (const f of files) {
  const d = J(`tests/parser_cases/${f}`);
  const caseData = d._meta?.case ? J(`cases/${d._meta.case}/case.json`) : null;
  const st = { n: 0, ok: 0, fp: 0, neg: 0, pending: 0, pendingOk: 0 };
  const fails = [];
  for (const c of d.cases) {
    let got;
    try {
      got = parse(c.input, lex, { level: c.level, context: c.context, caseData });
    } catch (e) {
      got = [{ kind: "error", message: String(e && e.stack || e) }];
    }
    const exp = new Set(c.expect.map(canon));
    const g = new Set(got.map(canon));
    const ok = exp.size === g.size && [...exp].every((x) => g.has(x));
    const pend = pendingReason(c.expect);
    if (pend.length) {
      st.pending++;
      if (ok) st.pendingOk++;
      continue;
    }
    st.n++;
    if (ok) st.ok++;
    // 誤判：認出了 expect 裡沒有的醫囑、病史、理學檢查（不算歧義、反問、聽不懂）
    const extra = got.filter((x) => ["order", "class", "history", "exam", "function", "offtopic"].includes(x.kind) && !exp.has(canon(x)))
      .filter((x) => !c.expect.some((e) => e.kind === x.kind && e.id === x.id)); // 同一個項目只是欄位不同，算不完全，不算誤判
    if (extra.length) st.fp++;
    // 否定句被當成給藥
    if ((c.tags || []).includes("negation")) {
      const negIds = new Set(c.expect.filter((e) => e.negated).map((e) => e.id));
      if (got.some((x) => (x.kind === "order" || x.kind === "class") && !x.negated && negIds.has(x.id))) st.neg++;
    }
    if (!ok) fails.push({ c, got, extra: extra.length > 0 });
  }
  const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) : "0.0") + "%";
  out(`== ${f}`);
  out(`   正確率 ${pct(st.ok, st.n)}（${st.ok}/${st.n}）　誤判率 ${pct(st.fp, st.n)}（${st.fp}）　否定句被當成給藥 ${st.neg} 次`);
  out(`   等字庫補的題目 ${st.pending} 題（其中 ${st.pendingOk} 題已經會過），不算進正確率`);
  for (const x of fails) {
    out(`   ${x.extra ? "✗ 誤判" : "✗"} ${x.c.id}「${x.c.input}」`);
    if (verbose || x.extra) {
      out(`       應該：${x.c.expect.map(canon).join(" ")}`);
      out(`       結果：${x.got.map(canon).join(" ")}`);
    }
  }
  for (const k of ["n", "ok", "fp", "neg", "pending"]) grand[k] += st[k];
  if (st.neg || st.ok < st.n) failedAny = true;
}
out(`== 合計：正確率 ${((100 * grand.ok) / grand.n).toFixed(1)}%（${grand.ok}/${grand.n}），誤判率 ${((100 * grand.fp) / grand.n).toFixed(1)}%，否定句被當成給藥 ${grand.neg} 次`);
out("   完成標準：正確率 95% 以上、誤判率低於 1%、否定句被當成給藥 0 次");
