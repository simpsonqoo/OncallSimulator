# 規則引擎（規劃階段 2–3：比對器完成，病例引擎第一到四步完成）

在瀏覽器和命令列都能跑的純 JavaScript（ES module），不呼叫任何 AI，沒有外部套件。命令列用 macOS 內建的 JavaScriptCore（jsc）或 Node.js。

## 比對器（已完成，2026-12-11）

```js
import { buildLexicon } from "./lexicon.js";
import { parse } from "./parser.js";
const lex = buildLexicon({ orders, drugClasses, history, exam, functionWords, verbHints, offtopic }); // lexicon/ 的 JSON
parse("Ca glu 30 mL IV 10 分鐘推完", lex, { level, context: { pending }, caseData });
// → [{ kind: "order", id: "med_calcium_gluconate", dose: { value: 30, unit: "mL" }, route: "IV", rate: { minutes: 10 } }]
```

輸出格式和測試方式見 tests/parser_cases/README.md。測試：`python3 tools/run_parser_tests.py`

| 檔案 | 做什麼 |
|---|---|
| normalize.js | 全形轉半形、統一標點和空白；比對用的緊縮形式（小寫、中文字旁不留空白）；英數字邊界；編輯距離 |
| lexicon.js | 把字庫 JSON 整理成索引：所有寫法（醫囑、藥物種類、病史、理學檢查）、問句核心、要保護的寫法、打錯字用的英文寫法 |
| segment.js | 依分隔符號切段，保護 BUN/Cr、50% G/W、U/kg 這類寫法 |
| dose.js | 劑量（含單位換算：cc→mL、支→amp、單位→U）、途徑（含 IA 關節內）、速度、頻率（含 continuous：連續輸注、「200 mg/24h」）；括號裡的上限不算劑量 |
| culture.js | 血液培養分部位：同一句寫到周邊、Port-A／CVC 時決定開（或取消）哪幾項；沒寫部位只開周邊。放管路、從管路給藥、看 Port-A 不算抽血部位 |
| synovial.js | 關節液檢驗分開寫（「關節液送細胞數、Gram stain、培養、結晶」）、只回答項目；關節液的 WBC、glucose 不開成抽血；只說「培養」時反問；「膝蓋照個 X 光」「幫我準備穿刺」；Clerk 的「關節內類固醇」。看病例的 actions 有沒有 lab_synovial_*，其他病例只有講到關節液時才作用 |
| parser.js | 主程式：長的寫法優先、依劑量／動詞／整句類別解歧義、否定（前後都看，「要不要」不算）、條件句、查劑量、問句裡的藥名改問病史、症狀細節、簡短回答（靠 pending）、打錯字（要確認）、離題 |

比對器的判斷順序和安全規則：
- 問句裡的藥名不會變成醫囑（「有沒有吃 spironolactone」是問用藥）
- 否定詞寧寬勿窄：前面有否定詞、後面緊接否定詞、用「和／跟／、」列出的下一個藥都算否定
- 理學檢查也看否定（項目帶 `negated`，引擎回「好，先不做」，不算一件事）；病史不看，「有沒有」「沒有」容易誤判
- 整段只有「（先）等＋檢驗或檢查」是等待（wait）；後面還有「再…」是條件句；「不等 CBC，直接給…」照給
- 整段只是問數值（「血壓多少」「心跳」「血氧」「燒幾度」）等於量 vital signs：exam_topics 的 vitals 主題用 `questions_whole` 加 `as_order`。「血壓低，給 N/S」的「血壓低」是理由，不算
- 「觀察 Port-A 狀況」「Port-A 狀況如何」等於「看 Port-A」（`observeAsLook`），沒有要看的東西（「先觀察」）才是等待
- 只說「肛門」要反問看什麼（clarify_exam），不會當成前一個醫囑的途徑；「塞劑」「suppository」是 PR
- 反問途徑時（`context.pending` 的 asking 是 confirm、`kind` 是 wrong_route）回答「改口服」「改 IV」就換途徑
- 條件句（如果、的話、超過、PRN、「三分鐘後」）整段不執行，請使用者講清楚；「再給」單獨出現不算條件
- 打錯字模糊比對到的醫囑標 `confirm`，引擎要先跟使用者確認
- 聽不懂就回 unknown，不硬猜

## 病例引擎：核心（2026-12-11，階段 3 第一步）

**不需要任何 AI 或伺服器**：所有判斷都靠規則和字庫。這裡說的「API」是引擎提供給網頁呼叫的函式。

```js
import { DATA_FILES, buildContext, createSession, replay } from "./session.js";
// 呼叫的一方照 DATA_FILES 讀好 JSON（網頁用 fetch，命令列用 readFile），引擎本身不讀檔
const ctx = buildContext({ ...每個 DATA_FILES 的 JSON, caseData });
const s = createSession(ctx, { caseId: "hyperk_ckd4", mode: "teaching", level: "pgy", seed: 12345 });
const s2 = createSession(ctx, null, savedRecord);  // 從存下來的練習紀錄重播恢復（網頁重新整理後用）
s.opening;                                  // 護理師的第一句話
const t = s.send({ t: "text", text: "Ca glu" });   // → { state, events, trace }
s.send({ t: "text", text: "提示" });         // 提示、退回（按鈕或文字）由 session 處理，不放進輸入清單 → { state, events, trace: null, meta: "hint" }
s.hint();                                   // 提示按鈕：不改 state，紀錄寫進 meta_log
s.undo(1);                                  // 拿掉最後 1 筆輸入，從頭重播
replay(ctx, s.record);                      // → { state, opening, turns: [{ input, events, trace }] }
s.debrief();                                // 結果、分數、回饋（結束前呼叫等於「假設現在結束」）
```

### 練習紀錄（重播只用 inputs）

```json
{ "v": 1, "case": "hyperk_ckd4", "mode": "teaching", "level": "pgy", "seed": 12345,
  "inputs": [ {"t": "text", "text": "..."}, {"t": "choice", "ref": "img_ekg", "answer": "a"}, {"t": "button", "id": "dose_lookup", "target": "med_calcium_gluconate"}, {"t": "button", "id": "end"} ],
  "meta_log": [ {"op": "undo", "removed": [...], "at": 7}, {"op": "hint", "step": "img_ekg", "level": 1, "at": 0, "turn": 0, "phase": "p1_call", "max_level": 3, "label": "...", "text": "..."} ] }
```

`meta_log` 只記錄不重播：退回、提示紀錄都放這裡，所以退回不會抹掉它們。提示紀錄帶 label、text、max_level，介面重新整理後才畫得出來。按鈕：`reports`（看報告：`orders.releaseReports`，等得到的報告改成現在到期，不算一件事；分類在 `reportStatus`）、`dose_lookup`（查劑量）、`continue`（暫停後繼續）、`end`（結束，等於說「結束」；病例有診斷題而還沒寫過診斷時，先設追問 `{asking: "diagnosis", kind: "before_end"}`，下一則文字當診斷，記下後直接結束）；`hint`、`undo` 由 session 處理。決策點提問的回答是一般的輸入（`{t: "text"}` 或 `{t: "choice", ref: "decision:<階段>", answer}`），會重播。

### 輸出

- `events`（給介面）：`say`（speaker：nurse／patient／senior／family／exam／system）、`vitals`（values：HR、SBP、DBP、RR、SpO2、o2、BT；量 vital signs、問 vital signs、主動回報時送，給右邊欄）、`lab`（`flag`：依 ref 判斷 H／L，多個子項目時是物件）、`study`（image、report、choices；choices 不含正確答案，順序依種子打亂，每項有 `label`：依位置的 A、B、C，回答送 `id`）、`drug_card`、`ask`（引擎正在等的回答）、`choice_result`（正式模式不帶 `correct`，對錯留到回饋）、`pause`（教學模式 critical：reason、steps 或 findings、explanation、undo_keep）、`flag`（教學模式 major、minor：findings、label、explanation，major 附 undo_keep）、`end`（正式模式做錯事 critical 結束）；flag、pause、end 都有 `items: [{key, severity, label, explanation}]`。教學模式另外有 `hint`（step、label、level、max_level、text）、`decision`（phase、qtype、speaker、prompt、input: text／choice、choices 不含答案、順序和 label 同影像的 choices、trigger: mistake／before_end）、`decision_result`（via、recognized、correct、grade（first 類：correct／acceptable／wrong）或 hits／missed、feedback）、`explain`（source: action、ref、label、text）、`undo`（keep）
- `trace`（給劇本測試和之後的回饋時間軸）：比對器認出的項目、執行的醫囑和紀錄、病史和理學檢查用哪個主題回答、生效的排程、狀態變化、這一筆算幾件事、正在等什麼

### 狀態（純 JSON，見 state.js 的 initialState）

`vars`（病人狀態，病例的狀態路徑都相對於它；`initial_state.pending_labs` 不放進來）、`phase`、`n_actions`（做了幾件事）、`clock_min`（敘事時間）、`done`（每個醫囑每次執行的事實：劑量、劑量判斷、途徑、速度、missing、auto、confirmed）、`asked`、`waits`、`dose_lookups`、`class_only`、`scheduled`（after_actions、requires_with、報告）、`pending`／`pending_queue`、`choices`、`reply_counters`、`rng`、`ended`、`decision`（正在等回答的決策點提問）、`decisions`（回答過的）；評分：`findings`、`watches`、`order_pending`、`bonus_log`

### 檔案

| 檔案 | 做什麼 |
|---|---|
| session.js | 資料檔清單、buildContext、開場（pending_labs 排程、開場的提議）、重播、退回、createSession |
| step.js | 一筆輸入 → 新狀態：分派比對器的每個項目、追問沒回答時最後再問一次、排隊的追問、按鈕、選擇題 |
| state.js | 初始狀態、讀寫路徑、套用效果（`runEffects`：醫囑、rules、報告的 on_result 共用）、排程和到期、條件判斷（清單寫法和 `glucose < 250` 這種比較式）、問過了沒（`asked`） |
| answers.js | 病史（往上找）、理學檢查（父主題、讀狀態的主題）、檢驗（病例 → normal_labs）、影像（by_state） |
| orders.js | 醫囑流程：打錯字確認、alias、醫囑的前提（requires）、開場前已經送出的檢驗、危險醫囑反問、補齊欄位、劑量偏低和途徑錯誤反問、執行、到期處理（報告的 on_result） |
| levels.js | 各層級要追問或自動補哪些欄位、劑量換算和判斷、Clerk 的種類對應 |
| reply.js | 護理師回覆範本（lexicon/nurse_replies.json）的輪替和填值 |
| rng.js | 有種子的亂數（mulberry32） |
| phases.js | 階段轉換、延誤額度（相關程度 × 急迫程度）、額度用完的處理（escalation、正式模式結束、教學模式暫停；第一優先沒做完不換階段）、暫停後繼續 |
| steps.js | evaluation.steps 依層級套用 by_level、「做到了沒」的判斷（醫囑、病史、理學檢查、次數、頻率）、evaluation 裡出現的醫囑 |
| rules.js | 劇情事件（rules，含 offer 誘答）、結束條件（success、max_actions） |
| evaluation.js | 評分（做的當下）：禁忌、順序（逐條的 `same_message`：ok／in_order／not_ok；before 被 DC 時重新判斷）、搭配、追蹤、劑量、途徑、速度、醫囑不完整、只寫種類、額度用完、first_bonus；訊息結束時依模式結束、暫停、標示 |
| scoring.js | 評分（結束時）：必要步驟、at_end 禁忌、還沒到期的搭配和追蹤、診斷；結果、分數、滿分、debrief（純函式） |
| hints.js | 提示：照 hints.order 找目標、決定第幾層（純函式，不改 state） |
| decision.js | 決策點提問：什麼時候問、回答怎麼判斷、改成選擇題、講解 |

測試：`python3 tools/run_scenarios.py`（劇本格式見 tests/scenarios/README.md）

### 引擎的規則（2026-12-11 決定）

- **一件事**：每個真正執行的項目各算一件（醫囑、問病史、理學檢查、「等報告」）。追問、反問、聽不懂、否定、條件句、查劑量、選擇題不算
- 每做完一件事，馬上處理到期的排程，再處理同一則訊息的下一項
- **追問**：一次只問一個欄位，順序是劑量 → 途徑 → 速度；同一則訊息有兩個醫囑都要追問時排隊。追問還沒回答、使用者講了別的事：先處理新的事，最後再問一次；說「不要」「取消」才放棄。劑量偏低、途徑錯誤的反問回答「不要」，改成重新問劑量或途徑
- **DC、取消**（orders.js `discontinue`）：排隊中的追問拿掉；報告還沒回來的檢驗、影像取消（`done` → `discontinued`，相關的搭配、追蹤重新打開；順序規則的 before 被取消、after 已經做過 → 順序錯誤，evaluation.js `onDiscontinue`）；已經做完的回「收不回來」；沒開過回「先不用」。都不算一件事
- **各層級**：Clerk 自動補劑量和途徑；PGY 追問劑量，途徑只在 `route.matters` 時追問，否則用 `route.accept` 的第一個；R 追問劑量、途徑，`rate.required_for` 有 r 的藥追問速度。沒寫的欄位都記在 `missing`，扣不扣分由之後的 evaluation 決定
- **只講數字沒講單位**（「RI 10」「30」）：換算後落在 `accept_range` 的單位剛好一個才採用，否則請使用者講單位
- **檢驗**：開單當下取值（抽血的時候），報告依 turnaround 的事件數回來（`never` 不回來）；報告回來時套用 `on_result`。`repeat_result`：狀態還沒被處置改過（等於 `first_result`）時回它
- **影像**：`by_state` 依 `studies.<id>.state_key` 指定的狀態變數挑結果，沒寫就用 `ekg_state`
- `alias_of` 而且有自己的 reply（例如「緊急洗腎要先會診腎臟科，我幫你聯絡嗎？」）：當成確認，回答「好」才執行，兩個 id 都記為做過
- Clerk 的標準劑量：病例 `actions.<id>.dose.default`（`{value, unit}`）→ xlsx「預設劑量」欄 → 都沒有時回覆寫「標準劑量」
- 病例沒寫回覆時用 lexicon/nurse_replies.json 的通用句；「量 vital signs」直接報目前的生命徵象
- 護理師講醫囑名稱用 xlsx 的「口語名稱」（Kalimate、K、RI），沒填才用標準名稱

### 階段、延誤額度、劇情事件、結束（2026-12-11，階段 3 第二步）

一則訊息的處理順序：逐項處理（每做完一件事 → 到期的排程 → 階段轉換）→ 套用延誤 → 額度用完的處理 → rules → 階段轉換 → 結束條件 → 追問。

- **延誤**：當前階段還有第一優先沒做時，每件事依 `config/pacing.json` 的 weights 扣點。做到第一優先的那一件不扣；**同一則訊息做到了第一優先，整則訊息都不扣**（即使做完已經換到下一個階段）。扣點在訊息結束時才套用
- **相關程度**：醫囑看 pacing.free（vital signs、monitor、IV、EKG、所有 lab_）→ 階段的 focused → 病例 relevance 和 evaluation 裡出現的醫囑 → 其他算不急；病史、理學檢查看「問的主題」或「實際用來回答的主題」，有一個列在清單就算；「等報告」算不急
- **額度用完**：記一筆 exhaustion → 套用 escalation 的下一段（effects、護理師的話）→ 最後一段是 `outcome: failure` 就結束。第一優先是 critical 時，正式模式結束、教學模式暫停（pause 事件附 `undo_keep`：退回到這則訊息之前）；其他嚴重度在教學模式顯示 flag 事件。escalation 的 `when` 不成立時不套用病情變化（也不會失敗）。之後依 `return_to` 退回前面的階段，否則留在原階段、額度補滿
- **暫停中**：只接受「繼續」按鈕 `{t: "button", id: "continue"}`（額度補滿）或 session 的退回（`undoTo(pause.undo_keep)`）；不觸發 rules 和結束條件
- **rules**：每則訊息結束時檢查，`once` 預設只觸發一次，`modes` 限定模式。`offer`：護理師在提議某個醫囑（誘答），回答「好」就是開這個醫囑；講別的事提議就失效、不再問
- **成功**：`success.when` 成立，而且條件裡的醫囑排程中的效果都已生效（護理師說「K 降下來了」時病情要真的降了）→ 護理師問診斷，下一句話就是診斷的回答；之後可以繼續處理到說「結束」
- **max_actions**：做到上限就結束

### 評分和回饋（2026-12-11，階段 3 第三步）

規格見 docs/evaluation.md 第六節。重點：

- 一則訊息的處理順序變成：逐項處理（每做完一件事 → 到期的排程 → 階段轉換 → 搭配和追蹤的期限）→ 套用延誤 → **評分（確定順序錯誤、設定期限、依模式處理新的錯誤）** → rules → 階段轉換 → 結束條件 → 追問。第四步起：評分之後先檢查**決策點提問**（教學模式，做錯才問），有問的話 rules、結束條件等回答完才檢查
- 執行醫囑時（orders.execute 記完紀錄、套用效果之前）呼叫 `onExecute`；換階段前呼叫 `onPhaseLeave`（first_bonus）；額度用完時呼叫 `onDelayExhausted`
- 做錯事的 critical：正式模式 `ended.reason = "critical_action"`；教學模式 `paused.reason = "critical_action"`，「繼續」不補延誤額度
- `score()` 不改 state；劇本工具每份都檢查「算兩次結果一樣」

### 主動回報、點選醫囑、改醫囑、抽血（2026-12-11）

- **主動回報 vital signs**（step.js `autoVitals`）：這則訊息處理過程中 vital signs 變了，而且和 `state.vitals_reported`（護理師最後一次報的數值）不一樣，就在這則訊息的醫囑處理完、決策點提問之前報一次；排程效果的 `narrative` 放在開頭。兩種模式都有
- **點選醫囑**：輸入 `{t:"button", id:"order", targets:[醫囑 id]}`（介面的「檢驗、檢查」）。targets 直接當成比對器的 order 項目，走和打字一樣的 `handleItems`（件數、延誤、階段、評分）；決策點提問還沒回答時當成回答
- **改醫囑**：比對器在有「改成、換成、改用、改…」的段落裡，醫囑項目加 `modify: true`。執行過的醫囑回 `modify_done`，不再開一次；沒執行過照常
- **抽血沒講項目**：比對器整句沒認出任何東西、但有 `vague_lab` 功能詞時回 `{kind:"function", id:"vague_lab"}`，護理師問要抽哪些

### 提示、決策點提問、即時講解（2026-12-11，階段 3 第四步）

規格見 docs/modes.md（提示、即時講解）、docs/pacing.md 第五節（決策點提問）。

- **提示**不是重播的輸入：`session.send` 先用 `metaKind` 判斷（按鈕 hint／undo，或整句被比對器判斷成 hint_request、undo），提示交給 `hintFor`（純函式），紀錄寫進 meta_log；文字的「退回」等於 `undo(1)`，正式模式只回一句話。session 層的回覆用 `fixedReply`（不輪替），不能動到 state 的 rng 和輪替計數
- **決策點提問**：一則訊息的醫囑處理完、劇情事件之前呼叫 `maybeAsk`，**這次進入階段之後做錯了（`mistakeIn`：延誤累計扣到門檻（urgent 2 點、immediate 1 點）、或有 minor 以上的 finding）才問**（提問比 rules、結束條件優先，它們等回答完才檢查；護理師的追問含排隊中的、暫停都比提問優先），每筆輸入結束時也呼叫一次（暫停後選「繼續」在這裡問）；說「結束」時 `askBeforeEnd`：還有 required 步驟沒做、當前階段的題目還沒問過，先問、不結束；提問還沒回答時，step.js 把文字交給 `handleDecisionText`：只有功能詞（再說一次、查劑量、結束……）照常處理，其他一律是回答（`recognize` 把比對器的項目轉成 id，再對 accept／expected）。回答完才跑等著的 rules 和結束條件
- **即時講解**：orders.execute 第一次執行有 feedback 的醫囑時送 `explain`（看 `immediate_feedback`）
- **理學檢查父主題**：answers.answerExam 在病例沒有這個主題的答案時，合併病例有寫的子主題（`merged`），相關程度看子主題

### 發燒病例需要的機制（2026-12-12，fever_obstructive_pyelo、febrile_neutropenia、cppd_pseudogout、adrenal_crisis_steroid）

規格見 docs/schema_case.md、docs/evaluation.md 第四節、docs/pacing.md 第三節；測試是 tests/scenarios/hyperk_ckd4_mech_*.json（用 `case_patch` 在 hyperk_ckd4 上測）。不寫這些欄位時行為和原本一樣。

| 機制 | 欄位 | 行為 | 程式 |
|---|---|---|---|
| 理學檢查當做到 | `satisfied_by.asked` 寫 `exam:<主題>`；`any_done`、`done` 可以寫 `history:`、`exam:` | 跟條件寫法（`isDone`）一樣判斷問過、檢查過 | steps.js `stepSatisfied`；scoring.js `fixItems`（看正確做法改成做理學檢查） |
| 合併回答、`exam._covers` | `exam._covers: {主題: [子主題]}` | 理學檢查父主題合併子主題回答（`merged`）、`_covers` 涵蓋的子主題都算檢查過（評分、提示、條件）；`_covers` 不影響相關程度 | state.js `asked`；step.js 理學檢查記 `covers` |
| 開場的提議 | `opening.offer`（醫囑）、`opening.offer_class`（藥物種類） | 開場就設 offer 追問（同 rules 的 offer）：「好」＝開這個醫囑；直接下醫囑也算；「不要」取消；講別的事失效。種類：Clerk 對應 class_map，PGY、R 問是哪一個、不記「只寫種類」 | session.js `start`；step.js `handleItems`、`handleClass` |
| 開場前已經送出的檢驗 | `initial_state.pending_labs: [{id, due_actions, reorder_reply}]` | 開場取值、`due_actions` 件事後回來；期間再開同一項回 `reorder_reply`（沒寫時用 nurse_replies 的 `lab_already_pending`，字庫還沒有這個 key 時用內建的一句），不執行、不算一件事；可以取消；不算使用者做過 | session.js、orders.js（排程帶 `preordered`） |
| 病例內不會回來的檢驗 | `labs.<id>.turnaround: "never"` | 照樣執行、算一件事；排在永遠不會到的事件數（`NEVER_DUE`），右邊欄列「等報告」、可以 DC；回饋的 `pending_results` 列抽的時候的數值 | answers.js `labResult`、orders.js、scoring.js |
| 報告回來時改狀態、效果延後 | `labs.<id>.on_result`、`studies.<id>.on_result`（或 `by_state` 結果裡）；rules 的 `effects` 可以寫 `after_actions` | 醫囑、rules、on_result 的效果共用 `runEffects`：沒寫 after_actions 立即生效，有寫的排程（來源記成 `rule:<id>`、`result:<醫囑>`）。on_result 在報告事件之後套用，接著照常檢查階段轉換 | state.js `runEffects`、orders.js `processDue`、rules.js |
| 醫囑的前提 | `actions.<id>.requires: {when, reply}` | alias 解析之後、危險醫囑反問之前檢查；不成立就回 `reply`，不執行、不算一件事（trace 的 `blocked`） | orders.js `handleOrder` |
| 關節內途徑 | 途徑名稱 `IA` | 比對器認得「關節內」「關節腔內」「intra-articular」「IA」 | dose.js |
| 理學檢查依狀態回答 | `exam._by_state: {state_key, <主題>: {<狀態值>: 文字}}` | 目前狀態有列就用它，沒列用固定文字；合併回答的子主題也套用。asked 紀錄和 trace 記 `exam_state`（檢查當時的狀態值），右邊欄（web/chart.js）用它重畫當時的答案；trace 的 `by_state` 是實際用到依狀態文字的狀態值 | answers.js `answerExam`、`examStateValue`；step.js |
| 效果的 when | effects（醫囑、rules、on_result）每一項可以寫 `when` | 生效那一刻判斷：立即的看執行當下，延後的看到期時；不成立就不套用（trace 記 `skipped: "when"`） | state.js `runEffects`、orders.js `processDue` |
| 理學檢查觸發禁忌 | `evaluation.prohibited` 的 trigger 寫 `exam:<主題>` | 做完理學檢查時判斷（一般的禁忌在執行醫囑時判斷），嚴重度、by_level 和醫囑一樣 | evaluation.js `onExam`；step.js |
| 次數、頻率 | `satisfied_by.done_count: {id: N}`、`done_freq: {id: [頻率]}` | 至少執行 N 次；至少一次寫了清單裡的頻率（不分大小寫）。比對器新增 `continuous`（連續輸注、持續輸注、「mg/24h」；segment.js 不在「/24h」切段） | steps.js、dose.js、segment.js |

沒做的：`conditional` 步驟（用階段表達，docs/evaluation.md 第六節）。理由見 docs/decisions.md 2026-12-12。

### 還沒做

評分的 conditional、interval（等病例用到）。「為什麼」（why）護理師回「醫師，這要你判斷喔」（nurse_replies.json 的 `why`）

## 病例引擎：原本預計的檔案表

已完成的部分見上一節；matcher.js、context.js、drug_class.js 已經併進 parser.js，state 的效果排程在 state.js、醫囑流程另外拆成 orders.js、answers.js。

**重播式設計**：一次練習只存 `{病例 id, 模式, 層級, 隨機種子, 輸入清單}`，病人狀態永遠由重播輸入算出來。引擎必須是確定性的（相同輸入 → 相同結果）。詳見 docs/modes.md。

預計拆成這幾個檔案（比對器部分已經合併成上面的檔案）：

| 檔案 | 做什麼 | 階段 |
|---|---|---|
| normalize.js | 全形轉半形、大小寫、空白、連字號 | 2 |
| segment.js | 依 function_words.segment_separator 切段，保護 BUN/Cr 這類寫法 | 2 |
| matcher.js | 查 orders、history_topics、exam_topics。長的寫法先比對，打錯字用模糊比對 | 2 |
| dose.js | 抓數字、單位、途徑、速度；mg/kg 乘上病例體重；amp 換算 | 2 |
| drug_class.js | Clerk 層級：把「鈣劑」這類種類寫法對到病例的 class_map；太籠統的種類讓護理師反問 | 2 |
| levels.js | 讀 config/levels.json：缺劑量／途徑／速度時追問或記「醫囑不完整」、劑量錯誤的嚴重度、套用 evaluation 的 by_level | 3 |
| context.js | 否定、條件、簡短回答（結合護理師上一句） | 2 |
| state.js | 病人狀態、旗標、效果排程（after_actions）、敘事時鐘 | 3 |
| phases.js | 階段轉換、延誤額度計算（哪些事不扣額度）、escalation | 3 |
| decision.js | 教學模式的決策點提問（✅） | 3 |
| rules.js | 時間或條件觸發的事件 | 3 |
| reply.js | 從範本挑一句並填入數值 | 3 |
| scoring.js | checklist、順序限制、時間加分、debrief | 3 |
| session.js | 練習紀錄（輸入清單）、重播、退回 | 3 |
| modes.js | 讀 config/modes.json 和病例的 modes 覆寫；決定哪些規則、功能啟用 | 3 |
| evaluation.js | 依 docs/evaluation.md 檢查各類步驟、算嚴重度和分數；critical 時正式模式結束、教學模式暫停並算出可以退回的時間點 | 3 |
| hints.js | 依 hints.order 找下一步，管理三層提示（✅） | 3 |
| dose_lookup.js | 分辨查詢和醫囑；從 formulary.json 產生藥物卡，按體重換算 | 2–3 |
| autocomplete.js | PGY、R 的輸入框自動補齊（前綴比對、字母排序、注音組字中不啟動），見 docs/levels.md 第四節 | 4 |
| log.js | 記錄對不到的句子、重述配對、疑似聽錯，可以匯出 | 4 |

自動補齊和紀錄放在 web/（介面的一部分），見 web/README.md。
