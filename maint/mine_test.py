#!/usr/bin/env python3
"""تجربة «مسابقاتي» (live/host.html?zm=1).
  python3 maint/mine_test.py          خادم وهمي: الإنشاء والحفظ وانقطاع الاتصال على 8 مقاسات
  python3 maint/mine_test.py --real   مسابقة واحدة حقيقية من البداية للنهاية، وتُحذف في آخرها"""
import argparse, json, os, sys, time, traceback
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route

CHECK = """() => { const vw = document.documentElement.clientWidth, out = [];
  if (document.documentElement.scrollWidth > vw + 1) out.push('تمرير أفقي');
  for (const e of document.querySelectorAll('#app button,#app span,#app li,#app h3,#app select,#app img,#app input')) {
    const r = e.getBoundingClientRect(); if (!r.width) continue;
    if (r.right > vw + 1.5 || r.left < -1.5) out.push('خارج الشاشة ' + e.tagName + ' ' + e.className);
    if (e.matches('button,select,input:not([type=radio]):not([type=checkbox])') && e.closest('.zds-form,.zds-home,.zds-detail,.zds-play') && r.height < 43.5) out.push('زر صغير ' + (e.textContent || e.id || e.tagName).slice(0, 20) + ' ' + Math.round(r.height));
    if (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 2) out.push('نص مقصوص ' + e.textContent);
    if (e.tagName === 'IMG' && e.complete && !e.naturalWidth) out.push('صورة مفقودة ' + e.src); }
  return [...new Set(out)]; }"""

# خادم وهمي يحفظ في localStorage حتى يبقى بعد تحديث الصفحة
FAKE = """(() => {
const db=()=>JSON.parse(localStorage.getItem('fake-db')||'{}'), wr=d=>localStorage.setItem('fake-db',JSON.stringify(d));
const res=d=>Promise.resolve({data:d,error:null});
const ready=s=>!!s.title&&s.questions.length>0&&s.questions.every(q=>q.q.trim().length>1&&q.c.filter(c=>c.t||c.i).length>1);
const sb={auth:{getUser:()=>res({user:null}),getSession:()=>res({session:sessionStorage.getItem('adm')?{access_token:'t'.repeat(30)}:null})},from:()=>({select:()=>({eq:()=>res([])})}),rpc:(n,a)=>{
  if(sessionStorage.getItem('off'))return Promise.resolve({data:null,error:{message:'Failed to fetch',code:''}});
  const d=db(), now=new Date().toISOString();
  if(n==='zc_set_save'){const o=d[a.p_id]; if(o&&o.updated_at!==a.p_base)return res({error:'stale'}); if(!o&&a.p_base)return res({error:'gone'});
    const s={id:a.p_id,key:a.p_key,title:a.p_title.trim(),cover:a.p_cover,level:a.p_level,questions:a.p_questions,created_at:o?o.created_at:now,updated_at:now+Math.random()};
    s.updated_at=new Date(Date.now()+Math.floor(Math.random()*9)).toISOString(); s.ready=ready(s); d[a.p_id]=s; wr(d); return res({id:s.id,updated_at:s.updated_at,ready:s.ready});}
  if(n==='zc_set_list')return res(Object.values(d).filter(s=>s.key===a.p_key).map(s=>({...s,count:s.questions.length,rounds:s.title.startsWith('نسخة')?0:1})));
  if(n==='zc_set_get')return res(d[a.p_id]||{error:'gone'});
  if(n==='zc_set_copy'){const s={...d[a.p_id],id:crypto.randomUUID(),title:'نسخة من '+d[a.p_id].title}; d[s.id]=s; wr(d); return res({id:s.id});}
  if(n==='zc_set_delete'){delete d[a.p_id]; wr(d); return res({ok:true});}
  if(n==='zc_set_history')return res([{ended_at:now,played:1,teams:0,players:[{w1:0,w2:0,num:1,avatar:0,score:990,correct:1}],questions:[{q:'أي فاكهة لونها أصفر؟',answered:1,correct:1}]}]);
  return res({});
}};
window.athrLoadSupabase=()=>Promise.resolve(sb);
})();"""


def fake_vid(r):
    h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
    r.fulfill(status=200, headers=h, content_type="application/json", body=json.dumps({"total": 0, "items": [], "ok": True}))


def fake_img(r):
    body = json.loads(r.request.post_data or "{}")
    h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*"}
    if r.request.method == "OPTIONS": return r.fulfill(status=200, headers=h)
    a = body.get("action")
    res = {"upload": {"code": "my_" + "a" * 32}, "mine": {"status": os.environ.get("FAKE_STATUS", "pending"), "data": None},
           "pending": {"total": 1, "items": [{"id": "a" * 32, "reports": 1, "data": None}]}}.get(a, {"ok": True})
    r.fulfill(status=200, headers=h, content_type="application/json", body=json.dumps(res))


def fill_question(pg, q, a, b):
    pg.fill("#qq", q); pg.fill("[data-c='0']", a); pg.fill("[data-c='1']", b)


def ds_on(b):
    """ZADDS=1: نفس التجارب على معاينة معيار زاد"""
    if not os.environ.get("ZADDS"): return
    orig = b.new_context
    def make(**kw):
        cx = orig(**kw); cx.add_init_script("sessionStorage.setItem('zad-ds','1')"); return cx
    b.new_context = make


def mock(br, url, out, bad):
    for w, h in SIZES:
        cx = br.new_context(viewport={"width": w, "height": h}, locale="ar"); pg = cx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
        pg.route("**/js/supabase-config.js", lambda r: r.fulfill(content_type="application/javascript", body=FAKE))

        def step(n):
            errs.extend(f"{n}: {p}" for p in pg.evaluate(CHECK)); pg.add_style_tag(content="body{background-attachment:scroll!important}"); pg.screenshot(path=f"{out}/mine-{n}-{w}x{h}.png", full_page=True)
        try:
            pg.goto(url + "live/host.html?zm=1"); pg.wait_for_selector("text=لا توجد مسابقات محفوظة"); step("1-empty")
            pg.click("#new"); pg.fill("#ti", "مسابقة العائلة"); pg.select_option("#lv", "g1")
            pg.click("[data-pic=cover]"); pg.wait_for_selector(".pics"); step("2-pics"); pg.click("[data-code='1f431']")
            fill_question(pg, "أي فاكهة لونها أصفر؟", "الموز", "التفاح"); pg.wait_for_selector("text=محفوظ ✓", timeout=8000); step("3-edit")
            pg.evaluate("sessionStorage.setItem('off','1')")
            pg.click("#add"); fill_question(pg, "كم عدد أيام الأسبوع؟", "سبعة", "خمسة")
            pg.wait_for_selector("text=ينتظر الاتصال", timeout=8000); step("4-offline")
            pg.reload(); pg.wait_for_selector("text=لا يوجد اتصال"); pg.wait_for_selector("text=2 سؤال"); step("5-offline-list")
            pg.click("[data-edit]"); pg.click("[data-q='1']")
            if pg.input_value("#qq") != "كم عدد أيام الأسبوع؟": errs.append("ضاع السؤال بعد التحديث")
            pg.evaluate("sessionStorage.removeItem('off')"); pg.click("#save"); pg.wait_for_selector("text=محفوظ ✓"); pg.click("#back")
            pg.wait_for_selector(".badge.ok"); step("6-list")
            pg.click("[data-copy]"); pg.wait_for_selector("text=نسخة من مسابقة العائلة"); step("7-copy")
            card = pg.locator(".set:has-text('نسخة من')")
            card.locator("[data-del]").click(); card.locator("[data-del]").click(); pg.wait_for_selector("text=حُذفت المسابقة")
            if pg.locator(".set").count() != 1: errs.append("الحذف لم يعمل")
            pg.click("[data-his]"); pg.wait_for_selector("text=سجل الجولات"); pg.click("summary"); step("8-history"); pg.click("#back")
            pg.click("[data-run]"); pg.wait_for_selector("#go"); step("9-run"); pg.click("#back")
            pg.click("summary"); pg.click("#show"); step("10-code")
            code = pg.inner_text("#rc"); pg.evaluate("localStorage.removeItem('zc-lib-key');localStorage.removeItem('zc-lib')"); pg.reload()
            pg.wait_for_selector("text=لا توجد مسابقات"); pg.click("summary"); pg.fill("#other", code.lower()); pg.click("#use"); pg.click("#use"); pg.wait_for_selector(".set")
            # رفع صورة من الجهاز
            png = pg.screenshot()
            pg.route("**/functions/v1/zc-img*", fake_img); pg.route("**/functions/v1/zc-vid*", fake_vid)
            pg.goto(url + "live/host.html?zm=1&zi=1"); pg.click("#new"); pg.fill("#ti", "صور")
            pg.click("[data-pic=q]"); pg.wait_for_selector("#up", state="attached"); step("12-upload")
            pg.set_input_files("#up", files=[{"name": "x.png", "mimeType": "image/png", "buffer": b"not an image"}]); pg.wait_for_selector("text=تعذّر قراءة الصورة")
            pg.set_input_files("#up", files=[{"name": "a.png", "mimeType": "image/png", "buffer": png}]); pg.wait_for_selector("#pv"); step("13-preview")
            pg.click("#ok"); pg.wait_for_selector("text=صور بانتظار المراجعة: 1"); step("14-pending")
            os.environ["FAKE_STATUS"] = "rejected"; pg.reload(); pg.wait_for_selector("#new"); pg.locator(".set:has-text('صور') [data-edit]").first.click()
            pg.wait_for_selector("text=صور غير مناسبة: 1", timeout=8000); step("15-rejected"); os.environ["FAKE_STATUS"] = "pending"
            pg.goto(url + "live/host.html?zm=1"); pg.wait_for_selector("#new"); pg.click("#new"); pg.click("[data-pic=q]"); pg.wait_for_selector(".pics")
            if not pg.locator("#up").count(): errs.append("زر الرفع لا يظهر للزوار")
            pg.goto(url + "live/review.html"); pg.wait_for_selector("text=سجّل دخولك"); step("16-review-login")
            pg.evaluate("sessionStorage.setItem('adm','1')"); pg.reload(); pg.wait_for_selector("text=بانتظارك: 1"); step("17-review"); pg.click("[data-ok='1']"); pg.wait_for_selector("text=بانتظارك: 1")
            # زر «مسابقاتي» في صفحة الإنشاء يفتح القائمة
            pg.goto(url + "live/host.html"); pg.wait_for_selector("#qq"); step("11-create")
            pg.click("#mine"); pg.wait_for_selector("#new")
        except Exception as e:
            errs.append(str(e).split("\n")[0]); pg.screenshot(path=f"{out}/mine-fail-{w}x{h}.png", full_page=True)
        bad += [f"{w}x{h}: {e}" for e in errs]
        cx.close()


def real_images(br, url, out, bad):
    """رفع حقيقي: صورة مرسومة للاختبار. تنتظر دقائق حتى تُعتمد من خارج الاختبار، ثم تظهر للاعب ثم يُبلّغ عنها"""
    host = br.new_context(viewport={"width": 390, "height": 844}, locale="ar").new_page()
    kid = br.new_context(viewport={"width": 820, "height": 1180}, locale="ar").new_page()
    for pg in (host, kid): pg.on("pageerror", lambda e: bad.append(str(e)))
    def shot(pg, n): pg.screenshot(path=f"{out}/img-{n}.png", full_page=True)
    api = "https://zcnwzpevehudhnsuljdy.supabase.co/functions/v1/zc-img"
    code = None
    try:
        host.goto(url + "live/host.html?zm=1&zi=1"); host.click("#new", timeout=30000)
        png = host.screenshot()
        host.fill("#ti", "تجربة آلية صور"); fill_question(host, "ماذا في الصورة؟", "شاشة", "قطة")
        host.click("[data-pic=q]"); host.set_input_files("#up", files=[{"name": "a.png", "mimeType": "image/png", "buffer": png}])
        host.wait_for_selector("#pv"); host.click("#ok"); host.wait_for_selector("text=صور بانتظار المراجعة: 1", timeout=30000); shot(host, "1-pending")
        host.click("#save"); host.wait_for_selector("text=جاهزة للتشغيل", timeout=30000)
        iid = host.evaluate("(Object.values(Object.values(JSON.parse(localStorage.getItem('zc-lib')))[0]).map(s=>s.questions[0].img).filter(Boolean)[0]||'').slice(3)")
        rq = host.context.request
        if rq.get(f"{api}?id={iid}").status != 404: bad.append("صورة غير معتمدة متاحة للعموم")
        if rq.post(api, data={"action": "pending"}).status != 403: bad.append("قائمة المراجعة متاحة بلا دخول")
        if rq.post(api, data={"action": "review", "id": iid, "ok": True}).status != 403: bad.append("الاعتماد متاح بلا دخول")
        if rq.post(api, data={"action": "upload", "key": "0" * 16, "data": "PGh0bWw+" * 40}).status != 400: bad.append("قُبل ملف ليس صورة")
        if rq.post(api, data={"action": "mine", "key": "0" * 16, "id": iid}).status != 404: bad.append("صورة صاحبها يقرأها غيره")
        print("قبل الاعتماد: مخفية عن العموم، والمراجعة للمدير فقط، وغير الصور مرفوضة", flush=True)
        print("WAITING", iid, flush=True)
        for _ in range(180):
            if rq.get(f"{api}?id={iid}&t={time.time()}").status == 200: break
            time.sleep(5)
        else: raise Exception("لم تُعتمد الصورة خلال ١٥ دقيقة")
        print("اعتُمدت", flush=True)
        host.click("#back"); host.locator(".set:has-text('صور') [data-run]").click(); host.click("#go"); host.click("#pgo"); host.wait_for_selector(".bigcode", timeout=30000)
        room = host.inner_text(".bigcode").strip()
        kid.goto(url + "live/?code=" + room); kid.click("#go"); kid.fill("#nm", "تجربة"); kid.click("#go"); kid.wait_for_selector("text=أنت في الغرفة", timeout=30000)
        host.wait_for_selector("text=1 في الغرفة", timeout=30000); host.click("[data-a=start]")
        kid.wait_for_selector("[data-rep]", timeout=30000)
        kid.wait_for_function("(() => { const i = document.querySelector('.vis img'); return i && i.complete && i.naturalWidth > 0 })()", timeout=30000)
        shot(kid, "2-player"); print("ظهرت للاعب بعد الاعتماد", flush=True)
        kid.click("[data-rep]"); kid.wait_for_timeout(4000)
        if rq.get(f"{api}?id={iid}&t={time.time()}").status != 404: bad.append("الإبلاغ لم يُخفِ الصورة")
        else: print("الإبلاغ أخفاها فوراً", flush=True)
        host.click("[data-a=end]"); host.click("[data-a=end]")
    except Exception as e:
        traceback.print_exc(); bad.append(str(e).split("\n")[0]); shot(host, "fail")
    finally:
        try:
            host.goto(url + "live/host.html?zm=1"); host.wait_for_selector("#new", timeout=30000); host.wait_for_timeout(3000)
            while host.locator(".set").count():
                n = host.locator(".set").count(); host.locator(".set [data-del]").first.click(); host.locator(".set [data-del]").first.click()
                host.wait_for_function(f"document.querySelectorAll('.set').length < {n}", timeout=30000)
            host.wait_for_timeout(5000)
        except Exception as e:
            bad.append("لم تُحذف مسابقة التجربة: " + str(e).split("\n")[0])


def real(br, url, out, bad):
    host = br.new_context(viewport={"width": 390, "height": 844}, locale="ar").new_page()
    kid = br.new_context(viewport={"width": 820, "height": 1180}, locale="ar").new_page()
    other = br.new_context(viewport={"width": 1280, "height": 800}, locale="ar").new_page()
    for pg in (host, kid, other): pg.on("pageerror", lambda e: bad.append(str(e)))
    mine = url + "live/host.html?zm=1"
    def shot(pg, n): pg.screenshot(path=f"{out}/real-{n}.png", full_page=True)
    code = None
    try:
        host.goto(url + "live/host.html"); host.click("#mine", timeout=30000); host.wait_for_selector("#new", timeout=30000); host.click("#new")
        host.fill("#ti", "تجربة آلية"); host.select_option("#lv", "g1"); host.click("[data-pic=cover]"); host.click("[data-code='1f431']")
        fill_question(host, "أي فاكهة لونها أصفر؟", "الموز", "التفاح"); host.click("#add"); fill_question(host, "كم عدد أيام الأسبوع؟", "سبعة", "خمسة")
        host.click("#save"); host.wait_for_selector("text=جاهزة للتشغيل", timeout=30000); shot(host, "1-edit"); host.click("#back")
        host.wait_for_selector(".badge.ok", timeout=30000); shot(host, "2-card"); print("حفظ: نجح")
        host.click("summary"); host.click("#show"); code = host.inner_text("#rc")
        other.goto(mine); other.click("summary", timeout=30000); other.fill("#other", code); other.click("#use"); other.click("#use")
        other.wait_for_selector("text=تجربة آلية", timeout=30000); print("رمز الاستعادة على متصفح ثانٍ: نجح")
        host.click("[data-edit]"); host.wait_for_selector("#ti"); host.fill("#ti", "تجربة آلية معدلة"); host.click("#save"); host.wait_for_selector("text=جاهزة للتشغيل", timeout=30000); host.click("#back")
        host.wait_for_selector("text=تجربة آلية معدلة", timeout=30000); print("تعديل: نجح")
        other.click("[data-edit]"); other.wait_for_selector("#ti"); print("فتح على المتصفح الثاني: نجح")
        host.click("[data-copy]"); card = host.locator(".set:has-text('نسخة من')"); card.wait_for(timeout=30000); shot(host, "3-copy")
        card.locator("[data-del]").click(); card.locator("[data-del]").click(); host.wait_for_selector("text=حُذفت المسابقة", timeout=30000); print("نسخ ثم حذف النسخة: نجح")
        host.click("[data-run]"); host.click("#go"); host.click("#pgo"); host.wait_for_selector(".bigcode", timeout=30000); room = host.inner_text(".bigcode").strip()
        kid.goto(url + "live/?code=" + room); kid.click("#go"); kid.fill("#nm", "تجربة"); kid.click("#go"); kid.wait_for_selector("text=أنت في الغرفة", timeout=30000)
        host.wait_for_selector("text=1 في الغرفة", timeout=30000); host.click("[data-a=start]")
        for n in range(2):
            kid.wait_for_selector(".opt:not([disabled])", timeout=30000); kid.locator(".opt").first.click()
            host.wait_for_selector("[data-a=next]", timeout=40000)
            if n == 0: shot(host, "4-host-reveal"); shot(kid, "5-player-reveal")
            host.click("[data-a=next]")
        host.wait_for_selector(".podium", timeout=30000); shot(host, "6-ended"); print("تشغيل جولة بلاعب: نجح")
        host.goto(mine); host.wait_for_selector("[data-his]", timeout=30000)
        host.click("[data-edit]"); host.fill("#qq", "سؤال بعد التعديل؟"); host.click("#save"); host.wait_for_selector("text=جاهزة للتشغيل", timeout=30000); host.click("#back")
        host.click("[data-his]"); host.wait_for_selector("text=سجل الجولات", timeout=30000); host.click("summary"); host.wait_for_selector("text=أي فاكهة لونها أصفر؟", timeout=15000)
        if host.locator("text=سؤال بعد التعديل؟").count(): bad.append("تغيّر سجل الجولة بعد تعديل المسابقة")
        shot(host, "7-history"); print("السجل لا يتغيّر بعد التعديل: نجح")
    except Exception as e:
        traceback.print_exc(); bad.append(str(e).split("\n")[0]); shot(host, "fail")
    finally:
        try:
            host.goto(mine); host.wait_for_selector("#new", timeout=30000); host.wait_for_timeout(3000)
            while host.locator(".set").count():
                n = host.locator(".set").count(); host.locator(".set [data-del]").first.click(); host.locator(".set [data-del]").first.click()
                host.wait_for_function(f"document.querySelectorAll('.set').length < {n}", timeout=30000)
            print("حذف مسابقة التجربة: نجح")
        except Exception as e:
            bad.append("لم تُحذف مسابقة التجربة: " + str(e).split("\n")[0])


ap = argparse.ArgumentParser(); ap.add_argument("--out", default="mine-shots"); ap.add_argument("--real", action="store_true"); ap.add_argument("--images", action="store_true"); a = ap.parse_args()
os.makedirs(a.out, exist_ok=True); url = serve(); bad = []
with sync_playwright() as p:
    b = p.chromium.launch(); ds_on(b)
    (real_images if a.images else real if a.real else mock)(b, url, a.out, bad)
    b.close()
print("\n".join(bad) or "لا مشكلات")
sys.exit(1 if bad else 0)
