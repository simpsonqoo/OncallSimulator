// 抓劑量、途徑、速度、頻率。輸入是緊縮形式的文字（小寫），已經去掉醫囑名稱本身。

const RATE_TERMS = [["slow iv push", "slow IV push"], ["slow push", "slow push"], ["慢慢推", "慢慢推"], ["慢推", "慢推"]];

const ROUTES = [
  [/\bivp\b|\biv\b|靜脈注射|靜注|滴注|drip|滴/, "IV"],
  [/\bsc\b|\bsq\b|皮下/, "SC"],
  [/\bpo\b|口服/, "PO"],
  [/\bpr\b|灌腸|肛門|塞劑|栓劑|suppositor(y|ies)|\bsupp\b/, "PR"],
  [/\bneb\b|nebuli[sz]ation|吸入/, "neb"],
  [/\bim\b|肌肉注射/, "IM"],
  [/\bio\b|骨內/, "IO"],
  [/\bsl\b|舌下/, "SL"],
  [/\bia\b|intra-?\s*articular|關節腔內|關節內/, "IA"], // 關節內注射（例如 triamcinolone）
];

const UNITS = [
  ["u/kg", "U/kg"], ["iu/kg", "U/kg"], ["mg/kg", "mg/kg"], ["mcg/kg", "mcg/kg"],
  ["ml", "mL"], ["cc", "mL"], ["mcg", "mcg"], ["μg", "mcg"], ["mg", "mg"], ["meq", "mEq"],
  ["units", "U"], ["unit", "U"], ["單位", "U"], ["iu", "U"], ["u", "U"],
  ["amps", "amp"], ["amp", "amp"], ["支", "amp"], ["tablets", "顆"], ["tablet", "顆"], ["tabs", "顆"], ["tab", "顆"], ["顆", "顆"], ["錠", "顆"], ["粒", "顆"], ["#", "顆"], ["packs", "包"], ["pack", "包"], ["包", "包"],
  ["g", "g"], ["j", "J"],
];
const esc = (u) => u.replace(/\//g, "\\/");
const ASCII_UNITS = UNITS.filter(([u]) => /^[a-zμ\/]+$/.test(u)).map(([u]) => esc(u)).join("|");
const CJK_UNITS = UNITS.filter(([u]) => !/^[a-zμ\/]+$/.test(u)).map(([u]) => u).join("|");
// 英文單位後面不能再接英數字（10 mg 對，10 mgx 不對）；中文單位後面可以直接接英文（2支IV）
const DOSE_RE = new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(?:(${ASCII_UNITS})(?![a-z0-9%.])|(${CJK_UNITS})|(?![a-z0-9%.]))`, "g");
/** 劑量單位的寫法，比對醫囑時「數字後面的 mg」不能當成 Mg */
export const UNIT_WORDS = new Set(UNITS.map(([u]) => u));

/** 括號裡的上限（max 4,000 U、最多 90 mg）是修飾，不是新劑量 */
function stripModifiers(s) {
  return s
    .replace(/\(([^()]*?(max|上限|最多)[^()]*)\)/g, " ")
    .replace(/(\d),(\d{3})/g, "$1$2");
}

/**
 * 回傳 { dose, route, routes, rate, freq, hasNumber, rest }
 * routes：句子裡出現的所有途徑（含被否定的，由呼叫端處理）
 */
export function parseAttributes(text) {
  let s = " " + stripModifiers(text) + " ";
  const out = { dose: null, route: null, routes: [], rate: null, freq: null, hasNumber: false };

  // 每 24 小時的總量（200 mg/24h）是連續輸注，不是速度：先拿掉，免得「24 hr」被當成輸注時間
  let m = s.match(/\/\s*24\s*(?:hrs|hr|h|小時)(?![a-z])/);
  if (m) { out.freq = "continuous"; s = s.replace(m[0], " "); }

  // 速度
  m = s.match(/(\d+(?:\.\d+)?)\s*(?:ml|cc)\s*\/\s*(?:hr|h)\b/);
  if (m) { out.rate = { value: Number(m[1]), unit: "mL/hr" }; s = s.replace(m[0], " "); }
  if (!out.rate) {
    m = s.match(/(?:over\s*)?(\d+(?:\.\d+)?)\s*(?:分鐘|minutes|minute|mins|min)(?!\s*後)/);
    if (m) { out.rate = { minutes: Number(m[1]) }; s = s.replace(m[0], " "); }
  }
  if (!out.rate) {
    m = s.match(/(\d+(?:\.\d+)?)\s*(?:小時|hours|hour|hrs|hr)(?!\s*後)/);
    if (m) { out.rate = { hours: Number(m[1]) }; s = s.replace(m[0], " "); }
  }
  if (!out.rate) {
    for (const [t, canon] of RATE_TERMS) {
      if (s.includes(t)) {
        out.rate = { term: canon };
        s = s.replace(t, t.includes("iv") ? " iv " : " "); // slow IV push 也說明了途徑
        break;
      }
    }
  }

  // 頻率（STAT 不算頻率）。連續輸注寫成 continuous（例如 hydrocortisone 200 mg/24h 連續輸注）
  m = s.match(/\b(qd|bid|tid|qid|qod|hs|q\d+(?:h|hr|min))\b/);
  if (m) {
    out.freq = /^q\d/.test(m[1]) ? m[1].replace(/hr$/, "h") : m[1].toUpperCase();
    s = s.replace(m[0], " ");
  }
  m = s.match(/continuous(?:\s*infusion)?|持續輸注|持續滴注|連續輸注/);
  if (m) {
    out.freq ||= "continuous";
    s = s.replace(m[0], " ");
  }

  // 途徑
  for (const [re, name] of ROUTES) {
    const r = s.match(re);
    if (r) out.routes.push({ route: name, index: r.index });
  }
  out.routes.sort((a, b) => a.index - b.index);
  if (out.routes.length) out.route = out.routes[0].route;

  // 劑量：第一個「數字＋單位」；沒有單位的數字也算（單位留空，由引擎依病例補）
  for (const d of s.matchAll(DOSE_RE)) {
    out.hasNumber = true;
    if (out.dose) continue;
    const unitRaw = d[2] || d[3];
    const unit = unitRaw ? UNITS.find(([u]) => u === unitRaw)[1] : null;
    out.dose = { value: Number(d[1]), unit };
  }
  out.rest = s.trim();
  return out;
}
