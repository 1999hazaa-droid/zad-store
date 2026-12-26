#!/usr/bin/env python3
"""يبني صفحة تجربة مستقلة للعبة «اكتشف وطابق مع زاد» (كل الصور داخلها): python3 maint/match_build.py out.html"""
import base64, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(os.path.join(ROOT, p), encoding="utf-8").read()
js = rd("games/zmatch.js")
codes = set(re.findall(r'"((?:x_[a-z]+|[0-9a-f]{4,5}|i_star))"', js))
owls = ["owl-welcome", "owl-success", "owl-encouraging"]
data = {}
for c, p in [(c, f"images/zad/{c}.webp") for c in sorted(codes)] + [(o, f"images/owl/{o}.webp") for o in owls]:
    f = os.path.join(ROOT, p)
    if os.path.exists(f):
        data[c] = "data:image/webp;base64," + base64.b64encode(open(f, "rb").read()).decode()
    else:
        sys.exit("صورة مفقودة: " + p)
page = rd("maint/match_demo.html").replace("/*CSS*/", rd("games/zmatch.css")).replace("/*IMG*/", json.dumps(data)).replace("/*JS*/", js)
open(sys.argv[1], "w", encoding="utf-8").write(page)
print(sys.argv[1], len(page) // 1024, "KB,", len(data), "images")
