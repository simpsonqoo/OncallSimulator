# ugib_cirrhosis

**狀態**：等待原始文件
**編號**：05（對外顯示「病例 05」）
**原始文件**：肝硬化病人急性上消化道出血（Upper GI Bleeding）標準處置流程

## 資料夾內容

| 位置 | 放什麼 |
|---|---|
| source/ | 原始文件（從 claude.ai 專案下載後放這裡） |
| case.json | 病例檔，從 cases/_template/case.json 複製開始 |
| review.md | 轉換時補上或修改的內容，給你逐項確認 |
| images/ | 病例用到的圖片，加上 CREDITS.md 記錄來源和授權 |

## 已知重點（來自之前的討論，拿到原文件後再核對）

- 兩條大 IV、輸血門檻、PPI、octreotide/terlipressin、預防性抗生素、緊急內視鏡
- 誘答：「可以開止瀉藥嗎」；tranexamic acid 是陷阱

## 預計需要的圖片

- （選配）內視鏡畫面

## 會用到的共用模組

- 一般病房模組
- 輸血模組

## 可能缺的資料

- Hb 變化、輸血後數值要前後一致
