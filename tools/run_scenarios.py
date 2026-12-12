#!/usr/bin/env python3
"""跑病例引擎的劇本（tests/scenarios/*.json）。引擎是 JavaScript（engine/），這支工具找一個 JS 執行環境來跑：
macOS 內建的 JavaScriptCore（jsc），或 Node.js。jsc 不能列資料夾，所以由這裡列出劇本檔名傳進去。

用法：python3 tools/run_scenarios.py [-v] [劇本檔名 ...]
  -v  逐步印出輸入、護理師回覆、檢驗、狀態變化
只用 Python 標準函式庫。
"""
import shutil
import subprocess
import sys
from pathlib import Path

# Windows 的主控台和管線預設是 cp950，印 ✅ 這類字元會當掉
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
RUNNER = "tests/run_scenarios.mjs"
JSC = Path("/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc")


def main():
    flags = [a for a in sys.argv[1:] if a.startswith("-")]
    names = [Path(a).name for a in sys.argv[1:] if not a.startswith("-")]
    if not names:
        names = sorted(p.name for p in (ROOT / "tests" / "scenarios").glob("*.json"))
    if not names:
        print("tests/scenarios/ 裡沒有劇本")
        sys.exit(1)
    args = [*flags, *names]
    if JSC.exists():
        cmd = [str(JSC), "-m", RUNNER, "--", *args]
    elif shutil.which("node"):
        cmd = ["node", RUNNER, *args]
    else:
        print("找不到 JavaScript 執行環境：macOS 內建 jsc，或請安裝 Node.js")
        sys.exit(2)
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    sys.stdout.write(r.stdout)
    sys.stderr.write(r.stderr)
    # jsc 遇到例外時結束碼不一定非 0，用輸出判斷
    ok = r.returncode == 0 and "Exception" not in r.stderr and "Error" not in r.stderr
    last = [l for l in r.stdout.splitlines() if l.startswith("== 劇本")]
    if not ok or not last:
        sys.exit(1)
    passed, total = last[-1].split()[2].split("/")
    sys.exit(0 if passed == total else 1)


if __name__ == "__main__":
    main()
