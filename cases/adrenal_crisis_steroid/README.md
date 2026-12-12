# adrenal_crisis_steroid：住院中發燒、低血壓，輸液後仍上不來

**編號**：13
**狀態**：第 0–3 步完成（劇本、依據、劑量表、臨床骨架），**等你審核 review.md 第 1 節「待確認」**。還沒有 case.json、沒有圖片
**原始文件**：source/script.md（沒有外部文件，作者自寫的劇本，使用者 2026-12-12 決定）
**教材**：《新內科住院醫師鐵則》第 1 章「發燒」鐵則 5：別忘記感染以外的發燒原因
**依據**：refs/adrenal_crisis/（ESE/ES 2024 類固醇引起之腎上腺功能不全指引、Endocrine Society 2016、Society for Endocrinology、SSC 2021；台灣：臺北市立聯合醫院藥訊 163 期、舒爾體爽仿單）

## 摘要

68 歲女性，RA 長期吃 prednisolone 10 mg/天。因缺鐵性貧血住院做胃鏡、大腸鏡，清腸兩次、禁食，入院醫囑把 prednisolone 跟 MTX 一起停掉。住院第 3 天晚上，護理師打來：發燒 38.4、血壓 84/50，N/S 500 mL 跑完還是上不來。

- 隱藏的重點：用藥史裡的長期類固醇、住院後沒有續開；低血鈉 127、低血糖 56（K 正常，次發性）；輕微泌尿道感染誘發
- 學習重點：想到感染以外的發燒原因；輸液反應差的低血壓要想到腎上腺危象；問用藥（藥物整合）；可以先抽 cortisol 但不等結果，立刻 hydrocortisone 100 mg IV，之後 200 mg/24h；矯正低血糖；同時抽培養、給經驗性抗生素；之後減量、會診內分泌科
- 陷阱：只加升壓劑；只當敗血症處理；等 cortisol 結果才給；口服 prednisolone

階段：p1 接到電話（第一優先：再給輸液）→ p2 輸液後仍低血壓（第一優先：hydrocortisone，critical）→ p3 類固醇已給（第一優先：抗生素）→ p4 後續處理。標準解法滿分 PGY、R 114，Clerk 95。

## 檔案

| 位置 | 內容 |
|---|---|
| source/script.md | 劇本（原始文件） |
| review.md | 待確認（32 條）、決定紀錄、原文件的事實、引擎機制對照、劑量表、階段表、步驟表、相關程度、標準解法分數 |
| progress.md | 做到哪一步、下一步、要合併到共用檔案的事、字庫要新增的項目 |

## 待辦

- 使用者審核 review.md 第 1 節
- 引擎：hydrocortisone 維持劑量的判定、cortisol 報告病例內不回來（review.md 待確認第 12、13 條；可以先用替代做法）
- 字庫：新醫囑 lab_acth、med_prednisolone、consult_endo；新病史主題 meds.steroid、meds.inpatient、ros.joint_pain；新理學檢查主題 joints、abdomen.cva；很多既有主題要補問法（progress.md）
- 第 4 步起：數值和答案、圖片、字庫、case.json、測試
