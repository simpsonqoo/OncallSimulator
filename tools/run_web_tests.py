#!/usr/bin/env python3
"""跑網頁介面裡不碰 DOM 的部分的測試（tests/run_web_tests.mjs），並用劇本從頭玩一次（教學、正式各一次）。
用 macOS 內建的 JavaScriptCore（jsc），沒有的話用 Node.js。

用法：python3 tools/run_web_tests.py [-v] [劇本檔名 ...]
  沒給劇本：玩 hyperk_ckd4 的標準解法（PGY、R）
  -v  印出每一項測試，和從頭玩的整串對話（純文字）
只用 Python 標準函式庫。
"""
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RUNNER = "tests/run_web_tests.mjs"
JSC = Path("/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc")
DEFAULT_PLAYS = ["hyperk_ckd4_standard_pgy.json", "hyperk_ckd4_standard_r.json"]


def main():
    flags = [a for a in sys.argv[1:] if a.startswith("-")]
    names = [Path(a).name for a in sys.argv[1:] if not a.startswith("-")] or DEFAULT_PLAYS
    args = [*flags, *names]
    if JSC.exists():
        cmd = [str(JSC), "-m", RUNNER, "--", *args]
    elif shutil.which("node"):
        cmd = ["node", RUNNER, *args]
    else:
        print("找不到 JavaScript 執行環境：macOS 內建 jsc，或請安裝 Node.js")
        sys.exit(2)
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    sys.stdout.write(r.stdout)
    sys.stderr.write(r.stderr)
    last = [l for l in r.stdout.splitlines() if l.startswith("== 網頁測試")]
    ok = r.returncode == 0 and "Exception" not in r.stderr and "Error" not in r.stderr and last
    if ok:
        done, total = last[-1].split()[2].split("/")
        ok = done == total
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
