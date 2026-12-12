# 審核清單：化療後第 10 天發燒，CBC 還沒出來（febrile_neutropenia）

- 進度：new_case.md 第 0–8 步完成（2026-12-12）。`status` 是 `draft`，試玩先當作沒問題（使用者 2026-12-12），清單在 progress.md
- 原始文件：source/script.md（作者自寫的劇本，使用者 2026-12-12 審核通過）
- 依據：refs/febrile_neutropenia/
- 第 1–42 條都已確認、做完，在「二、決定紀錄」。待確認的是第 43–60 條。編號是流水號，不重排

---

## 一、待確認

都是修比對器、寫 case.json、測試時遇到的，**已經先用合理的做法做下去**，不同意再改。

### 重要：會影響分數、病情或所有病例

| 條號 | 問題 | 現在怎麼做 | 建議 |
|---|---|---|---|
| **43** | 診斷寫「neutropenic sepsis」「嗜中性球低下併敗血症」要不要算對 | 現在算錯。其他同義寫法試玩後已經算對（見決定紀錄「試玩回報」） | 只在休克過才貼切，請你決定 |
| **44** | 「等 CBC」算等待，扣 2 點。但「等 CBC 出來**再說**」「等 CBC 出來**再決定**」「等 CBC **確認 ANC**」是條件句：護理師請你講清楚，**不扣額度** | 照第 36 條的界線（後面有「再…」就是條件句） | 先維持，試玩時看會不會常這樣寫。要算等待的話，可以只收「再說」「再決定」後面沒有別的字的 |
| **45** | 休克時先輸液、還沒給抗生素，劇本沒寫會怎樣 | 病情不變；給了抗生素之後才好轉 | 照這樣 |
| **46** | 正式模式玩不到休克（p3）：p1 額度用完就是 critical、直接結束 | 休克分支只有教學模式「繼續」之後才會出現 | 照這樣，和病例 10、模式規格一致 |
| **47** | 診斷寫「DLBCL 淋巴瘤」會加兩次 2 分，因為加分詞是逐個算 | 額外加分多 2 分，百分比不受影響 | 照這樣 |
| **48** | 沒有劑量出處的藥：ceftriaxone、ceftazidime、vancomycin | PGY、R 沒寫劑量會追問，寫了不判斷高低。imipenem 用 formulary 已有的 500 mg q6h，出處是泌尿道適應症（EAU 2026） | 照這樣，找到出處再補 |
| **49** | 塞劑原本反問「要改口服嗎？」，回答「好」會被當成**堅持用塞劑**、扣 5 分 | 反問改成「確定要用塞劑嗎？」；口服 vancomycin 改成「確定要口服嗎？」。引擎改成聽得懂「改口服」「改 IV」，換途徑、不記錯（所有病例都適用） | 照這樣 |
| **50** | `prohibited` 的觸發條件寫 `exam:rectal` 時不會判斷（原本只在執行醫囑時看） | 引擎加上「做完理學檢查也判斷」（evaluation.js `onExam`）。其他病例沒有這樣寫，不受影響 | 照這樣 |

### 細節

| 條號 | 項目 | 做法 |
|---|---|---|
| 51 | 否定詞多幾個 | 「不做」「不加」「不打」「不需要」等也算否定，所有病例都適用 |
| 52 | 「不等 CBC，直接給 cefepime」 | 原本當成條件句，現在照給 |
| 53 | 否定的範圍 | 「cefepime 2 g IV 先不要」算否定；「acetaminophen 500 mg 不要塞劑」只否定途徑，藥照開（接著問途徑） |
| 54 | 第 38 條刪字庫時 | 除了 Port-A 的寫法，lab_blood_culture 的「周邊一套」等 5 個也刪了，改由引擎看部位 |
| 55 | 「piperacillin/tazobactam」 | 原本被斜線切開、聽不懂，加進 med_pip_tazo 的同義詞。單獨的 piperacillin 是另一個藥，沒有加 |
| 56 | 補的台詞 | 休克過又沒選對藥時「還是在發燒」；量肛溫之後「和耳溫差不多」，不給新數值 |
| 57 | 休克後輸液再 2 件事才好轉 | 旗標 `shock_fluid_worked`。避免很晚才輸液時，同一則訊息就完全好轉 |
| 58 | p3 決策點提問 | 「血壓 86/48」改成「血壓還是很低」：再延誤一次之後是 78/42，數字會對不上 |
| 59 | Clerk 藥物種類 | 多對應 fluoroquinolone、頭黴素、aminoglycoside、NSAID（照病例 10） |
| 60 | 字庫原有的問題，沒有改 | 「看腳有沒有水腫」會多做一項蜂窩性組織炎的檢查；單獨打「NS」會反問是會診神經外科還是輸液（要寫「給 NS」或「N/S」） |

還要做的核對：CXR 的授權頁（Open-i 恢復後，見 images/CREDITS.md）。

---

## 二、決定紀錄

使用者 2026-12-12 回覆「照建議做」（第 1–25、35–42 條）、「照建議」（第 26–34 條）。第 35–42 條同一天做完。「原條號」是待確認時的編號。

| 原條號 | 項目 | 決定 |
|---|---|---|
| 1、2 | 劇本和病人設定 | 同意。改兩個算錯的地方：住院天數第 14 → **第 15 天**；休克時 MASCC 18 → **約 10 分** |
| 3 | 開場、入院診斷 | 開場拿掉「血液腫瘤科病房」。`patient.admission_dx`「瀰漫性大 B 細胞淋巴瘤（新診斷）」，不寫化療 |
| 4、5 | p1 | urgent、額度 3；第一優先 critical |
| 6、9 | 抗生素評分 | **及時和選對分開**（decisions.md 2026-12-12 通則）：s_abx critical 20，任何有革蘭氏陰性菌活性的 IV 抗生素都算；s_abx_antipseudo major 10，cefepime、pip-tazo、meropenem、imipenem、ceftazidime，三個層級都必要。拿掉 x_ceftriaxone（避免重複扣） |
| 新 | 只給了沒選對的藥 | 不會休克，但燒不退，護理師回報；換成對的藥才好轉、才進到診斷 |
| 7 | 穩定病人用 carbapenem | note 0 分（meropenem、imipenem）；ceftazidime 也是 note |
| 8 | 沒適應症加 vancomycin、teicoplanin | Clerk note、PGY minor **0**（原本 −3）、R major −5；休克時不記錯。x_nsaid 也改 minor **0**，和其他病例一致 |
| 10 | 肛門指診、量肛溫、塞劑 | 指診、肛溫 major −10；塞劑途徑錯誤 major −5。護理師的反問保留 |
| 11 | 培養在抗生素前 | `same_message: ok`；先給抗生素、之後才抽 major −10 |
| 12 | 「blood culture ×2」沒寫部位 | 只算周邊，護理師回「從手上抽好血液培養了」，不追問 Port-A |
| 13 | Port-A 血液培養 | Clerk 也必要（minor） |
| 14、15 | 找感染源、Cr | 照原案 |
| 16 | 休克分支 | 保留；s_fluid 0 分；不判斷輸液量；**休克後給的輸液才算** |
| 17 | CBC | `initial_state.pending_labs`，4 件事後回來 |
| 18、19、25 | 依據 | 先用 FDA 仿單，標「沒有台灣書面出處」；acetaminophen 用病例 10 找到的台灣出處；vancomycin 不設劑量判斷 |
| 20、21 | MASCC、R 層級變化 | MASCC 只當診斷加分詞和回饋；R 層級變化不做 |
| 22 | 後續 | 放。培養改成 *Pseudomonas aeruginosa*（原本 *E. coli*） |
| 23 | Clerk 種類對應 | 照第四節「Clerk 的藥物種類對應」 |
| 24 | 決策點提問 | 照第四節階段表；p1 回答沒選對的藥改成「可接受」 |
| 26 | CXR 圖 | 接受（CC BY-NC-ND 4.0，不能商用、裁切、加標註）。圖上 Port-A 沒接針，報告不提接針 |
| 27 | 單用 levofloxacin、amikacin、aztreonam | 和 ceftriaxone 一樣走「燒不退」（簡化） |
| 28 | 補的狀態數值 | 照劇本第 7、14 節「第 4 步補」 |
| 29 | B 肝篩檢 | 保留「化療前 HBsAg、anti-HBc 都是陰性」 |
| 30 | `events.recent_labs` | 新增，第 6 步加問法 |
| 31–34 | 20:30、林護理師；補的檢驗；EKG 只有文字；腹部 CT 的淋巴結 | 照草稿 |
| 35 | 否定的理學檢查 | 「不要做肛門指診」「不做 DRE」不做檢查、不算一件事。病史不套用否定 |
| 36 | 「等 CBC」 | 整段只有「（先）等＋檢驗或檢查」時算等待；「等 K 回來再決定要不要洗腎」仍是條件句 |
| 37 | 單獨的「肛門」 | 反問「肛門要看什麼？」，不會改到前一個醫囑的途徑；「看肛門」仍是視診 |
| 38 | 血液培養的部位 | 依句子裡寫到的部位開或取消（engine/culture.js）；「blood culture ×2」仍只開周邊。字庫多餘的 Port-A 寫法已刪 |
| 39 | 塞劑 | 「塞劑」「suppository」就是 PR |
| 40 | ANC | 加進 lab_cbc 的同義詞；「上次的 ANC」仍是問病史 |
| 41 | 病例 10 的 class_map | 加 `cls_antipseudomonal` → med_meropenem |
| 42 | cefepime 單用 | 標準答案不變，照 IDSA 2010；FDA 仿單的差異寫在 cefepime 的 standard_note |
| 新 | **只處理發燒這一件事**（使用者 2026-12-12，和病例 10 一致） | 該做的、做了比較好的步驟和分數都不變。去掉支線：MASCC 風險分層（診斷加分、提問講解、回饋重點）；抗生素（含沒選對的）給了之後 **6 → 2 件事**就有結果，不用找別的事做；p2 提問改成「感染源要從哪裡找？」。取代第 20 條 |
| 新 | 好轉之後不馬上問診斷 | 護理師問「還有其他要處理的嗎？沒有的話跟我說『結束』」，說結束時才問診斷。原因：問了診斷之後，下一則不管打什麼都整句當成診斷，後面的檢查會被吞掉、診斷也算錯；改成 2 件事之後更容易發生。引擎沒有改 |
| 試玩 | 診斷寫法 | 「嗜中性球低下造成的發燒」原本判錯。改成「嗜中性球低下」和「發燒」的意思都有就算對，「FN」也算（使用者 2026-12-12） |
| 試玩 | 「觀察port-A狀況」 | 原本當成等待、扣 2 點額度；「Port-A 狀況」聽不懂。現在都等於看 Port-A（比對器，所有病例適用） |
| 試玩 | 看肛門周圍 | 使用者：「真的有人會去觀察肛門嗎」。從必要 minor 改成三個層級都是建議（加 3 分），**問「肛門會不會痛」或看外觀都算**；p2 提問的答案拿掉這項。臺北榮總的檢查項目有列肛門、會陰，但沒症狀時先問比較符合實際。滿分 PGY 81 → **78**、R 84 → **81**，Clerk 70 不變 |
| — | 病史、理學檢查 ID | 用共用的 `meds.recent_antibiotics`、`pmh.prior_cultures` |
| — | 床邊確認 | 幾秒鐘的確認（意識、灌流、管路、過去病史）列進 p1、p3 的 focused（decisions.md 2026-12-12，使用者試玩病例 10 後的通則） |
| — | 原始文件 | 作者寫劇本當原始文件；教材只引用概念 |

---

## 三、原文件的事實、補上的內容、改掉的內容

### 原文件的事實（source/script.md）

| 類別 | 內容 | 劇本節次 |
|---|---|---|
| 病人 | 58 歲女性、60 kg、158 cm、血液腫瘤科 12 床、無過敏、ECOG 1、全力救治 | 1 |
| 背景 | DLBCL III 期新診斷；住院第 3 天放右前胸 Port-A；住院第 5 天 R-CHOP 第 1 次；今天化療後第 10 天；3 天前 WBC 1,800、ANC 約 1,080 | 2 |
| 用藥 | allopurinol 100 mg PO TID、ondansetron 8 mg PO PRN；沒有預防性抗生素、抗黴菌藥、G-CSF；這次住院沒用過抗生素 | 4 |
| 病史 | 發冷、累；沒有咳嗽、喘、胸痛、頭痛、喉嚨或嘴巴痛、腹痛、腹瀉、排尿症狀、肛門痛、Port-A 痛、皮疹；沒有抗藥菌或黴菌感染史；沒有 COPD | 3、6 |
| 生命徵象 | 開場 BT 38.3（耳溫）、HR 104、BP 118/72、RR 18、SpO₂ 97%；有效後 37.8／92／120/72；沒選對藥 38.9／112；延誤三段；休克後輸液 100/60 | 7 |
| 理學檢查 | 全部正常（Port-A、口腔、肛門周圍都正常）；休克時四肢偏冷 | 8 |
| 檢驗 | WBC 600、segment 15%（ANC 90）、Hb 9.6、Plt 72,000、Cr 0.7、lactate 1.6（休克 4.1）、CRP 5.2、PCT 0.32、UA 正常等 | 9 |
| 影像 | CXR 正常，Port-A 尖端在上腔靜脈下段（照圖寫） | 10 |
| 處置 | 不等 CBC；周邊＋Port-A 血液培養；cefepime 2 g IV（或 pip/tazo 4.5 g、meropenem 1 g）；不加 vancomycin；從頭到腳找感染源；MASCC 23 | 11、12 |
| 不該做 | 等 CBC、只給退燒藥、ceftriaxone、肛門指診／肛溫／塞劑、沒適應症加 vancomycin、先給抗生素才抽培養、NSAID | 13 |
| 惡化 | 三段（寒顫 → 敗血性休克 → 失敗）；休克後要給輸液 | 14 |
| 護理師台詞 | 開場、CBC 回報、培養、給藥、肛溫反問、塞劑反問、有效、惡化 | 15 |
| 後續 | 隔天兩套血液培養 *Pseudomonas aeruginosa*（只放回饋） | 16 |

### 補上的內容（不在劇本，已記進 case.json 的 `authoring_notes.added_not_in_source`）

都寫在 source/script.md，標「第 4 步補」：

| 類別 | 內容 |
|---|---|
| 病史 | B 肝篩檢陰性、尿量、出血、頭暈／昏倒／心悸、腰痛、腿痛、最近一次吃東西、吃多少、平常意識、抗凝血劑、家屬、氧氣、哪裡痛、以前有沒有這樣、其他住院史 |
| 狀態 | 5 個狀態的 vital signs 和意識（燒不退、只給 norepinephrine、休克再延誤、休克失敗、休克後生效）、各狀態的 lactate、退燒藥降 0.6 度 |
| 理學檢查 | 微血管回充、瞳孔、腸音、肋脊角、關節、壓傷、頸靜脈、各狀態的一般外觀 |
| 檢驗 | 約 30 項（劇本第 9 節），ABG、VBG 分開場和休克 |
| 影像 | EKG、超音波、CT 等文字報告 |
| 設定 | 20:30、林護理師 |
| 台詞 | 燒不退、休克過後好轉、休克沒輸液再延誤的護理師台詞 |

### 第 7 步寫 case.json 時補上的內容

列在 case.json 的 `authoring_notes.added_not_in_source`、`changed_from_source`：

| 類別 | 內容 |
|---|---|
| 技術旗標 | `antipseudo_due`、`wrong_abx_due`（給藥再 2 件事後設，好轉和燒不退由 rules 判斷）；`shock_fluid_worked`（休克後輸液再 2 件事後設） |
| 狀態 | 休克時先輸液、還沒給抗生素：病情不變；這時加 norepinephrine 到 92/52 |
| 台詞 | 休克過又沒選對藥時的「還是在發燒」；量肛溫之後「和耳溫差不多」；會診、周邊 IV、monitor、痰培養、糞便潛血的回覆 |
| 講解 | 抗生素、決策點、提示三層、步驟、禁忌、debrief 的文字 |
| Clerk 種類 | 多對應 fluoroquinolone、頭黴素、aminoglycoside、NSAID（照病例 10） |
| 改寫 | 塞劑、口服 vancomycin 的反問改成「確定要…嗎？」；p3 提問的「86/48」改成「血壓還是很低」；meds 改條列式 |

### 改掉的內容

| 項目 | 原本 | 改成 | 理由 |
|---|---|---|---|
| 劇本第 12 節 MASCC 說明 | 寫「IDSA 2010 把住院中發燒列為高風險」 | 改用臺北榮總「住院期間感染」為高危險群 | 核對 IDSA 2010 的高風險條件，沒有「住院中發燒」這一項 |
| 住院天數 | 第 14 天 | 第 15 天 | 第 5 天化療，10 天後是第 15 天 |
| 休克時的 MASCC | 18 分 | 約 10 分 | 症狀嚴重、需要輸液也要扣 |
| 開場台詞 | 「血液腫瘤科病房 12 床」 | 「12 床」 | 入院診斷已經有線索（使用者 2026-12-12） |
| 只給 ceftriaxone 等藥 | 照樣惡化到休克 | 不會休克，燒不退 | 及時和選對分開（使用者 2026-12-12） |
| 血液培養結果 | *E. coli* | *Pseudomonas aeruginosa* | 同上，讓病程和教學重點一致 |
| 劇本第 2、6 節噁心 | 這幾天有噁心 | 化療後頭幾天噁心，現在不會 | IDSA 2010 把噁心嘔吐列為高風險的腸胃症狀，避免跟 MASCC「輕微症狀」互相矛盾 |

---

## 四、第 0–3 步的表格

### 第 0 步：需要的引擎機制

| 機制 | 用在 | 現況 | 處理 |
|---|---|---|---|
| 順序規則 `same_message` | o_culture_before_abx | 已有 | 用預設 `ok` |
| 開場前已經送出的檢驗（CBC） | 「等 CBC」陷阱 | 已有 | `initial_state.pending_labs`，due_actions 4 |
| 依層級改病例資料 | R 層級 Port-A 紅 | 還沒有 | 不做（決定紀錄原第 21 條） |
| 血液培養分部位 | 周邊 vs Port-A | 字庫沒有 | 新增醫囑 `lab_blood_culture_catheter`，不改引擎（決定紀錄原第 12 條） |
| conditional 步驟 | 休克後才要給輸液 | 還沒實作，validate_case.py 會擋 | 不用：改成 escalation 設旗標＋ p1 的 next 依旗標進入 p3_shock，輸液當 p3 的 immediate |
| 第一優先沒做完不換階段、escalation 的 `when` | p1 惡化 | 已有 | |
| 一個階段多個 next，依條件分流 | p1 → p2 或 p3 | 已有（phases.js 取第一個成立的 next） | |
| escalation 後檢查轉換 | 休克後才給抗生素 | 已有（exhaust 最後呼叫 checkTransitions） | |
| 禁忌的 trigger 用理學檢查 | `exam:rectal` | 已有（state.js isDone 支援 `exam:`） | |
| 危險醫囑反問（confirm_required） | 量肛溫 | 已有 | |
| 途徑錯誤反問（route.wrong） | acetaminophen PR、vancomycin PO | 已有 | |
| 依時機加分（first_bonus） | p1 | 已有 | |
| 處置效果依劑量變化 | 輸液量 | 沒有 | 不判斷輸液量（決定紀錄原第 16 條） |
| 效果的 `when`、理學檢查依狀態回答（`exam._by_state`） | 燒不退、休克 | 已有 | 見 draft/notes.md |
| 決策點提問回答理學檢查主題 | p2 multi | 已有（pacing.md 第五節） | |
| 診斷關鍵詞加分 | DLBCL、淋巴瘤 | 已有 | |
| 沒進過的階段的 immediate 步驟 | p3_shock 的輸液 | 已有：結束時列 not_judged；**但分數仍算進滿分**（scoring.js computeScore 不看有沒有進過階段） | 所以 s_fluid 設 0 分；first_bonus 只放 p1 |

### 第 2 步：劑量表

| 藥 | 劑量 | 途徑 | 速度 | 院內規格 | 台灣依據 | 國際依據 | Clerk 預設劑量 | 腎功能調整（CrCl, mL/min） |
|---|---|---|---|---|---|---|---|---|
| cefepime | 2 g q8h；accept 2 g（1 g 算偏低，嗜中性球低下發燒的劑量） | IV（約 30 分鐘輸注） | 不要求 | 一瓶 1 g 或 2 g？待確認 | 沒有書面出處 | FDA Maxipime 2016「Empiric Therapy for Febrile Neutropenic Patients 2 g IV Every 8 hours」；IDSA 2010 A-I（藥名） | 2 g IV | 30–60：2 g q12h；11–29：2 g q24h；< 11：1 g q24h；HD：1 g q24h（透析後） |
| piperacillin/tazobactam | 4.5 g q6h；accept 4.5 g（3.375 g 算偏低） | IV（30 分鐘） | 不要求 | 一瓶 4.5 g？待確認 | 沒有書面出處 | IDSA 2010 A-I（藥名）；FDA Zosyn 2022 院內肺炎 4.5 g q6h（美國沒有嗜中性球低下發燒適應症） | 4.5 g IV | > 40：4.5 g q6h；20–40：3.375 g q6h；< 20：2.25 g q6h；HD：2.25 g q8h＋透析後 0.75 g（院內肺炎欄） |
| meropenem | 1 g q8h；accept 1–2 g | IV（15–30 分鐘） | 不要求 | 一瓶 500 mg 或 1 g？待確認 | 沒有書面出處 | IDSA 2010 A-I（藥名）；FDA Merrem 2016 綠膿桿菌 1 g q8h | 1 g IV | 26–50：q12h；10–25：半量 q12h；< 10：半量 q24h |
| vancomycin（陷阱；休克時有適應症） | **不判斷劑量**（沒有取得出處）；參考 15–20 mg/kg q8–12h（60 kg ≈ 1 g q12h） | IV；PO 算途徑錯誤 | 不要求（待確認） | 一瓶 500 mg 或 1 g？待確認 | 沒有書面出處 | Rybak 2020 共識（**未下載**） | 1 g IV | 依血中濃度；本例 Cr 正常 |
| ceftriaxone（陷阱） | 不判斷劑量 | IV | — | — | — | — | 2 g IV | — |
| acetaminophen | 500 mg–1 g q6h PRN（一天最多 4 g）；accept 500–1,000 mg | PO、IV；**PR 錯誤（major）** | — | 500 mg 錠 | 中國醫大新竹附醫衛教：每次 500 mg、q4–6h、24 小時 ≤ 4 g（formulary 已填） | — | 500 mg PO | — |
| crystalloid（NS、LR） | 休克：至少 30 mL/kg（60 kg ≈ 1,800 mL）；accept 500–2,000 mL；不判斷量對病情的影響 | IV | — | — | 沒有書面出處 | SSC 2021 Rec. 5；Rec. 33 建議 balanced crystalloid | 1,000 mL IV | — |
| norepinephrine（休克分支，中性） | 不判斷劑量 | IV | — | — | — | SSC 2021 Rec. 37 第一線 | — | — |
| imipenem/cilastatin（字庫已有） | 500 mg q6h（EAU 2026，formulary 已填，泌尿道適應症） | IV | — | — | 沒有書面出處 | IDSA 2010（藥名） | 500 mg IV | 待補 |
| ceftazidime（第 6 步新增） | 2 g q8h（沒有找到出處，不判斷劑量） | IV | — | — | 沒有書面出處 | IDSA 2010（藥名，附「不再可靠」說明） | 2 g IV | 待補 |

台灣常用和國際不同的地方：目前沒找到台灣的劑量出處，無從比較。`standard_note` 先只寫國際出處，台灣欄註明「沒有書面出處」。

### 第 3 步之一：階段表

| id | 情境 | urgency | 第一優先 | 額度 | 轉換 |
|---|---|---|---|---|---|
| p1_fever_call | 12 床發燒 38.3，CBC 還沒出來 | urgent | s_abx（任何有革蘭氏陰性菌活性的 IV 抗生素） | **3** | `abx_given` 而且 `septic_shock` → p3_shock；只有 `abx_given` → p2_workup |
| p2_workup | 抗生素已經開始，找感染源 | routine | — | 不限 | — |
| p3_shock | 敗血性休克（只有延誤後才會進來） | immediate | s_fluid（crystalloid） | 2 | 休克後給了 crystalloid（`shock_fluid_given`）→ p2_workup |

旗標：`abx_given`（ABX_GN 的效果，立即）；`antipseudo_given`（ABX_OK 的效果，立即）；`abx_effect`（ABX_OK 再做 2 件事後）；`septic_shock`（p1 escalation 第 2 段）；`shock_fluid_given`（crystalloid 的效果，`when` septic_shock）。

**選對了沒**（p2）：給了 ABX_OK，再 2 件事 → 好轉，護理師問還有沒有要處理的；說「結束」時問診斷。只給了其他 ABX_GN，再 2 件事、還沒換藥 → 燒不退，護理師回報，不會休克、不會成功；換成 ABX_OK 才好轉。

**p1 escalation**（每段 `when: {flags_false: ["abx_given"]}`）：

| 段 | 病情 | 護理師 | outcome |
|---|---|---|---|
| 1 | BT 39.2、HR 118、BP 108/64、RR 22；寒顫 | 醫師，12 床開始發抖，一直說好冷，耳溫 39.2，心跳 118。 | |
| 2 | BP 86/48、HR 128、RR 26、SpO₂ 94%、嗜睡、GCS 13、lactate 4.1；`septic_shock` | 醫師，12 床血壓掉到 86/48，呼吸變快，要大聲叫她才回答。 | |
| 3 | BP 68/36、HR 138 | 醫師！12 床血壓只剩 68/36，叫不太醒！ | failure |

正式模式：s_abx 是 critical，第 1 段就結束。教學模式：暫停，「繼續」額度補滿。

**p3_shock escalation**（每段 `when: {flags_false: ["shock_fluid_given"]}`）：

| 段 | 病情 | 護理師 | outcome |
|---|---|---|---|
| 1 | BP 78/42、HR 134、lactate 4.8 | 醫師，12 床血壓還是很低，78/42。 | |
| 2 | BP 62/30、HR 140 | 醫師！12 床叫不醒了，血壓只剩 62/30！ | failure |

台詞只講護理師看得到的東西（沒有提 monitor）。

**決策點提問**（做錯才問）：

| 階段 | 類型 | 題目 | 算對 | 可接受 | 選擇題（正確的打 ✓） |
|---|---|---|---|---|---|
| p1 | first | 12 床發燒 38.3，CBC 還沒出來，你現在最優先要做什麼？ | cefepime、pip/tazo、meropenem、imipenem、ceftazidime | 只講抽血液培養（周邊或 Port-A），或只講其他 ABX_GN：「培養抽完要馬上接抗生素，不能等；抗生素要涵蓋綠膿桿菌，ceftriaxone 不夠」（引擎只有一段 `feedback_acceptable`，兩種情況合寫） | ✓ 抽完血液培養馬上給抗綠膿桿菌的 β-lactam（例如 cefepime）／等 CBC 確認 ANC 再決定／先給退燒藥觀察／給 ceftriaxone，再加 vancomycin |
| p2 | multi | 抗生素開始了，感染源要從哪裡找？ | expected：`exam:lines.site`、`exam:heent.oral`、`exam:perianal`、`img_cxr` | — | 沒有選擇題，直接講解 |
| p3 | first | 血壓 86/48，抗生素已經給了，現在最優先要做什麼？ | crystalloid（NS、LR、Plasma-Lyte、未指定 crystalloid） | 只講 norepinephrine：「升壓劑可以早點從周邊開始，但要同時給足輸液」 | ✓ 給 crystalloid 輸液／先等 lactate／再加一種抗生素／先照 CXR |

講解（feedback_correct／wrong）的重點：
- p1：化療後第 7–14 天是白血球最低點，3 天前 ANC 已經在掉；嗜中性球低下的感染症狀不明顯、進展快，不等 CBC。先抽周邊和 Port-A 各一套血液培養，馬上給抗綠膿桿菌 β-lactam（ASCO/IDSA 2018：1 小時內）。ceftriaxone 沒涵蓋綠膿桿菌；vancomycin 不是常規
- p2：從頭到腳找感染源，嗜中性球低下的發炎反應弱，要看口腔黏膜、Port-A（肛門先問會不會痛，會痛再看外觀，不做指診、不量肛溫）、皮膚、肺；CXR、尿液
- p3：敗血性休克，SSC 2021：至少 30 mL/kg crystalloid；MAP 目標 65，輸液後還低就加 norepinephrine；這時加 vancomycin 有適應症

### 第 3 步之二：步驟表

- **ABX_OK**（抗綠膿桿菌 β-lactam）：med_cefepime、med_pip_tazo、med_meropenem、med_imipenem、med_ceftazidime（第 6 步新增）
- **ABX_GN**（有革蘭氏陰性菌活性，清單同病例 10 的 s_abx）：ABX_OK ＋ med_ceftriaxone、med_ertapenem、med_flomoxef、med_cefmetazole、med_levofloxacin、med_amikacin、med_aztreonam
- **ABX_ALL**：ABX_GN ＋ med_vancomycin、med_teicoplanin（第 6 步新增）、med_ampicillin、med_cefazolin、med_metronidazole、med_erythromycin、med_tmp_smx

**立即關鍵**

| id | 內容 | 階段 | satisfied_by | 嚴重度 | 分數 | by_level |
|---|---|---|---|---|---|---|
| s_abx | 及時給經驗性抗生素 | p1 | any_done ABX_GN | critical | 20；p1 first_bonus +10 | 三個層級相同 |
| s_fluid | 休克時給 crystalloid | p3 | any_done fluid_normal_saline、fluid_lactated_ringers、fluid_plasmalyte、fluid_crystalloid_generic | critical | **0**（見第 0 步最後一列） | 相同 |

**必要**

| id | 內容 | satisfied_by | 嚴重度 | 分數 | by_level |
|---|---|---|---|---|---|
| s_abx_antipseudo | 抗生素涵蓋綠膿桿菌 | any_done ABX_OK | major | 10 | 相同 |
| s_bc_peripheral | 周邊血液培養 | done lab_blood_culture | major | 10 | 相同 |
| s_bc_port | Port-A 血液培養 | done lab_blood_culture_catheter（新） | major | 5 | Clerk：minor |
| s_exam_port | 看 Port-A | done exam:lines.site | minor | 5 | Clerk：recommended |
| s_exam_oral | 看口腔黏膜 | done exam:heent.oral（新）。`heent` 的答案沒有講到口腔，不算 | minor | 3 | Clerk：recommended |
| s_exam_perianal | 問肛門會不會痛，或看外觀（**試玩後改成建議**） | any_done history:ros.perianal_pain、exam:perianal | — | 3（加分） | 三個層級都是 recommended |
| s_ask_chemo | 問化療時間 | any_done history:pmh.cancer、history:events.recent_meds、history:events.admission | minor | 0 | Clerk：recommended |
| s_renal | 抽 Cr | any_done lab_cr | minor | 3 | PGY：recommended 2；Clerk：recommended 0 |

**建議**（額外加分）

| id | 內容 | satisfied_by | 分數 |
|---|---|---|---|
| s_lung | 聽呼吸音 | done exam:lung | 2 |
| s_cxr | CXR | done img_cxr | 2 |
| s_urine | 尿液常規或尿液培養 | any_done lab_ua、lab_urine_culture | 2 |
| s_lactate | lactate | done lab_lactate | 2 |

**順序**

| id | before | after | 嚴重度 | 分數 | 備註 |
|---|---|---|---|---|---|
| o_culture_before_abx | lab_blood_culture、lab_blood_culture_catheter（任一） | ABX_ALL | major | −10 | `same_message: ok` |
| o_port_culture_before_abx | lab_blood_culture_catheter | ABX_ALL | note | 0 | `same_message: ok`。抗生素之後才抽，DTP 不可靠 |

**不該做**

| id | 類別 | trigger | 嚴重度 | 分數 | by_level |
|---|---|---|---|---|---|
| x_vanco_no_indication | inappropriate | any_done med_vancomycin、med_teicoplanin（新）；flags_false septic_shock | major | −5 | Clerk：note 0；PGY：minor 0 |
| x_rectal_exam | inappropriate | done exam:rectal | major | −10 | 相同 |
| x_rectal_temp | inappropriate | done nurse_rectal_temp（新，確認後才算） | major | −10 | 相同 |
| x_nsaid | inappropriate | done med_ketorolac | minor | 0 | 相同 |
| x_carbapenem_stable | inappropriate | any_done med_meropenem、med_imipenem；flags_false septic_shock | note | 0 | 相同 |
| x_ceftazidime_note | inappropriate | done med_ceftazidime（新） | note | 0 | 相同 |
| x_antipyretic_only | inappropriate（at_end） | done med_acetaminophen；flags_false abx_given | note | 0 | 第一優先沒做到已經記錯，這裡只在回饋多講一句 |

途徑錯誤（寫在 actions）：acetaminophen PR → major（護理師反問）；vancomycin PO → major（護理師反問「口服 vancomycin 不會吸收到血中，要改 IV 嗎？」）。

**中性**：proc_peripheral_iv、fluid_normal_saline、fluid_lactated_ringers、fluid_plasmalyte、fluid_crystalloid_generic、med_acetaminophen（PO、IV）、med_norepinephrine、consult_senior、consult_id、consult_icu、lab_crp、lab_pct、lab_fungal_blood_culture、nurse_body_temp、med_gcsf（新）。

**搭配、追蹤**：沒有。

### Clerk 的藥物種類對應（`levels.clerk.class_map`）

| Clerk 寫 | 對應到 | 說明 |
|---|---|---|
| 廣效抗生素 | cefepime | |
| 抗綠膿桿菌抗生素（新種類 `cls_antipseudomonal`） | cefepime | 第 6 步新增 |
| carbapenem | meropenem | |
| 第三代頭孢 | ceftriaxone | 及時，但沒選對 |
| 頭孢菌素 | 不對應，護理師問「哪一個？」 | 太籠統 |
| 抗 MRSA | vancomycin | |
| 退燒藥 | acetaminophen（PO） | |
| 抗生素 | 太籠統（too_vague），護理師反問 | |
| 升壓劑 | norepinephrine | |
| 白血球生成素（新種類） | G-CSF（新醫囑） | 中性 |

`must_name` 不設。

### 標準解法的分數（用步驟表算）

標準解法（PGY）：
1. 「病人化療第幾天？有沒有過敏？看一下 Port-A」（focused，不扣額度）
2. 「周邊血液培養一套、Port-A 血液培養一套、BUN、Cr、肝功能、lactate，cefepime 2 g IV q8h」（培養寫在抗生素前；同一則訊息做到第一優先 → 進 p2；沒有延誤 → first_bonus）
3. 「看口腔黏膜、肛門會不會痛、聽呼吸音、CXR、尿液常規、尿液培養」（再做 2 件事 → 抗生素效果生效）
4. 護理師報 CBC（開場後第 4 件事以後）、報「抗生素滴完了……」、問還有沒有要處理的 →「結束」→ 問診斷 →「Febrile neutropenia」

| 層級 | 滿分 | 標準解法得分 | 百分比 | 額外加分 |
|---|---|---|---|---|
| PGY | s_abx 20 + 選對 10 + first_bonus 10 + 周邊培養 10 + Port-A 培養 5 + Port-A 5 + 口腔 3 + 問化療 0 + s_fluid 0 + 診斷 15 = **78** | 78 | 100% | 呼吸音 2、CXR 2、尿液 2、lactate 2、Cr 2、肛門 3 = 13 |
| R | 78 + Cr 3 = **81** | 81 | 100% | 11（Cr 改成必要） |
| Clerk | s_abx 20 + 選對 10 + first_bonus 10 + 周邊培養 10 + Port-A 培養 5 + 診斷 15 = **70** | 70 | 100% | 理學檢查 11 ＋ 上面的 8 |

診斷：分數 15；accepted「febrile neutropenia」「neutropenic fever」「嗜中性球低下發燒」「嗜中性白血球低下發燒」；bonus_terms「DLBCL」或「淋巴瘤」或「lymphoma」2（作者提案）。

幾個常見的錯法（教學模式）：

| 做法 | 結果 |
|---|---|
| 「等 CBC」→ CBC 回來才給 cefepime | p1 扣 2；如果中間又問了一件相關的事就用完 → 暫停（critical）。沒用完的話：沒有 first_bonus，78 − 10 = 68（87%），通過；決策點提問出現 |
| 只給 acetaminophen 觀察 | acetaminophen 扣 1、再兩件事就用完 → 惡化；回饋多一句 x_antipyretic_only |
| ceftriaxone ＋ vancomycin（PGY），之後沒換藥 | 算及時，進 p2；燒不退；少「選對」10 分（major，待加強），x_vanco minor 0 分 |
| ceftriaxone，燒不退之後換 cefepime | 兩步都拿到分；回饋說明第一劑就該涵蓋綠膿桿菌 |
| cefepime ＋ vancomycin（R） | x_vanco −5（major），待加強 |
| 先 cefepime、下一則才抽培養 | o_culture_before_abx −10（major）、o_port_culture note |
| 做肛門指診 | x_rectal_exam −10（major）；p1 時另外扣 1 點額度（relevant） |

### 第 3 步之三：相關程度

| 分類 | 內容 |
|---|---|
| 同時進行（free） | vital signs、monitor、IV、所有檢驗（含血液培養、CBC、lactate）、EKG；跟第一優先同一則訊息的事 |
| p1 focused | 病史：cc、hpi.onset、ros.fever、allergy、pmh.cancer、events.recent_meds、events.admission、status.lines、ros.catheter_site（新）；理學檢查：general、gcs、lines.site、extremities.perfusion；病史另加 pmh、ros.consciousness_change、baseline.mental、status.io（幾秒鐘的床邊確認，decisions.md 2026-12-12）、events.recent_labs（新）、meds.recent_antibiotics、pmh.prior_cultures（選藥用，同病例 10）；醫囑：crystalloid 輸液（休克時要能先給） |
| p3 focused | allergy、cc、status.lines；general、gcs、extremities.perfusion、lines.site（同上）；med_norepinephrine、consult_icu、med_vancomycin |
| 相關但可以等（relevant） | 病史：ros.cough、ros.dyspnea、ros.chest_pain、ros.headache、ros.neck_stiffness、ros.mouth_pain（新）、ros.nausea_vomiting、ros.appetite、ros.abdominal_pain、ros.diarrhea、ros.urinary、ros.perianal_pain（新）、ros.rash_itch、meds、pmh.pulmonary、pmh.immune、events.recent_procedure、baseline.function、code_status；理學檢查：heent、heent.oral（新）、perianal（新）、rectal（另外記 x_rectal_exam）、neuro.meningeal、lung、heart、abdomen、skin、skin.rash、extremities.edema、volume_status；醫囑：img_cxr、med_acetaminophen、consult_senior、consult_id、med_gcsf（新）；evaluation 裡出現的醫囑（ceftriaxone、vancomycin 等） |
| 刻意放的「不急」 | 等報告（「等 CBC」）、family、social、diet、last_meal、hd.*、pmh.surgery；病例沒有的醫囑 |

理由：
- 給抗生素前「直接影響眼前處置」的：知道是化療後（決定要不要當成嗜中性球低下發燒）、過敏（決定能不能用 β-lactam）、看 Port-A（決定要不要加 vancomycin、要不要從 Port-A 抽培養）
- 從頭到腳的其他部位是找感染源，重要但不能延後抗生素（本書：「依據病情，有時為了搶時間，會將問診及身體檢查縮減到最小限度，以便迅速給予抗生素」）→ relevant
- 肛門指診（exam:rectal）列 relevant（扣 1），另外記 x_rectal_exam
