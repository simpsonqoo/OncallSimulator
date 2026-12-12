# 阻塞性腎盂腎炎、敗血症（病房發燒）的依據

用在 cases/fever_obstructive_pyelo。查詢日期：2026-12-12。

原則：台灣書面依據優先，國際指引也算對；兩者不同時都列。找不到台灣書面出處的標「沒有書面出處」。

## 這個資料夾裡的檔案

| 檔案 | 來源 | 授權／備註 | 用在 |
|---|---|---|---|
| 臺大醫院_敗血症與時間賽跑的生存戰_2026-07.pdf | 臺大醫院健康電子報 2026 年 7 月 224 期，內科部主治醫師黃于珊。https://epaper.ntuh.gov.tw/health/202607/PDF/敗血症_與時間賽跑的生存戰.pdf | 公開衛教文章（同 hyperkalemia/ 的臺大電子報做法）。PDF 的中文用 pdftotext 讀不出來，要轉成圖看 | 台灣：敗血症警訊（體溫 >38 或 <36、心跳 >90、呼吸 >20、意識改變、尿量減少、血糖異常）、高風險族群（65 歲以上、糖尿病、留置管路）；治療「盡快投予抗生素、給予點滴輸液、進行血液培養和感染部位的培養、視情況使用升壓藥物」。**沒有寫抗生素時限、劑量** |
| 長庚醫院_抗生素敏感性統計_2022.pdf | 林口長庚紀念醫院檢驗醫學部微生物組、感染管制委員會〈抗生素敏感性試驗 2022 年報〉。https://www1.cgmh.org.tw/intr/intr2/c3920/pdf/2022suspt_lnk.pdf | 醫院公開的年報 | 台灣的抗藥性現況（見下方摘錄）。只代表單一醫學中心 |
| 台灣感染症醫學會_泌尿道感染抗生素治療指引_JMII2000.pdf | Infectious Diseases Society of the Republic of China 等〈Guidelines for antimicrobial therapy of urinary tract infections in Taiwan〉J Microbiol Immunol Infect 2000;33:271-272。疾管署「抗微生物製劑使用指引」頁面掛的連結：https://www.cdc.gov.tw/Uploads/2bd37b5b-5a36-4204-8b60-841e17c966e0.pdf | 疾管署網站公開 | 台灣唯一找得到的泌尿道感染治療指引，**2000 年，太舊**：複雜性腎盂腎炎首選 1、2 代頭孢＋/− aminoglycoside；替代 3、4 代頭孢、pip-tazo、imipenem/meropenem。沒有 ESBL、沒有劑量。只當歷史背景，不當劑量依據 |
| Chao2023_台灣ESBL流行病學回顧_FrontMicrobiol.pdf | Chao CM, Lai CC, Yu WL. Epidemiology of extended-spectrum β-lactamases in Enterobacterales in Taiwan for over two decades. Front Microbiol 2023;13:1060050. doi:10.3389/fmicb.2022.1060050 | CC BY 4.0 | 台灣 ESBL 的流行病學與風險因子（見下方摘錄） |

**沒有放進來的**（版權或檔案太大，只留出處和摘錄）：EAU 指引、SSC 2021、IDSA 指引、藥品仿單、教材 PDF。

## 摘錄

### 教材（不放進專案）

《新內科住院醫師鐵則：個案實戰指引》第 1 章「發燒：給退燒藥觀察之前」（合記圖書；日本原著，約 2017 年）。使用者提供的 PDF 共 11 頁。
- 鐵則 1：意識障礙、收縮壓 ≤ 100、呼吸 ≥ 22 → 要懷疑敗血症（qSOFA）。「即便血壓沒有下降，只要有意識障礙或呼吸頻率增加就要懷疑敗血症」；「呼吸頻率是容易忽略的生命徵象」
- 鐵則 2「發燒患者的內科急症」表：**結石性腎盂腎炎 → 輸尿管導管置入**，緊急性「以 10 分鐘至小時為單位」
- 血液培養：「以兩套（四瓶）為原則，從不同部位的靜脈抽血」
- 鐵則 3：從頭到腳；問診「頻尿／解尿疼痛／殘尿感」對應「肋椎角敲痛／腎敲痛」；患者背景「高齡、糖尿病」；要確認「抗生素使用史」「培養史（何時？長了什麼？是否有抗藥性？）」
- 鐵則 4：院內發燒 7D（Drug、Device、DVT、CD toxin、Decubitus、CPPD、Debris）
- 鐵則 5 結尾：「推測不是感染性疾病但無法確定時，不能只給退燒藥」
- **以新指引為準的地方**：qSOFA 依 SSC 2021 不單獨當篩檢工具；JCS 改 GCS；書中 Cefotiam（Pansporin）等日本品項不用

### SSC 2021（國際：敗血症）

Evans L, et al. Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021. Crit Care Med 2021;49(11):e1063–e1143（PMID 34605781）。全文頁面擋自動讀取，以下取自 SCCM 的建議摘要頁 https://www.sccm.org/clinical-resources/guidelines/guidelines/Surviving-Sepsis-Guidelines-2021（2026-12-12 讀取）：
- 不建議用 qSOFA **單獨**當篩檢工具（相較於 SIRS、NEWS、MEWS）：「We recommend against using the quick Sequential Organ Failure Score…」Strong
- 懷疑敗血症：「we suggest measuring blood lactate」Weak, low
- 敗血症引起灌流不足或休克：「at least 30 mL/kg of IV crystalloid fluid be given within the first 3 hours of resuscitation」Weak, low
- 「we suggest using balanced crystalloids instead of normal saline」Weak, low
- 升壓劑：MAP 目標 65（Strong）；norepinephrine 第一線（Strong）；「we suggest starting vasopressors peripherally」（Weak, very low）
- 抗生素時限：可能休克或很可能敗血症「administering antimicrobials immediately, ideally within 1 hour of recognition」（Strong）；可能敗血症、沒有休克：短時間評估，感染仍懷疑時「within 3 hours from the time when sepsis was first recognized」（Weak, very low）
- MDR 高風險：「we suggest using 2 antimicrobials with gram-negative coverage for empiric treatment over 1」（Weak, very low）
- 感染源控制：「rapidly identifying or excluding a specific anatomical diagnosis of infection」並盡快處理（Best practice statement）
- 「capillary refill time to guide resuscitation as an adjunct」Weak, low
- **SCCM 摘要頁沒有「先抽血液培養再給抗生素」的條文**。這一條的依據：SSC 2016（Rhodes A, et al. Intensive Care Med 2017;43:304-377，教材的參考文獻 1）「抗生素前先做適當的培養（含血液），只要不會明顯延誤抗生素」；SSC Hour-1 bundle（Levy MM, Evans LE, Rhodes A. Crit Care Med 2018;46:997-1000）「Obtain blood cultures before administering antibiotics」。**這兩條是依記憶引用，還沒取得全文逐字核對**

### EAU 2026（國際：泌尿道結石、泌尿道感染）

EAU Guidelines on Urolithiasis, limited update March 2026，第 3.4.2 節「Management of sepsis and/or anuria in obstructed kidney」。https://d56bochluxqnz.cloudfront.net/documents/full-guideline/EAU-Guidelines-on-Urolithiasis-2026.pdf
- 「The obstructed kidney with all signs of urinary tract infection (UTI) and/or anuria is a urological emergency.」
- 減壓兩種方式：ureteral stent（DJ）或 percutaneous nephrostomy（PCN）；「ureteral stents and percutaneous nephrostomy catheters are equally effective」（LE 1b）
- 建議（皆 Strong）：「Urgently decompress the collecting system in case of sepsis with obstructing stones using percutaneous drainage or ureteral stenting.」「Delay definitive treatment of the stone until sepsis is resolved.」「Collect (again) urine for antibiogram test following decompression.」「Start antibiotics immediately (+ intensive care, if necessary).」「Re-evaluate antibiotic regimen following antibiogram findings.」
- 影像（3.3.1）：「Immediate imaging is indicated with pyrexia or a solitary kidney, and when diagnosis is uncertain.」Strong；超音波是第一線，NCCT 確認結石（Strong）；「pain relief, or any other emergency measures, should not be delayed by imaging assessments」

EAU Guidelines on Urological Infections, limited update March 2026。https://d56bochluxqnz.cloudfront.net/documents/full-guideline/EAU-Guidelines-on-Urological-Infections-2026.pdf
- 3.6.1.b：要盡快分辨有沒有阻塞性腎盂腎炎，「as the latter can rapidly lead to urosepsis」
- 3.6.1.d：有尿路結石病史等，要用超音波排除阻塞；臨床惡化時立即做 CT
- 3.6.2 建議（Strong）：UA（含白血球、紅血球、nitrite）；「Perform urine culture and antimicrobial susceptibility testing in patients with pyelonephritis.」；「Perform imaging of the urinary tract to exclude urgent urological disorders.」
- 3.6.3.b：「In patients presenting with signs of urosepsis, empiric antimicrobial coverage for ESBL-producing organisms is warranted」
- 3.7.3.a.2「Critical illness and/or urinary tract obstruction」：「A carbapenem e.g. imipenem (500mg IV every 6 hours) or meropenem (1g IV every 8 hours) is advised to cover ESBL-producing organisms and Pseudomonas aeruginosa.」培養出來後降階
- 3.7.4：「empirical treatment should cover ESBL if there is an increased likelihood of ESBL infection based on prevalence in the community, earlier urine cultures and prior antimicrobial exposure of the patient」（LE 2）
- Table 6（腎盂腎炎靜脈經驗性治療）：ceftriaxone 2 g qd（高劑量 2 g bid）；cefepime 1 g tid 或 2 g bid（高劑量 2 g tid）；pip-tazo 4.5 g tid（高劑量 4.5 g qid 延長輸注）；meropenem 1 g tid；gentamicin 6–7 mg/kg qd；amikacin 25–30 mg/kg qd
- 3.9 Urosepsis 改寫中，暫時參考 SSC 2021

### IDSA（國際：抗生素選擇）

- IDSA 2025 複雜性泌尿道感染指引（Clin Infect Dis，2025-07-17 發表）。全文沒讀到，以下取自 emDocs 的整理 https://www.emdocs.net/guideline-update-2025-idsa-management-of-complicated-uti/ ：四步驟（先看有沒有敗血症 → 抗藥性風險 → 病人因素 → 院內 antibiogram）；有敗血症時用 3/4 代頭孢、carbapenem、pip-tazo 或 FQ；**休克時選當地敏感性 ≥ 90% 的藥，敗血症沒休克 ≥ 80%**；避開「之前尿液培養已經抗藥」的藥；過去 12 個月用過 FQ 就避開 FQ；有菌血症改善中治療 7 天
- IDSA 2026 Guidance on the Treatment of Antimicrobial Resistant Gram-Negative Infections（Tamma PD, et al. Clin Infect Dis 2026-07-30, doi:10.1093/cid/ciag481）。https://www.idsociety.org/practice-guideline/amr-guidance/ ：ESBL-E 的 cUTI（含腎盂腎炎）首選 TMP-SMX、ciprofloxacin、levofloxacin（有敏感時），抗藥時用 carbapenem（或 cefepime-enmetazobactam）；**pip-tazo 只當替代，不建議用在重症或合併菌血症**；cefepime 避免；cephamycin（含 cefmetazole）不建議；「For patients who are critically ill and/or have hypoalbuminemia, imipenem or meropenem are preferred over ertapenem」；經驗性治療要看過去 12 個月的培養、過去 3 個月的抗生素使用

### 台灣的抗藥性（台灣）

林口長庚 2022 年報（本資料夾），**大腸桿菌**的敏感率（%）。手動從表格讀出，請核對原檔：

| 族群 | 株數 | ceftriaxone | cefepime | levofloxacin | pip-tazo | flomoxef | ertapenem | amikacin | cefazolin | TMP-SMX |
|---|---|---|---|---|---|---|---|---|---|---|
| 全院、所有檢體（第 3 頁） | 9519 | 72 | — | 65 | 96 | — | 99 | 100 | 39 | 58 |
| **院內感染菌株**（第 6 頁） | 358 | **40** | 40 | 54 | 90 | 84 | 96 | 99 | 26 | 41 |

對照 IDSA 2025 的門檻（敗血症 ≥ 80%、休克 ≥ 90%）：住院中發生的感染，ceftriaxone、cefepime、levofloxacin 都達不到；carbapenem 達得到。

Chao 2023 回顧（本資料夾）：
- 台灣 ESBL 盛行率隨時間上升，北部最高；社區型尿路感染分離株 13.5% 是 ESBL（北部醫學中心，Kung 2015）；院內腹腔感染的 ESBL 比例是社區的 3 倍（Lee 2012）；護理之家大腸桿菌尿液分離株 52.7% ESBL（Liu 2016）
- 風險因子：近期抗生素使用（第三代頭孢）、近期住院、院內感染、導尿管、多重共病
- 透析病人 ESBL 克雷伯菌菌血症，flomoxef 獨立相關死亡率上升（OR 3.52，Yang 2012，BMC Infect Dis 12:206）；E. cloacae ESBL 菌血症 carbapenem 治療死亡率較低（Lee 2010）

### 台灣找過但沒有用到的

- 疾管署「抗微生物製劑使用指引」頁面（https://www.cdc.gov.tw/Category/MPage/tRoRqqryZLMXy9EKnoCjsA，2023-09-15 更新）：泌尿道感染只有上面那份 2000 年的指引；「多重抗藥微生物感染」連到台灣感染症醫學會 GREAT 工作小組〈Recommendations and guidelines for the treatment of infections due to multidrug resistant organisms〉J Microbiol Immunol Infect 2022;55:359-386（http://www.idsroc.org.tw/DB/health/29.pdf），內容是 CRE、CRAB、CRPA、VRE，**沒有 ESBL 章節**
- 台灣的敗血症指引（重症醫學會、急診醫學會）：沒有找到公開全文
- 台灣的抗生素仿單（Mepem、Invanz 等）：食藥署仿單系統、國軍醫院藥品網站擋自動讀取，沒有讀到劑量
- 台灣泌尿科醫學會的結石併感染指引：沒有找到

### 劑量依據（國際仿單）

- Meropenem：Meronem SmPC（Pfizer，英國 eMC https://www.medicines.org.uk/emc/product/6731/smpc）：cUTI 500 mg 或 1 g q8h；腎功能 CrCl 26–50：一個單位劑量 q12h；10–25：半個單位劑量 q12h；<10：半個單位劑量 q24h；靜脈輸注 15–30 分鐘，≤1 g 可 5 分鐘推注
- Ertapenem：Invanz。EU SmPC：1 g IV qd，CrCl > 30 不用調整；嚴重腎功能不全資料不足、不建議使用（https://www.ema.europa.eu/en/documents/product-information/invanz-epar-product-information_en.pdf）。US label：CrCl ≤ 30 要調整劑量（500 mg qd 是 US label 2.4 節的寫法，**這次沒有讀到全文，依記憶，待核對**）
- Acetaminophen（台灣）：中國醫藥大學新竹附設醫院衛教 https://www.cmu-hch.cmu.edu.tw/NewsInfo/NewsArticle?no=5443 ：成人每次 1 錠（500 mg），必要時每 4–6 小時一次；24 小時總量不可超過 4000 mg
- 其他藥（pip-tazo、ceftriaxone、cefepime）：EAU 2026 Table 6（見上方）
- Norepinephrine、輸液量：SSC 2021。**台灣沒有書面出處**（台灣常見「NS 500 mL 快速滴注、再評估」是臨床口令）

## 敗血性休克的定義（依記憶引用，待核對）

- Singer M, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA 2016;315:801-810：敗血性休克＝足夠輸液後仍需要升壓劑維持 MAP ≥ 65 mmHg，且 lactate > 2 mmol/L。**這次沒有讀到全文，依記憶引用**（review.md 第 81 條）。用在 fever_obstructive_pyelo 的 p6 講解
