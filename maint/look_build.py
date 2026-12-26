#!/usr/bin/env python3
"""يبني صفحة تجربة مستقلة للشكل الجديد على لعبة الجمع (كل الصور داخلها): python3 maint/look_build.py out.html"""
import base64, json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(os.path.join(ROOT, p), encoding="utf-8").read()
def uri(p, mime="image/webp"):
    return "data:" + mime + ";base64," + base64.b64encode(open(os.path.join(ROOT, p), "rb").read()).decode()
ITEMS = "1f34e 2b50 1f41f 1f388 1f34c 1f98b 1f697 1f338 1f425 26bd 1f353 1f36a".split()
img = {"items": {c: uri(f"images/zad/{c}.webp") for c in ITEMS}, "basket": uri("images/zad/1f9fa.webp"),
       "owl": uri("images/owl/sm/owl-welcome.webp"), "win": uri("images/owl/owl-success.webp")}
js = rd("games/zlook.js")
js = js.replace("var LIVE = false", "var LIVE = true", 1).replace("IMG + '1f9fa.webp\"", "ZIMG.basket + '\"")
assert "ZIMG.basket" in js
css = rd("games/zlook.css").replace("../images/zad/h/hero_cottage.webp", uri("images/zad/h/hero_cottage.webp"))
fonts = "".join(f"@font-face{{font-family:Cairo;font-weight:{w};src:url({uri(f'fonts/cairo-{n}.woff', 'font/woff')})}}" for n, w in (("regular", "400"), ("bold", "700 900")))
page = rd("maint/look_demo.html").replace("/*FONTS*/", fonts).replace("/*CSS*/", css).replace("/*IMG*/", json.dumps(img)).replace("/*JS*/", js)
open(sys.argv[1], "w", encoding="utf-8").write(page)
print(sys.argv[1], len(page) // 1024, "KB")
