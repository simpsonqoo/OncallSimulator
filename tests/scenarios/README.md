# 病例引擎的劇本

一份劇本 = 一次練習的輸入清單，加上每一步和最後應該出現的結果。引擎是重播式的，劇本直接重播就能檢查。

跑法：`python3 tools/run_scenarios.py [-v] [檔名 ...]`（`-v` 逐步印出護理師回覆、檢驗、狀態變化）

每份劇本除了檢查預期結果，還會自動檢查：
- **確定性**：把輸入清單從頭重播一次，狀態要和逐步執行完全一樣
- **退回**：拿掉最後一筆輸入重播，狀態要等於倒數第二步當時的狀態
- **回饋**：最後算一次結果和分數（engine/scoring.js），算兩次要一樣。劇本沒說「結束」時，回饋等於「假設現在結束」

另外每個有 `debrief.demo`（回饋畫面的示範參考）的病例，在每個開放的層級重播一次：要通過、沒有任何錯誤、總醫師不提問、不暫停、最後結束（`-v` 印出整段示範）

## 目前的劇本

| 檔案 | 層級 | 內容 |
|---|---|---|
| hyperk_ckd4_standard_r.json | R | 標準解法，醫囑一次寫完整；病情從 K 7.1 到透析後 4.8 |
| hyperk_ckd4_standard_pgy.json | PGY 教學 | 標準解法，劑量和途徑由護理師追問；追問中講別的事、途徑錯誤反問、劑量查詢；沒做錯，總醫師不出來問；做到結束，通過 100% |
| hyperk_ckd4_mechanics.json | Clerk | 寫藥物種類、補鉀的安全反問、否定、條件句、緊急洗腎（alias）、往上找答案、再說一次 |
| hyperk_ckd4_mechanics_pgy.json | PGY | 打錯字確認、兩個追問排隊、insulin 沒搭配 D50W 的低血糖 |
| hyperk_ckd4_mechanics_r.json | R | 高風險藥沒寫速度要追問、取消安全反問、只寫數字推單位 |
| hyperk_ckd4_pacing_formal_end.json | PGY 正式 | EKG 出來後先做 2 件別的事才給 calcium → 額度用完 → 病例結束；總醫師提醒不出現 |
| hyperk_ckd4_pacing_same_message.json | PGY 正式 | 同一則訊息「Ca glu 30 mL、抽 K、問用藥」→ 不算延誤 |
| hyperk_ckd4_pacing_weights.json | R 正式 | 階段 2：問過敏不扣、問用藥扣 1、問家族史額度直接歸零 |
| hyperk_ckd4_pacing_bait.json | PGY 正式 | 中了 Kalimate 的誘答（回答「好」就開出 Kalimate，算延誤） |
| hyperk_ckd4_pacing_bait_ignored.json | PGY 正式 | 誘答沒理會：講別的事提議就失效 |
| hyperk_ckd4_teaching_undo.json | PGY 教學 | 問家族史 → 惡化並暫停 → 退回 → 問用藥（扣額度，總醫師出來提問）→ 回答 → 改正 |
| hyperk_ckd4_teaching_continue.json | PGY 教學 | 一直拖 → 暫停後選繼續 → escalation 一段比一段嚴重 → 病例失敗 |
| hyperk_ckd4_teaching_calcium_wears_off.json | PGY 教學 | 給完 calcium 拖太久沒降鉀 → QRS 又變寬、回到 p2 → 再給 calcium 後接著處理 |
| hyperk_ckd4_score_insulin_first.json | PGY 正式 | EKG 有變化先給 insulin、沒給 calcium → 額度用完 → 結束，未通過 |
| hyperk_ckd4_score_order_cps.json | PGY 正式 | Kalimate 先於 calcium → 順序 major，其餘做完 → 待加強 85% |
| hyperk_ckd4_score_paired_formal.json | PGY 正式 | insulin 之後 2 件事內沒給 D50W → 搭配 major |
| hyperk_ckd4_score_paired_teaching.json | PGY 教學 | 同上 → 馬上標示 → 退回到期限內最後一件事之前 → 改給 D50W |
| hyperk_ckd4_score_route_sc.json | PGY 正式 | 「RI」追問劑量、途徑不扣分；堅持 SC → 途徑 major |
| hyperk_ckd4_score_dose_low_r.json | R 正式 | calcium 5 mL（0.5 g）→ 護理師反問 → 堅持 → 劑量偏低 major |
| hyperk_ckd4_score_rate_r.json | R 正式 | calcium 1 分鐘推完 → 速度不理想 minor；slow push 不記 |
| hyperk_ckd4_score_clerk_vague.json | Clerk 正式 | 「給降鉀的藥」→ 反問、不執行、不扣額度；「鈣劑」→ 標準劑量 |
| hyperk_ckd4_score_kcl_formal.json | PGY 正式 | 補鉀確認後 → 禁忌 critical → 立即結束 |
| hyperk_ckd4_score_kcl_teaching.json | PGY 教學 | 補鉀確認後 → 暫停 → 退回到確認之前 → 改說不要 |
| hyperk_ckd4_score_levels_same.json | 三個層級 | 同一段操作在 Clerk、PGY、R 的階段、延誤、額度用完完全相同；只有要負責的範圍不同 |
| hyperk_ckd4_decision_wrong.json | PGY 教學 | 開場不問；先問用藥、問腎臟病（扣額度）才問 → 答錯（重抽 K、給 insulin）→ 顯示說明；不執行醫囑、K／階段／額度／件數都不變；p3 沒做錯 → not_needed |
| hyperk_ckd4_decision_correct.json | PGY 教學 | 每個階段做錯才問（問過敏不扣、不問）→ 答對（醫囑、藥物種類「鈣劑」、會診）；說結束時還有必要步驟沒做 → 先問 p4，multi 答到一部分；Kalimate 第一次做有講解，第二次沒有 |
| hyperk_ckd4_decision_choice.json | PGY 教學 | 「不知道」→ 改選擇題（選項不帶答案）→ 亂答再提示 → 選 a；「給 calcium」歧義 → 選擇題；說「結束」→ 先問 p4，multi 沒有選擇題直接講解 → 再說「結束」→ 還沒寫診斷，護理師先問診斷 → 回答完結束 |
| hyperk_ckd4_decision_direct_order.json | PGY 教學 | 再說一次、查劑量照常；還沒回答就下醫囑 → 當成回答、不執行；p2 做錯時護理師在追問 → 不問，離開後就不問（not_asked）；p3 問家族史 → 提問等著（pending） |
| hyperk_ckd4_decision_none.json | PGY 教學 | 一路做對 → 總醫師完全不出現；說「結束」時必要步驟都做了 → 不問提問；還沒寫診斷 → 護理師先問診斷，回答完結束；回饋四題都是 not_needed |
| hyperk_ckd4_workup_vitals.json | PGY 教學 | 「抽血」→ 問要抽哪些；「檢驗、檢查」點選；給 calcium 後 vital signs 變了 → 主動報（再量一次一樣的不重複）；「Ca glu 改成 20 mL」→ 已經給了，不再開；透析效果附 narrative |
| hyperk_ckd4_hints.json | PGY 教學 | 提示 1 → 2 → 3 → 3；做完 EKG 換 monitor 從第 1 層；calcium 第 1、2 層 → 打字「退回」→ 目標回到 monitor 第 1 層；回饋的提示紀錄 8 次都還在 |
| hyperk_ckd4_hints_superseded.json | PGY 教學 | 沒問升鉀藥物就停了 losartan、「停用NSAID」→ 停的是 ibuprofen（停藥對象的別名），提示不再停在「問用藥」（試玩紀錄 2026-12-11） |
| hyperk_ckd4_playtest_1211.json | Clerk 教學 | 試玩紀錄 2026-12-11：「症狀」問主訴；troponin 有數值；第二次 EKG 有圖；「緊急透析」→「聯絡」；已經會診過再說「緊急透析」先問要不要再聯絡、講別的事就失效；問「用藥」算問過升鉀藥物；「停用NSAID」停 ibuprofen |
| hyperk_ckd4_formal_no_teaching.json | PGY 正式 | 沒有提示、退回、決策點提問、講解；回饋有 action_feedback；「神經學檢查」合併肌力、感覺、反射回答（相關但可以等，扣 1） |

教學模式做錯時（扣延誤額度、被標錯、暫停後選繼續）總醫師會出來問決策點提問，下一則文字就是回答，所以教學模式的劇本在做錯的那一步後面插了一步回答。

## 格式

```json
{
 "id": "hk_std_r",
 "title": "標準解法（R）",
 "case": "hyperk_ckd4",
 "mode": "formal",
 "level": "r",
 "seed": 1,
 "steps": [
  {"input": "Ca glu 30 mL IV", "expect": {"pending": {"asking": "rate", "id": "med_calcium_gluconate"}}},
  {"raw": {"t": "choice", "ref": "img_ekg", "answer": "a"}, "expect": {}}
 ],
 "expect_final": {"state": {"K": 4.8}, "done_includes": ["consult_nephro"]}
}
```

- `{"undo": n}` 拿掉最後 n 筆輸入；`{"undo": "pause"}` 退回到教學模式暫停時引擎建議的時間點。退回後從頭重播，並檢查狀態和當時一樣
- `input` 是使用者打的一句話；按鈕、選擇題這類輸入寫在 `raw`（`{"t": "button", "id": "dose_lookup", "target": "..."}`、`{"t": "choice", "ref": "img_ekg", "answer": "a"}`）
- `case` 是病例資料夾名稱
- `levels`（取代 `level`）：同一份輸入在多個層級各跑一次；`same_across_levels` 列的狀態欄位（例如 `phase_log`、`delays`、`exhaustions`）在各層級要完全相同；`expect_by_level`（每一步）、`expect_final_by_level` 依層級補充預期
- `{"undo": "flag"}`：退回到最後一個 major 標示建議的時間點（教學模式）
- **提示**（「提示」「下一步要做什麼」、`{"t": "button", "id": "hint"}`）和打字的「退回」照 session 的規則處理：提示不放進輸入清單，紀錄寫進 meta_log，工具會檢查 state 沒有被改到；「退回」等於 `{"undo": 1}`（正式模式只回一句話）
- `expect_opening`：開場事件的預期（`events_include`／`events_exclude`）

### 每一步的 expect（都可省略）

| 欄位 | 意思 |
|---|---|
| executed | 這一步真正執行的醫囑 id（順序不拘，要完全相同；`[]` 表示沒有執行任何醫囑） |
| counted | 這一步算了幾件事 |
| pending | 這一步結束時引擎在等什麼：`{asking, id, kind}`（寫幾個欄位就比對幾個），`null` 表示沒有在等 |
| state | 狀態值：`"K"`、`"flags.x"`、`"vitals.HR"` 讀病人狀態；`"$.n_actions"`、`"$.phase"`、`"$.budget"`、`"$.paused.reason"`、`"$.ended.reason"` 讀引擎狀態 |
| say_includes / say_excludes | 這一步的回覆裡要出現／不能出現的字串（說話、提示、講解的 text，決策點提問的 prompt、feedback） |
| events_include / events_exclude | 要出現／不能出現的事件（部分相符），例如 `{"type": "lab", "id": "lab_k", "value": 7}`。決策點提問的選項不能帶正確答案，每一步都會自動檢查 |
| answered | 病史、理學檢查的回答，例如 `{"id": "ros.palpitation", "answered_by": "hpi.palpitation"}` |
| fired_include / fired_exclude | 這一步生效的排程（effect、requires_with、lab、study） |
| done_record | 某個醫囑最後一次執行的紀錄（劑量、途徑、missing、auto、confirmed……） |
| delays_applied | 這一步實際扣掉的延誤，例如 `[{"id": "meds", "relevance": "relevant", "cost": 1}]`；`[]` 表示沒扣 |
| findings_new | 這一步新增的錯誤（部分相符，數量要一樣），例如 `[{"key": "route:med_regular_insulin", "severity": "major"}]`；`[]` 表示沒有 |

### expect_final

| 欄位 | 意思 |
|---|---|
| state | 同上 |
| done_includes / done_excludes | 最後做過／沒做過的醫囑（也可以寫 `history:主題`） |
| result | 未通過、待加強、通過 |
| score、max、percent、extra | 分數、滿分、百分比、額外加分 |
| findings_include / findings_exclude | 最後的錯誤（部分相符） |
| findings_exact | 全部的錯誤，寫成 `"key:severity"`，順序不拘 |
| debrief | 回饋的欄位，用路徑寫，例如 `{"phases.1.bonus.got": true, "diagnosis.correct": true}` |
