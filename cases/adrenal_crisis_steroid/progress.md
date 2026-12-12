# 進度：adrenal_crisis_steroid（編號 13）

流程照 docs/new_case.md。接手的代理只靠這個資料夾的檔案和 refs/adrenal_crisis/，先讀 review.md 第 1 節「待確認」。

## 做到哪一步

| 步驟 | 狀態 | 產出 |
|---|---|---|
| 0 開工前檢查 | ✅ 2026-12-12 | 引擎機制對照：review.md 第 4 節。**沒有**在 hyperk_ckd4 上重跑工具當基準（這次範圍只到第 3 步，沒有改任何共用檔案） |
| 1 原始文件 | ✅ 2026-12-12 | source/script.md（作者自寫的劇本，等使用者審核）；review.md 第 3 節「原文件的事實」 |
| 2 依據、劑量表 | ✅ 2026-12-12（**確認點 A 沒有停下來問**，使用者決定） | refs/adrenal_crisis/（4 個 PDF、2 份指引全文純文字、README.md 摘錄）；review.md 第 5 節劑量表 |
| 3 臨床骨架 | ✅ 2026-12-12（**確認點 B 沒有停下來問**） | review.md 第 6 節階段表、第 7 節步驟表、第 8 節相關程度、第 9 節標準解法分數 |
| 4 病人資料、數值、病史和理學檢查答案 | 還沒開始 | |
| 5 圖片 | 還沒開始 | 需要：開場 EKG（sinus tachycardia 約 114、沒有 ST-T 變化、成人）、回穩 EKG（sinus 約 96）、CXR（正常、**年長女性**）；POCUS 下腔靜脈塌陷（可有可無） |
| 6 字庫 | 還沒開始 | 見下方「字庫要新增的項目」 |
| 7–10 | 還沒開始 | |

## 下一步

1. **等使用者審核 review.md 第 1 節**（32 條）。特別是第 1 條（劇本）、第 7 條（階段 2 的急迫程度）、第 9 條（dexamethasone）、第 11–13 條（cortisol 順序、報告時間、維持劑量的機制）
2. 確認後：把結論移到 review.md 第 2 節；跨病例的決定（待確認第 32 條）寫進 docs/decisions.md
3. 如果使用者要做第 12、13 條的引擎機制：**先當成獨立的一步做引擎**，用 hyperk_ckd4 的劇本確認沒有改壞，再回來寫病例（new_case.md 第 0 步）
4. 第 4 步：照 script.md 寫 history、exam、labs 的答案。注意：
   - 一個主題一個事實；`meds` 的答案會講到 prednisolone，所以 `history._covers` 要寫 `meds → meds.steroid`，`pmh.immune`、`meds.recent_change`、`meds.inpatient` 也一樣
   - 籠統的「病史」（pmh）答案**不要**講 prednisolone（避免把評分步驟送出去；pmh 只說 RA、高血壓、骨質疏鬆）。這點和 `pmh.immune` 的答案要分清楚
   - 每個異常值的原因劇本都有寫；學生可能開的檢驗都寫了數值（第 10 節）
   - cortisol 的值依類固醇給藥時間點不同：用狀態變數（例如 `cortisol_measured`），類固醇的效果改它
5. 第 6 步：先改字庫（xlsx → `python -X utf8 tools/xlsx_to_json.py`），跑 check_parser_cases.py、run_parser_tests.py，hyperk_ckd4 的題目要全部還是對的

## 要合併到共用檔案的事

這次只能改 cases/adrenal_crisis_steroid/ 和 refs/adrenal_crisis/，下面這些要由主代理或使用者合併：

| 檔案 | 要改什麼 |
|---|---|
| refs/README.md | 表格加一列：`adrenal_crisis/` → refs/adrenal_crisis/README.md 列的檔案，用在 adrenal_crisis_steroid（台灣依據：臺北市立聯合醫院藥訊 163 期、舒爾體爽仿單） |
| cases/README.md | 進度表加 `13 | adrenal_crisis_steroid | 作者自寫劇本（source/script.md） | 第 0–3 步完成，等你審核 review.md 待確認` |
| docs/PLAN.md | 病例清單加 13 號 |
| docs/decisions.md | 待確認第 32 條確認後：「指引明說不要為了檢查延誤時，『先檢查再給藥』只用 note 等級的順序規則，延誤由額度處理」 |
| engine/（另開一步） | (1) satisfied_by 看頻率或次數（hydrocortisone 維持劑量，待確認第 13 條）；(2) 檢驗 turnaround 新增「病例內不回來」（cortisol、ACTH，待確認第 12 條）；(3) 選配：satisfied_by `examined`（理學檢查也算做到）；(4) 選配：effects 支援 `when`（目前用 rule 代替） |
| tools/validate_case.py | 如果做了 (1)(2)，要認得新的欄位 |
| lexicon/formulary.json | 補 med_hydrocortisone（腎上腺危象：100 mg IV／IM，之後 200 mg/24h；來源 ESE/ES 2024、北市聯醫藥訊 163 期）、med_methylprednisolone、med_dexamethasone、med_prednisolone（新）、med_dextrose_50 的低血糖適應症（**來源還沒找到，先留空**）、med_ceftriaxone、med_norepinephrine。沒有來源的留空 |
| lexicon/drug_classes.json | cls_steroid 加 med_prednisolone（Clerk 的 class_map 仍對到 hydrocortisone） |

## 字庫要新增的項目

已經查過 lexicon/orders.json、history_topics.json、exam_topics.json（2026-12-12）。

### 醫囑（加到 lexicon/source/ 的 xlsx）

| ID | 類別 | 同義詞建議 | 理由 |
|---|---|---|---|
| lab_acth | 檢驗 | ACTH、adrenocorticotropic hormone、促腎上腺皮質素 | 建議步驟 s_acth |
| med_prednisolone | 藥物 | prednisolone、Compesolon、康速龍、PSL、pred | 問句「有沒有吃 prednisolone」要認得藥名；口服 prednisolone 是不適當的處置（x_oral_steroid）。注意 prednisone 是不同的藥（台灣少用），不要放同義詞 |
| consult_endo | 會診與通報 | consult endocrinology、endocrinology、endo、內分泌科、新陳代謝科、內分泌新陳代謝科、會診內分泌科 | 建議步驟 s_endo；決策點提問 p4。**注意撞字**：「endo」已經是 proc_intubation 的同義詞（on endo），要處理歧義 |
| （選配）med_fludrocortisone | 藥物 | fludrocortisone、Florinef | 次發性不需要（ESE/ES 2024 R 2.12），可做成不適當 |
| （選配）lab_acth_stim | 檢驗 | ACTH stimulation test、cosyntropin test、Synacthen test | 今晚做是不必要的；不做也可以 |

已經有、本例會用到的：med_hydrocortisone、med_methylprednisolone、med_dexamethasone、lab_cortisol、lab_blood_culture、lab_urine_culture、lab_ua、lab_lactate、lab_dtx、lab_glucose、lab_na、lab_pct、lab_crp、lab_vbg、lab_abg、lab_tsh、med_dextrose_50、fluid_normal_saline、fluid_lactated_ringers、fluid_plasmalyte、fluid_crystalloid_generic、fluid_d5w、fluid_d10w、fluid_hypertonic_saline、med_norepinephrine、med_ceftriaxone、med_cefepime、med_pip_tazo、med_meropenem、med_acetaminophen、med_ketorolac、nurse_hold_med、consult_senior、consult_icu、nurse_io、proc_foley_insert、img_cxr、img_ekg、img_pocus、nurse_monitor

### 病史主題（lexicon/history_topics.json）

新主題：

| ID | 標籤 | 問法建議 | 撞字要注意 |
|---|---|---|---|
| meds.steroid | 類固醇使用 | 有沒有吃類固醇、有沒有長期吃類固醇、有在用類固醇嗎、有沒有吃 prednisolone、steroid 有沒有在吃、類固醇吃多久了 | 「類固醇」「steroid」也是 cls_steroid 的種類名（「給類固醇」是醫囑），要靠問句判斷 |
| meds.inpatient | 住院中的用藥（目前醫囑） | 住院後吃什麼藥、現在有開什麼藥、目前醫囑有什麼藥、住院後藥有沒有續開、今天給了什麼藥 | 跟 meds（平常用藥）、meds.recent_change 分清楚 |
| ros.joint_pain | 關節痛 | 關節痛、關節有沒有腫、關節僵硬 | |

已經有 id、但**沒有問法**（questions 是空的），本例要用到，要補問法：
events.admission、events.recent_procedure、hpi.progression、hpi.prior_episodes、ros.dizziness、ros.abdominal_pain、ros.urinary、ros.cough、ros.headache、ros.neck_stiffness、ros.consciousness_change、ros.rash_itch、ros.cold_sweat、ros.weight_change、pmh.immune、pmh.hypertension、meds.adherence、status.npo、status.lines、code_status、baseline.function、baseline.mental

（docs/PLAN.md 階段 1 已經列了 ros.abdominal_pain，其他是新的。）

### 理學檢查主題（lexicon/exam_topics.json）

新主題：

| ID | 標籤 | 問法建議 |
|---|---|---|
| joints | 關節 | 關節檢查、看關節、關節有沒有紅腫熱痛 |
| abdomen.cva | 肋脊角敲痛 | 肋脊角敲痛、CVA knocking pain、腎臟敲痛、CVA tenderness |

已經有 id、沒有問法，要補：heent（口腔黏膜）、neck.jvp、neuro.meningeal、abdomen.bowel_sound、extremities.perfusion、skin.rash、lines.site

## 環境備註

- Windows：用 `python -X utf8`；Git Bash 的 curl 和檔名參數會把部分中文字弄錯（「院」變成「起」），**存中文檔名請用 Python**
- pmc.ncbi.nlm.nih.gov、academic.oup.com 的 PDF、Endocrine Connections 擋自動下載；Europe PMC 的 REST API（`https://www.ebi.ac.uk/europepmc/webservices/rest/<PMCID>/fullTextXML`）讀得到開放取用的全文
- 讀 PDF 用 pymupdf（`import pymupdf`）；Read 工具讀 PDF 要 poppler，這台沒有
