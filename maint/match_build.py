#!/usr/bin/env python3
"""يبني صفحة تجربة مستقلة للعبة «اكتشف وطابق مع زاد» (كل الصور داخلها): python3 maint/match_build.py out.html"""
import base64, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(os.path.join(ROOT, p), encoding="utf-8").read()
HOMES = os.environ.get("GAME") == "homes"
FOOD = os.environ.get("GAME") == "food"
FUNC = os.environ.get("GAME") == "func"
NUM = os.environ.get("GAME") == "num"
ABC = os.environ.get("GAME") == "abc"
SHAPE = os.environ.get("GAME") == "shape"
js = rd("games/zmatch.js") + ("\n" + rd("games/zhome.js") if HOMES else "") + ("\n" + rd("games/zfood.js") if FOOD else "") + ("\n" + rd("games/zfunc.js") if FUNC else "") + ("\n" + rd("games/znum.js") if NUM else "") + ("\n" + rd("games/zabc.js") if ABC else "") + ("\n" + rd("games/zshape.js") if SHAPE else "")
codes = set(re.findall(r'"((?:x6?_[a-z]+|[0-9a-f]{4,5}|i_star))"', js))
owls = ["owl-welcome", "owl-success", "owl-encouraging"]
data = {}
for c, p in [(c, f"images/zad/{c}.webp") for c in sorted(codes)] + [(o, f"images/owl/{o}.webp") for o in owls]:
    f = os.path.join(ROOT, p)
    if os.path.exists(f):
        data[c] = "data:image/webp;base64," + base64.b64encode(open(f, "rb").read()).decode()
    else:
        sys.exit("صورة مفقودة: " + p)
page = rd("maint/match_demo.html")
if HOMES: page = page.replace("من يعمل بماذا؟", "الحيوانات وبيوتها").replace("مطابقة أصحاب المهن بمركباتهم وأدواتهم", "مطابقة الحيوانات ببيئاتها")
if FOOD: page = page.replace("من يعمل بماذا؟", "الحيوانات وطعامها").replace("مطابقة أصحاب المهن بمركباتهم وأدواتهم", "مطابقة الحيوانات بطعامها")
if FUNC: page = page.replace("من يعمل بماذا؟", "الأشياء ووظائفها").replace("مطابقة أصحاب المهن بمركباتهم وأدواتهم", "مطابقة الأشياء بوظائفها")
if NUM: page = page.replace("من يعمل بماذا؟", "الأعداد والكميات").replace("مطابقة أصحاب المهن بمركباتهم وأدواتهم", "مطابقة الأعداد مع كمياتها")
if ABC: page = page.replace("من يعمل بماذا؟", "الحروف والصور").replace("مطابقة أصحاب المهن بمركباتهم وأدواتهم", "مطابقة الحروف والكلمات مع الصور")
if SHAPE: page = page.replace("من يعمل بماذا؟", "الأشكال وظلالها").replace("مطابقة أصحاب المهن بمركباتهم وأدواتهم", "مطابقة الأشكال مع ظلالها")
page = page.replace("/*CSS*/", rd("games/zmatch.css")).replace("/*IMG*/", json.dumps(data)).replace("/*JS*/", js)
open(sys.argv[1], "w", encoding="utf-8").write(page)
print(sys.argv[1], len(page) // 1024, "KB,", len(data), "images")
