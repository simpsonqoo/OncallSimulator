# febrile_neutropenia：化療後第 10 天發燒，CBC 還沒出來

**編號**：11
**狀態**：第 0–6 步完成（劇本、依據、骨架、數值、CXR、字庫）。review.md 第 35–42 條已確認照建議做；下一步先修引擎（第 35–41 條），再做第 7 步 case.json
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
- 從頭到腳找感染源（Port-A、口腔黏膜、肛門周圍外觀）；MASCC 風險分層
- 延誤會惡化成敗血性休克

## 檔案

| 位置 | 內容 |
|---|---|
| source/script.md | 劇本（原始文件） |
| draft/ | 第 4 步草稿：case_draft.json（數值、問答）、notes.md（計算、狀態表、第 7 步注意事項） |
| images/ | cxr_1.webp、CREDITS.md |
| review.md | 待確認（第 35–42 條）、決定紀錄、原文件的事實、劑量表、階段表、步驟表、相關程度 |
| progress.md | 做到哪一步、下一步、字庫加了什麼 |
| tests/parser_cases/febrile_neutropenia.json | 比對器測試集 175 題（在專案根目錄的 tests/） |

## 待辦

- 引擎問題（review.md 第 35、36 條）要在第 8 步之前修好
- 第 7 步 case.json、第 8 步測試、試玩
