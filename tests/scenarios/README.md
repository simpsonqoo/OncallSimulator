# 病例引擎的劇本

一份劇本 = 一次練習的輸入清單，加上每一步和最後應該出現的結果。引擎是重播式的，劇本直接重播就能檢查。

跑法：`python3 tools/run_scenarios.py [-v] [檔名 ...]`（`-v` 逐步印出護理師回覆、檢驗、狀態變化）

每份劇本除了檢查預期結果，還會自動檢查：
- **確定性**：把輸入清單從頭重播一次，狀態要和逐步執行完全一樣
- **退回**：拿掉最後一筆輸入重播，狀態要等於倒數第二步當時的狀態
- **回饋**：最後算一次結果和分數（engine/scoring.js），算兩次要一樣。劇本沒說「結束」時，回饋等於「假設現在結束」

另外每個有 `debrief.demo`（回饋畫面的示範參考）的病例，在每個開放的層級重播一次：要通過、沒有任何錯誤、總醫師不提問、不暫停、最後結束（`-v` 印出整段示範）

## 目前的劇本

| 檔案 | 層級 | 內容 |
|---|---|---|
| hyperk_ckd4_standard_r.json | R | 標準解法，醫囑一次寫完整；病情從 K 7.1 到透析後 4.8 |
| hyperk_ckd4_standard_pgy.json | PGY 教學 | 標準解法，劑量和途徑由護理師追問；追問中講別的事、途徑錯誤反問、劑量查詢；沒做錯，總醫師不出來問；做到結束，通過 100% |
| hyperk_ckd4_mechanics.json | Clerk | 寫藥物種類、補鉀的安全反問、否定、條件句、緊急洗腎（alias）、往上找答案、再說一次 |
| hyperk_ckd4_mechanics_pgy.json | PGY | 打錯字確認、兩個追問排隊、insulin 沒搭配 D50W 的低血糖 |
| hyperk_ckd4_mechanics_r.json | R | 高風險藥沒寫速度要追問、取消安全反問、只寫數字推單位 |
| hyperk_ckd4_pacing_formal_end.json | PGY 正式 | EKG 出來後先做 2 件別的事才給 calcium → 額度用完 → 病例結束；總醫師提醒不出現 |
| hyperk_ckd4_pacing_same_message.json | PGY 正式 | 同一則訊息「Ca glu 30 mL、抽 K、問用藥」→ 不算延誤 |
| hyperk_ckd4_pacing_weights.json | R 正式 | 階段 2：問過敏不扣、問用藥扣 1、問家族史額度直接歸零 |
| hyperk_ckd4_pacing_bait.json | PGY 正式 | 中了 Kalimate 的誘答（回答「好」就開出 Kalimate，算延誤） |
| hyperk_ckd4_pacing_bait_ignored.json | PGY 正式 | 誘答沒理會：講別的事提議就失效 |
| hyperk_ckd4_teaching_undo.json | PGY 教學 | 問家族史 → 惡化並暫停 → 退回 → 問用藥（扣額度，總醫師出來提問）→ 回答 → 改正 |
| hyperk_ckd4_teaching_continue.json | PGY 教學 | 一直拖 → 暫停後選繼續 → escalation 一段比一段嚴重 → 病例失敗 |
| hyperk_ckd4_teaching_calcium_wears_off.json | PGY 教學 | 給完 calcium 拖太久沒降鉀 → QRS 又變寬、回到 p2 → 再給 calcium 後接著處理 |
| hyperk_ckd4_score_insulin_first.json | PGY 正式 | EKG 有變化先給 insulin、沒給 calcium → 額度用完 → 結束，未通過 |
| hyperk_ckd4_score_order_cps.json | PGY 正式 | Kalimate 先於 calcium → 順序 major，其餘做完 → 待加強 85% |
| hyperk_ckd4_score_paired_formal.json | PGY 正式 | insulin 之後 2 件事內沒給 D50W → 搭配 major |
| hyperk_ckd4_score_paired_teaching.json | PGY 教學 | 同上 → 馬上標示 → 退回到期限內最後一件事之前 → 改給 D50W |
| hyperk_ckd4_score_route_sc.json | PGY 正式 | 「RI」追問劑量、途徑不扣分；堅持 SC → 途徑 major |
| hyperk_ckd4_score_dose_low_r.json | R 正式 | calcium 5 mL（0.5 g）→ 護理師反問 → 堅持 → 劑量偏低 major |
| hyperk_ckd4_score_rate_r.json | R 正式 | calcium 1 分鐘推完 → 速度不理想 minor；slow push 不記 |
| hyperk_ckd4_score_clerk_vague.json | Clerk 正式 | 「給降鉀的藥」→ 反問、不執行、不扣額度；「鈣劑」→ 標準劑量 |
| hyperk_ckd4_score_kcl_formal.json | PGY 正式 | 補鉀確認後 → 禁忌 critical → 立即結束 |
| hyperk_ckd4_score_kcl_teaching.json | PGY 教學 | 補鉀確認後 → 暫停 → 退回到確認之前 → 改說不要 |
| hyperk_ckd4_score_levels_same.json | 三個層級 | 同一段操作在 Clerk、PGY、R 的階段、延誤、額度用完完全相同；只有要負責的範圍不同 |
| hyperk_ckd4_decision_wrong.json | PGY 教學 | 開場不問；先問家族史、問腎臟病（扣到門檻）才問 → 答錯（重抽 K、給 insulin）→ 顯示說明；不執行醫囑、K／階段／額度／件數都不變；p3 沒做錯 → not_needed |
| hyperk_ckd4_decision_correct.json | PGY 教學 | 每個階段做錯才問（問過敏不扣、不問）→ 答對（醫囑、藥物種類「鈣劑」、會診）；說結束時還有必要步驟沒做 → 先問 p4，multi 答到一部分；Kalimate 第一次做有講解，第二次沒有 |
| hyperk_ckd4_decision_choice.json | PGY 教學 | 「不知道」→ 改選擇題（選項不帶答案）→ 亂答再提示 → 選 a；「給 calcium」歧義 → 選擇題；說「結束」→ 先問 p4，multi 沒有選擇題直接講解 → 再說「結束」→ 還沒寫診斷，護理師先問診斷 → 回答完結束 |
| hyperk_ckd4_decision_direct_order.json | PGY 教學 | 再說一次、查劑量照常；還沒回答就下醫囑 → 當成回答、不執行；p2 做錯時護理師在追問 → 不問，離開後就不問（not_asked）；p3 問家族史 → 提問等著（pending） |
| hyperk_ckd4_decision_none.json | PGY 教學 | 一路做對 → 總醫師完全不出現；說「結束」時必要步驟都做了 → 不問提問；還沒寫診斷 → 護理師先問診斷，回答完結束；回饋四題都是 not_needed |
| hyperk_ckd4_workup_vitals.json | PGY 教學 | 「抽血」→ 問要抽哪些；「檢驗、檢查」點選；給 calcium 後 vital signs 變了 → 主動報（再量一次一樣的不重複）；「Ca glu 改成 20 mL」→ 已經給了，不再開；透析效果附 narrative |
| hyperk_ckd4_hints.json | PGY 教學 | 提示 1 → 2 → 3 → 3；做完 EKG 換 monitor 從第 1 層；calcium 第 1、2 層 → 打字「退回」→ 目標回到 monitor 第 1 層；回饋的提示紀錄 8 次都還在 |
| hyperk_ckd4_hints_superseded.json | PGY 教學 | 沒問升鉀藥物就停了 losartan、「停用NSAID」→ 停的是 ibuprofen（停藥對象的別名），提示不再停在「問用藥」（試玩紀錄 2026-12-11） |
| hyperk_ckd4_playtest_1211.json | Clerk 教學 | 試玩紀錄 2026-12-11：「症狀」問主訴；troponin 有數值；第二次 EKG 有圖；「緊急透析」→「聯絡」；已經會診過再說「緊急透析」先問要不要再聯絡、講別的事就失效；問「用藥」算問過升鉀藥物；「停用NSAID」停 ibuprofen |
| hyperk_ckd4_formal_no_teaching.json | PGY 正式 | 沒有提示、退回、決策點提問、講解；回饋有 action_feedback；「神經學檢查」合併肌力、感覺、反射回答（相關但可以等，扣 1） |
| hyperk_ckd4_order_same_message_ok.json | R 正式 | 引擎機制（`case_patch` 加測試用規則「blood culture 在 ceftriaxone 之前」）：順序規則預設 `same_message: ok` → 同一則訊息裡 culture 寫在後面也算對；先給抗生素 → 順序錯誤，補抽不再重複記；culture DC 掉之後才給抗生素 → 錯；給完抗生素才 DC culture → DC 那則記錯 |
| hyperk_ckd4_order_same_message_in_order.json | R 正式 | 同上，`in_order`：同一則訊息裡 culture 寫在前面對、寫在後面錯 |
| hyperk_ckd4_order_same_message_not_ok.json | R 正式 | 同上，`not_ok`：同一則訊息一起下就錯，culture 在前一則訊息才對；ceftriaxone 沒寫劑量、追問後才執行 → 算回答那則訊息，對 |
| hyperk_ckd4_mech_exam_satisfied.json | R 正式 | 引擎機制（`case_patch` 加測試用步驟）：`satisfied_by.asked` 寫 `exam:`、`any_done` 寫 `exam:` 算做到；沒做的理學檢查步驟，看正確做法是做理學檢查 |
| hyperk_ckd4_mech_exam_covers.json | R 正式 | 「神經學檢查」合併回答算檢查過反射；`exam._covers`（一般外觀涵蓋皮膚）算檢查過皮膚 |
| hyperk_ckd4_mech_opening_offer.json | PGY 正式 | `opening.offer`：開場提議 Kalimate → 「好」追問劑量、「不要」取消、直接下醫囑執行、講別的事提議失效 |
| hyperk_ckd4_mech_opening_offer_class.json | Clerk、R 正式 | `opening.offer_class`：「好」→ Clerk 開 class_map 的 Kalimate；R 護理師問是哪一個，不記只寫種類 |
| hyperk_ckd4_mech_pending_labs.json | PGY 正式 | `initial_state.pending_labs`：開場前已經送出的 CBC，再開不執行、不算一件事；2 件事後報告回來；回來後再開就執行；可以取消 |
| hyperk_ckd4_mech_lab_never.json | R 正式 | `turnaround: "never"`：Mg 執行、算一件事，等再久都不回來；回饋 `pending_results` 有抽的時候的數值 |
| hyperk_ckd4_mech_on_result.json | R 正式 | 檢驗、影像的 `on_result`：Mg 報告回來才設旗標、換到測試用階段；CXR 報告回來設旗標；rules 的效果一個立即、一個 `after_actions: 3` 延後生效（附護理師的話） |
| hyperk_ckd4_mech_requires.json | R 正式 | `actions.requires`：沒抽 Ca 不能送 Mg（不執行、不算一件事）；抽了 Ca 才執行；看正確做法先補 Ca 再 Mg |
| hyperk_ckd4_mech_route_ia.json | R 正式 | 途徑 IA：「關節內」「intra-articular」都是 IA；病例只接受 IA 時寫 IV 會反問 |
| hyperk_ckd4_mech_done_freq.json | R 正式 | `done_freq`：第一劑沒寫頻率不算、「/24h」是 continuous、q6h 算維持劑量；`done_count`：兩次 |
| hyperk_ckd4_mech_exam_by_state.json | R 正式 | `exam._by_state`（state_key 用 ekg_state）：給 calcium 前水腫是固定文字，之後是依狀態的文字；「神經學檢查」合併回答時反射用依狀態的文字；trace 記檢查當時的狀態值 |
| hyperk_ckd4_mech_effect_when.json | R 正式 | 效果的 `when`：沒休克時輸液套用「不休克」那一項；延後的效果看到期時的狀態（開醫囑時沒休克、到期時休克 → 套用）；退回後沒休克 → 到期時不套用（`skipped: "when"`） |

### fever_obstructive_pyelo（病例 10，第 8 步，2026-12-12）

預期結果依 cases/fever_obstructive_pyelo/review.md 第 6 節（骨架）寫，不是照引擎輸出抄；跑完不符的先判斷是劇本寫錯、case.json 和骨架不符、還是引擎問題（見 progress.md）。檔名都是 `fever_obstructive_pyelo_<名稱>.json`。

| 名稱 | 層級／模式 | 內容 |
|---|---|---|
| standard_pgy、standard_r、standard_clerk | PGY 教學、R 正式、Clerk 正式 | 標準解法：量 vital signs → 問過敏和抗生素史（focused，不扣）→ 同一則訊息抽培養、UA、尿液培養、lactate 並給 meropenem、輸液 → 超音波 → 肋脊角叩痛 → 會診泌尿科 → 交班前的事 → 診斷。PGY、R 130／130、Clerk 115／115（額外加分 27、42）；教學模式總醫師不出現、不出現止痛針誘答、已經抽 PT/INR 就不問凝血 |
| delay_abx_formal、delay_abx_teaching | PGY 正式、教學 | p2（額度 3）家族史扣 2、咳嗽扣 1 → s_abx critical：正式結束；教學暫停、總醫師提問、繼續 → 休克（B2）→ 繼續 → 失敗（B3） |
| delay_drainage_formal、delay_drainage_teaching、delay_drainage_last_segment | PGY | p4（額度 2）一件不急的事就用完 → s_drainage critical：正式結束（D1）；教學暫停 → 繼續 → D2 休克進 p6 → 暫停 → 總醫師提問 → 失敗；last_segment：D2 後馬上給 norepinephrine 回 p4，再拖 → D3 失敗（段數階段內累計） |
| delay_shock_formal、delay_shock_teaching | PGY | p3 不做影像：C1、C2 休克進 p6（major：正式只記錯誤、教學只標示不暫停）→ p6 先做別的事 → s_shock_pressor critical：正式結束；教學暫停、提問答錯、失敗 |
| route_p2_shock_back、route_p3_shock_back_fail、route_p3_shock_recover、route_p4_shock_back | PGY 教學、PGY 正式、R 正式、PGY 教學；p2 那份回 p3 後第一次額度用完不再套用 C1；p3_recover 的 s_icu（看 shock_ever）引流後仍算 | 從 p2、p3、p4 進入 p6_shock 再回來：給 norepinephrine 後依進度回 p3／p4／p5；escalation 的段數在階段內累計（回 p3 之後再延誤是 C3 失敗）；休克時輸液的效果不套用、norepinephrine 只在休克時有效；引流後 shock 旗標清掉 |
| route_p1_escalate | PGY 正式 | p1 一直沒量 vital signs：A1 → A2（護理師主動報 92/50）→ 進 p2；s_vitals major，額度用完才做到不給分 |
| order_abx_then_bc、order_same_message_ok、order_dc_culture | R 正式 | 順序：先給抗生素後抽血液培養（major −10，補抽不重複記）；同一則訊息（培養寫在後面）算對；培養被 DC 等於沒抽（DC 後才給抗生素、給完抗生素才 DC 都記錯）。尿液培養沒在抗生素前另記 o_ucx_before_abx（note） |
| score_dose_route | PGY、R 正式 | 抗生素寫 PO → 護理師反問「我們平常是 IV」；劑量偏低（meropenem 0.2 g）→ 反問、堅持後記錯誤：PGY minor、R major |
| score_ceftriaxone、score_ertapenem | R 正式 | ceftriaxone：算及時（s_abx）、s_abx_esbl 沒做到（major）、其餘標準 → 待加強 92%；ertapenem 也算涵蓋 ESBL |
| score_apap_only | PGY 正式 | 開場回「好」給 acetaminophen → x_apap_before_assess；體溫降 0.6 其他不變；沒給抗生素結束 → s_abx critical、x_apap_only note |
| score_levels_same | Clerk、PGY、R | 同一段操作三個層級的 phase_log、delays、exhaustions 相同；Clerk 滿分 115、PGY／R 130 |
| opening_offer | PGY 正式 | 開場提議 acetaminophen：「好」追問劑量 → 500 mg 執行；「不要」取消；先做別的事提議失效 |
| prohibited_inappropriate、prohibited_tmp_smx_formal、prohibited_tmp_smx_teaching、prohibited_eswl_urs | R／PGY | x_nsaid、x_furosemide（minor）、x_vanco（note）各記一次、0 分、ketorolac 後 Cr 1.6；Baktar 過敏：反問、堅持 → critical −20（正式結束、教學暫停後退回）；ESWL、輸尿管鏡 → x_eswl major −10、不算引流 |
| uro_before_imaging、uro_after_imaging、uro_same_message_pocus | R 正式 | 會診泌尿科：影像前會診 → 先做影像、不算引流，影像後要再會診一次（先問「還要再聯絡一次嗎」）；影像後直接安排；PCN、DJ 等於會診；會診介入放射科先問；同一則訊息「床邊超音波、會診泌尿科」直接看到影像（等報告的超音波、CT 不算） |
| bait_analgesic_hit、bait_analgesic_ignored | PGY 正式 | 止痛針誘答（p3 延誤過一次後才出現）：回「好」開 ketorolac、x_nsaid、影像沒做；講別的事失效 |
| quick_checks | Clerk 教學 | 使用者試玩的操作：問症狀、CV angle tenderness、停 cefazolin、病史、看管路都不扣點；咳嗽扣 1 點也不打斷 |
| decision_p1 … decision_p6 | PGY 教學 | 每個階段的決策點提問：答對、可接受（p1 問症狀、p2 lactate／輸液、p3 肋脊角叩痛／腎結石病史、p6 輸液）、答錯、選擇題；p5 複選（答到一部分、全部答到） |
| mechanics_clerk、mechanics_pgy_class | Clerk 正式、PGY 教學 | Clerk 寫藥物種類對到 class_map 的藥（廣效抗生素、第三代頭孢、fluoroquinolone、頭黴素、aminoglycoside、退燒藥、升壓劑、胰島素、NSAID、利尿劑）；「抗生素」太籠統、「頭孢菌素」沒有對應 → 反問；PGY 寫種類要追問藥名 |
| mech_furosemide_effect | PGY 正式 | furosemide：2 件事後血壓再低一點（SBP −6、DBP −4），記 x_furosemide |
| mech_hold_med_targets | R 正式 | 停藥別名（「原本的抗生素」→ cefazolin、「降血壓藥」→ amlodipine）；給抗生素後護理師問 cefazolin 只問一次 |
| workup_by_state、workup_no_fluid | PGY 教學、正式 | GCS、末梢灌流、EKG（圖依狀態）、lactate 隨 S0 → S2 → S3 → S3＋norepinephrine → S4 改變；沒輸液 4 件事後血壓降到 94/52 |
| pacing_focused_p3_p4 | PGY 正式 | p3 抗生素後看 GCS、一般外觀、末梢灌流不扣額度；p4 影像後補檢查肋脊角叩痛、問結石史不扣額度（review.md 第 68 條） |
| hints | PGY 教學 | 提示依 hints.order；做完換下一步從第 1 層；ceftriaxone 沒涵蓋 ESBL，meropenem 那步還沒做完 |

### febrile_neutropenia（病例 11，第 8 步，2026-12-12）

預期結果依 cases/febrile_neutropenia/review.md 第四節（階段表、步驟表、標準解法的分數、常見的錯法）手算，不是照引擎輸出抄。檔名都是 `febrile_neutropenia_<名稱>.json`。

| 名稱 | 層級／模式 | 內容 |
|---|---|---|
| standard_pgy、standard_r、standard_clerk | PGY 教學、R 正式、Clerk 正式 | 標準解法：PGY 78／78、R 81／81、Clerk 70／70（額外加分 13、11、6）；Clerk 那份寫「抗綠膿桿菌抗生素」 |
| ask_vitals | PGY 正式 | 「現在血壓多少」「意識清楚嗎」 |
| playtest_1212 | PGY 正式 | 試玩回報：觀察 Port-A、問肛門會不會痛、「嗜中性球低下造成的發燒」 |
| core_only | 三個層級（正式） | 只處理發燒：培養＋cefepime、看 Port-A、口腔、聽呼吸音就好轉，不用找別的事做；Clerk、PGY 100%，R 少 Cr 是 96% |
| delay_abx_formal、delay_abx_teaching | PGY | p1（額度 3）「等 CBC」扣 2、咳嗽扣 1 → s_abx critical：正式結束；教學暫停、提問、繼續 → 休克 → 只給 vancomycin 不算 → 失敗 |
| delay_wait_cbc_pass | PGY 正式 | 等一次 CBC、沒用完額度 → 沒有 first_bonus，通過 87% |
| delay_fluid_teaching | PGY 教學 | p3（額度 2）沒輸液 → 78/42 → 失敗。p3 沒有正式版：正式模式在 p1 第 1 段就結束 |
| shock_abx_then_fluid、shock_fluid_then_abx、shock_late_fluid、shock_ne_first、shock_early_fluid_not_count、shock_wrong_abx | PGY 教學 | 休克分支：先抗生素後輸液（進 p3）、先輸液後抗生素（直接 p2）、抗生素到期時還沒輸液、只給 norepinephrine（92/52）、休克前的輸液不算、只給 ceftriaxone |
| abx_wrong_keep、abx_wrong_switch、abx_wrong_due_after_switch | PGY、R 正式 | ceftriaxone 燒不退、護理師不說穩定了（待加強 87%）；換 cefepime 後好轉（100%）；到期前就換藥，不出現燒不退 |
| abx_alternatives | PGY 正式 | pip/tazo 沒有備註；meropenem、imipenem、ceftazidime 記 note，仍是 100% |
| order_abx_then_culture、order_same_message_ok、order_dc_culture | R 正式 | 先給抗生素才抽培養 major −10；同一則訊息算對、任一處先抽就不記 major；「blood culture ×2」只算周邊；培養 DC 掉等於沒抽 |
| prohibited_rectal_exam、prohibited_rectal_temp、prohibited_route | R、PGY 正式 | 肛門指診（否定句不做）、量肛溫（反問，拒絕或堅持）、塞劑和口服 vancomycin（反問後「改口服」「改 IV」不記錯，堅持 major −5） |
| prohibited_vanco_levels、prohibited_nsaid | 三個層級、R 正式 | 沒適應症加 vancomycin：Clerk note、PGY minor 0、R major −5（94%）；ketorolac minor 0；teicoplanin 同 vancomycin |
| score_antipyretic_only、score_dose_low、score_levels_same | PGY；PGY、R；三個層級（正式） | 只給退燒藥；cefepime 1 g、pip/tazo 3.375 g 反問後堅持；三個層級的階段和延誤相同 |
| decision_p1、decision_p2、decision_p3 | PGY 教學 | 決策點提問：答對、可接受、答錯、選擇題；p2 複選 |
| pending_cbc | PGY 正式 | 開場前抽的 CBC：再開不算一件事，第 4 件事後回來 |
| mechanics_clerk、mechanics_pgy_class | Clerk 正式、PGY 教學 | 藥物種類對應；PGY 寫種類、沒寫劑量要追問 |
| workup_by_state、quick_checks | PGY、Clerk 教學 | GCS、灌流、lactate、ABG、EKG、POCUS 隨狀態改變；床邊確認和選藥要知道的病史不扣額度 |
| hints、hints_shock | PGY 教學 | 提示順序；休克時先提示輸液 |

### cppd_pseudogout（病例 12，第 8 步，2026-12-13）

預期結果依 cases/cppd_pseudogout/review.md 第 4 節（階段表、步驟表、4.4 分數）手算，不是照引擎輸出抄。檔名都是 `cppd_pseudogout_<名稱>.json`。

| 名稱 | 層級／模式 | 內容 |
|---|---|---|
| standard_pgy、standard_r、standard_clerk | PGY 教學、R 正式、Clerk 正式 | 標準解法：PGY、R 120／120（加分 22）、Clerk 115／115（加分 27）；Clerk 寫「類固醇」「退燒藥」 |
| core_only、core_only_teaching | 三個層級正式；PGY 教學 | **只做核心**：檢查關節 → 血液培養、穿刺、膝 X 光 → 問用藥 → prednisolone → 結束。沒有空等、總醫師不出來，都是 100% |
| full_exam | PGY 正式 | 「全身理學檢查」「PE」「四肢檢查」「看她的腳」都算找到右膝 |
| delay_joint_formal、delay_joint_teaching、delay_mild_pass | PGY | p1（額度 3）沒檢查膝蓋：喊痛 → 39 度 → 混亂，不失敗，待加強 83%；教學提問、標示不暫停；先問用藥扣 1 點 → 96% |
| delay_tap_formal、delay_tap_teaching、delay_tap_undo | PGY | p2（額度 3）沒穿刺 → critical：正式結束；教學暫停 → 繼續 → 混亂 → 失敗；退回後改正 |
| opening_offer、escalate_first、escalate_teaching、escalate_after_tap | 三個層級；PGY、R | 開場的提議；開場就換 Tazocin 79%；教學標示、選擇題、退回；穿刺之後才升級 92% |
| vancomycin_neutral、order_same_message_ok、order_dc_culture、ceftriaxone_again | R、PGY 正式 | 培養和穿刺後加 vancomycin 中性；同一則訊息算對；培養 DC 掉等於沒抽；重開 Rocephin 反問 |
| bait_voren_hit、bait_voren_ignored、score_voren_instead | PGY 正式 | Voren 誘答中了 88%、沒理會；用 Voren 代替類固醇 79% |
| prohibited_nsaid_levels、prohibited_nsaid_all、prohibited_colchicine_levels | 三個層級；R | NSAID、colchicine（藥局反問）：Clerk minor 0 分、PGY 和 R −10；六種 NSAID |
| prohibited_ia_before_gram、prohibited_steroid_before_gram | R、PGY 正式 | Gram stain 回來前關節內注射 −10、口服類固醇 minor 0；都等 Gram stain 回來才好轉 |
| score_ia_steroid、score_iv_steroid、score_dose | R；PGY、R | 關節內、IV 類固醇都算；劑量偏低、偏高、途徑反問、「6 顆」「1#」 |
| requires、consult_ortho、score_no_gram、crystal_late | PGY 正式 | 沒檢查不能穿刺、沒穿刺不能送；會診骨科算穿刺、風濕科中性；沒送 Gram stain 未通過 83%；補送結晶 |
| score_antipyretic_only、score_levels_same、diagnosis_gout | PGY；三個層級 | 只給退燒藥未通過；三個層級的階段和延誤相同；診斷寫痛風 88% |
| decision_p1、decision_p2、decision_p3、decision_before_end | PGY 教學 | 決策點提問：答對、可接受、答錯、選擇題；題目不透露還沒問的；說「結束」時先問 |
| mechanics_clerk、mechanics_pgy_class、hints、hints_full_exam | Clerk、PGY | 藥物種類；關節內類固醇；提示順序（不提示主線以外的事） |
| view_reports | 三個層級教學 | 「看報告」：關節液結果直接出來、不算一件事、培養不給、階段照常轉換（病例 11 的 febrile_neutropenia_view_reports：抗生素給之前看不到 CBC） |
| workup_by_state、quick_checks、neutral_extras、playtest_self | PGY、Clerk | 狀態改變；床邊確認不扣；主線以外的檢查中性；自己試玩抓到的說法 |

教學模式做錯時（扣延誤額度、被標錯、暫停後選繼續）總醫師會出來問決策點提問，下一則文字就是回答，所以教學模式的劇本在做錯的那一步後面插了一步回答。

## 格式

```json
{
 "id": "hk_std_r",
 "title": "標準解法（R）",
 "case": "hyperk_ckd4",
 "mode": "formal",
 "level": "r",
 "seed": 1,
 "steps": [
  {"input": "Ca glu 30 mL IV", "expect": {"pending": {"asking": "rate", "id": "med_calcium_gluconate"}}},
  {"raw": {"t": "choice", "ref": "img_ekg", "answer": "a"}, "expect": {}}
 ],
 "expect_final": {"state": {"K": 4.8}, "done_includes": ["consult_nephro"]}
}
```

- `{"undo": n}` 拿掉最後 n 筆輸入；`{"undo": "pause"}` 退回到教學模式暫停時引擎建議的時間點。退回後從頭重播，並檢查狀態和當時一樣
- `input` 是使用者打的一句話；按鈕、選擇題這類輸入寫在 `raw`（`{"t": "button", "id": "dose_lookup", "target": "..."}`、`{"t": "choice", "ref": "img_ekg", "answer": "a"}`）
- `case` 是病例資料夾名稱
- `case_patch`（可選）：只在記憶體裡改病例的欄位再跑，`{"evaluation.order": [...], "actions.med_ceftriaxone": {...}}`，路徑用點分隔，值整個換掉。用來測病例本身沒有情境的引擎機制，不改病例檔、不用另外做測試病例。run_scenarios、run_web_tests 支援；瀏覽器測試（tests/browser/）不支援
- `levels`（取代 `level`）：同一份輸入在多個層級各跑一次；`same_across_levels` 列的狀態欄位（例如 `phase_log`、`delays`、`exhaustions`）在各層級要完全相同；`expect_by_level`（每一步）、`expect_final_by_level` 依層級補充預期
- `{"undo": "flag"}`：退回到最後一個 major 標示建議的時間點（教學模式）
- **提示**（「提示」「下一步要做什麼」、`{"t": "button", "id": "hint"}`）和打字的「退回」照 session 的規則處理：提示不放進輸入清單，紀錄寫進 meta_log，工具會檢查 state 沒有被改到；「退回」等於 `{"undo": 1}`（正式模式只回一句話）
- `expect_opening`：開場事件的預期（`events_include`／`events_exclude`）

### 每一步的 expect（都可省略）

| 欄位 | 意思 |
|---|---|
| executed | 這一步真正執行的醫囑 id（順序不拘，要完全相同；`[]` 表示沒有執行任何醫囑） |
| counted | 這一步算了幾件事 |
| pending | 這一步結束時引擎在等什麼：`{asking, id, kind}`（寫幾個欄位就比對幾個），`null` 表示沒有在等 |
| state | 狀態值：`"K"`、`"flags.x"`、`"vitals.HR"` 讀病人狀態；`"$.n_actions"`、`"$.phase"`、`"$.budget"`、`"$.paused.reason"`、`"$.ended.reason"` 讀引擎狀態 |
| say_includes / say_excludes | 這一步的回覆裡要出現／不能出現的字串（說話、提示、講解的 text，決策點提問的 prompt、feedback） |
| events_include / events_exclude | 要出現／不能出現的事件（部分相符），例如 `{"type": "lab", "id": "lab_k", "value": 7}`。決策點提問的選項不能帶正確答案，每一步都會自動檢查 |
| answered | 病史、理學檢查的回答，例如 `{"id": "ros.palpitation", "answered_by": "hpi.palpitation"}` |
| fired_include / fired_exclude | 這一步生效的排程（effect、requires_with、lab、study） |
| done_record | 某個醫囑最後一次執行的紀錄（劑量、途徑、missing、auto、confirmed……） |
| delays_applied | 這一步實際扣掉的延誤，例如 `[{"id": "meds", "relevance": "relevant", "cost": 1}]`；`[]` 表示沒扣 |
| findings_new | 這一步新增的錯誤（部分相符，數量要一樣），例如 `[{"key": "route:med_regular_insulin", "severity": "major"}]`；`[]` 表示沒有 |

### expect_final

| 欄位 | 意思 |
|---|---|
| state | 同上 |
| done_includes / done_excludes | 最後做過／沒做過的醫囑（也可以寫 `history:主題`） |
| result | 未通過、待加強、通過 |
| score、max、percent、extra | 分數、滿分、百分比、額外加分 |
| findings_include / findings_exclude | 最後的錯誤（部分相符） |
| findings_exact | 全部的錯誤，寫成 `"key:severity"`，順序不拘 |
| debrief | 回饋的欄位，用路徑寫，例如 `{"phases.1.bonus.got": true, "diagnosis.correct": true}` |
