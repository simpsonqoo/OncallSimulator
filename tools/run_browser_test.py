#!/usr/bin/env python3
"""用 Chrome 無頭模式跑瀏覽器測試（tests/browser/play.html）：真的 DOM，照劇本模擬打字和點按鈕。
會自己在背景開 http.server（專案根目錄），跑完關掉。

用法：python3 tools/run_browser_test.py [--shot 資料夾] [劇本檔名 ...]
  沒給劇本：hyperk_ckd4 的標準解法（PGY 教學、PGY 正式、R 正式）和幾個暫停、退回的劇本
  --shot 資料夾：每一份另外存練習畫面、回饋畫面、看正確做法、示範參考的截圖
需要 Google Chrome（macOS 或 Windows 的預設安裝位置）。只用 Python 標準函式庫。
"""
import functools
import http.server
import re
import shutil
import subprocess
import tempfile
import sys
import threading
import urllib.parse
from pathlib import Path

# Windows 的主控台和管線預設是 cp950，印 ✅ 這類字元會當掉
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
def find_chrome():
    """macOS、Windows 的預設安裝位置，或 PATH 上的 chrome。找不到回傳 None。"""
    import os
    candidates = [Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")]
    for env in ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"):
        if os.environ.get(env):
            candidates.append(Path(os.environ[env]) / "Google" / "Chrome" / "Application" / "chrome.exe")
    for p in candidates:
        if p.exists():
            return p
    for name in ("google-chrome", "chrome", "chromium"):
        if shutil.which(name):
            return Path(shutil.which(name))
    return None


CHROME = find_chrome()
DEFAULT = [
    ("hyperk_ckd4_standard_pgy.json", "teaching"),
    ("hyperk_ckd4_standard_pgy.json", "formal"),
    ("hyperk_ckd4_standard_r.json", "formal"),
    ("hyperk_ckd4_teaching_undo.json", "teaching"),
    ("hyperk_ckd4_teaching_continue.json", "teaching"),
    ("hyperk_ckd4_decision_choice.json", "teaching"),
    ("hyperk_ckd4_score_kcl_teaching.json", "teaching"),
    ("hyperk_ckd4_hints.json", "teaching"),
    ("hyperk_ckd4_workup_vitals.json", "teaching"),
    # fever_obstructive_pyelo（病例 10）
    ("fever_obstructive_pyelo_standard_pgy.json", "teaching"),
    ("fever_obstructive_pyelo_standard_pgy.json", "formal"),
    ("fever_obstructive_pyelo_standard_r.json", "formal"),
    ("fever_obstructive_pyelo_route_p2_shock_back.json", "teaching"),
    ("fever_obstructive_pyelo_workup_by_state.json", "teaching"),
    ("fever_obstructive_pyelo_decision_p6.json", "teaching"),
    # febrile_neutropenia（病例 11）
    ("febrile_neutropenia_standard_pgy.json", "teaching"),
    ("febrile_neutropenia_standard_pgy.json", "formal"),
    ("febrile_neutropenia_standard_r.json", "formal"),
    ("febrile_neutropenia_shock_abx_then_fluid.json", "teaching"),
    ("febrile_neutropenia_workup_by_state.json", "teaching"),
    ("febrile_neutropenia_decision_p3.json", "teaching"),
    # cppd_pseudogout（病例 12）
    ("cppd_pseudogout_standard_pgy.json", "teaching"),
    ("cppd_pseudogout_standard_pgy.json", "formal"),
    ("cppd_pseudogout_standard_r.json", "formal"),
    ("cppd_pseudogout_core_only_teaching.json", "teaching"),
    ("cppd_pseudogout_workup_by_state.json", "teaching"),
    ("cppd_pseudogout_decision_p3.json", "teaching"),
    ("cppd_pseudogout_view_reports.json", "teaching"),
    ("febrile_neutropenia_view_reports.json", "formal"),
]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


PROFILE = None  # 暫時的 Chrome 設定檔資料夾，不碰使用者自己的 Chrome


def chrome(args):
    return subprocess.run([str(CHROME), "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
                           f"--user-data-dir={PROFILE}",
                           "--virtual-time-budget=20000", *args], capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120)


def main():
    argv = sys.argv[1:]
    shot = None
    if "--shot" in argv:
        i = argv.index("--shot")
        shot = Path(argv[i + 1]).resolve()
        shot.mkdir(parents=True, exist_ok=True)
        del argv[i:i + 2]
    runs = [(Path(a).name, None) for a in argv] or DEFAULT
    if CHROME is None:
        print("找不到 Google Chrome，跳過瀏覽器測試")
        sys.exit(2)

    global PROFILE
    PROFILE = tempfile.mkdtemp(prefix="sim_chrome_")
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}/tests/browser/play.html"
    ok_all = True
    try:
        for name, mode in runs:
            params = {"scenario": name, "screen": "result"}
            if mode:
                params["mode"] = mode
            url = f"{base}?{urllib.parse.urlencode(params)}"
            r = chrome(["--dump-dom", url])
            m = re.search(r'<pre id="result"[^>]*>(.*?)</pre>', r.stdout, re.S)
            text = (m.group(1) if m else f"沒有結果\n{r.stderr[-2000:]}").replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&")
            ok = text.startswith("PASS")
            ok_all &= ok
            print(f"{'✓' if ok else '✗'} {name}（{mode or '劇本的模式'}）")
            for line in text.splitlines()[1:]:
                print(f"    {line}")
            if shot:
                stem = f"{Path(name).stem}_{mode or 'own'}"
                # 練習畫面拍三種寬度：手機、窄（右邊欄收成抽屜）、寬（右邊欄在旁邊）
                for screen, size in (("play", "820,1300"), ("play_phone", "500,844"), ("play_wide", "1280,900"), ("debrief", "820,1300"), ("fix_wide", "1280,900"), ("demo_wide", "1280,900")):
                    p = dict(params, screen=screen.split("_")[0])
                    page = base.replace("play.html", "phone.html") if screen.endswith("_phone") else base  # 手機寬度放進 iframe 拍
                    chrome([f"--screenshot={shot / f'{stem}_{screen}.png'}", f"--window-size={size}",
                            f"{page}?{urllib.parse.urlencode(p)}"])
    finally:
        srv.shutdown()
        shutil.rmtree(PROFILE, ignore_errors=True)
    sys.exit(0 if ok_all else 1)


if __name__ == "__main__":
    main()
