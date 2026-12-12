# 審核清單：夜班危急值，CKD 病人 K 7.1

病例檔：case.json（同一個資料夾）
劑量對照的依據：
- 國際：refs/hyperkalemia/UKKA_急性高血鉀治療指引_2026-07.pdf（UK Kidney Association，2026 年 7 月更新版）
- 台灣：refs/hyperkalemia/臺大醫院_高血鉀的藥物治療_2025-06.pdf；Kalimate 劑量：refs/hyperkalemia/Kalimate散_PMDA添付文書.pdf

## 0. 決定紀錄（2026-12-11）

原則：**以台灣臨床現況為主，國際指引的做法也算對**。下面各節標 ⚠️ 的項目，已經依這張表決定並改進 case.json。

| 項目 | 決定 | 依據 |
|---|---|---|
| Calcium 1 g 算不算偏少 | **算對**。接受 1–3 amp（10–30 mL），提示寫「10–30 mL」 | 台灣常見口令 1 amp；UKKA 建議 30 mL |
| Calcium 給藥速度 | R 要寫；接受 5–20 分鐘或「slow push」「慢慢推」 | 台灣常寫 slow IV push；UKKA 寫 10 分鐘 |
| Insulin 劑量 | 接受 5–10 U，標準寫 8–10 U | 臺大：8 U；UKKA：10 U |
| D50W 劑量 | 接受範圍改為 **40–100 mL**，1 amp 以 20 mL 計算 | 臺大：50% glucose 40 mL；UKKA：25 g（50 mL） |
| Kalimate | **維持建議（2 分）**，不改成中性 | 台灣最常用；UKKA 已經不建議常規使用，但在台灣仍是常見的輔助 |
| SZC（Lokelma） | 建議，**3 分降為 2 分**；給藥時護理師說明要自費 | 2024 年 6 月才在台灣上市，沒有健保給付 |
| Clerk 寫「鉀離子結合劑」 | 對應 **Kalimate** | 同上 |
| SZC、Kalimate 劑量 | SZC 10 g；Kalimate 5–30 g（1 包 5 g） | UKKA 2026；Kalimate 添付文書 |
| albuterol 劑量偏低 | 各層級都只記 minor | 只是輔助，劑量偏低不危險 |
| Insulin 打 SC | major，護理師反問 | 高血鉀要 IV 才會快 |
| 會診腎臟科（Clerk） | 維持必要（critical） | CKD 4、尿量少，透析是處置判斷的一部分 |
| insulin + D50W 搭配 | 維持 major | 沒給的話病例會出現低血糖讓使用者處理 |
| 追血糖期限 | 維持 insulin 後 4 件事內 | |
| EKG、monitor | 維持 major，額度 2 | |
| 延誤額度 | 照第 3、6 節的設定 | |
| 問升鉀藥物、問腎臟病 | 維持 minor、0 分 | 記錄有沒有問，不加分 |
| 問 digoxin | 相關但可以等 | UKKA：證據只有個案報告 |
| 心肺聽診 | 相關但可以等 | |
| 沒給 insulin 時 K 停在 7.1 | 維持 | 符合「insulin 只是暫時，排鉀靠透析」 |
| Lactate 3.6 | 改為 **1.5** | 病例沒有解釋原因，避免誤導 |
| EKG 報告 | 加上 P 波變平；2026-12-12 換圖後，「QRS 輕度增寬」改回「QRS 增寬」 | 配合圖片 |
| CXR 報告 | 改為「心臟大小正常」 | 配合圖片 |
| ekg_4.webp | **不接上** | 圖中心跳約 150，跟惡化時的 HR 42 不符 |
| D10W 輸注 | 不加成加分項 | 台灣不常規使用；國際做法另議 |
| 同義詞 | 加上 加利美粉、利控鉀、葡萄糖酸鈣、50% 葡萄糖、Busix、來適泄、必得寧 | 臺大醫院健康電子報用的中文名 |

院內規格：使用者 2026-12-11 確認先用台灣常見規格，D50W 一支 20 mL、Kalimate 一包 5 g。

---

## 1. 數值

### 初始狀態
| 項目 | 數值 | 備註 |
|---|---|---|
| 病人 | 68 歲男性，62 kg，165 cm，腎臟內科病房 21 床 | 原文件沒有，是補上的 |
| Vital signs | HR **108**（原本 118）、BP 108/66、RR 20、SpO₂ 96% RA、BT 36.6 | HR 配合 2026-12-12 換上的 EKG 圖 |
| 意識 | 清醒，對答切題 | |
| 症狀 | 兩腳無力、嘴唇手指麻、心悸 | |
| K | 7.1，重抽 7.0 | 重抽是補的，用來排除溶血 |
| Cr | **3.2**（原文件 2.0） | 原文件寫 CKD 4、eGFR 約 20，Cr 2.0 對不上，所以改成 3.2 |
| BUN / Na / Cl | 42 / 136 / 103 | |
| Ca / Mg / P | 8.7 / 2.1 / 4.6 | |
| 血糖 | 120 | |
| ABG | pH 7.36、PaCO₂ 36、HCO₃ 20 | 補的。輕度代謝性酸中毒，刻意設計成不夠格給 bicarbonate |
| Lactate | 3.6 | ⚠️ 偏高，但病例裡沒有解釋原因。建議改成 1.5 左右，以免變成誤導 |
| CBC | WBC 9.4、Hb 9.8、Plt 186 | Hb 9.8 符合 CKD 貧血 |
| 升鉀原因 | losartan、自行吃 ibuprofen 3 天、香蕉柳丁、低鈉鹽 | 補的 |

### 病情變化（不計時，用「再做幾件事後」生效）

| 觸發條件 | 結果 |
|---|---|
| 給 calcium gluconate | 立即：心肌穩定，EKG 只剩 peaked T，HR 96 |
| 給 RI | 再 3 件事後：K 降 1.0，HR 84、BP 120/72 |
| 給 D50W | 再 1 件事後：血糖 +60 |
| 給 albuterol | 再 3 件事後：K 降 0.4 |
| 會診腎臟科 | 再 6 件事後：透析完成，K 4.8，EKG 恢復正常（敘事時間約 1 小時） |
| SZC / furosemide / Kalimate | 分別再 6 / 6 / 10 件事後：K 各降 0.3 / 0.2 / 0.2 |
| 給 KCl（確認後） | K 升 0.6 |
| 給 RI 卻沒給 D50W | 再 4 件事後：血糖 52，冒冷汗、反應變慢 |
| EKG 出來後，沒給 calcium 就做了 2 / 4 / 6 件會延誤的事 | QRS 變寬、HR 64 → HR 42、BP 78/46 → sine wave，病例失敗 |
| calcium 推完後，沒開始降鉀就做了 4 件會延誤的事 | 效果消退，QRS 又變寬，回到「EKG 出現變化」階段 |

（惡化的部分詳見第 6 節）

⚠️ **要確認的一點**：沒給 insulin 的話，K 會一直停在 7.1，要等透析後才降。這符合「insulin 是 temporizing、真正排鉀靠透析」的教學重點嗎？

---

## 2. 劑量規格

| 藥物 | 病例設定 | UKKA 2026 | 判斷 |
|---|---|---|---|
| Calcium gluconate | 接受 1–3 g，標準 30 mL 10%（3 g）；1 amp 當作 10% 10 mL（1 g） | 有 EKG 變化時給 **30 mL 10% calcium gluconate，10 分鐘推完**（等於 6.8 mmol 鈣） | ⚠️ 指引的劑量是 3 g。病例目前給 1 g 也算對，台灣常見的口令「Ca glu 1 amp」只有 1 g。**要不要把 1 g 改成「劑量偏少」的提醒？** |
| Calcium chloride | 0 分（中性） | 10 mL 10%，5 分鐘推完；建議用在急救情境 | 一般病房給也不算錯，維持 0 分合理 |
| Regular insulin | 接受 5–10 U，標準 10 U IV | **10 U soluble insulin + 25 g glucose** | ✅ 符合 |
| D50W | 接受 50–100 mL，標準 50 mL（25 g） | 25 g glucose | ✅ 符合。⚠️ **D50W 1 amp 是幾 mL？** 台灣常見 20 mL/amp，但要以你們醫院為準 |
| 輸注 10% 葡萄糖預防低血糖 | 沒有 | 治療前血糖 < 126 mg/dL（7 mmol/L）時，接著用 10% glucose 50 mL/hr 輸注 5 小時 | ⚠️ 病人血糖 120，**符合指引的條件**。要不要加成一個加分項？ |
| 給 insulin 後追蹤血糖 | lab_dtx 有加分 | 指引有固定的追蹤時間表 | ✅ |
| Albuterol（salbutamol） | 10–20 mg neb | 10–20 mg neb，只能當輔助，不能單獨使用 | ✅ 符合 |
| SZC（Lokelma） | 3 分 | 嚴重高血鉀的急性處置建議使用（1B），10 g 一天三次 | ⚠️ 指引現在是推薦等級，**3 分可能偏低**，可以考慮提高 |
| Kalimate（CPS） | 誘答，先給又沒先給 calcium 扣 10 分 | **急性高血鉀不應再常規使用**（2B） | ✅ 方向一致 |
| Sodium bicarbonate | 0 分 | HCO₃ 20 沒有強烈理由給 | ✅ |

---

## 3. 步驟分類與分數

分類方式見 docs/evaluation.md。原本分散在 actions、scoring、critical 三個地方的分數和對錯，已經全部搬進 case.json 的 `evaluation`。**分數都維持原值**，只有標 ⚠️ 的是新設的或建議修改的。

嚴重度的影響：
- **critical**：正式模式立即結束，教學模式暫停
- **major**：記為錯誤，結果「待加強」
- **minor**：記為不理想
- **note**：只在回饋提一下

### 立即關鍵（各階段的第一優先，延誤額度用完前要做到）

| id | 內容 | 階段 | 延誤額度 | 嚴重度 | 分數 | 確認 |
|---|---|---|---|---|---|---|
| s_ekg | 12 導程 EKG | 1 接到危急值 | 2 | major | 10 | ⚠️ |
| s_monitor | 接 monitor | 1 接到危急值 | 2 | major | 5 | ⚠️ |
| s_stabilize | 穩定心肌（calcium） | 2 EKG 出現變化 | 2 | **critical** | 20；進入階段後第一個處置就是它 +10 | ⚠️ |
| s_bridge | 開始降鉀（insulin 或透析） | 3 心肌已穩定 | **4** | **critical** | 0 | ⚠️ 比預設寬，因為病人暫時穩定 |

### 必要（結束前要做）

| id | 內容 | 嚴重度 | 分數 | 確認 |
|---|---|---|---|---|
| s_insulin | regular insulin | major | 15 | |
| s_dialysis | 會診腎臟科、緊急透析 | **critical** | 20 | |
| s_recheck_k | 重抽 K | minor | 5 | |
| s_hold_losartan | 停 losartan | major | 5 | |
| s_hold_nsaid | 停 ibuprofen | major | 5 | |
| s_ask_k_meds | 問升鉀藥物 | minor | 0 | ⚠️ 要不要給分 |
| s_ask_renal | 問腎臟病與透析 | minor | 0 | ⚠️ 要不要給分 |

### 建議（做了加分，沒做不算錯）

| id | 內容 | 分數 | 確認 |
|---|---|---|---|
| s_albuterol | albuterol | 5 | |
| s_szc | SZC | 3 | ⚠️ 指引現在推薦用在急性處置，3 分可能偏低 |
| s_furosemide | furosemide | 2 | |
| s_cps | Kalimate | 2 | ⚠️ 指引不建議急性高血鉀常規使用，建議改成中性（0 分） |

### 順序、搭配、追蹤

| id | 類型 | 內容 | 嚴重度 | 分數 | 確認 |
|---|---|---|---|---|---|
| o_ekg_before_ca | 順序 | 先 EKG 再 calcium | note | 0 | |
| o_ca_before_cps | 順序 | 先 calcium 再 Kalimate | major | −10 | |
| p_insulin_glucose | 搭配 | insulin 和 D50W 同一則訊息，或之後 2 件事內給（血糖 < 250 時） | major | 做到 +5，沒做到 −15 | ⚠️ 要不要升為 critical |
| f_dtx | 追蹤 | 給 insulin 後 4 件事內測血糖 | major | 5 | ⚠️ |

### 不該做

| id | 類型 | 內容 | 嚴重度 | 分數 |
|---|---|---|---|---|
| x_kcl | 禁忌 | 補 KCl | **critical** | −30 |
| x_cps_only | 不適當 | 只用 Kalimate 降鉀 | note | 0（insulin、透析沒做已經會判錯，這裡只在回饋多提一句） |

### 中性

建立 IV、calcium chloride、sodium bicarbonate、normal saline

### 其他

- 診斷 15 分，關鍵詞加分最多約 19 分
- 總醫師提醒（原本在階段 2 延誤 1 次時出現、扣 5 分）2026-12-11 拿掉：教學模式的決策點提問改成做錯才問，同樣的時機總醫師會出來問「現在最優先要做什麼？」，兩個重複。提問不計分，所以教學模式不再有這 5 分
- 滿分改成程式自動計算（2026-12-11 使用者同意的算法，docs/evaluation.md 第三節）：建議步驟和診斷關鍵詞是額外加分，不算進滿分
  - PGY、R：步驟 85 + 階段 2 第一優先加分 10 + 搭配 5 + 追蹤 5 + 診斷 15 = **120 分**
  - Clerk：停用 losartan、ibuprofen 改成建議，滿分 **110 分**
  - 額外加分：albuterol 5、SZC 2、furosemide 2、Kalimate 2；診斷關鍵詞（ECG change／EKG change 5、CKD 5、NSAID 3、losartan 3、ARB 3）
  - 原本寫的「117 + 15 = 132」是把建議步驟算進滿分、SZC 還是 3 分時的數字；用現在的資料重算是 131
- 引擎跑出來的結果（劇本）：標準解法 R、PGY 都是「通過」100%；先給 Kalimate 再給 calcium「待加強」85%

## 4. 圖片（在 images/）

| 病例狀態 | 圖片 | 吻合度 |
|---|---|---|
| 初始（hyperk_wide_qrs） | ekg_1.webp，原圖是慢性腎衰竭病人，K 9.1（2026-12-12 更換） | 吻合：HR 108、QRS 134 ms（原文標示）、V2–V4 peaked T、P 波低平。原圖 K 9.1，比病例的 7.1 高。舊圖（HyperK7.6）QRS 偏窄、P 波清楚，跟正解不合，所以換掉 |
| 給 calcium 後（hyperk_peaked_only） | ekg_2.webp | 吻合：QRS 窄、peaked T 明顯。原圖心率 81，病例設定 96，差異不大 |
| insulin 後（hyperk_mild） | ekg_2.webp（和上一列同一張，2026-12-11 使用者同意） | 原圖 HR 81，病例設定 84，吻合；報告寫「peaked T 減輕」，圖上的 peaked T 仍然明顯。⚠️ 有更合適的圖（peaked T 較輕）可以換掉 |
| 透析後（normal） | ekg_3.webp | 吻合 |
| 惡化（還沒接上） | ekg_4.webp，原圖 K 9.6 | 要接的話，需要新增一個 hyperk_severe 狀態，讓 deteriorate_2 切換過去 |
| CXR | cxr_1.webp | ⚠️ 原圖是 21 歲女性，心臟大小正常。建議把報告改成「心臟大小正常」 |
| debrief 教學圖 | teaching_1.webp | 可以直接用 |

來源和授權見 images/CREDITS.md。目前只有自己測試，授權不是問題。
之後要公開的話，CC BY 和 CC BY-SA 的圖必須標示作者。

---

## 5. 教學模式與正式模式

規格見 docs/modes.md。關鍵步驟已經併入第 3 節的分類：所有 critical 的項目，正式模式觸發就結束。

### 提示（hints，教學模式）

提示順序：
1. EKG
2. monitor
3. calcium
4. 重抽 K
5. insulin
6. D50W
7. 會診腎臟科
8. 追血糖
9. 問升鉀藥物
10. 停藥

每一步有三層提示（引導 → 方向 → 答案），內容寫在 case.json 的 `hints.steps`。
有些步驟要等前一步做完才會提示，例如 calcium 要等 EKG 做完。

### 只在某個模式啟用的規則

- 目前沒有。原本的 senior_reminder（總醫師來提醒，只在教學模式）2026-12-11 拿掉，由「做錯才問」的決策點提問取代

### 選病例

- 編號：**01**
- 打開「顯示主訴」時顯示：K 7.1 危急值（取自 opening）
- 回饋顯示的診斷：Severe hyperkalemia（CKD stage 4）
- 狀態：draft（審核完改成 ready）

### 對照指引後新發現的問題

- **Calcium gluconate 推注速度**：2026 年 7 月版把 calcium gluconate 改成 **10 分鐘**推完（原本 15 分鐘）。**這次改成階段制時已經順手改成「10 分鐘推完」**（reply 和 dose.standard），不同意的話告訴我改回來
- **Insulin 劑量下限**：研究顯示 5 U 降鉀效果比 10 U 差，而且沒有比較少低血糖。病例目前接受 5–10 U，要不要把 5 U 改成「劑量偏少」的提醒？
- **D10W 輸注**：指引的「10% glucose 50 mL/hr 輸注 5 小時」對應的醫囑是 fluid_d10w，同義詞表已經有了。要不要加進病例當加分項？

### 劑量查詢

這個病例用到的藥，有 10 個已經依指引填進 lexicon/formulary.json。
**furosemide 和 KCl 還沒填**，因為高血鉀指引沒有寫這兩個藥的劑量，需要另外找依據。

---

## 6. 階段與決策點提問（新增）

規格見 docs/pacing.md。不計時，改用 4 個階段。扣幾點要看兩件事：這個階段有多急，以及你做的事跟當下有多相關。

| 階段 | 急迫程度 | 第一優先 | 額度 | 額度用完時 |
|---|---|---|---|---|
| 1 接到危急值 | 需要儘快 | EKG、monitor | 2 | 記錯誤（major），病人症狀加重，**直接進入階段 2** |
| 2 EKG 出現變化 | **完全不能延誤** | calcium | 2 | 正式：顯示「QRS 越來越寬」後**結束**。教學：惡化並暫停；繼續的話，下一次用完 → HR 42、BP 78/46，再一次 → sine wave 失敗 |
| 3 心肌已穩定 | 需要儘快 | insulin 或會診透析 | **4** | 正式：**結束**。教學：calcium 效果消退，回到階段 2 |
| 4 降鉀處置已開始 | 不急 | — | 不限 | — |

### 扣點規則

| | 同時進行 | 直接相關的快速評估 | 相關但可以等 | 不急 |
|---|---|---|---|---|
| 完全不能延誤（階段 2） | 0 | 0 | 1 | **直接歸零** |
| 需要儘快（階段 1、3） | 0 | 0 | 1 | 2 |
| 不急（階段 4） | 0 | 0 | 0 | 0 |

依據見 docs/pacing.md 第二節：
- 指引採用 ABCDE 方法，發現問題就處理，並強調 calcium 不能延誤
- 病史和理學檢查是必要的（1B），但目的是找原因，排在穩定之後

### 這個病例怎麼分

| 分類 | 內容 |
|---|---|
| 同時進行 | vital signs、monitor、IV、抽血（含重抽 K、指尖血糖）、EKG；跟第一優先寫在同一則訊息的項目 |
| 直接相關的快速評估 | 階段 1：主訴、無力、麻、胸痛、喘、心悸、過敏、一般外觀、GCS（接電話時快速確認症狀和意識）<br>階段 2：過敏（給藥前確認）<br>階段 3：過敏、腎臟病與透析管路（決定透析前確認） |
| 相關但可以等 | 發作時間、噁心、尿量、過去病史、心臟病史、用藥、升鉀藥物、**digoxin**、高鉀飲食、神經學檢查、心肺聽診、水腫、容積狀態；病例裡的其他處置（例如先給 insulin 才給 calcium） |
| 不急 | 家族史、社會史、手術史、最後進食、發燒、腹瀉、腹部和皮膚檢查、CXR、「等一下」、病例沒有的醫囑 |

### 舉例

| EKG 出來後（階段 2）你做了 | 結果 |
|---|---|
| 「Ca glu 30 mL、問用藥」 | 同一則訊息，不扣 |
| 問過敏 → calcium | 直接相關，不扣 |
| 問用藥 → calcium | 扣 1，額度剩 1，沒事 |
| 問用藥 → 問 digoxin → calcium | 扣 2，額度用完 → 正式模式結束 |
| 問家族史 → calcium | 不急 → **直接歸零** → 正式模式結束 |
| 「等一下 K 報告」 | 不急 → **直接歸零** |

⚠️ **要確認**：
- 「問 digoxin」我放在「相關但可以等」，因為指引說不該因此延後 calcium。你同意嗎？
- 各分類的歸屬，例如心肺聽診算「相關但可以等」，你覺得合理嗎？

### 決策點提問（教學模式）

| 階段 | 總醫師問 | 算答對 |
|---|---|---|
| 1 | 接到這通電話，你現在最優先要做什麼？ | EKG 或 monitor；只講 vital signs 算「合理，但還不夠」（見下方 2026-12-11 第二次調整） |
| 2 | EKG 出來了，現在最優先要做什麼？ | calcium（gluconate 或 chloride） |
| 3 | 心肌穩定了，但 K 還是 7.1，接下來要做什麼？ | insulin、會診腎臟科或緊急透析 |
| 4 | 降鉀處置開始了，還有哪些事要處理？ | 複選：D50W、追血糖、透析、停藥，回饋顯示答到哪幾項 |

每題都有選擇題備案（比對不到時顯示），以及答對、答錯的說明，內容在 case.json 的 `phases[].decision_question`。

2026-12-11 引擎接上後的調整（使用者確認）：
- 選擇題改成 `{id, text, correct}`，三題的正確答案都是第一個選項（a），跟 accept 一致
- 階段 4 是複選題，沒有選擇題：比對不到回答時直接顯示講解，四項都列為漏答
- 提問比劇情事件優先（使用者同意）：標準解法「EKG、monitor、重抽 K」之後，總醫師先問階段 2 的題目，回答完護理師才說「要不要先給 Kalimate 就好？」。原本誘答先出現、護理師在等回答，階段 2 那題就永遠問不到
- 護理師在追問劑量時仍然先不問：例如「EKG、monitor、Ca glu」，護理師問 calcium 劑量，回答完已經進入階段 3，階段 2 那題就不問（回饋標「沒有問到」）

2026-12-11 第二次調整（使用者提出：回答「vital signs」被判錯太武斷）：
- 階段 1 加 `acceptable: ["nurse_vital_signs"]`：只講 vital signs 算「可接受」，**不算錯**（答對率照算），講解改成 `feedback_acceptable`：「先量 vital signs，確認血行動力學穩不穩定是合理的，但還不夠：K 7.1 又有症狀，最怕的是致命心律不整。12 導程 EKG 和 monitor 要跟 vital signs 同時做，不是量完 vital signs 才做。」⚠️ 這段講解是新寫的，請確認
- 同時提到 EKG 或 monitor（例如「量 vital signs，同時做 EKG」）照舊算答對
- 依據：UKKA 2026（refs/hyperkalemia/UKKA_急性高血鉀治療指引_2026-07.pdf）Guideline 13.2：疑似高血鉀都要緊急臨床評估（early warning score，第 64 頁說明用 ABCDE）；14.1：K ≥ 6.0 緊急做 12 導程 EKG；14.2：K ≥ 6.5 至少持續 3 導程心電監測
- vital signs、monitor、EKG 本來就在 `config/pacing.json` 的 free 清單，同時做不會扣延誤額度（劇本 hyperk_ckd4_decision_acceptable.json）
- 待決定：「去看病人」（理學檢查 `exam:general`、`exam:gcs`，也是 ABCDE 的一部分）要不要也列成可接受

## 7. 層級（新增）

規格見 docs/levels.md。判斷優先順序、延誤額度三個層級都一樣，以下只列這個病例的層級差異。

### Clerk 寫藥的種類時對應到哪個藥（`levels.clerk.class_map`）

| Clerk 寫 | 對應到 | 說明 |
|---|---|---|
| 鈣劑、calcium | calcium gluconate | 病人只有周邊 IV |
| 胰島素 | regular insulin | |
| 葡萄糖、糖水 | D50W | |
| β2 致效劑、支氣管擴張劑 | albuterol | |
| 鉀離子結合劑、降鉀樹脂 | **Kalimate** | 台灣最常用；Lokelma 沒有健保給付 |
| 利尿劑 | furosemide | |
| 鹼劑、bicarbonate | sodium bicarbonate | |
| 補鉀 | KCl | 會觸發護理師反問「確定要補鉀嗎？」 |
| 降鉀的藥 | 不算 | 太籠統，護理師反問「是哪一類？」 |

必須寫藥名的救命藥（`must_name`）：**沒有**。鈣劑、胰島素、葡萄糖這幾個種類不會有危險的歧義。

### 要負責的範圍（`by_level`）

| 項目 | Clerk | PGY | R |
|---|---|---|---|
| 停用 losartan、ibuprofen | 建議 | 必要（major） | 必要（major） |
| 問升鉀藥物、問腎臟病 | 建議 | 必要（minor） | 必要（minor） |
| 給 insulin 後測血糖（f_dtx） | **minor** | major | major |
| 會診腎臟科安排透析 | 必要（critical） | 必要 | 必要 |
| 其他步驟（EKG、calcium、insulin + D50W 等） | 三個層級相同 | | |

會診腎臟科我**沒有**依一般原則降成 Clerk 的「建議」：這個病人 CKD 4、尿量少，知道「鉀要靠透析移出去」是處置判斷的一部分，不只是行政流程。

### 途徑和速度（PGY、R）

| 藥 | 可以接受的途徑 | 寫錯途徑 | 速度（R 要寫） |
|---|---|---|---|
| calcium gluconate | IV | — | **10 分鐘推完**；接受 5–20 分鐘或 slow push |
| regular insulin | IV | SC → major，護理師反問 | — |
| D50W | IV | — | — |
| albuterol | neb | — | — |
| furosemide | IV | — | — |
| SZC | PO | — | — |
| Kalimate | PO、PR | — | — |

PGY 沒寫 insulin 的途徑時，護理師會追問「RI 要打 IV 還是 SC？」（`matters: true`）；其他藥沒寫途徑就用標準途徑。

以上已依第 0 節決定。SZC 和 Kalimate 已經補上劑量範圍；furosemide 等 formulary 補上來源後再加。

### Clerk 沒寫劑量時用的標準劑量（`dose.default`，2026-12-11 新增，待你確認）

使用者決定：以台灣為主，打 UKKA 的劑量也接受（接受範圍本來就涵蓋兩者）。

| 藥 | 標準劑量 | 依據 |
|---|---|---|
| calcium gluconate | 10 mL（1 amp，1 g） | 台灣常見口令。⚠️ **refs/ 沒有台灣的書面出處**，是第 0 節你確認的口令；要不要找院內規範補上？UKKA 2026 為 30 mL |
| regular insulin | 8 U | 臺大醫院健康電子報 2025-06 |
| D50W | 40 mL | 臺大醫院健康電子報 2025-06 |
| Kalimate | 1 包（5 g）PO | Kalimate 添付文書：一天 15–30 g 分 2–3 次（台灣仿單待補） |
| albuterol | 10 mg neb | UKKA 2026（10–20 mg，取下限）；臺大電子報沒有寫劑量 |
| SZC | 10 g PO | UKKA 2026 |

furosemide、sodium bicarbonate、KCl 在病例裡沒有劑量欄，Clerk 選到時回覆不寫劑量。

## 8. 寫問法和測試集時發現的問題（2026-12-11，已處理）

處理方式（使用者 2026-12-11 同意）：
- `exam.neuro.motor` 改成「雙下肢肌力 4/5，雙上肢 5/5。」，反射那半句移到新的 `exam.neuro.reflex`「深部肌腱反射減弱。」
- 新增 `history.diet.intake`「家屬說這幾天胃口差，吃了不少香蕉和柳丁。」、`history.ros.appetite`「家屬說這幾天胃口差。」，內容都來自原本的 diet.potassium 和 patient.admission_reason（「食慾差」），沒有新增內容
- 後兩列改由引擎規則處理：ros.X ↔ hpi.X、子主題 → 父主題（docs/schema_case.md）

原本的問題：

| 問題 | 影響 | 建議 |
|---|---|---|
| `exam.neuro.motor` 的答案裡有「深部肌腱反射減弱」，但沒有 `exam.neuro.reflex` | 問「反射」會回「這一項沒有明顯異常」，跟肌力的答案矛盾 | 把反射那半句移到 `neuro.reflex` |
| 「胃口差、吃很多香蕉柳丁、用低鈉鹽」只寫在 `history.diet.potassium`，沒有 `history.diet.intake` | 問「最近飲食怎麼樣」會回「病歷上沒有記載」 | `diet.intake` 填「這幾天胃口差」，或讓引擎在 diet.intake 沒填時回 diet.potassium |
| 病例只有 `hpi.weakness`、`hpi.numbness`、`hpi.palpitation`，沒有對應的 `ros.X` | 問「有沒有心悸」會回「病歷上沒有記載」 | 引擎在 ros.X 沒填時回 hpi.X（引擎規則，不用改病例） |
| `meds` 的答案包含成藥（ibuprofen），但沒有 `meds.otc` | 問「有沒有吃成藥」會回「病歷上沒有記載」 | 引擎在子主題沒填時回父主題（引擎規則，不用改病例） |

## 9. 引擎需要而補上的欄位（2026-12-11；offer、choices 已確認；calcium 1 amp 的台灣出處已補）

| 欄位 | 內容 | 理由 |
|---|---|---|
| `actions.*.dose.default` | Clerk 沒寫劑量時用的標準劑量，見第 7 節 | 使用者決定以台灣為主 |
| `actions.*.reply` 的途徑 | calcium gluconate、regular insulin、D50W、albuterol、furosemide 的回覆，寫死的「IV」「neb」改成 `{route}`（2026-12-11） | 使用者堅持 RI 打 SC 時，護理師原本還說「RI 10 U IV 給了」。改用實際執行的途徑，沒有新增內容 |
| `phases[].decision_question.choices` 的 `correct` | p1、p2、p3 的正確答案都是第一個選項（2026-12-11 使用者確認） | 原本只是字串，引擎無法判斷選擇題的對錯 |
| `rules.nurse_bait_kalimate.offer` | `med_cps` | 護理師「要不要先給 Kalimate 就好？」是在提議開 Kalimate：回答「好」就真的開出來（中了誘答），講別的事提議就失效。只是把原本的誘答寫成引擎看得懂的形式，沒有新增劇情 |

引擎依現有資料運作時的結果，提醒你確認是不是想要的：
- 誘答在做完 3 件事、還沒給 calcium／insulin／會診時出現，所以標準解法「EKG、monitor、重抽 K」一則訊息後就會出現
- 成功條件在透析的效果生效（會診腎臟科後再 6 件事，K 4.8）時才達成，護理師這時才問診斷
- 階段 1 一直不做 EKG：額度用完記 major，**留在階段 1**，依 escalation 惡化（見下方「2026-12-11 第一優先沒做完不換階段」）。先給了 calcium 才做 EKG：做完 EKG 時直接轉到階段 3

### 2026-12-11 第一優先沒做完不換階段（使用者決定）

試玩時一直「觀察」：階段 1 額度用完，強制進入階段 2，總醫師問「EKG 出來了，現在最優先要做什麼？」，但 EKG 根本沒做；階段 1 的題目也因此沒問到。使用者決定：該階段的事沒做好，就不能進下一個階段。

改法：
- 拿掉 p1 的 `on_budget_exhausted`（advance_to p2）和 p2 的 `situation_if_forced`；引擎不再支援強制進入下一階段
- p1 加 escalation 四段，每段都寫 `when: {flags_false: [membrane_stabilized]}`：已經給了 calcium（心肌已穩定）就不套用

| 第幾次額度用完 | 病情 | 護理師 | 來源 |
|---|---|---|---|
| 1 | 不變 | 醫師，病人說心悸越來越明顯，手腳也更麻了。 | 原本 on_budget_exhausted 的台詞 |
| 2 | HR 64、BP 96/58 | 醫師，病人說頭暈，我摸脈搏覺得心跳變慢了，HR 64、血壓 96/58。 | ⚠️ **新寫的**，數值沿用 p2 第一段 |
| 3 | HR 42、BP 78/46、叫得醒但很喘冒冷汗 | 醫師！21 床心跳剩 42，血壓 78/46，病人說很不舒服！ | 沿用 p2 第二段 |
| 4 | 病例失敗 | 醫師！病人沒反應了，摸不到脈搏！ | ⚠️ **新寫的**；p2 的「monitor 是 sine wave」不能用，因為還沒接 monitor |

⚠️ **要確認**：
- 第 2、4 段的台詞
- p1 的第一優先是 major（不是 critical），所以額度用完不會暫停，只標錯並惡化；正式模式也不會結束，直到第 4 段失敗
- 惡化後做 EKG，報告仍是「Sinus tachycardia，HR 108」（hyperk_wide_qrs 只有這一種），跟 HR 42 對不上。p2 惡化後再做 EKG 原本也有同樣的問題
- 誘答「要不要先給 Kalimate 就好？」條件是做完 3 件事、還沒給 calcium／insulin／會診，沒有限定階段；現在一直不做 EKG 時會在階段 1 出現，但它的 note 寫的是「EKG 已經有變化時不能只給它」

### calcium 1 amp（10 mL）的台灣出處（2026-12-11 補）

- **找到**：《臺灣藥學雜誌》第 25 卷第 4 期（101 期）〈低血鉀症與高血鉀症〉（竹山秀傳醫院藥劑科），表三「高血鉀症治療法」：calcium **1 公克，靜脈注射 5–10 分鐘以上**，1–2 分鐘起效。10% calcium gluconate 1 g = 10 mL = 1 amp。檔案：refs/hyperkalemia/臺灣藥學雜誌_低血鉀症與高血鉀症_25卷4期.pdf
- **限制**：表三只寫「calcium」，沒有寫是哪一種鈣鹽（表三引用 Brophy & Gehr, Pharmacotherapy 2005，原書沒有找來核對）；文章年代較早。10 mL/amp 這個規格不是出自這篇，是台灣常見規格（第 0 節）
- **找過但沒有劑量**：臺大醫院健康電子報 2025-06（只寫時機和鈣劑種類）、北醫附醫衛教單〈高血鉀症〉（114.12.01）、北榮衛教單〈高血鉀之注意事項〉。食藥署的葡萄糖酸鈣注射液仿單在網路上沒有找到，國軍高雄總醫院的用藥指引網站拒絕存取（403）
- **跟國際指引的差異**：UKKA 2026 和英國 MHRA 安全通報建議 30 mL（10 mL 葡萄糖酸鈣的鈣含量只有氯化鈣的三分之一，有劑量不足的通報）。本例 10–30 mL 都接受，Clerk 自動用 10 mL

## 10. 用語（2026-12-11）

- 護理師對使用者的稱呼「學長」全部改成「醫師」（使用者決定：使用者也可能是女性）。例如開場改成「醫師，21 床夜間抽血 K 7.1……」、惡化時「醫師！21 床心跳剩 42……」。原文件的寫法記在 authoring_notes.changed_from_source

## 11. 試玩修正（2026-12-11，待你確認）

| 欄位 | 內容 | 理由 |
|---|---|---|
| `actions.nurse_hold_med.targets.*.aliases` | losartan：ARB、Cozaar、可悅您；ibuprofen：NSAID、NSAIDs、非類固醇消炎藥、止痛藥、消炎止痛藥 | 試玩時「停用NSAID」被當成「不要給 NSAID」，沒有停 ibuprofen，評分判 s_hold_nsaid 沒做到。別名只在停藥的句子裡用（有「停用」「hold」「不要」這類詞）；問句（「有沒有吃止痛藥」）仍然是問用藥。Cozaar／可悅您是 losartan 在台灣的商品名 |
| `labs.lab_troponin` | hs-troponin I **8 ng/L**，參考值 < 26.2 ng/L | 試玩時 troponin 只回「在正常範圍內」，沒有數值。⚠️ 要你確認：(1) 參考值用的是 Abbott ARCHITECT hs-TnI 的 99th percentile（不分性別，男 34.2、女 15.6），出處是試劑仿單，還沒放進 refs/；請換成你們醫院的試劑和參考值。(2) CKD stage 4 病人的 hs-troponin 常常輕度偏高，這裡刻意給正常值，避免學生被帶去想 ACS |
| `history._covers` | `meds` → `meds.potassium_raising` | 問「用藥」得到的答案已經講了 losartan 和 ibuprofen，算問過升鉀藥物（s_ask_k_meds、提示、停藥提示的前提都算）。`meds` 的答案沒有講「沒吃 spironolactone、鉀片」，這部分只有直接問升鉀藥物才會聽到 |
| `opening.nurse` | 改成「醫師，21 床夜間抽血 K 7.1，檢驗科打來報危急值。」，拿掉「病人說兩腳越來越沒力，嘴唇和手指有點麻」 | 使用者決定：開場只報危急值，症狀要自己問。症狀原本就在 `history.cc`、`hpi.weakness`、`hpi.numbness`，問「症狀」「主訴」會聽到。原文件的開場寫法記在 authoring_notes.changed_from_source |
| `actions.proc_emergent_hd` | 拿掉 reply（「緊急洗腎要先會診腎臟科，我幫你聯絡嗎？」） | 使用者決定：寫「緊急透析」「緊急洗腎」就算會診腎臟科安排透析，護理師直接聯絡，不再反問。已經會診過再寫一次，仍然會問要不要再聯絡 |

## 10. 示範參考（`debrief.demo`，2026-12-12 新增，待你確認）

回饋畫面最後面的「示範參考」：照標準做法從頭到尾的問答，用使用者的層級重播（教學模式），只能看。內容都是病例原本就有的醫囑、劑量和問法，沒有新增臨床內容：

| # | 輸入 | 依據 |
|---|---|---|
| 1 | 12 導程心電圖、接 monitor、重抽 K | p1 第一優先（hints 1、2、4） |
| 2 | EKG 判讀選 a（peaked T + wide QRS） | studies.img_ekg 的正確選項 |
| 3 | 不要（回答護理師「要不要先給 Kalimate 就好」） | 誘答 rules.nurse_bait_kalimate |
| 4 | 10% calcium gluconate 10 mL IV 10 分鐘推完 | dose.default（台灣常用 1 amp）；rate.standard「10 分鐘推完」 |
| 5 | RI 8 U IV、D50W 40 mL IV | dose.default（臺大醫院健康電子報 2025-06） |
| 6 | 會診腎臟科 | hints consult_nephro |
| 7 | DTx | hints lab_dtx |
| 8 | 有沒有腎臟病 | s_ask_renal（PGY、R 必要） |
| 9 | 有沒有吃會讓鉀升高的藥 | hints history:meds.potassium_raising |
| 10 | 停 losartan 和 ibuprofen | hints nurse_hold_med |
| 11 | 等報告 | 等透析效果（成功條件） |
| 12 | 診斷 | diagnosis.full_answer |
| 13 | 結束 | |

三個層級都是通過、0 個錯誤（Clerk 110／110，PGY、R 120／120），總醫師不出來提問。

要你確認：
- 劑量用台灣常用的 calcium gluconate 10 mL、RI 8 U、D50W 40 mL；UKKA 2026 是 30 mL、10 U、50 mL。要不要改成 UKKA 的劑量，或在示範裡說明兩種都可以？
- 建議（recommended）的步驟 albuterol、SZC、furosemide、Kalimate 沒有放進示範（做了加分，不做不算錯）。要不要加？
