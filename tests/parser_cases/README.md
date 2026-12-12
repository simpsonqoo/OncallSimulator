# 比對器測試集

一句輸入 → 比對器應該認出什麼。只測「聽懂」，不測病情和分數（那是 tests/scenarios/ 的劇本）。

| 檔案 | 內容 | 題數 |
|---|---|---|
| hyperk_ckd4.json（`_meta.case` 指定病例，比對器會讀病例的 nurse_hold_med targets） | hyperk_ckd4 改寫，加上刻意的難題：否定、條件句、打錯字、一句多個醫囑、問法和醫囑撞字；最後 20 題是比對器寫好後另外測的新句子 | 235 |
| fever_obstructive_pyelo.json（`_meta.case` 指定病例） | 病例 10：抗生素和輸液的藥名、商品名、縮寫；中英夾雜；打錯字；否定、DC；條件句；一句多個醫囑；Clerk 寫藥物種類；停藥別名；病史、理學檢查；回答護理師追問；review.md 第 56 條列的撞字（CVA、PCN、levo、VS、X光）。預期結果依字庫和 review.md 寫，不是照比對器輸出抄 | 189 |
| febrile_neutropenia.json（`_meta.case` 指定病例） | 病例 11：重點是撞字，Port-A（培養、檢查、問診、管路）、portable CXR、體溫和肛溫、肛門視診和指診、G-CSF、抗綠膿桿菌抗生素、上次的 CBC 和抽 CBC；否定的理學檢查、「等 CBC」和條件句的分界、血液培養分部位、塞劑、途徑反問後「改口服」、「觀察 Port-A」、用平常的話問血壓和意識 | 245 |
| cppd_pseudogout.json（`_meta.case` 指定病例） | 病例 12：關節液檢驗分開寫（「關節液送細胞數、Gram stain、培養、結晶」）、只回答項目、別的檢體不受影響；維持抗生素的寫法（有「不」但不是否定）；「不能、不適合、避免」；關節內途徑；膝蓋的問法和檢查；全身理學檢查；「1#」是一顆；「先找原因」不是問為什麼 | 291 |
| drcharming.json | tests/transcripts/ 四份紀錄裡使用者的寫法（去掉重複）。只取寫法，答案依我們的字庫重新標，不照抄那個系統的回覆 | 75 |

檢查格式、列出要等字庫補的題目：`python3 tools/check_parser_cases.py`
跑比對器、算指標：`python3 tools/run_parser_tests.py`（`-v` 列出失敗題目的細節）

測試題直接編輯 JSON。

## 一題的格式

```json
{
 "id": "hk030",
 "input": "Ca glu 30 mL IV 10 分鐘推完",
 "level": "clerk",
 "context": {"nurse_last": "RI 要給幾單位？"},
 "expect": [
  {"kind": "order", "id": "med_calcium_gluconate", "dose": {"value": 30, "unit": "mL"}, "route": "IV", "rate": {"minutes": 10}}
 ],
 "tags": ["order", "dose", "rate"],
 "source": "nstemi",
 "note": "為什麼這樣標"
}
```

- `level`：可省略，省略代表三個層級的比對結果相同
- `context.nurse_last`：護理師上一句話（給人看的）
- `context.pending`：引擎正在等的回答，比對器靠這個解讀簡短回答（「好」「10」「2包」），不去猜護理師那句話的意思。`asking` 是 confirm、dose、route、rate、diagnosis；`id` 是正在追問的醫囑；dose 可以附 `unit`，route 可以附 `proposed`（護理師提議的途徑，回答「對」就採用）；confirm 可以附 `kind`（為什麼要確認，`wrong_route` 時聽得懂「改口服」「改 IV」）
- `expect`：所有應該認出的項目，順序不拘。**多認出一項也算錯**（誤判）

## expect 的種類

| kind | 意思 | 欄位 |
|---|---|---|
| order | 醫囑 | `id`（orders.json）；句子裡有寫才填：`dose {value, unit}`、`route`、`rate`、`freq`、`target`（nurse_hold_med 要停的藥）、`negated: true`（否定）、`confirm: true`（打錯字，模糊比對到，要先跟使用者確認）、`modify: true`（「改成」「換成」：已經執行過的醫囑不會再開一次） |
| class | Clerk 寫藥的種類 | `id`（drug_classes.json）、可加 `route`、`negated` |
| history | 問病史 | `id`（history_topics.json）；`detail: true` 表示問這個症狀的細節（見下面） |
| exam | 理學檢查 | `id`（exam_topics.json）、可加 `negated: true`（「不要做肛門指診」） |
| function | 功能 | `id`：dose_query（附 `target`）、hint_request、undo、wait、repeat_request、end_case、why、vague_lab（「抽血」沒講項目）、diagnosis（附 `text`）、confirm_yes、confirm_no |
| ambiguous | 有歧義，護理師要反問 | `candidates`：候選的醫囑或主題 |
| condition | 條件句或排定之後的醫囑，第一版請使用者講清楚，不執行 | |
| clarify_exam | 只說了部位（「下肢」「PE」），護理師反問要檢查什麼 | 可加 `part` |
| offtopic | 明顯離題（lexicon/offtopic.json） | `id`：類別 |
| unknown | 聽不懂，什麼都不能對到 | |

### 單位與寫法的統一

- 劑量單位：mL（cc 也算 mL）、mg、g、U（「單位」也算 U）、amp（「支」也算 amp）、包、mEq、J、U/kg。句子沒寫單位就填 `null`
- 途徑：IV、SC、PO（「口服」）、PR（「灌腸」）、neb（「吸入」）
- 速度：`{"minutes": 10}`、`{"hours": 2}`、`{"value": 60, "unit": "mL/hr"}`，或文字 `{"term": "slow push"}`

### 症狀的細節

症狀詞寫在 `ros.X`（例如 ros.weakness）。比對器認出症狀詞時：

- 只問有沒有（「有沒有心悸」）→ `{"kind": "history", "id": "ros.palpitation"}`
- 還問了細節（多久、哪裡、什麼時候開始、怎麼樣）→ 加上 `"detail": true`，例如「腳沒力多久了」。這時不另外算 hpi.onset

要回答哪一句由引擎決定（例如病例有 hpi.weakness 就回那一句），不是比對器的工作。

## 指標（規劃階段 2 的完成標準）

- **正確率**：expect 完全相符的題數比例，目標 95% 以上
- **誤判率**：認出了 expect 沒有的項目的題數比例，目標低於 1%
- **否定句被當成要給藥**：tags 有 negation 的題目，只要有一個 order 沒標 negated 就算，必須是 0
- 檢查工具列為「要等字庫補」的題目另外計算，不算進正確率

## 標註時做的決定

已確認（2026-12-11）：
- 「allergy」單獨出現：問過敏史（consult_allergy 的同義詞已改成「consult allergy」）
- 「GCS」單獨出現：理學檢查，問目前 GCS（nurse_gcs 已拿掉單獨的「GCS」）
- 「尿量」單獨出現：歧義（ros.urine_output 或 nurse_io），護理師反問

已確認（2026-12-11，照原本的標註）：
- 「vital sign」：標成 nurse_vital_signs 醫囑。如果當成問目前的生命徵象，結果也一樣
- 「on EKG」「看EKG」：在急救情境通常是看 monitor，標成歧義（等試玩紀錄再看要不要依病例調整）
- 「三分鐘後 epinephrine」「兩分鐘後看 EKG」：標成條件句，請使用者到時再下
- 「床邊心臟超音波」：標成 POCUS
- 「緊急會診心臟內科，評估立即心導管…」：會診和心導管都算醫囑
