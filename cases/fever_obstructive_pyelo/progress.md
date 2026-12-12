# 進度：fever_obstructive_pyelo（病例 10）

接手的人看這份、review.md（待確認放最前面）、source/script.md。流程照 docs/new_case.md。更新：2026-12-12，第 8、10 步完成；**第 9 步（試玩）由使用者做，還沒做**；status 維持 `draft`。

## 1. 做到哪一步

| 步驟 | 狀態 | 產出 |
|---|---|---|
| 0 開工前檢查 | ✅ | 引擎機制對照：review.md 第 3 節（第 7 步已更新成現況） |
| 1 原始文件 | ✅（等使用者審核） | source/script.md（作者自寫的劇本）；review.md 第 4 節「原文件的事實」 |
| 2 依據、劑量表 | ✅（等使用者審核；確認點 A 沒有停下來問） | refs/obstructive_pyelonephritis/；review.md 第 5 節劑量表 |
| 3 臨床骨架 | ✅（等使用者審核；確認點 B 沒有停下來問） | review.md 第 6 節 |
| 4 病人資料和數值 | ✅ | draft/（已搬進 case.json，draft 資料夾留作參考） |
| 5 圖片 | ✅ | images/ 6 張 WebP＋CREDITS.md（超音波、CT、EKG 3 張、CXR） |
| 6 字庫 | ✅ | 新醫囑、藥物種類、病史／理學檢查問法（review.md 第 47、56、57 條） |
| 7 case.json | ✅ | case.json、`validate_case.py` 0 錯誤；debrief.demo 三個層級通過 |
| 8 測試 | ✅ 2026-12-12 | tests/parser_cases/fever_obstructive_pyelo.json（175 題）；tests/scenarios/fever_obstructive_pyelo_*.json（47 份）；網頁、瀏覽器測試的預設清單加了病例 10（數字見第 2 節）；子代理審核 case.json（opus、唯讀）：數值、台詞、評分都對得上；和劇本、骨架明顯不符的已改 case.json（review.md 第 62–64 條），臨床判斷的列在第 65–78 條 |
| 9 試玩 | ⏳ 使用者做 | 重點清單見最後回報（也列在第 4 節） |
| 10 收尾 | ✅ 2026-12-12 | review.md 重排（待確認分「重要」「細節」）、README、cases/README.md、docs/PLAN.md、docs/review_fever_batch.md |

**停在確認點 C／D 之前**：使用者 2026-12-12 回覆「都照你建議」，18 條已移到 review.md 第 2 節，其餘 63 條還在待確認；全部確認後才能把 status 改 `ready`、跑 `tools/build_catalog.py`。

## 2. 測試現況（2026-12-12）

| 測試 | 結果 |
|---|---|
| `validate_case.py`（hyperk_ckd4、fever_obstructive_pyelo） | 兩個都 0 錯誤 |
| `check_parser_cases.py` | 病例 10 175 題，0 個錯誤，0 題要等字庫補 |
| `run_parser_tests.py` | 合計 479／479（hyperk_ckd4 233、drcharming 71、病例 10 175），誤判 0%，否定被當成給藥 0 次 |
| `run_scenarios.py` | 102／102（hyperk_ckd4 劇本 53 份、病例 10 劇本 47 份、2 個病例的示範參考）全過 |
| `run_web_tests.py` | 預設清單加了病例 10 的 8 份劇本（教學模式的各玩教學、正式一次）；全過 |
| `run_browser_test.py` | 預設清單加了病例 10 的 6 份劇本；Chrome 無頭模式通過 |

測試的預期結果依 review.md 第 6 節（骨架）和字庫寫，不是照引擎輸出抄。沒有為了讓測試通過而改預期結果；寫不過的（引擎、字庫問題）沒有放進測試，列在 docs/review_fever_batch.md 5.1 節（B1–B7）。

## 3. 這個病例的設計（摘要，細節見 review.md）

- 病人：76 歲女性 58 kg，左小腿蜂窩組織炎＋高血糖住院第 5 天（cefazolin），4 個月前 ESBL 大腸桿菌右側腎盂腎炎、右腎結石未處理。實際：右側近端輸尿管 7 mm 結石阻塞（照圖改，劇本原本 9 mm）→ 阻塞性腎盂腎炎併敗血症、急性腎損傷
- 階段：p1 護理師問退燒藥（第一優先 s_vitals）→ p2 懷疑敗血症（s_abx critical，額度 3）→ p3 找感染源（s_imaging major，額度 3）→ p4 引流（s_drainage critical）→ p5 收尾；p6_shock 只有延誤到休克才進（s_shock_pressor critical、0 分），給 norepinephrine 後依進度回 p3／p4／p5
- 評分：「及時給抗生素」（任何 GN 抗生素，critical 20）和「選對涵蓋 ESBL」（carbapenem，major 10）分開；血液培養必要（major 10），「先培養再抗生素」用 `same_message: ok`（major −10）；滿分 PGY、R 130，Clerk 115；標準解法 100%
- 誘答：開場 acetaminophen、p3 延誤後的止痛針（ketorolac）；陷阱：只給退燒藥、先抗生素後培養、ceftriaxone（沒涵蓋 ESBL）、Baktar（過敏）、ESWL
- 依狀態的資料：`sepsis_state`（vital signs、EKG、理學檢查）、`kidney_state`（腎臟影像）；lactate、Cr 由 `value_from_state` 讀

## 4. 還要做的事

### 使用者
1. 審核 review.md 第 1 節剩下的 63 條（先看「重要」26 條），回覆後依回覆改 case.json／script.md，把確認的條目移到第 2 節決定紀錄
2. 第 9 步試玩（教學、正式各玩，每個層級至少一次，故意亂做一次）；卡住或出戲的輸入記下來，之後寫成劇本（像 `hyperk_ckd4_playtest_1211.json`）
3. 確認 docs/decisions.md 2026-12-12 標「待使用者確認」的引擎機制（總覽在 docs/review_fever_batch.md 第 5 節）
4. 決定 commit 範圍（工作樹有很多沒 commit 的改動，包括使用者自己的）；`status` 改 `ready`、跑 `build_catalog.py` 在審核之後

### 共用檔案（需要使用者同意後才改）
| 檔案 | 要改的內容 |
|---|---|
| docs/decisions.md | 已加（使用者同意）：「及時」和「選對」分開評分通則、Clerk 種類對應正確答案、共用字庫 ID、escalation 段數階段內累計；14 條引擎機制已確認。**還沒加**（使用者還沒決定）：(1) 自寫劇本當原始文件的病例，review.md 第一條寫明；(2) 敗血症辨認不單用 qSOFA；(3) 引擎、字庫問題 B1–B7 |
| docs/new_case.md | 第 8 步的坑已加（預設清單、提問回答、段數累計）；**還沒加**：第 1 步「沒有外部原始文件時，先寫劇本 source/script.md，整份當待確認」（等使用者決定 D1） |
| lexicon/formulary.json | flomoxef、cefmetazole、TMP-SMX、levofloxacin、norepinephrine 找不到出處，留「待填」（review.md 第 54、59 條）；levofloxacin 的 case.json 劑量規格已拿掉（第 69 條） |

## 5. 這次接手的過程（2026-12-12）

- 第 8 步：先寫標準解法，再依骨架逐條寫預期；測試不通過時先判斷是劇本寫錯、case.json 和骨架不符、還是引擎問題。劇本寫錯的都已改；沒有為了通過而改預期。case.json 和劇本／骨架不符的地方依子代理審核處理（見 review.md）
- 寫測試時學到的引擎行為（不是 bug，新病例的作者會踩到）：
  - 教學模式第一次扣額度後，**下一則文字會被當成總醫師提問的回答**（不執行、不算一件事），寫劇本要先回答
  - 成功條件達成後護理師會問診斷，**下一則文字就是診斷的回答**
  - 一則訊息裡報告回來的那一項之後的項目，會用新階段的 focused 判斷（p4 不是 focused 的病史或檢查扣 2，額度 2 直接用完）
  - 同一個階段的 escalation 段數累計，不會因為去過 p6 再回來就重來（回 p3 後第 3 次額度用完是 C3 失敗）
  - 回「好」開出誘答、開場提議的醫囑，在 p1 本身是 relevant（扣 1）
- 環境：Windows 用 `python -X utf8`；Bash 先 `export PATH="/c/Program Files/nodejs:$PATH"`
- 子代理審核 case.json（opus、唯讀）：結果和處理見 review.md 第 62–79 條、第 7 節
