# 第 4、5 步草稿說明：fever_obstructive_pyelo

搭配 `case_draft.json`。寫 case.json（第 7 步）的人看這份就知道數值怎麼來、哪些是補的、引擎還缺什麼。

## 1. 計算（new_case.md 第 4 步坑表第一條）

病人 76 歲女性、58 kg、152 cm。

| 項目 | 算式 | 結果 | 和劇本對得上嗎 |
|---|---|---|---|
| BMI | 58 / 1.52² | 25.1 | — |
| eGFR（CKD-EPI 2021，女性） | Cr 1.4 | **39** mL/min/1.73m² | ✅ 劇本寫約 39 |
| 基準 eGFR | Cr 0.9 | 66 | — |
| Cockcroft-Gault CrCl（實際體重 58 kg） | (140 − 76) × 58 / (72 × 1.4) × 0.85 | **31** mL/min | 劇本寫約 32，差不多 |
| 同上（理想體重 45.1 kg） | | 24 | ⚠️ 低於 30 |
| 同上（調整體重 50.3 kg） | IBW + 0.4 × (58 − IBW) | 27 | ⚠️ 低於 30 |
| 急性腎損傷 | 0.9 → 1.4（+0.5，48 小時內 ≥ 0.3） | KDIGO stage 1（1.56 倍） | ✅ |
| 陰離子間隙 | 133 − (100 + 17) | **16** | ✅ |
| 白蛋白校正陰離子間隙 | 16 + 2.5 × (4.0 − 2.9) | 18.8 | — |
| Delta ratio（用校正 AG） | (18.8 − 12) / (24 − 17) | 約 1.0 → 單純的陰離子間隙代謝性酸中毒 | — |
| Winter's formula | 1.5 × 17 + 8 ± 2 | 預期 PaCO₂ 31.5–35.5；ABG 30 → 合併輕度呼吸性鹼中毒 | 劇本寫「呼吸代償」，不衝突（敗血症呼吸快） |
| 校正鈣 | 8.2 + 0.8 × (4.0 − 2.9) | 9.1（正常） | 劇本沒有鈣，補 8.2 |
| 依血糖校正 Na | 133 + 1.6 × (312 − 100)/100 | 136（Katz）；用 2.4 是 138 | — |
| 血清滲透壓（計算） | 2 × 133 + 312/18 + 34/2.8 | 295 | 測得值補 298 |
| PaO₂/FiO₂ | 70 / 0.21 | 333 | ✅ |
| A-a gradient | 0.21 × 713 − 30/0.8 − 70 | 42（年齡預期約 23） | 偏高，見第 6 節 |
| Shock index（S0） | 112 / 104 | 1.08 | — |
| 30 mL/kg 晶體液 | 30 × 58 | 1,740 mL | ✅ 劇本寫約 1,750 |
| FENa（補的尿液電解質） | (18 × 1.4)/(133 × 85) × 100 | 0.2% | — |

**MAP**（給休克判斷和 norepinephrine 目標用）：

| 狀態 | BP | MAP |
|---|---|---|
| 平常 | 142/78 | 99 |
| S0 | 104/58 | 73 |
| S1 | 112/62 | 79 |
| 沒有輸液 | 94/52 | 66 |
| A2 | 92/50 | 64 |
| S2 | 90/48 | 62 |
| C1 | 96/54 | 68 |
| C2 | 84/46 | 59 |
| S3 | 80/44 | 56 |
| S3＋norepinephrine | 104/60 | 75 |
| 失敗（B／C） | 68/36、70/38 | 47、49 |
| S4 | 122/66 | 85 |

**SOFA**：劇本 5 節寫「比平常多 3 分（GCS、Cr、血小板）」。但 PaO₂/FiO₂ 333（< 400）也算 1 分，所以是 **4 分**（呼吸 1、凝血 1、腎 1、神經 1；MAP 73 ≥ 70 不算；bilirubin 1.0 不算）。這是作者備註，學生看不到，不影響遊戲。已改劇本，記在 review.md「改掉的內容」。

**劑量換算**（58 kg）：

| 藥 | 劑量 | mg/kg 或換算 |
|---|---|---|
| meropenem | 1 g | 17.2 mg/kg |
| ertapenem | 1 g | 17.2 mg/kg；CrCl 依體重算法是 24–31，**剛好跨過 30 的調整門檻**（見 review.md 待確認） |
| ceftriaxone | 2 g | 34.5 mg/kg |
| acetaminophen | 500 mg／1 g | 8.6／17.2 mg/kg（一天上限 4 g） |
| amikacin（不建議單用，只供參考） | 15 mg/kg | 870 mg |
| vancomycin（不適當，只供參考） | 15–20 mg/kg | 870–1,160 mg |
| norepinephrine | 0.05–0.1 µg/kg/min | 2.9–5.8 µg/min。4 mg/250 mL（16 µg/mL）→ 11–22 mL/h；8 mg/250 mL（32 µg/mL）→ 5.4–11 mL/h（院內泡法待確認，review.md 待確認第 24 條） |
| 晶體液 | 30 mL/kg | 1,740 mL |

## 2. 狀態變數

| 變數 | 用途 | 值 |
|---|---|---|
| `sepsis_state` | EKG 的 by_state、理學檢查依狀態（_exam_by_state） | s0、s0_nofluid、s1、s2a、s2、s3、s3_ne、c1、c2、fail_b、fail_c、s4 |
| `kidney_state` | 腎臟超音波、POCUS、CT、KUB 的 by_state | obstructed、drained |
| `lactate` | lab_lactate 的 value_from_state | 見 _states |
| `Cr` | lab_cr | 1.4；給 ketorolac 後 1.6（補） |
| `glucose`、`dtx` | lab_glucose、lab_dtx | 312、305；給 regular insulin 後各 −60（補，幾件事之後生效） |
| `vitals`、`consciousness` | 引擎從狀態讀 | 見 _states |

**誰會 set 這些狀態**（建議，第 7 步定案）：

| 事件 | set |
|---|---|
| 輸液（晶體液） | sepsis_state s1 和 S1 的 vitals、lactate 2.6（after_actions，劇本「幾件事之後」）。**已經休克（s3、c2）時不該直接跳回 s1**：引擎的 effects 沒有條件，要用 rules（`done: [fluid_*]` ＋ `flags_false: [shock]`）來 set，或接受簡化 |
| 一直沒輸液 | s0_nofluid（requires_with 或 rules，劇本 13 節） |
| p1 escalation 第 2 段 | s2a |
| p2 escalation 第 1、2、3 段 | s2、s3（shock）、fail_b |
| p3／p4 escalation 第 1、2、3 段 | c1、c2（shock）、fail_c |
| 休克時 norepinephrine | s3_ne（只改 BP 104/60） |
| 引流完成 | s4、kidney_state drained、lactate 1.6 |
| acetaminophen | 只改 BT −0.6（38.6 → 38.0），sepsis_state 不變 |

## 3. 補上的內容（不在劇本裡）

都已經補進 source/script.md（標「第 4 步補」），也列在 review.md「補上的內容」。

**vital signs、意識**（_states 的 `_補`）：
- 劇本只寫一部分數值的狀態，缺的沿用最接近的狀態：沒有輸液（BT、RR、SpO₂ 沿用 S0）、A2（RR 28、SpO₂ 93、BT 38.9 沿用 S2）、C1（HR 118 取自 review.md 6.1；RR、SpO₂ 沿用 S0）、C2（HR 132、RR 30、SpO₂ 92 沿用 S3）、S3＋norepinephrine（BP 以外沿用 S3）、C 路線失敗（BP 以外沿用 B 路線失敗）
- GCS 分數：S2 E3V4M6、S3 E3V3M6、失敗 E2V2M5、S4 E4V4M6（劇本只有文字）
- lactate：沒輸液 3.8、S2 4.0、C1 3.6、C2 4.8（劇本只有 S0、S1、S3、S4）

**病史**：
- `ros.neck_stiffness`「脖子不會硬、不會痛」（和理學檢查「沒有頸部僵硬」一致）
- `last_meal`「之後沒有再吃東西」
- `meds.anticoagulant`「沒有」（由住院醫囑清單推得）
- `status.io`「沒有在打點滴」（由住院醫囑清單推得）
- `hpi.prior_episodes`（由劇本 3 節「發燒、右腰痛住院」整理，不算新事實）

**理學檢查**：S2–S4 的一般外觀文字；S2 微血管回充 2 秒；PCN 管路部位（由劇本 13 節台詞整理）；`foley.check`「沒有導尿管」（劇本 3 節）；`wound`、`skin.rash` 拆自劇本「皮膚」一列

**檢驗**（劇本 11 節沒有，學生可能會開）：Mono 2%（分類加起來才 100%）、Ca 8.2、iCa 1.16、Mg 2.0、P 3.9、CK 85、CK-MB 1.8、NT-proBNP 260、ESR 68、D-bil 0.3、GGT 30、amylase 54、ammonia 30、fibrinogen 480、D-dimer 1.6、血型備血、測得滲透壓 298、uric acid 6.2、LDH 210、TSH／free T4、cortisol 32、digoxin、vancomycin、ethanol、毒物篩檢、HIV、尿液革蘭氏染色、尿液電解質、黴菌血液培養、痰培養（收不到）、糞便潛血（收不到）、troponin 參考值、ABG 參考值。原則：都放正常或和敗血症一致的值，不另外製造線索（D-dimer、fibrinogen、ESR、uric acid 是敗血症或急性腎損傷本來就會有的變化）。ketorolac 後 Cr 1.6、insulin 後血糖 −60 也是補的

**影像**：膀胱掃描 40 mL；心臟超音波（高動力、IVC 塌陷）；DVT 超音波、腦部 CT、胸部 CT、CTPA 都是陰性；POCUS 的 IVC；引流後的超音波、CT、KUB 報告

## 4. 改掉的內容（照圖改報告）

| 項目 | 劇本 | 改成 | 理由 |
|---|---|---|---|
| 超音波 | 看得到約 9 mm 結石伴聲影；右腎稍腫大 | 水腎＋近端輸尿管擴張，往下被腸氣擋住，看不到結石；不寫腎臟腫大 | 圖上看不到結石 |
| CT | 9 × 7 mm、約 L3；右腎周圍脂肪浸潤、右腎腫大；不打顯影劑或有打都一樣 | 約 7 mm、L3–L4；不寫脂肪浸潤和腫大；寫明「有打顯影劑，門脈期」；加附帶發現（腸繫膜鈣化淋巴結） | 照圖寫 |
| KUB | 約 9 mm、L3 | 約 7 mm、L3–L4 | 和 CT 一致 |
| EKG（S0） | HR 112 | HR 約 115 | 圖量起來 115；vital signs 仍是 112 |
| SOFA（作者備註） | 多 3 分 | 多 4 分 | PaO₂/FiO₂ 333 也算 1 分 |

都列在 review.md 待確認，使用者可以選「改回劇本、不接圖」。

## 5. 坑表檢查（new_case.md 第 4 步）

| 坑 | 這個草稿 |
|---|---|
| 數值彼此對不上 | 已算一次（第 1 節）；SOFA 改 4 分；CrCl 跨 30 的問題列待確認 |
| 異常值沒有解釋 | Plt 132（敗血症）、Hb 11.6（慢性病、高齡）、albumin 2.9（急性病、蜂窩組織炎住院）、Na 133（高血糖稀釋）、glucose 312（糖尿病＋敗血症）、lactate（灌流不足）、uric acid、D-dimer、fibrinogen、ESR（敗血症、急性腎損傷）。A-a gradient 偏高見第 6 節 |
| 學生合理會開的檢驗只回「在正常範圍內」 | 所有可能開的都寫了數值；只有腦脊髓液、胸水、腹水、HIV 病毒量等不合理的回 normal_labs |
| 開場講出症狀 | 開場只有發燒 38.6 和問 acetaminophen（劇本 7 節） |
| 稱呼 | 護理師稱「醫師」 |
| 一個主題一個事實 | 腰痛拆成 ros.flank_pain（有沒有）、hpi.flank_pain（細節）、hpi.location／quality／pattern／severity／radiation；皮膚拆成 skin、skin.rash、skin.cellulitis、wound；神經拆成 neuro、neuro.focal、neuro.motor |
| 父主題包含要評分的子主題 | `pmh`、`meds`、`pmh.hospitalization`、`pmh.urologic` 都不提過去的培養結果；`meds` 提到 cefazolin 但不提 ertapenem 和 ESBL |
| `history._covers` | meds.recent_antibiotics → pmh.prior_cultures（答案已經講了 ESBL） |
| 入院原因透露病史 | admission_reason 是護理師的說法，沒有提結石 |
| chief_complaint 透露診斷 | 第 7 步用「發燒 38.6 度」（progress.md） |

## 6. 給第 6、7 步的提醒

1. **理學檢查依狀態回答，引擎還不支援**（answerExam 只讀固定文字）。_exam_by_state 是提案格式。做法二選一：(a) 引擎加 `exam` 的 by_state（另開一步）；(b) 暫時只寫 S0，惡化時的花斑、嗜睡靠護理師台詞和 `consciousness`（from_state）表現。已列進 progress.md「要合併到共用檔案的事」
2. **labs 的文字值沒問題**：formatLab 對字串直接顯示、labFlag 回 null（engine/answers.js），培養「已送、結果要 1–3 天」可以直接寫在 value（review.md 第 3 節第 9 項已確認，不用加 pending_text）
3. **img_abd_sono** 在草稿裡只寫了 alias 說明，case.json 要複製 img_renal_sono 的 by_state（studies 沒有 alias 欄位）
4. **choices**：超音波、CT、EKG（s0）各有一題影像判讀。要不要真的出題由第 7 步決定；講解不要寫「選 A」
5. **A-a gradient 42 偏高**（劇本的 ABG 數值）：敗血症呼吸快、躺床的老人可以解釋，但細心的學生可能會想到肺栓塞。D-dimer 補成 1.6、CTPA 陰性、小腿沒有壓痛，萬一學生去查也有答案。要不要把 PaO₂ 調高（例如 78），列在待確認
6. **ketorolac 後 Cr 1.6、insulin 後血糖 −60** 是補的效果數值，寫 actions.effects 時用
7. **cases/_template/case.json** 的欄位順序照 hyperk_ckd4；這份草稿的 patient、setting、opening、history、exam、labs、studies 可以直接搬，拿掉 `_` 開頭的 key
