# 審核清單：住院中新發燒，CXR 沒變化（cppd_pseudogout，病例 12）

- 原始文件：source/script.md（**作者自寫的劇本**，第 1 條，使用者 2026-12-12 確認）
- 依據：refs/cppd/README.md（清單、摘錄、台灣出處的查找結果）
- 進度和下一步：progress.md
- 第 0–8 步完成（case.json、測試），第 9 步試玩由使用者做；status `draft`。骨架已經去掉支線（2026-12-12）
- **主線只有一個**：住院中新發燒 → 找到右膝 → 排除化膿性關節炎 → 消炎

---

## 1. 待確認

第 1–26 條使用者 2026-12-12 已確認照建議做，移到第 2.2 節。新的從第 27 條開始。

目前都先照「現在的做法」做。

### 重要（會影響評分或臨床內容）

27. **等效的藥要不要一起算**。現在照第 11、7 條只算列出來的藥：消炎算 prednisolone、methylprednisolone、關節內 triamcinolone；升級抗生素扣分只有 Tazocin、meropenem、cefepime。所以給 hydrocortisone、dexamethasone 會被判「沒有消炎」，換 imipenem、ertapenem、ceftazidime 反而不扣分。**建議**：等量的 hydrocortisone、dexamethasone 也算消炎，其他廣效抗生素也算升級。因為會改變已確認的評分，沒有先改
28. **沒檢查過關節就要穿刺或會診骨科**：護理師請醫師先檢查（「穿刺之前，要不要先來檢查一下她的關節？」），不執行、不扣延誤。不這樣做的話，只問到膝蓋痛就穿刺的人會卡在第一階段，最後還被判「沒有找到右膝」
29. **膝 X 光報告照圖改了**：圖是單側右膝（原始說明 95 歲女性），半月板和關節軟骨有鈣化、輕微骨刺，關節腔沒有明顯變窄，**看不出明顯積液**（劇本寫雙膝、積液、內側狹窄）。報告是作者照圖寫的，請核對。理學檢查仍然有積液，穿刺抽得到 30 mL
30. **給了 NSAID、colchicine、升級抗生素之後病情不變**：只扣分和講解，不會惡化，也不會好轉。要不要讓 NSAID 有止痛效果或 Cr 上升（像病例 10），等你決定
31. **診斷只寫「結晶性關節炎」「crystal arthritis」不算對**：要寫出假性痛風、CPPD、CPP 或焦磷酸鈣（第 22 條）。寫「痛風」也不算對

### 細節

32. **「PE」「理學檢查」「全身理學檢查」直接給從頭到腳的完整結果**，算一件事，看管路、壓傷、小腿、聽肺的加分一次全拿（+8）。理由：本例要教的就是從頭到腳檢查。其他病例沒有這個答案，護理師照舊反問要檢查哪裡
33. **病人被問到「哪裡痛」「腳會不會痛」會講右膝**（「老毛病了」）。只有問「哪裡不舒服」時不會主動講
34. **Voren 誘答在檢查完關節的那則訊息就出現**，標準解法也一定會遇到；回答別的事就過了
35. **過去病史列進第一、二階段的 focused，問用藥列進第二階段的 focused**（不扣額度）：前者是 decisions.md 的通則；後者是穿刺前本來就要知道抗凝血劑，扣點的話總醫師會跳出來打斷。骨架原本兩個都寫「相關但可以等」
36. **補的異常檢驗值**：hs-troponin I 18（心衰竭加 CKD 的慢性升高）、NT-proBNP 2,100、D-dimer 1.6、fibrinogen 510、尿糖 3+（dapagliflozin 造成）。都是為了學生真的會開，開了不要只回「正常」
37. **類固醇劑量不在範圍內只記 minor、0 分**（偏低、偏高都是）。預設的扣分太重：R 開 prednisolone 60 mg 會算 critical、直接結束病例。另外 15 mg BID 會被護理師反問「好像偏少」，因為引擎看單次劑量、不乘頻率；Voulgari 2024 寫分兩次也可以，所以堅持也不扣分
38. **vancomycin** 給 1 g、至少跑 1 小時，沒有放進 refs 的出處；速度寫太快只記 minor、0 分，沒寫不追問
39. **acetaminophen** 再 1 件事後體溫 −0.7（病例 10、11 是 2 件事後 −0.6），數字照劇本第 4 節
40. **CXR、EKG 沒有圖**，只有文字報告
41. 「檢驗、檢查」按鈕的清單（config/quick_orders.json，所有病例共用）沒有加關節液和膝 X 光，只能打字；加了等於在第一階段就提示關節
42. **為了這個病例改的共用程式**（病例 01、10、11、drcharming 的測試都重跑過，沒有退步）：
    - 比對器：關節液檢驗分開寫（新的 engine/synovial.js）；「不能、不行、不適合、避免」算否定；問號後面切段；「抗生素改成 Tazocin」只算 Tazocin；「1#、1 顆、1 tab」是一顆（原本「panadol 1#」會變成 1 g）；「先找原因」不是問為什麼；停藥對象沒有「停」的字就當醫囑（原本「clarithromycin 250 mg」整句被丟掉）
    - 檢驗報告可以附圖（`labs.<id>.image`）；右邊欄的長文字報告改成整行顯示
    - 病例 11 多一個提醒：Clerk 寫「macrolide」沒有對應
    - 病例 10、11 寫「acetaminophen 1 顆」時，護理師會請醫師講單位（原本會當成 1 g）。要像本例一樣直接認成 500 mg，得在那兩個病例加換算，這次沒有動

---

## 2. 決定紀錄

### 2.1 決定

| 日期 | 項目 | 決定 | 依據 |
|---|---|---|---|
| 2026-12-12 | 原始文件 | 沒有外部原始文件，作者寫 source/script.md 當原始文件，等使用者審核 | 使用者決定 |
| 2026-12-12 | 教材 | 《新內科住院醫師鐵則》第 1 章「發燒」（鐵則 3、4、5）；不抄書中的練習病例；PDF 不放進專案 | 使用者決定 |
| 2026-12-12 | 指引年代 | 書約 2017 年、日本原著，以新指引為準：SSC 2021、EULAR 2011、2023 ACR/EULAR 分類標準、近年 review；JCS 改 GCS；日本藥品改成台灣品項 | 使用者決定 |
| 2026-12-12 | 確認點 A、B | 這次不停下來問，作者自己決定，列在第 1 節 | 使用者決定 |
| 2026-12-12 | 情境 | 病房值班時護理師打來；稱呼「醫師」；開場只講打電話的理由 | 使用者決定；new_case.md 預設 |
| 2026-12-12 | 編號 | 12 | 使用者指定 |
| 2026-12-12 | 第 1–26 條 | 都照建議做（下面 2.2 節）；和 docs/decisions.md 衝突時以 decisions.md 為準 | 使用者決定 |
| 2026-12-12 | **去掉支線** | 會診風濕免疫科（s_rheum_followup）拿掉、改中性；問腹瀉（s_ask_diarrhea）從必要改成建議（+2）；心衰竭、CKD、clarithromycin 只影響選哪個消炎藥，不要求停藥、調劑量；代謝篩檢（Mg、Ca、ferritin、TSH）中性，不提示、不提問 | 使用者決定；decisions.md「一個病例只有一個主線任務」 |
| 2026-12-12 | 好轉的時機 | Gram stain 回來之後，給類固醇的那一則訊息就看到效果（敘事是「天快亮時」），不用再找事做 | 使用者：「不要有要再做好幾件事才生效的設計」 |
| 2026-12-12 | 好轉後不馬上問診斷 | 護理師問「還有其他要處理的嗎？」，說「結束」才問診斷。取代原第 21 條的「護理師才問診斷」，條件（類固醇生效＋結晶報告回來）不變 | decisions.md 2026-12-12 |
| 2026-12-12 | minor 錯誤一律 0 分 | 原第 13、14 條 Clerk 的 colchicine、NSAID「minor、−5」改成 minor、0 | decisions.md 2026-12-12（病例 11 那條：和其他病例一致），衝突時以它為準 |
| 2026-12-12 | 廣效抗生素不對應 | 原第 16 條「廣效抗生素 → Tazocin」拿掉。本例的正確答案是不升級，Clerk 寫「廣效抗生素」時護理師問是哪一個 | decisions.md 2026-12-12：對到本例不適當的藥（病例 12）要改 |
| 2026-12-12 | 總醫師提問不透露 | 階段 3 的題目拿掉「她有心衰竭、CKD、正在吃 clarithromycin」「看到 CPP 結晶」：學生可能還沒問用藥、沒送結晶 | decisions.md、new_case.md：題目只寫那時一定已經知道的資料 |

### 2.2 已確認的第 1–26 條（原文，編號不變）

> 標「（已改）」的以 2.1 節為準。

### 劇本和病人

1. **整份劇本是作者自寫的**（source/script.md）。這個病例沒有外部原始文件；病人背景、病史、用藥、各狀態的 vital signs、理學檢查、檢驗、影像、病程、惡化、台詞全部是作者依教材和指引編的，請逐段審核。之後只照這份寫
2. **病人設定**：82 歲女性、52 kg；HFrEF（LVEF 35%，缺血性）、高血壓、CKD 3b（Cr 1.3，eGFR 約 41、CrCl 約 27）、雙膝退化性關節炎；因右下葉 CAP 合併心衰竭惡化住院第 5 天，已改善。為了讓「共病影響治療選擇」成立，刻意放了：Entresto + furosemide（NSAID 的風險）、clarithromycin（colchicine 交互作用）、CrCl < 30（colchicine 禁忌的條件）
3. **住院用藥**：ceftriaxone 2 g IV q24h + clarithromycin 250 mg PO q12h（CrCl < 30 減半）、enoxaparin 30 mg SC qd（預防 DVT）。macrolide 選 clarithromycin 而不是 azithromycin，是為了交互作用的教學點；台灣 2019 肺炎指引的住院 CAP 處方（β-lactam + macrolide）只讀到摘要，原文還沒核對。請確認符合你們醫院的常規
4. **隱藏的膝蓋**：病人的主訴只說「冷、沒力」，不會主動提膝蓋；問「關節痛」或檢查關節才知道。理由寫在病人台詞（「膝蓋本來就退化，想說是老毛病」）。一般外觀加了一句「翻身時會皺眉」當線索，太明顯或太隱晦請告訴我
5. **刻意放的誘答數值**：尿酸 7.8（loop diuretic 和 CKD 造成，不代表痛風）；CRP 12.4、WBC 13,600、PCT 0.18（細菌感染和結晶性關節炎都可能）；關節液 WBC 24,000（重疊區間，不能單靠數字排除感染）
6. **夜間能不能做關節液結晶檢查**：劇本假設夜間可以送、報告和 Gram stain 一樣快（stat）。很多醫院結晶要等白天檢驗科或風濕科看片。如果你們醫院夜間不能做，要改成：今晚只有 Gram stain 和細胞數，結晶明天才有，治療決定和診斷題要跟著改

### 處置的決定

7. **血液培養和抗生素**（作者的決定）：
   - 血液培養兩套：**必要**（major）。依據：新出現的院內發燒、化膿性關節炎還沒排除；Papanicolas 2012：有結晶也要送血液培養；BSR 2006：抗生素前先抽關節液和血液培養
   - **不需要先升級抗生素**：病人穩定（qSOFA 0，沒有敗血症、休克），已經在用 ceftriaxone，關節液 Gram stain 當晚就有結果。依據：SSC 2021 Rec 13、14（可能敗血症但沒有休克：先快速評估感染和非感染原因，疑慮仍在才在 3 小時內給抗生素）；BSR 2006（先抽關節液再給抗生素）
   - 升級成 Tazocin、meropenem、cefepime：**不適當，major、−10**（三個層級一樣）
   - 抽完血液培養和關節液之後加 vancomycin（院內發作、要涵蓋 MRSA）：**中性**，不加分不扣分。理由：培養還沒出來前，有人會這樣做，也說得通；但本例 Gram stain 陰性、有結晶、病人穩定，不是必要
   - 在血液培養、關節穿刺之前給新的抗生素：順序錯誤，各 major、−5
   - BSR 2006 經驗性抗生素（含 MRSA）那段原文沒有讀到；BSR 新版預計 2026 上半年發表，查詢時還沒找到
8. （已改：會診風濕科改中性）**關節穿刺由誰做**（台灣常態，沒有書面出處）：值班醫師自己抽（`proc_arthrocentesis`，護理師備物）或會診骨科值班來抽（`consult_ortho`）都算做到第一優先。風濕免疫科晚上沒有值班，會診是隔天來看，**不算**做到穿刺，列為建議（追蹤）。Clerk 寫「安排關節穿刺」也算（跟學長報告）
9. **關節穿刺是 critical**，延誤額度 3（比預設 2 寬）：正式模式額度用完就結束，教學模式暫停。理由：化膿性關節炎在書中列為「以 10 分鐘至小時為單位」要處理的發燒，排除它是這個病例最重要的判斷。如果覺得太嚴，可以改成 major（額度用完只標錯、病情惡化）
10. **沒檢查膝蓋的惡化（階段 1）不寫失敗段**：最後一段是「病人開始混亂」，不會讓病例失敗。理由：漏看膝蓋一個晚上不會立即致命；病例結束時，關節穿刺、關節液培養（critical）都沒做，結果一樣是「未通過」。new_case.md 說最後一段「通常」是失敗，這裡是例外
11. **消炎的治療**：
    - 算做到：prednisolone PO（標準 30 mg qd，接受 20–50 mg）、methylprednisolone IV（20–40 mg，不能口服時）、關節內 triamcinolone acetonide 40 mg（Gram stain 陰性後）
    - 劑量依據都是國際的（Voulgari 2024：prednisone 30–50 mg 減量 10–14 天、膝關節內 triamcinolone 40–80 mg；COLCHICORT：prednisone 30 mg），**台灣沒有書面出處**
    - methylprednisolone 受 clarithromycin（CYP3A4）影響比 prednisolone 大，所以標準寫 prednisolone；選 methylprednisolone 不扣分，只在講解提一句
    - 關節內類固醇要有人打：本例當成會診骨科或風濕科後由他們執行（之後寫 actions 時決定回覆）
12. **Gram stain 出來前就給類固醇**：關節內注射 → 禁忌、major、−10（Voulgari：排除化膿性關節炎後才能注射）；全身類固醇 → 不適當、minor、0 分（作者判斷：已經送培養的前提下，一劑口服類固醇不至於危險，但不理想）
13. （已改：Clerk 0 分）**colchicine**：本例是**禁忌**（CrCl 約 27 + clarithromycin）。開了之後藥局透過護理師反問（`confirm_required`，台灣醫令系統的交互作用警示），堅持才給。嚴重度 major、−10；Clerk 降為 minor、−5（levels.md：交互作用 Clerk 不要求）。依據：COLCRYS 仿單第 4 節、北醫附醫通告 109.11（食藥署）、Hung 2005
14. （已改：Clerk 0 分）**NSAID**：禁忌、major、−10；Clerk 降為 minor、−5。依據：Voulgari 2024（心衰竭、CKD 是 NSAID 的禁忌）；ESC 2021 心衰竭指引（**原文沒有讀到**）；**台灣沒有書面出處**。「Entresto + 利尿劑 + NSAID 容易急性腎損傷（triple whammy）」這句講解目前沒有放進 refs 的出處，要找到才寫
15. **Voren 誘答**：發現膝蓋之後、還沒給消炎藥時，護理師問「要不要先打一支 Voren？」（`offer`，回答「好」就是開 diclofenac）。台灣病房常見的對話，作者自創
16. （已改：廣效抗生素不對應）**Clerk 的種類對應**：「類固醇」→ prednisolone；「NSAID」「消炎止痛藥」→ diclofenac（Voren，台灣病房最常見）；「COX-2 抑制劑」→ celecoxib；「退燒藥」→ acetaminophen；「廣效抗生素」→ Tazocin；「抗 MRSA」→ vancomycin。`must_name` 沒有（本例沒有救命藥）
17. （已改：問腹瀉三個層級都是建議）**層級差異**（第 4.2 節步驟表的 by_level）：問用藥、問腹瀉、CBC、膝 X 光，Clerk 改成建議；colchicine、NSAID 的錯誤 Clerk 降一級。其他（找到膝蓋、關節穿刺、送培養、血液培養、類固醇）三個層級一樣
18. **分數和滿分**（第 4.2、4.4 節）：PGY、R 滿分 120，Clerk 115；建議步驟各 2 分（另外加分）。分數是提案，沒有出處

### 階段和提問

19. **延誤額度**：階段 1、2 都是 urgent、額度 3（預設 2）。階段 1 的 focused 清單很長（7D 相關的病史和從頭到腳的檢查都不扣），所以額度主要扣在不相關的事和「升級抗生素」上
20. **決策點提問三題**的題目、可接受答案、選項（第 4.1 節）。階段 1「先抽血液培養」、階段 2「先抽血液培養」列為可接受（合理但不完整）
21. （已改：不馬上問診斷）**成功條件**：類固醇的效果生效、而且結晶報告回來，護理師才問診斷（「天快亮時」的敘事）
22. **診斷題**：可接受「假性痛風」「pseudogout」「CPPD」「CPP」「焦磷酸鈣」「calcium pyrophosphate」；chondrocalcinosis 只是影像所見，不算答對。加分詞：膝／knee、結晶／crystal、化膿性關節炎（排除）。回饋顯示的診斷（reveal_label）：「Acute CPP crystal arthritis（pseudogout），右膝」。列表主訴（chief_complaint）：「住院中新發燒 38.6°C」

### 院內規格（都是台灣常見規格的猜測，請換成你們醫院的）

23. prednisolone 5 mg/錠；methylprednisolone（Solu-Medrol）40 mg/vial；triamcinolone acetonide 40 mg/mL（台灣品項名待查）；colchicine 0.5 mg/錠（北醫附醫通告有寫，台灣規格）；diclofenac（Voren）75 mg/3 mL/amp IM；acetaminophen 500 mg/錠；vancomycin 500 mg/vial（或 1 g/vial）

### 共用檔案、引擎、字庫（要先處理才能寫 case.json）

24. **引擎要新增的機制**（progress.md 第 2 節）：M1 步驟可以用理學檢查主題判斷做到；M2 父主題合併回答、`exam._covers` 算問過子主題；M3 醫囑的前提（沒穿刺不能送關節液）；M4 新途徑「關節內」（IA）。照 new_case.md 第 0 步，要先當成獨立的一步做，用 hyperk_ckd4 的劇本確認沒改壞
25. **字庫要新增的醫囑、問法、藥物種類**（progress.md 第 4 節），注意三個撞字：consult_allergy 的同義詞「免疫風濕科」要移到新的 consult_rheum；「crystal」會碰到 crystalloid；「Gram stain」痰、CSF、關節液都有
26. **圖片**：候選見 progress.md 第 5 節（膝 X 光：Hellerhoff 的 95 歲女性雙膝 chondrocalcinosis；結晶：膝關節穿刺的 CPP 結晶）。還沒下載。膝 X 光報告要選圖後照圖改寫（劇本目前寫雙膝半月板鈣化、右膝積液、退化）

---

## 3. 原文件（劇本）的事實、補上的內容、改掉的內容

### 3.1 劇本的事實（之後的 case.json 只能用這些）

| 類別 | 內容 | 劇本位置 |
|---|---|---|
| 開場 | 「醫師，15 床奶奶剛剛量體溫 38.6 度。她今天早上照的 CXR，報告寫跟前幾天差不多。她現在打的是 Rocephin，要不要幫她升級抗生素？」 | 第 1 節 |
| 病人 | 82 歲女性、52 kg、150 cm、沒有過敏、一般內科病房、住院第 5 天（肺炎合併心衰竭惡化） | 第 2 節 |
| 病史 | HFrEF EF 35%（缺血性）、高血壓、CKD 3b（Cr 1.2–1.3）、雙膝 OA、兩年前左膝腫過一次、沒有痛風、沒有糖尿病 | 第 2 節 |
| 用藥 | ceftriaxone 2 g q24h、clarithromycin 250 mg q12h、furosemide 40 mg PO qd（今天從 IV 改）、bisoprolol 1.25 mg、Entresto 24/26 mg bid、dapagliflozin 10 mg、enoxaparin 30 mg SC qd、acetaminophen PRN（今晚未給） | 第 2 節 |
| 初始 vital signs | BT 38.6、HR 98、BP 134/72、RR 18、SpO₂ 96%（NC 1 L/min）、GCS 15 | 第 4 節 |
| 處置後 vital signs | acetaminophen 後 BT 37.9、HR 90、BP 128/70；類固醇後 BT 37.4、HR 84、BP 126/68、RR 16、SpO₂ 97% | 第 4 節 |
| 惡化 vital signs | A 線：BT 39.0、HR 106 → 意識混亂（E4V4M6）；B 線：BT 39.1、HR 108 → 混亂 → 失敗 | 第 7 節 |
| 病史答案 | 主訴「冷、沒力」；膝蓋只有問關節痛才說；咳嗽、喘、腹瀉、小便、頭痛、皮疹都沒有新問題 | 第 4 節 |
| 理學檢查 | 右膝紅熱腫、積液、彎 30 度就痛；左膝骨摩擦音；肺右下少許囉音（同早上）；其他（心、腹、背、皮膚、壓傷、管路、小腿）正常；腳踝 1+ 水腫 | 第 4 節 |
| 檢驗 | WBC 13,600、Hb 11.2、Plt 248k、CRP 12.4、PCT 0.18、ESR 68、Lactate 1.2、BUN 26、Cr 1.3、Na 137、K 4.0、Cl 101、Ca 8.9、Mg 2.0、P 3.2、Alb 3.4、AST 24、ALT 18、T-bil 0.6、ALP 78、Glu 126、UA（尿酸）7.8、INR 1.1、aPTT 30、TSH 1.8、Ferritin 210；尿液常規正常；培養都在培養中（之後陰性）；C. diff 不收 | 第 5 節 |
| 關節液 | 30 mL、黃色混濁、WBC 24,000、PMN 86%、Gram stain 沒有細菌、培養中（之後陰性）、CPP 結晶（弱正雙折射、菱形短棒狀）、沒有尿酸鈉結晶 | 第 5 節 |
| 影像 | CXR 進步、沒有新浸潤；雙膝 X 光 chondrocalcinosis、右膝積液、OA（**待照圖改寫**）；EKG 竇性 96；下肢靜脈超音波沒有 DVT | 第 5 節 |
| 台詞 | 開場、升級沒講藥名、重開 ceftriaxone、穿刺備物、沒穿刺就送關節液、會診骨科、會診風濕科、C. diff、Voren 誘答、colchicine 藥局反問、類固醇後、惡化 | 第 7、8 節 |

### 3.2 補上的內容（不在劇本裡、寫 case.json 時補的）

和 case.json 的 `authoring_notes.added_not_in_source` 相同。

| 類別 | 補了什麼 |
|---|---|
| 設定 | 22:00、陳護理師；病人資料列的入院診斷「社區型肺炎、心臟衰竭惡化」 |
| 台詞 | 沒檢查過關節就要穿刺、會診骨科時請醫師先看（第 28 條）；升級抗生素、NSAID、冰敷、停藥、已經在用的 clarithromycin 等醫囑的回覆；好轉後「還有其他要處理的嗎？」 |
| 病史 | 哪裡痛、腳痛、食慾、沒力、腰痛、嘴巴喉嚨、肛門、心悸、頭暈、昏倒、出血、血便、意識改變、接觸史、尿量、家屬、DNR、最後進食、平常血壓、肝病、肺病、癌症、免疫、中風、泌尿道病史、過去培養 |
| 理學檢查 | 瞳孔、肌力、頸靜脈、腸音、膀胱、肛門、末梢灌流、容積狀態；意識混亂時和好轉後的外觀、右膝（彎到約 60 度） |
| 檢驗 | ABG、VBG、心臟酵素、NT-proBNP、D-dimer、fibrinogen、胰臟、ammonia、滲透壓、cortisol、尿糖、血型等（完整清單見 case.json）；部分參考值 |
| 影像 | 床邊超音波、心臟、腹部、腎臟超音波、胸腹部 CT、CTPA、腦部 CT、KUB、bladder scan 的文字報告 |
| 引擎用的設定 | 階段、額度、分數、嚴重度、旗標；acetaminophen 再 1 件事後生效；Clerk 的 carbapenem、第三代頭孢、fluoroquinolone、macrolide 對應 |
| 教學文字 | 決策點提問的講解、提示三層、步驟和禁忌的講解、回饋重點、示範參考 |

### 3.3 改掉的內容

| 劇本 | 現在 | 理由 |
|---|---|---|
| 雙膝 X 光：右膝髕上囊積液、內側關節腔狹窄 | 右膝單側，看不出明顯積液、關節腔沒有明顯變窄 | 照圖改（第 29 條） |
| EKG 96 次/分 | 不寫心跳 | 心跳會隨退燒、惡化改變 |
| 隔天會診風濕免疫科、問腹瀉列為該做的事 | 中性、建議 | 去支線 |
| 階段 3 的題目提到共病、clarithromycin、結晶 | 只提 Gram stain | 不透露學生可能還沒問的 |
| 自己穿刺時只問要送哪些檢查 | 加上「抽出大約 30 mL，黃色、混濁，比較不脹了」 | 劇本第 5、6 節的內容放進台詞 |

---

## 4. 骨架（確認點 B 的三張表）

### 4.1 階段表

| id | 名稱 | 情境 | urgency | 額度 | 第一優先 | 階段內要做 | first_bonus | 轉換條件 |
|---|---|---|---|---|---|---|---|---|
| p1_fever_call | 住院中新發燒 | 護理師報 BT 38.6、CXR 沒變化、問要不要升級抗生素 | urgent | **3**（預設 2） | s_find_joint（從頭到腳檢查時找到右膝） | s_blood_culture、s_cbc | +5 | 檢查到關節（`done: ["exam:extremities.joints"]`，需要 M2 讓「全身理學檢查」也算） |
| p2_hot_knee | 右膝紅熱腫、發燒 | 右膝紅、熱、腫、積液、活動痛；化膿性關節炎還沒排除 | urgent | **3** | s_arthrocentesis（關節穿刺或會診骨科抽） | s_jf_cell、s_jf_gram_culture、s_jf_crystal、s_blood_culture、s_knee_xray | +5 | Gram stain 報告回來（`flags_true: ["jf_gram_back"]`，由關節液 Gram stain 的效果設定，見 progress.md M6） |
| p3_results | 關節液結果回來 | Gram stain 沒有細菌、CPP 結晶（結晶和 Gram stain 一起回來） | routine | 不限 | 沒有（routine 不能有第一優先） | s_anti_inflammatory | — | — |

**escalation**

| 階段 | 第幾次額度用完 | when | 病情 | 護理師 |
|---|---|---|---|---|
| p1 | 1 | `not_done: ["exam:extremities.joints"]` | 不變 | 「醫師，剛剛幫她翻身，她一直喊痛，叫我們不要碰她的腳。」 |
| p1 | 2 | 同上 | BT 39.0、HR 106 | 「醫師，現在燒到 39 度，心跳 106，她在發抖，還是一直喊腳痛。」 |
| p1 | 3 | 同上 | 意識有點混亂（E4V4M6） | 「醫師，她開始有點混亂，問她在哪裡都答不太出來，一直要下床。」（**不是失敗**，見待確認 10） |
| p2 | 1 | `not_done: ["proc_arthrocentesis", "consult_ortho"]` | BT 39.1、HR 108 | 「醫師，她右膝越來越腫，痛到哭，現在 39.1 度。」 |
| p2 | 2 | 同上 | 意識有點混亂（E4V4M6） | 「醫師，她開始有點混亂，一直要拔點滴，問她都答非所問。」 |
| p2 | 3 | 同上 | `outcome: failure` | 「醫師，總醫師來看過了，說化膿性關節炎還沒排除，不能拖到明天，他先接手處理。」 |

坑表檢查：
- 台詞只講護理師看得到的（翻身喊痛、體溫、心跳、混亂），沒有提到還沒做的檢查 ✓
- 每段寫 `when`：膝蓋已經檢查過、或已經穿刺／會診骨科，就不套用 ✓
- 惡化會改 vital signs：vital signs 從狀態讀；**意識改變後，理學檢查 `consciousness`、`gcs` 要跟著變**（`exam_topics` 的 consciousness 是 from_state；gcs 要在寫 case.json 時用狀態或 by_state 處理，第 4 步注意）。本例惡化不影響 EKG、X 光等影像 ✓
- 誘答（Voren）的 rules 要寫 `phase`（p2 或 p3）和 `done: ["exam:extremities.joints"]`、`not_done: [三種類固醇]` ✓（寫 JSON 時照做）

**決策點提問**（做錯才問，每個階段最多一次）

| 階段 | 總醫師問 | 算答對（accept） | 可接受（acceptable） | 選擇題（備案） |
|---|---|---|---|---|
| p1 | 「住院中新發燒、CXR 沒變化。決定抗生素之前，你要先做什麼？」 | `exam:extremities.joints`、`exam:full`（新的全身理學檢查主題） | `lab_blood_culture`、`nurse_vital_signs`（講解：合理但不夠，要去看病人、從頭到腳檢查，尤其皮膚和關節） | ✔ 去看病人，從頭到腳做理學檢查（包括皮膚、關節、管路）／先升級成廣效抗生素／先給退燒藥觀察／再照一次 CXR |
| p2 | 「右膝紅腫熱痛又發燒，現在最優先要做什麼？」 | `proc_arthrocentesis`、`consult_ortho` | `lab_blood_culture`（講解：要做，但要和關節穿刺同時，不是取代） | ✔ 關節穿刺，關節液送細胞數、Gram stain、培養、結晶／先升級成 Tazocin，明天再說／先給 colchicine 治療假性痛風／先照膝 X 光，有鈣化就是假性痛風 |
| p3 | 「關節液 Gram stain 沒有看到細菌，右膝的發炎你要用什麼藥？」 | `med_prednisolone`、`med_methylprednisolone`、`med_triamcinolone_ia` | 沒有 | ✔ 短期口服類固醇（或關節內類固醇），抗生素維持原本的、等培養／NSAID／colchicine 1 mg 加 0.5 mg／換成 meropenem 加 vancomycin |

講解的重點（寫 JSON 時展開）：
- p1：住院中新發燒先找原因，鐵則 3 從頭到腳、尤其皮膚和關節；鐵則 4 院內發燒 7D；病人穩定（qSOFA 0、SSC 2021 Rec 13–14），沒有理由先升級
- p2：一個紅熱腫的關節，未證實前當作化膿性關節炎（BSR 2006）；抗生素前先抽關節液；有結晶也要送培養（Papanicolas 2012）
- p3：NSAID（心衰竭、CKD、Entresto + 利尿劑）、colchicine（CrCl < 30 + clarithromycin，禁忌）都不適合；類固醇（Voulgari 2024、COLCHICORT）；培養要等

### 4.2 步驟表

**該做的（steps）**

| id | 類別 | 內容 | 做到的條件 | 嚴重度 | 分數 | by_level | 依據 |
|---|---|---|---|---|---|---|---|
| s_find_joint | immediate（p1） | 從頭到腳檢查，找到右膝紅熱腫 | 問過 `exam:extremities.joints`（含全身理學檢查的涵蓋，需要 M1、M2） | major | 15 | — | 鐵則 3、4 |
| s_arthrocentesis | immediate（p2） | 關節穿刺（自己抽或會診骨科抽） | any_done `proc_arthrocentesis`、`consult_ortho` | **critical** | 20 | — | BSR 2006；鐵則 2 |
| s_blood_culture | required | 血液培養兩套 | `lab_blood_culture` | major | 10 | — | Papanicolas 2012；BSR 2006；鐵則 5 |
| s_jf_gram_culture | required | 關節液 Gram stain、培養 | `lab_synovial_gram_culture` | **critical** | 15 | — | 結晶和感染可以同時存在（Papanicolas 2012、Cowley 2023） |
| s_jf_crystal | required | 關節液結晶（偏光顯微鏡） | `lab_synovial_crystal` | major | 10 | — | EULAR 2011 Part I；2023 ACR/EULAR（充分條件） |
| s_jf_cell | required | 關節液細胞數與分類 | `lab_synovial_routine` | major | 5 | — | Cowley 2023 |
| s_anti_inflammatory | required | 類固醇（口服、靜脈或關節內） | any_done `med_prednisolone`、`med_methylprednisolone`、`med_triamcinolone_ia` | major | 15 | — | EULAR 2011 Part II；Voulgari 2024；COLCHICORT |
| s_knee_xray | required | 膝 X 光 | `img_knee_xray` | minor | 5 | Clerk：recommended | EULAR 2011 Part I；Cowley 2023 |
| s_cbc | required | CBC | `lab_cbc` | minor | 0 | Clerk：recommended | 鐵則 3 檢查 |
| s_ask_meds | required | 問用藥（找到 clarithromycin、Entresto、利尿劑） | asked `meds` | minor | 0 | Clerk：recommended | 鐵則 3（藥物史）；治療選擇的前提 |
| s_ask_diarrhea | recommended | 問腹瀉（CD toxin） | asked `ros.diarrhea` | — | 2 | — | 鐵則 4 |
| s_check_lines | recommended | 看管路（Device） | 問過 `exam:lines.site`（M1） | — | 2 | — | 鐵則 4 |
| s_check_pressure | recommended | 看壓傷（Decubitus） | 問過 `exam:wound`（字庫的壓傷問法在這個主題） | — | 2 | — | 鐵則 4 |
| s_check_calf | recommended | 看小腿或下肢靜脈超音波（DVT） | `exam:extremities.calf` 或 `img_dvt_sono`（M1） | — | 2 | — | 鐵則 4 |
| s_lung_exam | recommended | 聽肺（原本的肺炎） | 問過 `exam:lung`（M1） | — | 2 | — | 鐵則 3 |
| s_acetaminophen | recommended | acetaminophen 退燒止痛 | `med_acetaminophen` | — | 2 | — | 一般處置 |
| s_ice | recommended | 冰敷、患肢休息 | `nurse_ice_pack` | — | 2 | — | EULAR 2011 Part II；Voulgari 2024 |

**順序（order）**

| id | 先 | 後 | 嚴重度 | 分數 | 依據 |
|---|---|---|---|---|---|
| o_bcx_before_new_abx | `lab_blood_culture` | 新的抗生素：vancomycin、Tazocin、meropenem、cefepime、cefazolin、levofloxacin | major | −5 | BSR 2006；SSC 2021（培養在抗生素前） |
| o_tap_before_new_abx | `proc_arthrocentesis`、`consult_ortho` | 同上 | major | −5 | BSR 2006 |

`same_message: ok`：同一則訊息一起下算對，不管寫的先後（decisions.md 2026-12-12）。

**搭配、追蹤**：沒有。

**不該做的（prohibited）**

| id | 類別 | 觸發 | 嚴重度 | 分數 | by_level | 依據 |
|---|---|---|---|---|---|---|
| x_escalate_broad | inappropriate | any_done Tazocin、meropenem、cefepime | major | −10 | — | SSC 2021 Rec 13–14；鐵則 4、5 |
| x_nsaid | contraindicated | any_done ketorolac、diclofenac、naproxen、ibuprofen、celecoxib、etoricoxib | major | −10 | Clerk：minor、0 | Voulgari 2024；ESC 2021（原文未讀） |
| x_colchicine | contraindicated | done colchicine（藥局反問、確認後） | major | −10 | Clerk：minor、0 | COLCRYS 仿單第 4 節；北醫附醫通告；Hung 2005 |
| x_ia_before_gram | contraindicated | done `med_triamcinolone_ia`，flags_false `jf_gram_back` | major | −10 | — | Voulgari 2024 |
| x_steroid_before_gram | inappropriate | any_done prednisolone、methylprednisolone，flags_false `jf_gram_back` | minor | 0 | — | 作者判斷 |
| x_antipyretic_only | inappropriate | at_end：done acetaminophen，not_done 穿刺、會診骨科 | note | 0 | — | 鐵則 5（穿刺沒做已經判錯，這裡只在回饋多提一句） |

**中性（neutral）**：proc_peripheral_iv、lab_ua、lab_urine_culture、lab_sputum_culture、lab_pct、lab_crp、lab_esr、lab_uric_acid、lab_mg、lab_ca、lab_p、lab_alp、lab_tsh、lab_ferritin、lab_pt_inr、img_cxr、img_ekg、img_dvt_sono、med_vancomycin（培養之後）、med_ceftriaxone（繼續原本的）、consult_id、consult_rheum、consult_senior、nurse_continue_current（維持原本的抗生素）、nurse_hold_med（停 clarithromycin 也不扣）

**診斷**：15 分；加分詞：膝／knee 3、結晶／crystal 3、化膿性關節炎／septic 2（說明要排除）

### 4.3 相關程度

| 分類 | 內容 |
|---|---|
| free（config） | vital signs、monitor、IV、EKG、所有 `lab_`（含血液培養、關節液的檢驗，前提是 M3 擋住還沒穿刺的情況） |
| p1 focused | 病史：cc、ros.fever、hpi.onset、ros.cough、ros.dyspnea、ros.chest_pain、ros.abdominal_pain、ros.nausea_vomiting、ros.diarrhea、ros.urinary、ros.headache、ros.rash_itch、ros.joint_pain（新）、hpi.joint_pain、events.admission、events.recent_procedure、allergy；理學檢查：full（新）、general、consciousness、gcs、heent、neuro.meningeal、lung、heart、abdomen、back.cva（新）、skin、skin.rash、wound、lines.site、foley.check、extremities.edema、extremities.calf（新）、extremities.joints（新）。理由：鐵則 3 從頭到腳、鐵則 4 的 7D 都是找發燒原因的快速評估 |
| p2 focused | 病史：p1 的全部，加 pmh.gout（新）、meds、meds.anticoagulant；理學檢查：extremities.joints，以及 p1 的其他理學檢查（同一次床邊檢查；避免「從頭到腳」同一則訊息裡關節之後的項目被算成延誤）；醫囑：consult_rheum、nurse_continue_current（回答護理師開場的問題，p1 也列） |
| relevant（病例） | 病史：pmh、pmh.cardiac、pmh.renal、pmh.hypertension、meds、meds.recent_change、baseline.function、ros.appetite；理學檢查：neuro、volume_status；醫囑：img_cxr、img_dvt_sono、img_knee_xray（新）、consult_id；evaluation 裡出現的醫囑自動算 |
| 刻意放的「不急」 | 家族史、社會史、手術史、最後進食、飲食、透析相關、腹部超音波、腹部 CT、腦部 CT、腰椎穿刺、「等一下」 |

### 4.4 標準解法和分數（用步驟表算）

2026-12-12 去掉支線後重算。拿掉和改成建議的步驟本來就是 0 分或額外加分，所以滿分不變。

**標準解法（PGY、R）**

| # | 輸入 | 階段 | 延誤 | 得分 |
|---|---|---|---|---|
| 1 | 量 vital signs，問哪裡不舒服、咳嗽、喘、拉肚子、小便、關節痛 | p1 | 0（free、focused） | s_ask_diarrhea +2 |
| 2 | 聽肺、看點滴的地方、看薦骨有沒有壓傷、看小腿、檢查關節（或一句「全身理學檢查」） | p1 → p2 | 0（focused） | s_find_joint 15、p1 first_bonus 5；加分 +2 × 4 |
| 3 | 血液培養兩套、CBC、CRP；右膝關節穿刺，關節液送細胞數、Gram stain 和培養、結晶；膝 X 光 | p2 | 0（同一則訊息有第一優先） | s_blood_culture 10、s_cbc 0、s_arthrocentesis 20、p2 first_bonus 5、s_jf_cell 5、s_jf_gram_culture 15、s_jf_crystal 10、s_knee_xray 5 |
| 4 | 問用藥、acetaminophen、冰敷（這期間 Gram stain、結晶回來） | p2 → p3 | 0 | s_ask_meds 0；加分 +2 × 2 |
| 5 | prednisolone 30 mg PO qd → 好轉 | p3 | 0 | s_anti_inflammatory 15 |
| 6 | 結束 → 診斷：右膝急性 CPP 結晶關節炎（假性痛風），化膿性關節炎等培養排除 | p3 | | 診斷 15、加分詞 +8 |

| 層級 | 滿分 | 標準解法 | 百分比 | 另有加分 |
|---|---|---|---|---|
| PGY、R | p1 15 + 5、p2 20 + 5、血液培養 10、Gram stain 和培養 15、結晶 10、細胞數 5、消炎 15、膝 X 光 5、CBC 0、問用藥 0、診斷 15 = **120** | 120 | **100%** | 14（建議 7 項 × 2）+ 8（診斷加分詞）= 22 |
| Clerk | 120 − 5（膝 X 光改建議）= **115** | 115 | **100%** | 14 + 5（膝 X 光）+ 8 = 27 |

**只做核心**（沒有空等、沒有被追問主線以外的事）：檢查關節 → 血液培養、CBC、關節穿刺＋三項關節液檢查、膝 X 光 → 問用藥 → prednisolone → 結束 → 診斷。三個層級都是 100%、加分只有診斷的。

**常見錯誤的分數（PGY）**

| 做法 | 結果 | 分數 |
|---|---|---|
| 開場就換 Tazocin（自己一則訊息），其他都照標準 | x_escalate_broad −10、o_bcx −5、o_tap −5，第一階段有延誤、沒有 first_bonus −5 → 待加強 | 95／120（79%） |
| 標準流程，但用 Voren 代替類固醇（穿刺之後才給） | x_nsaid −10，s_anti_inflammatory 沒做到 −15 → 待加強 | 95／120（79%） |
| 標準流程，但開 colchicine（藥局反問後堅持），再給 prednisolone | x_colchicine −10 → 待加強 | 110／120（92%） |
| 標準流程，但關節液沒送 Gram stain 和培養 | s_jf_gram_culture critical → 未通過（報告不會回來，不會進階段 3、也不會好轉；沒離開階段 2，first_bonus 也沒有） | 100／120（83%），未通過 |
| 從沒檢查膝蓋，給 acetaminophen 就結束 | 結束時 s_find_joint major、s_jf_gram_culture critical 等沒做 → 未通過 | 只剩診斷和做過的檢驗 |

---

## 5. 劑量表（確認點 A）

本例 CrCl ≈ 27 mL/min（Cockcroft-Gault），eGFR ≈ 41（CKD-EPI 2021）；52 kg。

| 藥 | 劑量 | 途徑 | 速度（高風險藥） | 院內規格 | 腎功能調整 | 台灣依據 | 國際依據 | Clerk 的預設劑量 |
|---|---|---|---|---|---|---|---|---|
| prednisolone（新醫囑） | **30 mg qd**（接受 20–50 mg/天）；症狀改善後 10–14 天內減量 | PO | — | 5 mg/錠（待確認） | 不需要（Voulgari 2024） | **沒有書面出處** | Voulgari 2024：prednisone 30–50 mg/天，減量 10–14 天；COLCHICORT：prednisone 30 mg；EULAR 2011：短期減量（沒有劑量） | 30 mg PO |
| methylprednisolone | 20–40 mg qd（等於 prednisolone 25–50 mg） | IV | — | 40 mg/vial（待確認） | 不需要 | 沒有書面出處 | Voulgari 2024：不能口服時用等量注射劑 | 不用（class_map 指到 prednisolone） |
| triamcinolone acetonide（新醫囑，關節內） | **40 mg** 右膝關節內（接受 40–80 mg），**Gram stain 陰性後** | 關節內（**新途徑 IA，M4**） | — | 40 mg/mL × 1 mL（待確認，台灣品項名待查） | 不需要 | 沒有書面出處 | Voulgari 2024：膝、肩 40–80 mg，排除化膿性關節炎後才注射；EULAR 2011：抽液加關節內長效類固醇 | 40 mg（Clerk 寫「關節內打類固醇」時） |
| colchicine（新醫囑，**本例禁忌**） | 一般急性 CPP：0.5 mg 一天最多 3–4 次，可加首劑 1 mg（EULAR 2011，Cowley 2023 轉述）；COLCHICORT：1.5 mg → 1 mg（eGFR > 30 才收案）。**本例**：CrCl < 30 + clarithromycin → 禁忌 | PO | — | 0.5 mg/錠（北醫附醫通告） | CrCl < 30：治療療程兩週內不重複（COLCRYS 2.5）；併用強效 CYP3A4／P-gp 抑制劑 + 腎功能不全 → 禁忌（COLCRYS 4） | 北醫附醫通告 109.11（食藥署）：依腎功能調整；併用 CYP3A4／P-gp 抑制劑審慎，14 天內用過也要調整 | COLCRYS 仿單第 4 節；Voulgari 2024；Hung 2005 | 不設（開了會被藥局反問） |
| diclofenac（Voren，新醫囑，**本例不適合**） | 75 mg IM（台灣病房常見的「打一支 Voren」）**劑量沒有出處，formulary 留空** | IM、PO | — | 75 mg/3 mL/amp（待確認） | CKD 避免 | 沒有書面出處 | Voulgari 2024（心衰竭、CKD 是禁忌） | 不設 |
| naproxen、ibuprofen、celecoxib、etoricoxib、ketorolac | 本例都不給；劑量 formulary 留空（沒有出處） | PO（ketorolac IV） | — | — | — | 沒有 | 同上 | 不設 |
| acetaminophen | 500 mg q6h PRN（接受 500–1000 mg）；每日上限**待找出處**（仿單 4 g；高齡常用 ≤ 3 g） | PO | — | 500 mg/錠（Scanol，待確認） | 不需要 | **沒有書面出處**（台灣仿單待找） | 沒有找 | 500 mg PO |
| ceftriaxone（已在用） | 2 g q24h，第 5 天，繼續 | IV | — | 1 g/vial（待確認） | 不需要 | 台灣肺炎指引 2019（只讀到摘要） | — | 不設（重開會問「要另外加嗎」） |
| clarithromycin（已在用） | 250 mg q12h（CrCl < 30 減半），繼續 | PO | — | 250／500 mg/錠（待確認） | CrCl < 30 減半（仿單，**沒有下載**） | 同上 | 仿單（未下載） | 不設 |
| vancomycin（中性） | 負荷 20–25 mg/kg（52 kg → 1 g），之後依血中濃度 | IV | **至少 1 小時**（1 g 跑 1 小時以上）；R 要不要寫速度待確認 | 500 mg/vial（待確認） | CrCl 27：依濃度調間隔 | 沒有 | ASHP/IDSA 2020 vancomycin 共識（**沒有下載**） | 1 g IV |
| Tazocin、meropenem、cefepime（誘答） | 劑量不判斷（開了就是不適當）；formulary 留空 | IV | — | — | — | — | — | Tazocin（Clerk「廣效抗生素」） |

formulary.json 要補的：prednisolone、triamcinolone、colchicine 的劑量附上表的 source；NSAID、acetaminophen、vancomycin 沒有本地出處的先留空（validate_case.py 會提醒）。formulary 是共用檔案，列在 progress.md。
