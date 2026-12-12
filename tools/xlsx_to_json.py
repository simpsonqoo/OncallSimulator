#!/usr/bin/env python3
"""把醫囑同義詞表（xlsx）轉成程式用的 JSON。

來源：lexicon/source/模擬值班醫囑同義詞表.xlsx（人工編輯這一份）
輸出：lexicon/orders.json、lexicon/verb_hints.json（不要手動改，改 xlsx 再重跑）

用法：python3 tools/xlsx_to_json.py
只用 Python 標準函式庫，不需要安裝套件。
"""
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from datetime import date
from pathlib import Path

# Windows 的主控台和管線預設是 cp950，印 ✅ 這類字元會當掉
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "lexicon" / "source" / "模擬值班醫囑同義詞表.xlsx"
OUT_DIR = ROOT / "lexicon"

NS = {
    "m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "rel": "http://schemas.openxmlformats.org/package/2006/relationships",
}

# xlsx 欄位標題 → JSON 欄位名稱。xlsx 新增欄位時，在這裡加一行。
ORDER_COLUMNS = {
    "ID": "id",
    "類別": "category",
    "標準名稱": "name",
    "同義詞（以 | 分隔）": "synonyms",
    "易混淆寫法（同一寫法也對應到）": "ambiguous",
    "備註": "note",
    "預設劑量": "default_dose",
    "預設途徑": "default_route",
    "口語名稱": "spoken",
}
VERB_COLUMNS = {"動詞或關鍵字": "keywords", "傾向的類別": "categories", "例子": "examples"}


def read_sheets(path):
    z = zipfile.ZipFile(path)
    shared = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS):
            shared.append("".join(t.text or "" for t in si.iter(f"{{{NS['m']}}}t")))
    rels = {
        r.get("Id"): r.get("Target")
        for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels")).findall("rel:Relationship", NS)
    }
    sheets = {}
    for s in ET.fromstring(z.read("xl/workbook.xml")).find("m:sheets", NS):
        target = rels[s.get(f"{{{NS['r']}}}id")].lstrip("/")
        target = target if target.startswith("xl/") else "xl/" + target
        rows = []
        for row in ET.fromstring(z.read(target)).iter(f"{{{NS['m']}}}row"):
            cells = {}
            for c in row.findall("m:c", NS):
                col = re.match(r"[A-Z]+", c.get("r")).group()
                idx = 0
                for ch in col:
                    idx = idx * 26 + ord(ch) - 64
                t, v = c.get("t"), c.find("m:v", NS)
                if t == "s" and v is not None:
                    val = shared[int(v.text)]
                elif t == "inlineStr":
                    val = "".join(x.text or "" for x in c.iter(f"{{{NS['m']}}}t"))
                else:
                    val = v.text if v is not None else None
                cells[idx - 1] = val
            if cells:
                rows.append([cells.get(i) for i in range(max(cells) + 1)])
        sheets[s.get("name")] = rows
    return sheets


def split_list(text, sep):
    if not text:
        return []
    return [x.strip() for x in re.split(sep, text) if x.strip()]


def to_records(rows, columns):
    header = [(h or "").strip() for h in rows[0]]
    unknown = [h for h in header if h and h not in columns]
    if unknown:
        sys.exit(f"xlsx 有不認得的欄位：{unknown}，請在 tools/xlsx_to_json.py 的欄位表加上對應")
    out = []
    for r in rows[1:]:
        rec = {columns[h]: (r[i].strip() if i < len(r) and isinstance(r[i], str) else (r[i] if i < len(r) else None))
               for i, h in enumerate(header) if h}
        if any(v for v in rec.values()):
            out.append(rec)
    return out


def main():
    sheets = read_sheets(SRC)
    orders = to_records(sheets["同義詞表"], ORDER_COLUMNS)
    for o in orders:
        o["synonyms"] = split_list(o.get("synonyms"), r"\|")
        o["ambiguous"] = split_list(o.get("ambiguous"), r"[；;]")
        o.setdefault("default_dose", None)
        o.setdefault("default_route", None)
        o["spoken"] = o.get("spoken") or None  # 護理師回覆時用的叫法（Kalimate、K）；沒填就用標準名稱

    ids = [o["id"] for o in orders]
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        sys.exit(f"ID 重複：{dup}")

    verbs = to_records(sheets["動詞提示"], VERB_COLUMNS)
    for v in verbs:
        v["keywords"] = split_list(v.get("keywords"), r"[、,，]")
        v["categories"] = split_list(v.get("categories"), r"[、,，]")

    meta = {"generated_from": str(SRC.relative_to(ROOT)), "generated_on": date.today().isoformat(),
            "note": "由 tools/xlsx_to_json.py 產生，請改 xlsx 後重跑，不要手動編輯"}
    (OUT_DIR / "orders.json").write_text(
        json.dumps({"_meta": meta, "orders": orders}, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT_DIR / "verb_hints.json").write_text(
        json.dumps({"_meta": meta, "verb_hints": verbs}, ensure_ascii=False, indent=1), encoding="utf-8")

    n_syn = sum(len(o["synonyms"]) for o in orders)
    n_amb = sum(1 for o in orders if o["ambiguous"])
    print(f"orders.json：{len(orders)} 個項目、{n_syn} 個寫法、{n_amb} 個項目有易混淆寫法")
    print(f"verb_hints.json：{len(verbs)} 組")


if __name__ == "__main__":
    main()
