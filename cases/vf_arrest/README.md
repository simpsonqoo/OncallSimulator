# vf_arrest

**狀態**：等待原始文件
**編號**：07（對外顯示「病例 07」）
**原始文件**：VF 心跳停止 ACLS 處置紀錄

## 資料夾內容

| 位置 | 放什麼 |
|---|---|
| source/ | 原始文件（從 claude.ai 專案下載後放這裡） |
| case.json | 病例檔，從 cases/_template/case.json 複製開始 |
| review.md | 轉換時補上或修改的內容，給你逐項確認 |
| images/ | 病例用到的圖片，加上 CREDITS.md 記錄來源和授權 |

## 已知重點（來自之前的討論，拿到原文件後再核對）

- shock → CPR 2 分鐘 → 節律檢查 → epinephrine 每 3–5 分鐘 → amiodarone
- 第 3 次電擊加 amiodarone 後 ROSC
- epinephrine 間隔太短會被提醒

## 預計需要的圖片

- rhythm strip：VF
- EKG：ROSC 後

## 會用到的共用模組

- ACLS 模組

## 可能缺的資料

- ROSC 後的處置要做到哪裡
