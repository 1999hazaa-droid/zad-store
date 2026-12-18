#!/usr/bin/env python3
"""حصر كل صفحات زاد التعليمية: يولّد maint/pages.json و maint/PAGES_INVENTORY.md.
الاستخدام: python3 maint/pages_inventory.py   (من جذر المستودع)"""
import glob, json, os, re, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

# نوع الصفحة حسب أول جزء من المسار
TYPES = [
  ("الرئيسية", ["index.html", "home/", "404.html"]),
  ("الألعاب", ["games/", "free/", "learn/index", "adventures/", "paths/", "my/", "bank/play", "dict/play", "projects/play", "songs/play", "videos/play", "quizzes/quiz", "quizzes/play", "ready/check"]),
  ("الصفوف والمواد", ["grade/", "grades/", "subject/"]),
  ("المكتبة والقصص والأنشطة", ["library/", "stories/", "cards/", "activities/", "media/", "guides/", "wiki/", "experiments/", "arts/", "language/", "values/", "explore/", "life/", "digital/", "ready/", "songs/", "videos/", "bank/", "projects/", "dict/", "summaries/", "packs/"]),
  ("الملفات والمتجر", ["learning-files/", "c/", "p/", "d/", "cart/", "checkout/", "done/", "fav/", "shipping/", "custom/"]),
  ("الاختبارات والتقييم", ["tests/", "quizzes/", "eval/", "skp/", "review/"]),
  ("المقترحات والخطط", ["recommend/", "next/", "plan/", "calendar/", "week/", "daily/", "tasks/", "goals/", "skills/", "map/", "series/", "integrated/", "support/", "gallery/"]),
  ("الحساب والمتابعة", ["parent/", "portfolio/", "achievements/", "saved/", "recent/", "reports/"]),
  ("البحث والمساعدة والسياسات", ["find/", "search/", "help/", "about/", "updates/", "privacy/", "terms/", "plans/"]),
  ("الإدارة", ["admin.html", "upload-files.html", "manage/", "learn/admin"]),
  ("أدوات الصيانة", ["maint/"]),
]

def kind(p):
    for name, pref in TYPES:
        for x in pref:
            if p == x or p.startswith(x):
                return name
    return "أخرى"

def family(s):
    if "zad-ui.css" in s: return "zui"
    if "store.css" in s: return "store"
    if "games.css" in s or "zui.css" in s: return "games"
    return "own"

pages = []
for p in sorted(glob.glob("**/*.html", recursive=True)):
    if p.startswith(("src/", ".git", "node_modules/")) or "/tests/" in p:
        continue
    s = open(p, encoding="utf-8", errors="ignore").read()
    t = re.search(r"<title>(.*?)</title>", s, re.S)
    url = p[:-len("index.html")] if p.endswith("index.html") else p
    pages.append({"path": p, "url": url, "type": kind(p), "family": family(s),
                  "title": (t.group(1).strip().split("|")[0].strip() if t else "")})

json.dump(pages, open("maint/pages.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
c = collections.Counter(x["type"] for x in pages)
f = collections.Counter(x["family"] for x in pages)
out = ["# حصر صفحات منصة زاد التعليمية", "", "يُولَّد بـ `python3 maint/pages_inventory.py`. مجلد `src/` لقطة قديمة غير مربوطة بالموقع ولا يُحسب هنا.", "",
       f"المجموع: **{len(pages)}** صفحة.", "", "| النوع | العدد |", "|---|---|"]
out += [f"| {k} | {v} |" for k, v in c.most_common()]
out += ["", "| عائلة التصميم | العدد | المعنى |", "|---|---|---|",
        f"| zui | {f['zui']} | صفحات مبنية على css/zad-ui.css |",
        f"| store | {f['store']} | صفحات المتجر والرئيسية (css/store.css + home-simple) |",
        f"| games | {f['games']} | تطبيق الألعاب |",
        f"| own | {f['own']} | صفحات بتصميم خاص (إدارة، أدوات، تعلّم والعب) |", ""]
for name, _ in TYPES + [("أخرى", [])]:
    rows = [x for x in pages if x["type"] == name]
    if not rows: continue
    out += [f"## {name} ({len(rows)})", "", "| الصفحة | العنوان | العائلة |", "|---|---|---|"]
    out += [f"| `{x['url'] or '/'}` | {x['title']} | {x['family']} |" for x in rows]
    out.append("")
open("maint/PAGES_INVENTORY.md", "w", encoding="utf-8").write("\n".join(out))
print(len(pages), dict(c))
