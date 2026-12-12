# 進度：febrile_neutropenia（編號 11）

接手的人先讀這份、review.md、source/script.md、draft/notes.md。流程照 docs/new_case.md，範例看病例 10（fever_obstructive_pyelo）。

## 做到哪一步

| 步驟 | 狀態 | 產出 |
|---|---|---|
| 0–3 | 完成，使用者 2026-12-12 確認（確認點 A、B） | source/script.md、refs/febrile_neutropenia/、review.md 第二、四節 |
| 4 病人資料和數值 | 完成，使用者 2026-12-12 確認 | draft/case_draft.json、draft/notes.md；劇本標「第 4 步補」 |
| 5 圖片 | 完成，使用者 2026-12-12 確認 | images/cxr_1.webp、images/CREDITS.md |
| 6 字庫 | 完成（2026-12-12），review.md 第 35–42 條使用者 2026-12-12 確認照建議做，還沒動手 | lexicon/、tests/parser_cases/febrile_neutropenia.json（175 題） |
| 7–10 | 還沒開始 | |

## 下一步

1. **先做引擎這一步**：review.md 第 35–39 條（比對器），加上第 40 條（ANC 同義詞）、第 41 條（病例 10 的 class_map）。第 42 條留到第 7 步寫 standard_note
2. 引擎修好之後，把 tests/parser_cases/febrile_neutropenia.json 的 `_meta.等引擎` 移進 `cases`；寫好 case.json 之後把 `_meta.case` 改成 `"febrile_neutropenia"`
3. 第 7 步 case.json：搬 draft/case_draft.json；meta.number `"11"`、chief_complaint `"發燒 38.3 度，CBC 還沒出來"`、reveal_label `"Febrile neutropenia（DLBCL，R-CHOP 後第 10 天）"`、status `draft`；要寫 `debrief.demo.inputs`（標準解法見 review.md 第四節）。第 7 步的注意事項在 draft/notes.md 第 3 節
4. 第 8 步測試：新劇本要加進 run_web_tests.py、run_browser_test.py 的預設清單（比對器的清單第 6 步已經加了）
5. Open-i 恢復後，核對 CXR2093 的授權頁（images/CREDITS.md）

環境：Windows，用 `python -X utf8`；Node 在 C:\Program Files\nodejs。沒有使用者指示不要 commit、push。

## 第 6 步：做了什麼

照下面的清單全部加完，和清單不同或多出來的：

- **口腔、喉嚨的問法從 `heent` 移到 `heent.oral`**（同一個寫法只能屬於一個主題）。病例 10 沒有 heent.oral，會用 heent 的答案，相關程度也不變
- `status.lines` 加「有沒有 Port-A」，`lines.site` 加「看 Port-A」「Port-A 有沒有壓痛」等；清單寫「已經有」，但沒有 Port-A 的寫法。單獨打「Port-A」當成看 Port-A 部位
- `lab_blood_culture` 加「周邊一套」「一套周邊」等 5 個，「一套周邊、一套 Port-A」才開得出兩項
- 單獨的「HIV」仍然是開檢驗，問病史要寫「有沒有 HIV」
- 「廣效抗生素」「抗 MRSA」各補幾個寫法，避免「broad spectrum antibiotic」「抗 MRSA 抗生素」多算一個籠統的「抗生素」
- 「白血球生成素」「白血球增生素」是藥也是種類，比對器當成 med_gcsf，所以 class_map 的 cls_gcsf 用不到，寫了也沒關係
- normal_labs.json 加 lab_blood_culture_catheter（數值待填，和其他檢驗一樣）
- cefepime 的 formulary 另外加腎功能調整和神經毒性；pip-tazo 加腎功能調整。都附 FDA 仿單出處
- 病例 10 的測試集有兩題編號重複（fv181、fv182），後面那兩題改成 fv188、fv189，內容沒動

結果：比對器 668/668（病例 01 233、drcharming 71、病例 10 189、病例 11 175）、劇本 103/103、網頁 113/113，validate 0 個錯誤。病例 11 的 175 題不含引擎處理不了的 9 個輸入。

## 第 6 步：原本的清單（已完成）

2026-12-12 查過現況。**已經有、不用加**：med_imipenem、cls_carbapenem／cls_broad_spectrum 的 imipenem、meds.recent_antibiotics、pmh.prior_cultures、events.admission、events.recent_meds、events.recent_procedure、status.lines、ros.cough、ros.urinary、ros.abdominal_pain、ros.headache、ros.neck_stiffness、ros.rash_itch、code_status、baseline.function、heent、lines.site、skin.rash、neuro.meningeal 的問法。

### 醫囑（lexicon/source/ 的 xlsx）

| ID | 名稱 | 同義詞（提案） | 注意撞字 |
|---|---|---|---|
| lab_blood_culture_catheter | blood culture from catheter | Port-A culture、port culture、Port-A B/C、從 Port-A 抽血液培養、Port-A 血液培養、導管血液培養、catheter blood culture、CVC culture、人工血管血液培養 | 「port」和 img_cxr 的「portable CXR」；「從 Port-A 抽 blood culture」要比對成這一項；「blood culture 兩套，一套周邊、一套 Port-A」要開出兩項 |
| nurse_rectal_temp | rectal temperature | 肛溫、量肛溫、rectal temperature、rectal temp、肛門溫度 | 不要和 nurse_body_temp 的「量體溫」「BT」重疊。病例設 confirm_required |
| med_ceftazidime | ceftazidime | ceftazidime、Fortum、CAZ | |
| med_teicoplanin | teicoplanin | teicoplanin、Targocid | |
| med_gcsf | G-CSF（filgrastim） | G-CSF、filgrastim、Neupogen、lenograstim、Granocyte、白血球生成素、白血球增生素 | 和 cls_gcsf 同名，要放進 shared_with_drug_names |

### 藥物種類（lexicon/drug_classes.json）

| 種類 | 改法 |
|---|---|
| cls_antipseudomonal（新） | 抗綠膿桿菌抗生素、抗綠膿、抗綠膿桿菌、anti-pseudomonal、antipseudomonal；med_cefepime、med_pip_tazo、med_meropenem、med_imipenem、med_ceftazidime |
| cls_gcsf（新） | 白血球生成素、白血球增生素；med_gcsf |
| cls_cephalosporin、cls_third_gen_ceph | 加 med_ceftazidime |
| cls_anti_mrsa | 加 med_teicoplanin |
| cls_antibiotic | 加 med_ceftazidime、med_teicoplanin |

### 病史主題（lexicon/history_topics.json）

| 主題 | 問法（提案） |
|---|---|
| events.recent_labs（新） | 最近的抽血、上次抽血、之前的 CBC、上次 CBC、之前白血球多少、上次的 ANC、最近的 lab、previous CBC |
| ros.mouth_pain（新） | 嘴巴痛、口破、口腔潰瘍、喉嚨痛、吞東西會不會痛、mucositis、sore throat |
| ros.perianal_pain（新） | 肛門痛、屁股痛、排便會不會痛、坐著會痛嗎 |
| ros.catheter_site（新） | Port-A 痛不痛、人工血管那裡痛嗎、打針的地方痛嗎 |
| ros.sick_contact（新） | 有沒有接觸生病的人、家人有沒有發燒、接觸史 |
| pmh.cancer（補問法） | 癌症、什麼癌、化療、做什麼化療、化療第幾天、什麼時候做化療、最後一次化療、cancer、chemo、chemotherapy |
| pmh.immune（補） | 免疫、免疫抑制劑、HIV、移植 |
| pmh.pulmonary（補） | 肺病、COPD、氣喘、有沒有肺部疾病 |
| ros.bleeding、ros.melena_hematochezia、ros.dizziness、ros.syncope（補） | 有沒有出血、流鼻血；血便、黑便；頭暈；昏倒 |

### 理學檢查主題（lexicon/exam_topics.json）

| 主題 | 問法（提案） |
|---|---|
| heent.oral（新） | 口腔、看口腔、口腔黏膜、看嘴巴、喉嚨、oral mucosa、oral cavity |
| perianal（新） | 看肛門、肛門周圍、肛門外觀、perianal、會陰部 |
| rectal（補問法） | 肛門指診、肛診、DRE、PR exam、digital rectal exam、rectal exam |

單獨「肛門」當歧義反問（指診和視診差很多）。

### formulary.json

加「嗜中性球低下發燒」適應症，source 寫 refs/febrile_neutropenia/ 的 FDA 仿單（劑量、腎功能調整見 review.md 第四節劑量表）：med_cefepime、med_pip_tazo、med_meropenem。仿單沒有這個適應症的（pip-tazo、meropenem）照 refs 的 README 寫明。保留病例 10 已填的適應症。med_ceftazidime、med_teicoplanin、med_gcsf、med_vancomycin 沒有出處，留「待填」。

## 注意事項

- 不計時：劇本和 case.json 都不寫分鐘數
- s_fluid 一定要 0 分（沒進 p3_shock 的人也會算進滿分）；first_bonus 只放 p1
- 護理師稱呼「醫師」；開場只講打電話的理由，不講病房
- 決策點提問的講解不要寫「選 A」；圖片檔名不透露內容
