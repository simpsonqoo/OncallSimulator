// 血液培養分部位：周邊（lab_blood_culture）、Port-A／CVC（lab_blood_culture_catheter）。
// 部位常常和「blood culture」分開寫（「blood culture 兩套，一套周邊、一套 Port-A」「周邊、Port-A 血液培養各一套」），
// 所以先看整句：含血液培養的段落，連同前後只寫部位的段落當成一組，依寫到的部位決定開（或取消）哪幾項。
// 沒寫部位只開周邊，不追問（病例 11 review.md 決定紀錄原第 12 條）。
export const PERIPHERAL = "lab_blood_culture", CATHETER = "lab_blood_culture_catheter";

const SITE_RE = /周邊|週邊|peripheral|手上|手臂|port-?\s?a(?![a-z])|port(?![a-z])|人工血管|cvc|cvp|picc|central line|中心靜脈導管|中心靜脈|導管|catheter/g;
const PERIPHERAL_RE = /^(周邊|週邊|peripheral|手上|手臂)$/;
// 放管路（「放 CVC、抽 blood culture」）、從管路給藥（「從 Port-A 給 cefepime」）、心導管、導尿管：不是抽血的部位
const PLACE_BEFORE = /(放|插|置入|置|打|換|拔|on|insert|建立)\s*(新的?|一條|個)?\s*$/;
const GIVE_AFTER = /^\s*(那邊|那裡|這邊)?\s*(給|打|滴|推|輸|灌|run|drip)/;
const NOT_LINE_BEFORE = /[心尿鼻脈管]$/;
const LINE_ORDERS = new Set(["proc_cvc", "proc_peripheral_iv"]); // 「從 CVC 抽」的 CVC 同時是放 CVC 的醫囑寫法
const CULTURE_WORD = /culture|培養|b\/c/;
const SET_WORD = /套|\bsets?\b/;
const TWO_SETS = /[兩二2]\s*套|[x×*]\s*2(?!\d)|\b(2|two)\s*sets?\b/;
// 只寫部位的段落：去掉部位和這些字就沒有東西了（「一套周邊」「從 Port-A 也抽一套」「Port-A 不要」）
const FILLER = /另外|那邊|那裡|部位|順便|取消|先不用|先不要|不需要|不用|不要|各自|分別|\b(one|two|from|each|both|and|via|also|sets?|x)\b|[一兩二三各也都要再加多從由在用抽送做套的血另先別不\d\s()[\]×*.。!！]/g;

const overlaps = (a, b) => a.start < b.end && b.start < a.end;
const isCulture = (s) => s.entries.some((e) => e.kind === "order" && (e.id === PERIPHERAL || e.id === CATHETER));
const blank = (t, spans) => spans.reduce((s, x) => s.slice(0, x.start) + " ".repeat(x.end - x.start) + s.slice(x.end), t);

/** 一段裡寫到的抽血部位：[{ start, end, id, line（重疊到的管路醫囑寫法） }] */
function sitesIn(t, spans) {
  const out = [];
  for (const m of t.matchAll(SITE_RE)) {
    const hit = { start: m.index, end: m.index + m[0].length, id: PERIPHERAL_RE.test(m[0]) ? PERIPHERAL : CATHETER };
    const before = t.slice(0, hit.start), after = t.slice(hit.end);
    if (/^[a-z]/.test(m[0]) && (/[a-z0-9]$/.test(before) || /^[a-z0-9]/.test(after))) continue; // portable、report
    if (m[0] === "導管" && NOT_LINE_BEFORE.test(before)) continue;
    if (PLACE_BEFORE.test(before) || GIVE_AFTER.test(after)) continue;
    const over = spans.find((s) => !isCulture(s) && overlaps(s, hit));
    if (over && !over.entries.every((e) => e.kind === "order" && LINE_ORDERS.has(e.id))) continue; // 看 Port-A、Port-A 痛不痛：檢查、問病史
    out.push(over ? { ...hit, line: over } : hit);
  }
  return out;
}

/** 這一段有沒有在講血液培養、寫到哪些部位 */
function analyze(si) {
  const { text: t, spans } = si;
  const own = spans.filter(isCulture);
  let sites = sitesIn(t, spans);
  if (!sites.length && own.some((s) => s.entries.some((e) => e.id === CATHETER))) sites = [{ start: own[0].start, end: own[0].end, id: CATHETER }];
  const rest = spans.filter((s) => !own.includes(s) && !sites.some((x) => x.line === s));
  const word = !own.length && sites.length && !rest.length && t.match(CULTURE_WORD); // 「Port-A culture」
  const hasCulture = own.length > 0 || !!word;
  const masked = blank(t, [...own, ...sites, ...(word ? [{ start: word.index, end: word.index + word[0].length }] : [])]);
  const bare = !hasCulture && sites.length > 0 && !rest.length && !masked.replace(FILLER, "");
  return {
    hasCulture, siteOnly: bare, sites, rest, masked, own,
    anchor: hasCulture || (bare && SET_WORD.test(t)), // 「Port-A 也抽一套」整句沒寫培養：一套就是血液培養
    lonePort: bare && !masked.trim() && sites.every((s) => s.id === CATHETER), // 清單裡單獨的「Port-A」也可能是要看的部位
    topic: spans.some((s) => s.entries.some((e) => e.kind === "history" || e.kind === "exam")),
  };
}

/** 每個部位是不是被否定。carried：清單前一段的否定（「不要抽周邊、Port-A」） */
function negatedSites(t, a, carried, negationBefore) {
  let neg = carried, prevEnd = 0;
  const out = a.sites.map((s) => {
    const win = t.slice(prevEnd, s.start);
    if (negationBefore(win)) neg = true;
    else if (/改|只|從|抽|要|from/.test(win)) neg = false;
    prevEnd = s.end;
    return neg;
  });
  // 寫在後面的否定：「Port-A blood culture 先不用」「周邊和 Port-A 都不要」
  const last = a.sites.at(-1);
  const tail = last ? blank(t, a.own).slice(last.end) : "";
  if (negationBefore(tail)) {
    if (/都/.test(tail)) out.fill(true);
    else out[out.length - 1] = true;
  }
  return out;
}

/**
 * segInfos：[{ text, sep, spans }]。有血液培養的段落加上 si.culture：
 * { items: [{ id, negated? }], spans（其他醫囑、主題）, masked（拿掉培養和部位的文字）, siteOnly }
 * negationBefore(text)：parser.js 的否定判斷
 */
export function planCultures(segInfos, negationBefore) {
  const info = segInfos.map(analyze);
  const done = new Set();
  for (let i = 0; i < info.length; i++) {
    if (!info[i].anchor || done.has(i)) continue;
    let from = i, to = i;
    while (from > 0 && info[from - 1].siteOnly && !done.has(from - 1)
      && !(info[from - 1].lonePort && info[from - 2]?.topic)) from--; // 「看皮膚、Port-A，抽 blood culture」的 Port-A 是要看的
    while (to + 1 < info.length && (info[to + 1].anchor || info[to + 1].siteOnly)) to++;
    const group = [];
    let carried = false;
    for (let k = from; k <= to; k++) {
      const a = info[k], t = segInfos[k].text;
      const neg = negatedSites(t, a, carried && segInfos[k].sep === "list", negationBefore);
      group.push({ k, a, items: a.sites.map((s, j) => ({ id: s.id, ...(neg[j] ? { negated: true } : {}) })) });
      carried = a.sites.length ? neg.at(-1) : negationBefore(t);
      done.add(k);
    }
    // 培養那一段沒寫部位：看只寫部位的段落；都沒有就是周邊
    const wanted = new Set(group.filter((g) => g.a.siteOnly).flatMap((g) => g.items).filter((x) => !x.negated).map((x) => x.id));
    for (const g of group) {
      if (g.a.hasCulture && !g.a.sites.length) {
        const t = segInfos[g.k].text;
        if (negationBefore(t)) g.items = wanted.size ? [] : [{ id: PERIPHERAL, negated: true }];
        else if (!wanted.size || (!wanted.has(PERIPHERAL) && TWO_SETS.test(t))) g.items = [{ id: PERIPHERAL }]; // 「兩套，Port-A 一套」：另一套是周邊
      }
      segInfos[g.k].culture = { items: g.items, spans: g.a.rest, masked: g.a.masked, siteOnly: g.a.siteOnly };
    }
  }
}
