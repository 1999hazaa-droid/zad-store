#!/usr/bin/env python3
"""صور «قبل وبعد» لبومة زاد، مع التأكد أن كل صور البومة تُحمَّل. قبل = مجلد before، بعد = هذا المجلد.
   python3 maint/owl_shots.py --before ../before --out logo-shots"""
import argparse, os, sys
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import layout_test as L
import header_shots as H

SIZES = [("phone", 390, 844), ("phone-land", 844, 390), ("ipad", 820, 1180), ("ipad-land", 1180, 820), ("desk", 1366, 768), ("desk-port", 1080, 1920)]
PAGES = [("owlpage", "maint/owl.html"), ("home", ""), ("live", "live/"), ("join", "live/host.html"), ("learn", "learn/"), ("notfound-admin", "manage/")]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--before", required=True); ap.add_argument("--out", default="logo-shots")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    bases = {"before": H.serve(a.before, 8801), "after": H.serve(L.ROOT, 8802)}
    rep, fails = [], []
    with sync_playwright() as p:
        br = p.chromium.launch()
        for sname, w, h in SIZES:
            for pname, url in PAGES:
                tag = f"{pname}_{sname}"
                for side, base in bases.items():
                    ctx = H.context(br, w, h); pg = ctx.new_page()
                    try:
                        pg.goto(base + url, wait_until="load", timeout=30000); pg.wait_for_timeout(2000)
                        r = pg.evaluate("() => [...document.querySelectorAll('img')].filter(i => /owl/.test(i.currentSrc) && i.getClientRects().length).map(i => [i.currentSrc.split('/images/')[1], i.complete && i.naturalWidth > 0])")
                        rep.append(f"{side}\t{tag}\t{len(r)}\t{sorted({x[0] for x in r})}")
                        fails += [f"{side} {tag}: {x[0]} لم تُحمَّل" for x in r if not x[1] and side == "after" and "loading" not in x[0]]
                        pg.screenshot(path=f"{a.out}/{side}_{tag}.png", full_page=pname == "owlpage")
                    except Exception as e:
                        fails.append(f"{side} {tag}: {str(e).splitlines()[0][:200]}")
                    ctx.close()
                fs = [f"{a.out}/{s}_{tag}.png" for s in ("before", "after")]
                if all(os.path.exists(f) for f in fs):
                    ims = [Image.open(f).convert("RGB") for f in fs]
                    c = Image.new("RGB", (ims[0].width + ims[1].width + 24, max(i.height for i in ims) + 36), "white"); d = ImageDraw.Draw(c)
                    c.paste(ims[1], (0, 36)); c.paste(ims[0], (ims[1].width + 24, 36)); d.text((8, 10), "AFTER", fill="black"); d.text((ims[1].width + 32, 10), "BEFORE", fill="black")
                    c.save(f"{a.out}/cmp_{tag}.jpg", quality=80)
        br.close()
    open(f"{a.out}/owls.tsv", "w", encoding="utf-8").write("\n".join(rep + ["FAILS:"] + fails) + "\n")
    print("\n".join(rep + ["FAILS:"] + fails)); sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
