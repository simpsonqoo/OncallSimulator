# hyperk_ckd4：夜班危急值，CKD 病人 K 7.1

**編號**：01
**狀態**：case.json 已完成（draft），等你審核 review.md
**原始文件**：Severe Hyperkalemia 處置流程紀錄（2026-12-07）。原始文件還在 claude.ai 專案，下載後放到 source/
**劑量依據**：refs/hyperkalemia/UKKA_急性高血鉀治療指引_2026-07.pdf

## 檔案

| 位置 | 內容 |
|---|---|
| case.json | 病例檔，通過 tools/validate_case.py 檢查 |
| review.md | 數值、劑量、分數、圖片的審核清單 |
| images/ | 6 張圖，來源與授權見 images/CREDITS.md |
| source/ | 空的，等原始文件 |

## 待辦

- teaching_1.webp（debrief 教學圖）還沒接上回饋畫面
- furosemide 的劑量範圍：formulary 補上來源後再加
- 惡化後再做 EKG，報告仍是初始的「Sinus tachycardia，HR 108」，跟 HR 42 對不上（review.md 第 9 節）

已決定：審核項目依台灣臨床（review.md 第 0 節）；院內規格先用台灣常見規格 D50W 一支 20 mL、Kalimate 一包 5 g（2026-12-11）；ekg_4.webp 不接上（心跳約 150，跟惡化時的 HR 42 不符）
