# 新增病例的流程

依 hyperk_ckd4（第一個病例，2026-12-07 到 12-12）的經驗整理。每一步列出要做什麼、產出、完成標準，以及**之前踩過的坑**（附出處，方便回頭查當初的理由）。

格式規格不在這裡重複：schema 見 docs/schema_case.md，階段見 docs/pacing.md，評分見 docs/evaluation.md，層級見 docs/levels.md。

## 開工要求（每個病例都一樣，使用者 2026-12-12）

**一個主線，沒有支線**
- 只處理主訴或異常狀況這一件事。寫骨架前先用一句話寫下主線，每個步驟都問：「不做這個，這件事會處理不好嗎？」
- 必須做的列必要，做了比較好的列建議（加分），答案是「不會」的就不列步驟、不提示、不提問，做了算中性
- 給了正確處置之後 1–2 件事就要看到效果，不要逼人找別的事做
- 寫一份「只做核心」的劇本：沒有空等、沒有被追問主線以外的事

**做法**
- 骨架確認之後（確認點 B），從第 4 步一路做到第 8 步，中間不停下來問。小問題用合理的預設做下去，記在 review.md 待確認，最後一起給使用者看
- 只有這幾種情況才停下來問：會改變已確認的評分或臨床內容、要改其他病例的臨床內容、建議做法行不通
- 開始前先跑一次全部工具當基準；做完 validate_case、check_parser_cases、run_parser_tests、run_scenarios、run_web_tests、run_browser_test 都要通過，其他病例不能退步。沒通過或沒跑的要明講
- 預期結果依 review.md 的骨架寫，不要照引擎輸出抄；三個層級的標準解法都要 100%
- 每個大步驟 commit 一次，只 commit 這個病例的檔案；使用者說了才 push
- 最後給：試玩清單、待確認條目、各工具的結果。status 維持 draft，使用者確認後才改 ready
- 額度快滿時：先 commit 做完的部分，把做到哪裡寫進 progress.md

## 總覽

| 步驟 | 內容 | 結束時 |
|---|---|---|
| 0 | 開工前檢查：環境、引擎機制夠不夠 | |
| 1 | 原始文件放進 source/，列出原文件的事實 | |
| 2 | 找依據（台灣＋國際），列劑量表 | **確認點 A**：劑量和台灣／國際的取捨 |
| 3 | 臨床骨架：階段、第一優先、惡化、步驟分類（只寫表格，不寫 JSON） | **確認點 B**：骨架 |
| 4 | 病人資料、數值、病史和理學檢查答案 | |
| 5 | 圖片（先選圖，再寫報告） | |
| 6 | 字庫：新的問法、醫囑、同義詞、藥物種類 | |
| 7 | 寫 case.json | |
| 8 | 測試：比對器測試集、劇本、示範參考、網頁測試 | **確認點 C**：review.md |
| 9 | 試玩、修正 | |
| 10 | 收尾：整理 review.md、README、進度表，status 改 ready | **確認點 D**：改成 ready |

照 CLAUDE.md「一次只做一兩步」：每個確認點停下來回報，等使用者確認再往下。確認點 A、B 最重要：hyperk_ckd4 很多返工是骨架寫成 JSON、劇本都寫好之後才改設計（例如第一優先沒做完不換階段、決策點提問改成做錯才問），每改一次就要重寫一批劇本。

---

## 0. 開工前檢查

**環境**（Windows 上踩過，2026-12-12 已處理）：
- `python3` 在 Windows 是 Microsoft Store 的捷徑，改用 `python`
- run_parser_tests、run_scenarios、run_web_tests 要 jsc（只有 macOS）或 Node.js。Windows 要裝 Node.js LTS；剛裝完要重開 VS Code，PATH 才找得到 `node`
- 工具的中文和 ✅ 輸出、Chrome 的位置都已經改成 Windows 也能用（decisions.md 2026-12-12）
- 先在 hyperk_ckd4 上把所有工具跑一次，確認全部通過，當作基準

**引擎機制夠不夠**：讀原始文件，列出這個病例需要的機制，對照引擎現在有的。
- 還沒實作的：`conditional`、`interval`（validate_case.py 會擋，decisions.md 2026-12-11）。`conditional` 先用階段表達（escalation／rules 設旗標 → `next` 進入新階段 → 第一優先 immediate、分數 0，docs/evaluation.md 第六節）
- 2026-12-12 為四個發燒病例補的機制（engine/README.md「發燒病例需要的機制」，欄位見 docs/schema_case.md）：
  - 步驟用理學檢查判斷做到（`satisfied_by.asked` 寫 `exam:<主題>`，`any_done`／`done` 可以寫 `history:`、`exam:`）；條件寫法本來就可以
  - 理學檢查父主題合併回答、`exam._covers` 都算檢查過子主題
  - 開場的提議：`opening.offer`（醫囑）、`opening.offer_class`（藥物種類）
  - 開場前已經送出的檢驗：`initial_state.pending_labs`；病例內不會回來的檢驗：`labs.<id>.turnaround: "never"`
  - 報告回來時的效果：`labs`／`studies` 的 `on_result`；rules 的 effects 可以寫 `after_actions`
  - 醫囑的前提：`actions.<id>.requires`（沒穿刺不能送關節液）
  - 途徑 `IA`（關節內）
  - 步驟看次數、頻率：`satisfied_by.done_count`、`done_freq`（比對器多了 `continuous`）
  - 理學檢查依狀態回答：`exam._by_state`（惡化時意識、四肢灌流改變）
  - 效果的 `when`：生效時判斷（休克時輸液的效果不同）
- 已經有的順序機制：順序規則逐條設定 `same_message`（`ok` 預設、`in_order`、`not_ok`），培養被 DC 等於沒抽（docs/evaluation.md 第六節，decisions.md 2026-12-12）。blood culture 再給抗生素一般用預設 `ok` 就好
- 可能需要的病例：ACLS（CPR 循環是 interval）、crypto_meningitis（腰椎穿刺前要不要 CT；culture 和抗生素的順序用順序規則）
- **需要新機制時，先當成獨立的一步做引擎**，用 hyperk_ckd4 的劇本確認沒有改壞，再回來轉病例。不要轉病例轉到一半順手改引擎

## 1. 原始文件

- 原始文件放進 `cases/<id>/source/`。**沒有原始文件不要開始**：病例要封閉，沒有原文件就沒辦法分辨哪些是補的。hyperk_ckd4 的 source/ 到現在還是空的（原文件留在 claude.ai 專案）
- 在 review.md 開頭列「原文件的事實」：數值、步驟、劑量、時間點、護理師台詞。之後每一個不在這張表裡的內容，都要記進 `authoring_notes.added_not_in_source` 和 review.md

## 2. 找依據、列劑量表

先找依據，再寫劑量。每個病例會用到的藥列成一張表：

| 藥 | 劑量 | 途徑 | 速度（高風險藥） | 院內規格（一支幾 mL） | 台灣依據 | 國際依據 | Clerk 的預設劑量 |
|---|---|---|---|---|---|---|---|

- 台灣的依據和國際指引都放進 `refs/<主題>/`，更新 refs/README.md
- **台灣的書面出處要先找**：hyperk_ckd4 的「calcium 1 amp」一開始是口令，沒有書面依據，事後才找到《臺灣藥學雜誌》（review.md 第 9 節）。找不到就在表上標「沒有書面出處」，讓使用者決定
- 院內規格（安瓿幾 mL、一包幾 g）會影響劑量換算，先問（hyperk_ckd4：D50W 20 mL、Kalimate 5 g，2026-12-11 才確認）
- 台灣常用和國際指引不同時，兩者都接受，`standard_note` 兩者都列（decisions.md「以台灣臨床現況為主」）
- 商品名要看台灣有沒有、健保有沒有給付（Lokelma 沒有健保給付，護理師要說明自費）
- 病例用到的每個藥都補進 lexicon/formulary.json，每個劑量附 source。沒來源就留空，在 review.md 列出（hyperk_ckd4 的 furosemide、KCl 到現在還沒填，validate_case.py 一直提醒）

**確認點 A**：劑量表和台灣／國際的取捨。確認後寫進 review.md 第 0 節（決定紀錄），跨病例的決定寫進 docs/decisions.md。

## 3. 臨床骨架（只寫表格）

先在 review.md 寫三張表，確認後才寫 JSON：

1. **階段表**：id、情境、urgency、第一優先、額度、escalation 每一段（病情、台詞、`when`）、轉換條件、決策點提問（題目、正確、可接受）
2. **步驟表**：每一步的類別（立即關鍵、必要、條件觸發、建議、中性、禁忌、不適當、順序、搭配、追蹤）、嚴重度、分數、`by_level`
3. **相關程度**：每個階段的 focused、病例的 relevant、刻意放的「不急」

要避開的坑：

| 坑 | 規則 | 出處 |
|---|---|---|
| 原文件用分鐘數（「15 分鐘後惡化」） | 全部換成階段和 `after_actions`。authoring_notes 也不要留分鐘數和舊的滿分（hyperk_ckd4 還留著「15、25、35 分鐘」「滿分 150」） | decisions.md「不計時」 |
| 額度用完被強制送進下一階段，總醫師問「EKG 出來了」但 EKG 根本沒做 | 第一優先沒做完不換階段；每個有第一優先的階段都要寫 escalation，最後一段通常是失敗 | decisions.md 2026-12-11；review.md 第 9 節 |
| escalation 不管已經做了什麼都套用 | 每段寫 `when`，已經處理的就不套用（例如已經給 calcium 就不會再心跳變慢） | 同上 |
| 惡化台詞提到還沒做的事（還沒接 monitor 就說「monitor 是 sine wave」） | 台詞只能講護理師當下看得到的東西 | review.md 第 9 節 |
| 惡化後再做 EKG，報告還是一開始的 HR 118 | 每個會改變 vital signs 的 escalation，都要有對應的檢查結果（`studies.by_state`）。hyperk_ckd4 這個問題還沒修 | review.md 第 9 節 |
| 誘答（「要不要先給 Kalimate 就好」）在不該出現的階段出現 | rules 的 `when` 要寫 `phase` | review.md 第 9 節 |
| 總醫師提醒和決策點提問重複 | 不要再寫「延誤時總醫師提醒」的 rules，決策點提問已經是做錯才問 | decisions.md 2026-12-11 |
| 決策點提問只有一個答案，合理但不完整的回答被判錯 | 每題想一下有沒有「可接受」的答案（hyperk_ckd4 p1：vital signs），附 `feedback_acceptable` 和依據 | decisions.md 2026-12-11 |
| 分數散在 actions、scoring、critical 三個地方 | 對錯和分數只寫在 evaluation | decisions.md |
| 標準解法拿不到 100% | 滿分只算必要的步驟；寫完骨架就用步驟表算一次標準解法的分數 | decisions.md「滿分」 |

**確認點 B**：三張表。

## 4. 病人資料和數值

| 坑 | 規則 | 出處 |
|---|---|---|
| 原文件的數值彼此對不上（Cr 2.0 卻寫 CKD 4、eGFR 約 20） | 算一次：eGFR、陰離子間隙、校正鈣、劑量換算（mg/kg）。對不上的改掉，記在 `changed_from_source` | review.md 第 1 節 |
| 異常值病例沒有解釋（Lactate 3.6） | 每個異常值都要有原因；刻意放的誘答要在 review.md 寫明 | review.md 第 0 節 |
| 學生合理會開的檢驗只回「在正常範圍內」（troponin） | 學生可能開的檢驗都寫數值，正常也寫 | review.md 第 11 節 |
| 開場就講出症狀 | 開場只講護理師打電話的理由（危急值、vital signs 異常），症狀要自己問 | review.md 第 11 節 |
| 護理師稱呼使用者「學長」 | 一律稱「醫師」；「學長」只用來指總醫師 | decisions.md 2026-12-11 |
| 一個答案裡放了兩個主題的資訊（肌力的答案裡有反射） | 一個主題一個事實；另一半移到自己的主題 | review.md 第 8 節 |
| 父主題的答案已經講到評分用的子主題，問了卻還算沒問 | 寫 `history._covers` | review.md 第 11 節 |
| 籠統的問法把評分步驟的答案送出去 | 父主題的答案不要包含要評分的子主題（例如「病史」不合併用藥） | decisions.md 2026-12-11 |
| 病人資料列透露病史或診斷 | `patient.admission_dx`（入院診斷）會顯示：只寫這次住院的問題，不寫過去病史和值班時才發生的診斷；本身會洩漏答案時改用症狀描述。`admission_reason` 不顯示 | decisions.md 2026-12-12 |
| `chief_complaint` 透露診斷 | 用 opening 裡的字（「K 7.1 危急值」），不寫診斷 | docs/case_selection.md |

## 5. 圖片

**先選圖，再寫報告**。hyperk_ckd4 是先寫報告再找圖，結果三張對不上：EKG 的 QRS 只是輕度增寬、CXR 是 21 歲女性、惡化的 EKG 心跳 150 但病例是 42（review.md 第 4 節）。

- 每張圖核對：心跳、節律、年齡、性別、病例設定的變化有沒有在圖上
- 報告照圖寫；圖跟病例不合又找不到更合適的，就不要接上
- 病例每個狀態（含 escalation）都要有對應的圖或報告
- 只下載會用到的圖（validate_case.py 會提醒沒用到的圖）
- 來源和授權寫在 images/CREDITS.md（優先用 Wikimedia Commons 的 CC 或 public domain 圖片）
- **檔名不能透露內容**：用 `ekg_1.webp`、`cxr_1.webp` 這類名稱，不要寫診斷或數值（不要 `ekg_initial_k7.jpg`）。網站已經部署，圖片網址看得到檔名（decisions.md 2026-12-12）
- **格式一律 WebP**：照片（EKG、X 光）品質 90，線條圖、示意圖無損。轉完打開看一次，確認 EKG 的波形還看得清楚。CREDITS.md 的「修改」欄註明「轉成 WebP」（CC BY-SA 的修改要記）

## 6. 字庫（先改字庫，再寫病例）

- 病例要用到、但還沒有問法的病史、理學檢查主題，先在 lexicon/ 補問法。docs/PLAN.md 階段 1 列了已知缺的：ros.abdominal_pain、hpi.radiation、consciousness、extremities.perfusion、extremities.pulse、chest.inspection、neuro.reflex、diet.intake
- 新醫囑：先加到 lexicon/source/ 的 xlsx，再執行 `python tools/xlsx_to_json.py`（不要手動改 orders.json）
- 新的寫法要檢查跟現有寫法撞字：問法 vs 醫囑同義詞（consult_allergy 的「allergy」、單獨的「GCS」），檢驗 vs 藥名（「calcium」）
- 藥物種類的名稱（利尿劑、PPI、抗生素）只放 drug_classes.json，不放進個別藥的同義詞
- 停藥的對象要寫 `aliases`（「停用 NSAID」要停 ibuprofen）
- 護理師回覆裡的途徑用 `{route}`，不要寫死「IV」
- 改完跑 `check_parser_cases.py`、`run_parser_tests.py`，**hyperk_ckd4 原本的題目要全部還是對的**

## 7. 寫 case.json

- 從 `cases/_template/case.json` 複製
- meta：number（照 cases/README.md 的編號，給了就不改）、chief_complaint、reveal_label、status `draft`
- Clerk：`levels.clerk.class_map` 指定每個種類對應的藥；決定 `must_name`（救命藥要寫藥名）
- 有替代做法的步驟用 `hints.done_when` 寫狀態條件（calcium chloride 也算穩定心肌）
- 決策點提問的 choices 用 `{id, text, correct}`。選項順序由引擎依種子打亂，畫面上的 A、B、C 依位置重編（decisions.md 2026-12-12），寫病例時不用刻意分散正確答案的位置。**講解和提示不要寫「選 A」這類代號**，因為每次顯示的代號不同；要指選項就寫內容。影像判讀的 choices 也一樣
- 所有補上的內容 → `authoring_notes.added_not_in_source` 和 review.md
- 跑 `python -X utf8 tools/validate_case.py <id>` 和 `python -X utf8 tools/build_catalog.py`

## 8. 測試

| 測試 | 內容 |
|---|---|
| tests/parser_cases/\<id\>.json | 這個病例的醫囑和問法的各種寫法：縮寫、中英夾雜、打錯字、否定、條件句、一句多個醫囑、藥物種類（Clerk）、停藥別名 |
| tests/scenarios/ | 標準解法（每個開放的層級）；每個立即關鍵步驟延誤到失敗（教學、正式各一）；每個禁忌；順序、搭配、追蹤各一；誘答（中了、沒理會）；`levels_same`；決策點提問答對、可接受、答錯 |
| debrief.demo | 示範參考，每個開放的層級都要通過、沒有錯誤、總醫師不提問（run_scenarios.py 會檢查） |
| 網頁 | run_web_tests.py、run_browser_test.py（要 Chrome） |

全部通過、hyperk_ckd4 的劇本也還是全部通過，才算完成。

**寫測試時的坑**（病例 10，2026-12-12）：
- 網頁測試、瀏覽器測試、比對器測試的預設清單是寫死的：新病例要把劇本加進 `tools/run_web_tests.py`、`tools/run_browser_test.py` 的預設清單，比對器測試集加進 `tests/run_parser_tests.mjs`，否則不會跑
- 教學模式第一次扣額度後，**下一則文字是總醫師提問的回答**（不執行、不算一件事）；成功條件達成後，下一則文字是診斷的回答；寫劇本要先回答
- 一則訊息裡，報告回來的那一項之後的項目，用新階段的 focused 判斷（上一階段的 focused 不再適用）
- escalation 的段數在同一個階段內累計，離開再回來不重來；這個階段的 `when` 不成立就略過那一段（段數仍然前進）
- 預期結果依骨架寫，不要照引擎輸出抄；測試不過時先判斷是劇本寫錯、case.json 和骨架不符、還是引擎問題（引擎問題不要改 engine/，記下重現的輸入）


**確認點 C**：review.md（見第 10 步的格式）。

## 9. 試玩

hyperk_ckd4 第 11 節的修正幾乎都是試玩才發現的（「停用NSAID」沒停藥、「症狀」聽不懂、troponin 沒數值、已經會診又重新會診）。所以：
- 使用者玩教學、正式模式，每個開放的層級至少一次，故意亂做一次
- 卡住或出戲的地方記下來，修完把那段輸入寫成劇本（像 `hyperk_ckd4_playtest_1211.json`），之後改字庫或引擎才不會又壞掉
- 試玩發現的是引擎或字庫的問題時，記進 decisions.md，因為會影響所有病例

## 10. 收尾

**review.md 的格式**：hyperk_ckd4 的 review.md 寫到 464 行，已決定和待確認的混在一起（第 2 節還有已經在第 0 節決定的 ⚠️、有兩個第 10 節），很難看出還剩什麼要確認。新病例改成：

1. **待確認**（放最前面，逐條編號，確認後移走）
2. 決定紀錄（項目、決定、依據）
3. 原文件的事實、補上的內容、改掉的內容
4. 劑量表、階段表、步驟表

**最後要更新**：
- `cases/<id>/README.md` 的待辦（hyperk_ckd4 的待辦還寫著院內規格沒定，實際上已經定了）
- cases/README.md 的進度表、docs/PLAN.md
- 使用者確認 review.md 之後，status 改 `ready`，跑 build_catalog.py
- commit

---

## 已經定好、新病例直接照做的預設

這些在 hyperk_ckd4 已經討論過，新病例不用再問：

- 台灣臨床為主，國際指引也算對；Clerk 的預設劑量用台灣常用劑量
- 護理師稱呼使用者「醫師」
- 開場只講打電話的理由，症狀要自己問
- 只處理主訴的問題：無關的共病、通報、通知家屬、I/O 等雜項不列步驟（decisions.md 2026-12-12）
- 診斷答案只用當晚知道的資料，不放還沒回來的培養結果
- 診斷由兩個概念組成時用 `accepted_all` 分組（嗜中性球低下＋發燒），不要只列幾種固定寫法
- 找感染源這類檢查，要想值班醫師真的會不會做：沒症狀時先問就算，不要把很少人做的檢查列必要
- 好轉之後護理師問還有沒有要處理的，說「結束」時才問診斷，不要好轉就問（decisions.md 2026-12-12；範例：病例 11 的 `endpoints.success`）
- 第一優先沒做完不換階段；惡化寫在 escalation
- 決策點提問做錯才問，每個階段最多一次。題目只寫那時一定已經知道的資料，不要透露學生可能還沒問的（意識、平常的血壓）
- 幾秒鐘的床邊確認（症狀、意識、灌流、身上管路、過去病史、回答護理師的問題）列進每個 urgent 階段的 focused
- 對錯和分數只寫在 evaluation；滿分自動算，建議步驟是額外加分
- vital signs、monitor、IV、抽血、EKG 不扣額度
- 「緊急透析」這類處置的說法等於會診，不用再反問（看病例情境，相同的就照做）
- 會診已經聯絡過，再下一次先問要不要再聯絡（引擎已經處理）
