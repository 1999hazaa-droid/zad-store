"""يشغّل أداة Playwright موجودة على محرك آخر دون تعديلها:  python shim.py <chromium|firefox|webkit|samsung> script.py args…
samsung = محاكاة فقط (Chromium مع معرّف Samsung Internet ومقاسات Galaxy)، وليست متصفح سامسونج."""
import os, runpy, sys
import playwright.sync_api as S
engine, script = sys.argv[1], os.path.abspath(sys.argv[2])
UA = "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36"
orig = S.sync_playwright
class Eng:
    def __init__(s, bt): s.bt = bt
    def launch(s, **kw):
        b = s.bt.launch(**kw); nc = b.new_context
        def new_context(**k):
            if engine == "firefox": k.pop("is_mobile", None)
            if engine == "samsung": k.setdefault("user_agent", UA)
            return nc(**k)
        b.new_context = new_context
        print("BROWSER", engine, b.version, flush=True)
        return b
class P:
    def __init__(s, p): s.p = p
    def __getattr__(s, n): return getattr(s.p, n)
    @property
    def chromium(s): return Eng(getattr(s.p, "chromium" if engine == "samsung" else engine))
class CM:
    def __enter__(s): s.c = orig(); return P(s.c.__enter__())
    def __exit__(s, *a): return s.c.__exit__(*a)
S.sync_playwright = lambda: CM()
sys.argv = [script] + sys.argv[3:]
sys.path.insert(0, os.path.dirname(script))
runpy.run_path(script, run_name="__main__")
