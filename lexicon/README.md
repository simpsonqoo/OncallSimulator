# 共用字庫

所有病例共用。關鍵字只收一次，病例檔只填答案。

| 檔案 | 內容 | 怎麼改 | 狀態 |
|---|---|---|---|
| source/模擬值班醫囑同義詞表.xlsx | 醫囑同義詞表（285 項、1166 個寫法）和動詞提示。「口語名稱」欄是護理師回覆時的叫法（Kalimate、K、RI），沒填就用標準名稱 | **直接改這份** | 第一版；口語名稱填了 26 個，待審核 |
| orders.json | 從 xlsx 轉出的醫囑 | 不要手改，改 xlsx 後執行 `python3 tools/xlsx_to_json.py` | 自動產生 |
| verb_hints.json | 從 xlsx 轉出的動詞提示 | 同上 | 自動產生 |
| history_topics.json | 病史主題，85 個，分 9 組 | 直接改 | 主題已列好，問法（questions）待填 |
| exam_topics.json | 理學檢查主題，36 個，分 7 組 | 直接改 | 主題已列好，問法待填 |
| function_words.json | 否定、確認、條件、問句、切段等功能詞，以及提示、退回、查劑量三類操作詞 | 直接改 | 種子清單 |
| offtopic.json | 離題和惡意輸入的黑名單，以及固定回覆 | 直接改 | 種子清單 |
| normal_labs.json | 病例沒列出的檢驗要回的正常值，72 個檢驗 ID | 直接改 | ID 已列好，數值待填 |
| formulary.json | 劑量查詢用的藥物資料（規格、依適應症分列的劑量、腎功能調整、注意事項、來源），101 個 ID | 直接改，每個劑量都要附 source | hyperk_ckd4 用到的 10 個已填 |
| nurse_replies.json | 護理師通用回覆範本（沒聽懂、追問、反問、報告回來……），每種 2 到 3 種說法，引擎依種子輪替。病例 actions 的回覆優先 | 直接改，只放通用句 | 初版，待審核 |
| drug_classes.json | Clerk 層級用的藥物種類：63 類，涵蓋全部 101 個藥。`too_vague` 表示太籠統（例如「抗生素」），寫這個不算 | 直接改；members 只能用 orders.json 的 ID | 第一版，待審核 |

## 還要補的

- xlsx 加兩欄：**預設劑量**、**預設途徑**。轉換工具已經認得這兩個欄位名稱，加上去重跑就會進 orders.json
- statin 類等缺漏的藥（atorvastatin 已補，還沒歸到藥物種類）
- history_topics、exam_topics 的問法：每個主題 15 到 20 種，先用 AI 產生，你再審核（規劃階段 1）
- normal_labs 的數值

## ID 規則

| 前綴 | 類別 |
|---|---|
| med_ | 藥物 |
| lab_ | 檢驗 |
| img_ | 影像與檢查 |
| proc_ | 處置 |
| consult_ | 會診與通報 |
| nurse_ | 護理醫囑 |
| resp_ | 呼吸與給氧 |
| fluid_ | 輸液 |
| blood_ | 輸血 |

病史主題用點號分層，例如 `hpi.onset`、`ros.dyspnea`、`pmh.renal`。
`ros.X` 回答「有沒有」；`hpi.X` 回答症狀 X 的細節，病例可以自己新增。
