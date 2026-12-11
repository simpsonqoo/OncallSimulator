# tension_ptx_post_cvp

**狀態**：等待原始文件
**編號**：06（對外顯示「病例 06」）
**原始文件**：Tension Pneumothorax 案例紀錄（CVP 置放後）

## 資料夾內容

| 位置 | 放什麼 |
|---|---|
| source/ | 原始文件（從 claude.ai 專案下載後放這裡） |
| case.json | 病例檔，從 cases/_template/case.json 複製開始 |
| review.md | 轉換時補上或修改的內容，給你逐項確認 |
| images/ | 病例用到的圖片，加上 CREDITS.md 記錄來源和授權 |

## 已知重點（來自之前的討論，拿到原文件後再核對）

- CVP 置放後突然喘、低血壓 → 臨床診斷 → 立即針刺減壓 → chest tube
- 等 CXR 會轉 PEA（時間觸發）

## 預計需要的圖片

- CXR：tension pneumothorax
- （選配）CXR：放 chest tube 後

## 會用到的共用模組

- 一般病房模組
- ACLS 模組（轉 PEA 時）

## 可能缺的資料

- 病程轉折的時間點
