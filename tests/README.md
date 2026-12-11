# 測試

| 資料夾 | 放什麼 | 對應規劃 |
|---|---|---|
| transcripts/ | 真實的對話紀錄：drcharming 的互動紀錄、之後同學試玩匯出的紀錄 | 測試集的原始資料 |
| parser_cases/ | 比對器的測試題：一句輸入 → 正確對應的項目、劑量、是否否定 | 階段 2 |
| scenarios/ | 病例引擎的劇本：一連串輸入 → 每一步和最後的狀態（之後加分數）。格式見 scenarios/README.md | 階段 3 |
| browser/ | 網頁介面的瀏覽器測試：用真的 DOM 照劇本操作練習畫面（`python3 tools/run_browser_test.py`）。run_web_tests.mjs 是不碰 DOM 的部分（`python3 tools/run_web_tests.py`） | 階段 4 |

## transcripts/

| 檔案 | 病例 | 輸入句數 |
|---|---|---|
| drcharming_hypoglycemia_01.txt | 低血糖 | 13 |
| drcharming_nstemi_01.txt | 胸口悶痛（NSTEMI） | 27 |
| drcharming_pe_pea_arrest_01.txt | PEA arrest（肺栓塞） | 26 |
| drcharming_vf_arrest_01.txt | VF arrest（急性心肌梗塞） | 28 |

**只當參考，不要照抄**：NURSE 的回覆是別的系統（drcharming）的表現，有不少聽錯或聽不懂的地方。測試題只取 YOU 的寫法，正確答案依我們的字庫重新標，目標是比它做得更好。紀錄裡它做不好的例子：
- 聽不懂的問法：「悶痛位置」「放射到左手還是右手臂」「小腿狀況」「看下肢狀況」「看胸部呼吸對稱」
- 對錯項目：「掃小腿超音波」被當成心臟超音波
- 一句裡的修飾詞被當成新醫囑：「Heparin 60 U/kg IV bolus（max 4,000 U）」的「max」
- 藥名認不得：Atorvastatin
- 同一句問兩次得到一樣的模糊回答：「放射到哪一側的手臂」

## 指標

- 正確率：對到正確項目的比例，目標 95% 以上
- 誤判率：對到錯誤項目的比例，目標低於 1%。這個指標比正確率重要
- 否定句被當成要給藥：必須是 0
