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

- 原文件那張 EKG 圖如果拿得到，可以取代 images/ekg_initial_k7.jpg
- 要不要接上 ekg_severe_prearrest.jpg：需要新增 hyperk_severe 狀態
- teaching_hyperk_ecg_diagram.png 要等 debrief 頁面做好再接
- 審核項目已依台灣臨床決定（review.md 第 0 節），剩院內規格：D50W 一支幾 mL、Kalimate 一包幾 g
- furosemide 的劑量範圍：formulary 補上來源後再加
