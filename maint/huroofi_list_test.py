"""«حروفي مع زاد» داخل قائمة الألعاب: مرة واحدة في كل عمر وصف، تظهر في البحث، وتفتح اللعبة، دون تغيير التقدّم أو بقية الألعاب.
  python3 maint/huroofi_list_test.py --before <نسخة قبل التعديل> --out <مجلد الصور>"""
import argparse, functools, http.server, json, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument("--before", required=True); ap.add_argument("--out", default="huroofi-shots"); A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
def serve(root):
    d = tempfile.mkdtemp(); os.symlink(os.path.abspath(root), os.path.join(d, "zad-store"))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=d))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d/zad-store/" % s.server_address[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AFTER, BEFORE = serve(ROOT), serve(A.before)
KIDS = {"عمر1": ({"age": 1}, "2", "1–2 سنة"), "عمر2": ({"age": 2}, "2", "1–2 سنة"), "عمر3": ({"age": 3}, "3", "3 سنوات"), "عمر4": ({"age": 4}, "4", "4 سنوات"),
        "عمر5": ({"age": 5}, "5", "5 سنوات"), "عمر6": ({"age": 6}, "6", "6 سنوات"), "صف1": ({"grade": 1, "age": 6}, "g1", "الصف 1"),
        "صف2": ({"grade": 2, "age": 7}, "g2", "الصف 2"), "صف3": ({"grade": 3, "age": 8}, "g3", "الصف 3"), "صف4": ({"grade": 4, "age": 9}, "g4", "الصف 4")}
SIZES = {"phone": (390, 844), "phone-land": (844, 390), "ipad": (820, 1180), "ipad-land": (1180, 820), "desktop": (1366, 768)}
bad, log = [], []
def route(r):
    u = r.request.url
    r.continue_() if u.startswith(("http://127.0.0.1", "data:")) or "fonts.g" in u else r.abort()
def open_page(br, base, kid, size, done=None):
    w, h = size; t = w < 1200
    ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=t, is_mobile=t, service_workers="block", reduced_motion="reduce", locale="ar-OM")
    ctx.route("**/*", route)
    k = dict(kid, ch="boy", name="سالم", n="سالم", u=1)
    ctx.add_init_script("if(!localStorage.getItem('zlt')){localStorage.setItem('zlt','1');localStorage.setItem('hg_profiles','[\"t\"]');localStorage.setItem('hg_cur','t');localStorage.setItem('hg_kid:t',%s);localStorage.setItem('hg_mute','1');localStorage.setItem('hg_vmute','1');%s}"
                        % (json.dumps(json.dumps(k)), "localStorage.setItem('zad_huroofi_done',%s)" % json.dumps(done) if done else ""))
    pg = ctx.new_page(); pg.set_default_timeout(8000); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
    pg.goto(base + "games/"); pg.locator(".zcat").first.wait_for(timeout=20000); pg.wait_for_timeout(1500)
    return ctx, pg, errs
def js_click(pg, sel): pg.evaluate("s=>document.querySelector(s).click()", sel); pg.wait_for_timeout(350)
def survey(pg):
    """كل الأقسام وألعابها وعدد كل بطاقة قسم، وإحصاءات الرأس"""
    stats = pg.evaluate("[...document.querySelectorAll('.h3stats b')].map(b=>b.textContent)")
    if pg.locator("#zcmore").count() and pg.get_attribute("#zcmore", "aria-expanded") != "true": js_click(pg, "#zcmore")
    cats = pg.evaluate("[...document.querySelectorAll('.zcat')].map(c=>[c.dataset.c,c.querySelector('.zcbadge').textContent])")
    res = {}
    for c, badge in cats:
        js_click(pg, f'.zcat[data-c="{c}"]')
        res[c] = (badge, pg.evaluate("[...document.querySelectorAll('.zcathd ~ .grid.zkg .gcard')].map(x=>x.dataset.g)"))
        js_click(pg, "#zcback")
        if pg.locator("#zcmore").count() and pg.get_attribute("#zcmore", "aria-expanded") != "true": js_click(pg, "#zcmore")
    return res, stats
def shot(pg, name, full=False):
    pg.wait_for_timeout(700); pg.screenshot(path=f"{A.out}/{name}.jpg", type="jpeg", quality=72, full_page=full)
with sync_playwright() as p:
    br = p.chromium.launch()
    for name, (kid, lv, label) in KIDS.items():
        try:
            done = json.dumps({("1" if lv == "5" else lv + "-0"): 1}) if lv != "2" else None
            ctx, pg, e0 = open_page(br, BEFORE, kid, SIZES["phone"], done); B, sb = survey(pg); ctx.close()
            ctx, pg, errs = open_page(br, AFTER, kid, SIZES["phone"], done)
            if pg.locator("a.h3write").count(): bad.append(f"{name}: البطاقة المستقلة ما زالت ظاهرة")
            S, sa = survey(pg)
            where = [c for c, (_, ids) in S.items() if "huroofi" in ids and c != "all"]
            if len(where) != 1: bad.append(f"{name}: أقسام اللعبة {where}")
            if "all" in S and S["all"][1].count("huroofi") != 1: bad.append(f"{name}: «كل الألعاب» فيها {S['all'][1].count('huroofi')}")
            for c, (badge, ids) in S.items():
                if len(ids) != len(set(ids)): bad.append(f"{name}/{c}: تكرار")
                old = [i for i in B.get(c, ("", []))[1] if i != "huroofi"]
                if [i for i in ids if i != "huroofi"] != old: bad.append(f"{name}/{c}: تغيّرت بقية الألعاب {sorted(set(old) ^ set(ids))}")
                tail = badge.split("/")[-1]; num = "".join(ch for ch in tail if ch.isdigit())
                if c != "all" and num and int(num) != len(ids): bad.append(f"{name}/{c}: العداد {badge} والبطاقات {len(ids)}")
            if sb != sa: bad.append(f"{name}: تغيّرت عدادات الرأس {sb} ← {sa}")
            cat = where[0] if where else None
            js_click(pg, f'.zcat[data-c="{cat}"]')
            tick = pg.locator(".gcard[data-g=huroofi] ~ .zplc").count()
            if tick != (1 if done else 0): bad.append(f"{name}: علامة «لعبتها» {tick}")
            js_click(pg, "#zcback")
            pg.click(".ztb-src"); pg.fill(".zcq", "حروفي"); pg.wait_for_timeout(400)
            hits = pg.evaluate("[...document.querySelectorAll('.zcg [data-p]')].map(x=>x.dataset.p)")
            if hits != ["huroofi"]: bad.append(f"{name}: البحث أعطى {hits}")
            js_click(pg, '.zcg [data-p="huroofi"]'); pg.wait_for_url("**/games/huroofi/**", timeout=10000); pg.locator("#zt .home").wait_for(timeout=10000)
            txt = pg.inner_text("#zt .home")
            if label not in txt: bad.append(f"{name}: اللعبة لم تفتح على مستوى {label}")
            if pg.evaluate("localStorage.getItem('zad_huroofi_done')") != done: bad.append(f"{name}: تغيّر التقدم المحفوظ")
            pg.go_back(); pg.locator(".zhub").wait_for(timeout=10000); pg.wait_for_timeout(800)
            if not pg.locator(".zhub .zcat").count(): bad.append(f"{name}: زر الرجوع في المتصفح ترك صفحة فارغة")
            if pg.evaluate("[...document.querySelector('.zcx select').options].some(o=>o.value==='اللغة العربية')"):
                pg.evaluate("()=>{const i=document.querySelector('.zcq');i.value='';i.dispatchEvent(new Event('input'));const s=document.querySelector('.zcx select');s.value='اللغة العربية';s.dispatchEvent(new Event('change'))}"); pg.wait_for_timeout(500)
                if pg.locator('.zcg [data-p="huroofi"]').count() != 1: bad.append(f"{name}: لا تظهر في تصنيف اللغة العربية")
            else: bad.append(f"{name}: لا يوجد تصنيف اللغة العربية")
            if errs: bad.append(f"{name}: JS {errs[0]}")
            log.append(f"{name}: قسم {cat}، {len(S)} أقسام، العدادات {sa}")
            ctx.close(); print("ok", name, bad[-3:], flush=True)
        except Exception as e:
            print(name, e, flush=True); bad.append(f"{name}: " + str(e).split("\n")[0][:200])
    for tag, size in SIZES.items():
        for name in ("عمر4", "صف2"):
            kid, lv, label = KIDS[name]; k = "age4" if name == "عمر4" else "g2"
            for side, base in (("before", BEFORE), ("after", AFTER)):
                try:
                    ctx, pg, errs = open_page(br, base, kid, size)
                    shot(pg, f"{side}-{tag}-{k}-1-home", full=True)
                    cat = "letters" if name == "عمر4" else "arabic"
                    js_click(pg, f'.zcat[data-c="{cat}"]'); pg.evaluate("scrollTo(0,0)"); shot(pg, f"{side}-{tag}-{k}-2-cat")
                    if side == "after":
                        js_click(pg, "#zcback"); pg.click(".ztb-src"); pg.fill(".zcq", "حروفي"); pg.wait_for_timeout(400); pg.evaluate("scrollTo(0,0)"); shot(pg, f"after-{tag}-{k}-3-search")
                        js_click(pg, '.zcg [data-p="huroofi"]'); pg.locator("#zt .home").wait_for(timeout=10000); shot(pg, f"after-{tag}-{k}-4-game")
                        pg.locator(".home .out").click(); pg.locator(".zcat").first.wait_for(timeout=15000)
                        if pg.evaluate("document.documentElement.scrollWidth-innerWidth") > 1: bad.append(f"{tag} {name}: تمرير أفقي")
                    ctx.close(); print(side, tag, name, flush=True)
                except Exception as e:
                    bad.append(f"{side} {tag} {name}: " + str(e).split("\n")[0][:200])
    br.close()
text = ("\n".join(bad) or "نجح") + "\n---\n" + "\n".join(log)
open(f"{A.out}/report.txt", "w", encoding="utf-8").write(text); print(text); sys.exit(1 if bad else 0)
