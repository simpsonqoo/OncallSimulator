// 關節液檢驗：「關節穿刺，關節液送細胞數、Gram stain 和培養、結晶」「Gram stain、培養、結晶」這種分開寫的項目。
// 單獨的「Gram stain」「培養」「結晶」「細胞數」在痰、尿、腦脊髓液都有，字庫不放；這裡先看整句，確定是在講關節液才補成醫囑：
// - 句子裡講到關節液或關節穿刺，或
// - 病例有關節液檢驗（actions 有 lab_synovial_*）而且那一段沒有講別的檢體。護理師問「關節液要送哪些檢查？」之後通常只回答項目
// 只有「培養」、看不出是哪一種時當成歧義，讓護理師反問血液還是關節液。
export const ROUTINE = "lab_synovial_routine", GRAM = "lab_synovial_gram_culture", CRYSTAL = "lab_synovial_crystal";
const ARTHROCENTESIS = "proc_arthrocentesis", IA_STEROID = "med_triamcinolone_ia", BLOOD_CULTURE = "lab_blood_culture";
const SYNOVIAL = new Set([ROUTINE, GRAM, CRYSTAL]);

const FLUID_RE = /關節液|synovial|joint fluid/;
// 別的檢體：這一段（和後面沒講檢體的「培養」）不是關節液
const OTHER_RE = /尿|痰|血|糞|便|腦脊髓|胸水|腹水|傷口|\b(csf|urine|sputum|blood|stool|wound|pus|catheter|cvc|b\/c|u\/c)\b|port-?\s?a?(?![a-z])/;
// strong：在這個病例只會是關節液；weak（培養、分類、常規）要有前後文
const TERMS = [
  { id: GRAM, strong: true, re: /gram'?s?[\s-]*(stain(ing)?|染色)?(?![a-z])|革蘭氏?(染色)?/g },
  { id: GRAM, strong: false, re: /(細菌)?培養|(?<![a-z])cultures?(?![a-z])|(?<![a-z])c\/s(?![a-z])/g },
  { id: CRYSTAL, strong: true, re: /結晶|(?<![a-z])crystals?(?![a-z])|偏光(顯微鏡)?|polari[sz]ed(\s*(light\s*)?microscopy)?/g },
  { id: ROUTINE, strong: true, re: /細胞(計)?數|(?<![a-z])cell\s*counts?(?![a-z])/g },
  { id: ROUTINE, strong: false, re: /常規|分類|(?<=關節液.*)外觀|(?<![a-z])(routine|differential|analysis|wbc)(?![a-z])/g },
];
const SEND_RE = /送|驗|檢查|分析|化驗|check|send|study|studies/;
const IA_RE = /關節內|關節腔內|intra-?\s*articular|(?<![a-z])ia(?![a-z])/;

const overlaps = (a, b) => a.start < b.end && b.start < a.end;
const entry = (id, category) => ({ kind: "order", id, category });
const has = (spans, f) => spans.some((s) => s.entries.some(f));
const isSynovial = (e) => e.kind === "order" && (SYNOVIAL.has(e.id) || e.id === ARTHROCENTESIS);

/**
 * segInfos：[{ text, sep, spans }]（planCultures 之後）。補上關節液的項目；只說「關節液送檢」時設 si.vagueFluid。
 * opts：{ caseData, level }
 */
export function planSynovial(segInfos, { caseData, level } = {}) {
  const acts = caseData?.actions || {};
  const inCase = !!acts[GRAM];
  for (const si of segInfos) { kneeFilm(si); notFluid(si); }
  if (acts[ARTHROCENTESIS]) for (const si of segInfos) barePuncture(si);
  if (acts[IA_STEROID] && level === "clerk") for (const si of segInfos) iaSteroid(si);
  const talks = segInfos.some((si) => FLUID_RE.test(si.text) || has(si.spans, isSynovial));
  if (!talks && !inCase) return;

  const found = segInfos.map((si) => {
    const fluid = FLUID_RE.test(si.text);
    if (!fluid && OTHER_RE.test(si.text)) return { other: true, fluid, hits: [] };
    const hits = [];
    for (const { id, strong, re } of TERMS) for (const m of si.text.matchAll(re)) {
      const h = { start: m.index, end: m.index + m[0].length, phrase: m[0], id, strong: strong || fluid };
      if (hits.some((x) => overlaps(x, h))) continue;
      const over = si.spans.filter((s) => overlaps(s, h));
      // 「關節液送 WBC」：這一段在講關節液，抽血的同名項目讓給關節液；其他已經認出來的寫法（尿液 Gram stain）優先
      if (over.length && !(fluid && over.every((s) => s.entries.every((e) => e.id === "general" || (e.kind === "order" && e.id.startsWith("lab_") && !SYNOVIAL.has(e.id)))))) continue;
      hits.push(h);
    }
    return { other: false, fluid, hits };
  });
  const anyStrong = found.some((f) => f.hits.some((h) => h.strong));

  // scope：目前在講什麼。joint 關節液、other 別的檢體、blood 前面剛列了抽血、null 還不知道
  let scope = null;
  for (const [i, si] of segInfos.entries()) {
    const f = found[i];
    if (f.other) { scope = "other"; continue; }
    if (f.fluid || has(si.spans, isSynovial) || f.hits.some((h) => h.strong)) scope = "joint";
    const add = [];
    for (const h of f.hits) {
      if (h.strong || scope === "joint") add.push({ start: h.start, end: h.end, phrase: h.phrase, entries: [entry(h.id, "檢驗")] });
      else if (scope === "other") continue;
      else if (anyStrong && scope !== "blood") add.push({ start: h.start, end: h.end, phrase: h.phrase, entries: [entry(h.id, "檢驗")] });
      else if (h.id !== GRAM) continue; // 「分類、常規」沒有前後文：不猜
      else add.push({ start: h.start, end: h.end, phrase: h.phrase, entries: [entry(BLOOD_CULTURE, "檢驗"), entry(GRAM, "檢驗")] }); // 看不出是哪一種：反問
    }
    // 「關節液送 glucose、LDH」：不能開成抽血的檢驗，併進細胞數和分類那一項
    if (f.fluid) for (const s of si.spans) {
      const bloodLab = (e) => e.kind === "order" && e.id.startsWith("lab_") && !SYNOVIAL.has(e.id);
      if (s.entries.some(bloodLab) && s.entries.every((e) => bloodLab(e) || e.kind === "class")) s.entries = [entry(ROUTINE, "檢驗")]; // glucose 同時是葡萄糖這一類藥
    }
    if (add.length) {
      si.spans = [...si.spans.filter((s) => !add.some((a) => overlaps(a, s))), ...add].sort((a, b) => a.start - b.start);
    } else if (f.fluid && !si.spans.length && SEND_RE.test(si.text) && !anyStrong && !segInfos.some((x) => has(x.spans, isSynovial))) {
      si.vagueFluid = true; // 「關節液送檢」沒講項目：護理師問要送哪些
    }
    if (!add.length && scope === "joint" && !f.fluid && has(si.spans, (e) => e.kind === "order" && e.id.startsWith("lab_") && !SYNOVIAL.has(e.id))) scope = "blood";
  }
}

/** 「看一下關節液報告」：「看一下關節」不是在檢查關節 */
function notFluid(si) {
  si.spans = si.spans.filter((s) => !(si.text[s.end] === "液" && s.phrase.endsWith("關節")));
}

/** 「幫我準備穿刺」：只說穿刺、沒講部位，病例裡要穿刺的就是關節。講了別的部位（腰椎、肋膜、腹水）不套用 */
function barePuncture(si) {
  const m = !si.spans.length && !/腰|肋膜|胸|腹|心包|脊髓/.test(si.text) && si.text.match(/穿刺|抽液/);
  if (m) si.spans = [{ start: m.index, end: m.index + m[0].length, phrase: m[0], entries: [entry(ARTHROCENTESIS, "處置")] }];
}

/** 「膝蓋照個 X 光」：X 光沒寫部位時是 CXR 或 KUB 的歧義，這一段講到膝蓋就是膝 X 光 */
function kneeFilm(si) {
  if (!/膝|knee/.test(si.text)) return;
  for (const s of si.spans) if (s.entries.length > 1 && s.entries.some((e) => e.id === "img_cxr") && s.entries.some((e) => e.id === "img_kub")) s.entries = [entry("img_knee_xray", "影像與檢查")];
}

/** Clerk 寫「關節內打類固醇」：對應關節內注射的類固醇，不是 class_map 的口服類固醇（PGY、R 照常由護理師問是哪一個藥） */
function iaSteroid(si) {
  if (!IA_RE.test(si.text)) return;
  for (const s of si.spans) if (s.entries.some((e) => e.kind === "class" && e.id === "cls_steroid")) s.entries = [entry(IA_STEROID, "藥物")];
}
