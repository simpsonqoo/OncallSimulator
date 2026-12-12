# 模擬值班專案

規則式的值班模擬網站，概覽見 README.md，規劃見 docs/PLAN.md，已做的決定見 docs/decisions.md，教學／正式模式規格見 docs/modes.md，步驟分類與評分見 docs/evaluation.md，選病例見 docs/case_selection.md，階段與延誤額度見 docs/pacing.md，層級見 docs/levels.md，新增病例的流程見 docs/new_case.md。

## 慣例

- 回覆和文件用繁體中文、台灣臨床用語。藥名用英文學名或商品名
- **模擬台灣的臨床現況**：劑量、流程、藥物選擇以台灣臨床為主，國際指引的做法也算對。兩者不同時，病例的 standard_note 兩者都列並附出處；台灣的依據也放在 refs/
- 一次只做規劃裡的一兩步，做完回報，等使用者確認再往下
- 病例資料一律封閉：不要替病例補上原文件沒有的內容。必須補的時候，記在 `authoring_notes.added_not_in_source` 和該病例的 review.md，讓使用者確認
- **一個病例只有一個主線任務，不加支線**：只處理主訴或異常狀況這一件事。主線上必須做、做了比較好的步驟照常設計，其他的不列步驟、不提示、不提問（docs/new_case.md「開工要求」）
- 劑量和流程要有依據，依據放在 refs/，並在 review.md 註明出處

## 資料規則

- 醫囑 ID 只能用 lexicon/orders.json 裡有的。要新增，先加到 lexicon/source/ 的 xlsx，再執行 `python3 tools/xlsx_to_json.py`
- 不要手動改 lexicon/orders.json、verb_hints.json，這兩個是自動產生的
- 病例的 history、exam key 必須在 lexicon/history_topics.json、exam_topics.json 裡
- 圖片放在 cases/<id>/images/，路徑相對於病例資料夾，來源和授權記在同一個資料夾的 CREDITS.md
- 改過字庫或病例之後，都要執行 `python3 tools/validate_case.py`
- 每個病例都要有 evaluation（對錯和分數，只寫在這裡）和 hints（教學模式用）；actions 不放分數
- **不計時**：不要用分鐘數。時機用 phases（階段＋延誤額度），效果用 `after_actions`
- 每個病例要有 phases（每個階段要有 urgency、focused、decision_question）和 relevance；延誤扣點規則見 docs/pacing.md 第二節
- 條件寫法用清單形式：`flags_true`、`flags_false`、`done`、`not_done`
- 每個病例要有 levels 區塊：Clerk 寫的種類對應到多個藥時，在 `levels.clerk.class_map` 指定；層級差異寫在 evaluation 的 `by_level`。藥物種類在 lexicon/drug_classes.json
- 病例裡要檢查途徑的藥寫 `route`，高風險藥的速度寫 `rate`（附 source）
- 每個病例的 meta 要有 number（兩位數，給了就不改）、chief_complaint（打開「顯示主訴」時列表顯示的最精簡主訴或要處理的問題，不能透露診斷）、reveal_label、status；改完執行 `python3 tools/build_catalog.py`
- formulary.json 的每個劑量都要有 source，沒有來源就留空
- 引擎要維持確定性（相同輸入 → 相同結果），退回功能靠重播
- 工具只用 Python 標準函式庫
