"""產生要部署的網站到 dist/（Cloudflare 建置時執行）。

只複製網頁會讀到的檔案（白名單）：refs/、docs/、tests/、tools/、
各 source/、review.md 等都不放上網站。新增的資料夾預設不公開。
"""
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"

# 整個資料夾複製（會略過 SKIP_NAMES）
DIRS = ["web", "engine", "config"]
SKIP_NAMES = {".DS_Store", "__pycache__", "README.md"}

REDIRECT = """<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<title>OncallSimulator</title>
<meta http-equiv="refresh" content="0; url=web/">
</head>
<body><a href="web/">進入模擬值班</a></body>
</html>
"""


def copy_file(src: Path):
    dst = DIST / src.relative_to(ROOT)
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def copy_tree(src: Path):
    for p in sorted(src.rglob("*")):
        if p.is_file() and not (SKIP_NAMES & set(p.relative_to(ROOT).parts)):
            copy_file(p)


def main():
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()

    for d in DIRS:
        copy_tree(ROOT / d)

    # lexicon：只要最上層的 JSON（source/ 的 xlsx 不放）
    for p in sorted((ROOT / "lexicon").glob("*.json")):
        copy_file(p)

    # cases：病例清單、每個病例的 case.json 和 images/（不含 _template、source/、review.md）
    copy_file(ROOT / "cases" / "catalog.json")
    for case_dir in sorted((ROOT / "cases").iterdir()):
        if not case_dir.is_dir() or case_dir.name.startswith("_"):
            continue
        case_json = case_dir / "case.json"
        if case_json.exists():
            copy_file(case_json)
        images = case_dir / "images"
        if images.is_dir():
            copy_tree(images)

    (DIST / "index.html").write_text(REDIRECT, encoding="utf-8")

    n = sum(1 for p in DIST.rglob("*") if p.is_file())
    print(f"dist/：{n} 個檔案")


if __name__ == "__main__":
    main()
