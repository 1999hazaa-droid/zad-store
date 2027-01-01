#!/usr/bin/env python3
"""اختبار «الفصل الفردي» على 8 مقاسات: python3 maint/lesson_test.py [--out class-shots]
يبدأ درسًا لكل مستوى، ويحل كل نشاط، ويفتح السبورة، وينهي الدرس، ويقرأ السجل. محاكاة، لا أجهزة حقيقية."""
import argparse, os, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route

ap = argparse.ArgumentParser(); ap.add_argument("--out", default="class-shots"); ap.add_argument("--chrome")
A = ap.parse_args(); out = A.out; os.makedirs(out, exist_ok=True)
LAYOUT = """()=>{const out=[];
 for(const b of document.querySelectorAll('#ls button,.ls-shade button,#lesson')){const q=b.getBoundingClientRect();if(!q.width||getComputedStyle(b).visibility=='hidden')continue;
  if(q.width<43.5||q.height<43.5)out.push('زر صغير '+(b.textContent||b.getAttribute('aria-label'))+' '+Math.round(q.width)+'x'+Math.round(q.height))}
 if(document.documentElement.scrollWidth>innerWidth+1)out.push('تمرير أفقي');
 const ls=document.getElementById('ls');if(ls&&ls.scrollWidth>ls.clientWidth+1)out.push('تمرير أفقي داخل الدرس');
 const s=document.querySelector('.ls-stage');if(s&&s.scrollWidth>s.clientWidth+1)out.push('تمرير أفقي في النشاط');
 return out}"""
FIT = """()=>{const s=document.querySelector('.ls-stage');return s?Math.max(0,s.scrollHeight-s.clientHeight):0}"""
bad, base, notes = [], serve(), {}

def run(br, engine, w, h):
    cx = br.new_context(viewport={"width": w, "height": h}, locale="ar", has_touch=w < 1300)
    pg = cx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("response", lambda r: errs.append("404 " + r.url) if r.status >= 400 else None)
    pg.route("**/*", route)
    tag = f"{engine} {w}x{h}"
    def ok(c, msg):
        if not c: bad.append(f"{tag}: {msg}")
    def lay(where):
        for x in pg.evaluate(LAYOUT): bad.append(f"{tag} {where}: {x}")
        over = pg.evaluate(FIT)
        if over > 2: notes[f"{w}x{h} {where}"] = over
    def shot(n): pg.screenshot(path=f"{out}/{engine}-lesson-{n}-{w}x{h}.png")
    def click(t): pg.click(t, timeout=5000)
    def log(): return pg.evaluate("JSON.parse(localStorage.getItem('zad_class_log')||'[]')")
    def solve(act, level):
        """يحل جولة النشاط حتى «أحسنت»."""
        for step in range(40):
            if pg.locator(".ls-big").count(): return
            if pg.locator(".ls-match").count():
                for k in pg.eval_on_selector_all(".ls-col.words [data-k]", "e=>e.map(x=>x.dataset.k)"):
                    click(f".ls-col.words [data-k='{k}']"); click(f".ls-col.imgs [data-k='{k}']")
                pg.wait_for_selector(".ls-big", timeout=4000)
            elif pg.locator(".ls-pool").count():
                first = True
                while pg.locator(".ls-drag").count():
                    d = pg.locator(".ls-drag").first; k = d.get_attribute("data-k"); n = pg.locator(".ls-drag").count()
                    b = pg.locator(f".ls-bin[data-kind='{k}']")
                    if first:   # سحب بالمؤشر
                        d.scroll_into_view_if_needed(); a = d.bounding_box(); z = b.bounding_box()
                        pg.mouse.move(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2); pg.mouse.down()
                        pg.mouse.move(z["x"] + z["width"] / 2, z["y"] + z["height"] / 2, steps=10); pg.mouse.up()
                        ok(pg.locator(".ls-drag").count() == n - 1, f"السحب والإفلات {level}"); first = False
                        if pg.locator(".ls-drag").count() == n: d.click(); b.click()
                    else: d.click(); b.click()
                pg.wait_for_selector(".ls-big", timeout=4000)
            elif pg.locator(".ls-choice[data-ok]").count():
                wrong = pg.locator(".ls-choice:not([data-ok])")
                if step == 0 and wrong.count():
                    wrong.first.click(); ok("حاول" in pg.inner_text(".ls-fb"), f"جواب خاطئ {act}")
                click(".ls-choice[data-ok]"); click(".ls-foot >> text=التالي")
            else:
                click(".ls-foot >> text=التالي")
        ok(False, f"لم تنتهِ جولة {act} {level}")

    pg.goto(base + "class/", wait_until="load"); pg.wait_for_timeout(500)
    ok(pg.locator("#lesson").is_visible(), "زر الفصل الفردي"); lay("scene"); shot("entry")
    click("#lesson"); lay("setup"); shot("setup")
    names = {"a": "١–٣ سنوات", "b": "٤–٦ سنوات", "c": "الصف ١–٢", "d": "الصف ٣–٤"}
    first = True
    for lv, label in names.items():
        click(f"#ls .ls-chip >> text={label}"); click("#ls .ls-go >> text=ابدأ الدرس")
        if pg.locator(".ls-shade").count(): click(".ls-shade >> text=ابدأ بسبورة فارغة")
        acts = pg.eval_on_selector_all(".ls-tab", "e=>e.map(x=>x.dataset.act)")
        ok(len(acts) >= 4, f"أنشطة {lv}")
        for act in acts:
            click(f".ls-tab[data-act={act}]"); pg.wait_for_timeout(120); lay(f"{lv}-{act}")
            if lv == "b" or act in ("sort", "match"): shot(f"{lv}-{act}")
            if act == "pics":
                click(".ls-pic >> nth=0"); ok(pg.locator("#wb").is_visible(), "صورة إلى السبورة")
                click("#wb [aria-label='رجوع للدرس']"); pg.wait_for_timeout(200); ok(pg.locator(".ls-grid").is_visible(), "الرجوع من السبورة إلى الدرس")
            else:
                solve(act, lv)
        e = log()[0]; ok(e["level"] == lv and e["done"] is True and len(e["acts"]) == len(acts), f"سجل الدرس {lv}: {e}")
        # السبورة أثناء الدرس، وتأكيد الإنهاء مع عمل غير محفوظ
        click("#ls .ls-board"); pg.wait_for_timeout(200)
        b = pg.locator("#wbc").bounding_box(); ok(b["width"] >= w * .75 and b["height"] >= h * .55, "سبورة صغيرة داخل الدرس")
        pg.mouse.move(b["x"] + 20, b["y"] + 20); pg.mouse.down(); pg.mouse.move(b["x"] + 120, b["y"] + 90, steps=8); pg.mouse.up()
        if lv == "b": shot("board-in-lesson")
        click("#wb [aria-label='رجوع للدرس']"); pg.wait_for_timeout(200)
        click(".ls-end"); ok("لم تحفظه" in pg.inner_text(".ls-dialog"), "تأكيد العمل غير المحفوظ"); lay("end")
        if first:
            shot("end"); click(".ls-shade >> text=أكمل الدرس"); ok(pg.locator(".ls-tabs").is_visible(), "أكمل الدرس")
            pg.go_back(); pg.wait_for_timeout(300); ok(pg.locator(".ls-shade").count() == 1, "زر الرجوع يطلب التأكيد")
            click(".ls-shade >> text=أكمل الدرس"); click(".ls-end"); click(".ls-shade >> text=احفظ وأنهِ")
            ok(pg.evaluate("JSON.parse(localStorage.getItem('zad_class_wb_slots')||'[]').length") == 1, "احفظ وأنهِ"); first = False
        else:
            click(".ls-shade >> text=أنهِ دون حفظ")
        ok(pg.locator(".ls-go >> text=ابدأ الدرس").is_visible(), "انتهاء الدرس")
    # السجل: ٤ دروس، إعادة درس، ومسح السجل
    click("#ls >> text=سجل الدروس"); ok(pg.locator(".ls-row").count() == 4, "صفوف السجل"); lay("log"); shot("log")
    ok(set(log()[0].keys()) == {"at", "level", "first", "acts", "done"}, "بيانات السجل")
    click(".ls-row >> nth=0 >> text=أعد الدرس")
    if pg.locator(".ls-shade").count(): click(".ls-shade >> text=ابدأ بسبورة فارغة")
    ok(pg.locator(".ls-tabs").is_visible(), "أعد الدرس")
    pg.reload(wait_until="load"); pg.wait_for_timeout(500); click("#lesson"); click("#ls >> text=سجل الدروس")
    ok(pg.locator(".ls-row").count() == 5 and "لم يكتمل" in pg.inner_text(".ls-row >> nth=0"), "السجل بعد إعادة التحميل")
    click("#ls >> text=امسح السجل"); click(".ls-shade .ls-chip >> text=امسح"); ok(log() == [], "مسح السجل")
    click("#ls >> text=رجوع"); click("#ls >> text=رجوع للفصل"); pg.wait_for_timeout(300)
    ok(not pg.locator("#ls").is_visible() and pg.locator("#openboard").is_visible(), "الرجوع للفصل")
    bad.extend(f"{tag}: {e}" for e in errs); cx.close()

with sync_playwright() as p:
    for engine in (("chromium",) if A.chrome else ("chromium", "webkit")):
        br = p.chromium.launch(executable_path=A.chrome, args=["--no-sandbox", "--no-zygote", "--in-process-gpu"]) if A.chrome else getattr(p, engine).launch()
        for w, h in SIZES:
            try: run(br, engine, w, h)
            except Exception as e: bad.append(f"{engine} {w}x{h}: توقف الاختبار: {str(e)[:400]}")
            print(engine, f"{w}x{h}", "done", flush=True)
        br.close()
if notes: print("أنشطة تحتاج تمريرًا رأسيًا (بكسل):", notes)
print("\n".join(bad) if bad else "لا مشكلات")
sys.exit(1 if bad else 0)
