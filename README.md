# 模擬值班

自由輸入的值班模擬：使用者用打字的方式下醫囑、問病史，由護理師回覆。整個系統靠規則運作，不需要 AI，也不需要登入，可以離線使用。

有兩種模式（規格見 docs/modes.md）：
- **教學模式**：可以要提示、退回上一步
- **正式模式**：一次跑完再給回饋，關鍵步驟沒做到就結束
- 兩種模式都可以查劑量

選病例可以自己選（預設只看到編號，可以切換顯示診斷），也可以隨機抽（見 docs/case_selection.md）。
分三個層級：Clerk 寫藥的種類就可以，PGY 要寫藥名（有自動補齊），R 以上要寫藥名、劑量、途徑（見 docs/levels.md）。
步驟分類與評分見 docs/evaluation.md。不計時：時機用「階段＋延誤額度」判斷，見 docs/pacing.md。

整體規劃：docs/PLAN.md

## 資料夾

```
模擬病例/
├── docs/         規劃、決定紀錄、病例格式說明、模式規格
├── config/       引擎設定：練習模式、步驟嚴重度、選病例方式、延誤額度、層級
├── lexicon/      共用字庫：醫囑同義詞、病史主題、理學檢查主題、功能詞、離題清單、正常值、藥物劑量資料、藥物種類
│   └── source/   同義詞表 xlsx（人工編輯這一份）
├── cases/        每個病例一個資料夾，catalog.json 是自動產生的病例清單
│   └── _template/ 新病例範本
├── refs/         參考指引，依主題分類
├── tests/        真實對話紀錄、比對器測試題、病例劇本
├── engine/       規則引擎（比對器完成；病例引擎尚未開始）
├── web/          網頁介面（第一步完成；python3 -m http.server 後開 http://localhost:8000/web/）
└── tools/        轉換和檢查工具
```

## 新東西放哪裡

| 東西 | 放哪裡 |
|---|---|
| 原始病例文件 | cases/<病例 id>/source/ |
| 病例用的圖片 | cases/<病例 id>/images/，並在同一個資料夾的 CREDITS.md 記錄來源 |
| 參考指引 | refs/<主題>/，並更新 refs/README.md |
| 新的同義詞、新的藥 | lexicon/source/ 的 xlsx，改完執行 `python3 tools/xlsx_to_json.py` |
| 病史或理學檢查的問法 | lexicon/history_topics.json、exam_topics.json 的 questions |
| 對話紀錄（drcharming、試玩） | tests/transcripts/ |
| 藥物劑量資料（劑量查詢用） | lexicon/formulary.json，每筆附來源 |
| 藥物種類（Clerk 層級用） | lexicon/drug_classes.json |
| 新決定 | docs/decisions.md |

## 常用指令

```
python3 tools/xlsx_to_json.py      # 同義詞表轉 JSON
python3 tools/validate_case.py     # 檢查所有病例
python3 tools/build_catalog.py     # 產生病例清單 cases/catalog.json
python3 tools/check_parser_cases.py  # 檢查比對器測試集的格式
python3 tools/run_parser_tests.py    # 跑比對器測試，看正確率和誤判率
```
