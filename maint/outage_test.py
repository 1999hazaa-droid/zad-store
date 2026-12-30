#!/usr/bin/env python3
"""تدقيق انقطاع الخدمات الخارجية (فرع تدقيق فقط، لا يُدمج). الموقع يُخدم محليًا؛ لا يُكتب شيء في القاعدة."""
import argparse, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout_test import serve, KID
from playwright.sync_api import sync_playwright

SIZES = [(390, 844), (844, 390), (820, 1180), (1180, 820), (1366, 768)]
PAGES = ["", "games/", "live/", "live/host.html", "tests/", "portfolio/", "library/", "help/", "feedback/",
         "achievements/", "stories/", "arts/gallery/", "manage/"]
EXT = re.compile(r"supabase\.co|jsdelivr|unpkg|cdnjs|fonts\.googleapis|fonts\.gstatic|elevenlabs")
INFO = r"""() => { const t = (document.body.innerText || '').replace(/\s+/g, ' ').trim();
 return {len: t.length, msgs: [...new Set((t.match(/[^.!؟|]{0,45}(تعذ|غير متاح|الإنترنت|الاتصال|خطأ|جار[ٍيِ]|لحظة|حاول)[^.!؟|]{0,45}/g) || []))].slice(0, 4),
 raw: (t.match(/Failed to fetch|TypeError|NetworkError|Load failed|undefined|\bnull\b|\[object|خطأ \d{3}/g) || []).slice(0, 3),
 hscroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, head: t.slice(0, 140)}; }"""


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="layout-shots/outage"); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); base = serve(); rows = []

    def run(br, scen, w, h, url, recover=False, act=None, shot=False):
        state = {"mode": scen}; blocked = []
        ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=w < 1200, is_mobile=w < 1200,
                             service_workers="block", reduced_motion="reduce", locale="ar-OM")

        def route(r):
            u = r.request.url
            if u.startswith(("http://127.0.0.1", "data:", "blob:")): return r.continue_()
            if not EXT.search(u): return r.abort()
            m = state["mode"]
            if m == "up":
                if "supabase" in u and "/functions/" in u: return r.abort()
                return r.continue_()
            blocked.append(u.split("?")[0][-60:])
            if m == "503" and "supabase" in u:
                return r.fulfill(status=503, headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*"},
                                 content_type="application/json", body='{"message":"Service Unavailable"}')
            if m == "hang" and "supabase" in u: return
            return r.abort()
        ctx.route("**/*", route); ctx.add_init_script(KID)
        pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:140]))
        row = {"scen": scen, "size": f"{w}x{h}", "page": url or "home", "errors": errs}
        try:
            pg.goto(base + url, wait_until="domcontentloaded", timeout=30000); pg.wait_for_timeout(3500 if scen != "hang" else 15000)
            if act: row["act"] = act(pg)
            row.update(pg.evaluate(INFO)); row["blocked"] = len(blocked)
            if shot: pg.screenshot(path=f"{a.out}/{scen}_{(url or 'home').strip('/').replace('/', '_')}_{w}x{h}.jpg", type="jpeg", quality=55)
            if recover:
                state["mode"] = "up"; ctx.set_offline(True); pg.wait_for_timeout(300); ctx.set_offline(False); pg.wait_for_timeout(4000)
                row["after_online"] = pg.evaluate(INFO)
                pg.reload(wait_until="domcontentloaded"); pg.wait_for_timeout(4500)
                row["after_reload"] = pg.evaluate(INFO)
                pg.screenshot(path=f"{a.out}/recovered_{(url or 'home').strip('/').replace('/', '_')}.jpg", type="jpeg", quality=55)
        except Exception as e:
            row["fail"] = str(e).split("\n")[0][:200]
        rows.append(row); ctx.close()

    def join(pg):
        try:
            pg.locator("input:visible").first.fill("123456")
            pg.locator("button:visible", has_text=re.compile("دخول|انضم|ادخل|التالي|ابدأ")).first.click(timeout=5000)
            pg.wait_for_timeout(3000); return "clicked"
        except Exception as e: return "no-form " + str(e)[:80]

    with sync_playwright() as p:
        br = p.chromium.launch()
        for w, h in SIZES:
            for url in PAGES:
                run(br, "down", w, h, url, shot=(w, h) in ((390, 844), (1366, 768)))
        for url in PAGES:
            run(br, "503", 390, 844, url, shot=True)
            run(br, "hang", 390, 844, url, shot=True)
        for url in ["", "games/", "live/", "tests/", "portfolio/"]:
            run(br, "down", 390, 844, url, recover=True)
        run(br, "down", 390, 844, "live/", act=join, shot=True)
        run(br, "503", 844, 390, "live/", act=join, shot=True)
        # بعد تجهيز الصفحة: هل تفتح الألعاب دون إنترنت؟
        ctx = br.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, locale="ar-OM")
        ctx.route(EXT, lambda r: r.abort()); ctx.add_init_script(KID); pg = ctx.new_page(); row = {"scen": "offline-reload", "page": "games/", "size": "390x844", "errors": []}
        try:
            pg.goto(base + "games/", wait_until="load"); pg.wait_for_timeout(5000); ctx.set_offline(True)
            pg.reload(wait_until="domcontentloaded"); pg.wait_for_timeout(4000); row.update(pg.evaluate(INFO))
            pg.screenshot(path=f"{a.out}/offline_reload_games.jpg", type="jpeg", quality=55)
        except Exception as e: row["fail"] = str(e).split("\n")[0][:200]
        rows.append(row); ctx.close(); br.close()
    json.dump(rows, open(f"{a.out}/report.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(rows), "rows")


if __name__ == "__main__":
    main()
