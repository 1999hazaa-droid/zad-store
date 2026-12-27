#!/usr/bin/env python3
"""صور الألعاب المسطحة قبل وبعد (قراءة فقط)"""
import argparse, functools, http.server, json, os, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument("--shard", type=int, default=0); ap.add_argument("--shards", type=int, default=1); ap.add_argument("--out", default="audit")
A = ap.parse_args(); os.makedirs(A.out, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
top = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(top, "zad-store"))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=top))
threading.Thread(target=srv.serve_forever, daemon=True).start()
site = f"http://127.0.0.1:{srv.server_port}/zad-store/"
ids = "k_shape,k_cmatch,k6_sort,k_build,k6_build,k5_plant,k5_road,k6_jump,k6_lanes,k6_simon,k6_tap,k6_amaze,k5_maze,k6_code,frac4,k4_builder".split(",")
START = ("#zstgo", '.lvcard[data-l="1"]', ".zak-lv", ".zak-l", "#stage .lvpick button:not([disabled])")
res = {}
with sync_playwright() as p:
    br = p.chromium.launch(args=["--no-sandbox"])
    for flag in ("0", "1"):
        c = br.new_context(viewport={"width": 390, "height": 844}, service_workers="block", has_touch=True)
        c.route("**/*supabase.co/**", lambda r: r.abort())
        for gid in ids[A.shard::A.shards]:
            pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:100]))
            try:
                pg.goto(f"{site}games/?zb3={flag}#g={gid}"); pg.wait_for_selector("#stage *", timeout=10000); pg.wait_for_timeout(600)
                for _ in range(3):
                    for sel in START:
                        loc = pg.locator(sel)
                        if loc.count() and loc.first.is_visible():
                            try: loc.first.click(force=True, timeout=2000)
                            except Exception: pass
                            pg.wait_for_timeout(700); break
                    else: break
                pg.wait_for_timeout(900); pg.screenshot(path=f"{A.out}/{gid}-{flag}.jpg", type="jpeg", quality=60)
            except Exception as e: errs.append(str(e)[:120])
            res[f"{gid}-{flag}"] = errs[:3]; pg.close()
        c.close()
    br.close()
json.dump(res, open(f"{A.out}/res-{A.shard}.json", "w"), ensure_ascii=False)
