# febrile_neutropenia：化療後第 10 天發燒，CBC 還沒出來

**編號**：11
**狀態**：`draft`。第 0–8 步完成（case.json、測試）；試玩先當作沒問題（使用者 2026-12-12）；review.md 第 43–60 條待確認
**原始文件**：source/script.md，作者自寫的劇本（2026-12-12），沒有外部原始文件
**教材**：《新內科住院醫師鐵則》第 1 章「發燒」（只引用概念，沒用書中的練習病例）
**依據**：refs/febrile_neutropenia/（IDSA 2010、ASCO/IDSA 2018、SSC 2021、台灣資料、FDA 仿單；摘錄見該資料夾的 README.md）

## 病例摘要

58 歲女性，DLBCL 第一次 R-CHOP 後第 10 天，有右前胸 Port-A。護理師打來：發燒 38.3，傍晚抽的 CBC 還沒出來，問怎麼處理。病人看起來還好、血壓正常。

學習重點：
- 不等 CBC，化療後的發燒當成嗜中性球低下發燒處理
- 先抽血液培養（周邊、Port-A 各一套），盡快給抗綠膿桿菌的 β-lactam（cefepime、piperacillin/tazobactam；meropenem 看情況）
- 不做肛門指診、不量肛溫、不用塞劑
- vancomycin 只在有適應症時加
- 從頭到腳找感染源（Port-A、口腔黏膜；肛門先問會不會痛）
- 延誤會惡化成敗血性休克

## 階段

p1 護理師打來說發燒（第一優先：抗生素，critical）→ p2 找感染源、等抗生素生效 → 說「結束」時問診斷。延誤到休克、給了抗生素但還沒輸液時，先進 p3_shock（輸液，0 分）再回 p2；休克只有教學模式「繼續」之後才會出現。

滿分：PGY 78、R 81、Clerk 70。標準解法都是 100%。

## 檔案

| 位置 | 內容 |
|---|---|
| case.json | 病例資料（`status: draft`；`validate_case.py` 0 個錯誤） |
| source/script.md | 劇本（原始文件） |
| draft/ | 第 4 步草稿（已搬進 case.json，留作參考）：case_draft.json（數值、問答）、notes.md（計算、狀態表） |
| images/ | cxr_1.webp、CREDITS.md |
| review.md | 待確認（第 43–60 條，放最前面）、決定紀錄、原文件的事實、劑量表、階段表、步驟表、相關程度 |
| progress.md | 做到哪一步、測試現況、**試玩清單**、字庫的決定 |
| tests/parser_cases/febrile_neutropenia.json | 比對器測試集 245 題（在專案根目錄的 tests/） |
| tests/scenarios/febrile_neutropenia_*.json | 劇本 41 份（說明見 tests/scenarios/README.md） |

## 待辦

- 使用者看 review.md 第 43–60 條（先看「重要」8 條）
- 有空再試玩（清單在 progress.md），玩到問題再修
- Open-i 恢復後核對 CXR 的授權頁（images/CREDITS.md）
- 確認之後：`status` 改 `ready`、跑 `tools/build_catalog.py`
