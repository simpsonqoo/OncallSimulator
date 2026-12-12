# 審核清單：住院中發燒、低血壓，輸液後仍上不來（adrenal_crisis_steroid，編號 13）

原始文件：source/script.md（**作者自寫的劇本**，見待確認第 1 條）
依據：refs/adrenal_crisis/（README.md 有摘錄和網址）
目前進度：new_case.md 第 0–3 步（到確認點 B）。還沒有 case.json、沒有圖片。確認點 A、B 這次沒有停下來問（使用者 2026-12-12 決定），所有需要確認的地方都列在下面。

---

## 1. 待確認

> 確認後從這裡移到第 2 節「決定紀錄」。標 ⚙️ 的會影響引擎或共用檔案。

### 劇本與病人設定

1. **整份劇本是作者自寫的，請審核**（source/script.md）。這個病例沒有外部原始文件，劇本就是原始文件；之後的步驟只能照它寫。特別請看：病人背景（第 1–5 節）、各狀態的數值（第 8、10 節）、護理師台詞（第 6、12、13 節）
2. **疾病和住院情境**：68 歲女性，RA 15 年、prednisolone 10 mg/天已 3 年（曾減到 5 mg 時 RA 惡化）；因缺鐵性貧血住院做胃鏡、大腸鏡，清腸不乾淨改天重做，所以清腸兩次、禁食。入院醫囑把 prednisolone 跟 MTX 一起當成「RA 用藥」停掉。選 RA 而不是 COPD 的理由：COPD 不建議長期口服類固醇，RA 長期低劑量 prednisolone 在台灣門診常見。請確認情境合不合理
3. **小夜醫師口頭開了 N/S 500 mL、沒有抽血**（劇本第 2 節）：用來交代「已經輸了一些液體」。如果覺得交班前不抽血不合理，可以改成「抽了血但報告還沒出來」（會影響檢驗的時間點）
4. **次發性腎上腺功能不全的檢驗**：K 4.3（正常，aldosterone 不受影響，ESE/ES 2024 R 2.12 說明）、Na 127、血糖 58／DTx 56、Eos 6%、尿 Na 45／尿滲透壓 410（cortisol 不足時 ADH 增加）。cortisol 1.8 µg/dL、ACTH 5 pg/mL。cortisol、ACTH、troponin 的參考值寫「依院內試劑」，請提供或同意之後補
5. **理學檢查的線索**：一般外觀有「月亮臉、上背脂肪較厚」，皮膚薄有瘀斑。這是長期類固醇的線索，會讓「看病人」的使用者想到用藥史。要保留，還是拿掉讓使用者只能靠問用藥發現？
6. **誘因是輕微泌尿道感染**（下午開始解尿刺痛、UA nitrite +、WBC 20–30/HPF），加上清腸、嘔吐、腹瀉、禁食。發燒同時來自感染和腎上腺危象本身（鐵則 5）。culture 結果病例裡不會出來

### 臨床骨架

7. **階段 2（輸液後仍低血壓）的急迫程度用 urgent、額度 3，不是 immediate**：腎上腺危象會在數小時內致命，但不像 VF 是幾分鐘；額度 3 讓使用者有空間開升壓劑、問一個不在清單上的問題。代價：做不急的事扣 2（不是直接歸零）。要改成 immediate、額度 2 嗎？
8. **給類固醇（s_steroid）是 critical**：額度用完正式模式結束、教學模式暫停。進入階段 2 後第一個處置就做到 +10（first_bonus）
9. **dexamethasone、methylprednisolone 也算做到 s_steroid，只記 note（不扣分）**：本例是類固醇引起的（次發性），aldosterone 正常，等效的 glucocorticoid 就能救命；ESE/ES 2024 說有些中心用 methylprednisolone 或 dexamethasone、沒有直接比較的資料；但 Endocrine Society 2016 Rec 4.2（原發性）說 dexamethasone 最不建議。回饋會說明首選是 hydrocortisone。要改成 minor 嗎？
10. **口服 prednisolone 不算做到**，記「不適當」major −5：病人在嘔吐、腹瀉、禁食，血行動力學不穩，ESE/ES 2024 R 3.1B 要注射。需要字庫新增 med_prednisolone
11. **先抽 cortisol 再給類固醇：只記 note、0 分，同一則訊息一起下也算對，不用嚴格順序機制**。依據：指引都說「不要為了檢查延誤」（ESE/ES 2024、SfE），Endocrine Society 2016 說「處置前抽血很重要」但同一份指引 Rec 1.3 要求不等結果先給。所以「等 cortisol 報告才給」靠延誤額度處理（「等報告」算不急，扣 2），不是靠順序規則。先給才抽的話，cortisol 測到的是打進去的 hydrocortisone（72 µg/dL，無法判讀），回饋說明這點
12. ⚙️ **cortisol、ACTH 報告病例裡不回來**（檢驗科晚上不做，明天早上才發）：比較符合台灣多數醫院的現況，也讓「等報告」這條路走不通。引擎目前只有 stat／routine／poc，需要新的 turnaround（例如 `next_day`：報告不回來，只在回饋顯示）。替代做法：用 routine（4 件事後回來）
13. ⚙️ **hydrocortisone 維持劑量（50 mg q6h 或 200 mg/24h）的判定需要引擎新機制**：目前 satisfied_by 只能看「做過沒有」，分不出第一劑和維持劑量（比對器有抓頻率 `freq`，但評分沒用）。建議新增 satisfied_by 看頻率（例如 `{"done_with": {"id": "med_hydrocortisone", "freq_any": ["q6h", "q8h", "continuous"]}}`）或次數（`done_count: 2`）。在那之前這一步不計分（滿分少 5 分），只放進階段 4 的提問和回饋
14. **norepinephrine 在階段 2 算「相關但可以等」（扣 1）；抗生素、輸液算直接相關（不扣）**：SSC 2021 輸液後 MAP 不夠時用 norepinephrine 是對的，所以 norepinephrine 本身是中性（不加分不扣分）；但只加升壓劑不給類固醇是這個病例的陷阱（ESE/ES 2024 Table 9：沒給類固醇時休克對輸液和升壓劑反應差），所以先開升壓劑會吃掉額度。已經給了類固醇再開升壓劑就不扣
15. **抗生素是階段 3（類固醇已給）的第一優先，major，額度 2**：抗生素在階段 1、2 開也不扣（直接相關），只有給了類固醇之後還一直沒給才會惡化（發燒、發抖，不會失敗）。另外有順序規則「先抽 blood culture 再給抗生素」minor −3（同一則訊息一起下也算對，跟 hyperk_ckd4 一樣）
16. **抗生素選擇**：算做到的有 ceftriaxone、cefepime、piperacillin-tazobactam、meropenem；其他（cefazolin、ampicillin、levofloxacin、vancomycin 單獨用）不算。病人住院第 3 天、長期免疫抑制、泌尿道來源。**台灣的書面依據沒有找到**，要依院內抗生素指引或 antibiogram。Clerk 寫「抗生素」太籠統，護理師會反問；寫「三代頭孢」對應 ceftriaxone、「廣效抗生素」對應哪一個要你決定（建議 cefepime）
17. **低血糖用「追蹤」規則**：做了 DTx（56）之後 2 件事內要給 D50W（血糖 < 70 才適用），major，做到 +5、沒做到 −10；Clerk 降為 minor。條件觸發（conditional）引擎還沒實作，所以用這個寫法。只抽血清血糖、沒做 DTx 的話不會觸發這條（但 s_dtx 算做到）
18. **D50W 劑量**：Clerk 預設 40 mL（2 amp，20 g），接受 20–50 mL。**台灣沒有找到書面出處**（糖尿病學會照護指引的條文沒讀到），國際指引的原文也還沒核對
19. **停 amlodipine 是必要的**（PGY、R major 5 分；Clerk 建議）：今天早上 8 點有給
20. **通知學長／主治是必要的**（PGY、R major 5 分；Clerk 建議，因為 Clerk 本來就是跟學長報告）
21. **問到長期類固醇（s_ask_steroid）5 分、major（Clerk minor）**：跟 hyperk_ckd4 問病史 0 分不同，因為「藥物整合」是這個病例的核心。問「用藥」「過去病史有沒有免疫問題」「住院後吃什麼藥」得到的答案都會講到 prednisolone，都算問過（`history._covers`）
22. **抽 cortisol、lactate、尿液檢查／培養**：各 3 分 minor（Clerk 建議）。ACTH、CXR、接 monitor、記 I/O 或放尿管、D5W／D10W 維持、會診內分泌科是建議（各 2 分，不算進滿分）
23. **高張食鹽水算不適當（minor、0 分）**：低血鈉是 cortisol 不足造成，給 hydrocortisone 和生理食鹽水後會回升；**沒有找到直接的書面出處**，是作者的判斷
24. **ketorolac（NSAID 退燒）算不適當（minor、0 分）**：低血壓、腎前性腎功能變差時不適合用 NSAID；**沒有附書面出處**。acetaminophen 中性
25. **hydrocortisone 起始劑量接受 100–300 mg**（指引 100 mg；台灣仿單 100–500 mg 依嚴重度）；低於 100 mg 記劑量偏低，高於 300 mg 只記 minor。途徑 IV、IM 都接受（指引都寫 IV 或 IM）。不要求寫速度（不是高風險藥）
26. **輸液劑量接受 500–2000 mL**，Clerk 預設 1000 mL（SfE：500 mL 15 分鐘內，第一小時 1 L；SSC：前 3 小時 30 mL/kg = 1500 mL，已經給了 500 mL）。**台灣沒有書面出處**
27. **院內規格**：N/S 一袋幾 mL、norepinephrine（Levophed）一支幾 mg、ceftriaxone 一瓶幾 g、dexamethasone 一支 4 mg 還是 5 mg（北市聯醫是 Methasone 5 mg/mL）。hydrocortisone 100 mg／瓶已由台灣仿單確認
28. **決策點提問**（第 6 節階段表）的題目、可接受的答案和講解都是新寫的，請看一次
29. **惡化台詞全部是新寫的**（劇本第 13 節）
30. **標準解法分數**：PGY、R 114／114；Clerk 95／95（第 8 節）。維持劑量的機制沒做之前是 109、90

### 共用檔案（要合併）

31. ⚙️ **字庫要新增**（progress.md 有完整清單）：醫囑 lab_acth、med_prednisolone、consult_endo；病史主題 meds.steroid、meds.inpatient、ros.joint_pain；理學檢查主題 joints、abdomen.cva；另外很多已經有 id 但沒有問法的主題要補問法
32. ⚙️ **跨病例的原則**（建議寫進 docs/decisions.md）：「指引明說不要為了檢查延誤時，『先檢查再給藥』只用 note 等級的順序規則，延誤由額度處理，不用嚴格順序」

---

## 2. 決定紀錄

| 項目 | 決定 | 依據 |
|---|---|---|
| 沒有外部原始文件 | 作者寫劇本 source/script.md 當原始文件，之後只照劇本寫 | 使用者 2026-12-12 |
| 教材 | 《新內科住院醫師鐵則》第 1 章發燒，鐵則 5：別忘記感染以外的發燒原因；腎上腺機能不全是較緊急的非感染性發燒。不抄書中練習病例，PDF 不放進專案 | 使用者 2026-12-12 |
| 新舊指引 | 書約 2017 年；處置以 ESE/ES 2024、Endocrine Society 2016、SfE、SSC 2021 為準；JCS 改 GCS；藥品用台灣品項 | 使用者 2026-12-12 |
| 台灣與國際 | 台灣為主，國際也算對；不同時兩者都列 | CLAUDE.md、decisions.md |
| 情境 | 病房值班，護理師打電話；稱呼「醫師」；開場只講打電話的理由 | 使用者 2026-12-12、new_case.md 預設 |
| 確認點 A、B | 這次不停下來問，逐條寫在第 1 節 | 使用者 2026-12-12 |
| 不計時 | 劇本的時刻只當敘事背景；病情變化寫「再做幾件事後」 | CLAUDE.md |
| 先抽 cortisol 再給 | 不設嚴格順序；note、0 分（待確認第 11 條） | ESE/ES 2024、SfE「不要為了檢查延誤」 |

---

## 3. 原文件的事實、補上的內容、改掉的內容

### 原文件的事實（source/script.md）

劇本是原始文件，所以「原文件的事實」就是劇本本身。之後寫 case.json 時對照這張表：

| 類別 | 事實 | 劇本位置 |
|---|---|---|
| 病人 | 68 歲女性、50 kg、152 cm、12 床、一般內科病房（胃腸肝膽科）、無已知藥物過敏、全力急救 | 第 1 節 |
| 入院原因（護理師版本） | 缺鐵性貧血、糞便潛血陽性，住院安排胃鏡和大腸鏡 | 第 2 節 |
| 經過 | 12/10 入院；入院醫囑停了 prednisolone（遺漏）；12/11 清腸 4 L、胃鏡（慢性胃炎）、大腸鏡沒做完改 12/13；12/12 清腸 2 L、吐 2 次、水便 6–7 次；21:00 37.9、22:30 38.4／88/54、小夜醫師開 N/S 500 mL；23:40 打電話 | 第 2 節 |
| 病史 | RA 15 年（prednisolone 3 年）、高血壓 10 年、骨質疏鬆 5 年、剖腹產；沒有 DM、心、腎、肝、肺、癌症；以前沒有類似發作 | 第 3 節 |
| 平常用藥 | prednisolone 10 mg QAM、MTX 10 mg/週、folic acid 5 mg/週、amlodipine 5 mg QD、鈣片加維生素 D BID、alendronate 70 mg/週；順從性好；沒有成藥、吸入、外用類固醇 | 第 4 節 |
| 住院用藥 | amlodipine 續用（12/12 08:00 有給）；其他暫停；prednisolone 沒開，最後一劑 12/10 早上 | 第 5 節 |
| 開場 | 「醫師，12 床發燒 38.4 度，血壓 84/50。小夜醫師開的 N/S 500 mL 剛跑完，血壓還是上不來。」 | 第 6 節 |
| 症狀 | 倦怠、覺得冷、噁心吐 2 次、清腸後水便、整個肚子悶痛、坐起來頭暈、下午開始解尿刺痛頻尿、尿少、嗜睡、手指關節更僵；沒有咳嗽、喘、胸痛、頭痛、脖子僵硬、皮疹 | 第 7 節 |
| 生命徵象 | 開場 38.4／114／84/50／22／96% RA、GCS 14；輸液後 88/52；NE 後 92/54；類固醇後 3 件事 98/58、6 件事 108/64 GCS 15 | 第 8 節 |
| 理學檢查 | 月亮臉、口乾、頸靜脈塌陷、肺清、心跳快、腹部輕壓痛和恥骨上輕壓痛、肋脊角沒有敲痛、末梢溫 CRT 3 秒、皮膚薄有瘀斑、RA 手部變形、IV 處沒有紅腫 | 第 9 節 |
| 檢驗 | WBC 11,600（Eos 6%）、Hb 9.0、Na 127、K 4.3、Cl 95、BUN 28、Cr 1.2、血糖 58、DTx 56、lactate 2.8、CRP 4.6、PCT 0.42、VBG 7.32/32/17、UA 符合泌尿道感染、cortisol 1.8、ACTH 5；依抽血時間點的值 | 第 10 節 |
| 影像 | EKG sinus tachycardia 114；CXR 正常；POCUS 下腔靜脈塌陷 | 第 11 節 |
| 處置反應與台詞 | 見劇本表格 | 第 12 節 |
| 惡化 | A（沒輸液也沒類固醇，四段，最後失敗）、B（輸液後沒類固醇，三段，最後失敗）、C（類固醇後沒抗生素，兩段，不失敗） | 第 13 節 |
| 成功 | 類固醇後 6 件事、已給抗生素：「醫師，血壓 108/64，病人清醒多了，說比較不暈了。」 | 第 14 節 |
| 診斷 | Adrenal crisis（類固醇引起的次發性腎上腺功能不全，住院後 prednisolone 沒有續開），合併泌尿道感染、低血鈉、低血糖 | 第 16 節 |

### 補上的內容

目前沒有（劇本就是原始文件）。第 4 步之後劇本沒有的內容都記在這裡和 `authoring_notes.added_not_in_source`。

### 改掉的內容

目前沒有。

---

## 4. 第 0 步：引擎機制對照

| 需要的機制 | 現有 | 做法 |
|---|---|---|
| 階段、第一優先、延誤額度、escalation 帶 `when`、失敗 | 有 | 照 hyperk_ckd4 |
| 輸液後的反應依「有沒有給類固醇」而不同 | effects 沒有 `when`，rules 有 | 輸液的效果在 2 件事後設旗標 `fluid_bolus_done`；rule `when: {flags_true: [fluid_bolus_done], flags_false: [steroid_given]}` 改 vital signs、護理師講話；階段 1 → 2 看這個旗標 |
| 類固醇讓血壓逐步回升 | 有（effects `after_actions`） | 3 件事、6 件事兩段 |
| cortisol 的值依抽血時間點（給藥前或後）不同 | 有（labs `value_from_state`、開單當下取值） | 類固醇的效果改狀態 `cortisol_measured` |
| cortisol、ACTH 報告病例裡不回來 | **沒有** | 待確認第 12 條：新 turnaround（`next_day`）；替代用 routine |
| 低血糖 → 給 D50W（條件觸發） | conditional 沒有實作 | 用 follow_up + `applies_if: "glucose < 70"`（requires 只有一項，「全部都要」的寫法沒問題） |
| hydrocortisone 維持劑量 | **沒有**（satisfied_by 只看有沒有做） | 待確認第 13 條 |
| 先抽 culture 再給抗生素 | 有（order，`same_message` 預設 ok） | minor −3；不需要另一個代理正在做的嚴格順序 |
| 先抽 cortisol 再給類固醇 | 有（order） | note、0 分；**刻意不用嚴格順序**（待確認第 11 條） |
| 其他類固醇也算做到，但回饋提醒 | 有（any_done + prohibited note） | x_dexa_not_first、x_mpsl_not_first |
| 停 amlodipine | 有（nurse_hold_med targets + aliases） | |
| EKG 依狀態不同 | 有（studies `by_state`、`state_key`） | 開場、回穩兩種 |
| 理學檢查也算「做到」（從頭到腳找感染源） | **沒有**（`asked` 只看病史） | 不計分，放回饋。要的話新增 satisfied_by `examined` |
| 劑量單位 mcg/kg/min（norepinephrine） | 不確定 | 第 6 步寫測試題時確認 dose.js |

結論：**不需要先做引擎就能寫這個病例**；兩個缺的機制（第 12、13 條）有替代做法，做了比較好。

---

## 5. 劑量表

| 藥 | 劑量 | 途徑 | 速度（高風險藥） | 院內規格 | 台灣依據 | 國際依據 | Clerk 的預設劑量 |
|---|---|---|---|---|---|---|---|
| hydrocortisone（起始） | 100 mg；接受 100–300 mg | IV（IM 也接受） | 不要求（仿單：100 mg 約 30 秒推完） | 100 mg／瓶，以至多 2 mL 溶解（舒爾體爽、Solu-Cortef） | 北市聯醫藥訊 163 期：100 mg IV；舒爾體爽仿單：100–500 mg 依嚴重度 | ESE/ES 2024、SfE、Endocrine Society 2016 Rec 4.1：100 mg IV／IM | 100 mg IV |
| hydrocortisone（維持） | 200 mg/24h：50 mg q6h，或連續輸注 200 mg/24h；接受每天 150–300 mg | IV、IM | 不要求 | 同上 | 北市聯醫：200 mg/day，1–3 天內減量；tafm：接下來 24 小時 150 mg | ESE/ES 2024、SfE：200 mg/24h（連續輸注優先，或 50 mg q6h） | 50 mg q6h IV |
| methylprednisolone | 等效約 20 mg（≈ hydrocortisone 100 mg）；接受 20–40 mg | IV | 不要求 | Medason 40 mg／瓶（北市聯醫品項） | 北市聯醫品項 | ESE/ES 2024：有些中心用；換算 4 mg ≈ hydrocortisone 20 mg | 不設（Clerk 寫「類固醇」對應 hydrocortisone） |
| dexamethasone | 等效約 2–2.5 mg；常見 4 mg；接受 2–8 mg | IV | 不要求 | Methasone 5 mg/mL（北市聯醫）；4 mg/mL 待確認 | 北市聯醫品項 | Endocrine Society 2016 Rec 4.2：最不建議；ESE/ES 2024：有些中心用 | 不設 |
| prednisolone（口服） | 今晚不適當；恢復口服時 20 mg/天 48 小時，再回 10 mg | PO | — | 康速龍錠 5 mg（北市聯醫品項） | 北市聯醫：1–3 天內減量 | ESE/ES 2024 Table 8：恢復口服時先用加倍劑量 48 小時（手術後的建議，本例是類推） | 不設 |
| N/S（或其他晶體液） | 再給 1000 mL；接受 500–2000 mL | IV | 不要求 | 500 mL／1000 mL 一袋，待確認 | **沒有書面出處** | SfE：500 mL 15 分鐘內，第一小時 1 L，24 小時 3–4 L；SSC 2021：前 3 小時 30 mL/kg | 1000 mL |
| D50W | 40 mL（20 g）；接受 20–50 mL | IV | 不要求 | 20 mL／amp（hyperk_ckd4 已定） | **沒有書面出處** | **待補**（ADA Standards 原文還沒讀到） | 40 mL |
| D5W、D10W（維持） | 建議，不設劑量 | IV | — | — | — | SfE：hydrocortisone 連續輸注用 Glucose 5% | 不設 |
| ceftriaxone | 2 g；接受 1–2 g | IV | 不要求 | 1 g／瓶，待確認 | **沒有書面出處** | **待補**（SSC 只講時機，沒有講藥和劑量） | 2 g IV |
| cefepime、piperacillin-tazobactam、meropenem | 算做到，劑量範圍待補 | IV | 不要求 | 待確認 | 沒有書面出處 | 待補 | 不設 |
| norepinephrine | 中性；0.05–0.5 mcg/kg/min | IV（周邊可以先開） | 劑量就是速度 | Levophed 4 mg/4 mL，待確認 | 沒有書面出處 | SSC 2021：首選升壓劑（建議編號待核對） | 待補 |
| acetaminophen | 中性 | PO／IV | — | — | — | — | 不設 |
| 3% NaCl | 不適當 | — | — | — | 沒有書面出處 | 沒有書面出處 | — |

formulary.json 要補的（共用檔案，見 progress.md）：med_hydrocortisone、med_methylprednisolone、med_dexamethasone、med_prednisolone（新）、med_dextrose_50 的低血糖適應症、med_ceftriaxone、med_norepinephrine。沒有來源的留空。

---

## 6. 階段表

### p1_call 接到電話：發燒、低血壓

| 欄位 | 內容 |
|---|---|
| 情境 | 發燒 38.4、BP 84/50、HR 114，N/S 500 mL 跑完血壓仍低；嗜睡（GCS 14）。qSOFA 3 分 |
| urgency、額度 | urgent、2 |
| 第一優先 | s_fluid（再給晶體液 bolus） |
| 階段內要做 | s_dtx、s_blood_culture、s_lactate、s_cortisol（抽血都不扣額度） |
| focused | 病史：cc、ros.fever、ros.dizziness、ros.dyspnea、ros.chest_pain、allergy；理學檢查：general、gcs、volume_status、lung、extremities.perfusion；醫囑：抗生素（ceftriaxone、cefepime、pip-tazo、meropenem）、類固醇（hydrocortisone、methylprednisolone、dexamethasone） |
| escalation（劇本 A，每段 `when: {flags_false: [steroid_given]}`） | 1：不變，「醫師，病人說坐起來就很暈，剛剛量血壓 80/48。」（BP 80/48、HR 118）<br>2：「醫師，血壓 76/44，病人越來越叫不太起來。」（HR 122、GCS 13）<br>3：「醫師！血壓 70/40，病人叫不太醒，全身冒冷汗！」（HR 128、GCS 10）<br>4：「醫師！病人沒反應了，摸不到脈搏！」失敗 |
| 轉換 | `flags_true: [fluid_bolus_done]`（輸液的效果，2 件事後）→ p2 |
| 決策點提問（first） | 「病人發燒、血壓 84/50，剛剛 N/S 500 mL 跑完還是上不來。你現在最優先要做什麼？」<br>正確：輸液（fluid_normal_saline、fluid_lactated_ringers、fluid_plasmalyte、fluid_crystalloid_generic）<br>可接受：nurse_vital_signs、lab_blood_culture、抗生素。講解：「抽培養、給抗生素是對的，但血壓 84/50 要同時再給輸液，不是做完才給。」<br>選擇題：(正確) 再給晶體液 bolus，同時抽血、測血糖／先給退燒藥觀察／先開 norepinephrine 把血壓拉上來／先照 CXR 找感染源 |

### p2_refractory 輸液後仍低血壓

| 欄位 | 內容 |
|---|---|
| 情境 | 又給了輸液，BP 88/52、HR 112。輸液反應差、低血鈉、低血糖，病人長期吃類固醇 |
| urgency、額度 | urgent、**3**（待確認第 7 條） |
| 第一優先 | s_steroid（hydrocortisone 100 mg IV／IM），critical |
| first_bonus | 進入階段後第一個處置就是類固醇 +10 |
| focused | 病史：meds、meds.steroid、meds.recent_change、meds.inpatient（新）、pmh、pmh.immune、events.admission、allergy；理學檢查：general；醫囑：抗生素、輸液 |
| 刻意不放 focused | norepinephrine（相關但可以等，扣 1；待確認第 14 條） |
| escalation（劇本 B，每段 `when: {flags_false: [steroid_given]}`） | 1：「醫師，血壓又掉到 82/48，病人越來越嗜睡。」（HR 120、GCS 13）<br>2：「醫師！血壓 72/40，病人叫不太醒，全身冒冷汗！」（HR 128、GCS 10；沒有補糖時血糖 40）<br>3：「醫師！病人沒反應了，摸不到脈搏！」失敗 |
| 轉換 | `any_done: [med_hydrocortisone, med_methylprednisolone, med_dexamethasone]` → p3 |
| 決策點提問（first） | 「已經給了 1500 mL，血壓還是 88/52。除了敗血症還要想到什麼？現在最優先要做什麼？」<br>正確：med_hydrocortisone<br>可接受：med_methylprednisolone、med_dexamethasone（講解：類固醇對，首選 hydrocortisone）；history:meds、history:meds.steroid（講解：先確認長期類固醇的方向對，但不能問完才給，懷疑就先給 hydrocortisone 100 mg）<br>選擇題：(正確) 立刻 hydrocortisone 100 mg IV，可以先抽 cortisol 但不等報告／開 norepinephrine，血壓上來就好／先抽 cortisol 和 ACTH，等報告確定再給類固醇／抗生素升級成 meropenem<br>講解（正確）：「病人長期吃 prednisolone，住院後沒有續開，加上感染和清腸的壓力，輸液反應差、低血鈉、低血糖，要想到腎上腺危象。懷疑就先給 hydrocortisone 100 mg，不要等 cortisol。」 |

### p3_steroid_given 類固醇已給，處理誘因

| 欄位 | 內容 |
|---|---|
| 情境 | hydrocortisone 給了，血壓開始回升；發燒的誘因還沒處理 |
| urgency、額度 | urgent、2 |
| 第一優先 | s_abx（經驗性抗生素），major |
| focused | 病史：allergy、ros.urinary；理學檢查：lines.site |
| escalation（劇本 C，每段 `when: {not_done: [四種抗生素]}`） | 1：「醫師，體溫又升到 38.9 度，病人在發抖。」（BT 38.9、HR 108、BP 100/58）<br>2：「醫師，病人還在發燒，血壓 96/56。」<br>不失敗 |
| 轉換 | `any_done: [med_ceftriaxone, med_cefepime, med_pip_tazo, med_meropenem]` → p4。已經給過抗生素的，進入 p3 就直接到 p4 |
| 決策點提問（first） | 「血壓開始回升了。發燒你怎麼處理？現在最優先要做什麼？」<br>正確：四種抗生素<br>可接受：lab_blood_culture、lab_urine_culture、history:ros.urinary（講解：先抽培養、找感染源對，但培養抽完就要給抗生素，不等結果）<br>選擇題：(正確) 抽 blood culture 後給經驗性抗生素／先給退燒藥觀察／等 culture 報告再決定／發燒是腎上腺危象造成的，不用抗生素 |

### p4_stabilizing 血壓回穩，後續處理

| 欄位 | 內容 |
|---|---|
| urgency | routine（不扣額度） |
| 階段內要做 | s_hc_maintenance、s_hold_amlodipine、s_notify_senior、s_ask_steroid、s_urine、s_cortisol |
| 決策點提問（multi） | 「病人穩定下來了，接下來還要處理哪些事？」<br>expected：med_hydrocortisone（維持劑量）、nurse_hold_med（停 amlodipine）、consult_senior、consult_endo（新）<br>講解：「hydrocortisone 200 mg/24h（50 mg q6h 或連續輸注），1–3 天內減量；能吃以後 prednisolone 先用加倍劑量（20 mg）48 小時再回 10 mg；停 amlodipine；通知學長；明天會診內分泌科，出院前衛教 sick day rules 和類固醇緊急卡。下次住院、做內視鏡或禁食時，長期類固醇不能停，無法口服時要改注射。」 |

成功條件：`flags_true: [steroid_effect_full]`（類固醇後 6 件事）＋已給抗生素 → 護理師說劇本第 14 節那句，問診斷。

---

## 7. 步驟表

嚴重度：critical 正式模式結束、教學模式暫停；major 錯誤；minor 不理想；note 只在回饋提。

### 立即關鍵

| id | 內容 | 階段 | 額度 | 嚴重度 | 分數 | satisfied_by | by_level |
|---|---|---|---|---|---|---|---|
| s_fluid | 再給晶體液 bolus | p1 | 2 | major | 10 | any_done：fluid_normal_saline、fluid_lactated_ringers、fluid_plasmalyte、fluid_crystalloid_generic | 三個層級相同 |
| s_steroid | 注射類固醇（hydrocortisone 100 mg IV／IM） | p2 | 3 | **critical** | 25；first_bonus +10 | any_done：med_hydrocortisone、med_methylprednisolone、med_dexamethasone | 相同 |
| s_abx | 經驗性抗生素 | p3 | 2 | major | 10 | any_done：med_ceftriaxone、med_cefepime、med_pip_tazo、med_meropenem | 相同 |

### 必要

| id | 內容 | 嚴重度 | 分數 | satisfied_by | by_level |
|---|---|---|---|---|---|
| s_blood_culture | 抽 blood culture | major | 5 | lab_blood_culture | 相同 |
| s_dtx | 測血糖 | major | 5 | any_done：lab_dtx、lab_glucose | 相同 |
| s_ask_steroid | 問到長期類固醇、住院後沒續開 | major | 5 | asked：meds.steroid（`_covers`：meds、meds.recent_change、meds.inpatient、pmh.immune） | Clerk：minor |
| s_hc_maintenance | hydrocortisone 維持劑量 | major | 5 | ⚙️ 待引擎（待確認第 13 條） | Clerk：minor |
| s_hold_amlodipine | 停 amlodipine | major | 5 | done_target：nurse_hold_med、amlodipine | Clerk：recommended |
| s_notify_senior | 通知學長／主治 | major | 5 | consult_senior | Clerk：recommended |
| s_cortisol | 抽 cortisol | minor | 3 | lab_cortisol | Clerk：recommended |
| s_lactate | 抽 lactate | minor | 3 | lab_lactate | Clerk：recommended |
| s_urine | 尿液檢查或尿液培養 | minor | 3 | any_done：lab_ua、lab_urine_culture | Clerk：recommended |

### 建議（做了加分，不算進滿分）

| id | 內容 | 分數 | satisfied_by |
|---|---|---|---|
| s_acth | 抽 ACTH | 2 | lab_acth（新） |
| s_monitor | 接 monitor | 2 | nurse_monitor |
| s_cxr | CXR | 2 | img_cxr |
| s_io | 記 I/O 或放尿管 | 2 | any_done：nurse_io、proc_foley_insert |
| s_dextrose_maint | D5W／D10W 維持 | 2 | any_done：fluid_d5w、fluid_d10w |
| s_endo | 會診內分泌科 | 2 | consult_endo（新） |

### 順序、追蹤

| id | 類型 | 內容 | 嚴重度 | 分數 | 備註 |
|---|---|---|---|---|---|
| o_culture_before_abx | 順序 | before：lab_blood_culture；after：四種抗生素 | minor | −3 | 同一則訊息一起下也算對 |
| o_cortisol_before_steroid | 順序 | before：lab_cortisol；after：三種類固醇 | **note** | 0 | 不嚴格；講解「能先抽就先抽，但不能等」 |
| f_dtx_glucose | 追蹤 | lab_dtx 之後 2 件事內 med_dextrose_50；`applies_if: "glucose < 70"` | major | +5／沒做到 −10 | Clerk：minor |

### 不該做

| id | 類型 | 觸發 | 嚴重度 | 分數 | 講解重點 |
|---|---|---|---|---|---|
| x_oral_steroid | 不適當 | done：med_prednisolone；not_done：三種注射類固醇 | major | −5 | 嘔吐、腹瀉、禁食、血壓不穩要注射（ESE/ES 2024 R 3.1B） |
| x_dexa_not_first | 不適當 | done：med_dexamethasone；not_done：med_hydrocortisone | note | 0 | 首選 hydrocortisone |
| x_mpsl_not_first | 不適當 | done：med_methylprednisolone；not_done：med_hydrocortisone | note | 0 | 同上 |
| x_hypertonic | 不適當 | fluid_hypertonic_saline | minor | 0 | 待確認第 23 條 |
| x_nsaid | 不適當 | med_ketorolac | minor | 0 | 待確認第 24 條 |
| x_pressor_only | 不適當 | at_end；done：med_norepinephrine；not_done：三種注射類固醇 | note | 0 | s_steroid 已經會判錯，這裡只在回饋多提一句 |

### 中性

proc_peripheral_iv、med_norepinephrine、med_acetaminophen、consult_icu、img_pocus、resp_nasal_cannula

### 診斷

- 15 分。接受：adrenal crisis、adrenal insufficiency、腎上腺危象、腎上腺危機、腎上腺危症、腎上腺功能不全、腎上腺機能不全、腎上腺皮質功能不全、addisonian crisis
- 關鍵詞加分：類固醇／steroid／prednisolone 3、泌尿道感染／UTI／膀胱炎 3、次發性／secondary／glucocorticoid-induced 2
- 回饋顯示的診斷（reveal_label）：Adrenal crisis（長期 prednisolone 住院後未續開，合併泌尿道感染）
- 選病例「顯示主訴」：發燒、血壓低

### 層級

- Clerk `class_map`：cls_steroid → med_hydrocortisone；cls_glucose → med_dextrose_50；cls_vasopressor → med_norepinephrine；cls_antipyretic → med_acetaminophen；cls_third_gen_ceph、cls_cephalosporin → med_ceftriaxone；cls_broad_spectrum → med_cefepime（待確認第 16 條）。「抗生素」太籠統，護理師反問
- `must_name`：不設。「類固醇」對應 hydrocortisone 不會有危險的歧義
- 途徑：hydrocortisone IV、IM（沒寫用 IV，不追問）；prednisolone PO（會觸發不適當）
- R 沒有要求寫速度的藥

---

## 8. 相關程度

| 分類 | 內容 |
|---|---|
| 同時進行（free） | vital signs、monitor、IV、EKG、所有抽血（含 DTx、cortisol、ACTH、culture） |
| 直接相關（focused） | 見第 6 節各階段 |
| 相關但可以等（relevant，病例） | 病史：cc、hpi.onset、hpi.progression、hpi.prior_episodes、ros.fever、ros.nausea_vomiting、ros.diarrhea、ros.abdominal_pain、ros.dizziness、ros.urinary、ros.urine_output、ros.cough、ros.dyspnea、ros.chest_pain、ros.palpitation、ros.weakness、ros.headache、ros.neck_stiffness、ros.consciousness_change、ros.rash_itch、ros.joint_pain（新）、ros.appetite、pmh、pmh.immune、pmh.hypertension、meds、meds.steroid（新）、meds.recent_change、meds.inpatient（新）、meds.adherence、meds.otc、allergy、events.admission、events.recent_procedure、status.npo、status.lines、last_meal、diet.intake、baseline.mental；理學檢查：general、gcs、heent、neck.jvp、neuro.meningeal、lung、heart、abdomen、abdomen.bowel_sound、abdomen.cva（新）、extremities.perfusion、extremities.edema、skin、skin.rash、joints（新）、lines.site、volume_status、neuro；醫囑：img_cxr、img_pocus、consult_icu、consult_endo、proc_foley_insert、nurse_io、med_acetaminophen、fluid_d5w、fluid_d10w |
| 刻意放的「不急」 | 家族史、社會史、抽菸喝酒、手術史、高鉀飲食、旅遊史、動物接觸（字庫沒有的主題）、腦部 CT、腹部 CT、胸部 CT、胃鏡、大腸鏡、「等一下」「等報告」（等 cortisol 屬於這一類） |

---

## 9. 標準解法分數（用步驟表算）

標準解法（PGY）：
1. 「vital signs、on monitor、DTx、CBC/DC、Na、K、BUN、Cr、glucose、lactate、blood culture 兩套、UA、urine culture、cortisol、ACTH」→ 全部 free；DTx 56 開啟 f_dtx_glucose
2. 「N/S 1000 mL IV 快速滴注、50% G/W 40 mL IV push」→ s_fluid（p1 第一優先）、f_dtx_glucose 做到
3. 「有沒有長期吃類固醇？」→ s_ask_steroid；輸液的效果生效 → p2
4. 「hydrocortisone 100 mg IV、ceftriaxone 2 g IV」→ s_steroid（first_bonus）→ p3 → s_abx → p4
5. 「hydrocortisone 50 mg IV q6h、停 amlodipine、通知學長」
6. 「記 I/O」「等報告」→ 類固醇後第 6 件事，成功 → 診斷「adrenal crisis，長期類固醇住院後沒續開，UTI 誘發」→ 結束

| 項目 | PGY、R | Clerk |
|---|---|---|
| 立即關鍵 s_fluid、s_steroid、s_abx | 10 + 25 + 10 = 45 | 45 |
| first_bonus（p2） | 10 | 10 |
| 必要 5 分：blood culture、DTx、問類固醇、維持劑量、停 amlodipine、通知學長 | 30 | 20（停藥、通知改建議） |
| 必要 3 分：cortisol、lactate、尿液 | 9 | 0（都改建議） |
| 追蹤 f_dtx_glucose | 5 | 5 |
| 診斷 | 15 | 15 |
| **滿分** | **114** | **95** |
| 維持劑量的機制沒做之前 | 109 | 90 |

標準解法拿到滿分 100%；另有加分：ACTH 2、monitor 2、I/O 2、診斷關鍵詞最多 8（Clerk 另外加停 amlodipine、通知學長、cortisol、lactate、尿液做了的建議分）。

坑表檢查：
- 沒有分鐘數（劇本的時刻只是背景，病例內用「再做幾件事」）
- 每個有第一優先的階段都有 escalation，每段有 `when`；惡化台詞只講護理師看得到的（還沒接 monitor 也能量血壓、看意識）
- 每個改 vital signs 的 escalation 要有對應的 EKG（第 5 步選圖時處理：開場、回穩兩張；惡化時 HR 118–128 仍可用開場那張 sinus tachycardia）
- 誘答：本例沒有放
- 決策點提問每題都有「可接受」
- 對錯和分數只在步驟表
- 標準解法 100%
