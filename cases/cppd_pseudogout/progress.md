# 進度：cppd_pseudogout（病例 12）

流程照 docs/new_case.md。接手的代理只靠這份、review.md、source/script.md、refs/cppd/README.md。

## 1. 做到哪一步

| 步驟 | 狀態 | 產出 |
|---|---|---|
| 0 開工前檢查 | ✅ 機制對照完成（第 2 節）；工具基準沒有跑（這次範圍不寫 case.json） | 本檔第 2 節 |
| 1 原始文件 | ✅ 作者自寫劇本（使用者 2026-12-12 決定） | source/script.md；review.md 第 3.1 節「劇本的事實」 |
| 2 依據、劑量表 | ✅（確認點 A 這次不停，待確認列在 review.md 第 1 節） | refs/cppd/（5 個檔案＋README.md）；review.md 第 5 節劑量表 |
| 3 臨床骨架 | ✅（確認點 B 這次不停） | review.md 第 4 節：階段表、escalation、決策點提問、步驟表、相關程度、標準解法分數 |
| 4–10 | 還沒開始 | |

**下一步**（2026-12-12 更新；固定要求見 docs/new_case.md「開工要求」）

主線：**住院中新發燒 → 找到右膝 → 排除化膿性關節炎 → 消炎**。

1. **先把骨架的支線去掉**（review.md 第 4 節），滿分和標準解法重算：
   - 會診風濕免疫科（s_rheum_followup）是隔天追蹤，拿掉，改中性
   - 問腹瀉（s_ask_diarrhea）從必要改成建議；看管路、壓傷、小腿、聽肺、冰敷、退燒止痛維持加分（都是找發燒原因或處理膝蓋）
   - 心衰竭、CKD、clarithromycin 只影響「選哪個消炎藥」：選錯才扣分、講解，不另外要求處理這些共病，也不要求停藥或調劑量
   - 代謝篩檢（Mg、Ca、ferritin 等）維持中性，不提示、不提問
   - 類固醇給了之後最多 2 件事就看到效果；好轉後不馬上問診斷
2. **引擎機制 M1–M6 都已經做好**（docs/review_fever_batch.md 第 5 節、engine/README.md「發燒病例需要的機制」），第 2 節「缺的」不用再做。血液培養的部位、否定的理學檢查、「等報告」也都支援了
3. 主題 ID 用共用的（decisions.md 2026-12-12「發燒病例共用的字庫 ID」）；第 4 節列的問法有些病例 10、11 已經加了，加之前先查
4. 第 4 步病人資料和數值（照劇本第 2–5 節；惡化後 gcs 要跟著變，用 `exam._by_state`）
5. 第 5 步圖片（第 5 節候選），選圖後照圖改寫膝 X 光報告
6. 第 6 步字庫（第 4 節）、第 7 步 case.json（meta.number "12"、chief_complaint「住院中新發燒 38.6°C」、reveal_label「Acute CPP crystal arthritis（pseudogout），右膝」、status draft）、第 8 步測試

環境：Windows，用 `python -X utf8`；Node 在 C:\Program Files\nodejs（bash 要先加進 PATH）。

## 2. 第 0 步：引擎機制對照

對照 engine/README.md、docs/schema_case.md，以及實際讀過的 engine/steps.js、state.js、phases.js、orders.js、answers.js、evaluation.js、dose.js、tools/validate_case.py。

### 已經有、夠用的

| 需要 | 現有機制 | 本例怎麼用 |
|---|---|---|
| 階段、第一優先、延誤額度、escalation 的 `when` | phases.js | p1、p2 urgent 額度 3；escalation `not_done` 可以寫 `exam:` 主題（state.js `isDone` 支援） |
| 階段轉換看理學檢查 | `next.when` 用 `matches` → `isDone` 支援 `exam:主題` | p1 → p2：`done: ["exam:extremities.joints"]` |
| 檢驗報告回來才換階段 | 檢驗報告本身不改狀態；**變通**：在檢驗醫囑的 `effects` 加 `{set: {"flags.jf_gram_back": true}, after_actions: N}`，N = 該檢驗的 turnaround（stat 2）。同一個到期點，效果先排程、先觸發（seq 較小），報告後出，階段轉換在每件事之後檢查 | p2 → p3：`flags_true: ["jf_gram_back"]`；結晶報告設 `jf_crystal_back` |
| 誘答 | rules 的 `offer` | Voren：「要不要先打一支 Voren？」offer `med_diclofenac`，when 寫 phase、`done: ["exam:extremities.joints"]`、`not_done` 類固醇 |
| 藥局交互作用反問 | actions 的 `confirm_required` / `if_confirmed` | colchicine |
| 處置效果 | `effects` + `after_actions`、`narrative` | acetaminophen、類固醇 |
| 不該做的事要看當下狀態 | prohibited 的 trigger 用 `matches`（支援 `flags_false`、`phase`） | x_ia_before_gram、x_steroid_before_gram |
| 順序 | evaluation.order（同一則訊息不算錯） | 培養、穿刺在新抗生素之前 |
| 病史涵蓋 | `history._covers` | 視需要 |
| 提示、決策點提問引用理學檢查 | hints.js、decision.js 都支援 `exam:` | p1 提問的 accept |
| 成功條件等效果生效 | endpoints.success | 類固醇效果 + 結晶報告 |

### 缺的（要先做引擎，列入「要合併到共用檔案的事」）

| 代號 | 缺什麼 | 為什麼本例需要 | 建議做法 | 必要性 |
|---|---|---|---|---|
| M1 | **步驟用理學檢查判斷做到**。steps.js `stepSatisfied` 的 `asked` 只查病史（`asked(st, "history", t)`），`any_done` 直接查 `st.done`，不認 `exam:` | 第一優先 s_find_joint、建議步驟 s_check_lines／pressure／calf／lung 都是理學檢查 | `satisfied_by.asked` 接受 `exam:主題`（或新增 `asked_exam`）；`any_done`/`done` 改用 `isDone` | 必要 |
| M2 | **父主題合併回答、全身理學檢查，算問過子主題**。answers.js 合併子主題時記 `merged`，但 state.js `asked()` 只看 `answered_by`、`covers`，不看 `merged`；也沒有 `exam._covers` | 「從頭到腳檢查」「四肢檢查」的答案已經講到右膝，卻不算檢查過關節，階段不會轉 | `asked()` 把 `merged` 也算進去；新增 `exam._covers`（同 history._covers）；字庫新增全身理學檢查主題 `full`，病例寫一段完整的答案並 `_covers` 所有子主題 | 必要 |
| M3 | **醫囑的前提**：沒穿刺就開關節液檢查，護理師說「還沒抽關節液喔，要先穿刺才能送」，不執行、不算一件事 | 否則沒穿刺也拿得到關節液報告 | `actions.<id>.requires: { any_done: [...], reply }`（orders.js 執行前檢查；validate_case.py 加檢查） | 必要 |
| M4 | **新途徑「關節內」**：dose.js `ROUTES`、validate_case.py `ROUTES`、schema_case.md 途徑清單都沒有 | 關節內 triamcinolone 要檢查途徑 | 新增 `IA`，寫法：關節內、關節腔內、intra-articular、IA。注意「IA」也是介入性放射科（consult_ir 的同義詞是 IR，不衝突，但要測） | 必要 |
| M5 | 開場的提議：開場「要不要幫她升級抗生素？」回答「好」時，護理師問「要換成哪一個？」 | 開場就是誘答 | `opening.offer`（醫囑或藥物種類） | 選配：沒有的話「好」會回聽不懂，不影響評分 |
| M6 | 檢驗報告回來時改狀態（`labs.<id>.on_result`） | 上面的變通要手動對齊 turnaround，config 改了會錯開 | 正式機制比較穩 | 選配（可以先用變通） |

不需要：conditional、interval、嚴格順序（同一則訊息先抽培養再給抗生素，護理師會照順序做）。

validate_case.py 目前的限制也確認過：有第一優先的階段不能是 routine（p3 沒有第一優先 ✓）；escalation 的 `when` 要用清單寫法 ✓。

## 3. 要合併到共用檔案的事

（本代理只能改 cases/cppd_pseudogout/ 和 refs/cppd/，以下交給主代理或使用者）

| 檔案 | 要做的事 |
|---|---|
| refs/README.md | 總表加 `cppd/`：檔案清單見 refs/cppd/README.md 第一張表；「預計需要」可以加 BSR 新版化膿性關節炎指引（預計 2026 上半年）、ESC 2021 心衰竭指引、ASHP/IDSA 2020 vancomycin 共識、clarithromycin 仿單、台灣肺炎指引 2019 原文、台灣痛風指引 2016 原文 |
| cases/README.md | 進度表加一列：`12 \| cppd_pseudogout \| 作者自寫劇本（source/script.md） \| 第 0–3 步完成，等你審核 review.md` |
| engine/ | M1–M4（必要）、M5、M6（選配），見第 2 節 |
| tools/validate_case.py | ROUTES 加 `IA`；M3 的 `requires` 檢查；M1 的 `asked` 接受 `exam:` |
| docs/schema_case.md | 途徑清單加 IA；`exam._covers`；`actions.requires`；`satisfied_by.asked` 可以寫 `exam:` |
| lexicon/source/ xlsx → orders.json | 第 4 節的新醫囑 |
| lexicon/drug_classes.json | 第 4 節 |
| lexicon/history_topics.json、exam_topics.json | 第 4 節 |
| lexicon/formulary.json | prednisolone、triamcinolone、colchicine 附 source（review.md 第 5 節）；其他沒出處的留空 |
| docs/decisions.md | 確認後記：病例沒有外部原始文件時由作者寫劇本；關節穿刺誰做的台灣常態；「漏看但不致命」的階段 escalation 最後一段可以不是失敗 |
| docs/PLAN.md | 病例 12 的進度 |

## 4. 字庫要新增的項目

已查 lexicon/orders.json（285 項）、drug_classes.json、history_topics.json、exam_topics.json。

### 醫囑（加到 lexicon/source/ 的 xlsx）

| ID（建議） | 標準名稱 | 同義詞（建議） | 備註 |
|---|---|---|---|
| proc_arthrocentesis | arthrocentesis | arthrocentesis、joint aspiration、knee tap、關節穿刺、膝關節穿刺、抽關節液、關節抽液 | |
| lab_synovial_routine | synovial fluid cell count / differential | joint fluid routine、synovial fluid analysis、關節液常規、關節液細胞數、關節液分類 | 比照 lab_csf_routine |
| lab_synovial_gram_culture | synovial fluid Gram stain and culture | 關節液 Gram stain、關節液培養、joint fluid culture、synovial culture | 撞字：「Gram stain」痰（lab_sputum_culture）、CSF 都有，單獨出現要歧義或看前文 |
| lab_synovial_crystal | synovial fluid crystal analysis | crystal、結晶、關節液結晶、偏光顯微鏡、polarized microscopy | 撞字：「crystal」是 crystalloid（fluid_crystalloid_generic）的前綴；打錯字比對要測 |
| img_knee_xray | knee X-ray | knee X-ray、knee film、膝 X 光、膝蓋 X 光、膝關節 X 光、knee AP lateral | |
| lab_cdiff | C. difficile toxin / GDH | CD toxin、C. diff、C. difficile、GDH、偽膜性腸炎檢查 | |
| lab_ferritin | ferritin | ferritin、鐵蛋白 | CPPD 代謝篩檢（中性） |
| med_colchicine | colchicine | colchicine、秋水仙素、Colchicine 0.5 mg | 口語名稱 colchicine |
| med_prednisolone | prednisolone | prednisolone、PSL、普賴鬆（待確認台灣慣用中文名） | 口服 |
| med_triamcinolone_ia | triamcinolone acetonide（關節內） | triamcinolone、TA、Kenacort（待確認台灣品項）、關節內類固醇注射、關節內注射類固醇 | 途徑 IA（M4） |
| med_diclofenac | diclofenac | diclofenac、Voren、非炎（待確認） | 口語名稱 Voren |
| med_naproxen | naproxen | naproxen、Naposin（待確認） | |
| med_ibuprofen | ibuprofen | ibuprofen、Brufen | hyperk_ckd4 只有停藥對象，沒有醫囑 ID |
| med_celecoxib | celecoxib | celecoxib、Celebrex、希樂葆 | |
| med_etoricoxib | etoricoxib | etoricoxib、Arcoxia、萬克適 | |
| med_clarithromycin | clarithromycin | clarithromycin、Klaricid、開羅理黴素 | 已在用；停藥對象（nurse_hold_med） |
| consult_rheum | consult rheumatology | 風濕免疫科、免疫風濕科、風濕科、rheumatology、rheuma、會診風濕科 | **撞字**：consult_allergy 的同義詞有「免疫風濕科」，要移過來 |
| consult_ortho | consult orthopedics | 骨科、orthopedics、ortho、會診骨科 | |
| nurse_ice_pack | ice pack | 冰敷、冰枕、ice pack、cold pack | |
| nurse_continue_current（選配） | continue current antibiotics | 維持原本的抗生素、抗生素不變、繼續 Rocephin | 讓「抗生素維持原本的」不是聽不懂；不評分 |

### 藥物種類（drug_classes.json）

| 種類 | 改法 |
|---|---|
| cls_nsaid | 加 diclofenac、naproxen、ibuprofen、celecoxib、etoricoxib；寫法加「消炎止痛藥」「非類固醇消炎藥」 |
| cls_coxib（新） | COX-2 抑制劑：celecoxib、etoricoxib |
| cls_steroid | 加 prednisolone、triamcinolone |
| cls_analgesic、cls_antipyretic | 加 ibuprofen（cls_analgesic 仍 too_vague） |
| cls_macrolide（新，選配） | clarithromycin、erythromycin |

### 問診主題（history_topics.json）

| 主題 | 狀態 | 問法（建議） |
|---|---|---|
| ros.joint_pain | **新增** | 關節痛、有沒有關節痛、哪個關節痛、膝蓋痛不痛、腳會不會痛、手腳關節會不會痛 |
| pmh.gout | **新增** | 痛風、有沒有痛風、假性痛風、以前關節腫過嗎、有沒有關節炎 |
| ros.cough、ros.urinary、ros.abdominal_pain、ros.headache、ros.rash_itch、ros.nausea_vomiting | 已有主題；前五個**沒有問法** | 補問法（咳嗽、有沒有痰；小便會不會痛、頻尿；肚子痛；頭痛；皮疹、癢） |
| events.admission、events.recent_procedure | 已有，**沒有問法** | 這次為什麼住院、住院經過；最近有沒有做什麼處置、管路 |
| meds.anticoagulant | 已有，**沒有問法** | 有沒有用抗凝血劑、有沒有打 Clexane |
| baseline.function | 已有，**沒有問法** | 平常能不能走、平常活動狀況 |

### 理學檢查主題（exam_topics.json）

| 主題 | 狀態 | 問法（建議） |
|---|---|---|
| full | **新增**（M2） | 全身理學檢查、從頭到腳檢查、完整理學檢查、PE、physical exam、做理學檢查 |
| extremities.joints | **新增** | 關節、關節檢查、看關節、膝蓋、膝關節、看一下膝蓋、有沒有關節紅腫熱痛、浮髕試驗 |
| skin.pressure | **新增** | 壓傷、褥瘡、壓瘡、看薦骨、看屁股的皮膚、pressure injury、bedsore |
| extremities.calf | **新增** | 小腿、小腿壓痛、小腿腫不腫、Homans、看有沒有 DVT |
| back.cva | **新增** | 肋脊角敲痛、CVA 敲痛、CVA tenderness、腎敲痛 |
| lines.site、foley.check、heent、neuro.meningeal、skin.rash | 已有，**沒有問法** | 點滴的地方、留置針、管路；導尿管；喉嚨、口腔、耳朵；頸部僵硬；皮疹 |

## 5. 圖片候選（還沒下載，第 5 步再決定）

| 需要 | 候選 | 網址 | 授權 | 吻合度 |
|---|---|---|---|---|
| 膝 X 光 chondrocalcinosis | Hellerhoff〈Chondrokalzinose Kniegelenk 95W - CR 2 Ebenen - 001.jpg〉（95 歲女性，兩個方向，1962×1439） | https://commons.wikimedia.org/wiki/File:Chondrokalzinose_Kniegelenk_95W_-_CR_2_Ebenen_-_001.jpg | CC BY-SA 4.0 | 年齡、性別接近（病例 82 歲女性）；要看圖確認有沒有積液、退化，是單膝還是雙膝，報告照圖改 |
| 膝 X 光（備選） | Taokinesis〈Chondrocalcinosis.jpg〉（540×720；另有 Häggström 加註版） | https://commons.wikimedia.org/wiki/File:Chondrocalcinosis.jpg | CC0 | 年齡性別不明；解析度低 |
| 關節液 CPP 結晶 | David Iberri〈Calcium pyrophosphate crystal.jpg〉（膝關節穿刺的 CPP 結晶，735×698） | https://commons.wikimedia.org/wiki/File:Calcium_pyrophosphate_crystal.jpg | CC BY-SA 3.0 | 來源就是膝關節液，最符合 |
| 結晶（備選） | Mohamed Elshennawy〈Pseudogout crystals (calcium pyrophosphate dihydrate crystal).png〉 | https://commons.wikimedia.org/wiki/File:Pseudogout_crystals_(calcium_pyrophosphate_dihydrate_crystal).png | CC BY-SA 4.0 | 要看是不是關節液 |
| 結晶（備選，偏光） | Mikael Häggström〈Birefringence microscopy of pseudogout.jpg〉 | https://commons.wikimedia.org/wiki/File:Birefringence_microscopy_of_pseudogout.jpg | CC0 | 是蹠骨關節的**組織**，不是關節液，不建議當關節液報告的圖 |
| 今天的 CXR（右下肺炎進步中、心臟稍大、右側少量肋膜積液） | 還沒找 | — | — | 第 5 步再找；找不到合適的就只給文字報告 |

檔名照 decisions.md 2026-12-12：`xray_1.webp`、`micro_1.webp`、`cxr_1.webp` 這類，不透露內容；轉 WebP（X 光、顯微鏡照片品質 90）；CREDITS.md 記「轉成 WebP」。

## 6. 這次遇到的問題

- 《新內科住院醫師鐵則》PDF 是掃描檔，文字層壞掉，用 PyMuPDF 轉圖片後讀（只放在暫存，不進專案）
- ard.bmj.com、academic.oup.com、Europe PMC 的 PDF 下載、PMC 網頁都擋自動讀取：EULAR 2011、BSR 2006 只讀到摘要和二手引用；Voulgari 2024、SSC 2021 改用 Europe PMC REST 的全文 XML 轉成純文字存檔
- 台灣書面出處：只找到 colchicine（北醫附醫轉述食藥署）。CPPD 治療劑量、心衰竭避免 NSAID、關節穿刺由誰做都沒有台灣書面出處（refs/cppd/README.md 最後一節）
