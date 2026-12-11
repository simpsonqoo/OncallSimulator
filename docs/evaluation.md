# 步驟分類與評分

每個病例的 `evaluation` 區塊把所有該做、不該做、順序和時間的要求放在一起。
評分、正式模式提前結束、教學模式的即時講解、結束後的回饋，全部讀這一個區塊。
預設值在 config/evaluation.json。

**不計時**：「太晚」用階段和延誤額度判斷，見 docs/pacing.md。

## 一、兩個維度

每一條要求都有兩個屬性：

1. **類別**：這是什麼樣的要求（要做、不要做、順序、搭配……）
2. **嚴重度**：違反時有多嚴重

類別有預設的嚴重度，個別項目可以覆寫。

---

## 二、類別

### A. 該做的事

| 類別 | 意思 | 沒做到算什麼 | 預設嚴重度 | 例子 |
|---|---|---|---|---|
| `immediate` 立即關鍵 | 某個階段的**第一優先**，要在延誤額度用完前做 | 該階段的延誤額度用完還沒做 | critical | EKG 出現變化後給 calcium；VF 立即電擊 |
| `required` 必要 | 一定要做，但不急，結束前完成就好 | 結束時還沒做 | major | 安排透析、停用升鉀藥物 |
| `conditional` 條件觸發 | 某個情況出現後才變成必做，從情況出現時開始算延誤額度 | 情況出現後，額度用完還沒做 | critical | 給 insulin 後出現低血糖 → 給 D50W；病人轉 VF → 電擊 |
| `recommended` 建議 | 做了加分，沒做不算錯 | — | 無 | albuterol、SZC |
| `neutral` 中性 | 可以做，不加分也不扣分 | — | 無 | 建立 IV、normal saline |

### B. 不該做的事

| 類別 | 意思 | 預設嚴重度 | 例子 |
|---|---|---|---|
| `contraindicated` 禁忌 | 做了會直接傷害病人 | critical | 高血鉀補 KCl；過敏性休克再給同一種抗生素 |
| `inappropriate` 不適當 | 不會立即傷害，但不該這樣做 | minor | 用 Kalimate 當作唯一的降鉀處置 |

### C. 關係與時間

| 類別 | 意思 | 預設嚴重度 | 例子 |
|---|---|---|---|
| `order` 順序 | A 必須在 B 之前。先做了 B 才做 A，或做了 B 卻沒做 A，都算錯 | major | **先抽 blood culture 再給抗生素**；先穩定心肌再給 Kalimate |
| `paired` 搭配 | A 和 B 要一起做：同一則訊息，或之後幾件事內完成，先後不拘 | major | insulin 搭配 D50W |
| `follow_up` 追蹤 | 做了 A 之後，幾件事之內（或某個階段結束前）要做 B | major | 給 insulin 後追血糖；給 calcium 後重做 EKG |
| `interval` 間隔 | 同一個處置重複時，間隔要在範圍內。單位是 CPR 循環（ACLS 模組裡每次節律檢查算一個循環）或事件數 | major | ACLS 的 epinephrine 每 2 個循環（相當於 3–5 分鐘） |
| `dose` 劑量 | 寫在 actions 的 `dose`。劑量太低或太高 | 太低 minor、太高 major，可以另設致命上限 | calcium gluconate 只給 1 g；epinephrine 給到 1 mg IM |

### D. 結束時

| 項目 | 意思 |
|---|---|
| 診斷 | 寫在 `diagnosis`，結束時回答（說「結束」時還沒寫過診斷，護理師先問診斷，網頁跳出視窗，回答完才結束；病情惡化、失敗而結束的不問） |

---

## 三、嚴重度

| 嚴重度 | 意思 | 正式模式 | 教學模式 | 對結果的影響 |
|---|---|---|---|---|
| `critical` 致命錯誤 | 會讓病人死亡或嚴重傷害 | **立即結束**，進入回饋 | 暫停，說明錯在哪，讓你選擇退回或繼續 | 未通過 |
| `major` 錯誤 | 明確做錯，但不會立即致命 | 記錄並扣分，繼續進行 | 立即標示錯誤，可以退回 | 待加強 |
| `minor` 不理想 | 可以更好 | 記錄，扣少量分數或不扣 | 輕度提醒 | 不影響 |
| `note` 備註 | 值得一提的地方 | 只在回饋裡提 | 只在回饋裡提 | 不影響 |

### 什麼時候觸發

| 類別 | 觸發時間 |
|---|---|
| immediate、conditional | 該階段（或情況出現後）的延誤額度用完的那一刻；進過這個階段、額度還沒用完就結束的，結束時判斷 |
| required | 結束時（使用者說結束、時間用完，或達到結束條件）。病例因 critical 或失敗提前結束時不判斷 |
| contraindicated、inappropriate | 做的那一刻（有確認流程的，確認後才算）；`trigger.at_end` 的在結束時判斷 |
| order | 做 B 的那一刻，A 還沒做就觸發；A 寫在同一則訊息裡不算錯 |
| paired、follow_up | 超過允許的事件數的那一刻；結束時還沒做到也算 |
| interval | 第二次執行太早的那一刻，或間隔已經超過上限的那一刻（引擎還沒實作，見第六節） |
| 劑量、途徑、速度、醫囑不完整 | 執行的那一刻（護理師反問後堅持才執行，所以是確認後才算） |

「做的那一刻」觸發的錯誤，在那一則訊息處理完時才依模式處理（結束、暫停、標示），跟延誤額度「同一則訊息算同時進行」一致。

### 結果

| 結果 | 條件 |
|---|---|
| 未通過 | 有任何 critical |
| 待加強 | 沒有 critical，但有 major |
| 通過 | 沒有 critical，也沒有 major |

分數另外計算，滿分由程式自動算，顯示成百分比（0–100%）：

- **算進滿分**：immediate、required、conditional 步驟的 points（套 by_level 後）、階段的 first_bonus、適用的 paired 和 follow_up 的 points、診斷的 points
- **額外加分**（不算進滿分，也不算進百分比，回饋畫面另外列「另有加分 n」）：recommended 步驟、診斷的 bonus_terms。加分不能補回沒做到的事，所以有錯誤或沒做到的追蹤時不會是 100%
- 百分比 = 不含加分的得分（`base`）／滿分
- **扣分**：order、prohibited 的 points（負數）、paired 和 follow_up 沒做到的 penalty、rules 的 points、劑量／途徑／速度／醫囑不完整／只寫種類（沒有寫分數，用 config/evaluation.json 的 `default_points`：major −5、critical −10、minor 和 note 0）
- immediate 步驟因為額度用完記過錯的，之後做到也拿不到分數
- paired、follow_up 的 `applies_if` 在做的當下不成立時，這條不適用，也不算進滿分

---

## 四、JSON 格式

```json
"evaluation": {
  "steps": [
    {
      "id": "s_stabilize",
      "class": "immediate",
      "label": "穩定心肌",
      "satisfied_by": { "flags_true": ["membrane_stabilized"] },
      "deadline": { "phase": "p2_ekg_changes" },
      "severity": "critical",
      "points": 20,
      "explanation": "沒做到時要說明的話"
    }
  ],
  "order":      [ { "id": "o_…", "before": ["lab_blood_culture"], "after": ["med_ceftriaxone"], "severity": "major", "points": -10, "explanation": "" } ],
  "paired":     [ { "id": "p_…", "items": ["med_regular_insulin", "med_dextrose_50"], "within_actions": 2, "severity": "major", "points": 5, "penalty": -15, "explanation": "" } ],
  "follow_up":  [ { "id": "f_…", "after": "med_regular_insulin", "requires": ["lab_dtx"], "within_actions": 4, "severity": "major", "points": 5, "explanation": "" } ],
  "interval":   [ { "id": "i_…", "item": "med_epinephrine", "unit": "cpr_cycle", "min_interval": 2, "max_interval": 2, "severity": "major", "explanation": "" } ],
  "prohibited": [ { "id": "x_…", "class": "contraindicated", "trigger": { "done": ["med_kcl"] }, "severity": "critical", "points": -30, "explanation": "" } ],
  "neutral":    [ "proc_peripheral_iv", "fluid_normal_saline" ]
}
```

### 欄位說明

| 欄位 | 用在 | 意思 |
|---|---|---|
| id | 全部 | 前綴：`s_` 該做、`o_` 順序、`p_` 搭配、`f_` 追蹤、`i_` 間隔、`x_` 不該做 |
| class | steps、prohibited | 見第二節 |
| satisfied_by | steps | 怎樣算做到：`{"any_done": [...]}`、`{"done": [...]}`（全部都要）、`{"flags_true": [...]}`、`{"done_target": ["nurse_hold_med", "losartan"]}`、`{"asked": ["meds.potassium_raising"]}`（問過這個病史主題） |
| active_when | conditional | 情況出現的條件，寫法同 rules.when |
| deadline | immediate、conditional | immediate：`{"phase": "<階段 id>"}`，這個步驟必須列在該階段的 `first`；conditional：`{"budget": N}`，情況出現後的延誤額度 |
| within_actions | paired、follow_up | 同一則訊息算 0；之後最多再幾件事內要完成。超過期限的那則訊息裡只要有寫到就算完成 |
| before_phase_end | follow_up | 可選，改成「某個階段結束前」要完成 |
| first_bonus | 寫在 phases | 進入階段後第一個處置就做到的加分，見 docs/pacing.md |
| before / after | order | 都是清單。after 裡任何一個先做了、before 卻一個都還沒做，就觸發 |
| items | paired | 要一起做的處置 |
| applies_if | paired、follow_up | 可選，只有某個條件成立時才要求，例如 `"glucose < 250"` |
| severity | 全部 | 不寫就用類別的預設值 |
| points | 全部 | 做到的加分；prohibited 和 order 是扣分（負數） |
| penalty | paired、follow_up | 沒做到的扣分 |
| explanation | 全部 | 觸發或沒做到時顯示的說明，教學模式即時顯示，正式模式放在回饋 |
| by_level | 全部 | 依層級覆寫，例如 `{"clerk": {"class": "recommended"}}`；可以改 class（只限 steps）、severity、points。見 docs/levels.md 第三節 |
| status | 全部 | 作者備註，例如「待確認」，引擎不讀 |

## 五、跟其他區塊的分工

| 區塊 | 管什麼 |
|---|---|
| actions | 做了這個醫囑**會發生什麼**：護理師回覆、劑量、病情變化 |
| evaluation | 做或沒做這個醫囑**對不對、幾分** |
| rules | 劇情事件：病人惡化、護理師誘答、總醫師提醒 |
| hints | 教學模式的提示順序和內容 |

分數和對錯只寫在 evaluation，actions 不再放 score。

---

## 六、引擎怎麼判斷（2026-12-11，engine/evaluation.js、engine/scoring.js）

### 分工

| 檔案 | 什麼時候跑 | 做什麼 |
|---|---|---|
| evaluation.js | 引擎每一步當下 | 做的當下就觸發的判斷，寫進 state：`findings`（錯誤）、`watches`（搭配、追蹤）、`bonus_log`（first_bonus）、`order_pending`（順序，訊息結束時確定）；依模式結束、暫停或標示 |
| scoring.js | 結束時，或任何時候 | 純函式 `score(ctx, state, {record})`：在複製的 state 上補做結束時的判斷，算出結果、分數、debrief。結束前呼叫等於「假設現在結束」 |

評分只讀 state 記下的事實（done 的劑量判斷、途徑判斷、missing；asked；phase_log；delays；exhaustions；rule_log；diagnosis），不重算病情。需要「當時狀態」的判斷（paired 的 `applies_if`）在做的當下判斷並寫進 state，所以重播一定得到一樣的結果，退回也會抹掉之後的判斷。

### 每一筆錯誤（finding）

`{ key, kind, ref, severity, points, label, explanation, detail, via, phase, turn, n, undo_keep }`

- `kind`：step、order、paired、follow_up、prohibited、dose、route、rate、incomplete、class_only、failure
- `key` 相同的只記一次（同一個步驟、同一條規則、同一個醫囑的同一個欄位）
- `via: "delay"` 是額度用完記的（暫停、結束由 phases.js 處理）
- `undo_keep`：教學模式建議的退回點（保留前幾筆輸入）。一般是這則訊息之前；搭配和追蹤是「期限內最後一件事之前」，退回後那一件改做另一半就來得及

### 各類的細節

| 類別 | 判斷 |
|---|---|
| 劑量 | `dose_eval.status` 是 below、above、danger 時，嚴重度依序看 `actions.<id>.dose.severity_override` → config/levels.json 的 `dose_severity`；Clerk 用標準劑量的不判斷 |
| 途徑 | `route_eval` 是 not_accepted 時，嚴重度看 `actions.<id>.route.wrong.<途徑>.severity`，沒寫用 config 的 `route_not_accepted`（major） |
| 速度 | 沒寫：R 記 minor（levels.json 的 `rate`）。寫了但不在 `rate.accept_minutes`／`accept_terms` 內：記 minor（config 的 `rate_out_of_range`），護理師不反問 |
| 醫囑不完整 | 執行紀錄的 `missing` 裡的欄位，層級有設 severity 的才記（目前只有 R） |
| 只寫藥物種類 | PGY、R 寫種類時記在 `state.class_only`；層級有設 severity 的才記錯（目前只有 R 是 minor） |
| first_bonus | 離開階段時判斷：第一次進入、因為 next（第一優先做到）離開、這段期間沒有任何一筆延誤。free、focused、跟第一優先寫在同一則訊息的事不影響 |
| 搭配 | 第一次做到其中一項時開 watch（另一項還沒做、`applies_if` 當下成立）；期限 = 那則訊息結束時的件數 + `within_actions`；每則訊息處理完才檢查，同一則訊息裡寫的事一起算（例如一次開 9 項檢驗，DTX 寫在第 8 項也算在期限內） |
| 追蹤 | 第一次做 `after` 時開 watch，`requires` 要在它之後做（同一則訊息先寫的也算）；期限同上，或 `before_phase_end`（離開那個階段時到期） |
| 診斷 | 看第一次回答；去空白、不分大小寫，包含 `accepted` 任一項就對，`bonus_terms` 每個包含的詞各加分 |
| 病例失敗 | `ended.reason` 是 failure 而且還沒有 critical 時，補一筆 critical |

### 還沒實作

- **conditional**：設計是「`active_when` 成立後開始用 `deadline.budget` 扣額度，扣點表跟目前階段相同；同一則訊息做到不扣」
- **interval**：需要 CPR 循環（ACLS 模組）

等第一個用到的病例（階段 6）再做。在那之前病例用到這兩類，`tools/validate_case.py` 會報錯。

### 回饋（debrief）的資料

`score()` 的回傳值，介面在階段 4 依這些資料組出文字（docs/pacing.md 第六節）：

| 欄位 | 內容 |
|---|---|
| result、score | 結果；`{ total, base, max, percent, extra, breakdown: [{ source, ref, label, points }] }`；total 含加分，base = total − extra，percent 用 base 算 |
| findings、top | 全部錯誤（依嚴重度排序）；critical 的放在 top，回饋最上方顯示。每筆有 `return_to: { keep }`：「補了還算及時」的最後一個時間點（保留前 keep 筆輸入）：第一優先步驟是離開那個階段的那則訊息之前（額度用完的是用完的那則之前），搭配、追蹤、禁忌、劑量是記錄時的 undo_keep，結束時才判斷的是結束之前。每筆也有 `fix: { keep, items }`（沒辦法用多下醫囑改正的是 null，例如禁忌、只看 flag 的步驟）：回饋畫面「看正確做法」顯示原本整串對話，在第 keep 筆之後插進這一則（結果用前 keep 筆接上 `{t:"fix", finding, items}` 重播算出來）。items 是照病例標準寫好的醫囑（標準劑量 `dose.default`、`route.accept` 第一個、`rate.accept_terms` 第一個或 `accept_minutes` 下限）：步驟是 satisfied_by 的醫囑（any_done 取第一個）和要問的病史，劑量、途徑、速度、不完整是同一個醫囑重開，只寫種類是 class_map 對應的醫囑，搭配、追蹤是缺的那幾個，順序是 before 的醫囑 |
| phases | 每一次進入階段一段（同一個階段可能進入兩次）：label、situation、how_entered／how_left、first（第一優先有沒有做、有沒有延誤）、actions（你做了：醫囑、病史、理學檢查、等報告，附延誤扣點）、delays、budget、escalations、findings、bonus |
| at_end、end_checks | 結束時才判斷的錯誤；immediate／required／recommended 步驟的狀態、`not_judged`（病例提前結束，沒有機會做） |
| relations | 搭配、追蹤的狀態（met、missed、na、not_judged） |
| orders | 醫囑明細：劑量、途徑、速度、劑量判斷、途徑判斷、missing、auto |
| diagnosis、choices | 診斷的回答和判斷；選擇題（EKG 判讀）的對錯 |
| hints | 提示的使用紀錄（練習紀錄的 meta_log，退回不會抹掉）：`used`、`log`（step、level、at、phase）、`by_step`（每一步問到第幾層、幾次） |
| decisions | 決策點提問：`enabled`（正式模式是 false）；每題的 status（answered、pending、not_asked、not_reached）、回答、認出的項目、對錯（multi 是 hits／missed）、講解；`summary`（答對率只算 first 類） |
| action_feedback | 做過、而且病例有寫 `actions.feedback` 的醫囑（正式模式的講解在這裡） |
| counts | 件數、退回次數（練習紀錄的 meta_log；不含 reopen）、看過回饋後回到醫囑的次數（`reopened`）、劑量查詢次數、只寫種類次數、提示次數、決策點提問回答和答對的題數 |
| teaching | 病例的 debrief（summary、key_points、follow_up_orders） |
