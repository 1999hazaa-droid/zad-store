import sys, os
sys.argv = [sys.argv[0], ".", "out/back"]
exec(open(os.path.join(os.path.dirname(__file__), "draw_test.py")).read().replace("\nmain()\n", "\n"))
base = serve()
with sync_playwright() as p:
    br = p.chromium.launch()
    for g, age in GAMES.items():
        for w, h, t in ((390, 844, True), (844, 390, True), (820, 1180, True), (1366, 768, False)):
            ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=t, is_mobile=t, service_workers="block")
            ctx.route("**/*", route); ctx.add_init_script(kid(age)); pg = ctx.new_page(); out = {}
            try:
                pg.goto(base + f"games/#g={g}"); pg.wait_for_timeout(1800)
                lv = pg.locator(".lvpick button:visible")
                if lv.count(): lv.first.click(force=True)
                pg.wait_for_timeout(1600)
                out["info"] = pg.evaluate("[...document.querySelectorAll('button,a')].filter(b=>/رجوع/.test(b.innerText+(b.getAttribute('aria-label')||''))).map(b=>b.id+'.'+b.className+':'+(b.offsetParent!==null))")
                b = pg.locator("button:visible, a:visible").filter(has_text="رجوع").first
                b.tap(timeout=5000) if t else b.click(timeout=5000)
                pg.wait_for_timeout(1500)
                out["left_game"] = pg.locator("#stage").count() == 0
                out["url"] = pg.url.split("zad-store/")[1]
            except Exception as e:
                out["error"] = str(e).split("\n")[0][:150]
            print(g, w, h, out, flush=True); ctx.close()
    br.close()
