# 劇本：住院中發燒、低血壓，輸液後仍上不來（adrenal_crisis_steroid）

> **這份劇本是作者自寫的原始文件，還沒有經過使用者審核**（review.md「待確認」第 1 條）。
> 這個病例沒有外部原始文件（使用者 2026-12-12 決定），之後的步驟（數值、病史答案、case.json）**只能照這份劇本寫**；劇本沒有的內容要補時，記在 `authoring_notes.added_not_in_source` 和 review.md。
> 教材依據：《新內科住院醫師鐵則》第 1 章「發燒」鐵則 5「別忘記感染以外的發燒原因」，書中把腎上腺機能不全列為較緊急的非感染性發燒原因（只引用概念，沒有照抄書中的練習病例）。處置依據見本文最後「參考文獻」和 refs/adrenal_crisis/README.md。
> 不計時：下面的時刻只是故事背景和敘事時間；病例內的病情變化寫成「做了什麼之後、再做幾件事之後」。

---

## 1. 病人背景

| 項目 | 內容 |
|---|---|
| 床號、病房 | 12 床，一般內科病房（胃腸肝膽科） |
| 年齡、性別 | 68 歲女性 |
| 體重、身高 | 50 kg、152 cm |
| 過敏 | 無已知藥物過敏 |
| 平常活動 | 生活可以自理，和先生同住；手指關節變形，扣釦子比較慢 |
| 平常意識 | 清楚 |
| 急救意願 | 全力急救（沒有簽 DNR） |
| 菸酒 | 不抽菸、不喝酒 |
| 家族史 | 沒有特別的家族病史 |

## 2. 入院原因與這次住院經過

**護理師會說的版本**：缺鐵性貧血、糞便潛血陽性，住院安排胃鏡和大腸鏡。

| 時間（敘事） | 經過 |
|---|---|
| 12/10 下午（住院第 1 天） | 門診發現 Hb 8.9、MCV 72、ferritin 8，糞便潛血陽性，入院安排胃鏡、大腸鏡。入院時 BP 132/78、HR 82、BT 36.6；Na 137、K 4.1、BUN 14、Cr 0.7、血糖 102、WBC 8,200 |
| 12/10 入院醫囑 | **藥物整合**：家屬帶來的藥袋有 prednisolone、methotrexate、folic acid、amlodipine、鈣片加維生素 D、alendronate。入院醫囑寫「RA 用藥（MTX、prednisolone）住院期間暫停」，alendronate、鈣片也暫停，**只續開 amlodipine 5 mg QD**。病歷的「入院用藥」欄有記錄 prednisolone，但**醫囑沒有開**（遺漏，見第 5 節） |
| 12/10 | 最後一次吃 prednisolone：12/10 早上在家吃的 2 顆（10 mg）。之後都沒有再吃 |
| 12/10 午夜起 | 禁食（隔天要做胃鏡、大腸鏡） |
| 12/11 早上 | 喝清腸劑（PEG）4 L |
| 12/11 下午 | 胃鏡：慢性淺表性胃炎，沒有出血點。大腸鏡：清腸不乾淨，只看到橫結腸，**沒有做完，改 12/13 早上重做**，沒有切息肉、沒有切片 |
| 12/11 檢查後 | 改清流質；點滴停掉，只留周邊 IV 管路（heparin cap） |
| 12/12 白天（住院第 3 天） | 病人說很累、沒胃口，清流質只喝幾口。14:00 BP 118/70、HR 92、BT 37.2。下午開始解尿有點刺痛、比較頻尿（有跟護理師說，護理紀錄有寫） |
| 12/12 18:00–20:00 | 喝第二次清腸劑 PEG 2 L。期間吐了 2 次（黃色液體，約 300 mL），水便 6–7 次 |
| 12/12 20:00 起 | 倦怠越來越明顯，整個肚子悶悶的痛，坐起來會頭暈，覺得冷 |
| 12/12 21:00 | BT 37.9、BP 102/62、HR 102 |
| 12/12 22:30 | BT 38.4、BP 88/54、HR 112。小夜值班醫師交班前口頭開了 **N/S 500 mL 快速滴注**，沒有抽血、沒有開其他醫囑 |
| 12/12 23:40 | N/S 500 mL 跑完，BP 84/50。**護理師打電話給大夜值班的你**（病例開始） |

12/12 午夜起禁食（12/13 早上重做大腸鏡）。目前沒有點滴在跑，只有左前臂周邊 IV。沒有尿管、沒有中心靜脈導管。

## 3. 過去病史

| 病史 | 內容 |
|---|---|
| 類風濕性關節炎（RA） | 15 年，本院風濕免疫科門診追蹤。約 3 年前 RA 惡化後開始長期 prednisolone；曾試著減到 5 mg/天，關節又腫痛，之後一直維持 10 mg/天 |
| 高血壓 | 10 年，amlodipine 控制，平常 130/80 左右 |
| 骨質疏鬆 | 5 年，吃 alendronate 和鈣片 |
| 缺鐵性貧血 | 這次住院的原因，還在檢查 |
| 手術史 | 年輕時剖腹產一次 |
| 以前有沒有類似發作 | 沒有。以前沒有因為低血壓、低血糖住院過 |
| 糖尿病、心臟病、腎臟病、肝病、肺病、癌症 | 都沒有 |
| 免疫狀態 | 長期使用 prednisolone 和 methotrexate（免疫抑制） |

## 4. 平常用藥（入院前）

| 藥 | 用法 | 開始 |
|---|---|---|
| prednisolone 5 mg | 每天早上 2 顆（10 mg/天） | 約 3 年 |
| methotrexate 2.5 mg | 每週一 4 顆（10 mg/週） | 約 10 年 |
| folic acid 5 mg | 每週二 1 顆 | 約 10 年 |
| amlodipine 5 mg | 每天 1 顆 | 約 10 年 |
| 鈣片加維生素 D | 每天 2 次 | 約 5 年 |
| alendronate 70 mg | 每週 1 顆 | 約 5 年 |

- 順從性：在家每天都有吃，prednisolone 從來沒有自己停過
- 沒有吃成藥、中藥、保健食品
- 沒有用類固醇吸入劑、藥膏，近期沒有關節注射

## 5. 住院中的用藥（目前醫囑）

| 藥 | 狀態 |
|---|---|
| amlodipine 5 mg QD | 續用，**12/12 早上 08:00 有給** |
| methotrexate、folic acid、alendronate、鈣片加維生素 D | 住院期間暫停 |
| **prednisolone** | **醫囑沒有開**（入院時和 MTX 一起被當成「RA 用藥」停掉）。最後一劑 12/10 早上在家 |
| 清腸劑 PEG | 12/11、12/12 各一次（見第 2 節） |
| 點滴 | 12/11 檢查後停掉；12/12 22:30 小夜醫師開 N/S 500 mL，已跑完 |

護理師知道的：住院後沒有發過 prednisolone（給藥紀錄上沒有）。

## 6. 開場（護理師打電話的理由）

> 醫師，12 床發燒 38.4 度，血壓 84/50。小夜醫師開的 N/S 500 mL 剛跑完，血壓還是上不來。

只講打電話的理由。症狀、病史、用藥都要使用者自己問。護理師稱呼使用者「醫師」。

## 7. 病人的症狀（問了才會說）

| 主題 | 病人或護理師的回答 |
|---|---|
| 主訴 | 很累、全身沒力、覺得冷；傍晚喝清腸劑後吐了兩次，肚子悶悶的痛 |
| 什麼時候開始 | 今天白天就覺得累、沒胃口；晚上喝清腸劑之後明顯變嚴重 |
| 發燒 | 21:00 量到 37.9，現在 38.4；覺得冷，沒有明顯發抖 |
| 噁心嘔吐 | 喝清腸劑時很噁心，吐了 2 次，黃色液體，沒有血 |
| 腹瀉 | 清腸後水便 6–7 次（清腸本來就會這樣），沒有血 |
| 腹痛 | 整個肚子悶悶的痛，說不出哪一點，不是很劇烈 |
| 頭暈 | 坐起來就會暈，躺著比較好 |
| 排尿 | 今天下午開始小便有點刺痛、比較頻尿 |
| 尿量 | 晚上解了兩次，量不多 |
| 咳嗽、喘、胸痛、心悸 | 沒有咳嗽、沒有痰，不喘，沒有胸痛；覺得心跳有點快 |
| 頭痛、脖子僵硬 | 沒有 |
| 意識 | 嗜睡，叫得醒，回答切題但反應慢 |
| 皮疹 | 沒有 |
| 關節 | 手指關節比前幾天更僵、更腫一點 |
| 冒冷汗 | 現在沒有 |
| 食慾 | 這兩天沒胃口；在家這幾週食慾還可以 |
| 體重變化 | 最近沒有明顯變化 |
| 最後進食 | 12/12 晚上清腸前喝了一點米湯；午夜起禁食 |
| 旅遊、動物接觸、生病的人接觸 | 沒有出國，沒有養寵物，家人沒有類似症狀 |

## 8. 生命徵象（各狀態）

| 狀態 | BT | HR | BP | RR | SpO₂ | 意識 |
|---|---|---|---|---|---|---|
| 入院時（12/10） | 36.6 | 82 | 132/78 | 16 | 98% RA | 清楚 |
| **開場**（N/S 500 mL 跑完） | 38.4 | 114 | 84/50 | 22 | 96% RA | 嗜睡、叫得醒，GCS E3V5M6（14） |
| 再給輸液（≥ 500 mL 晶體液）、**沒有給類固醇**：輸液跑完時 | 38.4 | 112 | 88/52 | 22 | 96% RA | 同上 |
| 給了 norepinephrine、**沒有給類固醇** | 38.4 | 110 | 92/54 | 22 | 96% RA | 同上（只能暫時撐一點，惡化仍照第 13 節） |
| **給了 hydrocortisone**（或其他靜脈／肌肉注射類固醇），再做 3 件事後 | 38.3 | 104 | 98/58 | 20 | 97% RA | 比較叫得起來 |
| 給了類固醇，再做 6 件事後 | 38.1 | 96 | 108/64 | 18 | 97% RA | 清醒，對答正常，GCS 15 |
| 給了類固醇、**沒有給抗生素**，第 13 節 p3 惡化 | 38.9 | 108 | 100/58（或第 2 段 96/56） | 20 | 96% RA | 清醒，發抖 |

- 開場時 qSOFA 3 分（RR ≥ 22、SBP ≤ 100、意識改變）
- 輸液的反應差是這個病例的重點：已經給了 500 mL，再給 1000 mL 血壓也只到 88/52

## 9. 理學檢查

| 部位 | 發現 |
|---|---|
| 一般外觀 | 躺在床上，看起來很虛弱、倦怠；臉圓（月亮臉），上背脂肪較厚 |
| GCS | E3V5M6（14）；給類固醇、血壓回穩後 15 |
| 頭頸 | 口腔黏膜乾；咽喉沒有紅腫 |
| 頸靜脈 | 塌陷 |
| 腦膜刺激徵象 | 頸部柔軟，沒有腦膜刺激徵象 |
| 呼吸音 | 雙側清楚，沒有囉音 |
| 心音 | 心跳快、規則，沒有雜音 |
| 腹部 | 軟，整個肚子輕微壓痛，恥骨上輕壓痛；沒有反彈痛、沒有肌肉僵硬 |
| 腸音 | 稍微亢進 |
| 肋脊角 | 雙側沒有敲痛 |
| 四肢末梢 | 溫，微血管回填約 3 秒 |
| 水腫 | 沒有 |
| 皮膚 | 皮膚薄，前臂有幾處瘀斑；沒有皮疹、沒有褥瘡 |
| 關節 | 雙手掌指關節、近端指間關節對稱性變形（尺側偏移），輕度腫脹壓痛，沒有紅熱 |
| 管路 | 左前臂周邊 IV，穿刺處沒有紅腫；沒有尿管、沒有中心靜脈導管 |
| 容積狀態 | 口乾、頸靜脈塌陷，偏脫水 |
| 神經學 | 沒有局部神經學缺損 |

## 10. 檢驗（今晚抽血，處置前的值）

| 項目 | 數值 | 參考值 | 備註 |
|---|---|---|---|
| WBC | 11,600 /µL | 3,500–11,000 | Seg 70%、Lym 17%、Mono 7%、**Eos 6%** |
| Hb | 9.0 g/dL | 12–16 | 入院 8.9，缺鐵性貧血 |
| MCV | 72 fL | 80–100 | |
| Plt | 238 ×10³/µL | 150–400 | |
| BUN | 28 mg/dL | 7–20 | 入院 14 |
| Cr | 1.2 mg/dL | 0.5–1.0 | 入院 0.7（腎前性） |
| **Na** | **127 mmol/L** | 135–145 | 入院 137 |
| K | 4.3 mmol/L | 3.5–5.0 | **正常**：長期類固醇造成的是次發性腎上腺功能不全，aldosterone 不受影響 |
| Cl | 95 mmol/L | 98–107 | |
| Ca | 8.5 mg/dL | 8.4–10.2 | |
| Mg | 1.9 mg/dL | 1.7–2.6 | |
| P | 3.2 mg/dL | 2.5–4.5 | |
| **血糖（血清）** | **58 mg/dL** | 70–100 | |
| **指尖血糖（DTx）** | **56 mg/dL** | | 床邊立刻有結果 |
| Lactate | 2.8 mmol/L | 0.5–2.0 | |
| CRP | 4.6 mg/dL | < 0.5 | |
| Procalcitonin | 0.42 ng/mL | < 0.5 | |
| VBG | pH 7.32、pCO₂ 32、HCO₃ 17、BE −8 | | 陰離子間隙 127 −（95 + 17）= 15 |
| ABG（如果開） | pH 7.33、PaCO₂ 31、PaO₂ 82、HCO₃ 17、SaO₂ 96%（RA） | | |
| AST／ALT | 24／18 U/L | | |
| T-bil | 0.6 mg/dL | | |
| ALP | 70 U/L | | |
| Albumin | 3.3 g/dL | 3.5–5.0 | |
| Lipase | 28 U/L | < 60 | |
| Troponin I | 5 ng/L | 參考值依院內試劑 | 正常 |
| CK | 60 U/L | | |
| PT／INR、aPTT | 11.2 秒／1.02、29 秒 | | |
| TSH | 1.8 µIU/mL | 0.4–4.0 | |
| 血清滲透壓 | 268 mOsm/kg | 275–295 | 計算值 2×127 + 58/18 + 28/2.8 ≈ 267 |
| 尿 Na、尿滲透壓 | 45 mmol/L、410 mOsm/kg | | 低血鈉時尿液不夠稀：cortisol 不足時 ADH 分泌增加 |
| 酮體（BHB） | 0.8 mmol/L | < 0.6 | 禁食 |
| 尿液常規（UA） | SG 1.020、pH 6.0、protein trace、glucose (−)、ketone 1+、**nitrite (+)**、**白血球酯酶 2+**、**WBC 20–30/HPF**、RBC 3–5/HPF、bacteria (+) | | 輕微泌尿道感染 |
| Blood culture × 2 套 | 培養中 | | 結果要 1–3 天，**病例裡不會出來** |
| Urine culture | 培養中 | | 同上 |
| **Cortisol（隨機）** | **1.8 µg/dL**（處置前抽） | 參考值依院內試劑 | 檢驗科：cortisol 晚上不做，**明天早上才會發報告**（見第 12 節） |
| **ACTH** | **5 pg/mL** | 參考值依院內試劑 | 低，符合次發性；要冰浴送檢，報告同樣明天才出 |

**依抽血時間點不同的值**：
- cortisol 在**給 hydrocortisone 之後**才抽：72 µg/dL（hydrocortisone 就是 cortisol，測到的是打進去的藥，無法判讀）
- cortisol 在**給 methylprednisolone 之後**才抽：14 µg/dL（試劑交叉反應，結果不可信）
- cortisol 在**給 dexamethasone 之後**才抽：1.8 µg/dL（dexamethasone 不會干擾 cortisol 的測定）
- 指尖血糖：給 D50W 40 mL 後 152；沒有補糖，給類固醇再做 6 件事後約 86；沒有補糖也沒有類固醇，p2 惡化第 2 段時 40
- Na：給類固醇和輸液、再做 6 件事後重抽 128（不會在一晚內矯正）
- Lactate：給類固醇和輸液、再做 6 件事後重抽 1.6

## 11. 影像與檢查

| 檢查 | 結果 |
|---|---|
| 12 導程 EKG（開場時） | Sinus tachycardia，HR 114，沒有 ST-T 變化，QTc 正常 |
| 12 導程 EKG（給類固醇、血壓回穩後） | Sinus rhythm，HR 96，沒有 ST-T 變化 |
| CXR（portable AP） | 沒有肺浸潤、沒有肋膜積水，心臟大小正常 |
| 床邊超音波（POCUS） | 下腔靜脈塌陷（直徑小於 1 cm、吸氣時塌陷超過一半），心臟收縮正常，沒有心包膜積液 |
| 腹部 CT（如果開） | 沒有腹腔游離氣體、沒有膿瘍；大腸內有清腸液 |

## 12. 處置與反應（病例內的病情變化）

| 處置 | 護理師的回應（台詞） | 病情變化 |
|---|---|---|
| 再給輸液（N/S、LR 等晶體液，≥ 500 mL） | 「好，N/S 1000 mL 開始快速滴注。」 | 再做 2 件事後輸液跑完：**沒給類固醇**時 BP 88/52、HR 112，護理師：「醫師，N/S 又跑了 1000 mL，血壓 88/52，還是上不太來。」 |
| hydrocortisone 100 mg IV（或 IM） | 「好，hydrocortisone 100 mg IV 推了。」 | 見第 8 節：再 3 件事 BP 98/58；再 6 件事 BP 108/64、清醒 |
| hydrocortisone 維持劑量（50 mg q6h IV／IM，或 200 mg/24h 連續輸注） | 「好，hydrocortisone 50 mg 每 6 小時一次。」 | 病例內沒有額外變化 |
| methylprednisolone 或 dexamethasone 靜脈注射 | 照開 | 病情變化同 hydrocortisone |
| 口服 prednisolone | 護理師：「醫師，病人一直吐，現在還在禁食，確定要給口服的嗎？」 | 堅持要給：吃下去，**不算有效**（嘔吐、腹瀉時口服吸收不可靠），病情照第 13 節繼續惡化 |
| D50W（50% 葡萄糖）IV | 「好，50% G/W 40 mL 推了。」 | 指尖血糖 152 |
| 抗生素（例如 ceftriaxone） | 「好，ceftriaxone 2 g IV 掛上了。」 | 病例內沒有立即變化 |
| norepinephrine | 「好，Levophed 從周邊開始。」 | **沒給類固醇**：BP 92/54，但第 13 節的惡化照樣發生 |
| 停 amlodipine | 「好，amlodipine 先停。今天早上 8 點有給過。」 | 沒有變化 |
| 通知學長／主治 | 「學長說他馬上過來看。」 | 沒有變化 |
| 抽 cortisol、ACTH | 「cortisol 和 ACTH 抽好了，ACTH 冰浴送檢。檢驗科說 cortisol 晚上不做，明天早上才會發報告。」 | 病例裡報告不會回來 |
| 抽 blood culture | 「好，兩套 blood culture 抽好了。」 | |
| acetaminophen | 照給 | 再 3 件事後 BT 37.8（不影響血壓） |
| 高張食鹽水（3% NaCl） | 照給 | Na 上升；不適當（見第 15 節） |

## 13. 惡化路線（延誤時）

**A. 一直沒有再給輸液、也沒有給類固醇（階段：接到電話）**
1. 護理師：「醫師，病人說坐起來就很暈，剛剛量血壓 80/48。」（BP 80/48、HR 118）
2. 護理師：「醫師，血壓 76/44，病人越來越叫不太起來。」（BP 76/44、HR 122、GCS 13）
3. 護理師：「醫師！血壓 70/40，病人叫不太醒，全身冒冷汗！」（BP 70/40、HR 128、GCS 10）
4. 護理師：「醫師！病人沒反應了，摸不到脈搏！」（病例失敗）

已經給了類固醇的話，不再往下掉（只記延誤）。

**B. 輸液之後，一直沒有給類固醇（階段：輸液後仍低血壓）**
1. 護理師：「醫師，血壓又掉到 82/48，病人越來越嗜睡。」（BP 82/48、HR 120、GCS 13）
2. 護理師：「醫師！血壓 72/40，病人叫不太醒，全身冒冷汗！」（BP 72/40、HR 128、GCS 10；沒有補糖的話指尖血糖 40）
3. 護理師：「醫師！病人沒反應了，摸不到脈搏！」（病例失敗）

只開 norepinephrine 不給類固醇，一樣照這條路線惡化（cortisol 不足時血管對升壓劑反應差）。

**C. 給了類固醇，一直沒有給抗生素（階段：類固醇已給）**
1. 護理師：「醫師，體溫又升到 38.9 度，病人在發抖。」（BT 38.9、HR 108、BP 100/58）
2. 護理師：「醫師，病人還在發燒，血壓 96/56。」（BP 96/56）
不會失敗，但記錯誤。

## 14. 病情穩定（成功）

給了類固醇、再做 6 件事後，而且已經給了抗生素：
> 護理師：「醫師，血壓 108/64，病人清醒多了，說比較不暈了。」

之後護理師問診斷。

## 15. 處置的依據摘要（寫病例時對照，詳見 refs/adrenal_crisis/README.md）

- **腎上腺危象的處置**：hydrocortisone 100 mg IV 或 IM 立刻給，接著 0.9% 生理食鹽水快速輸液；之後 hydrocortisone 200 mg/24h（最好連續靜脈輸注，或每 6 小時 50 mg IV／IM），直到臨床恢復、內分泌科建議（ESE/ES 2024 R 3.2 說明、Table 8；Society for Endocrinology；Endocrine Society 2016 Rec 4.1）。台灣：臺北市立聯合醫院藥訊 163 期表一「腎上腺危機：起始劑量 hydrocortisone 100 mg IV，然後 200 mg/day，應在 1–3 天內逐漸劑量遞減」
- **不要為了檢查延誤**：「Treatment must not be delayed by laboratory or imaging investigations」（ESE/ES 2024）；Endocrine Society 2016 Rec 1.3：重症或腎上腺危象「立即給 iv hydrocortisone，不等結果」，同時說處置前抽 cortisol、ACTH 對診斷很重要。所以：**可以先抽，但不能等**
- **長期類固醇病人的風險**：prednisolone ≥ 5 mg/天超過 4 週就有 HPA 軸抑制的風險（SfE／SPS 指引）；住院不舒服或做侵入性檢查（例如內視鏡）時要用 hydrocortisone 補足；無法口服或嘔吐、腹瀉時要用注射（ESE/ES 2024 R 3.1B）
- **次發性腎上腺功能不全**：aldosterone 正常，不用 fludrocortisone（ESE/ES 2024 R 2.12），高血鉀通常不明顯；低血鈉、低血糖可以出現（ESE/ES 2024）
- **其他類固醇**：Endocrine Society 2016 Rec 4.2：沒有 hydrocortisone 時用 prednisolone，dexamethasone 最不建議；ESE/ES 2024：有些中心用等效的 methylprednisolone 或 dexamethasone，沒有直接比較的資料
- **同時處理誘因**：「Any identifiable potential triggers (eg, infections, trauma) should be treated」（ESE/ES 2024）；SSC 2021 Rec 12：可能的敗血性休克，立刻給抗生素，最好 1 小時內；培養在不明顯延誤時先抽
- **恢復後**：1–3 天內逐漸減量（臺北市立聯合醫院藥訊）；恢復口服時先用加倍劑量（ESE/ES 2024 Table 8：術後「Resume oral glucocorticoids at an increased dose for 48 h」），再回原劑量；會診內分泌科、衛教 sick day rules、類固醇緊急卡（ESE/ES 2024 R 2.11、Endocrine Society 2016 Rec 4.4–4.6）
- **高張食鹽水不適當**：低血鈉的原因是 cortisol 不足，給 hydrocortisone 和生理食鹽水後會自己回升；用高張食鹽水會有矯正過快的風險（這一條是作者的判斷，**沒有找到直接的書面出處**，見 review.md 待確認）

## 16. 診斷

- 腎上腺危象（adrenal crisis）：長期 prednisolone 10 mg/天，住院後沒有續開（藥物整合遺漏），加上清腸、禁食、嘔吐腹瀉和泌尿道感染誘發。屬於糖皮質類固醇引起的（次發性）腎上腺功能不全
- 合併：泌尿道感染（膀胱炎）、低血鈉、低血糖

## 17. 參考文獻

1. Beuschlein F, et al. European Society of Endocrinology and Endocrine Society Joint Clinical Guideline: Diagnosis and therapy of glucocorticoid-induced adrenal insufficiency. Eur J Endocrinol 2024;190(5):G25–G51. doi:10.1093/ejendo/lvae029（同時刊於 J Clin Endocrinol Metab 2024）
2. Bornstein SR, et al. Diagnosis and Treatment of Primary Adrenal Insufficiency: An Endocrine Society Clinical Practice Guideline. J Clin Endocrinol Metab 2016;101(2):364–389. doi:10.1210/jc.2015-1710
3. Arlt W; Society for Endocrinology Clinical Committee. Society for Endocrinology endocrine emergency guidance: Emergency management of acute adrenal insufficiency (adrenal crisis) in adult patients. Endocr Connect 2016;5(5):G1–G3；Society for Endocrinology〈Management of Adrenal Crisis〉單張
4. Simpson H, et al. Guidance for the prevention and emergency management of adult patients with adrenal insufficiency. Clin Med (Lond) 2020;20(4):371–378. doi:10.7861/clinmed.2019-0324
5. Erskine D, Simpson H; SPS／Society for Endocrinology. Exogenous steroids treatment in adults: Adrenal insufficiency and adrenal crisis – who is at risk and how should they be managed safely
6. Evans L, et al. Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021. Intensive Care Med 2021;47:1181–1247（Crit Care Med 2021;49:e1063–e1143）
7. 臺北市立聯合醫院藥訊 107 年 10 月第 163 期〈全身性糖皮質類固醇於成人加護病房之使用〉（余芝瑤藥師）
8. 舒爾體爽注射劑 100 毫克（hydrocortisone sodium succinate，中化裕民，衛署藥製字第 057749 號）仿單
9. 陳信豪、詹欣隆、陳薇光、鄒孟婷（馬偕紀念醫院家庭醫學科）〈新診斷腎上腺機能不全病人之評估與處置〉，台灣家庭醫學醫學會網站
10. 《新內科住院醫師鐵則》第 1 章「發燒」鐵則 5（合記圖書出版社）
