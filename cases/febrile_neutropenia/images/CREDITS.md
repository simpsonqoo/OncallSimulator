# 圖片來源與授權

下載日期 2026-12-12。檔名不透露內容（docs/decisions.md 2026-12-12）。

| 檔案 | 用途 | 原始檔 | 作者 | 授權 | 修改 |
|---|---|---|---|---|---|
| cxr_1.webp | 胸部 X 光（正面）：右前胸 Port-A，肺野清楚 | Indiana University Chest X-ray Collection，報告編號 CXR2093，影像 2093_IM-0723-1001（NIH Open-i，https://openi.nlm.nih.gov/ ） | Kohli MD, Rosenman M（Indiana University） | [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/) | 只轉成 WebP（品質 90），尺寸、內容、對比都沒有改 |

- **NC（非商業）、ND（禁止改作）**：不能用在商業用途；不要裁切、加標註或調對比後再公開。只轉檔案格式是授權第 2(a)(4) 條允許的技術性修改
- 授權是從 Open-i 上同一個資料集的另一筆（CXR3944）讀到的。下載當時 Open-i 在維護，CXR2093 的頁面沒有直接看到；影像檔從 Hugging Face 的鏡像下載（datasets/sasi2004/chest-xrays-indiana-university）。**Open-i 恢復後要再核對一次**
- 原始報告：「The lungs are clear. The cardiomediastinal silhouette is within normal limits. A right-sided Mediport catheter is noted. No pleural effusion is identified.」「No focal lung infiltrates.」

## 和病例不完全吻合的地方

- 原始資料沒有寫年齡、性別。圖上看不出明顯的乳房陰影
- 圖上的 Port-A **沒有接 Huber 針**，病例設定是有接針在打點滴。報告沒有提接針
- 圖上有心電圖導線（病人可能接著 monitor），病例開場沒有接 monitor
- 導管尖端在上腔靜脈下段、靠近右心房交界，是照圖寫的（原始報告沒有寫尖端位置）

## 找過但沒用的圖

| 圖 | 為什麼不用 |
|---|---|
| Commons：X-ray of port-a-cath in azygos vein - anteroposterior.jpg（CC0） | Port 在左胸，導管尖端在 azygos vein（位置異常），66 歲男性 |
| Commons：Portkatheter Röntgen.JPG（CC BY-SA 3.0） | 只有 495 × 560；有肺結節、上腹部有支架 |
| Indiana CXR3944 | 報告寫肺野清楚、尖端在 SVC 中段，但右上肺看起來有一塊淡淡的白影，會被當成肺炎 |
