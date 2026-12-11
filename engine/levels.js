// 層級（Clerk、PGY、R）對醫囑的要求：缺劑量、途徑、速度時要追問還是自動補，劑量換算。規格見 docs/levels.md、config/levels.json。
// 這裡只記下「事實」（缺了哪些欄位、劑量偏低……），嚴重度和分數由之後的 evaluation 依層級判斷。

const MASS = { g: 1, mg: 0.001, mcg: 0.000001 };
const round = (x) => Math.round(x * 10000) / 10000;

export function levelConfig(ctx, level) {
  const L = ctx.config.levels.levels[level];
  if (!L) throw new Error(`config/levels.json 沒有層級 ${level}`);
  return L;
}

/** 病例的劑量單位和可以換算的單位：{單位: 換成病例單位要乘的數} */
function unitFactors(spec) {
  const f = { [spec.unit]: 1 };
  for (const [k, v] of Object.entries(spec.conversions || {})) {
    f[k.startsWith("mL") ? "mL" : k] = v; // "mL_of_10pct": 0.1 → mL
  }
  if (spec.unit in MASS) for (const [u, m] of Object.entries(MASS)) if (!(u in f)) f[u] = m / MASS[spec.unit];
  return f;
}

/**
 * 劑量判斷。回傳 { status, unit, value, case_unit }
 * status：in_range、below、above、danger、unit_unclear（單位不明或換算不了）
 * 只講數字沒講單位：換算後落在接受範圍的單位剛好一個才採用（「RI 10」→ 10 U），否則追問單位
 */
export function evalDose(spec, dose) {
  if (!spec || !dose) return null;
  const f = unitFactors(spec);
  const range = spec.accept_range || null;
  let unit = dose.unit;
  if (!unit) {
    if (!range) unit = spec.unit;
    else {
      const fits = Object.keys(f).filter((u) => dose.value * f[u] >= range[0] && dose.value * f[u] <= range[1]);
      if (fits.length !== 1) return { status: "unit_unclear" };
      unit = fits[0];
    }
  }
  if (!(unit in f)) return { status: "unit_unclear" };
  const v = round(dose.value * f[unit]);
  let status = "in_range";
  if (range && v < range[0]) status = "below";
  if (range && v > range[1]) status = "above";
  if (spec.danger_above != null && v > spec.danger_above) status = "danger";
  return { status, unit, value: v, case_unit: spec.unit };
}

/** Clerk 自動用的標準劑量：病例 actions.<id>.dose.default → orders.json 的 default_dose → 沒有（回覆時寫「標準劑量」） */
export function defaultDose(ctx, id, action) {
  if (action?.dose?.default) return { ...action.dose.default };
  const d = ctx.orderDefaults.get(id); // xlsx「預設劑量」欄，例如「30 mL」；目前都還沒填
  const m = typeof d === "string" ? d.trim().match(/^(\d+(?:\.\d+)?)\s*(\S+)$/) : null;
  return m ? { value: Number(m[1]), unit: m[2] } : null;
}

/**
 * 決定這個醫囑還缺什麼。回傳 { item, ask, missing, auto }
 * ask：{ asking: dose|route|rate, question_key, question } 要追問的第一個欄位；null 表示齊了
 * missing：使用者沒寫、由護理師追問的欄位（R 層級之後記「醫囑不完整」）
 * auto：引擎自動補上的欄位（Clerk 的標準劑量、PGY 途徑不影響結果時用病例接受的第一個途徑）
 */
export function fieldPlan(ctx, level, id, action, item) {
  const L = levelConfig(ctx, level);
  const it = { ...item };
  const missing = [], auto = [];
  let ask = null;
  const need = (asking, reply) => { if (!ask) ask = { asking, reply }; };

  if (action?.dose && !it.dose) {
    if (L.missing_dose.behavior === "auto_standard") {
      it.dose = defaultDose(ctx, id, action);
      it.dose_standard = true;
      auto.push("dose");
    } else {
      missing.push("dose");
      need("dose", action.dose.missing_reply);
    }
  }
  if (action?.route && !it.route) {
    const b = L.missing_route.behavior;
    const accept0 = action.route.accept?.[0] || null;
    if (b === "auto_standard" || (b === "nurse_asks_if_matters" && !action.route.matters)) {
      it.route = accept0;
      auto.push("route");
    } else {
      missing.push("route");
      need("route", action.route.missing_reply);
    }
  }
  const rateReq = L.rate.required === true || (L.rate.required === "when_case_marks" && (action?.rate?.required_for || []).includes(level));
  if (action?.rate && !it.rate && rateReq) {
    missing.push("rate");
    need("rate", action.rate.missing_reply);
  }
  return { item: it, ask, missing, auto };
}

/** Clerk 寫藥物種類時對應到本例的哪個醫囑（levels.clerk.class_map） */
export function classTarget(ctx, classId) {
  return ctx.caseData.levels?.clerk?.class_map?.[classId] || null;
}

export function mustName(ctx, orderId) {
  return (ctx.caseData.levels?.clerk?.must_name || []).includes(orderId);
}
