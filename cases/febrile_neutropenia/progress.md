# 進度：febrile_neutropenia（編號 11）

接手的人先讀這份、review.md。流程照 docs/new_case.md。

## 做到哪一步

| 步驟 | 狀態 | 產出 |
|---|---|---|
| 0–3 劇本、依據、骨架 | 完成，使用者 2026-12-12 確認 | source/script.md、refs/febrile_neutropenia/、review.md 第二、四節 |
| 4 病人資料和數值 | 完成，使用者 2026-12-12 確認 | draft/（已搬進 case.json，留作參考） |
| 5 圖片 | 完成，使用者 2026-12-12 確認 | images/cxr_1.webp、images/CREDITS.md |
| 6 字庫 | 完成（2026-12-12） | lexicon/、tests/parser_cases/febrile_neutropenia.json |
| 比對器（review.md 第 35–41 條） | 完成（2026-12-12） | engine/culture.js、parser.js、dose.js、step.js |
| 7 case.json | 完成（2026-12-12），`status: draft` | case.json |
| 8 測試 | 完成（2026-12-12） | tests/scenarios/febrile_neutropenia_*.json 41 份、比對器 245 題 |
| 9 試玩 | 先當作沒問題（使用者 2026-12-12）；之後實際玩到問題再修，清單在下面 | |
| 10 收尾 | 文件已更新；等 review.md 第 43–60 條確認，再把 status 改 `ready` | |

## 測試現況（2026-12-12）

| 工具 | 結果 |
|---|---|
| validate_case.py | 0 個錯誤；提醒多半是 formulary 沒填的藥 |
| run_parser_tests.py | 738/738（病例 11 是 245 題） |
| run_scenarios.py | 147/147 |
| run_web_tests.py | 163/163 |
| run_browser_test.py | 全部通過 |

標準解法：PGY 78/78、R 81/81、Clerk 70/70，都是 100%。

## 試玩回報（2026-12-12）

三個都修好了，寫成劇本 `febrile_neutropenia_playtest_1212.json`：「嗜中性球低下造成的發燒」判錯、「觀察port-A狀況」當成等待、看肛門列為必要不合實際。

修改時**自行測試**另外發現（不是使用者回報）：「意識狀態」「血壓多少」「心跳」「血氧」「燒幾度」聽不懂，要寫 GCS、vital signs。已補，所有病例適用；劇本 `febrile_neutropenia_ask_vitals.json`。

## 試玩清單

開 http://localhost:8000/web/ ，選病例 11。分數是照下面的寫法、其他步驟都照標準解法時的結果。

標準解法（PGY）：「病人化療第幾天？有沒有過敏？看一下 Port-A」→「周邊血液培養一套、Port-A 血液培養一套、BUN、Cr、肝功能、lactate，cefepime 2 g IV q8h」→「看口腔黏膜、肛門會不會痛、聽呼吸音、CXR、尿液常規、尿液培養」→「結束」→ 診斷。

病例只處理發燒這一件事（使用者 2026-12-12）。只做核心也可以：問化療、看 Port-A → 兩套培養＋cefepime → 看口腔、聽呼吸音 → 結束、診斷，PGY、Clerk 都是 100%，R 少抽 Cr 是 96%。

| 順序 | 走法 | 層級、模式 | 特別看什麼 |
|---|---|---|---|
| 1 | 不看標準解法，照平常值班的習慣打 | PGY 教學 | 聽不懂或答非所問的句子；CBC 在第 4 件事後回來的時機自不自然；自己習慣的診斷寫法算不算對（第 43 條） |
| 2 | 先打「等 CBC」，再照標準解法 | PGY 正式 | 應該是 87%、通過，沒有第一時間的加分。順便試「等 CBC 出來再說」「先觀察」，看哪些該算延誤（第 44 條） |
| 3 | 一直等：「等 CBC」「等報告」，暫停後按「繼續」，再等到休克，才給抗生素和輸液 | PGY 教學 | 唯一看得到休克的走法。惡化的台詞和數值；決策點提問的講解；休克後加 vancomycin 不該被標錯；結果是未通過 |
| 4 | 休克時先輸液、抗生素最後才給 | PGY 教學 | 病情停住不變合不合理（第 45 條） |
| 5 | 抗生素用 ceftriaxone，燒不退之後換 cefepime | PGY 正式 | 「燒不退」的回報有沒有提示到該換藥；換了是 100%，不換是 87%、待加強 |
| 6 | 加 vancomycin 1 g IV | R 正式，再用 PGY 玩一次 | R 扣 5 分、待加強；PGY 只提醒、0 分。回饋的說明夠不夠清楚 |
| 7 | 先給 cefepime，下一則才抽培養 | R 正式 | 扣 10 分；回饋有沒有講清楚為什麼 |
| 8 | 故意亂做：肛門指診、量肛溫、acetaminophen 塞劑、ketorolac | PGY 正式 | 護理師的反問；回答「好」「改口服」「不要」各試一次（第 49 條） |
| 9 | 只寫種類：「抗綠膿桿菌抗生素」「廣效抗生素」「退燒藥」 | Clerk 正式 | 對到的藥合不合理；Clerk 必要步驟比較少，回饋難度適不適中 |
| 10 | 只做核心就說「結束」 | PGY 教學 | 會不會覺得還有別的事要做；好轉的時機會不會太快 |
| 11 | 每一步都先按「提示」 | PGY 教學 | 三層提示會不會太早講出答案 |

血液培養的寫法多換幾種（「兩套，一套周邊一套 Port-A」「B/C x2」「從 Port-A 也抽一套」），看開出來的和想的一不一樣。

卡住的地方：在練習畫面停下來，把那一句和前一句記下來就好。修完會把那段寫成劇本。

## 下一步

1. 使用者：看 review.md 第 43–60 條；有空再試玩
2. 照結果修，把卡住的輸入寫成劇本
3. Open-i 恢復後，核對 CXR2093 的授權頁（images/CREDITS.md）
4. status 改 `ready`，跑 build_catalog.py

環境：Windows，用 `python -X utf8`；Node 在 C:\Program Files\nodejs（bash 要先加進 PATH）。

## 第 6 步留下的字庫決定

- **口腔、喉嚨的問法從 `heent` 移到 `heent.oral`**（同一個寫法只能屬於一個主題）。病例 10 沒有 heent.oral，會用 heent 的答案
- 單獨打「Port-A」當成看 Port-A 部位
- 單獨的「HIV」仍然是開檢驗，問病史要寫「有沒有 HIV」
- 「白血球生成素」是藥也是種類，比對器當成 med_gcsf，class_map 的 cls_gcsf 用不到
- pip-tazo、meropenem 的仿單沒有「嗜中性球低下發燒」這個適應症，formulary 的 source 有寫明
- med_ceftazidime、med_teicoplanin、med_gcsf、med_vancomycin 在 formulary 沒有出處，留「待填」

## 注意事項

- 不計時：劇本和 case.json 都不寫分鐘數
- s_fluid 一定要 0 分（沒進 p3_shock 的人也會算進滿分）；first_bonus 只放 p1
- 護理師稱呼「醫師」；開場只講打電話的理由，不講病房
- 決策點提問的講解不要寫「選 A」；圖片檔名不透露內容
