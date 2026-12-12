# 圖片來源與授權

所有圖片都來自 Wikimedia Commons，下載日期是 2026-12-12。
CC BY 與 CC BY-SA 的圖片，公開使用時必須標示作者和授權。
CC BY-SA 的圖片如果經過修改（例如裁切、去掉標註、合併），修改後的版本也必須用相同授權釋出。
全部轉成 WebP（照片品質 90），用 Python Pillow 轉換（和 hyperk_ckd4 相同的格式設定）。檔名不透露內容（docs/decisions.md 2026-12-12）。

## fever_obstructive_pyelo 病例

| 檔案 | 用途 | 原始檔 | 作者 | 授權 | 修改 |
|---|---|---|---|---|---|
| us_1.webp | 腎臟超音波、床邊超音波（阻塞時）：左半是右腎矢狀切面（中度水腎），右半是右腎下段和擴張的近端輸尿管（彩色都卜勒） | 左：[Ultrasound of right kidney moderate hydronephrosis.jpg](https://commons.wikimedia.org/wiki/File:Ultrasound_of_right_kidney_moderate_hydronephrosis.jpg)；右：[Ultrasound images of right kidney and hydroureter.jpg](https://commons.wikimedia.org/wiki/File:Ultrasound_images_of_right_kidney_and_hydroureter.jpg) | Cerevisae | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 兩張並排合成一張（高 1100 px）；去掉原作者加的英文教學標註（「Dilated calyx」「Kidney」「Hydroureter」「Sagittal section」和指示線），用旁邊的影像紋理覆蓋，看得出少許修補痕跡（右半彩色都卜勒框線有兩處斷開）；保留機器本身的「RT KIDNEY」「RT URETER」；轉成 WebP |
| ct_1.webp | 腹部 CT（阻塞時）：冠狀切面，有打顯影劑（門脈期），右側近端輸尿管結石合併水腎、輸尿管擴張 | [Proximaler Harnleiterstein 87M - CT coronar KM pv - 001.jpg](https://commons.wikimedia.org/wiki/File:Proximaler_Harnleiterstein_87M_-_CT_coronar_KM_pv_-_001.jpg) | Hellerhoff | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 轉成灰階 WebP（原尺寸 1491 × 1597） |
| ekg_1.webp | S0（HR 112）、C1（HR 118）的 EKG：sinus tachycardia，量起來約 115（R-R 0.52 秒） | [Sinustachycardia (CardioNetworks ECGpedia).jpg](https://commons.wikimedia.org/wiki/File:Sinustachycardia_(CardioNetworks_ECGpedia).jpg) | CardioNetworks: Drj | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | 縮小到寬 2000 px；轉成 WebP |
| ekg_2.webp | S2（HR 124）、A2（HR 122）的 EKG：sinus tachycardia 125 bpm | [ECG Sinus Tachycardia 125 bpm.jpg](https://commons.wikimedia.org/wiki/File:ECG_Sinus_Tachycardia_125_bpm.jpg) | Ewingdo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 轉成 WebP |
| ekg_3.webp | S3、C2、S3＋norepinephrine（HR 132）的 EKG：sinus tachycardia 132 bpm | [ECG Sinus Tachycardia 132 bpm.jpg](https://commons.wikimedia.org/wiki/File:ECG_Sinus_Tachycardia_132_bpm.jpg) | Ewingdo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | 轉成 WebP |
| cxr_1.webp | 胸部 X 光（正常 PA） | [Chest Xray PA 3-8-2010.png](https://commons.wikimedia.org/wiki/File:Chest_Xray_PA_3-8-2010.png) | Stillwaterising | CC0 | 縮小到寬 1600 px；轉成灰階 WebP |

沒有圖、只有文字報告的：KUB（Commons 找不到右側近端輸尿管結石的 KUB）；EKG 的 S1（104）、沒輸液（120）、失敗（140）、S4（94）；引流後的超音波、CT、KUB；膀胱掃描、心臟超音波和其他陰性檢查。

## 和病例不完全吻合的地方

- **us_1.webp**：原作者沒有寫病人年齡、性別，兩張是否同一個病人也不確定。圖上看不到結石，所以報告寫「往下被腸氣擋住，看不到阻塞的原因」（劇本原本寫看得到 9 mm 結石，見 review.md 待確認）。
- **ct_1.webp**：原始病人是 87 歲男性，這個切面看不出性別。有打顯影劑（病人有急性腎損傷，劇本原本「不打或有打都一樣」）；結石估計約 6–7 mm（劇本 9 × 7 mm），報告改成約 7 mm、L3–L4。看不出明顯的腎周脂肪浸潤和腎臟腫大，報告不寫。右下腹有腸繫膜鈣化淋巴結（原檔說明有寫），報告列為附帶發現。
- **ekg_1.webp**：原檔沒有年齡、性別。量起來 HR 約 115，S0 的 vital signs 是 112、C1 是 118，報告寫「約 115」。
- **ekg_2.webp**：原始病人是 29 歲女性，胸前導程電壓偏高（年輕人常見），報告寫「胸前導程電壓偏高」。76 歲女性比較少見。
- **ekg_3.webp**：原始病人 33 歲，性別沒有寫。
- **cxr_1.webp**：原作者沒有寫年齡、性別，看起來是年輕、體型偏瘦的成人，沒有乳房陰影，不像 76 歲女性。病房夜間通常照床邊 AP，這張是站立 PA。
