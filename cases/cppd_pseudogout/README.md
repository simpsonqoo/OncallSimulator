# cppd_pseudogout：住院中新發燒，CXR 沒變化

**編號**：12
**狀態**：`draft`。第 0–8 步完成（case.json、測試）；**等你試玩、審核 review.md 第 27–42 條**
**原始文件**：source/script.md，作者自寫的劇本（2026-12-12，使用者審核通過），沒有外部原始文件
**教材**：《新內科住院醫師鐵則》第 1 章「發燒」鐵則 3、4、5（只在文件引用，PDF 不放進專案）
**依據**：refs/cppd/README.md

## 病例摘要

82 歲女性，HFrEF、CKD 3b、雙膝退化性關節炎，因肺炎合併心衰竭惡化住院第 5 天，已改善。夜班護理師打來：發燒 38.6 度、今天 CXR 沒變化，問要不要升級抗生素。病人不會主動說的是右膝紅、熱、腫、活動痛，要問關節或從頭到腳檢查才會發現。

學習重點：
- 住院中新發燒先從頭到腳找原因，想到院內發燒 7D，不要直接升級抗生素
- 一個紅熱腫的關節要先排除化膿性關節炎：抽血液培養、關節穿刺（細胞數、Gram stain、培養、結晶）；結晶和感染可以同時存在
- 膝 X 光 chondrocalcinosis 支持 CPPD
- 治療考慮共病：心衰竭和 CKD 不適合 NSAID；CrCl < 30 加上 clarithromycin，colchicine 是禁忌；用短期類固醇（Gram stain 陰性後也可以關節內注射）

## 階段

p1 新發燒（第一優先：從頭到腳檢查找到右膝，major）→ p2 右膝紅熱腫（第一優先：關節穿刺，critical）→ Gram stain 回來 → p3 消炎 → 好轉 → 說「結束」時問診斷。

滿分：PGY、R 120、Clerk 115。標準解法和只做核心都是 100%。

## 檔案

| 位置 | 內容 |
|---|---|
| case.json | 病例資料（`status: draft`；`validate_case.py` 0 個錯誤） |
| source/script.md | 劇本（原始文件） |
| images/ | xray_1.webp（膝 X 光）、micro_1.webp（關節液結晶）、CREDITS.md |
| review.md | 待確認（第 27–42 條，放最前面）、決定紀錄（含已確認的第 1–26 條）、劇本的事實、骨架、劑量表 |
| progress.md | 做到哪一步、測試現況、**試玩清單**、字庫的決定 |
| tests/parser_cases/cppd_pseudogout.json | 比對器測試集 291 題（在專案根目錄的 tests/） |
| tests/scenarios/cppd_pseudogout_*.json | 劇本 50 份（說明見 tests/scenarios/README.md） |

## 待辦

- 使用者看 review.md 第 27–42 條（先看「重要」5 條），試玩（清單在 progress.md）
- 確認之後：`status` 改 `ready`、跑 `tools/build_catalog.py`
