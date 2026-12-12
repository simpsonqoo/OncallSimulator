#!/usr/bin/env python3
"""檢查病例檔和共用字庫是否一致。

用法：
  python3 tools/validate_case.py            檢查 cases/ 底下所有病例
  python3 tools/validate_case.py hyperk_ckd4 只檢查一個病例

檢查項目：
  錯誤（必須修）：JSON 格式、必要區塊、醫囑 ID 不在 orders.json、圖片檔不存在、
                  history/exam key 不在共用主題清單、規則或評分引用不存在的項目、
                  evaluation / phases / hints 格式、meta 編號、舊格式（計時）殘留、病例用到的藥不在 formulary.json
  提醒（看情況）：缺年齡體重、沒用到的圖片、evaluation 待確認、formulary 未填、沒被分類的醫囑
只用 Python 標準函式庫。
"""
import json
import re
import sys
from pathlib import Path

# Windows 的主控台和管線預設是 cp950，印 ✅ 這類字元會當掉
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
LEX = ROOT / "lexicon"
CASES = ROOT / "cases"

REQUIRED = ["schema_version", "meta", "patient", "setting", "opening", "initial_state",
            "phases", "history", "exam", "labs", "actions", "rules", "endpoints", "diagnosis", "evaluation", "hints", "debrief"]
LEVELS = {"clerk", "pgy", "r"}
# 順序規則 same_message：ok 同一則訊息一起下算對（預設）、in_order 照寫的順序、not_ok 同一則訊息也算錯（engine/evaluation.js orderMode）
ORDER_SAME_MESSAGE = ("ok", "in_order", "not_ok")
ROUTES = {"IV", "IM", "SC", "PO", "PR", "SL", "neb", "MDI", "IO", "ETT", "NG", "topical", "intrathecal", "IA"}
# evaluation.steps 的 satisfied_by 可以用的條件（engine/steps.js stepSatisfied）
SATISFIED_BY_KEYS = {"any_done", "done", "flags_true", "done_target", "asked", "done_count", "done_freq"}
# 比對器認得的頻率寫法（engine/dose.js）：QD、BID、TID、QID、QOD、HS、q6h 這類、continuous（連續輸注、/24h）
FREQ_RE = re.compile(r"^(QD|BID|TID|QID|QOD|HS|q\d+(h|min)|continuous)$", re.I)  # 引擎比對不分大小寫
# 檢驗的 turnaround：config/pacing.json 的 turnaround_actions，外加 never（病例內不會回來）
TURNAROUND_EXTRA = {"never"}
# 條件寫法（engine/state.js matches）
COND_KEYS = {"phase", "actions_gte", "done", "not_done", "any_done", "flags_true", "flags_false", "actions_after_done", "phase_delay_gte"}
ID_PREFIXES = ("med_", "lab_", "proc_", "consult_", "nurse_", "img_", "resp_", "fluid_", "blood_")


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def topic_ids(path):
    return {t["id"] for g in load(path)["groups"] for t in g["topics"]}


def collect_ids(obj, found):
    """找出所有字串裡出現的醫囑 ID（例如 rules、scoring 引用的）。"""
    if isinstance(obj, dict):
        for k, v in obj.items():
            if isinstance(k, str) and k.startswith(ID_PREFIXES):
                found.add(k)
            collect_ids(v, found)
    elif isinstance(obj, list):
        for v in obj:
            collect_ids(v, found)
    elif isinstance(obj, str):
        for m in re.findall(r"\b(?:%s)[a-z0-9_]+" % "|".join(ID_PREFIXES), obj):
            found.add(m)


def check_effects(effects, where, errors):
    """效果清單（actions.effects、rules.effects、labs/studies 的 on_result）：[{set 或 add, after_actions, nurse, narrative}]"""
    if not isinstance(effects, list):
        errors.append(f"{where} 要是清單")
        return
    for i, e in enumerate(effects, 1):
        if not isinstance(e, dict) or not (isinstance(e.get("set"), dict) or isinstance(e.get("add"), dict)):
            errors.append(f"{where} 第 {i} 項要有 set 或 add（{{狀態路徑: 值}}）")
            continue
        aa = e.get("after_actions")
        if aa is not None and not (isinstance(aa, int) and not isinstance(aa, bool) and aa > 0):
            errors.append(f"{where} 第 {i} 項的 after_actions 要是正整數")
        if "when" in e:
            if not isinstance(e["when"], dict) or not e["when"]:
                errors.append(f"{where} 第 {i} 項的 when 要用條件寫法（flags_true、flags_false、done、not_done……）")
            else:
                for k2 in e["when"]:
                    if k2 not in COND_KEYS:
                        errors.append(f"{where} 第 {i} 項的 when 的 {k2} 不是條件寫法")


def validate(case_dir, order_ids, hist_ids, exam_ids, formulary, drug_classes, turnarounds=None):
    errors, warns = [], []
    turnarounds = (turnarounds or {"stat", "routine", "poc"}) | TURNAROUND_EXTRA
    path = case_dir / "case.json"
    try:
        c = load(path)
    except json.JSONDecodeError as e:
        return [f"JSON 格式錯誤：{e}"], []

    for k in REQUIRED:
        if k not in c:
            errors.append(f"缺少區塊：{k}")

    # 醫囑 ID
    for aid in c.get("actions", {}):
        if aid not in order_ids:
            errors.append(f"actions 裡的 {aid} 不在 lexicon/orders.json")
    for lid in c.get("labs", {}):
        if not lid.startswith("_") and lid not in order_ids:
            errors.append(f"labs 裡的 {lid} 不在 lexicon/orders.json")
    for sid in c.get("studies", {}):
        if sid not in order_ids:
            errors.append(f"studies 裡的 {sid} 不在 lexicon/orders.json")
    rule_ids = {r.get("id") for r in c.get("rules", []) if isinstance(r, dict)}
    ev = c.get("evaluation", {})
    eval_ids = set()
    for key in ("steps", "order", "paired", "follow_up", "interval", "prohibited"):
        for e in ev.get(key, []):
            eval_ids.add(e.get("id"))
    referenced = set()
    collect_ids({k: c.get(k) for k in ("rules", "endpoints", "evaluation", "hints", "debrief")}, referenced)
    for rid in sorted(referenced - order_ids - rule_ids - eval_ids):
        errors.append(f"rules/endpoints/evaluation/hints/debrief 引用的 {rid} 不在 lexicon/orders.json")

    # 病史、理學檢查 key
    for k in c.get("history", {}):
        if k.startswith("_"):
            continue
        if k not in hist_ids and not k.startswith("hpi."):
            errors.append(f"history 的 {k} 不在 lexicon/history_topics.json")
        elif k.startswith("hpi.") and k not in hist_ids:
            sym = k.split(".", 1)[1]
            if f"ros.{sym}" not in hist_ids:
                warns.append(f"history 的 {k} 是自訂症狀細節，但沒有對應的 ros.{sym}")
    # history._covers：{問到的主題: [答案已經涵蓋的子主題]}
    hist = c.get("history", {})
    for k, subs in (hist.get("_covers") or {}).items():
        if not isinstance(hist.get(k), str):
            errors.append(f"history._covers 的 {k} 在病例 history 裡沒有答案")
        for t in subs if isinstance(subs, list) else [subs]:
            if t not in hist_ids:
                errors.append(f"history._covers.{k} 的 {t} 不在 lexicon/history_topics.json")
    for k in c.get("exam", {}):
        if not k.startswith("_") and k not in exam_ids:
            errors.append(f"exam 的 {k} 不在 lexicon/exam_topics.json")
    # exam._covers：{檢查的主題: [答案已經涵蓋的子主題]}（例如全身理學檢查的答案已經講到右膝）
    exam = c.get("exam", {})
    covers = exam.get("_covers")
    if covers is not None and not isinstance(covers, dict):
        errors.append("exam._covers 要是 {主題: [子主題]}")
        covers = {}
    # exam._by_state：{state_key: 狀態路徑, <主題>: {<狀態值>: 文字}}，沒列的狀態用 exam 的固定文字
    ebs = exam.get("_by_state")
    ebs_topics = set()
    if ebs is not None:
        if not isinstance(ebs, dict) or not isinstance(ebs.get("state_key"), str) or not ebs["state_key"]:
            errors.append("exam._by_state 要寫成 {state_key: 狀態路徑, <主題>: {<狀態值>: 文字}}")
        else:
            cur = c.get("initial_state", {})
            for part in ebs["state_key"].split("."):
                cur = cur.get(part) if isinstance(cur, dict) else None
            if cur is None:
                warns.append(f"exam._by_state.state_key 的 {ebs['state_key']} 在 initial_state 沒有初始值")
            for k, m in ebs.items():
                if k == "state_key" or k.startswith(("_", "說明")):
                    continue
                ebs_topics.add(k)
                if k not in exam_ids:
                    errors.append(f"exam._by_state 的 {k} 不在 lexicon/exam_topics.json")
                if not isinstance(m, dict) or not all(isinstance(v, str) for kk, v in m.items() if not kk.startswith("_")):
                    errors.append(f"exam._by_state.{k} 要是 {{狀態值: 文字}}")
    for k, subs in (covers or {}).items():
        if not isinstance(exam.get(k), str) and k not in ebs_topics:
            errors.append(f"exam._covers 的 {k} 在病例 exam 裡沒有答案")
        for t in subs if isinstance(subs, list) else [subs]:
            if t not in exam_ids:
                errors.append(f"exam._covers.{k} 的 {t} 不在 lexicon/exam_topics.json")

    # meta：編號與選病例用的欄位
    m = c.get("meta", {})
    if not re.fullmatch(r"\d{2}", str(m.get("number", ""))):
        errors.append("meta.number 要是兩位數字，例如 \"01\"")
    if not m.get("chief_complaint"):
        errors.append("meta.chief_complaint 沒填（選病例列表打開「顯示主訴」時顯示的最精簡主訴或要處理的問題）")
    if not m.get("reveal_label"):
        errors.append("meta.reveal_label 沒填（回饋頁面顯示的診斷）")
    if m.get("status") not in ("draft", "ready"):
        errors.append("meta.status 要是 draft 或 ready")

    # 舊格式殘留
    legacy = {"flag_false", "flag_false_2", "flag_true", "done_all",
              "time_min", "time_min_gte", "after_min", "minutes_after_done", "within_min",
              "time_bonus", "time_cost_min", "turnaround_min", "duration_min", "time_limit_min",
              "if_missing_after_min"}
    def find_legacy(o, path=""):
        if isinstance(o, dict):
            for k2, v2 in o.items():
                if k2 in legacy:
                    errors.append(f"{path}{k2} 是舊寫法（計時或單一旗標），改用階段／after_actions／flags_true 等，見 docs/pacing.md")
                find_legacy(v2, f"{path}{k2}.")
        elif isinstance(o, list):
            for v2 in o:
                find_legacy(v2, path)
    groups = (c.get("diagnosis") or {}).get("accepted_all", [])
    if not isinstance(groups, list) or any(not isinstance(g, list) or not g or not all(isinstance(t, str) and t for t in g) for g in groups):
        errors.append("diagnosis.accepted_all 要是清單的清單，每一組至少一個詞：[[同義詞…], [同義詞…]]")
    find_legacy({k: c.get(k) for k in ("initial_state", "phases", "labs", "studies", "actions", "rules", "endpoints", "evaluation", "hints")})
    if "critical" in c:
        errors.append("critical 區塊已併入 evaluation，請移除")
    for aid, a in c.get("actions", {}).items():
        if any(f in a for f in ("score", "time_bonus", "score_if_after")):
            errors.append(f"actions.{aid} 還有分數欄位，分數只寫在 evaluation")

    # evaluation
    def ref_ok(ref):
        if ref.startswith("history:"):
            return ref.split(":", 1)[1] in c.get("history", {})
        if ref.startswith("exam:"):
            return ref.split(":", 1)[1] in exam_ids
        return ref in order_ids
    STEP_CLASSES = {"immediate", "required", "conditional", "recommended", "neutral"}
    SEVERITIES = {"critical", "major", "minor", "note", None}
    if not ev:
        errors.append("沒有 evaluation 區塊")
    seen = set()
    for key in ("steps", "order", "paired", "follow_up", "interval", "prohibited"):
        for e in ev.get(key, []):
            eid = e.get("id", "?")
            if eid in seen:
                errors.append(f"evaluation 的 id {eid} 重複")
            seen.add(eid)
            if e.get("severity", None) not in SEVERITIES:
                errors.append(f"evaluation {eid} 的 severity 不是 critical / major / minor / note")
            if key != "steps" and not e.get("explanation"):
                warns.append(f"evaluation {eid} 沒有 explanation")
            if str(e.get("status", "")).startswith("待確認"):
                warns.append(f"evaluation {eid}：{e['status']}")
    for e in ev.get("steps", []):
        eid = e.get("id")
        cls = e.get("class")
        if cls not in STEP_CLASSES:
            errors.append(f"steps {eid} 的 class 不是 {sorted(STEP_CLASSES)}")
        if "satisfied_by" not in e:
            errors.append(f"steps {eid} 沒有 satisfied_by")
        if cls in ("immediate", "conditional") and "deadline" not in e:
            errors.append(f"steps {eid} 是 {cls}，必須有 deadline")
        if cls == "conditional" and "active_when" not in e:
            errors.append(f"steps {eid} 是 conditional，必須有 active_when")
        if cls in ("immediate", "required", "conditional") and not e.get("explanation"):
            warns.append(f"steps {eid} 沒有 explanation（沒做到時要顯示）")
        sb = e.get("satisfied_by", {})
        for k2 in sb:
            if k2 not in SATISFIED_BY_KEYS:
                errors.append(f"steps {eid} 的 satisfied_by.{k2} 引擎不認得（可以用 {sorted(SATISFIED_BY_KEYS)}）")
        for t in sb.get("asked", []):
            kind, topic = t.split(":", 1) if t.startswith(("history:", "exam:")) else ("history", t)
            if kind == "history" and topic not in c.get("history", {}):
                errors.append(f"steps {eid} 要求問 {t}，但病例 history 沒有這個主題的答案")
            if kind == "exam" and topic not in exam_ids:
                errors.append(f"steps {eid} 要求檢查 {t}，但不在 lexicon/exam_topics.json")
        for k2 in ("any_done", "done"):
            for ref in sb.get(k2, []):
                if ref.startswith("history:") and ref.split(":", 1)[1] not in c.get("history", {}):
                    errors.append(f"steps {eid} 的 satisfied_by.{k2} 有 {ref}，但病例 history 沒有這個主題的答案")
                elif ref.startswith("exam:") and ref.split(":", 1)[1] not in exam_ids:
                    errors.append(f"steps {eid} 的 satisfied_by.{k2} 有 {ref}，但不在 lexicon/exam_topics.json")
                elif ":" not in ref and ref not in order_ids:
                    errors.append(f"steps {eid} 的 satisfied_by.{k2} 有 {ref}，不在 lexicon/orders.json")
        for k2 in ("done_count", "done_freq"):
            v2 = sb.get(k2)
            if v2 is None:
                continue
            if not isinstance(v2, dict) or not v2:
                errors.append(f"steps {eid} 的 satisfied_by.{k2} 要是 {{醫囑 id: {'次數' if k2 == 'done_count' else '[頻率]'}}}")
                continue
            for oid, val in v2.items():
                if oid not in order_ids:
                    errors.append(f"steps {eid} 的 satisfied_by.{k2} 的 {oid} 不在 lexicon/orders.json")
                if k2 == "done_count" and not (isinstance(val, int) and not isinstance(val, bool) and val >= 1):
                    errors.append(f"steps {eid} 的 satisfied_by.done_count.{oid} 要是正整數")
                if k2 == "done_freq":
                    if not isinstance(val, list) or not val:
                        errors.append(f"steps {eid} 的 satisfied_by.done_freq.{oid} 要是非空的頻率清單")
                    else:
                        for fq in val:
                            if not FREQ_RE.match(str(fq)):
                                errors.append(f"steps {eid} 的 satisfied_by.done_freq.{oid} 的 {fq!r} 不是比對器的頻率寫法（QD、BID、TID、QID、QOD、HS、q6h、continuous）")
    # 評分引擎（engine/evaluation.js）還沒實作的類別：等有病例用到時再做，先擋下來避免默默被忽略
    if any(e.get("class") == "conditional" or (e.get("by_level") or {}).get("clerk", {}).get("class") == "conditional" for e in ev.get("steps", [])):
        errors.append("evaluation.steps 用到 conditional：評分引擎還沒支援（docs/evaluation.md 第六節），要先實作")
    if ev.get("interval"):
        errors.append("evaluation.interval 不是空的：評分引擎還沒支援（docs/evaluation.md 第六節），要先實作")
    cmp_re = re.compile(r"^\s*[\w.]+\s*(<=|>=|==|!=|<|>)\s*-?\d+(\.\d+)?\s*$")
    for e in ev.get("order", []):
        for k2 in ("before", "after"):
            if not isinstance(e.get(k2), list) or not e[k2]:
                errors.append(f"order {e.get('id')} 的 {k2} 要是非空的清單")
            for oid in e.get(k2) or []:
                if oid not in order_ids:
                    errors.append(f"order {e.get('id')} 的 {oid} 不在 lexicon/orders.json")
        # 同一則訊息裡一起下怎麼算（docs/evaluation.md 第六節）；不寫用 config/evaluation.json 的 judging.order_same_message
        if "same_message" in e and e["same_message"] not in ORDER_SAME_MESSAGE:
            errors.append(f"order {e.get('id')} 的 same_message 要是 {' / '.join(ORDER_SAME_MESSAGE)}，現在是 {e['same_message']!r}")
    for e in ev.get("paired", []):
        if len(e.get("items") or []) < 2:
            errors.append(f"paired {e.get('id')} 的 items 至少要 2 個")
        for oid in e.get("items") or []:
            if oid not in order_ids:
                errors.append(f"paired {e.get('id')} 的 {oid} 不在 lexicon/orders.json")
        if not isinstance(e.get("within_actions"), int):
            errors.append(f"paired {e.get('id')} 要有 within_actions（整數，同一則訊息算 0）")
    for e in ev.get("follow_up", []):
        if e.get("after") not in order_ids:
            errors.append(f"follow_up {e.get('id')} 的 after 不在 lexicon/orders.json")
        for oid in e.get("requires") or []:
            if oid not in order_ids:
                errors.append(f"follow_up {e.get('id')} 的 {oid} 不在 lexicon/orders.json")
        if not isinstance(e.get("within_actions"), int) and not e.get("before_phase_end"):
            errors.append(f"follow_up {e.get('id')} 要有 within_actions 或 before_phase_end")
    for e in ev.get("paired", []) + ev.get("follow_up", []):
        if e.get("applies_if") and not cmp_re.match(str(e["applies_if"])):
            errors.append(f"{e.get('id')} 的 applies_if 要寫成「glucose < 250」這種比較式")
    for p in c.get("phases", []):
        fb = p.get("first_bonus")
        if fb and fb.get("step") not in (p.get("first") or []):
            errors.append(f"phases {p.get('id')} 的 first_bonus.step {fb.get('step')} 要列在這個階段的 first")
    for e in ev.get("prohibited", []):
        if e.get("class") not in ("contraindicated", "inappropriate"):
            errors.append(f"prohibited {e.get('id')} 的 class 要是 contraindicated 或 inappropriate")
    for nid in ev.get("neutral", []):
        if nid not in order_ids:
            errors.append(f"evaluation.neutral 的 {nid} 不在 lexicon/orders.json")
    if not any(e.get("severity", "critical" if e.get("class") in ("immediate", "conditional") else None) == "critical"
               for e in ev.get("steps", []) + ev.get("prohibited", [])):
        warns.append("evaluation 沒有任何 critical，正式模式不會提前結束")
    # 層級（docs/levels.md）
    for key in ("steps", "order", "paired", "follow_up", "interval", "prohibited"):
        for e in ev.get(key, []):
            for lv, ov in (e.get("by_level") or {}).items():
                if lv not in LEVELS:
                    errors.append(f"evaluation {e.get('id')}.by_level 的 {lv} 不是 {sorted(LEVELS)}")
                    continue
                for k2 in ov:
                    if k2 not in ("class", "severity", "points"):
                        errors.append(f"evaluation {e.get('id')}.by_level.{lv} 只能改 class、severity、points，不能改 {k2}")
                if "class" in ov and (key != "steps" or ov["class"] not in STEP_CLASSES):
                    errors.append(f"evaluation {e.get('id')}.by_level.{lv}.class 無效（要是 steps 的類別名稱，而且只有 steps 可以改 class）")
                if "severity" in ov and ov["severity"] not in SEVERITIES:
                    errors.append(f"evaluation {e.get('id')}.by_level.{lv}.severity 無效")
    lvl = c.get("levels")
    if lvl is None:
        warns.append("沒有 levels 區塊：三個層級都用預設值，Clerk 寫的藥物種類如果對應到多個藥會無法判斷")
        lvl = {}
    for lv in lvl.get("allowed", sorted(LEVELS)):
        if lv not in LEVELS:
            errors.append(f"levels.allowed 的 {lv} 不是 {sorted(LEVELS)}")
    for k2 in lvl:
        if k2 not in LEVELS and k2 not in ("allowed",) and not k2.startswith(("說明", "_")):
            errors.append(f"levels 的 {k2} 不是層級名稱")
    clerk = lvl.get("clerk", {})
    for oid in clerk.get("must_name", []):
        if oid not in c.get("actions", {}):
            errors.append(f"levels.clerk.must_name 的 {oid} 不在病例的 actions")
    cmap = clerk.get("class_map", {})
    for cid, oid in cmap.items():
        cl = drug_classes.get(cid)
        if cl is None:
            errors.append(f"levels.clerk.class_map 的 {cid} 不在 lexicon/drug_classes.json")
            continue
        if cl.get("too_vague"):
            errors.append(f"levels.clerk.class_map 的 {cid} 標示太籠統（too_vague），不能對應到藥")
        if oid not in cl.get("members", []):
            errors.append(f"levels.clerk.class_map：{oid} 不屬於 {cid}")
        if oid not in c.get("actions", {}):
            warns.append(f"levels.clerk.class_map：{cid} 對應到 {oid}，但病例的 actions 沒有它")
    if str(clerk.get("class_map_status", "")).startswith("待確認"):  # 沒有這個欄位就不提醒
        warns.append(f"levels.clerk：{clerk['class_map_status']}")
    for aid in c.get("actions", {}):
        if not (aid.startswith("med_") or aid == "fluid_d10w"):
            continue
        for cid, cl in drug_classes.items():
            if aid in cl.get("members", []) and not cl.get("too_vague") and len(cl["members"]) > 1 and cid not in cmap:
                warns.append(f"Clerk 寫「{cl['label']}」時不知道對應哪個藥：levels.clerk.class_map 沒有 {cid}（病例有 {aid}）")
    for aid, a in c.get("actions", {}).items():
        rt = a.get("route")
        if rt is not None:
            if not rt.get("accept"):
                errors.append(f"actions.{aid}.route 沒有 accept")
            for r2 in list(rt.get("accept", [])) + list(rt.get("wrong", {})):
                if r2 not in ROUTES:
                    errors.append(f"actions.{aid}.route 的 {r2} 不在途徑清單 {sorted(ROUTES)}")
            for r2, w in rt.get("wrong", {}).items():
                if w.get("severity") not in SEVERITIES - {None}:
                    errors.append(f"actions.{aid}.route.wrong.{r2} 要有 severity")
                if str(w.get("status", "")).startswith("待確認"):
                    warns.append(f"actions.{aid}.route.wrong.{r2}：{w['status']}")
        elif aid.startswith("med_") and ("dose" in a or "{dose}" in a.get("reply", "")):
            warns.append(f"actions.{aid} 沒有 route：PGY 和 R 層級無法檢查途徑")
        so = (a.get("dose") or {}).get("severity_override", {})
        for k2, v2 in so.items():
            if k2 not in ("below_range", "above_range", "danger"):
                errors.append(f"actions.{aid}.dose.severity_override 的 {k2} 要是 below_range / above_range / danger")
            if v2 not in SEVERITIES - {None}:
                errors.append(f"actions.{aid}.dose.severity_override.{k2} 的嚴重度無效")
        ar = (a.get("dose") or {}).get("accept_range")
        if ar and (len(ar) != 2 or ar[0] > ar[1]):
            errors.append(f"actions.{aid}.dose.accept_range 要是 [下限, 上限]")
        rate = a.get("rate")
        if rate is not None:
            for lv in rate.get("required_for", []):
                if lv not in LEVELS:
                    errors.append(f"actions.{aid}.rate.required_for 的 {lv} 不是 {sorted(LEVELS)}")
            if not rate.get("standard"):
                errors.append(f"actions.{aid}.rate 沒有 standard")
            if not rate.get("source"):
                warns.append(f"actions.{aid}.rate 沒有 source")
        if "effects" in a:
            check_effects(a["effects"], f"actions.{aid}.effects", errors)
        # 醫囑的前提：{when: 條件, reply: 護理師的話}（engine/orders.js handleOrder）
        req = a.get("requires")
        if req is not None:
            if not isinstance(req, dict) or not isinstance(req.get("when"), dict) or not req["when"]:
                errors.append(f"actions.{aid}.requires 要寫成 {{when: {{條件}}, reply}}")
            else:
                if not str(req.get("reply", "")).strip():
                    errors.append(f"actions.{aid}.requires 要有 reply（前提不成立時護理師說的話）")
                for k2 in req["when"]:
                    if k2 not in COND_KEYS:
                        errors.append(f"actions.{aid}.requires.when 的 {k2} 不是條件寫法")

    for aid in c.get("actions", {}):
        mentioned = aid in json.dumps(ev, ensure_ascii=False)
        if not mentioned:
            warns.append(f"actions.{aid} 沒有出現在 evaluation（要不要歸到某一類，或列入 neutral？）")

    # relevance（延誤額度的分類）
    def ref_valid(ref):
        if ref.startswith("history:"):
            return ref.split(":", 1)[1] in hist_ids or ref.split(":", 1)[1].startswith("hpi.")
        if ref.startswith("exam:"):
            return ref.split(":", 1)[1] in exam_ids
        return ref in order_ids
    rel = c.get("relevance")
    if not rel:
        warns.append("沒有 relevance：所有病史和理學檢查都會被當成「不急」，immediate 階段問一題就歸零")
    else:
        for ref in rel.get("relevant", []):
            if not ref_valid(ref):
                errors.append(f"relevance.relevant 的 {ref} 無效（格式：history:<主題>、exam:<主題> 或醫囑 ID）")

    # phases
    phases = c.get("phases", [])
    phase_ids = [ph.get("id") for ph in phases]
    step_ids = {e.get("id") for e in ev.get("steps", [])}
    step_sev = {e.get("id"): e.get("severity") for e in ev.get("steps", [])}
    if not phases:
        errors.append("沒有 phases（階段），見 docs/pacing.md")
    if len(set(phase_ids)) != len(phase_ids):
        errors.append("phases 的 id 重複")
    if c.get("initial_state", {}).get("phase") not in phase_ids:
        errors.append("initial_state.phase 要是某個階段的 id")
    first_owner = {}
    for ph in phases:
        pid = ph.get("id")
        for k2 in ("first", "within"):
            for sid in ph.get(k2, []):
                if sid not in step_ids:
                    errors.append(f"phases {pid}.{k2} 的 {sid} 不在 evaluation.steps")
        for sid in ph.get("first", []):
            first_owner.setdefault(sid, []).append(pid)
        urg = ph.get("urgency")
        if urg not in ("immediate", "urgent", "routine"):
            errors.append(f"phases {pid} 的 urgency 要是 immediate / urgent / routine")
        default_budget = None if urg == "routine" else 2
        if ph.get("first") and ph.get("budget", default_budget) is None:
            errors.append(f"phases {pid} 有第一優先步驟，不能是 routine 或 budget null")
        for ref in ph.get("focused", []):
            if not ref_valid(ref):
                errors.append(f"phases {pid}.focused 的 {ref} 無效（格式：history:<主題>、exam:<主題> 或醫囑 ID）")
        for nx in ph.get("next", []):
            if nx.get("to") not in phase_ids:
                errors.append(f"phases {pid}.next 指到不存在的階段 {nx.get('to')}")
        for k2 in ("on_budget_exhausted", "situation_if_forced"):
            if k2 in ph:
                errors.append(f"phases {pid}.{k2} 已經不用了：第一優先沒做完不會進入下一個階段，額度用完的惡化寫在 escalation（見 docs/pacing.md）")
        for es in ph.get("escalation", []):
            if not isinstance(es.get("when", {}), dict):
                errors.append(f"phases {pid}.escalation 的 when 要用條件寫法（flags_true、flags_false、done、not_done）")
            if es.get("return_to") and es["return_to"] not in phase_ids:
                errors.append(f"phases {pid}.escalation 的 return_to 指到不存在的階段")
            if "at_delay" in es:
                errors.append(f"phases {pid}.escalation 的 at_delay 已經不用了：每一段依序在額度第 1、2、3… 次用完時觸發")
        if any(step_sev.get(sid) == "critical" for sid in ph.get("first", [])) and not ph.get("escalation"):
            warns.append(f"phases {pid} 的第一優先是 critical，但沒有 escalation，額度用完時正式模式只會直接結束、沒有情境")
        dq = ph.get("decision_question")
        if dq:
            if dq.get("type") not in ("first", "multi"):
                errors.append(f"phases {pid}.decision_question 的 type 要是 first 或 multi")
            acc_ok = dq.get("acceptable") or []
            if acc_ok:
                if dq.get("type") != "first":
                    errors.append(f"phases {pid}.decision_question 的 acceptable 只能用在 first 類")
                if not dq.get("feedback_acceptable"):
                    errors.append(f"phases {pid}.decision_question 有 acceptable，要寫 feedback_acceptable（合理，但還要做什麼）")
                both = sorted(set(acc_ok) & set(dq.get("accept", [])))
                if both:
                    errors.append(f"phases {pid}.decision_question 的 {both} 同時在 accept 和 acceptable")
            elif dq.get("feedback_acceptable"):
                warns.append(f"phases {pid}.decision_question 有 feedback_acceptable 但沒有 acceptable，用不到")
            for oid in dq.get("accept", []) + acc_ok + dq.get("expected", []):
                if oid.startswith(("history:", "exam:")):
                    kind, topic = oid.split(":", 1)
                    if topic not in (hist_ids if kind == "history" else exam_ids):
                        errors.append(f"phases {pid}.decision_question 的 {oid} 不在 lexicon 的{('病史' if kind == 'history' else '理學檢查')}主題")
                elif oid not in order_ids and oid != "wait":
                    errors.append(f"phases {pid}.decision_question 的 {oid} 不在 lexicon/orders.json")
            for k in (("prompt",) + (("accept", "feedback_correct", "feedback_wrong") if dq.get("type") == "first" else ("expected",))):
                if not dq.get(k):
                    errors.append(f"phases {pid}.decision_question 缺少 {k}")
            chs = dq.get("choices") or []
            if chs and dq.get("type") == "multi":
                errors.append(f"phases {pid}.decision_question 是 multi，選擇題（複選）引擎還沒支援，先不要寫 choices")
            if chs:
                if not all(isinstance(ch, dict) and ch.get("id") and ch.get("text") for ch in chs):
                    errors.append(f"phases {pid}.decision_question 的 choices 每一項要是 {{id, text, correct}}")
                elif len({ch["id"] for ch in chs}) != len(chs):
                    errors.append(f"phases {pid}.decision_question 的 choices 的 id 重複")
                elif sum(1 for ch in chs if ch.get("correct")) != 1:
                    errors.append(f"phases {pid}.decision_question 的 choices 要剛好一個 correct: true")
            elif dq.get("type") == "first":
                warns.append(f"phases {pid}.decision_question 沒有 choices：比對不到回答時會直接顯示 feedback_wrong")
        else:
            warns.append(f"phases {pid} 沒有 decision_question（教學模式不會在這裡提問）")
    for e in ev.get("steps", []):
        dl = e.get("deadline", {})
        if "phase" in dl:
            if dl["phase"] not in phase_ids:
                errors.append(f"steps {e['id']} 的 deadline 指到不存在的階段 {dl['phase']}")
            elif e["id"] not in first_owner:
                errors.append(f"steps {e['id']} 的期限是階段 {dl['phase']}，但沒有列在那個階段的 first")
    for r in c.get("rules", []):
        ph_ref = r.get("when", {}).get("phase")
        if ph_ref and ph_ref not in phase_ids:
            errors.append(f"rules {r.get('id')} 引用不存在的階段 {ph_ref}")
        if "effects" in r:
            check_effects(r["effects"], f"rules {r.get('id')}.effects", errors)

    # 檢驗的 turnaround、報告回來時的效果（on_result）
    labs = c.get("labs", {})
    for lid, lab in labs.items():
        if lid.startswith("_") or not isinstance(lab, dict):
            continue
        ta = lab.get("turnaround")
        if ta is not None and ta not in turnarounds:
            errors.append(f"labs.{lid}.turnaround 要是 {sorted(turnarounds)}，現在是 {ta!r}")
        if "on_result" in lab:
            check_effects(lab["on_result"], f"labs.{lid}.on_result", errors)
            if ta == "never":
                errors.append(f"labs.{lid} 的 turnaround 是 never（報告不會回來），on_result 永遠不會生效")
    for sid, sd in c.get("studies", {}).items():
        if "on_result" in sd:
            check_effects(sd["on_result"], f"studies.{sid}.on_result", errors)
        for stk, res in (sd.get("by_state") or {}).items():
            if isinstance(res, dict) and "on_result" in res:
                check_effects(res["on_result"], f"studies.{sid}.by_state.{stk}.on_result", errors)

    # 開場時已經送出、報告還沒回來的檢驗（initial_state.pending_labs）
    pls = c.get("initial_state", {}).get("pending_labs")
    if pls is not None:
        if not isinstance(pls, list):
            errors.append("initial_state.pending_labs 要是 [{id, due_actions, reorder_reply}]")
            pls = []
        seen_pl = set()
        for pl in pls:
            if not isinstance(pl, dict):
                errors.append("initial_state.pending_labs 每一項要是 {id, due_actions, reorder_reply}")
                continue
            pid = pl.get("id")
            if not (isinstance(pid, str) and pid.startswith("lab_") and pid in order_ids):
                errors.append(f"initial_state.pending_labs 的 {pid} 要是 lexicon/orders.json 裡的檢驗（lab_）")
            if pid in seen_pl:
                errors.append(f"initial_state.pending_labs 的 {pid} 重複")
            seen_pl.add(pid)
            da = pl.get("due_actions")
            if not (isinstance(da, int) and not isinstance(da, bool) and da > 0):
                errors.append(f"initial_state.pending_labs 的 {pid}：due_actions 要是正整數（做了幾件事後報告回來）")
            for k2 in pl:
                if k2 not in ("id", "due_actions", "reorder_reply", "note"):
                    errors.append(f"initial_state.pending_labs 的 {pid}：不認得的欄位 {k2}")
            if (labs.get(pid) or {}).get("turnaround") == "never":
                errors.append(f"initial_state.pending_labs 的 {pid} 在 labs 是 turnaround never，兩者矛盾")

    # 開場的提議（opening.offer：醫囑 id；opening.offer_class：藥物種類 id）
    op = c.get("opening", {})
    if op.get("offer") and op.get("offer_class"):
        errors.append("opening.offer 和 opening.offer_class 只能寫一個")
    if op.get("offer") and op["offer"] not in order_ids:
        errors.append(f"opening.offer 的 {op['offer']} 不在 lexicon/orders.json")
    if op.get("offer_class"):
        cl = drug_classes.get(op["offer_class"])
        if cl is None:
            errors.append(f"opening.offer_class 的 {op['offer_class']} 不在 lexicon/drug_classes.json")
        elif cl.get("too_vague"):
            warns.append(f"opening.offer_class 的 {op['offer_class']} 太籠統（too_vague）：Clerk 回答「好」時護理師只會再問是哪一個")

    # hints
    hints = c.get("hints", {})
    hsteps = hints.get("steps", {})
    for ref in hints.get("order", []):
        if ref not in hsteps:
            errors.append(f"hints.order 的 {ref} 在 hints.steps 裡沒有內容")
        if not ref_ok(ref):
            errors.append(f"hints 的 {ref} 不是有效的醫囑 ID 或病例裡的病史主題")
    for ref, st in hsteps.items():
        if ref not in hints.get("order", []):
            warns.append(f"hints.steps 的 {ref} 不在 hints.order，永遠不會被提示")
        if len(st.get("levels", [])) != 3:
            errors.append(f"hints.steps 的 {ref} 應該有 3 層提示")
    if not hsteps:
        warns.append("沒有定義 hints，教學模式按提示不會有反應")
    for r in c.get("rules", []):
        for md in r.get("modes", []):
            if md not in ("teaching", "formal"):
                errors.append(f"rules {r.get('id')} 的 modes 只能是 teaching 或 formal")

    # 劑量查詢：病例用到的藥在 formulary 有沒有資料
    for aid in c.get("actions", {}):
        if aid.startswith("med_") or aid == "fluid_d10w":
            st = formulary.get(aid)
            if st is None:
                errors.append(f"{aid} 不在 lexicon/formulary.json")
            elif st == "待填":
                warns.append(f"{aid} 在 formulary 還沒填，劑量查詢會查不到")

    # 圖片
    def walk_images(obj):
        if isinstance(obj, dict):
            for k, v in obj.items():
                if k == "image" and isinstance(v, str):
                    yield v
                else:
                    yield from walk_images(v)
        elif isinstance(obj, list):
            for v in obj:
                yield from walk_images(v)
    for img in walk_images([c.get("studies", {}), c.get("labs", {})]):
        if not (case_dir / img).exists():
            errors.append(f"圖片不存在：{img}")
    used = set(walk_images([c.get("studies", {}), c.get("labs", {})]))
    for f in sorted((case_dir / "images").glob("*")):
        if f.suffix.lower() in (".png", ".jpg", ".jpeg", ".gif", ".webp") and f"images/{f.name}" not in used:
            warns.append(f"images/{f.name} 已下載但病例沒有用到")
    if (case_dir / "images").exists() and any((case_dir / "images").iterdir()) and not (case_dir / "images" / "CREDITS.md").exists():
        warns.append("images/ 有圖但沒有 CREDITS.md")

    # 示範參考（debrief.demo）：格式；能不能照標準做完、沒有錯誤由 tools/run_scenarios.py 重播檢查
    demo = c.get("debrief", {}).get("demo")
    if demo is None:
        warns.append("debrief.demo 沒寫：回饋畫面沒有「示範參考」")
    else:
        ins = demo.get("inputs")
        if not isinstance(ins, list) or not ins:
            errors.append("debrief.demo.inputs 要是非空的清單")
        else:
            for i, x in enumerate(ins, 1):
                if isinstance(x, str):
                    if not x.strip():
                        errors.append(f"debrief.demo.inputs 第 {i} 筆是空字串")
                elif isinstance(x, dict) and x.get("t") == "choice":
                    if x.get("ref") not in {**c.get("studies", {}), **c.get("labs", {})} or not isinstance(x.get("answer"), str):
                        errors.append(f"debrief.demo.inputs 第 {i} 筆：選擇題要有 studies／labs 裡的 ref 和 answer")
                elif not (isinstance(x, dict) and x.get("t") in ("text", "button")):
                    errors.append(f"debrief.demo.inputs 第 {i} 筆：要是字串（打字）或 {{t: choice|text|button, ...}}")
        if demo.get("mode", "teaching") not in ("teaching", "formal"):
            errors.append("debrief.demo.mode 要是 teaching 或 formal")

    # 基本資料
    p = c.get("patient", {})
    for k in ("age", "weight_kg"):
        if p.get(k) in (None, ""):
            warns.append(f"patient.{k} 沒填（劑量換算會用到）")

    return errors, warns


def main():
    order_ids = {o["id"] for o in load(LEX / "orders.json")["orders"]}
    hist_ids = topic_ids(LEX / "history_topics.json")
    exam_ids = topic_ids(LEX / "exam_topics.json")
    formulary = {d["id"]: d["status"] for d in load(LEX / "formulary.json")["drugs"]}
    turnarounds = set(load(ROOT / "config" / "pacing.json").get("turnaround_actions", {}))
    bad = sorted(set(formulary) - order_ids)
    if bad:
        print(f"❌ formulary.json 有不在 orders.json 的 ID：{bad}")
    lex_err = 0
    classes = load(LEX / "drug_classes.json")["classes"]
    drug_classes, terms = {}, {}
    for cl in classes:
        cid = cl.get("id", "")
        if not cid.startswith("cls_") or cid in drug_classes:
            print(f"❌ drug_classes.json 的 id {cid} 要用 cls_ 開頭且不能重複")
            lex_err += 1
        drug_classes[cid] = cl
        for m2 in cl.get("members", []):
            if m2 not in order_ids:
                print(f"❌ drug_classes.json {cid} 的 {m2} 不在 orders.json")
                lex_err += 1
        for t in cl.get("terms", []):
            if t.lower() in terms:
                print(f"❌ drug_classes.json 的寫法「{t}」同時在 {terms[t.lower()]} 和 {cid}")
                lex_err += 1
            terms[t.lower()] = cid
    shared = {t.lower() for t in load(LEX / "drug_classes.json")["_meta"].get("shared_with_drug_names", {}).get("terms", [])}
    for o in load(LEX / "orders.json")["orders"]:
        if not (o["id"].startswith("med_") or o["id"].startswith("fluid_")):
            continue
        for syn in o["synonyms"]:
            if syn.lower() in terms and syn.lower() not in shared:
                print(f"❌ 同義詞表裡 {o['id']} 的「{syn}」是藥物種類（{terms[syn.lower()]}），種類只寫在 drug_classes.json；或加進 shared_with_drug_names")
                lex_err += 1
    # 病史、理學檢查的問法：同一個寫法不能屬於兩個主題；跟醫囑同義詞或藥物種類完全相同時提醒
    syn_owner = {}
    for o in load(LEX / "orders.json")["orders"]:
        noted = {line.split("→")[0].strip().lower() for a in o.get("ambiguous", []) for line in a.splitlines()}
        for syn in o["synonyms"]:
            if syn.lower() not in noted:  # 已經在「易混淆寫法」欄註明的不再提醒
                syn_owner.setdefault(syn.lower(), o["id"])
    q_owner = {}
    for fname in ("history_topics.json", "exam_topics.json"):
        for g in load(LEX / fname)["groups"]:
            for t in g["topics"]:
                for q in t.get("questions", []) + t.get("questions_colloquial", []) + t.get("questions_whole", []):
                    k = q.lower()
                    if k in q_owner and q_owner[k] != t["id"]:
                        print(f"❌ 問法「{q}」同時在 {q_owner[k]} 和 {t['id']}")
                        lex_err += 1
                    q_owner[k] = t["id"]
                    if k in syn_owner:
                        print(f"提醒：{t['id']} 的問法「{q}」也是 {syn_owner[k]} 的同義詞，單獨出現時要靠上下文判斷")
                    elif k in terms:
                        print(f"提醒：{t['id']} 的問法「{q}」也是藥物種類 {terms[k]}")
    covered = {m2 for cl in classes for m2 in cl.get("members", [])}
    uncovered = sorted(i for i in order_ids if (i.startswith("med_") or i == "fluid_d10w") and i not in covered)
    if uncovered:
        print(f"提醒：這些藥沒有歸到任何種類，Clerk 只能寫藥名：{uncovered}")

    targets = sys.argv[1:] or sorted(d.name for d in CASES.iterdir() if d.is_dir() and not d.name.startswith("_"))
    total_err = lex_err
    numbers = {}
    for d in CASES.iterdir():
        if (d / "case.json").exists() and not d.name.startswith("_"):
            try:
                n = load(d / "case.json").get("meta", {}).get("number")
            except json.JSONDecodeError:
                continue
            numbers.setdefault(n, []).append(d.name)
    for n, names in numbers.items():
        if n and len(names) > 1:
            print(f"❌ 病例編號 {n} 重複：{names}")
            total_err += 1
    for name in targets:
        d = CASES / name
        if not (d / "case.json").exists():
            print(f"— {name}：還沒有 case.json，略過")
            continue
        errors, warns = validate(d, order_ids, hist_ids, exam_ids, formulary, drug_classes, turnarounds)
        total_err += len(errors)
        status = "✅" if not errors else "❌"
        print(f"{status} {name}：{len(errors)} 個錯誤、{len(warns)} 個提醒")
        for e in errors:
            print(f"   錯誤：{e}")
        for w in warns:
            print(f"   提醒：{w}")
    sys.exit(1 if total_err else 0)


if __name__ == "__main__":
    main()
