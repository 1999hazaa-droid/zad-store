#!/usr/bin/env python3
"""المرحلة ١ من دليل زاد البصري: صور قبل/بعد وفحص النجوم والمكافأة.
python3 maint/unify_test.py --out unify-shots"""
import argparse, functools, http.server, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument("--out", default="unify-shots"); OUT = ap.parse_args().out
os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
top = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(top, "zad-store"))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=top))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_port}/zad-store/games/"
fails = []
def check(c, m):
    if not c: fails.append(m); print("FAIL", m)
ANS = "#stage #opts .opt:not(.dim), #stage .tgb.tg-opt, #stage .tgb.st-op"
SIZES = [(390, 844), (375, 667), (844, 390), (820, 1180), (1180, 820), (1366, 768)]
GAMES = ["zs_hotcold", "zd_spot", "zm_homes", "zm_jobs", "zm_food", "zm_func", "zm_num", "zm_abc", "zm_shape"]
with sync_playwright() as p:
    br = p.chromium.launch(args=["--no-sandbox"])
    for w, h in SIZES:
        for flag in ((0, 1) if (w, h) in ((390, 844), (844, 390)) else (1,)):
            c = br.new_context(viewport={"width": w, "height": h}, service_workers="block")
            c.route("**/*supabase.co/**", lambda r: r.abort())
            for gid in GAMES:
                tag = f"{gid}-{w}x{h}-zlk{flag}"
                pg = c.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
                try:
                    if gid in ("huroofi", "adv"):  # صفحتان خارج #g=
                        pg.goto(f"{base}huroofi/index.html?zlk={flag}" if gid == "huroofi" else f"{base}?zlk={flag}"); pg.wait_for_timeout(2500)
                        if gid == "adv" and pg.locator("#adv").count(): pg.locator("#adv").first.click(force=True); pg.wait_for_timeout(1500)
                        steps = [".ages button", ".grid button", ".big"] if gid == "huroofi" else [".advcard"]
                        pg.screenshot(path=f"{OUT}/{tag}.jpg", type="jpeg", quality=80)
                        for i, sel in enumerate(steps):
                            if pg.locator(sel).count():
                                pg.locator(sel).first.click(force=True); pg.wait_for_timeout(1200)
                                pg.screenshot(path=f"{OUT}/{tag}-s{i}.jpg", type="jpeg", quality=80)
                        over = pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
                        check(over <= 1, f"{tag} hscroll {over}")
                        check(not errs, f"{tag} js {errs[:2]}"); print("done", tag); pg.close(); continue
                    pg.goto(f"{base}?zlk={flag}#g={gid}"); pg.wait_for_timeout(1500)
                    if pg.query_selector("#stage .lvpick button"): pg.click("#stage .lvpick button:not([disabled])")
                    if pg.locator("#zstgo").count():  # شاشة «ابدأ اللعب»
                        pg.screenshot(path=f"{OUT}/{tag}-intro.jpg", type="jpeg", quality=70)
                        check(pg.evaluate("document.body.classList.contains('znl')") == bool(flag), f"{tag} intro look")
                    for sel in ("#zstgo", '.lvcard[data-l="1"]', ".zak-lv"):
                        if pg.locator(sel).count():
                            try: pg.locator(sel).first.click(force=True, timeout=3000)
                            except Exception: print("click skipped", tag)  # القائمة تُعاد رسمها
                            pg.wait_for_timeout(900)
                    if gid.startswith("zs_"):
                        for _ in range(8):
                            if pg.locator("#stage .zso").count(): break
                            if pg.locator("#zstgo").count(): pg.click("#zstgo", force=True)
                            pg.wait_for_timeout(600)
                        if not pg.locator("#stage .zso").count():
                            pg.screenshot(path=f"{OUT}/{tag}-menu.jpg", type="jpeg", quality=60)
                            pg.evaluate("""()=>{const s=document.querySelector('#stage');window.ZSORT.play(s,{stage:'g1',level:1,img:n=>n.indexOf('owl:')===0?'../images/owl/sm/owl-'+n.slice(4)+'.webp':'../images/zad/'+n+'.webp',sound:p=>'audio/'+p,done:()=>{}})}""")
                    pg.wait_for_selector("#stage *", timeout=15000); pg.wait_for_timeout(1500)
                    pg.screenshot(path=f"{OUT}/{tag}.jpg", type="jpeg", quality=80)
                    if gid == "k_flower":
                        n = pg.evaluate("document.querySelectorAll('.zfl-pot svg image').length")
                        check(n == (pg.locator('.zfl-pot').count() if flag else 0) and pg.locator('.zfl-pot').count() > 0, f"{tag} pots {n}")
                    if gid == "k_nfish":
                        pg.locator('.zfs-fish[data-n="1"]').click(force=True); pg.wait_for_timeout(900)
                        check(pg.locator('.zfs-slots span.on').count() == 1, f"{tag} catch 1")
                        pg.screenshot(path=f"{OUT}/{tag}-ok.jpg", type="jpeg", quality=80)
                    if gid == "zd_spot":
                        want = pg.locator("#stage .zd-dots i").count()
                        for i in range(pg.locator('#stage .zd-pic[data-side="a"] .zd-cell').count()):
                            pg.locator('#stage .zd-pic[data-side="a"] .zd-cell').nth(i).click(force=True); pg.wait_for_timeout(120)
                            if pg.locator("#stage .zd-dots i.on").count() == want: break
                        check(want > 0 and pg.locator("#stage .zd-dots i.on").count() == want, f"{tag} found all {want}")
                        pg.screenshot(path=f"{OUT}/{tag}-ok.jpg", type="jpeg", quality=80)
                    if gid == "k_flower":
                        # سقي فعلي في المستويات الثلاثة، ومنها المستوى الذي يسمّي لون الأصيص
                        for li in (1, 2):  # المستوى ١ يبدأ جولة جديدة فور السقي
                            pg.goto(f"{base}?zlk={flag}#g=k_flower"); pg.reload(); pg.wait_for_timeout(1500)
                            for sel in ("#zstgo", '.lvcard[data-l="1"]'):
                                if pg.locator(sel).count(): pg.locator(sel).first.click(force=True); pg.wait_for_timeout(1200)
                            check(pg.locator(".zak-l").count() > li, f"{tag} level menu {li+1}")
                            if pg.locator(".zak-l").count() <= li: print("menu", tag, pg.evaluate("document.querySelector('#stage').innerHTML.slice(0,400)")); break
                            pg.locator(".zak-l").nth(li).click(force=True); pg.wait_for_timeout(900)
                            pots = pg.locator(".zfl-pot"); got = 0
                            for k in range(pots.count()):
                                box = pots.nth(k).bounding_box(); size = pg.locator(".zfl-can").bounding_box()["width"]
                                x = box["x"] + box["width"] / 2 + .395 * size; y = box["y"] + box["height"] * .68 - 50 - .052 * size
                                pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + 1, y + 1)
                                pg.wait_for_timeout(4500); pg.screenshot(path=f"{OUT}/{tag}-W{li+1}.jpg", type="jpeg", quality=80); pg.mouse.up(); pg.wait_for_timeout(600)
                                got = pg.locator(".zfl-slots span.on").count()
                                if got: break
                            check(got >= 1, f"{tag} level{li+1} water {got}")
                            hrefs = pg.evaluate("[...document.querySelectorAll('.zfl-pot')].map(e=>[e.dataset.c,(e.querySelector('svg image')||{getAttribute:()=>''}).getAttribute('href')])")
                            print("pots", tag, li + 1, hrefs)
                            pg.screenshot(path=f"{OUT}/{tag}-L{li+1}.jpg", type="jpeg", quality=80)
                    n = pg.evaluate("document.querySelectorAll('#dots .zf-stars img').length")
                    total = pg.evaluate("+((document.querySelector('#dots .hq')||{}).textContent||'').split(' ').pop()||0")
                    check(n == (total if flag and 1 < total <= 10 else 0), f"{tag} stars {n}/{total}")
                    check(not (flag and h <= 500 and pg.is_visible("#dots .zf-stars")), f"{tag} stars on short screen")
                    pics = pg.evaluate("[...document.querySelectorAll('#stage .zf-pic')].map(i=>i.complete&&i.naturalWidth>0)")
                    check((not pics or (flag and all(pics))), f"{tag} pic {pics}")
                    if pics: print("pic", tag)
                    over = pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
                    check(over <= 1, f"{tag} hscroll {over}")
                    for i in range(6):
                        hs = [x for x in pg.query_selector_all(ANS) if x.is_visible() and x.is_enabled()]
                        if not hs: break
                        try: hs[i % len(hs)].click(timeout=2000)
                        except Exception: print("click skipped", tag)  # أزرار تتحرك أو يُعاد رسمها
                        pg.wait_for_timeout(350)
                        if pg.query_selector("#stage .opt.ok, #stage .tgb.ok, #stage .st-op.ok"):
                            cheer = pg.query_selector(".zf-cheer") is not None
                            check(cheer == (bool(flag) and gid != "ayahend"), f"{tag} cheer={cheer}")
                            if gid in ("k6_sit", "k6_g3hab", "k6_g3safe"): check((pg.query_selector(".zf-kid") is not None) == bool(flag), f"{tag} kid")
                            pg.screenshot(path=f"{OUT}/{tag}-ok.jpg", type="jpeg", quality=80)
                            break
                        pg.wait_for_timeout(900)
                    else: print("no ok reached", tag)
                    check(not errs, f"{tag} js {errs[:2]}")
                    print("done", tag)
                except Exception as e:
                    check(False, f"{tag} {str(e)[:200]}")
                pg.close()
            c.close()
    br.close()
print("FAILED" if fails else "OK", len(fails)); sys.exit(1 if fails else 0)
