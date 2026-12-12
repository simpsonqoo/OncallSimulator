# fever_obstructive_pyelo：夜班發燒，護理師問可不可以給 acetaminophen

**編號**：10
**狀態**：`draft`。做到 new_case.md 第 8 步（測試）和第 10 步（收尾）；**第 9 步試玩由使用者做**；使用者 2026-12-12 回覆「都照你建議」，18 條已確認，review.md 第 1 節還有 63 條待確認
**原始文件**：source/script.md，作者自寫的劇本（2026-12-12），整份待審核
**教材**：《新內科住院醫師鐵則》第 1 章「發燒」（不抄練習病例）
**依據**：refs/obstructive_pyelonephritis/

## 摘要

76 歲女性，糖尿病，因左小腿蜂窩組織炎住院第 5 天（cefazolin，腿在好轉）。夜班護理師打來：發燒 38.6 度，問可不可以給 acetaminophen。

要自己問、自己查才知道：新出現的意識混亂、呼吸 24、血壓 104/58（平常 140 左右）、右腰痛、右側肋脊角叩痛、尿少；4 個月前 ESBL 大腸桿菌腎盂腎炎、右腎結石還沒處理。

實際是右側近端輸尿管結石（約 7 mm）阻塞造成的腎盂腎炎併敗血症、急性腎損傷。

學習重點：不能因為血壓「還可以」就當普通發燒；lactate；先抽兩套血液培養再給抗生素；UA、尿液培養；盡快給涵蓋 ESBL 的抗生素；輸液；影像找阻塞；會診泌尿科緊急引流（PCN 或 DJ）；休克時 norepinephrine。

陷阱：只給退燒藥；當成單純 UTI 不做影像；等影像才給抗生素；先給抗生素沒抽培養；選了過去已抗藥的抗生素（ceftriaxone）；止痛針（ketorolac）；給過敏的 Baktar；敗血症時做 ESWL。

## 階段

p1 護理師問退燒藥（第一優先：量完整 vital signs）→ p2 懷疑敗血症（抗生素，critical）→ p3 找感染源（影像）→ p4 阻塞需要引流（會診泌尿科，critical）→ p5 引流安排好之後。延誤到休克才會進 p6_shock（norepinephrine，critical、0 分），給了之後依進度回 p3、p4、p5。

滿分：PGY、R 130；Clerk 115。標準解法 100%。

## 檔案

| 位置 | 內容 |
|---|---|
| case.json | 病例資料（`status: draft`；`validate_case.py` 0 錯誤） |
| source/script.md | 劇本（當原始文件） |
| review.md | **待確認放最前面**（分「重要」「細節」，編號是流水號、沒有重排）、決定紀錄、引擎機制對照、劇本事實、劑量表、階段表、步驟表 |
| progress.md | 做到哪一步、測試現況、還要做的事、共用檔案要改的內容 |
| draft/ | 第 4 步草稿（已搬進 case.json，留作參考）：case_draft.json、notes.md（計算、補上和改掉的內容） |
| images/ | 超音波、CT、EKG 3 張、CXR（WebP）和 CREDITS.md |
| tests/parser_cases/fever_obstructive_pyelo.json | 比對器測試集（175 題） |
| tests/scenarios/fever_obstructive_pyelo_*.json | 劇本（47 份，說明見 tests/scenarios/README.md） |

## 待辦

- 你審核 review.md 第 1 節剩下的 63 條（先看「重要」26 條）
- 第 9 步試玩，卡住或出戲的輸入記下來
- 引擎、字庫問題（docs/review_fever_batch.md 5.1 節 B1–B7）要不要處理、怎麼處理
- 確認之後：`status` 改 `ready`、跑 `tools/build_catalog.py`、commit
