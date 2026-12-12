#!/usr/bin/env python3
"""從各病例的 meta 產生病例清單 cases/catalog.json，給網頁的「自己選」和「隨機抽」使用。

用法：python3 tools/build_catalog.py
不要手動改 catalog.json，改病例的 meta 後重跑。規格見 docs/case_selection.md。
只用 Python 標準函式庫。
"""
import json
import sys
from datetime import date
from pathlib import Path

# Windows 的主控台和管線預設是 cp950，印 ✅ 這類字元會當掉
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
CASES = ROOT / "cases"


def main():
    entries, problems = [], []
    for d in sorted(CASES.iterdir()):
        f = d / "case.json"
        if d.name.startswith("_") or not f.exists():
            continue
        m = json.loads(f.read_text(encoding="utf-8")).get("meta", {})
        missing = [k for k in ("number", "chief_complaint", "reveal_label", "status") if not m.get(k)]
        if missing:
            problems.append(f"{d.name} 的 meta 缺少 {missing}")
            continue
        entries.append({
            "number": m["number"],
            "case_id": d.name,
            "chief_complaint": m["chief_complaint"],
            "reveal_label": m["reveal_label"],
            "status": m["status"],
            "difficulty": m.get("difficulty"),
            "est_minutes": m.get("est_minutes"),
            "category": m.get("category"),
        })
    nums = [e["number"] for e in entries]
    dup = sorted({n for n in nums if nums.count(n) > 1})
    if dup:
        problems.append(f"編號重複：{dup}")
    if problems:
        sys.exit("無法產生 catalog：\n" + "\n".join(problems))

    entries.sort(key=lambda e: e["number"])
    out = {
        "_meta": {"generated_on": date.today().isoformat(),
                  "note": "由 tools/build_catalog.py 產生，請改病例的 meta 後重跑，不要手動編輯",
                  "spoiler_fields": ["chief_complaint", "reveal_label", "category"],
                  "說明": "spoiler_fields 預設不顯示：chief_complaint 打開「顯示主訴」才顯示，reveal_label 和 category 只在回饋顯示"},
        "cases": entries,
    }
    (CASES / "catalog.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"catalog.json：{len(entries)} 個病例（" +
          "、".join(f"{e['number']} {e['status']}" for e in entries) + "）")


if __name__ == "__main__":
    main()
