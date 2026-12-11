# 病例 JSON 格式（v0.1）

範例：cases/hyperk_ckd4/case.json
空白範本：cases/_template/case.json
檢查工具：`python3 tools/validate_case.py <病例 id>`

格式參考了 MedBiquitous 虛擬病人標準（病人資料、媒體、使用者能做什麼、資料什麼時候看得到、流程），以及 Full Code、Body Interact、drcharming 的設計。

## 原則

- **病例是封閉的**：學生只能看到病例裡寫的東西。沒寫的病史、理學檢查先往上找：`ros.X` 沒填找 `hpi.X`（反過來也一樣），子主題沒填找父主題（`meds.otc` → `meds`）；都沒有才回 `history._default`、`exam._default`。沒列的檢驗回 lexicon/normal_labs.json。
- **共用和病例專屬分開**：醫囑 ID 來自 lexicon/orders.json，病史 key 來自 lexicon/history_topics.json，理學檢查 key 來自 lexicon/exam_topics.json。病例只填答案。
- **不計時**：用階段和延誤額度判斷時機，處置效果用「再做幾件事後」生效。見 docs/pacing.md。

## 區塊

| 區塊 | 內容 | 必填 |
|---|---|---|
| schema_version | 格式版本 | ✓ |
| meta | id、**number**（對外編號）、標題、**chief_complaint**（打開「顯示主訴」時列表顯示）、**reveal_label**（回饋顯示的診斷）、**status**（draft／ready）、類別、難度、預估時間、原始文件、學習目標。見 docs/case_selection.md | ✓ |
| patient | 床號、年齡、性別、體重、身高、過敏、病房、入院原因。體重用來換算 mg/kg 劑量 | ✓ |
| setting | 班別、敘事用的開始時間、護理師名字 | ✓ |
| opening | `nurse`：護理師打來的第一句話。`hidden_from_student`：作者備註，不會顯示 | ✓ |
| initial_state | 起始階段（`phase`）、vitals、意識、節律、症狀、旗標，以及病例專屬的狀態變數（例如 K、glucose、ekg_state） | ✓ |
| phases | 臨床時間點：急迫程度（urgency）、第一優先、階段內要做的事、直接相關的快速評估（focused）、延誤額度、惡化、轉換條件、決策點提問。規格見 docs/pacing.md | ✓ |
| levels | 層級設定：`allowed`（這個病例開放哪些層級）、`clerk.must_name`（必須寫藥名的救命藥）、`clerk.class_map`（藥物種類 → 本例的醫囑 ID）、`pgy`、`r`。規格見 docs/levels.md | ✓ |
| relevance | 哪些病史、理學檢查、醫囑算「相關但可以等」（`relevant`，格式 `history:<主題>`、`exam:<主題>`、醫囑 ID）；沒列的算「不急」 | ✓ |
| history | `{主題 id: 答案}`，外加 `_default`；`_covers`（選填）：`{主題 id: [子主題 id]}`，問到這個主題、用它的答案回答時，答案已經涵蓋這些子主題，評分、提示、條件都算問過（例如 `meds` 的答案已經講了 losartan、ibuprofen，就涵蓋 `meds.potassium_raising`） | ✓ |
| exam | `{主題 id: 結果}`，外加 `_default` | ✓ |
| labs | `{檢驗 id: {value 或 value_from_state, unit, ref, turnaround, note}}`，外加 `_default`。turnaround 是 stat／routine／poc，對應 config/pacing.json 的事件數 | ✓ |
| studies | 影像與檢查。`turnaround_actions` 是幾件事後出報告；可以依狀態給不同結果（`by_state`，用哪個狀態變數寫在 `state_key`，沒寫就是 `ekg_state`），每個結果有 `image`（相對於病例資料夾的路徑）、`report`、可選的 `choices` 選擇題 | |
| actions | `{醫囑 id: 設定}`，見下方說明 | ✓ |
| rules | 時間或條件觸發的事件，見下方說明 | ✓ |
| endpoints | `success`（達成後問診斷，使用者可以繼續處理到說「結束」；條件裡的醫囑排程中的效果都生效後才算達成）、`failure`、`max_actions`（安全上限） | ✓ |
| diagnosis | 診斷提示句、可接受的寫法、完整答案、關鍵詞加分、分數 | ✓ |
| evaluation | **所有對錯和分數**：該做的步驟（立即關鍵、必要、條件觸發、建議、中性）、不該做的事、順序、搭配、追蹤、間隔。每一項可以用 `by_level` 依層級改 class（只限 steps）、severity、points。規格見 docs/evaluation.md、docs/levels.md 第三節 | ✓ |
| scoring | 只剩 `max_score: "auto"` | |
| hints | 教學模式的提示：`order`（提示順序）和 `steps`（每一步三層提示）。見下方說明 | ✓ |
| modes | 覆寫 config/modes.json 的預設值，例如 `{"formal": {"dose_lookup_counts_as_delay": true}}` | |
| debrief | 摘要、重點、後續醫囑。每個錯誤的講解寫在 evaluation 的 explanation。`demo`：回饋畫面「示範參考」的標準問答，`{ inputs, seed（預設 1）, mode（預設 teaching）, note }`；inputs 的字串是打字，物件是其他輸入（例如影像判讀 `{"t": "choice", "ref": "img_ekg", "answer": "a"}`）。用使用者的層級重播，每個開放的層級都要通過、沒有任何錯誤、總醫師不提問、最後結束（tools/run_scenarios.py 檢查）。沒寫就沒有示範參考（validate_case.py 提醒） | ✓ |
| authoring_notes | 改過原文件的地方、補上的內容、需要的圖片。給人看的，引擎不讀 | |

## actions 的欄位

actions 只管「做了會發生什麼」，不放分數。

| 欄位 | 意思 |
|---|---|
| reply | 護理師的回覆，可以用 `{dose}`、`{glucose}` 這類變數 |
| dose | `unit`、`accept_range`、`default`（可選，`{value, unit}`：Clerk 沒寫劑量時自動用的標準劑量）、`standard`、`standard_note`（台灣常用與國際指引劑量不同時，兩者都列並附出處）、`conversions`（例如 amp → g、包 → g）、`amp_note`、`missing_reply`（沒給劑量時追問的話）、`below_range_reply`、`severity_override`（例如 `{"below_range": "minor"}`：輔助藥劑量偏低不危險時，覆寫層級的劑量嚴重度） |
| route | `accept`（可以接受的途徑）、`matters`（途徑會影響結果時，PGY 沒寫也要追問）、`missing_reply`、`wrong`（`{途徑: {severity, reply}}`，例如 regular insulin 打 SC）。途徑名稱：IV、IM、SC、PO、PR、SL、neb、MDI、IO、ETT、NG、topical、intrathecal |
| rate | 高風險藥的給藥速度：`standard`、`accept_minutes`（可以接受的分鐘數範圍）、`accept_terms`（例如 slow push、慢慢推）、`required_for`（哪些層級必須寫，通常是 `["r"]`）、`missing_reply`、`source` |
| effects | `[{set 或 add: {狀態路徑: 值}, after_actions: N, nurse, narrative}]`，例如 `{"add": {"K": -1.0}, "after_actions": 3}`；不寫 after_actions 就立即生效。`nurse`：生效時護理師說的話；`narrative`：沒有 nurse 時，生效後 vital signs 有變、護理師主動回報時的開頭（「透析開始約 1 小時後」） |
| requires_with | 沒有搭配某個醫囑時，病情會怎麼變化（例如沒給 D50W，再 4 件事後低血糖：`if_missing_after_actions`）。對錯寫在 evaluation.paired |
| confirm_required / if_confirmed | 危險醫囑，護理師先反問，確認後才執行並套用 `if_confirmed` 的效果（扣分寫在 evaluation.prohibited） |
| targets | 同一個醫囑有不同對象（例如停用 losartan 或 ibuprofen），各自有回覆和分數。`aliases` 是這個對象的其他寫法（例如 ibuprofen 的「NSAID」「止痛藥」），在停藥的句子裡比對到別名也算停這個藥 |
| alias_of | 這個 ID 等同於另一個醫囑 |
| feedback | 針對這個醫囑的講解：教學模式做完馬上顯示，正式模式放在回饋 |
| tags | 說明用的標籤（例如 stabilize、shift、remove），回饋時分組用。對錯以 evaluation 為準 |

## rules 的欄位

| 欄位 | 意思 |
|---|---|
| id | 規則名稱 |
| when | 觸發條件，寫法見下方「條件寫法」。病人因延誤而惡化不寫在 rules，寫在 phases 的 escalation |
| nurse 或 speaker + message | 觸發時誰說了什麼 |
| effects | 觸發時改變的狀態 |
| outcome | `"failure"` 代表病例失敗結束 |
| points | 觸發時的分數（例如總醫師來提醒扣 5 分） |
| once | 只觸發一次 |
| offer | 可選，醫囑 id。護理師的話是在提議這個醫囑（例如誘答「要不要先給 Kalimate 就好？」）：使用者回答「好」就是開這個醫囑；講別的事提議就失效 |

## hints 的欄位

| 欄位 | 意思 |
|---|---|
| order | 提示順序，元素是醫囑 ID 或 `history:<主題 id>` |
| steps.<id>.levels | 三層提示：引導、方向、答案 |
| steps.<id>.available_when | 可選。這個條件成立前不會提示這一步，寫法同 `rules.when` |
| steps.<id>.done_when | 可選。預設是「做過這個醫囑」或「問過這個病史主題」就算完成；可以改成狀態條件，例如 `{"flags_true": ["membrane_stabilized"]}`，讓 calcium chloride 也算數 |

決策點提問（`phases[].decision_question`）的欄位見 docs/pacing.md 第一、五節：`type`（first、multi）、`speaker`、`prompt`、`accept`／`expected`、`acceptable`（first 類，可選：合理但不完整的回答）、`choices`（`[{id, text, correct}]`）、`feedback_correct`、`feedback_acceptable`（有 acceptable 就要寫）、`feedback_wrong`、`feedback`（multi）。

## 條件寫法（rules.when、evaluation 的 trigger／active_when、hints.available_when 共用）

| 寫法 | 意思 |
|---|---|
| `phase: "<id>"` | 目前在這個階段 |
| `phase_delay_gte: N` | 在目前階段已經延誤 N 次 |
| `actions_gte: N` | 從開始到現在做了 N 件事 |
| `done: [...]` / `not_done: [...]` | 做過或沒做過這些醫囑（可以用 `history:<主題>`） |
| `flags_true: [...]` / `flags_false: [...]` | 這些旗標全部為真或全部為假 |
| `any_done: [...]` | 其中任何一個做過 |
| `actions_after_done: {item, n}` | 某個醫囑做完後又做了 N 件事 |
| `at_end: true` | 結束時才檢查（evaluation.prohibited 用） |
| 多個條件寫在一起 | 全部成立才觸發 |

`rules[].modes`：可選，`["teaching"]` 或 `["formal"]`，代表只在該模式啟用；不寫就是兩種模式都啟用。

## v1.0 前要整理的地方

- `by_state` 的狀態名稱（例如 `hyperk_wide_qrs`）目前是病例自己取的，之後可能需要一份共用的 EKG 狀態清單，讓多個病例共用圖片

已完成：條件寫法統一成清單形式（`flags_false` 等）；分數全部移到 evaluation；`max_score` 改成 `"auto"`；移除所有計時欄位，改成階段制。
