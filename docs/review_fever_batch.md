# 發燒四例（病例 10–13）骨架總覽

## 1. 這份文件

這份文件把四個新病例（10 fever_obstructive_pyelo、11 febrile_neutropenia、12 cppd_pseudogout、13 adrenal_crisis_steroid）的骨架和待確認事項整理在一起，讓你一次審核。**現況（2026-12-12）**：病例 10 已經做完 case.json、第 8 步測試和第 10 步收尾（status `draft`，第 9 步試玩由使用者做）；11、12、13 還停在確認點 B（只有骨架，沒有 case.json，不要往下做）。這次確認點 A、B 沒有停下來問（使用者 2026-12-12 決定），所以每個作者自己決定的地方都列在各病例 review.md 的「待確認」，**四個病例加起來 146 條**（10：63，原本 32、第 8 步後曾到 79，使用者回覆後 18 條已確認；11：25，12：26，13：32；原本總覽寫 115 條）。

內容只來自四個病例資料夾的 review.md、source/script.md、progress.md（加上 README.md 的摘要），以及 docs/decisions.md、docs/new_case.md，沒有加新的臨床判斷。每條待確認都附原 review.md 的編號，例如「（review #7）」，回去查原文用。「重要」是會改變骨架、評分或臨床正確性的；「細節」是文字、院內規格、出處補強。重要的裡面標 ★ 的，是建議最先回的幾條（回了之後其他條可能跟著變）。

**建議先看第 2 節**：跨病例的決定回一次，四個病例一起套用；標「⚠️ 病例間不一致」的是同一件事在不同病例寫法不同，要你決定統一還是保留差異。之後再看第 3 節各病例。第 4 節是四個病例並排比較，第 5 節是引擎缺口，第 6 節是字庫要新增的項目（含撞字）。

---

## 2. 跨病例的決定

### 2.1 決定清單（16 條）

| # | 決定 | 影響病例 | 目前各病例的做法 | 要你決定的 |
|---|---|---|---|---|
| D1 | **自寫劇本當原始文件** | 10、11、12、13 | 四個病例都沒有外部原始文件，作者寫 source/script.md 當原始文件；之後只照劇本寫，補的內容記 `authoring_notes.added_not_in_source`。四個 progress.md 都建議寫進 decisions.md；10 號另建議 new_case.md 第 1 步加一句「沒有外部原始文件時先寫劇本，整份當待確認」。cases/README.md 表頭「原始文件」這欄的說法要不要改（10 號提出） | 同意當通則？四份劇本都要整份審（10 #1、11 #1、12 #1、13 #1） |
| D2 | **台灣書面出處普遍找不到時的處理** | 10、11、12、13 | 劑量表找不到就標「沒有書面出處」，standard_note 先只寫國際出處；formulary 沒來源的留空。各病例找到的程度見第 4 節。四個病例都請你提供院內抗生素手冊或台灣仿單 | 接受「只有國際出處」先寫病例？還是要先補台灣出處（10 #26、11 #18、12 #11 #14、13 #18 #26） |
| D3 | **院內規格未知** | 10、11、12、13 | 每個病例都列了要問的規格，合併成 2.4 一張表 | 一次填 2.4 |
| D4 | **「及時給藥」和「選對藥」分開評分** | 10、11、13（12 不適用） | 10：任何有革蘭氏陰性菌活性的 IV 抗生素都算第一優先 s_abx（critical），選錯藥另由 s_abx_esbl（major）扣。13：任何注射類固醇都算 s_steroid，dexamethasone、methylprednisolone 另記 note。11：**沒有分開**，ceftriaxone 不算第一優先，另記 x_ceftriaxone major −10 | ⚠️ 病例間不一致（見 2.2 I2）。10 號建議通過後當之後感染病例的通則（10 #6、11 #6 #9、13 #9） |
| D5 | **指引說不要延誤時，「先檢查再給藥」只用 note 等級的順序規則**，延誤交給額度 | 13（提出）、10、11 | 13：先抽 cortisol 再給類固醇 note 0 分，同一則訊息也算對；「等 cortisol 報告」靠額度（等報告算不急，扣 2）。10：尿液培養在抗生素前 note 0 分（意識混亂的老人取尿可能要單導）。11：Port-A 那套在抗生素後才抽 note 0 分（理由不同：DTP 不可靠）。12 的「穿刺在新抗生素前」是 major −5，但 12 本來就不該加新抗生素 | 同意寫進 decisions.md（13 #11 #32、10 #12） |
| D6 | **嚴格順序 `same_message` 的預設**（decisions.md 2026-12-12，待使用者確認）：`ok` 預設、`in_order`、`not_ok`；DC 的培養等於沒抽 | 10、11、12、13 | decisions.md 建議發燒病例用預設 `ok`（台灣病房培養和抗生素通常一起開，護理師先抽培養），new_case.md 也說「一般用預設 ok 就好」。但 **10、11 要的是 `in_order`**（同一則訊息裡血液培養寫在前面才算對），12、13 用 `ok` | ⚠️ 病例間不一致（見 2.2 I1）。先確認 decisions.md 這兩條，再決定 10、11 要不要改成 `ok`（10 #11、11 #11） |
| D7 | **輸液量的接受範圍** | 10、11、13 | 三個病例一致：晶體液（NS、LR、Plasma-Lyte、未指定）接受 500–2,000 mL，Clerk 預設 1,000 mL；標準寫 SSC 2021 的 30 mL/kg；台灣常見「NS 500 mL 快速滴注再評估」**沒有書面出處**。11 另外說明引擎不判斷輸液量對病情的影響 | 同意三個病例一起用這個範圍（10 #14、11 #16、13 #26） |
| D8 | **Clerk 寫「廣效抗生素」對應哪個藥** | 10、11、12、13 | 10 → meropenem（本例正確答案，作者擔心太寬，備案 pip-tazo）；11 → cefepime；12 → Tazocin（本例是「不適當」的藥）；13 → cefepime（建議，待你決定） | ⚠️ 病例間不一致（見 2.2 I3、2.5）。原則是「對應本例的正確答案」還是「台灣最常見的廣效藥」？（10 #30、11 #23、12 #16、13 #16） |
| D9 | **urgent 階段額度用 3（預設 2）** | 10、11、12、13 | 10 p2、p3；11 p1；12 p1、p2；13 p2。理由都類似：「1 小時內」比「幾分鐘」寬，讓使用者能做一兩件相關的事，但「先排檢查再等報告」會用完 | 要不要乾脆在 docs/pacing.md 定一個「感染病例 urgent 額度 3」的通則，或改回 2／immediate（10 #7、11 #4、12 #9 #19、13 #7） |
| D10 | **感染病例的抗生素第一優先嚴重度** | 10、11、13 | 10 s_abx critical；11 s_abx critical；13 s_abx **major**（排在類固醇之後的 p3，延誤不會失敗） | ⚠️ 病例間不一致（見 2.2 I4）（10 #8、11 #5、13 #15） |
| D11 | **escalation 偏離通則** | 10、12、13 | 通則是「第一優先沒做完不換階段、最後一段通常是失敗」。10 p1：escalation 第 2 段由護理師主動報 vital signs，設 `vitals_known` 讓病例自己進 p2；12 p1：最後一段是意識混亂、不失敗（漏看膝蓋一晚不立即致命，結束時仍會未通過）；13 p3：沒給抗生素只會發燒發抖、不失敗 | 同意這三種例外？12 號建議把「漏看但不致命的階段最後一段可以不是失敗」寫進 decisions.md（10 #15、12 #10、13 #15） |
| D12 | **問病史步驟的分數** | 10、11、12、13 | hyperk_ckd4 的慣例是 minor、0 分。10 s_ask_esbl、11 s_ask_chemo、12 s_ask_meds／s_ask_diarrhea 照慣例 0 分；13 s_ask_steroid **major 5 分**（理由：藥物整合是這個病例的核心） | 同意 13 例外？（10 #19、13 #21） |
| D13 | **敗血症辨認不單用 qSOFA**（SSC 2021 Strong） | 10（提出）、11、12、13 | 10 劇本同時寫 qSOFA、SIRS、NEWS2，建議寫進 decisions.md；11 不用 qSOFA 評分（review #25）；12 用「qSOFA 0」當「病人穩定、不用升級」的理由之一（review #7、p1 講解）；13 情境寫「qSOFA 3 分」 | ⚠️ 用詞要不要統一：12 的講解是否改成不只靠 qSOFA |
| D14 | **新的共用主題 ID 統一** | 10、11、12、13 | 同一個概念各病例取了不同 ID：肋脊角叩痛三個、關節檢查兩個、近期抗生素兩個、過去培養史兩個 | ⚠️ 病例間不一致（見 2.2 I20、第 6 節）。選一個 ID 再改字庫（10 #31、12 #25、13 #31） |
| D15 | **理學檢查算「做到」**（步驟、條件用 `exam:`） | 10、11、12、13 | 10、12、13 都說引擎還不支援、要新機制；11 的必要步驟直接寫 `done exam:lines.site` 等，假設已經支援。四個病例對引擎現況的描述不一致 | ⚠️ 見 2.2 I14、第 5 節 M2。寫 case.json 前先確認引擎實際行為 |
| D16 | **培養、報告「病例內不回來」的表示法** | 10、12、13（11 只在回饋） | 10：培養寫「已送出、結果要 1–3 天」，labs 的 value 能不能是文字待確認；13：cortisol、ACTH 明天才發，要新的 turnaround（`next_day`），替代用 routine；12：培養寫「培養中」 | 統一一個做法（見第 5 節 M8）（10 第 3 節 #9、13 #12） |


**使用者 2026-12-12 回覆「都照你建議」後的確認**：D4（及時和選對分開，當成感染病例通則）、D6（`same_message` 預設 `ok`，病例 10 已用；**11 還是 `in_order`、`strict: true`，之後要改**）、D8（Clerk 種類對應該病例的正確答案；12 要改）、D14（共用字庫 ID）、D15、D16（理學檢查當做到、培養不回來：照 decisions.md 2026-12-12 的實作）；decisions.md 2026-12-12 的 14 條引擎機制都已確認。其餘（D1、D2、D3、D5、D7、D9、D10、D11、D12、D13）還沒決定。

### 2.2 ⚠️ 病例間不一致

**解決狀況（2026-12-12）**：沒有任何一條是你決定的；病例 10 已寫 case.json，所以「10 的欄」是實作現況，其他三個病例還沒寫。標「✅ 已改」是 10 的實作改了、其他病例還是舊寫法；標「⏳ 未解決」是四個病例還沒統一，等你決定。I1 ✅ 10 已改成 `ok`（11 還是 `in_order`）；I2、I3、I4、I5、I6、I7、I8、I9、I10、I11、I12、I13、I16、I17、I19 ⏳ 未解決（10 照自己的骨架寫了）；I14 ✅ 已查清楚（引擎支援，第 5 節 M2），11、13 的寫法要改；I15 ✅ 10 實測：比對器認不得 µg/kg/min，10 不要求 R 寫速度（第 5 節 M18），13 要先測；I18 ✅ 10 已把 acetaminophen 的台灣出處寫進 formulary，11、12 可以共用；I20 ✅ 10 已定案（`exam:back.cva`、`meds.recent_antibiotics`、`pmh.prior_cultures`，review #47），11、12、13 要改成同一個 ID，字庫已加。

| # | 項目 | 10 腎盂腎炎 | 11 FN | 12 偽痛風 | 13 腎上腺危象 | 病例寫的理由／備註 |
|---|---|---|---|---|---|---|
| I1 | ⚠️ 血液培養 → 抗生素的順序規則 | `in_order`、major −10 | `in_order`、major −10 | `ok`、major −5 | `ok`、minor −3 | decisions.md、new_case.md 都建議發燒病例用 `ok`。10、11 寫骨架時這個機制還沒定案；11 提的欄位 `strict: true` 跟實作的 `same_message` 不同 |
| I2 | ⚠️ 選錯抗生素算不算「及時給了」 | 算（ceftriaxone 也滿足 s_abx），另扣 s_abx_esbl | 不算（ceftriaxone 不滿足 s_abx，繼續惡化），另記 x_ceftriaxone −10 | — | 類固醇：dexa、mPSL 都算，記 note | 11 的理由：重複 critical 會讓回饋重複 |
| I3 | ⚠️ Clerk「廣效抗生素」 | meropenem | cefepime | Tazocin | cefepime（建議） | 12 對應到本例不適當的藥（x_escalate_broad），等於 Clerk 寫「廣效抗生素」就會被扣 −10 |
| I4 | ⚠️ 抗生素第一優先的嚴重度 | critical 20 | critical 25 | — | major 10 | 13 開場就是發燒＋低血壓（qSOFA 3），但抗生素排在類固醇之後、不會失敗；13 的抗生素在 p1、p2 是 focused，不扣額度 |
| I5 | ⚠️ NSAID 的錯誤分量 | x_nsaid 不適當 minor 0（敗血症＋AKI） | x_nsaid 不適當 minor −3 | x_nsaid **禁忌** major −10（Clerk minor −5）（心衰竭＋CKD） | x_nsaid 不適當 minor 0（低血壓、腎前性） | 10、12 都把 NSAID 寫成誘答（ketorolac「止痛針」、Voren）。13 沒附書面出處（13 #24） |
| I6 | ⚠️ minor 錯誤的扣分 | 0 | **−3**（x_nsaid、PGY 的 vancomycin） | 0 | 0 | config 的預設是 minor 0；11 是唯一給 minor 負分的 |
| I7 | ⚠️ 通知學長／主治 | 必要 minor 5 | 中性 | 中性 | 必要 **major** 5 | 10、13 的 Clerk 都改建議 |
| I8 | ⚠️ 停 amlodipine | 建議 2（BP 104/58、會惡化成休克） | — | — | 必要 major 5 | 13：今天早上有給 |
| I9 | ⚠️ lactate | 必要 major 5（Clerk minor） | 建議 2 | 沒列（free） | 必要 minor 3（Clerk 建議） | 10：SSC 只是 Weak，但你列為學習重點 |
| I10 | ⚠️ 血液培養步驟 | major 10 | 周邊 major 10＋Port-A major 5 | major 10 | major 5 | |
| I11 | ⚠️ 尿液檢查（兩個病例都是泌尿道來源） | UA minor 5＋尿液培養 major 5 | 建議 2 | 中性 | UA 或尿液培養任一 minor 3 | |
| I12 | ⚠️ first_bonus | p2 +5 | p1 +10 | p1 +5、p2 +5 | p2 +10 | |
| I13 | ⚠️ 輸液步驟 | 必要 major 10 | 立即關鍵 critical **0 分**（只在休克分支） | — | 立即關鍵 major 10 | 情境不同（10 未休克、11 休克分支、13 已低血壓）；11 是 0 分是因為沒進過的階段也算進滿分 |
| I14 | ⚠️ 引擎能不能用理學檢查當條件 | 說 `asked` 只看病史，p1 的 next 不能用 `exam:vitals` | 必要步驟直接寫 `done exam:lines.site`、`exam:heent.oral`，當成已支援 | 說 next、escalation 的 `when` 可以用 `exam:`（isDone 支援），但步驟的 satisfied_by 不行（M1） | 說 `asked` 只看病史，要新增 `examined` | 寫 case.json 前要先查清楚；11 的三個必要步驟可能拿不到分 |
| I15 | ⚠️ norepinephrine 的 R 速度 | R 要寫速度（`rate.required_for: r`） | 不判斷劑量 | — | 中性，「R 沒有要求寫速度的藥」 | 13 另外不確定 dose.js 認不認得 mcg/kg/min |
| I16 | ⚠️ vancomycin 劑量 | 不設（x_vanco note） | 15–20 mg/kg q8–12h（≈ 1 g q12h），接受 0.75–2 g；速度不要求（待確認） | 負荷 20–25 mg/kg（≈ 1 g），**至少跑 1 小時**；R 要不要寫速度待確認 | — | 出處：11 寫 Rybak 2020 共識、12 寫 ASHP/IDSA 2020 vancomycin 共識，兩邊都沒下載 |
| I17 | ⚠️ 抗生素劑量的接受範圍 | cefepime 1–2 g；pip-tazo 2.25–4.5 g；meropenem 0.5–2 g | cefepime 只接受 2 g（1 g 偏低）；pip-tazo 只接受 4.5 g（3.375 偏低）；meropenem 1–2 g | — | 範圍待補 | 11 依 FDA 仿單的嗜中性球低下發燒劑量；10 依 EAU 2026 |
| I18 | ⚠️ acetaminophen 的台灣出處 | **有**：中國醫大新竹附醫衛教，每次 500 mg、q4–6h、24 小時 ≤ 4 g | 「沒有找出處」 | 「沒有書面出處（台灣仿單待找）」；每日上限待定（4 g 或高齡 ≤ 3 g） | 中性、不設劑量 | 10 找到的出處可以給 11、12 共用 |
| I19 | ⚠️ qSOFA 的用法 | 不單用（建議寫進 decisions.md） | 不用 | 用「qSOFA 0」當穩定的理由 | 情境寫 qSOFA 3 | 見 D13 |
| I20 | ⚠️ 同一主題不同 ID | `exam:cva`、`meds.recent_antibiotics`、`pmh.prior_cultures` | `meds.antibiotic_recent`、`infection.history` | `exam:back.cva`、`exam:extremities.joints` | `exam:abdomen.cva`、`exam:joints` | 見第 6 節 |

### 2.3 同一個藥在多個病例的劑量

| 藥 | 10 | 11 | 12 | 13 | 一致嗎 |
|---|---|---|---|---|---|
| meropenem | 1 g（接受 0.5–2 g），之後 CrCl 26–50 改 1 g q12h | 1 g q8h（接受 1–2 g） | 誘答，不判斷 | 算做到，範圍待補 | ⚠️ 下限不同（I17） |
| cefepime | 2 g（接受 1–2 g） | 2 g q8h（只接受 2 g） | 誘答 | 算做到，待補 | ⚠️（I17） |
| piperacillin-tazobactam | 4.5 g（接受 2.25–4.5 g） | 4.5 g q6h（只接受 4.5 g） | 誘答 | 算做到，待補 | ⚠️（I17） |
| ceftriaxone | 2 g（接受 1–2 g） | 陷阱，不判斷，Clerk 2 g | 已在用 2 g q24h | 2 g（接受 1–2 g） | 一致 |
| imipenem | 選配 | 500 mg q6h（待找出處） | — | — | 只有 11 寫劑量 |
| vancomycin | — | 見 I16 | 見 I16 | — | ⚠️ |
| acetaminophen | 500 mg（接受 500–1,000 mg），PO／IV／PR | 500 mg–1 g（接受 500–1,000 mg），**PR 是途徑錯誤** | 500 mg（接受 500–1,000 mg） | 中性 | 劑量一致；途徑依病例；出處見 I18 |
| norepinephrine | 起始 0.05–0.1 µg/kg/min，R 要寫速度 | 不判斷 | — | 0.05–0.5 mcg/kg/min，中性 | ⚠️ 速度要求（I15） |
| 晶體液 | 500–2,000 mL，Clerk 1,000 | 同 | — | 同 | 一致（D7） |
| prednisolone | — | — | 30 mg qd（接受 20–50 mg） | 今晚不適當；恢復口服時 20 mg 48 小時再回 10 mg | 用途不同 |
| methylprednisolone | — | — | 20–40 mg IV | 等效 20 mg（接受 20–40 mg） | 一致 |

### 2.4 院內規格（一次填）

| 規格 | 哪些病例要 | 目前的猜測 |
|---|---|---|
| meropenem 一瓶 500 mg 或 1 g | 10、11 | — |
| ertapenem（Invanz）1 g | 10 | — |
| cefepime 一瓶 1 g 或 2 g | 11 | — |
| piperacillin-tazobactam 一瓶 4.5 g | 10、11 | — |
| ceftriaxone 一瓶 1 g | 12、13 | 1 g |
| flomoxef（Flumarin）1 g | 10 | — |
| vancomycin 一瓶 500 mg 或 1 g | 11、12 | 500 mg |
| norepinephrine 一支 4 mg/4 mL、常用泡法 | 10、13 | Levophed 4 mg/4 mL |
| NS、LR 一包 500 或 1,000 mL | 10、13 | — |
| acetaminophen 口服 500 mg；針劑 1 g/100 mL 院內有沒有 | 10、11、12 | 500 mg/錠（12：Scanol） |
| prednisolone 一錠 5 mg | 12、13 | 5 mg（13：康速龍錠，北市聯醫品項） |
| methylprednisolone 一瓶 40 mg | 12、13 | 12：Solu-Medrol 40 mg；13：Medason 40 mg（北市聯醫品項） |
| dexamethasone 一支 4 mg 或 5 mg | 13 | 北市聯醫 Methasone 5 mg/mL |
| triamcinolone acetonide 40 mg/mL（台灣品項名） | 12 | — |
| colchicine 0.5 mg/錠 | 12 | 北醫附醫通告有寫 |
| diclofenac（Voren）75 mg/3 mL/amp | 12 | — |
| clarithromycin 250／500 mg/錠 | 12 | — |
| hydrocortisone 100 mg/瓶 | 13 | **已由台灣仿單確認** |
| D50W 20 mL/amp | 13 | hyperk_ckd4 已定 |
| carbapenem 要不要填管制單、值班能不能先給第一劑 | 10（11 也用 meropenem） | — |

### 2.5 Clerk 的藥物種類對應（`levels.clerk.class_map`）

| Clerk 寫 | 10 | 11 | 12 | 13 |
|---|---|---|---|---|
| 廣效抗生素 | meropenem | cefepime | Tazocin | cefepime（建議） |
| carbapenem | meropenem | meropenem | — | — |
| 第三代頭孢 | ceftriaxone | ceftriaxone（陷阱） | — | ceftriaxone |
| 頭孢菌素 | — | 不對應，護理師問哪一個 | — | ceftriaxone |
| 抗綠膿桿菌抗生素（新） | — | cefepime | — | — |
| 抗 MRSA | — | vancomycin | vancomycin | — |
| 退燒藥 | acetaminophen | acetaminophen（PO） | acetaminophen | acetaminophen |
| NSAID | ketorolac | — | diclofenac（Voren）；「消炎止痛藥」也是 | — |
| 類固醇 | — | — | prednisolone | hydrocortisone |
| 升壓劑 | norepinephrine | norepinephrine | — | norepinephrine |
| 其他 | fluoroquinolone → levofloxacin；胰島素 → regular insulin；利尿劑 → furosemide | 白血球生成素 → G-CSF | COX-2 抑制劑 → celecoxib | cls_glucose → D50W |
| 「抗生素」 | 太籠統，護理師反問 | 同 | — | 同 |
| must_name | 不設 | 不設 | 不設 | 不設 |

NSAID、類固醇的對應不同是因為病例情境不同，不一定要統一；「廣效抗生素」是 D8 要決定的。

---

## 3. 各病例

### 3.1 病例 10：fever_obstructive_pyelo（阻塞性腎盂腎炎併敗血症）

**現況（2026-12-12）**：已寫 case.json（`validate_case.py` 0 錯誤）、第 8 步測試（比對器 175 題、劇本 46 份）和第 10 步收尾都做完，**status 維持 `draft`**；第 9 步試玩由使用者做。review.md 的待確認現在有 63 條（重要 26、細節 37）；使用者 2026-12-12 回覆「都照你建議」後 18 條已確認、移到決定紀錄，編號是流水號、沒有重排；已被取代的標〔已被取代〕。

**情境**：76 歲女性、58 kg，DM 18 年、高血壓、右腎結石 8 mm 未處理，因左小腿蜂窩組織炎＋高血糖住院第 5 天（cefazolin，腿在好轉）。夜班護理師打來：「醫師，15 床林奶奶發燒 38.6 度，可以開 acetaminophen 給她嗎？」**隱藏的重點**：新出現的意識混亂（GCS E4V4M6，以為在家）、RR 24、BP 104/58（平常 130–150）、右腰痛和右側肋脊角叩痛、尿少；4 個月前 ESBL 大腸桿菌腎盂腎炎（尿、血都長，ceftriaxone、cefepime、levofloxacin、TMP-SMX 抗藥），這次住院用了 5 天 cefazolin。實際是右側近端輸尿管結石阻塞（影像照圖改成約 7 mm、L3–L4；劇本原本 9 mm），lactate 3.4、Cr 1.4（基準 0.9）。蜂窩組織炎是煙霧彈。**學習目標**：不能只給退燒藥、血壓「還可以」也要認出敗血症；先抽兩套血液培養，盡快給涵蓋 ESBL 的抗生素，輸液、lactate、UA 和尿液培養；影像找阻塞；會診泌尿科緊急引流（PCN 或 DJ）；休克時 norepinephrine。

**階段表**（case.json 現況）

| id | 情境 | urgency | 第一優先 | 額度 | 惡化路線（escalation） | 轉換條件（next） |
|---|---|---|---|---|---|---|
| p1_call | 護理師問退燒藥 | urgent | s_vitals（major 5） | 2 | 沒量 vital signs：第 1 段台詞不改病情（A1）；第 2 段護理師主動報 BP 92/50、HR 122，設 `vitals_known`（A2，review #15） | `vitals_known` → p2 |
| p2_sepsis | RR 24、血壓比平常低、意識混亂 | urgent | s_abx（critical 20；first_bonus +5） | **3** | 沒給抗生素：B1 變差（S2）→ B2 休克（S3，lactate 4.8，設 `shock`）→ B3 失敗 | 抗生素給了＋休克＋沒 norepinephrine → p6；抗生素給了 → p3 |
| p3_source | 抗生素給了，燒沒退 | urgent | s_imaging（major 15） | **3** | 沒做影像：C1（BT 39.2、BP 96/54，設 `source_worse`）→ C2 休克（已用 norepinephrine 就不套用）→ C3 失敗（段數階段內累計） | 休克＋沒 norepinephrine → p6；`hydro_known`（影像報告回來）→ p4 |
| p4_drainage | 右側水腎、近端輸尿管擴張 | urgent | s_drainage（critical 20） | 2 | D1（台詞和 C1 不同）→ D2 休克 → D3 失敗 | 休克＋沒 norepinephrine → p6；`drainage_arranged`（會診泌尿科＋已知水腎）→ p5 |
| p5_after | 引流安排好之後，交班前 | routine | — | 不限 | — | 成功：引流完成（會診後再 4 件事）＋抗生素給了 → 問診斷 |
| **p6_shock**（新） | MAP < 65、手腳冰冷（只有延誤後才會進來） | **immediate** | s_shock_pressor（critical、**0 分**） | 2 | 第 1 段「血壓還是 …，她越來越叫不醒」（補的台詞）→ 第 2 段失敗（BP 68/36） | 給了 norepinephrine → p5（引流已安排）／p4（水腎已知）／p3 |

**步驟表**（中性、多數建議步驟省略；和骨架不同的地方見 review.md 6.8）

| 步驟 | 類別 | 嚴重度 | 分數 | 層級差異 |
|---|---|---|---|---|
| s_vitals 量完整 vital signs | 立即關鍵（p1） | major | 5 | — |
| s_abx 及時給經驗性抗生素（任何 GN 活性的 IV 抗生素，含 ceftriaxone，加了 aztreonam，review #50） | 立即關鍵（p2） | **critical** | 20 | — |
| s_imaging 影像排除阻塞（腎臟超音波、腹部超音波、POCUS、CT；KUB 不算） | 立即關鍵（p3） | major | 15 | — |
| s_drainage 會診泌尿科緊急引流（consult_uro、consult_ir、PCN、DJ；**而且 drainage_arranged**，影像前的會診不算，review #52） | 立即關鍵（p4） | **critical** | 20 | Clerk 也是 critical |
| s_shock_pressor 休克時開 norepinephrine | 立即關鍵（p6） | **critical** | **0** | — |
| s_blood_cx 兩套血液培養 | 必要 | major | 10 | — |
| s_lactate | 必要 | major | 5 | Clerk minor |
| s_fluid 晶體液 | 必要 | major | 10 | — |
| s_ua 尿液常規 | 必要 | minor | 5 | — |
| s_ucx 尿液培養 | 必要 | major | 5 | Clerk minor |
| s_abx_esbl 涵蓋 ESBL（meropenem、ertapenem、imipenem） | 必要 | major | 10 | Clerk 建議 |
| s_ask_esbl 問抗生素史、培養史 | 必要 | minor | 0 | Clerk 建議 |
| s_notify_senior 通報總醫師／主治 | 必要 | minor | 5 | Clerk 建議 |
| o_bc_before_abx 血液培養在抗生素前 | 順序，**`same_message: ok`**（review #48，取代 `in_order`） | major | −10 | — |
| o_ucx_before_abx 尿液培養在抗生素前 | 順序（一般） | note | 0 | — |
| x_tmp_smx 給 Baktar（過敏、過去抗藥） | 禁忌 | **critical** | −20 | — |
| x_eswl 敗血症時做 ESWL、輸尿管鏡 | 禁忌 | major | −10 | — |
| x_apap_before_assess、x_apap_only、x_nsaid、x_furosemide、x_vanco | 不適當 | minor、note、minor、minor、note | 0 | — |
| 建議 9 項（停 cefazolin、停 amlodipine、insulin、I/O、凝血、NPO、家屬、肋脊角叩痛、休克時轉 ICU） | 建議 | — | 各 2 | — |
| 診斷 | — | — | 15（關鍵詞 ESBL 3、敗血症 3、水腎 3、結石 3、AKI 2） | — |

> **2026-12-12 試玩後更新**：病例 10 拿掉通報、高血糖等 8 個和主訴無關的步驟，涵蓋 ESBL 改成加分，滿分三個層級都是 115；以 case.json 為準，上下的表是改之前的版本

**標準解法分數**：PGY、R 滿分 130（立即關鍵 60＋first_bonus 5＋必要 50＋診斷 15），Clerk 115；標準解法都 100%（`standard_*` 劇本驗證）。另有建議加分 16＋診斷關鍵詞 11（Clerk 另加 s_abx_esbl 10、s_notify_senior 5）。

**待確認：重要（26 條）**

- 整份劇本（source/script.md）是我自己寫的，不是外部文件（review #1）
- 入院原因選「左小腿蜂窩組織炎＋高血糖」，用 cefazolin 第 5 天、腿在好轉（review #2）
- 抗藥性設計得很明確（review #3）
- 哪些抗生素算「有涵蓋 ESBL」（s_abx_esbl）（review #4）
- ertapenem 也算對（review #5）
- 抗生素的延誤額度（review #7）
- s_abx 是 critical（review #8）
- s_imaging 是 major（不是 critical）、s_drainage 是 critical（review #9）
- o_ucx_before_abx（尿液培養在抗生素前）（review #12）
- lactate 是必要（major 5 分）（review #13）
- 輸液量（review #14）
- p1 的 escalation 第 2 段讓病例自己進入 p2（review #15）
- 新增的步驟、分數（review #19）
- 影像接受床邊超音波（POCUS）（review #21）
- KUB 不算影像排除阻塞（review #22）
- 泌尿科引流的方式（review #23）
- Clerk 寫「廣效抗生素」對應哪個藥（review #30）
- 超音波報告照圖改了（review #33）
- CT 的圖（review #34）
- 結石大小全案改成約 7 mm、位置 L3–L4（review #35）
- 腎功能估算跨過 ertapenem 的調整門檻（review #42）
- 會診介入放射科（consult_ir）（review #51）
- 沒有出處的藥不設劑量判斷（review #54）
- 病情變化的寫法（review #55）
- 跨病例不一致，先照本例的骨架寫（review #58）
- formulary 補的劑量（review #59）

**待確認：細節（37 條）**

- 在 p1（還沒評估）就給 acetaminophen（review #17）
- 誘答（review #18）
- 院內規格未知，需要你提供（review #24）
- carbapenem 的院內規範（review #25）
- 劑量的台灣書面依據幾乎都沒有（review #26）
- 長庚 2022 年報的數字是我從表格讀出來的（review #27）
- SSC 2016「抗生素前先培養」和 Hour-1 bundle 的條文是依記憶引用（review #28）
- 腎功能調整（review #29）
- 病人資料的細節（review #32）
- EKG 的圖只接在心跳差 3 次/分以內的狀態（review #36）
- KUB 沒有圖（review #37）
- CXR（review #38）
- 超音波圖有修改（review #39）
- 補的狀態數值（review #40）
- 補的檢驗（review #41）
- ABG 的 A-a gradient 偏高（review #43）
- SOFA 改成比平常多 4 分（review #44）
- s_abx 加了 aztreonam（review #50）
- norepinephrine 不要求 R 寫速度（review #53）
- 字庫新增的問法要審（review #56）
- 藥物種類（review #57）
- 止痛針誘答只在 p3 延誤過一次後才出現（review #60）
- 補的護理師台詞（review #61）
- furosemide 的效果補上了（review #62）
- s_icu 改看 `shock_ever`（review #63）
- C1、D1 的 when 加了 `flags_false: [shock]`；p6 的 next 加「已引流 → p5」（review #64）
- CT 報告寫「有打顯影劑」，但 img_abd_ct 的別名有不打顯影劑的 CT（review #71）
- ertapenem 的 standard_note 補了 EU SmPC「CrCl ≤ 30 資料不足、不建議使用」（review #72）
- p2 決策點提問的「可接受」可以加問抗生素史、培養史（review #73）
- ESWL、URS 的回覆透露「要引流」，邏輯也怪（review #74）
- 放了導尿管，理學檢查還是答「沒有導尿管」（review #75）
- ABG、VBG 固定值，不隨狀態改變，數字也有小落差（review #76）
- 和骨架不同、但還沒列進 6.8 的地方（review #77）
- 劇本和 case.json 的小落差（review #78）
- 引擎、字庫問題 B1–B7（review #79）
- 其他沒有書面出處的劑量範圍端點（review #80）
- Sepsis-3 的敗血性休克定義是依記憶引用（review #81）

**已確認（使用者 2026-12-12 回覆「都照你建議」，18 條移到 review.md 第 2 節）**：#6、#10、#11、#16、#20、#31、#45、#46、#47、#48、#49、#52、#65、#66、#67、#68、#69、#70。

---

### 3.2 病例 11：febrile_neutropenia（嗜中性球低下發燒）

> **2026-12-12 更新**：25 條待確認都已決定，骨架也改了（抗生素分開評分、順序規則 `ok`、滿分 81／84／70）。**以 cases/febrile_neutropenia/review.md 為準**，下面是決定前的版本。第 2 節 I1、I2、I5、I6、I20 在病例 11 已經統一

**情境**：58 歲女性、60 kg，DLBCL 第 III 期新診斷，住院第 14 天，R-CHOP 第 1 次後第 10 天，右前胸 Port-A，無過敏；3 天前 ANC 約 1,080，原本預計這兩天出院。開場：「醫師，血液腫瘤科病房 12 床發燒，耳溫 38.3 度。傍晚抽的 CBC 還沒出來，請問要怎麼處理？」**隱藏的重點**：化療日期要自己問；病人看起來還好、血壓正常、理學檢查全部正常；CBC 回來 ANC 90、血小板 7 萬 2；MASCC 23 分但仍要住院靜脈治療。「等 CBC」是陷阱。**學習目標**：不等 CBC，化療後的發燒當成嗜中性球低下發燒；周邊和 Port-A 各一套血液培養，盡快給抗綠膿桿菌的 β-lactam；不做肛門指診、不量肛溫、不用塞劑；vancomycin 有適應症才加；從頭到腳找感染源（Port-A、口腔、肛門周圍）；延誤會惡化成敗血性休克。

**階段表**

| id | 情境 | urgency | 第一優先 | 額度 | 惡化路線 | 轉換條件 |
|---|---|---|---|---|---|---|
| p1_fever_call | 12 床發燒 38.3，CBC 還沒出來 | urgent | s_abx（抗綠膿桿菌 β-lactam；first_bonus +10） | **3** | 沒給：寒顫 39.2 → 敗血性休克 86/48（設 `septic_shock`）→ 68/36 失敗 | `abx_given`＋`septic_shock` → p3；只有 `abx_given` → p2 |
| p2_workup | 抗生素開始了，找感染源、風險分層 | routine | — | 不限 | — | 抗生素效果生效（再 6 件事）→ 問診斷 |
| p3_shock | 敗血性休克（延誤後才會進來） | immediate | s_fluid | 2 | 沒輸液：78/42 → 失敗 | `fluid_given` → p2 |

**步驟表**（ABX_OK ＝ cefepime、pip-tazo、meropenem，加字庫後加 imipenem、ceftazidime）

| 步驟 | 類別 | 嚴重度 | 分數 | 層級差異 |
|---|---|---|---|---|
| s_abx 抗綠膿桿菌 β-lactam（ceftriaxone 不算） | 立即關鍵（p1） | **critical** | 25 | 三層級相同 |
| s_fluid 休克時給晶體液 | 立即關鍵（p3） | **critical** | **0**（沒進 p3 的人也會算進滿分） | 相同 |
| s_bc_peripheral 周邊血液培養 | 必要 | major | 10 | — |
| s_bc_port Port-A 血液培養 | 必要 | major | 5 | Clerk minor |
| s_exam_port 看 Port-A | 必要 | minor | 5 | Clerk 建議 |
| s_exam_oral 看口腔黏膜 | 必要 | minor | 3 | Clerk 建議 |
| s_exam_perianal 看肛門周圍（視診） | 必要 | minor | 3 | Clerk 建議 |
| s_ask_chemo 問化療時間 | 必要 | minor | 0 | Clerk 建議 |
| s_renal 抽 Cr | 必要（R） | minor | 3 | PGY 建議 2；Clerk 建議 0 |
| o_culture_before_abx 血液培養在任何抗生素前 | 順序（嚴格，`in_order`） | major | −10 | — |
| o_port_culture_before_abx Port-A 那套在抗生素後才抽 | 順序 | note | 0 | — |
| x_ceftriaxone | 不適當 | major | −10 | 相同 |
| x_vanco_no_indication 沒適應症加 vancomycin、teicoplanin（休克時不算） | 不適當 | major | −5 | Clerk note 0；PGY minor −3 |
| x_rectal_exam 肛門指診 | 不適當 | major | −10 | 相同 |
| x_rectal_temp 量肛溫（護理師反問、確認才算） | 不適當 | major | −10 | 相同 |
| acetaminophen PR、vancomycin PO | 途徑錯誤（護理師反問） | major | 預設 −5 | — |
| x_nsaid ketorolac | 不適當 | minor | −3 | 相同 |
| x_carbapenem_stable 穩定病人用 meropenem | 不適當 | note | 0 | — |
| x_ceftazidime_note | 不適當 | note | 0 | — |
| x_antipyretic_only 只給退燒藥 | 不適當（結束時） | note | 0 | — |
| 建議 4 項（聽呼吸音、CXR、尿液、lactate） | 建議 | — | 各 2 | — |
| 診斷 | — | — | 15 | — |

**標準解法分數**：PGY 76、R 79（Cr 改必要）、Clerk 65；標準解法都 100%。另有加分 PGY 13、R 11（含診斷關鍵詞 MASCC 3），Clerk 更多（理學檢查改建議）。

**待確認：重要（17 條）**

- ★ 整份劇本是作者自寫，請整份審（review #1）
- 病人設定：DLBCL＋R-CHOP、住院中預計出院、ANC 90、Plt 7.2 萬、Cr 0.7（review #2）
- 開場加了「血液腫瘤科病房」當線索（不講的話完全沒線索去問化療），不要的話改「12 床發燒……」（review #3）
- p1 用 urgent 額度 3（「等 CBC」扣 2 之後再一件就用完），要不要改 2 或 immediate（review #4；D9）
- ★ 第一優先 s_abx 是 critical（正式模式額度用完就結束），要不要降 major（review #5）
- ★ 哪些抗生素算對：cefepime、pip-tazo、meropenem 算；建議加字庫的 imipenem 算、ceftazidime 算但記 note；ceftriaxone、levofloxacin、aztreonam、單用 vancomycin 不算（review #6；D4、I2）
- 穩定病人用 meropenem 記 note 0 分，要拿掉或改 minor（review #7）
- 沒適應症加 vancomycin：Clerk note 0、PGY minor −3、R major −5；休克時不記錯；teicoplanin 比照（review #8；I6）
- ceftriaxone 記 major −10（不升 critical，避免回饋重複）（review #9；I2）
- 肛門指診、量肛溫 major −10，塞劑途徑錯誤 major；護理師的安全反問會不會像提示（review #10）
- ★ 血液培養在抗生素前要嚴格順序（同一則訊息也要寫在前面）＝ `in_order`，和 decisions.md 建議的 `ok` 不同（review #11；D6、I1）
- 「blood culture ×2」沒寫部位：只算周邊、讓使用者自己發現（作者建議），還是護理師追問要不要從 Port-A 抽（像提示，也要新引擎欄位）（review #12）
- Port-A 血液培養在 Clerk 也是必要（minor），因為是本例學習重點（review #13）
- 找感染源的理學檢查只挑 Port-A、口腔、肛門周圍三個當必要（PGY、R），其他建議（review #14；也受 I14 引擎問題影響）
- 敗血性休克分支保留（教學模式繼續兩次才會到）、s_fluid 0 分、norepinephrine 等中性；要不要簡化成休克就失敗（review #16）
- ★ CBC 開場前已經抽了：A 用 rules 讓護理師報（不改引擎），或 B 新增 `initial_state.pending_labs`（作者建議）（review #17）
- Clerk 種類對應：廣效抗生素 → cefepime、新種類「抗綠膿桿菌抗生素」、第三代頭孢 → ceftriaxone（陷阱）、頭孢菌素不對應（review #23；D8）

**待確認：細節（8 條）**

- Cr 的評分：R 必要 minor 3、PGY 建議 2、Clerk 建議 0（review #15）
- 劑量表沒有台灣書面出處，暫用 FDA 仿單；院內規格未知（review #18；D2、2.4）
- vancomycin（Rybak 2020 未下載）、acetaminophen（沒找出處）、單次 bolus 500 mL–1 L 的出處不完整（review #19；I16、I18）
- MASCC 不評分，只當診斷關鍵詞 +3 和回饋講解；要不要改成判斷題型的決策點提問（review #20）
- R 層級「Port-A 出口紅腫」的變化版 v1 不做（review #21）
- 回饋的後續（隔天兩套血液培養長 E. coli、對 cefepime 有感受性）要不要放（review #22）
- 決策點提問的題目、選項、可接受答案（p1 只講抽培養、p3 只講 norepinephrine 算可接受）（review #24）
- 依據的限制：台灣 2005 指引只有書目、ESMO 只讀到定義、ASCO/IDSA 2018 只讀到摘要、書約 2017 年（review #25）

---

### 3.3 病例 12：cppd_pseudogout（偽痛風）

> **2026-12-13 更新**：26 條待確認使用者都已確認，case.json 和測試做完，骨架去掉支線。**以 cases/cppd_pseudogout/review.md 為準**，下面是之前的版本

**情境**：82 歲女性、52 kg，HFrEF（EF 35%）、高血壓、CKD 3b（Cr 1.3、CrCl 約 27）、雙膝退化性關節炎，因右下葉肺炎合併心衰竭惡化住院第 5 天，已改善；用 ceftriaxone＋clarithromycin、Entresto＋furosemide、enoxaparin。開場：「醫師，15 床奶奶剛剛量體溫 38.6 度。她今天早上照的 CXR，報告寫跟前幾天差不多。她現在打的是 Rocephin，要不要幫她升級抗生素？」**隱藏的重點**：病人只說「冷、沒力」，右膝紅熱腫、積液要問關節痛或檢查才知道（翻身時皺眉是線索）；尿酸 7.8、CRP 12.4、關節液 WBC 24,000 是刻意放的誘答數值；關節液 Gram stain 沒有細菌、CPP 結晶。用藥是刻意設計的：Entresto＋利尿劑（NSAID 風險）、clarithromycin＋CrCl < 30（colchicine 禁忌）。**學習目標**：住院中新發燒先從頭到腳找原因、想到院內發燒 7D，不直接升級抗生素；紅熱腫的關節先排除化膿性關節炎（血液培養、關節穿刺送細胞數、Gram stain、培養、結晶）；依共病選藥：NSAID 不適合、colchicine 禁忌、用短期類固醇。

**階段表**

| id | 情境 | urgency | 第一優先 | 額度 | 惡化路線 | 轉換條件 |
|---|---|---|---|---|---|---|
| p1_fever_call | 38.6、CXR 沒變、問要不要升級抗生素 | urgent | s_find_joint（first_bonus +5） | **3** | 沒檢查到膝蓋：翻身喊痛 → 39.0、HR 106、發抖 → 意識有點混亂（**不失敗**，review #10） | 檢查到關節 `exam:extremities.joints`（需引擎 M2 讓「全身理學檢查」也算） |
| p2_hot_knee | 右膝紅熱腫、發燒 | urgent | s_arthrocentesis（first_bonus +5） | **3** | 沒穿刺：39.1、膝更腫 → 混亂 → 失敗（總醫師接手） | Gram stain 報告回來 `jf_gram_back` → p3 |
| p3_results | Gram stain 陰性、CPP 結晶 | routine | — | 不限 | — | 成功：類固醇效果生效＋結晶報告回來 → 問診斷 |

**步驟表**

| 步驟 | 類別 | 嚴重度 | 分數 | 層級差異 |
|---|---|---|---|---|
| s_find_joint 從頭到腳檢查找到右膝 | 立即關鍵（p1） | major | 15 | — |
| s_arthrocentesis 關節穿刺（自己抽或會診骨科抽；會診風濕科不算） | 立即關鍵（p2） | **critical** | 20 | — |
| s_blood_culture 兩套 | 必要 | major | 10 | — |
| s_jf_gram_culture 關節液 Gram stain＋培養 | 必要 | **critical** | 15 | — |
| s_jf_crystal 關節液結晶 | 必要 | major | 10 | — |
| s_jf_cell 關節液細胞數分類 | 必要 | major | 5 | — |
| s_anti_inflammatory 類固醇（prednisolone PO、methylprednisolone IV、關節內 triamcinolone） | 必要 | major | 15 | — |
| s_knee_xray 膝 X 光 | 必要 | minor | 5 | Clerk 建議 |
| s_cbc | 必要 | minor | 0 | Clerk 建議 |
| s_ask_meds 問用藥 | 必要 | minor | 0 | Clerk 建議 |
| s_ask_diarrhea 問腹瀉 | 必要 | minor | 0 | Clerk 建議 |
| o_bcx_before_new_abx 血液培養在新抗生素前 | 順序（`ok`） | major | −5 | — |
| o_tap_before_new_abx 穿刺在新抗生素前 | 順序（`ok`） | major | −5 | — |
| x_nsaid（ketorolac、diclofenac、naproxen、ibuprofen、celecoxib、etoricoxib） | 禁忌 | major | −10 | Clerk minor −5 |
| x_colchicine（藥局反問、堅持才給） | 禁忌 | major | −10 | Clerk minor −5 |
| x_ia_before_gram Gram stain 前關節內注射 | 禁忌 | major | −10 | — |
| x_escalate_broad 升級成 Tazocin、meropenem、cefepime | 不適當 | major | −10 | — |
| x_steroid_before_gram Gram stain 前給全身類固醇 | 不適當 | minor | 0 | — |
| x_antipyretic_only 只給退燒藥沒穿刺 | 不適當（結束時） | note | 0 | — |
| 建議 7 項（看管路、壓傷、小腿、聽肺、acetaminophen、冰敷、會診風濕科） | 建議 | — | 各 2 | — |
| 診斷 | — | — | 15 | — |

**標準解法分數**：PGY、R 滿分 120，Clerk 115（膝 X 光改建議）；標準解法都 100%。另有加分 20–25（建議步驟＋診斷關鍵詞）。

**待確認：重要（17 條）**

- ★ 整份劇本是作者自寫，請逐段審（review #1）
- 病人設定：82 歲 HFrEF、CKD 3b（CrCl 約 27），刻意放 Entresto＋furosemide、clarithromycin、CrCl < 30 讓共病影響選藥（review #2）
- 住院用藥選 clarithromycin（不是 azithromycin）是為了交互作用的教學點；台灣 2019 肺炎指引只讀到摘要，符合你們醫院常規嗎（review #3）
- 隱藏的膝蓋：只有問關節痛或檢查才知道，一般外觀加了「翻身時會皺眉」，線索太明顯或太隱晦（review #4）
- ★ 夜間能不能做關節液結晶：劇本假設可以、和 Gram stain 一樣快；不行的話治療決定和診斷題都要改（review #6）
- 血液培養必要；不需要先升級抗生素（升級 major −10）；培養後加 vancomycin 中性；培養、穿刺前給新抗生素各 major −5（review #7）
- 關節穿刺誰做（台灣常態，沒有書面出處）：自己抽或會診骨科都算，會診風濕科不算（review #8）
- ★ 關節穿刺 critical、額度 3；太嚴可改 major（review #9；D9）
- p1 惡化最後一段不是失敗（review #10；D11）
- 消炎治療算做到的三種和劑量（全是國際出處，台灣沒有）；標準寫 prednisolone 是因為 methylprednisolone 受 clarithromycin 影響較大；關節內注射由會診科執行（review #11）
- Gram stain 前關節內注射＝禁忌 major −10；全身類固醇＝不適當 minor 0（作者判斷）（review #12）
- colchicine 本例禁忌，藥局反問、堅持才給，major −10、Clerk minor −5（review #13）
- NSAID 禁忌 major −10、Clerk minor −5；ESC 2021 原文沒讀到、台灣沒有出處；「triple whammy」講解要找到出處才寫（review #14；I5）
- Clerk 種類對應：類固醇 → prednisolone、NSAID → diclofenac（Voren）、COX-2 → celecoxib、廣效抗生素 → Tazocin、抗 MRSA → vancomycin（review #16；D8、I3）
- 分數和滿分（PGY、R 120、Clerk 115）是提案，沒有出處（review #18）
- p1、p2 都 urgent 額度 3；p1 的 focused 清單很長（7D 和從頭到腳的檢查都不扣）（review #19；D9）
- ★ 引擎要先做 M1–M4（理學檢查判斷做到、全身理學檢查算問過子主題、醫囑前提、關節內途徑），沒有就寫不了這個病例（review #24；第 5 節）

**待確認：細節（9 條）**

- 刻意放的誘答數值：尿酸 7.8、CRP 12.4／WBC 13,600／PCT 0.18、關節液 WBC 24,000（review #5）
- Voren 誘答（發現膝蓋後、還沒給消炎藥時，護理師問「要不要先打一支 Voren？」）是作者自創（review #15）
- 層級差異：問用藥、問腹瀉、CBC、膝 X 光 Clerk 改建議；colchicine、NSAID Clerk 降一級（review #17）
- 三題決策點提問的題目、可接受答案、選項（review #20）
- 成功條件：類固醇效果生效、結晶報告回來才問診斷（review #21）
- 診斷題接受的寫法、加分詞；chondrocalcinosis 不算答對；reveal_label、chief_complaint（review #22）
- 院內規格（prednisolone、Solu-Medrol、triamcinolone、colchicine、Voren、acetaminophen、vancomycin）（review #23；2.4）
- 字庫：三個撞字（免疫風濕科、crystal、Gram stain）（review #25；第 6 節）
- 圖片候選（膝 X 光、CPP 結晶），膝 X 光報告要選圖後照圖改（review #26）

---

### 3.4 病例 13：adrenal_crisis_steroid（長期類固醇病人的腎上腺危象）

**情境**：68 歲女性、50 kg，RA 15 年、prednisolone 10 mg/天已 3 年、高血壓（amlodipine）。因缺鐵性貧血住院做胃鏡、大腸鏡，清腸兩次、禁食、嘔吐、水便；入院醫囑把 prednisolone 和 MTX 一起當「RA 用藥」停掉。住院第 3 天晚上：「醫師，12 床發燒 38.4 度，血壓 84/50。小夜醫師開的 N/S 500 mL 剛跑完，血壓還是上不來。」**隱藏的重點**：長期類固醇、住院後沒續開（要問用藥）；Na 127、血糖 58／DTx 56、K 4.3（次發性，aldosterone 正常）、Eos 6%；月亮臉、皮膚薄有瘀斑；輕微泌尿道感染誘發；cortisol 1.8。**學習目標**：想到感染以外的發燒原因；輸液反應差的低血壓要想到腎上腺危象；問用藥（藥物整合）；可以先抽 cortisol 但不等，立刻 hydrocortisone 100 mg IV／IM，之後 200 mg/24h；矯正低血糖；同時抽培養、給經驗性抗生素；之後減量、會診內分泌科。

**階段表**

| id | 情境 | urgency | 第一優先 | 額度 | 惡化路線 | 轉換條件 |
|---|---|---|---|---|---|---|
| p1_call | 38.4、84/50、N/S 500 mL 跑完仍低、GCS 14 | urgent | s_fluid | 2 | 沒處理（when：還沒給類固醇）：80/48 → 76/44、GCS 13 → 70/40、GCS 10 → 摸不到脈搏，失敗 | `fluid_bolus_done`（輸液 2 件事後）→ p2 |
| p2_refractory | 又給了輸液仍 88/52；低 Na、低糖 | urgent | s_steroid（first_bonus +10） | **3** | 沒給類固醇：82/48 → 72/40（沒補糖時血糖 40）→ 失敗 | 任一注射類固醇 → p3 |
| p3_steroid_given | 血壓開始回升，誘因未處理 | urgent | s_abx | 2 | 沒給抗生素：38.9 發抖 → 96/56（**不失敗**） | 四種抗生素之一 → p4（已給過就直接跳） |
| p4_stabilizing | 回穩後續 | routine | — | 不限 | — | 成功：類固醇後 6 件事＋已給抗生素 → 問診斷 |

**步驟表**

| 步驟 | 類別 | 嚴重度 | 分數 | 層級差異 |
|---|---|---|---|---|
| s_fluid 再給晶體液 bolus | 立即關鍵（p1） | major | 10 | 相同 |
| s_steroid 注射類固醇（hydrocortisone；mPSL、dexa 也算） | 立即關鍵（p2） | **critical** | 25 | 相同 |
| s_abx 經驗性抗生素（ceftriaxone、cefepime、pip-tazo、meropenem） | 立即關鍵（p3） | major | 10 | 相同 |
| s_blood_culture | 必要 | major | 5 | — |
| s_dtx 測血糖 | 必要 | major | 5 | — |
| s_ask_steroid 問到長期類固醇、住院後沒續開 | 必要 | major | 5 | Clerk minor |
| s_hc_maintenance hydrocortisone 維持劑量 | 必要（待引擎，暫不計分） | major | 5 | Clerk minor |
| s_hold_amlodipine | 必要 | major | 5 | Clerk 建議 |
| s_notify_senior | 必要 | major | 5 | Clerk 建議 |
| s_cortisol、s_lactate、s_urine | 必要 | minor | 各 3 | Clerk 建議 |
| o_culture_before_abx | 順序（`ok`） | minor | −3 | — |
| o_cortisol_before_steroid | 順序（`ok`） | note | 0 | — |
| f_dtx_glucose DTx 後 2 件事內給 D50W（血糖 < 70） | 追蹤 | major | +5／沒做 −10 | Clerk minor |
| x_oral_steroid 只給口服 prednisolone | 不適當 | major | −5 | — |
| x_dexa_not_first、x_mpsl_not_first 沒用 hydrocortisone | 不適當 | note | 0 | — |
| x_hypertonic 3% NaCl | 不適當 | minor | 0 | — |
| x_nsaid ketorolac | 不適當 | minor | 0 | — |
| x_pressor_only 只給升壓劑沒給類固醇 | 不適當（結束時） | note | 0 | — |
| 建議 6 項（ACTH、monitor、CXR、I/O、D5W／D10W、會診內分泌） | 建議 | — | 各 2 | — |
| 診斷 | — | — | 15 | — |

本例沒有誘答、沒有禁忌類的步驟。

**標準解法分數**：PGY、R 滿分 114，Clerk 95；維持劑量的機制沒做之前是 109、90。標準解法都 100%。

**待確認：重要（21 條）**

- ★ 整份劇本是作者自寫，請審病人背景、各狀態數值、護理師台詞（review #1）
- 情境：RA 長期 prednisolone、住院做內視鏡被停藥；選 RA 而非 COPD 的理由（review #2）
- 一般外觀的月亮臉、皮膚薄瘀斑會提示用藥史，要保留還是拿掉（review #5）
- 誘因是輕微泌尿道感染，加清腸、嘔吐、腹瀉、禁食；發燒同時來自感染和腎上腺危象（review #6）
- ★ p2 用 urgent 額度 3 不是 immediate，要改 immediate 額度 2 嗎（review #7；D9）
- s_steroid critical、first_bonus +10（review #8）
- dexamethasone、methylprednisolone 也算做到，只記 note；要改 minor 嗎（review #9；D4）
- 口服 prednisolone 不算做到，記不適當 major −5（review #10）
- ★ 先抽 cortisol 只記 note、同一則訊息也算對；「等報告」靠額度處理（review #11；D5）
- ★ cortisol、ACTH 報告病例內不回來，需要新 turnaround（`next_day`），替代用 routine（review #12；D16、第 5 節）
- ★ hydrocortisone 維持劑量要新機制（看頻率或次數），在那之前不計分（滿分少 5）（review #13；第 5 節）
- norepinephrine 在 p2 算「相關但可以等」（扣 1），抗生素、輸液不扣；已給類固醇後再開不扣（review #14）
- 抗生素是 p3 的第一優先、major、額度 2，延誤不失敗；培養在前 minor −3（review #15；D10、I4）
- 抗生素算做到的四種；台灣書面依據沒找到；Clerk「廣效抗生素」建議對應 cefepime（review #16；D8）
- 低血糖用追蹤規則（DTx 後 2 件事內給 D50W，major +5／−10，Clerk minor）代替 conditional（review #17）
- 停 amlodipine 必要（PGY、R major 5）（review #19；I8）
- 通知學長必要（PGY、R major 5）（review #20；I7）
- s_ask_steroid 5 分 major，和 hyperk_ckd4 問病史 0 分不同（review #21；D12）
- hydrocortisone 起始接受 100–300 mg，< 100 偏低、> 300 只記 minor；IV、IM 都接受、不要求速度（review #25）
- 輸液接受 500–2,000 mL、Clerk 1,000；台灣沒有書面出處（review #26；D7）
- 跨病例原則：「指引說不要延誤時，先檢查再給藥只用 note 順序規則，延誤由額度處理」寫進 decisions.md（review #32；D5）

**待確認：細節（11 條）**

- 小夜醫師開了輸液卻沒抽血；可改成「抽了血但報告還沒出來」（會影響檢驗時間點）（review #3）
- 檢驗值的設計（K 正常、Na 127、血糖 58、尿 Na 45 等）；cortisol、ACTH、troponin 的參考值寫「依院內試劑」（review #4）
- D50W 40 mL（接受 20–50 mL）台灣、國際出處都還沒核對（review #18）
- cortisol、lactate、尿液各 3 分 minor；ACTH 等建議各 2 分（review #22）
- 高張食鹽水不適當沒有直接書面出處（作者判斷）（review #23）
- ketorolac 不適當沒有附書面出處（review #24；I5）
- 院內規格：N/S、Levophed、ceftriaxone、dexamethasone 4 或 5 mg（review #27；2.4）
- 決策點提問的題目、可接受答案、講解（review #28）
- 惡化台詞都是新寫的（review #29）
- 標準解法分數 114／95（機制沒做前 109／90）（review #30）
- 字庫新增：lab_acth、med_prednisolone、consult_endo、meds.steroid、meds.inpatient、ros.joint_pain、joints、abdomen.cva，和很多要補問法的主題（review #31；第 6 節）

---

## 4. 四個病例的比較

| 項目 | 10 腎盂腎炎 | 11 FN | 12 偽痛風 | 13 腎上腺危象 |
|---|---|---|---|---|
| 階段數 | 6（含只有延誤才會進的休克 p6） | 3（含只有延誤才會進的休克） | 3 | 4 |
| 立即關鍵步驟數（其中 critical） | 5（3；s_shock_pressor 0 分） | 2（2） | 2（1）；另有必要步驟 s_jf_gram_culture 是 critical | 3（1） |
| 滿分（PGY／R／Clerk） | 130／130／115 | 76／79／65 | 120／120／115 | 114／114／95（機制沒做前 109／109／90） |
| 待確認（重要／細節） | **63（26／37）**（原本 32） | 25（17／8） | 26（17／9） | 32（21／11） |
| 台灣書面出處 | 低：選藥有林口長庚 2022 院內敏感率、臺大電子報（敗血症）、台灣感染症醫學會 UTI 指引（2000）、Chao 2023 ESBL 回顧；劑量只有 acetaminophen（中國醫大新竹附醫衛教），抗生素、輸液、norepinephrine 都沒有 | 很低：台灣 2005 指引只有書目（全文 404）、慈濟 2011 只有藥物種類、臺北榮總文件沒有劑量；劑量全靠 FDA 仿單 | 低：只有 colchicine（北醫附醫轉述食藥署）；類固醇劑量、NSAID 避免、穿刺誰做、台灣肺炎指引原文都沒有 | 中：主藥 hydrocortisone 有（北市聯醫藥訊 163 期、舒爾體爽仿單），類固醇品項有（北市聯醫）；輸液、D50W、抗生素、norepinephrine 沒有 |
| 依賴的引擎缺口 | 已全部實作（第 5 節）：`same_message`、`opening.offer`、rules 延後生效、`exam:` 條件、`on_result`、`turnaround: never`、效果 `when`、`exam._by_state`；沒做：conditional（改用 p6 階段）；µg/kg/min 速度實測不能用 | 必要：嚴格順序（`in_order`）、理學檢查判斷做到（I14 待查）。建議：開場前已送出的檢驗 | **必要：M1–M4**（沒有就寫不了）。選配：opening.offer、檢驗回來改狀態 | 選配（有替代）：維持劑量判定、報告不回來 |
| 誘答 | 止痛針（ketorolac） | 無（「等 CBC」是陷阱） | 開場「升級抗生素」、Voren | 無 |

---

## 5. 引擎缺口

**2026-12-12 更新（病例 10 做完第 8 步）**：依據 engine/README.md「發燒病例需要的機制」和 docs/decisions.md 2026-12-12。M1–M13 已經實作，用 hyperk_ckd4 的 `tests/scenarios/hyperk_ckd4_mech_*.json`（`case_patch`）測過，病例 10 的劇本（`tests/scenarios/fever_obstructive_pyelo_*.json`）用到的全部通過；decisions.md 裡這些機制都標「待使用者確認」。沒做的是 M5、M14–M17；M18 實測有問題。新機制的原則不變：要當成獨立的一步做，用 hyperk_ckd4 的劇本確認沒改壞。

| # | 機制 | 哪些病例需要 | 現況 | 病例 10 的用法 | decisions.md |
|---|---|---|---|---|---|
| M1 | 嚴格順序 `same_message` | 10、11（原本要 `in_order`）；12、13 用 `ok` | ✅ 已實作：`ok`（預設）、`in_order`、`not_ok`；DC 的培養等於沒抽 | 10 用 `ok`（review #48，取代原本的 `in_order`）；11 還是寫 `in_order` + `strict: true`，要改成 `same_message` | 2026-12-12 兩條，待確認（D6） |
| M2 | 理學檢查算做到 | 10、11、12、13 | ✅ 已實作：`asked` 寫 `exam:`；`any_done`、`done` 可以寫 `history:`、`exam:`。**I14 已解決：四個病例都可以用，沒有 `examined` 欄位**；13 要改（原本說要新增 `examined`）；11 的 `done exam:…` 寫法可行（ID 要核對） | s_exam_cva（建議 2 分）、p3 決策點提問的「可接受」 | 2026-12-12，待確認 |
| M3 | 父主題合併回答、`exam._covers` | 12（必要）、11 | ✅ 已實作 | 沒用到 | 2026-12-12，待確認 |
| M4 | 開場提議 `opening.offer`、`offer_class` | 10、12 | ✅ 已實作（回「好」＝開、「不要」取消、講別的事失效） | `opening.offer: med_acetaminophen`（p1 給記 x_apap_before_assess） | 2026-12-12，待確認 |
| M5 | conditional 步驟 | 10、11、13 | ❌ 不做（validate_case.py 擋）：改用階段（escalation 設旗標 → next 進入新階段 → 第一優先 immediate、0 分） | p6_shock（review #49）；13 的低血糖要另外決定 | 2026-12-12，待確認 |
| M6 | rules 的效果延後生效 | 10 | ✅ 已實作（`after_actions`，和醫囑、`on_result` 共用 `runEffects`） | rules.uro_plan：會診後再 4 件事引流完成 | 2026-12-12，待確認 |
| M7 | `on_result` | 12、10 | ✅ 已實作 | 影像報告回來設 `hydro_known`；不用再對齊 after_actions | 2026-12-12，待確認 |
| M8 | 報告病例內不回來 | 13、10、12 | ✅ 已實作，欄位是 `turnaround: "never"`（不是 `next_day`）；13 的 cortisol、ACTH 可以直接用，不必退而求其次用 routine | 血液、尿液、黴菌培養 | 2026-12-12，待確認（D16） |
| M9 | `initial_state.pending_labs` | 11 | ✅ 已實作 | 沒用到 | 2026-12-12，待確認 |
| M10 | `actions.requires` | 12 | ✅ 已實作 | 沒用到 | 2026-12-12，待確認 |
| M11 | 途徑 IA | 12 | ✅ 已實作 | 沒用到 | 2026-12-12，待確認 |
| M12 | `done_count`、`done_freq` | 13、10（q12h） | ✅ 已實作 | 沒用到（meropenem q12h 不計分，只寫 standard_note） | 2026-12-12，待確認 |
| M13 | 效果的 `when` | 13、10 | ✅ 已實作（到期時才判斷） | 輸液（休克、已引流、感染源惡化時不套用）、沒輸液的血壓下降、norepinephrine 只在休克時有效 | 2026-12-12，待確認 |
| M14 | 沒進過的階段的步驟不算進滿分 | 11 | ❌ 沒做 | p6 的 s_shock_pressor 設 0 分變通 | — |
| M15 | 依層級改病例資料 | 11 | ❌ v1 不做 | — | — |
| M16 | 處置效果依劑量變化（輸液量） | 11 | ❌ 沒做：只檢查接受範圍 | 輸液 500–2,000 mL 都一樣 | — |
| M17 | 決策點提問的判斷題 | 11 | ❌ 沒做 | — | — |
| M18 | 劑量單位 mcg/kg/min | 13、10 | ⚠️ **實測不能用**：比對器認不得「µg/kg/min」是速度，會當成劑量 | 10 不要求 R 寫 norepinephrine 速度（review #53）；13 寫 case.json 前要先測 | 2026-12-12 沒有條目 |
| M19（新） | 理學檢查依狀態回答 `exam._by_state` | 10 | ✅ 已實作（取代 10 草稿的 `_exam_by_state`） | state_key `sepsis_state`：gcs、general、extremities.perfusion、back.cva、lines.site | 2026-12-12，待確認 |

### 5.1 病例 10 測試時發現的引擎、字庫問題（沒有改，重現的輸入）

| # | 問題 | 重現的輸入 | 影響 |
|---|---|---|---|
| B1 | 停藥的否定帶到後面沒有動詞的項目（review.md 第 3 節已記，又發現一個） | 「call 總醫師、重抽 lactate、RI SC、停 cefazolin、通知家屬」→ 通知家屬沒有被認出（決策點 p5 複選「漏了 notify family」）。停藥放最後就正常 | 使用者寫清單時把停藥放中間會漏項；寧可誤判成否定的原則下，漏的是正向醫囑 |
| B2 | 「為什麼」「原因」被 `why` 功能詞吃掉，history 主題 events.admission 自己的問法問不到 | 「為什麼住院」「住院原因」→ function why（護理師「這要你判斷喔」）；「住進來做什麼」才是 events.admission | 教材第一個問法就是「為什麼住院」，使用者問了會得到不相關的回覆 |
| B3 | 「X 再 Y」沒有「如果」「的話」時不算條件句 | 「有水腎再 call 泌尿科」→ 直接執行 consult_uro；「發燒再給 acetaminophen」→ 問 ros.fever＋給 acetaminophen | 條件句被當成現在就做；hyperk_ckd4 的「K 超過 6 再 call 我」可以，有「超過」才行 |
| B4 | 模糊比對把「Gram stain」判成 cls_statin（要確認） | 「Gram stain」→ `{class cls_statin, confirm: true}` | 單獨寫 Gram stain 會被問「是不是 statin」；病例 10 沒有 statin，影響小，但 drug_classes.json 有 statin 就會發生在所有病例 |
| B5 | 藥物種類的寫法後面接「抗生素」會多算一個籠統的種類 | 「給碳青黴烯類抗生素」→ cls_carbapenem＋cls_antibiotic（兩個）；「給碳青黴烯」只有 cls_carbapenem | Clerk 可能多被追問一次 |
| B6 | 回答「不用了」認不得是不要，只有「不用」可以 | pending confirm（泌尿科要不要再聯絡）時「不用了」→ unknown；「不用」→ confirm_no | 常見寫法 |
| B7 | 比對器測試用的檔案清單寫死在 tests/run_parser_tests.mjs（本來只有 hyperk_ckd4、drcharming），新測試集不會被跑；網頁測試、瀏覽器測試的預設清單也只有 hyperk_ckd4 | — | 已經把 fever_obstructive_pyelo 加進這三個預設清單（測試檔，不是 engine／lexicon）；11、12、13 做第 8 步時要照加 |

---

## 6. 字庫新增

ID 都是各病例的提案，要你確認。改法照 CLAUDE.md：醫囑先改 lexicon/source/ 的 xlsx 再跑 `python -X utf8 tools/xlsx_to_json.py`，改完跑 check_parser_cases.py、run_parser_tests.py，hyperk_ckd4 的題目要全部還是對的。

### 6.1 新醫囑

| ID（提案） | 名稱 | 病例 | 備註 |
|---|---|---|---|
| **med_imipenem** | imipenem-cilastatin（Tienam、IPM） | **10、11 共用** | 10 選配；11 建議並算對 |
| **med_prednisolone** | prednisolone | **12、13 共用** | 同義詞要合併：12 提 PSL、普賴鬆（待確認）；13 提 Compesolon、康速龍、PSL、pred。13 提醒 prednisone 是不同的藥，不要放同義詞 |
| med_ertapenem | ertapenem（Invanz、ETP） | 10 | 必要；台灣中文商品名待查 |
| med_flomoxef | flomoxef（Flumarin、FMOX） | 10 | 誘答 |
| med_tmp_smx | sulfamethoxazole-trimethoprim（Baktar、Bactrim、TMP-SMX） | 10 | 禁忌（過敏） |
| med_cefmetazole、med_amikacin | | 10 | 選配 |
| proc_pcn、proc_ureteral_stent | PCN、DJ | 10 | 必要；本例 `alias_of: consult_uro` |
| proc_eswl、proc_urs | 震波碎石、輸尿管鏡 | 10 | 禁忌用；URS 選配 |
| lab_urine_gram | 尿液革蘭氏染色 | 10 | 選配 |
| lab_blood_culture_catheter | 從 Port-A／CVC 抽血液培養 | 11 | 必要 |
| nurse_rectal_temp | 量肛溫 | 11 | 病例設 confirm_required |
| med_ceftazidime | ceftazidime（Fortum、CAZ） | 11 | 算對記 note |
| med_teicoplanin | teicoplanin（Targocid） | 11 | 比照 vancomycin |
| med_gcsf | G-CSF（filgrastim 等） | 11 | 中性；「升白針」口語要不要放 |
| proc_arthrocentesis | 關節穿刺 | 12 | |
| lab_synovial_routine、lab_synovial_gram_culture、lab_synovial_crystal | 關節液細胞數、Gram stain＋培養、結晶 | 12 | |
| img_knee_xray | 膝 X 光 | 12 | |
| lab_cdiff、lab_ferritin | | 12 | |
| med_colchicine、med_triamcinolone_ia | | 12 | triamcinolone 途徑 IA（M11） |
| med_diclofenac、med_naproxen、med_ibuprofen、med_celecoxib、med_etoricoxib | NSAID 各藥 | 12 | ibuprofen 在 hyperk_ckd4 只有停藥對象 |
| med_clarithromycin | | 12 | 已在用、停藥對象 |
| consult_rheum、consult_ortho | 風濕免疫科、骨科 | 12 | |
| nurse_ice_pack | 冰敷 | 12 | |
| nurse_continue_current | 維持原本的抗生素 | 12 | 選配、不評分 |
| lab_acth | ACTH | 13 | |
| consult_endo | 會診內分泌科 | 13 | |
| med_fludrocortisone、lab_acth_stim | | 13 | 選配 |

既有醫囑加同義詞（10）：img_abd_ct 加 CT KUB、stone CT、non-contrast CT；img_renal_sono 加 bedside renal sono、腎臟 echo；consult_uro 確認已有寫法。

### 6.2 藥物種類（drug_classes.json）

| 種類 | 改法 | 病例 |
|---|---|---|
| cls_carbapenem | 加 imipenem（10、11）、ertapenem（10） | **10、11** |
| cls_antibiotic（too_vague） | 加所有新抗生素 | **10、11** |
| cls_broad_spectrum | 要不要加 imipenem（10、11）、ertapenem（10：ertapenem 沒涵蓋綠膿桿菌，通常不叫廣效） | **10、11** |
| cls_steroid | 加 prednisolone（12、13）、triamcinolone（12） | **12、13** |
| cls_cephamycin（新）、cls_aminoglycoside（新） | flomoxef、cefmetazole；amikacin | 10（選配） |
| cls_antipseudomonal（新） | 抗綠膿桿菌抗生素：cefepime、pip-tazo、meropenem（＋imipenem、ceftazidime） | 11 |
| cls_gcsf（新） | 白血球生成素 | 11 |
| cls_cephalosporin、cls_third_gen_ceph | 加 ceftazidime（11 的 class_map 仍對 ceftriaxone） | 11 |
| cls_anti_mrsa | 加 teicoplanin | 11 |
| cls_nsaid | 加 diclofenac、naproxen、ibuprofen、celecoxib、etoricoxib；寫法加「消炎止痛藥」「非類固醇消炎藥」 | 12 |
| cls_coxib（新）、cls_macrolide（新，選配） | | 12 |
| cls_analgesic、cls_antipyretic | 加 ibuprofen | 12 |

### 6.3 新的病史主題

| ID（提案） | 內容 | 病例 | 備註 |
|---|---|---|---|
| ⚠️ meds.recent_antibiotics ／ meds.antibiotic_recent | 近期抗生素 | **10、11**（ID 不同） | 選一個 |
| ⚠️ pmh.prior_cultures ／ infection.history | 過去培養、抗藥菌 | **10、11**（ID 不同） | 11 的範圍較廣（含黴菌感染） |
| **ros.joint_pain** | 關節痛 | **12、13 共用** | 問法要合併（12：膝蓋痛不痛、腳會不會痛；13：關節有沒有腫、關節僵硬） |
| pmh.urologic、ros.flank_pain | 泌尿道病史、腰痛 | 10 | |
| ros.mouth_pain、ros.perianal_pain、ros.catheter_site、ros.sick_contact（可選） | | 11 | |
| pmh.gout | 痛風、關節腫過 | 12 | |
| meds.steroid、meds.inpatient | 類固醇使用、住院中的用藥 | 13 | |

### 6.4 新的理學檢查主題

| ID（提案） | 內容 | 病例 | 備註 |
|---|---|---|---|
| ⚠️ cva ／ back.cva ／ abdomen.cva | 肋脊角叩痛 | **10、12、13**（三個 ID） | 選一個；10 提醒單獨的「CVA」也是腦中風 |
| ⚠️ extremities.joints ／ joints | 關節檢查 | **12、13**（兩個 ID） | 12 的問法含「膝蓋」「浮髕試驗」 |
| full | 全身理學檢查（M3） | 12 | |
| skin.pressure、extremities.calf | 壓傷、小腿 | 12 | |
| heent.oral、perianal | 口腔黏膜、肛門周圍視診 | 11 | |

### 6.5 已有 ID、但還沒有問法的主題

| 主題 | 病例 |
|---|---|
| ros.urinary、ros.cough、ros.abdominal_pain、ros.headache、ros.rash_itch、events.admission、events.recent_procedure、baseline.function | **10、11、12、13** |
| exam：lines.site、skin.rash、neuro.meningeal、heent | **10、11、12、13** |
| ros.neck_stiffness、code_status | 10、11、13 |
| ros.consciousness_change、pmh.hypertension、baseline.mental | 10、13 |
| pmh.immune、status.lines | 11、13 |
| exam：extremities.perfusion | 10、13 |
| pmh.diabetes、status.family_present、hpi.severity；exam：abdomen.bladder、pupils | 10 |
| pmh.cancer、events.recent_meds、pmh.pulmonary；exam：rectal | 11 |
| meds.anticoagulant；exam：foley.check | 12 |
| hpi.progression、hpi.prior_episodes、ros.dizziness、ros.cold_sweat、ros.weight_change、meds.adherence、status.npo；exam：neck.jvp、abdomen.bowel_sound | 13 |

### 6.6 要注意的撞字

| 寫法 | 撞到什麼 | 病例 |
|---|---|---|
| Gram stain | 痰（lab_sputum_culture）、CSF，**加上 10 的尿液 Gram stain 和 12 的關節液 Gram stain** | **10、12**（跨病例） |
| CVA | 肋脊角叩痛 vs 腦中風病史（「有沒有 CVA 病史」） | 10、12、13 |
| 類固醇、steroid | 問「有沒有吃類固醇」（meds.steroid）vs cls_steroid 的醫囑「給類固醇」 | 13（12 也用 cls_steroid） |
| 膝蓋、關節 | 12 的病史 ros.joint_pain 問法有「膝蓋痛不痛」，理學檢查 extremities.joints 也有「膝蓋」；13 的 ros.joint_pain 和 joints 也有「關節」（總覽整理時發現） | 12、13 |
| 肛門 | rectal（指診）vs perianal（視診）；建議單獨「肛門」當歧義反問 | 11 |
| port | Port-A 血液培養 vs img_cxr 的「portable CXR」 | 11 |
| 量體溫、BT | nurse_rectal_temp vs nurse_body_temp | 11 |
| G-CSF | 同時是藥名和種類名，要放 shared_with_drug_names | 11 |
| DJ | 單獨出現要檢查 | 10 |
| trimethoprim | 字庫已有人提到 trimethoprim 是升鉀藥物 | 10 |
| amikacin level | 藥 vs 檢驗 | 10 |
| CT KUB | 要比 img_kub 的「KUB」優先（最長比對） | 10 |
| crystal | 關節液結晶 vs crystalloid（fluid_crystalloid_generic）的前綴 | 12 |
| 免疫風濕科 | consult_allergy 的同義詞，要移到 consult_rheum | 12 |
| IA | 新途徑「關節內」vs 介入放射科 | 12 |
| endo | consult_endo vs proc_intubation 的「on endo」 | 13 |
