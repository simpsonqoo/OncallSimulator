# 參考資料

用來核對病例的劑量和流程。依主題分資料夾，跟病例不是一對一（例如 ACLS 給兩個病例用）。

| 資料夾 | 檔案 | 用在 |
|---|---|---|
| hyperkalemia/ | UKKA_急性高血鉀治療指引_2026-07.pdf（UK Kidney Association，2026 年 7 月更新，180 頁） | hyperk_ckd4 |
| hyperkalemia/ | 臺大醫院_高血鉀的藥物治療_2025-06.pdf（臺大醫院健康電子報 211 期，藥劑部藥師撰寫）：台灣常用 RI 8 U + 50% glucose 40 mL；Kalimate（加利美粉）；Lokelma 2024-06 上市、無健保給付 | hyperk_ckd4（台灣劑量的依據） |
| hyperkalemia/ | 臺灣藥學雜誌_低血鉀症與高血鉀症_25卷4期.pdf（台灣藥學會《臺灣藥學雜誌》第 25 卷第 4 期／101 期，竹山秀傳醫院藥劑科劉秀雯、葉柏顯、李宗穎、醫師蔡鴻義）。表三：calcium 1 g 靜脈注射 5–10 分鐘以上；RI 5–10 U；D50W 50 mL；albuterol 10–20 mg neb。來源 https://www.taiwan-pharma.org.tw/magazine/101/082-086.pdf | hyperk_ckd4（calcium 1 amp 的台灣依據）。表三沒有寫是哪一種鈣鹽；年代較早 |
| hyperkalemia/ | Kalimate散_PMDA添付文書.pdf（日本原廠仿單）：PO 一天 15–30 g 分 2–3 次；PR 每次 30 g | hyperk_ckd4（Kalimate 劑量）。台灣仿單還沒找到，找到後替換 |
| history_physical/ | README.md：問法的依據（Open RN 開放教科書、UKKA、食藥署、臺大醫院），附網址和摘錄 | lexicon 的病史、理學檢查問法 |

## 預計需要（還沒下載）

| 主題 | 用在 | 候選來源 |
|---|---|---|
| ACLS | vf_arrest、hemorrhagic_shock_asystole、tension_ptx_post_cvp | AHA ACLS 指引（全文需付費，只有重點摘要免費）、Resuscitation Council UK ALS 指引（免費） |
| Anaphylaxis | anaphylaxis_antibiotic | Resuscitation Council UK 過敏性休克指引（免費） |
| UGIB／靜脈曲張出血 | ugib_cirrhosis | Baveno VII 共識、AASLD 指引 |
| 肺水腫／透析 | hd_flash_pulmonary_edema | ESC 心衰竭指引 |
| Cryptococcal meningitis | crypto_meningitis | WHO 2022 指引、IDSA 指引 |
| 台灣藥品規格 | 所有病例 | 你們醫院的藥典（D50W 等安瓿規格、商品名） |
