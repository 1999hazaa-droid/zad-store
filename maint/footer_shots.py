#!/usr/bin/env python3
"""صور «قبل وبعد» للتذييل والشريط السفلي مع فحصهما. قبل = مجلد before، بعد = هذا المجلد.
   python3 maint/footer_shots.py --before ../before --out footer-shots"""
import argparse, json, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import layout_test as L
from header_shots import serve, context

SIZES = [("phone", 390, 844), ("small", 375, 667), ("tiny", 320, 568), ("phone-land", 844, 390), ("ipad", 820, 1180), ("ipad-land", 1180, 820), ("desk", 1440, 900), ("desk-port", 1080, 1920)]
PAGES = [("home", ""), ("about", "about/"), ("paths", "paths/"), ("achievements", "achievements/"), ("privacy", "privacy/")]

CHECK = r"""() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden'; };
  const areas = [...document.querySelectorAll('.ztab,.zfo,.ztop nav')].filter(vis);
  const closed = [];
  for (const a of areas) {
    for (const l of a.querySelectorAll('a[href]')) if (vis(l) && /\/(library|learning-files|tests|quizzes|learn|cart)\/?$/.test(new URL(l.href).pathname)) closed.push(a.className + ' ' + l.textContent.trim());
    if (a.matches('.ztab,.zfo') && /مغلق/.test([...a.querySelectorAll('*')].filter(vis).map(e => getComputedStyle(e, '::after').content + e.textContent).join(' '))) closed.push(a.className + ' مغلق');
  }
  const bar = document.querySelector('.ztab'), foot = document.querySelector('.zfo'), x = document.querySelector('.zfo-x');
  scrollTo({top: document.documentElement.scrollHeight, behavior: 'instant'});
  const barOn = !!bar && vis(bar);
  const owl = document.querySelector('#zas-btn');
  const owlOn = owl && vis(owl) ? [...document.querySelectorAll('.zfo a,.zfo-x')].filter(e => { const r = e.getBoundingClientRect(), o = owl.getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(e); const t = g.getBoundingClientRect(); return t.left < o.right && t.right > o.left && t.top < o.bottom && t.bottom > o.top; }).map(e => e.textContent.trim().slice(0, 20)) : [];
  const boxes = [...document.querySelectorAll('#view > *, #view, #footer, .zfo-host')].map(e => { const r = e.getBoundingClientRect(); return [e.tagName + '.' + e.className, Math.round(r.top + scrollY), Math.round(r.height)]; });
  const cards = [...document.querySelectorAll('.zm-short>.zm-card')].filter(vis).length;
  return {cards, closed, owlOn, boxes, bars: document.querySelectorAll('.ztab').length, barOn, barH: barOn ? Math.round(bar.getBoundingClientRect().height) : 0,
    tabs: barOn ? [...bar.querySelectorAll('a')].filter(vis).map(a => a.textContent.trim()) : [],
    foot: !!foot && vis(foot), covered: barOn && x ? x.getBoundingClientRect().bottom > bar.getBoundingClientRect().top + 1 : false,
    over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    links: [...document.querySelectorAll('.ztab a,.zfo a')].filter(vis).map(a => a.href).filter(h => h.startsWith(location.origin))};
}"""


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--before", required=True); ap.add_argument("--out", default="footer-shots")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    bases = {"before": serve(a.before, 8801), "after": serve(L.ROOT, 8802)}
    fails, rows, links = [], [], set()
    with sync_playwright() as p:
        br = p.chromium.launch()
        for sname, w, h in SIZES:
            for pname, url in PAGES:
                for side, base in bases.items():
                    ctx = context(br, w, h); pg = ctx.new_page(); errs = []
                    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
                    tag = f"{pname}_{sname}"
                    try:
                        pg.goto(base + url, wait_until="load", timeout=30000); pg.wait_for_timeout(2500)
                        if pname == "home": pg.screenshot(path=f"{a.out}/{side}_{tag}_top.png")
                        r = pg.evaluate(CHECK); pg.wait_for_timeout(700)
                        pg.screenshot(path=f"{a.out}/{side}_{tag}.png")
                        if side == "after":
                            rows.append([tag, r["tabs"], r["barH"], r["closed"]])
                            if pname == "home" and sname == "phone": print(r["boxes"])
                            r.pop("boxes")
                            links.update(r.pop("links"))
                            want = w <= 720
                            if pname == "home" and r["cards"] != 4: fails.append(f"{tag}: بطاقات الرئيسية {r['cards']}")
                            if r["closed"] or r["owlOn"] or r["over"] > 1 or r["covered"] or not r["foot"] or r["bars"] > 1 or r["barOn"] != want or errs:
                                fails.append(f"{tag}: {r} {errs}")
                            if want and r["tabs"] != ["الرئيسية", "الألعاب", "المسارات", "الإنجازات", "المزيد"]:
                                fails.append(f"{tag}: الأقسام {r['tabs']}")
                            if want:
                                pg.click(".ztab a[data-zmore]"); pg.wait_for_timeout(400)
                                m = pg.eval_on_selector_all(".zmore a", "l => l.map(a => [a.textContent, a.href])")
                                pg.screenshot(path=f"{a.out}/after_{tag}_more.png")
                                links.update(h for _, h in m if h.startswith("http://127"))
                                if [t for t, _ in m] != ["عن زاد", "تواصل معنا", "المساعدة", "سياسة الخصوصية", "شروط الاستخدام"]: fails.append(f"{tag}: المزيد {m}")
                                pg.keyboard.press("Escape")
                                if pg.query_selector(".zmore"): fails.append(f"{tag}: «المزيد» لم يُغلق")
                    except Exception as e:
                        if side == "after": fails.append(f"{tag}: {str(e)[:300]}")
                    ctx.close()
        # كل رابط ظاهر يفتح صفحة ولا يحوّل إلى مكان آخر
        ctx = context(br, 390, 844); pg = ctx.new_page(); dest = []
        for u in sorted(links):
            res = pg.goto(u, wait_until="load"); pg.wait_for_timeout(600)
            ok = bool(res and res.ok) and pg.url.split("#")[0] == u.split("#")[0]
            dest.append([u.split("zad-store/")[1], pg.title(), ok])
            if not ok: fails.append(f"رابط: {u} → {pg.url}")
        br.close()
    for f in os.listdir(a.out):
        if f.startswith("before_") and os.path.exists(f"{a.out}/after_{f[7:]}"):
            x, y = Image.open(f"{a.out}/{f}").convert("RGB"), Image.open(f"{a.out}/after_{f[7:]}").convert("RGB")
            c = Image.new("RGB", (x.width + y.width + 30, x.height + 50), "white"); d = ImageDraw.Draw(c)
            d.text((10, 15), "BEFORE", fill="black"); d.text((x.width + 40, 15), "AFTER", fill="black")
            c.paste(x, (0, 50)); c.paste(y, (x.width + 30, 50)); c.save(f"{a.out}/compare_{f[7:-4]}.jpg", quality=88)
    json.dump({"fails": fails, "rows": rows, "links": dest}, open(f"{a.out}/report.json", "w"), ensure_ascii=False, indent=1)
    print(f"{len(rows)} صفحة×مقاس، {len(dest)} رابط، إخفاقات: {len(fails)}"); print("\n".join(fails))
    raise SystemExit(1 if fails else 0)


if __name__ == "__main__":
    main()
