# 工具

都只用 Python 標準函式庫，不需要安裝套件。在專案根目錄執行。

| 工具 | 用途 |
|---|---|
| `python3 tools/xlsx_to_json.py` | 同義詞表 xlsx → lexicon/orders.json、verb_hints.json。每次改完 xlsx 都要重跑 |
| `python3 tools/validate_case.py [病例 id]` | 檢查病例和字庫是否一致：醫囑 ID、病史和理學檢查問法有沒有重複或跟醫囑同義詞撞字、病史和理學檢查 key、evaluation 和 hints 的格式、meta 編號、舊格式殘留、圖片檔。不給 id 就檢查全部 |
| `python3 tools/check_parser_cases.py [檔名]` | 檢查比對器測試集（tests/parser_cases/）的格式和 ID，列出要等字庫補才能通過的題目 |
| `python3 tools/run_parser_tests.py [-v]` | 跑比對器測試集，算正確率、誤判率、否定句被當成給藥的次數。比對器是 JavaScript，這支工具會用 macOS 內建的 jsc 或 Node.js 來跑。`-v` 列出失敗題目的應該和實際結果 |
| `python3 tools/run_scenarios.py [-v] [劇本檔名]` | 跑病例引擎的劇本（tests/scenarios/），同時檢查重播和退回的結果一致。`-v` 逐步印出輸入、護理師回覆、檢驗、狀態變化 |
| `python3 tools/run_web_tests.py [-v] [劇本檔名]` | 網頁介面裡不碰 DOM 的部分（web/search.js、store.js、transcript.js、views.js）和引擎介面的測試，再把劇本從頭玩一次（教學、正式），檢查每個事件都畫得出來、存檔恢復後畫面一樣。`-v` 印出整串對話（純文字） |
| `python3 tools/run_browser_test.py [--shot 資料夾] [劇本檔名]` | 用 Chrome 無頭模式跑 tests/browser/play.html：真的 DOM，照劇本模擬打字、按 Enter、點按鈕，檢查和直接送給引擎的結果一樣。自己開、關伺服器。`--shot` 另外存練習畫面（手機 390 寬，用 tests/browser/phone.html 的 iframe 拍；820；1280）和回饋畫面的截圖。需要 Google Chrome |
| `python3 tools/build_catalog.py` | 從各病例的 meta 產生 cases/catalog.json（自己選、隨機抽用的病例清單） |

改了字庫或病例之後，validate_case 和 build_catalog 都跑一次；改了字庫、測試集或 engine/，再跑 check_parser_cases、run_parser_tests 和 run_scenarios；改了 engine/ 或 web/，再跑 run_web_tests 和 run_browser_test。
