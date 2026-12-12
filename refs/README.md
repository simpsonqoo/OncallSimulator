# 參考資料

用來核對病例的劑量和流程。依主題分資料夾，跟病例不是一對一（例如 ACLS 給兩個病例用）。

| 資料夾 | 檔案 | 用在 |
|---|---|---|
| hyperkalemia/ | UKKA_急性高血鉀治療指引_2026-07.pdf（UK Kidney Association，2026 年 7 月更新，180 頁） | hyperk_ckd4 |
| hyperkalemia/ | 臺大醫院_高血鉀的藥物治療_2025-06.pdf（臺大醫院健康電子報 211 期，藥劑部藥師撰寫）：台灣常用 RI 8 U + 50% glucose 40 mL；Kalimate（加利美粉）；Lokelma 2024-06 上市、無健保給付 | hyperk_ckd4（台灣劑量的依據） |
| hyperkalemia/ | 臺灣藥學雜誌_低血鉀症與高血鉀症_25卷4期.pdf（台灣藥學會《臺灣藥學雜誌》第 25 卷第 4 期／101 期，竹山秀傳醫院藥劑科劉秀雯、葉柏顯、李宗穎、醫師蔡鴻義）。表三：calcium 1 g 靜脈注射 5–10 分鐘以上；RI 5–10 U；D50W 50 mL；albuterol 10–20 mg neb。來源 https://www.taiwan-pharma.org.tw/magazine/101/082-086.pdf | hyperk_ckd4（calcium 1 amp 的台灣依據）。表三沒有寫是哪一種鈣鹽；年代較早 |
| hyperkalemia/ | Kalimate散_PMDA添付文書.pdf（日本原廠仿單）：PO 一天 15–30 g 分 2–3 次；PR 每次 30 g | hyperk_ckd4（Kalimate 劑量）。台灣仿單還沒找到，找到後替換 |
| history_physical/ | README.md：問法的依據（Open RN 開放教科書、UKKA、食藥署、臺大醫院），附網址和摘錄 | lexicon 的病史、理學檢查問法 |
| obstructive_pyelonephritis/ | README.md（SSC 2021、EAU、IDSA cUTI／AMR 摘錄）；臺大醫院〈敗血症：與時間賽跑的生存戰〉2026-07；長庚醫院抗生素敏感性統計 2022；台灣感染症醫學會泌尿道感染指引（JMII 2000，年代早）；Chao 2023 台灣 ESBL 回顧（CC BY） | fever_obstructive_pyelo |
| febrile_neutropenia/ | README.md（IDSA 2010、ASCO/IDSA 2018、SSC 2021、ESMO 摘錄）；FDA 仿單 cefepime、pip/tazo、meropenem；臺北榮總〈低嗜中性球病人合併發燒〉；慈濟醫學雜誌 2011 東台灣 FN 菌血症 | febrile_neutropenia |
| cppd/ | README.md（EULAR 2011、BSR 2006 等摘錄）；2023 ACR/EULAR CPPD 分類標準；Colcrys 仿單；北醫附醫 colchicine 藥品安全資訊（轉述食藥署）；Voulgari 2024 CPPD 治療（CC BY 全文）；SSC 2021 全文 | cppd_pseudogout |
| adrenal_crisis/ | README.md；臺北市立聯合醫院藥訊（hydrocortisone 100 mg IV、之後 200 mg/day）；舒爾體爽 100 mg 台灣仿單；SfE 腎上腺危象與 AI 指引；UCLH 單張（圖片檔，內容未核對）；ESE/ES 2024 GC-induced AI 指引全文；SSC 2021 全文 | adrenal_crisis_steroid |

## 預計需要（還沒下載）

| 主題 | 用在 | 候選來源 |
|---|---|---|
| ACLS | vf_arrest、hemorrhagic_shock_asystole、tension_ptx_post_cvp | AHA ACLS 指引（全文需付費，只有重點摘要免費）、Resuscitation Council UK ALS 指引（免費） |
| Anaphylaxis | anaphylaxis_antibiotic | Resuscitation Council UK 過敏性休克指引（免費） |
| UGIB／靜脈曲張出血 | ugib_cirrhosis | Baveno VII 共識、AASLD 指引 |
| 肺水腫／透析 | hd_flash_pulmonary_edema | ESC 心衰竭指引 |
| Cryptococcal meningitis | crypto_meningitis | WHO 2022 指引、IDSA 指引 |
| 台灣藥品規格 | 所有病例 | 你們醫院的藥典（D50W 等安瓿規格、商品名） |
