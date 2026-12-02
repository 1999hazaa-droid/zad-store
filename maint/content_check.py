#!/usr/bin/env python3
"""فحص جودة كتالوج الألعاب (محلي، بلا شبكة). يطبع المشكلات ويخرج بـ1 عند وجود خطأ مؤكد."""
import json, re, sys, collections, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
c = json.load(open(R / "games/catalog.json", encoding="utf-8"))
js = (R / "games/games.js").read_text(encoding="utf-8")
err, note = [], []
ids = collections.Counter(x["id"] for x in c)
err += [f"id مكرر: {k}" for k, v in ids.items() if v > 1]
for x in c:
    for f in ("id", "t", "s", "age", "lv", "subj", "skill", "zn"):
        if not x.get(f): err.append(f"{x['id']}: حقل ناقص {f}")
    if x["lv"] not in (1, 2, 3): err.append(f"{x['id']}: مستوى صعوبة غير متوقع {x['lv']}")
    if re.search(r"الصف (الخامس|السادس|السابع)", x["age"] + x["t"] + x["s"]): err.append(f"{x['id']}: محتوى فوق الصف الرابع")
    m = re.search(r'id:"%s",[^}]*?\bt:"([^"]+)"' % re.escape(x["id"]), js)
    if m and m.group(1) != x["t"]: note.append(f"{x['id']}: عنوان الكتالوج «{x['t']}» ≠ عنوان games.js «{m.group(1)}»")
t = collections.defaultdict(list)
for x in c: t[re.sub(r"\W", "", x["t"])].append(x["id"])
note += [f"عنوان مكرر (يحتاج قرارًا): {v}" for v in t.values() if len(v) > 1]
print(f"الألعاب: {len(c)} · أخطاء: {len(err)} · ملاحظات: {len(note)}")
for e in err: print("خطأ:", e)
for n in note: print("ملاحظة:", n)
sys.exit(1 if err else 0)
