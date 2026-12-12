# 審核清單：病例 10，夜班發燒，問可不可以給 acetaminophen

病例 id：`fever_obstructive_pyelo`　編號：10　狀態：`draft`。第 0–8、10 步完成（case.json、測試、收尾）；**第 9 步試玩由使用者做**；待確認 63 條（使用者 2026-12-12 回覆「都照你建議」後，18 條移到決定紀錄，又新增第 80、81 條）
原始文件：source/script.md（作者自寫的劇本，2026-12-12）
依據：refs/obstructive_pyelonephritis/README.md

格式照 docs/new_case.md 第 10 步：待確認放最前面，確認後移到「決定紀錄」。

---

## 1. 待確認

共 63 條（使用者 2026-12-12 回覆「都照你建議」之後，18 條已移到第 2 節「決定紀錄」，編號保留；又新增第 80、81 條），分成「重要」（會改變骨架、評分、臨床正確性、或跨病例）26 條和「細節」（文字、院內規格、出處補強、字庫問法）37 條。**編號是原本的流水號，沒有重排**（引用處、docs/review_fever_batch.md 都用這個編號）；已確認的移到第 2 節；仍在這裡的標「〔已被取代〕」的保留原文。**沒有任何一條標成已確認**：括號裡寫「第 N 步改成…」「引擎已有…」的是作法已經實作，但仍等你確認。

這次確認點 A（劑量）、B（骨架）沒有停下來問（使用者 2026-12-12 決定），以下是作者自己先決定、需要你看過的地方。第 1–32 條是第 0–3 步，第 33–46 條是第 4、5 步（細節見 draft/notes.md、images/CREDITS.md），第 47–61 條是第 6、7 步（字庫、case.json），之後的是第 8 步（測試、子代理審核）新增。

### 1.1 重要（26 條）

1. **整份劇本（source/script.md）是我自己寫的，不是外部文件**。之後的步驟只照它寫，所以請先審：病人背景（76 歲女性、蜂窩組織炎住院第 5 天、4 個月前 ESBL 大腸桿菌腎盂腎炎、右腎結石還沒處理）、各狀態的 vital signs、檢驗數值、影像報告、惡化路線、護理師台詞
2. **入院原因選「左小腿蜂窩組織炎＋高血糖」，用 cefazolin 第 5 天、腿在好轉**。用意：(a) 院內發燒要想 7D、從頭到腳檢查，不能直接歸因於已知的感染；(b) 住院超過 48 小時、正在用抗生素，是抗藥菌的風險因子。缺點是比「單純血糖控制不良」複雜。要改成單純的血糖控制不良嗎？
3. **抗藥性設計得很明確**：4 個月前尿液、血液都長 ESBL 大腸桿菌，ceftriaxone、cefepime、levofloxacin、TMP-SMX 都抗藥。這讓「要不要涵蓋 ESBL」有明確答案（carbapenem），但也讓沒問抗生素史、培養史的人一定會選錯。要不要改成只有風險因子（住院中、用過抗生素）、沒有過去的培養？那樣 ceftriaxone 和 carbapenem 之間會變成灰色地帶
4. **哪些抗生素算「有涵蓋 ESBL」（s_abx_esbl）**：只算 meropenem、ertapenem、imipenem。不算的：pip-tazo（藥敏 S，但 IDSA 2026 不建議用在重症或合併菌血症）、flomoxef、cefmetazole（台灣有些醫院用在 ESBL 泌尿道感染；IDSA 2026 不建議 cephamycin；台灣透析病人研究 flomoxef 死亡率較高）、amikacin（藥敏 S，但敗血症不建議單用 aminoglycoside，而且病人有急性腎損傷）。你們醫院的做法是否不同？
5. **ertapenem 也算對**，但 IDSA 2026 說重症或低白蛋白（本例 albumin 2.9）時 meropenem 比 ertapenem 好。要不要把 ertapenem 降成「可以，但回饋提醒」？目前兩者同分
7. **抗生素的延誤額度**：p2 設 urgent、額度 3（預設是 2）。理由：SSC 2021 是「1 小時內」，比高血鉀 EKG 變化的「幾分鐘」寬；額度 3 讓學生可以先問一件相關的病史（扣 1），但「先排超音波再等報告」（排檢查扣 1＋等報告扣 2）會用完。要不要改成 immediate？
8. **s_abx 是 critical**：正式模式額度用完就結束、教學模式暫停。SSC 2021 是 Strong recommendation。同意嗎？
9. **s_imaging 是 major（不是 critical）、s_drainage 是 critical**。理由：EAU 2026 兩者都是 Strong，但沒做影像時病人還在用抗生素，惡化較慢；不引流是直接致命的感染源沒處理。major 不會讓正式模式立即結束，但 escalation 最後一段一樣會失敗
12. **o_ucx_before_abx（尿液培養在抗生素前）**：只設 note、0 分、一般順序（同一則訊息不算錯）。理由：SSC「不明顯延誤抗生素」的前提下才先培養；意識混亂的老人取尿可能要單導，不該為了尿液培養延後抗生素。要提高嗎？
13. **lactate 是必要（major 5 分）**，Clerk 降成 minor。SSC 2021 只是 Weak recommendation，但你列為學習重點
14. **輸液量**：接受 500–2,000 mL 晶體液（LR、NS、Plasma-Lyte、未指定的輸液都算）。標準寫 30 mL/kg（約 1,750 mL，SSC 2021）；台灣常見「NS 500 mL 快速滴注、再評估」**沒有書面出處**。Clerk 預設 1,000 mL。病人 76 歲，沒有心衰竭病史
15. **p1 的 escalation 第 2 段讓病例自己進入 p2**：護理師主動報了 vital signs（血壓 92/50、心跳 122），我設成「vital signs 已經知道」而進入 p2。這跟「第一優先沒做完不換階段」的原則不同（hyperk_ckd4 是留在原階段），但這時候 p1 的目的（知道 vital signs）已經由護理師完成，留在 p1 反而讓總醫師問「你第一步要做什麼」顯得奇怪。同意嗎？
19. **新增的步驟、分數**：見第 6 節步驟表。特別是 s_ask_esbl（問抗生素史、培養史）比照 hyperk_ckd4 的問病史步驟設 minor、0 分；s_notify_senior（PGY、R 必要 minor 5 分）
21. **影像接受床邊超音波（POCUS）**：值班醫師自己在床邊看到水腎也算做了影像。你們醫院夜間的腎臟超音波是誰做？要不要只接受放射科的超音波或 CT？
22. **KUB 不算影像排除阻塞**（看得到結石但看不到水腎）。會診泌尿科時如果只有 KUB，泌尿科要求超音波或 CT
23. **泌尿科引流的方式**：劇本寫「介入放射科做 PCN，不行就進開刀房放 DJ」。你們醫院夜間緊急 PCN 是泌尿科自己做還是放射科？會診放射科（consult_ir）也算引流嗎？目前算
30. **Clerk 寫「廣效抗生素」對應哪個藥**：我設 meropenem（本例的正確答案）。這樣 Clerk 說「廣效抗生素」就剛好對，可能太寬。要改成 pip-tazo（台灣常見的廣效選擇，但本例不算涵蓋 ESBL）嗎？
33. **超音波報告照圖改了**：找到的圖（us_1.webp）看得到右腎中度水腎和近端輸尿管擴張，**看不到結石**。報告改成「再往下被腸氣擋住，看不到阻塞的原因」，拿掉劇本的「9 mm 結石伴聲影」「右腎稍腫大」；結石由 CT 看到。這樣超音波仍然足以進入引流階段。要改回劇本（看得到結石）就不能接這張圖，只能用文字報告
34. **CT 的圖**（ct_1.webp）：原始病人 87 歲男性（這個切面看不出性別）；**有打顯影劑**（門脈期冠狀切面）。病人有急性腎損傷（eGFR 39），臨床上找結石通常照不打顯影劑的 CT；學生寫「non-contrast CT」時報告會對不上，引擎也分不出有沒有打。要接受，還是改找不打顯影劑的圖（Commons 沒有，只能用 Radiopaedia，CC BY-NC-SA）？
35. **結石大小全案改成約 7 mm、位置 L3–L4**（劇本 9 × 7 mm、L3）：CT 圖上估計約 6–7 mm（圖沒有比例尺，是用身體寬度估的）。KUB 一起改；4 個月前「腎盂 8 mm」不改（量測誤差內）。CT 圖上也看不出腎周脂肪浸潤和腎臟腫大，報告不寫。7 mm 和 9 mm 都很難自己排出，不影響處置
42. **腎功能估算跨過 ertapenem 的調整門檻**：Cockcroft-Gault 用實際體重 31、調整體重 27、理想體重 24 mL/min（病人 BMI 25，實際體重比理想體重多 29%）。ertapenem 在 CrCl ≤ 30 要減量（US label，待核對）。急性腎損傷時腎功能不穩定，估算本來就不準，第一劑給足量是共識。和待確認第 5、29 條一起決定：要不要在 standard_note 寫明這個差異？
51. **會診介入放射科（consult_ir）**：等同會診泌尿科，護理師先問「PCN 要先由泌尿科評估、安排介入放射科，我先幫你聯絡泌尿科嗎？」（台詞是補的）。PCN、DJ 的說法直接等於會診泌尿科（比照「緊急透析」不反問）。和第 23 條一起決定
54. **沒有出處的藥不設劑量判斷**：flomoxef、cefmetazole、amikacin、aztreonam、vancomycin、regular insulin（sliding scale）沒有 dose 規格：不追問劑量、不判斷高低，Clerk 回覆「標準劑量」。levofloxacin 的劑量出處只在第 5 節劑量表（EAU 2026；refs README 的摘錄沒有列），待核對
55. **病情變化的寫法**（第 7 步的設計，數值照草稿）：
    - 輸液：再做 3 件事後到 S1；已經休克、已經引流、或感染源沒處理而惡化過（p3、p4 的 escalation 設 `source_worse`）時不套用
    - 沒輸液：給了抗生素、再做 4 件事還沒輸液，血壓降到 94/52（S0 沒輸液）；已經惡化過（`escalated`）就不套用，免得把較差的數值蓋回去。劇本沒有這時護理師的台詞，由引擎的「vital signs 變了主動回報」表現
    - acetaminophen、ketorolac：再做 2 件事後體溫降 0.6 度（劇本 0.5–0.8 度取中間）
    - norepinephrine：只在休克時套用（BP 104/60）；沒休克時給沒有效果
    - 引流：泌尿科安排後再做 4 件事完成，改善到 S4
58. **跨病例不一致，先照本例的骨架寫**（docs/review_fever_batch.md 第 2.2 節）：
    - I2／D4：ceftriaxone 也算「及時給了抗生素」（第 6 條）
    - I3／D8：Clerk「廣效抗生素」→ meropenem（第 30 條）
    - I4／D10：s_abx critical 20 分（第 8 條）
    - I5：x_nsaid 不適當 minor 0；I6：minor 錯誤都是 0 分
    - I7：通知總醫師必要 minor 5（Clerk 建議）；I8：停 amlodipine 建議 2
    - I9：lactate 必要 major 5（Clerk minor）（第 13 條）
    - I10、I11：血液培養 major 10；UA minor 5、尿液培養 major 5（Clerk minor）
    - I12：first_bonus 只有 p2 +5；I13：輸液必要 major 10
    - I15：**改了**，見第 53 條；I16：vancomycin 不設劑量（第 54 條）
    - I17：抗生素劑量範圍照第 5 節（meropenem 0.5–2 g、cefepime 1–2 g、pip-tazo 2.25–4.5 g）
    - I18：acetaminophen 的台灣出處已寫進 formulary（中國醫大新竹附醫衛教），11、12 可以共用
    - D7：輸液 500–2,000 mL、Clerk 1,000 mL（第 14 條）；D9：p2、p3 額度 3（第 7 條）
    - D11：p1 第 2 段讓病例自己進 p2（第 15 條）；D12：s_ask_esbl 0 分（第 19 條）
    - D16：培養用 `turnaround: "never"`，送出時的話寫在 actions.reply，之後長出的菌（劇本 15 節）只在回饋的 pending_results 顯示
59. **formulary 補的劑量**（每個附 source）：meropenem、ertapenem、imipenem、pip-tazo、ceftriaxone、cefepime、amikacin 用 EAU 2026 或仿單（國際）；acetaminophen 用中國醫大新竹附醫衛教（台灣）。flomoxef、cefmetazole、TMP-SMX、levofloxacin、norepinephrine 找不到可用的出處，留「待填」。11 號的劑量依據不同（總覽 I17），之後可以在同一個藥另加適應症

### 1.2 細節（37 條）

17. **在 p1（還沒評估）就給 acetaminophen** 記 minor（x_apap_before_assess，0 分）；結束時只給了退燒藥、沒有給抗生素，另記 note（因為 s_abx 已經是 critical）。acetaminophen 本身在評估之後是中性。同意這個輕重嗎？
18. **誘答**：抗生素給了、還沒做影像時，護理師問「可以先打止痛針觀察就好嗎？」（offer ketorolac）。答「好」記 minor（敗血症合併急性腎損傷不建議 NSAID），也沒有做影像。這句是我加的，劇本第 16 節
24. **院內規格未知，需要你提供**：meropenem 一瓶 500 mg 或 1 g？ertapenem 1 g？norepinephrine 一支 4 mg/4 mL、常用泡法？LR／NS 的包裝 500 或 1,000 mL？acetaminophen 口服 500 mg、針劑 1 g/100 mL 院內有沒有？
25. **carbapenem 的院內規範**：台灣很多醫院 carbapenem 要感染科審核或事後申請。值班時可以先給第一劑嗎？要不要讓護理師說一句「carbapenem 要填管制單」？
26. **劑量的台灣書面依據幾乎都沒有**（第 5 節劑量表標「沒有書面出處」的）。台灣的抗生素仿單沒有讀到；你們醫院的抗生素手冊能不能提供？
27. **長庚 2022 年報的數字是我從表格讀出來的**（院內大腸桿菌 ceftriaxone 40%、ertapenem 96%），請核對原檔第 6 頁
28. **SSC 2016「抗生素前先培養」和 Hour-1 bundle 的條文是依記憶引用**，全文擋自動讀取，沒有逐字核對。要請你手動下載嗎？
29. **腎功能調整**：病人 CrCl 約 32 mL/min。meropenem 依仿單之後改 1 g q12h、ertapenem 不用調整（> 30）。第一劑都給足量。引擎目前不判斷給藥頻率，所以這點只寫在 standard_note 和回饋，不計分。R 層級要不要另外要求？
32. **病人資料的細節**都是補的（劇本本身就是補的）：體重 58 kg、Baktar 過敏、兒子回家了、急救意願沒討論過
36. **EKG 的圖只接在心跳差 3 次/分以內的狀態**（這個標準是我定的）：S0（112）和 C1（118）用 ekg_1.webp（量起來約 115，報告寫「約 115」）；S2（124）、A2（122）用 ekg_2.webp（125，原始病人 29 歲女性，胸前導程電壓偏高）；S3、C2、S3＋norepinephrine（132）用 ekg_3.webp（132，33 歲）。S1（104）、沒輸液（120）、失敗（140）、S4（94）**只有文字報告**，Commons 找不到心跳吻合的 sinus tachycardia。差 3 次/分可以嗎？還是 S0 也改成只有文字？
37. **KUB 沒有圖**：Commons 找不到右側近端輸尿管結石的 KUB，只有文字報告。KUB 在本例是中性的醫囑，要不要用 Radiopaedia（NC 授權）補一張？
38. **CXR**（cxr_1.webp，CC0）看起來是年輕、體型偏瘦的成人，沒有乳房陰影，不像 76 歲女性；夜間病房通常照床邊 AP，這張是站立 PA。報告只寫正常，和劇本一致。可以接受嗎？（hyperk_ckd4 的 CXR 也是年輕女性）
39. **超音波圖有修改**：兩張 CC BY-SA 4.0 的圖並排合成一張，並去掉原作者加的英文教學標註（「Dilated calyx」「Hydroureter」等，會直接透露答案）。看得出少許修補痕跡（右半彩色都卜勒框線有兩處斷開）。修改過的 CC BY-SA 圖要用相同授權釋出，CREDITS.md 已註明。可以接受嗎？
40. **補的狀態數值**：劇本有提到、但沒有完整 vital signs 的狀態（沒輸液、A2、C1、C2、C 路線失敗、S3＋norepinephrine），缺的欄位沿用最接近的狀態；GCS 分數（S2 E3V4M6、S3 E3V3M6、失敗 E2V2M5、S4 E4V4M6）；lactate（沒輸液 3.8、S2 4.0、C1 3.6、C2 4.8）。見劇本第 8 節「第 4 步補」
41. **補的檢驗**（劇本 11 節「第 4 步補」，約 30 項）：都是正常值，或敗血症、急性腎損傷本來就有的變化（D-dimer 1.6、fibrinogen 480、ESR 68、uric acid 6.2）。另外補了兩個處置效果：ketorolac 後 Cr 1.6、insulin 後血糖下降約 60
43. **ABG 的 A-a gradient 偏高**（劇本的數值 PaO₂ 70、PaCO₂ 30 → 約 42，年齡預期約 23）：敗血症呼吸快、躺床的老人可以解釋，但細心的學生可能會想到肺栓塞。已補 D-dimer 1.6、CTPA 陰性、小腿沒有壓痛。要不要把 PaO₂ 改成 78（A-a 約 34）讓它少一點干擾？
44. **SOFA 改成比平常多 4 分**（劇本原本 3 分）：PaO₂/FiO₂ 333（< 400）也算 1 分。作者備註，學生看不到
50. **s_abx 加了 aztreonam**：骨架的規則是「任何有革蘭氏陰性菌活性的靜脈抗生素都算及時」，清單漏了 aztreonam。cefazolin 不算（正在用、菌株抗藥）；Baktar 不算（過敏，另記禁忌）
53. **norepinephrine 不要求 R 寫速度**（骨架寫 R 要寫）：比對器認不得「0.05 mcg/kg/min」是速度（會當成劑量 0.05 mcg/kg），只認得 mL/hr，R 寫了正確的速度還會一直被追問。先不要求；rate 只放標準和出處。引擎問題已回報（總覽 I15、M18）
56. **字庫新增的問法要審**（history_topics.json、exam_topics.json 約 45 個主題，標 `question_status`：「fever_obstructive_pyelo 2026-12-12 補／新增，待審核」），包括原本有 ID、還沒有問法的主題（ros.urinary、ros.abdominal_pain、hpi.radiation、extremities.perfusion……；比對器測試集因此多了 6 題可以測，全部通過）。刻意不放的寫法：
    - 單獨的「CVA」：也是腦中風的縮寫。單獨打「CVA」護理師會說聽不懂；「CVA 病史」「以前有沒有 CVA」是 pmh.neuro（這次順便補了中風的問法），「CVA knocking pain」「CVA 叩痛」「check CVA」是 back.cva
    - 單獨的「關節」「joint」：會吃掉途徑「關節內」（比對器測試 hk232）
    - 「哪裡痛」「怎麼樣的痛」這類籠統問法：會蓋掉「胸口哪裡痛」＝胸痛的細節（測試 tr015）。hpi.location 等只放「痛的位置」這類寫法
    - 單獨的「家屬」：「打給家屬」會變成問病史
    - 單獨的「Gram stain」：痰、腦脊髓液、關節液都有
    - 「PCN」在美國也是 penicillin 的縮寫；字庫目前沒有 penicillin，先給 proc_pcn
57. **藥物種類**：cls_carbapenem 加 ertapenem、imipenem（寫法加「碳青黴烯」）；cls_broad_spectrum 加 imipenem、**不加** ertapenem（沒有涵蓋綠膿桿菌）；新增 cls_cephamycin（flomoxef、cefmetazole）、cls_aminoglycoside（amikacin）；新抗生素都加進 cls_antibiotic
60. **止痛針誘答只在 p3 延誤過一次後才出現**（`phase_delay_gte: 1`）：照標準做不會看到；如果 p3 一開始就問，標準解法也得回答它。可以嗎？（和第 18 條一起看）
61. **補的護理師台詞**（劇本沒有的）：各醫囑的回覆（例如「好，我聯絡泌尿科值班醫師」「導尿管放好了，只引流出一點點深色的尿」）、Baktar 的安全反問、ESWL／URS 的回覆（「病人還在敗血症，結石要等感染控制、引流之後再處理，今晚不做」）、成功時「引流之後 15 床血壓 …，人也比較清醒了」。全部列在 case.json 的 `authoring_notes.added_not_in_source`
62. **furosemide 的效果補上了**（子代理審核 #4、劇本 13 節「血壓再低一點」）：2 件事後 SBP −6、DBP −4，已引流不套用；幅度是我補的。原本 case.json 沒有效果、講解卻寫「會讓血壓更低」。（已改 case.json，等你確認幅度）
63. **s_icu 改看 `shock_ever`**（審核 #1）：原本 s_icu 要 `shock` 為 true，但引流的效果會把 shock 清掉，結束時判斷永遠拿不到分。新增旗標 `shock_ever`（任何 escalation 設 shock 時一起設）。（已改 case.json）
64. **C1、D1 的 when 加了 `flags_false: [shock]`；p6 的 next 加「已引流 → p5」**（審核 #5、#7）：休克、給了 norepinephrine 回 p3／p4 後，第一次額度用完原本會套 C1／D1，GCS、lactate、末梢灌流變回比較好的數值，但 shock 還是 true；現在不套用。p6 沒給 norepinephrine 就引流完成時不會卡在 p6。副作用：從 p2 休克回 p3 的路線，p3 前兩次額度用完都沒有病情變化（C1、C2 都不套用），第三次直接失敗。要不要另寫「已經在用升壓劑」的版本？（已改 case.json，等你確認）
71. **CT 報告寫「有打顯影劑」，但 img_abd_ct 的別名有不打顯影劑的 CT**（審核 #8）：學生寫 `stone protocol CT`、`non-contrast CT`、`CT KUB` 拿到的報告卻是門脈期。補充第 34 條：要不要拿掉報告裡的顯影劑說明，或把別名拆開？
72. **ertapenem 的 standard_note 補了 EU SmPC「CrCl ≤ 30 資料不足、不建議使用」**（審核 #10）；本例 Cockcroft-Gault 24–31、albumin 2.9，兩個理由都指向 meropenem 較好，目前兩者同分（第 5、42 條）。（standard_note 已改，等你確認）
73. **p2 決策點提問的「可接受」可以加問抗生素史、培養史**（審核 #20）：選藥前問過去培養是合理的第一步（p2 的 focused 也有），現在回答這個判成錯。加的話講解寫「要問，但問完馬上給抗生素」
74. **ESWL、URS 的回覆透露「要引流」，邏輯也怪**（審核 #23）：護理師說「已經聯絡泌尿科……引流之後再處理」，卻不算會診、不安排引流。改成「醫師，病人還在發燒、血壓偏低，今晚做碎石要先跟泌尿科討論，確定要嗎？」比較不透露
75. **放了導尿管，理學檢查還是答「沒有導尿管」**（審核 #15）：exam._by_state 只看 sepsis_state，做不到。接受這個小矛盾，或讓放導尿管的效果改一個狀態變數
76. **ABG、VBG 固定值，不隨狀態改變，數字也有小落差**（審核 #16）：休克、引流後抽 ABG 還是 pH 7.35、HCO₃⁻ 17、PaO₂ 70；PaCO₂ 30／HCO₃⁻ 17 算出 pH 約 7.38（報 7.35）；VBG 的 pCO₂ 31 只比 ABG 高 1（通常高 3–8）。和第 43 條一起決定
77. **和骨架不同、但還沒列進 6.8 的地方**（審核 #11、#17、#25、#26；已記在 authoring_notes 的標「已記」）：x_eswl 的觸發多了 proc_urs（已記）；neutral 多了 img_bladder_scan、img_echo、lab_fungal_blood_culture 等，且 med_acetaminophen 沒列（6.3 寫「p1 以外中性」）；diagnosis.accepted 多了「泌尿道敗血症」「感染性水腎」「pyonephrosis」；p2、p3、p4 的 focused 加了輸液和 norepinephrine；p4 提問把「結石」改成「擴張」；CT 報告的「中度到重度水腎」「結石以下的輸尿管不擴張」（已記）；lab_vanco_trough 的回答是補的（已記）。都合理，已補進 6.8
78. **劇本和 case.json 的小落差**（審核 #21、#22、#24、#27–#29）：問 PT/INR 的時機（劇本 16 節在會診前，case.json 在 drainage_arranged 之後）；劇本 3 節「沒有住過護理之家」和 4 節 16:00 vital signs 沒有對應的病史主題；劇本 16 節「要我打給他嗎？」沒做成 consult_family 的提議；meropenem 用理想體重算 CrCl 約 24，落在 10–25 那一級，standard_note 只寫 26–50；劇本作者備註 SIRS 3 項（WBC 回來後是 4 項）；骨架 6.4 的 `route.matters` 是否要 PGY 被追問途徑（不確定）；amikacin 的 EAU 劑量（formulary 寫 25–30 mg/kg，不確定，本例不判斷）
79. **引擎、字庫問題 B1–B7**（測試時發現，沒有改，重現的輸入在 docs/review_fever_batch.md 5.1 節）：停藥的否定帶到後面的項目、「為什麼住院」「住院原因」被當成問理由、「X 再 Y」不算條件句、「Gram stain」被模糊比對成 statin、「碳青黴烯類抗生素」多算一個籠統種類、「不用了」認不得、測試預設清單寫死
80. **其他沒有書面出處的劑量範圍端點**（審核 #14，第 69 條只處理了 levofloxacin）：meropenem 上限 2 g、imipenem 上限 1 g（老人、急性腎損傷有癲癇風險）、pip-tazo 下限 2.25 g、ceftriaxone 下限 1 g、acetaminophen 上限 1,000 mg 和 IV、PR 途徑。要補出處、拿掉規格，還是在 standard_note 標「沒有書面出處」？
81. **Sepsis-3 的敗血性休克定義是依記憶引用**（第 66 條的決定）：refs/obstructive_pyelonephritis/README.md 補了一段、p6 講解括號裡也引用，沒有讀到全文，請核對（Singer 2016, JAMA 315:801）

---

## 2. 決定紀錄

| 項目 | 決定 | 依據 |
|---|---|---|
| 病例概念 | 使用者 2026-12-12 指定：高齡糖尿病、因其他原因住內科、腎結石病史；護理師問 acetaminophen；實際是結石阻塞腎盂腎炎併敗血症 | 使用者 |
| 沒有外部原始文件 | 作者先寫劇本 source/script.md 當原始文件，等使用者審核 | 使用者 2026-12-12 |
| 教材 | 《新內科住院醫師鐵則》第 1 章「發燒」，不抄練習病例；PDF 不放進專案 | 使用者 |
| 敗血症辨認 | 不單用 qSOFA；同時看 SIRS、NEWS2。劇本寫三個分數 | SSC 2021（Strong：不單獨用 qSOFA 篩檢） |
| 抗生素時限 | 很可能敗血症 → 盡快、1 小時內；不能等影像 | SSC 2021（Strong）；EAU Urolithiasis 2026「Start antibiotics immediately」（Strong） |
| JCS → GCS | 意識寫 GCS E4V4M6 | 使用者 |
| 引流 | PCN 或 DJ 都算；延後結石的根本治療 | EAU Urolithiasis 2026 3.4.2（Strong；LE 1b 兩者一樣有效） |
| 影像 | 超音波第一線，CT 也算；KUB 不算 | EAU Urolithiasis 2026 3.3.1；EAU Urological Infections 2026 3.6 |
| 選 carbapenem | 有 ESBL 病史＋敗血症＋阻塞 → carbapenem | EAU Urological Infections 2026 3.7.3.a.2、3.6.3.b；IDSA 2026 AMR Guidance；林口長庚 2022 院內大腸桿菌 ceftriaxone 敏感率 40% |
| 評分分成「及時」和「選對」 | s_abx（任何 GN 抗生素，critical）＋ s_abx_esbl（carbapenem，major） | 待確認第 6 條 |
| 不計時 | 劇本、表格都沒有分鐘數；時機用階段＋延誤額度 | CLAUDE.md |

| **使用者 2026-12-12 回覆「都照你建議做」**（以下的編號是原待確認編號） | | |
| 第 11 條 順序規則 `same_message` | 病例 10 用 `ok`（取代 `in_order`）；decisions.md 兩條順序規則已確認（#48、#11） | 使用者；decisions.md 2026-12-12 |
| 第 16、45、46 條 引擎機制 | `opening.offer`、`exam._by_state`、字庫新增都照現況；decisions.md 2026-12-12 的 14 條機制同意 | 使用者 |
| 第 6 條 「及時」和「選對」分開評分 | 同意，當成感染病例的通則（11 還沒分開，之後要改） | 使用者；docs/decisions.md |
| 第 10 條 血液培養是必要步驟、不是第一優先 | 照做 | 使用者 |
| 第 20、49 條 休克用階段 p6_shock | 照做（conditional 不做） | 使用者 |
| 第 31、47 條 字庫共用 ID | `exam:back.cva`、`meds.recent_antibiotics`、`pmh.prior_cultures`、`pmh.urologic`、`ros.flank_pain`；11、12、13 之後改成同一個 | 使用者 |
| 第 52 條 影像前會診泌尿科 | 泌尿科說先做影像，影像後要再會診一次 | 使用者 |
| 第 65 條 引流後一律改善到 S4 | 維持現狀（選項 b），不改善只在回饋說明；記在 changed_from_source | 使用者 |
| 第 66 條 MAP 低於 65 的說法 | 講解改成血壓低加灌流不足、輸液之外仍需升壓劑；補 Sepsis-3（依記憶，第 81 條待核對） | 使用者 |
| 第 67 條 回 p3、p4 後直接失敗段 | C3、D3 台詞加「norepinephrine 已經調高了」（這兩段一定是已經在用升壓劑） | 使用者 |
| 第 68 條 p3、p4 的 focused | p3 加 exam:gcs、exam:general、exam:extremities.perfusion；p4 加 exam:back.cva、history:pmh.urologic | 使用者 |
| 試玩回報：幾秒鐘的確認不算延誤 | p2、p3、p4 的 focused 加主訴、過去病史、身上管路、I/O；p2、p3 再加發燒經過、意識變化、平常意識；p3、p4 加停藥（nurse_hold_med）、IV 部位、導尿管；p4 加尿量、意識、外觀、灌流、膀胱；p6 加 IV 管路。p2 題目拿掉「意識混亂」「比平常低」（學生可能還沒問到） | 使用者 2026-12-12（「看管路是幾秒鐘的事」）；確切清單是作者列的 |
| 第 69 條 levofloxacin 劑量 | 先拿掉劑量規格（比照 flomoxef），等出處再補；其他端點見第 80 條 | 使用者 |
| 第 70 條 泌尿科台詞 | 淡化成「右腎阻塞合併感染」，拿掉「輸液繼續」 | 使用者 |
| **試玩回報：只處理主訴** | 拿掉 s_notify_senior、s_hold_amlodipine、s_glucose、s_io、s_coag、s_npo、s_family、s_icu 和護理師問凝血功能，這些醫囑改中性；p5 提問改成「怎麼知道有沒有好轉」（vital signs、lactate）；引流改成再做 1 件事後完成；滿分 PGY、R 130 → 125，Clerk 115 不變。**取代第 19、55、58 條和 6.1、6.2、6.3、6.6 節的相關內容** | 使用者 2026-12-12 |
| **試玩回報：當晚不會知道 ESBL** | 診斷的標準答案和關鍵詞加分拿掉 ESBL | 使用者 2026-12-12 |
| **試玩回報：ESBL 改成加分** | s_abx_esbl（10）、s_ask_esbl（0）在 PGY、R 也改成建議，沒涵蓋不扣分；ESBL 病史保留；滿分 PGY、R 125 → 115，三個層級相同。取代第 6、19 條的相關內容 | 使用者 2026-12-12 |
| **試玩回報：輸液量** | 標準改成先給 500 mL 再評估血壓、尿量、呼吸，休克或 lactate ≥ 4 才積極給到 30 mL/kg；Clerk 預設 1,000 → 500 mL；接受範圍 500–2,000 mL 不變。取代第 14 條。s_fluid 維持必要、major 10（她有灌流不足，輸液有適應症）。Hour-1 bundle 的門檻依搜尋摘要，待核對全文 | 使用者 2026-12-12 |
| 廣效抗生素 Clerk 對應（跨病例 D8） | 對應該病例的正確答案（病例 10 維持 meropenem）；12 對到不適當的藥要改 | 使用者；docs/decisions.md |
---

## 3. 引擎機制對照（第 7 步更新，2026-12-12）

引擎已經補了發燒病例需要的機制（engine/README.md「發燒病例需要的機制」），第 0 步列的暫代做法都換成正式機制。case.json 的寫法：

| # | 這個病例需要的 | 引擎現況 | case.json 的寫法 |
|---|---|---|---|
| 1 | 先抽血液培養再給抗生素 | 有：順序規則逐條設定 `same_message` | o_bc_before_abx `same_message: ok`（待確認第 48 條） |
| 2 | 開場護理師提議 acetaminophen | 有：`opening.offer` | `opening.offer: med_acetaminophen`；回「好」就開，在 p1 給記 x_apap_before_assess |
| 3 | 休克後才要 norepinephrine | conditional 步驟還是沒有 | 階段 p6_shock，第一優先 immediate、0 分（第 49 條） |
| 4 | 會診泌尿科後幾件事才引流完成 | 有：rules 的 effects 可以寫 `after_actions` | rules.uro_plan：再 4 件事後到 S4、設 drained |
| 5 | 肋脊角叩痛當步驟、條件 | 有：`satisfied_by.asked` 和條件可以寫 `exam:` | s_exam_cva（建議 2 分）；p3 決策點提問的「可接受」 |
| 6 | 問抗生素史或培養史任一 | `history._covers` | meds.recent_antibiotics 涵蓋 pmh.prior_cultures |
| 7 | 影像報告回來才換階段 | 有：studies 的 `on_result` | 腎臟超音波、腹部超音波、POCUS、CT 的 obstructed 結果設 hydro_known（不用再對齊 after_actions） |
| 8 | 依狀態的檢驗值 | 有：`value_from_state` | lactate、Cr、glucose、dtx |
| 9 | 培養「已送出、病例內不回來」 | 有：`labs.<id>.turnaround: "never"` | 血液、尿液、黴菌培養；送出時的話寫在 actions.reply |
| 10 | 會診泌尿科影像前後不同 | 有：效果的 `when` | consult_uro 的效果：已知水腎設 drainage_arranged，否則設 uro_wants_imaging → rules 轉述「先做影像」（第 52 條） |
| 11 | 止痛針誘答 | 有：rules 的 offer | rules.bait_analgesic（第 60 條） |
| 12 | 停藥對象 | 有 | nurse_hold_med targets：cefazolin、amlodipine（含別名） |
| 13 | 多個第一優先 | 只看 next | 每個 next 寫成第一優先做到的旗標 |
| 14 | 給藥頻率（腎功能調整 q12h） | 有：`done_freq`（本例沒用） | 不計分，寫在 standard_note（第 29 條） |
| 15 | 理學檢查依狀態回答 | 有：`exam._by_state` | state_key sepsis_state：gcs、general、extremities.perfusion、back.cva、lines.site |
| 16 | 休克時輸液效果不同 | 有：效果的 `when` | 輸液的 S1 效果 `when: flags_false [shock, drained, source_worse]`（第 55 條） |
| 17 | 理學檢查父主題合併回答算檢查過 | 有 | 本例沒有用 `exam._covers` |

**引擎和工具的問題（回報給主代理，沒有改）**：
- 第 8 步測試時又發現 B1–B7（見第 79 條、docs/review_fever_batch.md 5.1 節）
- 比對器認不得 µg/kg/min 是給藥速度（第 53 條）
- 清單裡「停」的否定會帶到後面沒有動詞的項目：「call 總醫師、停 amlodipine、RI SC、記 I/O」→ RI、I/O 都變成「先不用」。示範參考把停藥放在最後。符合「寧可誤判成否定」的原則，但試玩時可能卡住
- validate_case.py 把以醫囑前綴（`fluid_`、`lab_`……）開頭的旗標名稱當成醫囑 ID（`flags_false: ["fluid_given"]` 報錯），本例改名 `fluids_given`
- tools/xlsx_to_json.py 在 Windows 寫出的 `generated_from` 是反斜線路徑
- studies 沒有 alias：img_abd_sono 複製 img_renal_sono 的結果（多一句肝膽胰）

---

## 4. 原文件（劇本）的事實

劇本就是原文件，下面是摘要，方便之後核對「有沒有超出劇本」。完整內容見 source/script.md。

| 類別 | 事實 | 劇本章節 |
|---|---|---|
| 病人 | 76 歲女性、58 kg、152 cm、7A 15 床；Baktar 過敏（皮疹） | 2 |
| 入院 | 左小腿蜂窩組織炎＋高血糖，住院第 5 天，cefazolin 1 g IV q8h，腿在好轉 | 4 |
| 病史 | DM 18 年（glargine、metformin）、HTN（amlodipine）、右腎結石 8 mm 未處理、4 個月前右側腎盂腎炎（ESBL 大腸桿菌，ertapenem 7 天） | 3 |
| 開場 | 「醫師，15 床林奶奶發燒 38.6 度，可以開 acetaminophen 給她嗎？」 | 7 |
| 平常 vital signs | BT 36.9、HR 84、BP 142/78、RR 18、SpO₂ 97% | 8 |
| 接電話時 | BT 38.6、HR 112、BP 104/58、RR 24、SpO₂ 94%、GCS E4V4M6（不知道日期、以為在家） | 8 |
| 治療後（未引流） | BT 38.3、HR 104、BP 112/62、RR 22 | 8 |
| 惡化 | 90/48 → 80/44（休克，花斑）→ 68/36（失敗） | 8、14 |
| 引流後 | BT 37.8、HR 94、BP 122/66、RR 18 | 8 |
| 理學檢查 | 右側肋脊角叩痛；腿紅腫在標記線內；沒有頸部僵硬；IV 部位乾淨；肺音清楚 | 9 |
| 檢驗 | WBC 18,600（band 9%）、Plt 132k、Cr 1.4（基準 0.9）、lactate 3.4、CRP 21.4、PCT 14.8、glucose 312、albumin 2.9、UA nitrite＋、LE 3＋、WBC > 100 | 11 |
| 影像 | 右側中度水腎、近端輸尿管 9 mm 結石；CT 沒有氣體、沒有膿瘍；KUB 看到結石看不出水腎；CXR 正常；EKG 竇性心搏過速 | 12 |
| 4 個月前藥敏 | ESBL：CRO、FEP、LVX、SXT、CZ R；TZP、FLO、ETP、MEM、AN、GM S | 6 |
| 處置後 | 輸液後血壓上升；有效抗生素後不再惡化但不退燒；引流後改善 | 13 |
| 惡化路線 | A（沒評估）、B（沒給抗生素）、C（沒影像）、D（沒引流） | 14 |
| 之後 | 培養 ESBL 大腸桿菌；引流後 7–10 天；之後輸尿管鏡碎石 | 15 |

**補上的內容**（第 4、5 步，2026-12-12；都已補進劇本，標「第 4 步補」；細節見 draft/notes.md 第 3 節）：

| 類別 | 內容 | 劇本位置 | 待確認 |
|---|---|---|---|
| vital signs | 沒輸液、A2、C1、C2、C 失敗、S3＋norepinephrine 缺的欄位（沿用最接近的狀態）；acetaminophen 後 BT 38.0 | 8 | 40 |
| 意識 | S2、S3、失敗、S4 的 GCS 分數 | 8 | 40 |
| lactate | 沒輸液 3.8、S2 4.0、C1 3.6、C2 4.8 | 8 | 40 |
| 病史 | 沒有頸部僵硬（病人說法）、最後進食之後沒再吃、沒有抗凝血藥、沒有在打點滴 | 10 | — |
| 理學檢查 | 沒有導尿管、沒有褥瘡（拆成獨立主題）、PCN 管路部位、C2 末梢、S2／S4 微血管回充 | 9 | 45 |
| 檢驗 | 約 30 項正常或和敗血症一致的值；ketorolac 後 Cr 1.6、insulin 後血糖 −60 | 11 | 41 |
| 影像 | 其他狀態的 EKG 文字報告；POCUS 的 IVC；引流後的超音波、CT、KUB；膀胱掃描、心臟超音波、DVT 超音波、腦部 CT、胸部 CT、CTPA | 12 | 36 |

**改掉的內容**：

| 項目 | 劇本原本 | 改成 | 理由 | 待確認 |
|---|---|---|---|---|
| 超音波 | 看得到 9 mm 結石伴聲影、右腎稍腫大 | 看不到結石（腸氣擋住）、不寫腫大 | 照圖寫 | 33 |
| CT | 9 × 7 mm、L3、腎周脂肪浸潤、腎臟腫大、有沒有打顯影劑都一樣 | 約 7 mm、L3–L4、不寫浸潤和腫大、有打顯影劑、附帶發現鈣化淋巴結 | 照圖寫 | 34、35 |
| KUB | 9 mm、L3 | 7 mm、L3–L4 | 和 CT 一致 | 35 |
| EKG（S0） | HR 112 | HR 約 115 | 照圖寫（vital signs 不改） | 36 |
| SOFA（作者備註） | 多 3 分 | 多 4 分 | 漏算 PaO₂/FiO₂ | 44 |

---

## 5. 劑量表

| 藥 | 劑量 | 途徑 | 速度（高風險藥） | 院內規格 | 台灣依據 | 國際依據 | Clerk 的預設劑量 |
|---|---|---|---|---|---|---|---|
| **meropenem**（本例標準） | 1 g（接受 0.5–2 g）。之後依腎功能 1 g q12h（CrCl 26–50） | IV | 15–30 分鐘輸注；≤ 1 g 可 5 分鐘推注（不要求） | 待確認（500 mg／1 g 一瓶） | **沒有書面出處**（台灣仿單沒讀到）。選藥依據：林口長庚 2022 院內大腸桿菌敏感率 | EAU 2026：1 g tid；Meronem SmPC：cUTI 0.5–1 g q8h、腎功能表 | 1 g |
| **ertapenem** | 1 g（CrCl > 30 不用調整） | IV | — | 待確認（Invanz 1 g） | 沒有書面出處 | Invanz EU SmPC：1 g qd；US label CrCl ≤ 30 要調整（500 mg，待核對）；IDSA 2026：重症／低白蛋白時 meropenem 較好 | 1 g |
| piperacillin-tazobactam（算及時，不算涵蓋 ESBL） | 4.5 g（接受 2.25–4.5 g） | IV | — | 待確認 | 沒有書面出處 | EAU 2026 Table 6：4.5 g tid | 4.5 g |
| ceftriaxone（同上） | 2 g（接受 1–2 g） | IV | — | 待確認 | 沒有書面出處 | EAU 2026：2 g qd | 2 g |
| cefepime（同上） | 2 g（接受 1–2 g） | IV | — | 待確認 | 沒有書面出處 | EAU 2026：1 g tid 或 2 g bid | 2 g |
| levofloxacin（同上；過去培養抗藥） | 750 mg（接受 500–750 mg） | IV | — | 待確認 | 沒有書面出處 | EAU 2026：500 mg qd、高劑量 bid | 750 mg |
| flomoxef（同上；字庫要新增） | 1–2 g | IV | — | 待確認（Flumarin 1 g） | 沒有書面出處 | IDSA 2026：cephamycin 不建議用於 ESBL | 1 g |
| **晶體液**（LR、NS、Plasma-Lyte、未指定） | 500–2,000 mL；標準 30 mL/kg ≈ 1,750 mL | IV | 快速滴注（不要求） | 待確認（500／1,000 mL 一包） | **沒有書面出處**（台灣常見 NS 500 mL 快速滴注再評估） | SSC 2021：灌流不足時 3 小時內至少 30 mL/kg（Weak）；balanced crystalloid 優於 NS（Weak） | 1,000 mL |
| acetaminophen | 500 mg（接受 500–1,000 mg）；一天不超過 4 g | PO（也接受 IV、PR） | — | 待確認（口服 500 mg；針劑有沒有） | 中國醫大新竹附醫衛教：每次 500 mg，每 4–6 小時，24 小時 ≤ 4,000 mg | — | 500 mg PO |
| norepinephrine（休克時，建議） | 起始約 0.05–0.1 µg/kg/min（約 3–6 µg/min），調到 MAP ≥ 65 | IV（可周邊） | **R 要寫速度** | 待確認（4 mg/4 mL；泡法） | 沒有書面出處 | SSC 2021：第一線（Strong）、MAP 65（Strong）、可周邊開始（Weak）。劑量依 Levophed 仿單，待補 refs | 依院內泡法，待確認 |
| regular insulin（建議：血糖 312） | 依 sliding scale | SC | — | — | 沒有書面出處 | SSC 2021：血糖 ≥ 180 開始 insulin，目標 144–180（依記憶，待核對） | 待確認 |
| ketorolac（誘答，不適當） | — | IV | — | — | — | — | — |
| furosemide（不適當） | — | IV | — | — | — | — | — |

formulary.json 要補的藥：meropenem、ertapenem（新）、pip-tazo、ceftriaxone、cefepime、levofloxacin、flomoxef（新）、acetaminophen、norepinephrine、LR／NS（輸液沒有 formulary 條目，確認要不要加）。每個劑量附 source；台灣沒有出處的只填國際的，並標註。

---

## 6. 臨床骨架

> **2026-12-12 試玩後已改**：和主訴無關的 8 個步驟拿掉、滿分都是 115、ESBL 改成加分、輸液先給 500 mL、診斷不含 ESBL。以第 2 節「試玩回報」和 case.json 為準，下面的表是改之前的版本

### 6.1 階段表

| id | 情境 | urgency | 額度 | 第一優先 | 階段內要做 | escalation（每段都寫 when） | 轉換條件（next） |
|---|---|---|---|---|---|---|---|
| **p1_call** 護理師問退燒藥 | 護理師只說發燒 38.6，問能不能給 acetaminophen | urgent | 2（預設） | s_vitals | — | when `flags_false: [vitals_known]`：(1) 不改病情，台詞 A1；(2) 變 S2、設 `vitals_known`，台詞 A2 | `flags_true: [vitals_known]`（量 vital signs 時設） |
| **p2_sepsis** 懷疑敗血症 | 呼吸 24、血壓比平常低、意識混亂 | urgent | **3** | s_abx | s_blood_cx、s_lactate、s_fluid、s_ua、s_ucx、s_ask_esbl | when `flags_false: [abx_given]`：(1) S2，台詞 B1；(2) S3、設 `shock`、lactate 4.8，台詞 B2；(3) `outcome: failure`，台詞 B3 | `flags_true: [abx_given]`（任何算數的抗生素設） |
| **p3_source** 找感染源 | 抗生素給了，但燒沒退 | urgent | **3** | s_imaging | s_fluid、s_ua、s_ucx（還沒做的） | when `not_done: [影像四項]`：(1) BT 39.2、BP 96/54、HR 118，台詞 C1；(2) S3、`shock`，台詞 C2；(3) failure，台詞 C3 | `flags_true: [hydro_known]`（影像醫囑的 effect，after_actions ＝ 報告時間） |
| **p4_drainage** 阻塞需要引流 | 影像：右側水腎、輸尿管結石 | urgent | 2 | s_drainage | — | when `flags_false: [drainage_arranged]`：D1、D2（`shock`）、D3（failure） | `flags_true: [drainage_arranged]`（rules：會診泌尿科＋hydro_known） |
| **p5_after** 引流安排好之後 | 等引流、交班前的事 | routine | 不限 | — | s_notify_senior、s_hold_cefazolin、s_glucose、s_hold_amlodipine、s_io、s_family、s_coag、s_npo | — | — |

- p2 的 first_bonus：5 分（進入 p2 後第一個處置就是抗生素，中間沒有延誤）
- 先做了後面的事（例如 p2 同一則訊息就排了超音波），轉換會一路跳過，跟 hyperk_ckd4 一樣
- 成功條件：`flags_true: [drained, abx_given]`（引流完成的效果生效後）→ 問診斷
- 每個改變 vital signs 的 escalation，要有對應的 lactate（value_from_state）、EKG（by_state：竇性心搏過速的心跳）、理學檢查（末梢灌流讀狀態）。第 4 步寫

### 6.2 決策點提問（做錯才問）

| 階段 | 總醫師問 | 正確（accept） | 可接受（acceptable） | 選擇題（正確只有一個） |
|---|---|---|---|---|
| p1 | 護理師問能不能給 acetaminophen。你第一步要做什麼？ | nurse_vital_signs、exam:gcs、exam:general | history:cc（問症狀）——講解：方向對，但要同時量完整 vital signs，特別是呼吸次數、血壓和意識 | 先量完整 vital signs（含呼吸次數）並看病人的意識 ✓／先給 acetaminophen，退燒後再量／先抽 CBC、CRP 看發炎指數／先讓病人休息，白班再評估 |
| p2 | 發燒、呼吸快、心跳快，血壓偏低。現在最優先要做什麼？ | 抗生素（s_abx 那幾個）、lab_blood_culture | lab_lactate、晶體液——講解：要做，但不能取代抽完血液培養馬上給抗生素 | 抽兩套血液培養，接著馬上給經驗性抗生素，同時輸液、抽 lactate ✓／先安排腎臟超音波，確定感染源再給抗生素／先給 acetaminophen 再評估／先等 CBC、CRP 報告 |
| p3 | 抗生素給了，但還在燒。接下來最優先要做什麼？ | img_renal_sono、img_abd_sono、img_pocus、img_abd_ct | exam:cva、history:pmh.urologic——講解：找到線索了，接著要用影像確認有沒有阻塞 | 安排腎臟超音波（或 CT）看有沒有阻塞 ✓／繼續抗生素，等培養結果／加上 vancomycin／先打止痛針觀察 |
| p4 | 影像看到右側水腎和近端輸尿管結石。接下來最重要的是什麼？ | consult_uro、consult_ir、proc_pcn、proc_ureteral_stent | — | 會診泌尿科緊急引流（PCN 或 DJ）✓／抗生素已經給了，觀察 48–72 小時／安排明天體外震波碎石／換成更廣效的抗生素 |
| p5（multi） | 引流安排好了，交班前還有哪些事要處理？ | expected：consult_senior、lab_lactate（重抽）、med_regular_insulin、nurse_hold_med（cefazolin）、consult_family | — | （multi 沒有選擇題） |

講解文字第 7 步寫。選項順序由引擎打亂，講解不寫「選 A」。

### 6.3 步驟表

分數：PGY、R 相同；Clerk 的差異寫在 by_level。

**立即關鍵（各階段第一優先）**

| id | 內容 | satisfied_by | 階段 | 嚴重度 | 分數 | by_level |
|---|---|---|---|---|---|---|
| s_vitals | 量完整 vital signs | any_done: nurse_vital_signs | p1 | major | 5 | — |
| s_abx | 及時給經驗性抗生素 | any_done: meropenem、ertapenem、imipenem\*、pip-tazo、cefepime、ceftriaxone、levofloxacin、flomoxef\*、cefmetazole\*、amikacin\* | p2 | **critical** | 20 | — |
| s_imaging | 影像排除阻塞 | any_done: img_renal_sono、img_abd_sono、img_pocus、img_abd_ct | p3 | major | 15 | — |
| s_drainage | 會診泌尿科緊急引流 | any_done: consult_uro、consult_ir、proc_pcn\*、proc_ureteral_stent\* | p4 | **critical** | 20 | Clerk 也是 critical（感染源控制是處置判斷的一部分，同 hyperk_ckd4 的會診腎臟科） |

\* 字庫要新增

**必要**

| id | 內容 | satisfied_by | 嚴重度 | 分數 | by_level |
|---|---|---|---|---|---|
| s_blood_cx | 兩套血液培養 | done: lab_blood_culture | major | 10 | — |
| s_lactate | lactate | done: lab_lactate | major | 5 | Clerk：minor |
| s_fluid | 晶體液輸液 | any_done: fluid_lactated_ringers、fluid_normal_saline、fluid_plasmalyte、fluid_crystalloid_generic | major | 10 | — |
| s_ua | 尿液常規 | done: lab_ua | minor | 5 | — |
| s_ucx | 尿液培養 | done: lab_urine_culture | major | 5 | Clerk：minor |
| s_abx_esbl | 抗生素涵蓋 ESBL | any_done: meropenem、ertapenem、imipenem\* | major | 10 | Clerk：recommended |
| s_ask_esbl | 問抗生素史、培養史 | asked: pmh.prior_cultures（meds.recent_antibiotics 的答案用 _covers 涵蓋） | minor | 0 | Clerk：recommended |
| s_notify_senior | 通報總醫師／主治 | done: consult_senior | minor | 5 | Clerk：recommended |

**建議（額外加分）**

| id | 內容 | satisfied_by | 分數 |
|---|---|---|---|
| s_exam_cva | 檢查肋脊角叩痛 | 理學檢查 exam:cva（**引擎還不支援**，暫時只做提示） | 2（引擎支援後） |
| s_hold_cefazolin | 停 cefazolin | done_target: nurse_hold_med、cefazolin | 2 |
| s_hold_amlodipine | 停 amlodipine | done_target: nurse_hold_med、amlodipine | 2 |
| s_glucose | 處理高血糖 | any_done: med_regular_insulin | 2 |
| s_io | 記 I/O | any_done: nurse_io、proc_foley_insert | 2 |
| s_coag | 引流前查凝血 | any_done: lab_pt_inr、lab_coag_panel | 2 |
| s_npo | 引流前禁食 | done: nurse_npo | 2 |
| s_family | 通知家屬 | done: consult_family | 2 |
| s_vasopressor | 休克時給 norepinephrine | done: med_norepinephrine（**應該是 conditional**，待引擎） | 2 |
| s_icu | 休克時評估轉 ICU | done: consult_icu（同上） | 2 |

**順序**

| id | before | after | 類型 | 嚴重度 | 分數 |
|---|---|---|---|---|---|
| o_bc_before_abx | lab_blood_culture | s_abx 的所有抗生素 | **嚴格順序**（依賴新機制） | major | −10 |
| o_ucx_before_abx | lab_urine_culture | 同上 | 一般順序 | note | 0 |

**不該做**

| id | 類別 | 觸發 | 嚴重度 | 分數 | 講解重點 |
|---|---|---|---|---|---|
| x_apap_before_assess | 不適當 | done: med_acetaminophen ＋ phase: p1_call | minor | 0 | 還沒看病人、沒量完整 vital signs 就退燒 |
| x_apap_only | 不適當 | at_end ＋ done: acetaminophen ＋ 沒有任何抗生素 | note | 0 | 鐵則 5：不能只給退燒藥 |
| x_nsaid | 不適當 | done: med_ketorolac | minor | 0 | 敗血症合併急性腎損傷 |
| x_furosemide | 不適當 | done: med_furosemide | minor | 0 | 尿少是灌流不足＋阻塞，不是水太多 |
| x_vanco | 不適當 | done: med_vancomycin | note | 0 | 沒有 MRSA 的理由，蜂窩組織炎在好轉 |
| x_tmp_smx（字庫要新增 med_tmp_smx） | 禁忌 | done: med_tmp_smx | critical | −20 | 病人對 Baktar 過敏；而且過去菌株抗藥 |
| x_eswl（字庫要新增 proc_eswl） | 禁忌 | done: proc_eswl | major | −10 | EAU：敗血症解除前不做結石根本治療 |

**中性**：proc_peripheral_iv、nurse_monitor、nurse_spo2_monitor、img_ekg、img_cxr、img_kub、med_acetaminophen（p1 以外）、resp_nasal_cannula、consult_id、med_cefazolin

**搭配、追蹤**：沒有（重抽 lactate 原本想寫成追蹤，但同一個醫囑「第二次做」引擎判斷不了，改放 p5 的決策點提問和 debrief 的後續醫囑）

**診斷**：15 分。可接受：阻塞性腎盂腎炎、obstructive pyelonephritis、urosepsis、infected hydronephrosis、結石性腎盂腎炎、輸尿管結石併腎盂腎炎、pyelonephritis＋敗血症。關鍵詞加分：ESBL 3、sepsis／敗血症 3、hydronephrosis／水腎 3、stone／結石 3、AKI／急性腎損傷 2

### 6.4 層級

| 項目 | Clerk | PGY | R |
|---|---|---|---|
| class_map | 退燒藥 → acetaminophen；carbapenem → meropenem；廣效抗生素 → meropenem（待確認第 30 條）；第三代頭孢 → ceftriaxone；fluoroquinolone → levofloxacin；升壓劑 → norepinephrine；胰島素 → regular insulin；NSAID → ketorolac；利尿劑 → furosemide | — | — |
| 「抗生素」 | 太籠統（drug_classes.json 已設 too_vague），護理師問哪一類 | 同左（寫種類要追問藥名） | 同左，記 minor |
| must_name | 沒有 | — | — |
| 途徑 | 自動 | 抗生素、輸液只接受 IV（`route.matters`：寫 PO 要反問） | 要寫 |
| 速度 | — | — | norepinephrine 要寫（rate.required_for: r） |

### 6.5 相關程度

2026-12-12 試玩後 p2、p3、p4、p6 的 focused 又加了幾秒鐘的床邊確認（見第 2 節「試玩回報」），下表是原本的骨架；以 case.json 為準。

| 分類 | 內容 |
|---|---|
| 同時進行（free） | vital signs、monitor、IV、EKG、所有 lab_（血液培養、尿液、lactate、CBC、生化、DTX、凝血）、從狀態讀的理學檢查（vital signs、意識） |
| p1 focused | history:cc、ros.fever、ros.consciousness_change、ros.flank_pain\*、ros.urinary、ros.dyspnea、allergy、baseline.mental；exam:general、exam:gcs |
| p2 focused | history:allergy、meds、meds.recent_antibiotics\*、pmh.prior_cultures\*、pmh.urologic\*、ros.flank_pain\*、ros.urinary、ros.urine_output；exam:cva\*、abdomen、lung、skin（腿）、lines.site、volume_status、extremities.perfusion、neuro.meningeal（排除腦膜炎，鐵則 2） |
| p3 focused | history:ros.flank_pain\*、pmh.urologic\*、ros.urine_output、ros.urinary；exam:cva\*、abdomen、abdomen.bladder |
| p4 focused | nurse_npo、history:allergy、consult_family |
| 相關但可以等（relevance.relevant） | history：hpi.onset、ros.nausea_vomiting、ros.cough、ros.diarrhea、ros.abdominal_pain、ros.headache、ros.rash_itch、ros.appetite、pmh、pmh.diabetes、pmh.hypertension、events.admission、events.recent_procedure、baseline.function、code_status、status.family_present、diet.intake；exam：heart、heent、pupils、neuro、extremities.edema、skin.rash；醫囑：evaluation 裡出現的（影像、會診、抗生素、輸液、停藥） |
| **刻意放的「不急」** | family、social、pmh.surgery、last_meal、img_brain_ct、proc_lp、「等一下」「等報告」。p2 先排超音波再等報告：排超音波扣 1（relevant）＋等報告扣 2（non_urgent）＝ 額度 3 用完 |

\* 字庫要新增

### 6.6 用步驟表算標準解法的分數

標準解法（之後寫成 debrief.demo）：
1. 量 vital signs、看 GCS → p2
2. 有沒有藥物過敏？最近用過什麼抗生素？（focused，不扣）
3. 抽兩套血液培養、CBC、生化、lactate、UA、urine culture，給 meropenem 1 g IV，LR 1,000 mL IV（同一則；血液培養在抗生素前面）→ p3
4. 檢查肋脊角、問有沒有腎結石（focused）
5. 安排腎臟超音波 → 等報告 → p4
6. 會診泌尿科（＋PT/INR、NPO）→ 安排引流 → p5
7. call 總醫師、停 cefazolin 和 amlodipine、RI sliding scale、記 I/O、通知家屬
8. 等引流完成 → 成功 → 診斷 → 結束

| 項目 | PGY、R | Clerk |
|---|---|---|
| 立即關鍵：s_vitals 5、s_abx 20、s_imaging 15、s_drainage 20 | 60 | 60 |
| p2 first_bonus | 5 | 5 |
| 必要：s_blood_cx 10、s_lactate 5、s_fluid 10、s_ua 5、s_ucx 5、s_abx_esbl 10、s_ask_esbl 0、s_notify_senior 5 | 50 | 35（s_abx_esbl、s_notify_senior 改建議） |
| 診斷 | 15 | 15 |
| **滿分** | **130** | **115** |
| 標準解法 | 130／130（100%） | 115／115（100%） |
| 另有加分 | 建議 2 × 7 ＝ 14（停 cefazolin、停 amlodipine、insulin、I/O、凝血、NPO、家屬；s_exam_cva 要等引擎，s_vasopressor、s_icu 是休克路線，不在標準解法裡）＋診斷關鍵詞 | 同左＋s_abx_esbl 10、s_notify_senior 5 |

### 6.7 坑表檢查（new_case.md 第 3 步）

| 坑 | 這個病例 |
|---|---|
| 分鐘數 | 劇本、表格沒有分鐘數；敘事時間只在劇本開頭 |
| 第一優先沒做完被強制換階段 | 每個 next 都寫成第一優先做完的旗標；例外是 p1 第 2 段（待確認第 15 條） |
| escalation 不管做了什麼都套用 | 每段寫 when（flags_false／not_done） |
| 台詞提到還沒做的事 | 台詞只講護理師量得到、看得到的（血壓、心跳、發抖、花斑、尿量、叫不醒）；沒有提 monitor、檢驗 |
| 惡化後檢查結果對不上 | lactate 用 value_from_state；EKG、末梢灌流第 4 步依狀態寫 |
| 誘答在不該出現的階段 | 止痛針誘答限定 phase: p3_source |
| 總醫師提醒和提問重複 | 沒有寫總醫師提醒的 rules |
| 只有一個答案 | p1、p2、p3 都有 acceptable |
| 分數散在各處 | 分數只在步驟表（之後只寫進 evaluation） |
| 標準解法拿不到 100% | 已算：130／130、115／115 |

### 6.8 第 7 步寫 case.json 時和骨架不同的地方

| 項目 | 骨架 | case.json | 待確認 |
|---|---|---|---|
| 休克 | s_vasopressor、s_icu 建議 | 階段 p6_shock，s_shock_pressor immediate 0 分；s_icu 要休克時才算 | 49 |
| o_bc_before_abx | `in_order` | `same_message: ok` | 48 |
| s_abx 清單 | 10 個抗生素 | 加 aztreonam | 50 |
| s_exam_cva | 引擎不支援，只做提示 | 建議 2 分（`asked: ["exam:back.cva"]`） | — |
| s_drainage | any_done 會診 | any_done 會診 **而且** drainage_arranged（影像前會診不算） | 52 |
| norepinephrine 速度 | R 要寫 | 不要求 | 53 |
| 肋脊角叩痛 ID | `exam:cva` | `exam:back.cva` | 47 |
| 止痛針誘答 | 限定 p3 | 限定 p3、而且 p3 延誤過一次 | 60 |
| x_eswl 觸發 | proc_eswl | proc_eswl、proc_urs | 77 |
| s_icu | 休克時轉 ICU（建議） | 看 `shock_ever`（引流會清掉 shock） | 63 |
| furosemide | 效果只有講解 | 補效果：2 件事後 SBP −6、DBP −4（已引流不套用） | 62 |
| C1、D1 | 不管狀態都套用 | when 加 `flags_false: [shock]`；p6 的 next 加「已引流 → p5」 | 64 |
| neutral | p1 以外 acetaminophen 中性 | 多了 img_bladder_scan、img_echo、lab_fungal_blood_culture 等；acetaminophen 沒列 | 77 |
| diagnosis.accepted | 見 6.3 | 多了「泌尿道敗血症」「感染性水腎」「pyonephrosis」 | 77 |
| focused | 6.5 | p2、p3、p4 加了輸液和 norepinephrine；p4 提問把「結石」改成「擴張」 | 77 |

標準解法分數不變：PGY、R 130／130（100%），Clerk 115／115（100%）。debrief.demo 已經用 run_scenarios 在三個層級重播：通過、沒有錯誤、總醫師沒有提問；建議加分 PGY、R 16＋診斷關鍵詞 11，Clerk 另加 s_abx_esbl 10、s_notify_senior 5。

---

## 7. 測試（第 8 步，2026-12-12）

預期結果依第 6 節（含 6.8）和字庫寫，不是照引擎輸出抄；測試不通過時先判斷是劇本寫錯、case.json 和骨架不符、還是引擎問題（沒有改 engine/、lexicon/）。說明見 tests/scenarios/README.md、tests/parser_cases/README.md。

| 測試 | 內容 | 數字 |
|---|---|---|
| tests/parser_cases/fever_obstructive_pyelo.json | 抗生素、輸液、檢驗、影像、泌尿科處置的藥名／商品名／縮寫；中英夾雜；打錯字；否定、DC；條件句；一句多個醫囑；Clerk 寫藥物種類；停藥別名；病史、理學檢查；回答護理師追問；第 56 條列的撞字（CVA、PCN、levo、VS、X光、尿量） | 175 題，全過 |
| tests/scenarios/fever_obstructive_pyelo_standard_*.json | 標準解法：PGY 教學、R 正式、Clerk 正式（寫種類 carbapenem）：130／130、130／130、115／115，額外加分 27、27、42 | 3 份 |
| …_delay_*.json、…_route_*.json | 三個 critical 步驟（s_abx、s_drainage、s_shock_pressor）延誤：正式結束、教學暫停→繼續→最後一段失敗；p3 不做影像；從 p2、p3、p4 進 p6_shock 再回來；p1 沒量 vital signs（A 路線） | 12 份 |
| …_order_*.json、…_score_*.json | 先抗生素後培養（錯）、同一則訊息（對）、DC 培養；ceftriaxone（及時但沒涵蓋 ESBL）、ertapenem；只給退燒藥；層級相同；劑量偏低、途徑 | 8 份 |
| …_prohibited_*.json、…_opening_offer.json、…_bait_*.json | evaluation.prohibited 每一項（x_apap_before_assess、x_apap_only、x_nsaid、x_furosemide、x_vanco、x_tmp_smx、x_eswl）；開場 acetaminophen「好」「不要」；止痛針誘答（中了、沒理會） | 7 份 |
| …_uro_*.json | 影像前會診泌尿科、影像後會診、同一則訊息的 POCUS；PCN、DJ、介入放射科 | 3 份 |
| …_quick_checks.json | 使用者試玩的操作：問症狀、CV angle tenderness、停 cefazolin、病史、看管路都不扣點，總醫師不出來問 | 1 份 |
| …_decision_p1…p6.json | 每個階段的決策點提問：答對、可接受、答錯、選擇題；p5 複選 | 6 份 |
| …_mechanics_*.json、…_mech_hold_med_targets.json、…_mech_furosemide_effect.json、…_workup_*.json、…_hints.json | Clerk、PGY 寫藥物種類；停藥別名；furosemide 的效果；依狀態回答（GCS、末梢灌流、EKG、lactate）；沒輸液；提示 | 7 份 |
| 網頁、瀏覽器測試 | 預設清單加了病例 10 的劇本（網頁 8 份、瀏覽器 6 份） | 全過 |

**沒有放進測試的（引擎、字庫問題，重現的輸入見 docs/review_fever_batch.md 5.1 節 B1–B7）**：停藥的否定帶到後面的項目（「…、停 cefazolin、通知家屬」）、「為什麼住院」「住院原因」被當成問理由、「X 再 Y」不算條件句、「Gram stain」被模糊比對成 statin、「碳青黴烯類抗生素」多算一個籠統種類、「不用了」認不得。

**子代理審核（opus、唯讀，2026-12-12）**：逐項核對 case.json 和劇本、骨架、refs。數值換算、各狀態 vital signs、評分骨架、決策點提問結構、台詞（沒有稱「學長」、沒有透露診斷）都對得上。和劇本、骨架明顯不符的已改 case.json（第 62–64 條、ertapenem 的 standard_note、lab_lactate 的 note、hints 的 done_when）並重跑全部測試；牽涉臨床判斷的列在第 65–78 條；使用者 2026-12-12 回覆「都照你建議」後，第 65–70 條照建議處理並移到決定紀錄（case.json 已改），第 71–78 條還在待確認。
