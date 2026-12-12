#!/usr/bin/env python3
"""跑網頁介面裡不碰 DOM 的部分的測試（tests/run_web_tests.mjs），並用劇本從頭玩一次（教學、正式各一次）。
用 macOS 內建的 JavaScriptCore（jsc），沒有的話用 Node.js。

用法：python3 tools/run_web_tests.py [-v] [劇本檔名 ...]
  沒給劇本：玩 hyperk_ckd4 的標準解法（PGY、R）和 fever_obstructive_pyelo、febrile_neutropenia、cppd_pseudogout 的幾份劇本
  -v  印出每一項測試，和從頭玩的整串對話（純文字）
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
RUNNER = "tests/run_web_tests.mjs"
JSC = Path("/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc")
DEFAULT_PLAYS = [
    "hyperk_ckd4_standard_pgy.json", "hyperk_ckd4_standard_r.json",
    # fever_obstructive_pyelo（病例 10）
    "fever_obstructive_pyelo_standard_pgy.json", "fever_obstructive_pyelo_standard_r.json", "fever_obstructive_pyelo_standard_clerk.json",
    "fever_obstructive_pyelo_route_p2_shock_back.json", "fever_obstructive_pyelo_workup_by_state.json",
    "fever_obstructive_pyelo_hints.json", "fever_obstructive_pyelo_decision_p6.json", "fever_obstructive_pyelo_delay_abx_teaching.json",
    # febrile_neutropenia（病例 11）
    "febrile_neutropenia_standard_pgy.json", "febrile_neutropenia_standard_r.json", "febrile_neutropenia_standard_clerk.json",
    "febrile_neutropenia_shock_abx_then_fluid.json", "febrile_neutropenia_workup_by_state.json", "febrile_neutropenia_hints.json",
    "febrile_neutropenia_decision_p3.json", "febrile_neutropenia_delay_abx_teaching.json",
    # cppd_pseudogout（病例 12）
    "cppd_pseudogout_standard_pgy.json", "cppd_pseudogout_standard_r.json", "cppd_pseudogout_standard_clerk.json", "cppd_pseudogout_core_only.json",
    "cppd_pseudogout_workup_by_state.json", "cppd_pseudogout_hints.json", "cppd_pseudogout_decision_p3.json", "cppd_pseudogout_delay_tap_teaching.json",
]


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
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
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
