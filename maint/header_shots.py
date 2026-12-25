#!/usr/bin/env python3
"""صور «قبل وبعد» للشريط العلوي وفحص وظائفه. قبل = مجلد before، بعد = هذا المجلد.
   python3 maint/header_shots.py --before ../before --out header-shots"""
import argparse, functools, http.server, json, os, tempfile, threading
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import layout_test as L

SIZES = [("tiny", 320, 568), ("phone", 390, 844), ("phone-land", 844, 390), ("small", 375, 667), ("ipad", 820, 1180), ("ipad-land", 1180, 820), ("desk", 1440, 900), ("desk-port", 1080, 1920)]
PAGES = [("games", "games/", None), ("play", "games/", "play0"), ("library", "library/", None), ("store", "", None), ("grades", "grades/", None)]


def serve(root, port):
    d = tempfile.mkdtemp(); os.symlink(os.path.abspath(root), os.path.join(d, "zad-store"))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=d))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{port}/zad-store/"


def context(br, w, h, kid=True):
    ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=w < 1200, is_mobile=w < 1200,
                         service_workers="block", reduced_motion="reduce", locale="ar-OM")
    ctx.route("**/*", L.route)
    if kid: ctx.add_init_script(L.KID)
    # تقدّم تجريبي (9 نجوم) للتحقق أن أرقام البطاقة من بيانات الطفل لا ثابتة
    if kid: ctx.add_init_script("localStorage.getItem('hg_prog:سالم') || localStorage.setItem('hg_prog:سالم', JSON.stringify({k_nfish:3, k_cup:3, k_flower:3}))")
    return ctx


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--before", required=True); ap.add_argument("--out", default="header-shots")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    bases = {"before": serve(a.before, 8801), "after": serve(L.ROOT, 8802)}
    fails, notes = [], []
    with sync_playwright() as p:
        br = p.chromium.launch()
        for sname, w, h in SIZES:
            for pname, url, step in PAGES:
                for side, base in bases.items():
                    ctx = context(br, w, h); pg = ctx.new_page(); errs = []
                    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
                    tag = f"{pname}_{sname}"
                    try:
                        pg.goto(base + url, wait_until="load", timeout=30000); pg.wait_for_timeout(1200)
                        L.step_to(pg, step); pg.wait_for_timeout(1800); pg.evaluate("() => scrollTo(0,0)")
                        pg.screenshot(path=f"{a.out}/{side}_{tag}.png")
                        if side == "after":
                            r = pg.evaluate("""() => { const b = document.querySelector('#ztb'); if (!b) return null;
                              const x = b.getBoundingClientRect(), v = document.documentElement.clientWidth;
                              const bs = [...b.querySelectorAll('.ztb-logo,.ztb-b')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect());
                              return {bars: document.querySelectorAll('#ztb').length, left: x.left, width: x.width, vw: v, over: document.documentElement.scrollWidth - v,
                                out: bs.filter(r => r.left < -1 || r.right > v + 1).length, rows: new Set(bs.map(r => Math.round((r.top + r.bottom) / 8))).size,
                                cart: b.querySelectorAll('.ztb-cart').length,
                                name: (() => { const n = b.querySelector('.ztb-name'), t = b.classList.contains('play') && innerWidth < 900; if (t) return 0;
                                  const q = n.getBoundingClientRect(); if (q.width < 20 || q.left < 0 || q.right > v + 1) return 1;
                                  return [...b.querySelectorAll('.ztb-b,.ztb-logo img')].filter(e => e.getClientRects().length).some(e => { const r = e.getBoundingClientRect(); return r.left < q.right - 1 && r.right > q.left + 1 && r.top < q.bottom && r.bottom > q.top; }) ? 1 : 0; })(),
                                old: [...document.querySelectorAll('header.ztop .zlogo, header.top .brand, .zhd .top, #app .bar>#back, #app .bar>#mute, #app .bar>#vmute')].filter(e => e.getClientRects().length).length}; }""")
                            if not r: fails.append(f"{tag}: الشريط لم يظهر")
                            elif r["bars"] != 1 or abs(r["left"]) > 1 or abs(r["width"] - r["vw"]) > 1 or r["over"] > 1 or r["out"] or r["rows"] > 1 or r["old"] or r["cart"] or r["name"]:
                                fails.append(f"{tag}: {r}")
                            g = pg.evaluate("""() => { const v = e => !!(e && e.getClientRects().length), q = s => document.querySelector(s);
                              const kc = q('.zhub .h3kid');
                              const back = q('#ztb .ztb-back');
                              const o = { snd: v(q('#ztb .ztb-snd')), mus: v(q('#ztb .ztb-mus')), r2: v(q('#ztb .ztb-r2')),
                                card: v(q('.h3kh img')) && q('.h3kh img').naturalWidth > 0, cardH: Math.round(kc?.getBoundingClientRect().height || 0),
                                gapBar: kc && v(kc) ? Math.round(kc.getBoundingClientRect().top - q('#ztb').getBoundingClientRect().bottom) : null,
                                stats: [...document.querySelectorAll('.h3kid .h3stats b')].map(e => e.textContent), chips: [...document.querySelectorAll('#zprog .zpgc i')].map(e => e.textContent), statBoxes: document.querySelectorAll('.h3stats').length, r2v: v(q('#ztb .ztb-r2')),
                                greet: [...document.querySelectorAll('body *')].filter(e => !e.children.length && /^أهل/.test(e.textContent.trim()) && v(e)).length };
                              if (v(back)) { const s = back.querySelector('svg').getBoundingClientRect(), t = back.querySelector('span').getBoundingClientRect(), b = back.getBoundingClientRect();
                                const hit = (x, y) => back.contains(document.elementFromPoint(x, y));
                                o.back = { text: back.querySelector('span').textContent, textLeft: t.right <= s.left + 1, w: Math.round(b.width), h: Math.round(b.height),
                                  touch: hit(b.left + b.width / 2, b.top - 4) && hit(b.left + b.width / 2, b.bottom + 4) }; }
                              return o; }""")
                            notes.append(f"{tag}: {g}")
                            if pname == "store" and not (not g["snd"] and not g["mus"] and not g["r2"] and g["greet"] == 0): fails.append(f"{tag} الرئيسية: {g}")
                            if pname == "games" and not (g["card"] and g["cardH"] <= 185 and len(g["stats"]) == 3 and g["statBoxes"] == 1 and not g["r2v"] and g["gapBar"] is not None and g["gapBar"] <= 16 and g["stats"][0] != "0" and [x for x in g["stats"][:2]] == [c.strip().split()[0] for c in g["chips"][:2]]): fails.append(f"{tag} بطاقة الترحيب: {g}")
                            if pname in ("games", "play") and not (g["snd"] and g["mus"]): fails.append(f"{tag} أزرار الصوت في الألعاب: {g}")
                            if pname != "store" and not (g.get("back") and g["back"]["textLeft"] and g["back"]["touch"] and g["back"]["w"] >= 40): fails.append(f"{tag} زر الرجوع: {g}")
                            if errs: notes.append(f"{tag} JS: {errs[0]}")
                    except Exception as e:
                        fails.append(f"{side} {tag}: {str(e).splitlines()[0][:200]}")
                        pg.screenshot(path=f"{a.out}/{side}_{tag}.png")
                    ctx.close()
                ims = [Image.open(f"{a.out}/{s}_{pname}_{sname}.png").convert("RGB") for s in ("before", "after")]
                W = ims[0].width + ims[1].width + 24; c = Image.new("RGB", (W, max(i.height for i in ims) + 36), "white"); d = ImageDraw.Draw(c)
                # «قبل» على اليمين و«بعد» على اليسار
                c.paste(ims[1], (0, 36)); c.paste(ims[0], (ims[1].width + 24, 36))
                d.text((8, 10), "AFTER", fill="black"); d.text((ims[1].width + 32, 10), "BEFORE", fill="black")
                c.save(f"{a.out}/cmp_{pname}_{sname}.jpg", quality=80)

        # الوظائف على الجوال
        base = bases["after"]; ctx = context(br, 390, 844); pg = ctx.new_page()
        def check(name, ok):
            notes.append(("✓ " if ok else "✗ ") + name)
            if not ok: fails.append(name)
        def run(name, fn):
            try: check(name, fn())
            except Exception as e: check(name + " — " + str(e).splitlines()[0][:160], False)
        get = lambda k: pg.evaluate("k => localStorage.getItem(k)", k)
        def toggles():
            pg.goto(base + "games/"); pg.wait_for_timeout(2000); ok = True
            for cls, key in (("snd", "hg_vmute"), ("mus", "hg_mute")):
                was = get(key); pg.click(f"#ztb .ztb-{cls}"); pg.wait_for_timeout(300); now = get(key)
                pg.reload(); pg.wait_for_timeout(2000)
                ok = ok and was != now and get(key) == now and (("off" in pg.get_attribute(f"#ztb .ztb-{cls}", "class")) == (now == "1"))
            return ok
        run("الصوت والموسيقى يتبدلان ويُحفظان بعد إعادة التحميل، والخط يظهر عند الإيقاف", toggles)
        def search():
            pg.goto(base + "games/"); pg.wait_for_timeout(2000)
            hidden = not pg.is_visible(".zhub .zcx .zcq")
            pg.click("#ztb .ztb-src"); pg.wait_for_timeout(400)
            shown = pg.is_visible(".zhub .zcx .zcq") and pg.is_visible(".zhub .zcx .h3fb") and pg.is_visible("#ztb .ztb-x")
            pg.screenshot(path=f"{a.out}/search_open.png")
            pg.fill(".zhub .zcx .zcq", "قطار"); pg.wait_for_timeout(700); pg.screenshot(path=f"{a.out}/search_results.png")
            pg.click("#ztb .ztb-x"); pg.wait_for_timeout(400)
            return hidden and shown and not pg.is_visible(".zhub .zcx .zcq")
        run("البحث: مخفي، يفتح مع الفلتر، ويغلق", search)
        def me():
            pg.goto(base + "games/"); pg.wait_for_timeout(2000); pg.click("#ztb .ztb-me"); pg.wait_for_timeout(2500)
            pg.screenshot(path=f"{a.out}/profile.png")
            ok = pg.is_visible(".zpp, .zpd") and pg.is_visible("#ztb .ztb-back")
            pg.click("#ztb .ztb-back"); pg.wait_for_timeout(1200)
            return ok and pg.is_visible(".zhub")
        run("الملف الشخصي يفتح والرجوع يعيد للألعاب", me)
        def backs():
            pg.goto(base); pg.wait_for_timeout(1500); home = not pg.is_visible("#ztb .ztb-back")
            pg.goto(base + "library/"); pg.wait_for_timeout(1500)
            return home and pg.is_visible("#ztb .ztb-back")
        run("زر الرجوع في الصفحات الداخلية فقط", backs)
        ctx.close(); br.close()
    open(f"{a.out}/report.md", "w", encoding="utf-8").write("\n".join(["# الشريط العلوي: " + ("فشل" if fails else "نجح")] + fails + ["", "## ملاحظات"] + notes) + "\n")
    print(open(f"{a.out}/report.md", encoding="utf-8").read())


if __name__ == "__main__":
    main()
