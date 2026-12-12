#!/usr/bin/env python3
"""跑比對器測試集（tests/parser_cases/）。比對器是 JavaScript（engine/），這支工具找一個 JS 執行環境來跑：
macOS 內建的 JavaScriptCore（jsc），或 Node.js。

用法：python3 tools/run_parser_tests.py [-v] [檔名 ...]
  -v  失敗的題目也列出應該和實際的結果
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
RUNNER = "tests/run_parser_tests.mjs"
JSC = Path("/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc")


def main():
    args = sys.argv[1:]
    if JSC.exists():
        cmd = [str(JSC), "-m", RUNNER, "--", *args]
    elif shutil.which("node"):
        cmd = ["node", RUNNER, *args]
    else:
        print("找不到 JavaScript 執行環境：macOS 內建 jsc，或請安裝 Node.js")
        sys.exit(2)
    r = subprocess.run(cmd, cwd=ROOT)
    sys.exit(r.returncode)


if __name__ == "__main__":
    main()
