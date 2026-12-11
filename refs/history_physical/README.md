# 病史與理學檢查問法的依據

用在 lexicon/history_topics.json、exam_topics.json 的 `questions`。只用指引和教科書，不用期刊。查詢日期：2026-12-11。

## 讀得到、可以用的

| 代號 | 來源 | 網址 | 用在 |
|---|---|---|---|
| openrn | Open RN《Nursing Skills》（Chippewa Valley Technical College／WTCS，開放教科書，LibreTexts 版標 CC BY-SA 4.0）。原站 wtcs.pressbooks.pub 擋自動讀取，用 LibreTexts 鏡像 | https://med.libretexts.org/Bookshelves/Nursing/Nursing_Skills_(OpenRN) | 病史、理學檢查 |
| ukka | UKKA 高血鉀指引 2026-07（已在 refs/hyperkalemia/）：Guideline 13.1（p.63）、p.36 加重高血鉀的藥物表、p.129 高血鉀原因表 | refs/hyperkalemia/UKKA_急性高血鉀治療指引_2026-07.pdf | 用藥、升鉀藥物、飲食、症狀 |
| tw_fda | 衛福部食藥署〈高血壓患者吃低鈉鹽可以預防惡化，這是真的嗎？〉，2022-07-19 發布 | https://www.fda.gov.tw/tc/newsContent.aspx?cid=5049&id=28116 | 低鈉鹽（台灣） |
| tw_ntuh_na | 臺大醫院健康電子報 2022-02〈低鈉飲食〉，營養室詹貽婷營養師 | https://epaper.ntuh.gov.tw/health/202202/health_1.html | 低鈉鹽、美味鹽、薄鹽醬油（台灣） |

## 讀不到的（之後可以請你手動下載）

- Walker, Hall, Hurst《Clinical Methods》3rd ed.（NCBI Bookshelf NBK201）：NCBI 和 Europe PMC 都擋自動讀取
- 臺大醫院〈慢性腎臟病飲食〉PDF、台灣腎臟醫學會健康管理手冊 PDF：字型編碼讀不出中文，或檔案太大
- 衛福部南投醫院〈血液透析病患低鉀飲食衛教〉：網站連不上
- 沒有找到可以直接讀的台灣中文問診教科書。中文問法是把上面的英文題目翻成台灣臨床用語，口語和縮寫（例如「SOB」「PMH」）沒有書面出處，會標成「台灣臨床口語」，請你審核

## 各主題的依據（摘錄）

### 病史

- **主訴、現病史**：openrn 2.5「Please tell me what brought you in today.」「Can you tell me how long this has been going on?」；用 PQRSTU，例如「Onset – When did the pain start?」（9.3）
- **過去病史、手術史**：openrn 2.6「Tell me about any chronic illnesses you currently have…」「Tell me about any acute illnesses or surgeries that you have experienced.」
- **用藥**：openrn 2.6「What are your current medications, including prescriptions, over-the-counter medications, vitamins, and herbal supplements…」；ukka 13.1「Ask about current medication, recent changes and use of over the counter medications.」
- **過敏**：openrn 2.6「Do you have any allergies to medications, food, latex, or other items?」「If yes, what is your reaction?」
- **家族史**：openrn 2.7「Tell me about the health of your blood relatives.」
- **社會史**：openrn 2.8（菸、酒、物質使用；這段是摘要，不是逐字）
- **飲食、最後進食**：openrn 9.3「Do you pay attention to salt in your diet?」；2.8「What have you eaten in the last 24 hours?」（摘要）。**最後進食的依據偏弱**，SAMPLE 病史（ATLS）還沒查到可讀的版本
- **胸痛**：openrn 9.3「Have you had any pain or pressure in your chest, neck, or arm?」
- **喘**：openrn 10.3「Have you had any feelings of breathlessness (dyspnea)?」「Are you having any shortness of breath now?」；9.3 端坐呼吸、夜間陣發性呼吸困難
- **心悸**：openrn 9.3「…your heart feels as if it is racing or "fluttering"…」「…as if your heart "skips" a beat?」
- **無力、發麻**：openrn 6.10「…headache, dizziness, weakness, numbness, tingling…」；ukka 13.1「Muscle weakness and/or paraesthesiae may occur in severe cases」
- **噁心嘔吐、腹瀉**：openrn 12.3「Have you had any issues with nausea, vomiting…」「How many episodes of diarrhea have you had in the past 24 hours?」；ukka 13.1 把腹瀉、嘔吐列為 AKI 的誘因
- **尿量**：openrn 12.3 只把「<30mL urine/hour」列為危急徵象，沒有問診題；ukka 13.1 要問腎臟病史和 AKI 誘因
- **發燒**：openrn 10.3「…fever, chills, or night sweats?」
- **升鉀藥物**：ukka p.36：trimethoprim／co-trimoxazole、保鉀利尿劑、鉀片、NSAIDs、非選擇性 β 阻斷劑、salt substitutes、digoxin toxicity；p.129 加上草藥；tw_fda：保鉀型利尿劑、ACEI 等藥物加上低鈉鹽可能造成高血鉀
- **高鉀飲食**：tw_fda「市售低鈉鹽是用氯化鉀取代氯化鈉…罹患腎臟疾病之病人…不建議食用低鈉鹽」；tw_ntuh_na「市售低鈉鹽、美味鹽、薄鹽醬油等…皆以氯化鉀取代一部分氯化鈉，慢性腎臟病患者…不建議使用」。**高鉀水果清單還沒有可讀的台灣來源**

### 理學檢查

- **一般外觀**：openrn 1.1「appearance, posture, gait, verbal communication, nonverbal communication, and behaviors」
- **GCS**：openrn 6.4「eye opening, verbal response, and motor response」（各項分數只在圖裡，沒讀到）
- **肌力**：openrn 6.7（沒有 0–5 分級）
- **感覺**：openrn 6.6（light touch、pinprick）
- **反射**：openrn 6.9（0 到 4+，2+ 正常）
- **心音**：openrn 9.3（S1、S2、murmur、S3、S4）
- **呼吸音**：openrn 10.3（vesicular、crackles／rales、wheezes、stridor、pleural rub）
- **腹部**：openrn 12.3（inspection、bowel sounds、palpation、tenderness、guarding、rebound）
- **水腫**：openrn 14.4（pitting，1+ 到 4+）
- **容積狀態**：openrn 12.3「dry skin, dry mucous membranes, or sunken eyes」；14.4 skin turgor 不可靠；9.3 JVD
- **皮膚**：openrn 14.4（顏色、溫度、濕度、diaphoretic）
