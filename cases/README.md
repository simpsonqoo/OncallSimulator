# 病例

每個病例一個資料夾，結構都一樣：

```
cases/<病例 id>/
├── case.json     病例檔（格式說明：docs/schema_case.md）
├── review.md     需要你確認的地方
├── README.md     病例摘要與狀態
├── images/       圖片和 CREDITS.md
└── source/       原始文件
```

新增病例的完整流程（含之前踩過的坑）見 docs/new_case.md。寫 case.json 時，把 `_template/case.json` 複製過去，填好 meta 的 number、chief_complaint、reveal_label、status，再執行：

```
python3 tools/validate_case.py <病例 id>
python3 tools/build_catalog.py
```

catalog.json 是自動產生的病例清單，不要手動改。

## 進度

| 編號 | 病例 id | 原始文件 | 狀態 |
|---|---|---|---|
| 01 | hyperk_ckd4 | Severe Hyperkalemia 處置流程紀錄 | case.json 已完成，**等你審核 review.md** |
| 02 | foley_obstruction_oliguria | OSCE 複習：Foley 阻塞與少尿 | 等待原始文件 |
| 03 | anaphylaxis_antibiotic | 抗生素引發過敏性休克標準處置流程紀錄 | 等待原始文件 |
| 04 | hd_flash_pulmonary_edema | 值班個案紀錄：洗腎病人 Flash Pulmonary Edema | 等待原始文件 |
| 05 | ugib_cirrhosis | 肝硬化病人急性上消化道出血標準處置流程 | 等待原始文件 |
| 06 | tension_ptx_post_cvp | Tension Pneumothorax 案例紀錄（CVP 置放後） | 等待原始文件 |
| 07 | vf_arrest | VF 心跳停止 ACLS 處置紀錄 | 等待原始文件，先做 ACLS 模組 |
| 08 | hemorrhagic_shock_asystole | Cardiac Arrest from Hemorrhagic Shock：ACLS 正確流程紀錄 | 等待原始文件，共用 ACLS 模組 |
| 09 | crypto_meningitis | Cryptococcal Meningitis 處置步驟紀錄 | 等待原始文件 |
| 10 | fever_obstructive_pyelo | 自寫劇本（依《新內科住院醫師鐵則》發燒章，source/script.md） | case.json、測試（比對器 175 題、劇本 47 份）、收尾都完成，status `draft`；**等你審核 review.md（待確認放最前面）、第 9 步試玩由你做** |
| 11 | febrile_neutropenia | 自寫劇本（同上） | case.json、測試（比對器 245 題、劇本 41 份）都完成，status `draft`；試玩先當作沒問題，**還要看 review.md 第 43–60 條** |
| 12 | cppd_pseudogout | 自寫劇本（同上） | case.json、測試（比對器 291 題、劇本 50 份）都完成，status `draft`；**等你試玩、看 review.md 第 27–42 條** |
| 13 | adrenal_crisis_steroid | 自寫劇本（同上） | 第 0–3 步完成，停在確認點 B；**下一個** |

編號就是對外顯示的「病例 XX」，不透露診斷，給了就不要改。編號順序也是轉換順序。

排序理由：先做短的病例，驗證格式能不能套到別的病例；兩個 ACLS 病例共用一個模組，所以排在一起做。
