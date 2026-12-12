#!/usr/bin/env python3
"""檢查比對器測試集（tests/parser_cases/*.json）的格式，並列出因為字庫還沒補而暫時無法通過的題目。

用法：python3 tools/check_parser_cases.py [檔名 ...]
格式見 tests/parser_cases/README.md
"""
import json
import sys
from collections import Counter
from pathlib import Path

# Windows 的主控台和管線預設是 cp950，印 ✅ 這類字元會當掉
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
LEX = ROOT / "lexicon"
CASES_DIR = ROOT / "tests" / "parser_cases"

KINDS = {"order", "class", "history", "exam", "function", "ambiguous", "condition", "clarify_exam", "offtopic", "unknown"}
ASKING = {"confirm", "dose", "route", "rate", "diagnosis"}
FUNCTIONS = {"dose_query", "hint_request", "undo", "wait", "repeat_request", "end_case", "why", "vague_lab",
             "diagnosis", "confirm_yes", "confirm_no"}
LEVELS = {"clerk", "pgy", "r"}
ORDER_FIELDS = {"kind", "id", "dose", "route", "rate", "freq", "target", "negated", "confirm", "modify"}


def load(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))


def topics(fname):
    out = {}
    for g in load(LEX / fname)["groups"]:
        for t in g["topics"]:
            out[t["id"]] = bool(t.get("questions") or t.get("questions_colloquial") or t.get("questions_whole"))
    return out


def main():
    orders = {o["id"] for o in load(LEX / "orders.json")["orders"]}
    classes = {c["id"] for c in load(LEX / "drug_classes.json")["classes"]}
    hist = topics("history_topics.json")
    exam = topics("exam_topics.json")
    files = [CASES_DIR / a for a in sys.argv[1:]] or sorted(CASES_DIR.glob("*.json"))

    total_err = 0
    for f in files:
        d = load(f)
        errors, pending = [], []
        ids = set()
        tags = Counter()

        def check_ref(cid, kind, ref):
            """回傳 None 表示可以用；字串表示要等字庫補"""
            if kind == "order":
                return None if ref in orders else f"醫囑 {ref} 不在 orders.json"
            if kind == "class":
                return None if ref in classes else f"種類 {ref} 不在 drug_classes.json"
            if kind == "history":
                if ref.startswith("hpi.") and ref not in hist:
                    return None
                if ref not in hist:
                    errors.append(f"{cid}：病史主題 {ref} 不在 history_topics.json")
                    return None
                return None if hist[ref] else f"病史主題 {ref} 的問法還沒填"
            if kind == "exam":
                if ref not in exam:
                    errors.append(f"{cid}：理學檢查主題 {ref} 不在 exam_topics.json")
                    return None
                return None if exam[ref] else f"理學檢查主題 {ref} 的問法還沒填"
            return None

        for c in d.get("cases", []):
            cid = c.get("id", "?")
            if cid in ids:
                errors.append(f"{cid}：id 重複")
            ids.add(cid)
            if not c.get("input"):
                errors.append(f"{cid}：沒有 input")
            if c.get("level") and c["level"] not in LEVELS:
                errors.append(f"{cid}：level 只能是 {sorted(LEVELS)}")
            ctx = c.get("context")
            if ctx:
                if "nurse_last" not in ctx:
                    errors.append(f"{cid}：context 要有 nurse_last")
                pend = ctx.get("pending")
                if pend is not None:
                    if pend.get("asking") not in ASKING:
                        errors.append(f"{cid}：pending.asking 只能是 {sorted(ASKING)}")
                    if pend.get("id") and pend["id"] not in orders:
                        errors.append(f"{cid}：pending.id {pend['id']} 不在 orders.json")
            exp = c.get("expect")
            if not isinstance(exp, list) or not exp:
                errors.append(f"{cid}：expect 要是非空的清單")
                continue
            tags.update(c.get("tags", []))
            why = []
            for e in exp:
                k = e.get("kind")
                if k not in KINDS:
                    errors.append(f"{cid}：kind「{k}」不認得")
                    continue
                if k == "order":
                    extra = set(e) - ORDER_FIELDS
                    if extra:
                        errors.append(f"{cid}：order 有不認得的欄位 {sorted(extra)}")
                    if "dose" in e and set(e["dose"]) != {"value", "unit"}:
                        errors.append(f"{cid}：dose 要有 value 和 unit")
                if k == "function" and e.get("id") not in FUNCTIONS:
                    errors.append(f"{cid}：function「{e.get('id')}」不認得")
                if k == "function" and e.get("id") == "dose_query":
                    r = check_ref(cid, "order", e.get("target", ""))
                    if r: why.append(r)
                if k in ("order", "class", "history", "exam"):
                    r = check_ref(cid, k, e.get("id", ""))
                    if r: why.append(r)
                if k == "ambiguous":
                    for ref in e.get("candidates", []):
                        kind = "order" if ref in orders else ("history" if ref in hist else ("exam" if ref in exam else None))
                        if kind is None:
                            why.append(f"候選 {ref} 不在字庫")
                        else:
                            r = check_ref(cid, kind, ref)
                            if r: why.append(r)
            if why:
                pending.append((cid, c["input"], why))

        status = "✅" if not errors else "❌"
        n = len(d.get("cases", []))
        print(f"{status} {f.name}：{n} 題，{len(errors)} 個錯誤，{len(pending)} 題要等字庫補")
        print("   標籤：" + "、".join(f"{t} {k}" for t, k in tags.most_common()))
        for e in errors:
            print(f"   錯誤：{e}")
        for cid, inp, why in pending:
            print(f"   待字庫：{cid}「{inp}」— {'；'.join(why)}")
        total_err += len(errors)
    sys.exit(1 if total_err else 0)


if __name__ == "__main__":
    main()
