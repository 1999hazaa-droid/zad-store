"""اختبار تزامن «تحدي زاد» على الخادم الحقيقي بغرف «تجربة» وأعداد صغيرة متدرجة. يتوقف عند أول تجاوز."""
import asyncio, json, os, random, re, sys, time, statistics
import aiohttp
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
cfg = open(f"{ROOT}/js/supabase-config.js").read()
URL = re.search(r'ATHR_SUPABASE_URL = "([^"]+)"', cfg)[1]
KEY = re.search(r'ATHR_SUPABASE_PUBLISHABLE_KEY = "([^"]+)"', cfg)[1]
SITE = "https://1999hazaa-droid.github.io/zad-store/"
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)

class Stop(Exception): pass
M = {}      # name -> [ms]
ERR = []    # (scenario, name, detail)
RES = []
CUR = ""

def pct(v, p):
    v = sorted(v); return v[min(len(v) - 1, int(round(p / 100 * (len(v) - 1))))] if v else None
def summ(v):
    return {"n": len(v), "p50": round(pct(v, 50)), "p95": round(pct(v, 95)), "max": round(max(v))} if v else {"n": 0}
def add(k, ms): M.setdefault(k, []).append(ms)

async def rpc(s, fn, args, tag=None, ok_err=()):
    t = time.perf_counter()
    try:
        async with s.post(f"{URL}/rest/v1/rpc/{fn}", json=args, headers={"apikey": KEY, "Content-Type": "application/json"}) as r:
            body = await r.read(); st = r.status
    except Exception as e:
        ERR.append((CUR, fn, type(e).__name__)); return {"error": "network"}
    add(tag or fn, (time.perf_counter() - t) * 1000); add("_bytes", len(body))
    try: d = json.loads(body)
    except Exception: d = {"error": "bad_json"}
    if st >= 300: ERR.append((CUR, fn, f"HTTP {st} {body[:120]!r}")); return {"error": str(st)}
    if isinstance(d, dict) and d.get("error") and d["error"] not in ok_err: ERR.append((CUR, fn, d["error"]))
    return d

class Student:
    def __init__(s, sess, code, i, room):
        s.s, s.code, s.i, s.room = sess, code, i, room
        s.name = f"تجربة {i}"; s.ws = None; s.state = {}; s.answered = set(); s.seen = {}; s.pings = 0
        s.online = True; s.tasks = []; s.wake = asyncio.Event(); s.wrong = 0
    async def join(s):
        t = time.perf_counter()
        d = await rpc(s.s, "zc_check", {"p_code": s.code})
        d = await rpc(s.s, "zc_join_named", {"p_code": s.code, "p_name": s.name})
        if "token" not in d: return False
        s.token, s.topic = d["token"], d["topic"]
        await s.connect(); await s.refresh(); add("دخول الطالب كاملاً", (time.perf_counter() - t) * 1000)
        return True
    async def connect(s):
        t = time.perf_counter()
        try:
            s.ws = await s.s.ws_connect(URL.replace("https", "wss") + f"/realtime/v1/websocket?apikey={KEY}&vsn=1.0.0", heartbeat=None, timeout=15)
            await s.ws.send_json({"topic": f"realtime:zc:{s.topic}", "event": "phx_join", "ref": "1", "join_ref": "1",
                                  "payload": {"config": {"broadcast": {"self": False}, "private": False}}})
            while True:
                m = await s.ws.receive_json(timeout=15)
                if m.get("event") == "phx_reply":
                    if m["payload"].get("status") != "ok": raise RuntimeError(str(m["payload"])[:100])
                    break
            add("اتصال Realtime", (time.perf_counter() - t) * 1000)
            s.reader = asyncio.create_task(s.read())
        except Exception as e:
            ERR.append((CUR, "realtime", f"{type(e).__name__} {e}"[:150])); s.ws = None
    async def read(s):
        try:
            async for m in s.ws:
                if m.type != aiohttp.WSMsgType.TEXT: break
                d = json.loads(m.data)
                if d.get("event") == "broadcast":
                    s.pings += 1
                    if s.room.t_action: add("وصول الإشارة الفورية", (time.perf_counter() - s.room.t_action) * 1000)
                    s.wake.set()
                elif d.get("event") in ("system", "phx_error", "phx_close") and "rate" in m.data.lower():
                    ERR.append((CUR, "realtime", m.data[:150]))
        except Exception:
            pass
    async def refresh(s):
        d = await rpc(s.s, "zc_state2", {"p_token": s.token})
        if "status" in d:
            s.state = d; k = f"{d['status']}|{d['cur']}"
            if k not in s.seen:
                s.seen[k] = time.perf_counter()
                if s.room.t_action and s.room.want == k: add("ظهور الحالة على جهاز الطالب (" + d["status"] + ")", (s.seen[k] - s.room.t_action) * 1000)
        return d
    async def loop(s):
        last = time.time(); beat = time.time()
        while not s.room.done:
            try: await asyncio.wait_for(s.wake.wait(), 0.25)
            except asyncio.TimeoutError: pass
            if not s.online: continue
            if s.ws is not None and time.time() - beat > 25:
                beat = time.time()
                try: await s.ws.send_json({"topic": "phoenix", "event": "heartbeat", "payload": {}, "ref": "h"})
                except Exception: pass
            if s.wake.is_set() or time.time() - last > (4 if s.ws is not None else 2):
                s.wake.clear(); last = time.time(); await s.refresh()
    async def answer(s, delay):
        await asyncio.sleep(delay)
        cur = s.state.get("cur")
        d = await rpc(s.s, "zc_answer", {"p_token": s.token, "p_idx": s.room.cur, "p_choice": s.i % 3}, tag="zc_answer")
        if d.get("ok"): s.answered.add(s.room.cur)
        await s.refresh()
    async def drop(s):
        s.online = False
        if s.ws is not None: await s.ws.close(); s.ws = None
    async def back(s):
        t = time.perf_counter(); await s.connect(); await s.refresh(); s.online = True
        add("العودة بعد الانقطاع", (time.perf_counter() - t) * 1000)

class Room:
    def __init__(r, sess): r.s = sess; r.t_action = 0; r.want = ""; r.done = False; r.cur = 0; r.st = {}
    async def create(r, idx):
        qs = [{"q": q, "choices": [{"t": a}, {"t": b}, {"t": c}], "answer": 0} for q, a, b, c in (
            ("أي فاكهة لونها أصفر؟", "الموز", "التفاح", "العنب"), ("كم عدد أيام الأسبوع؟", "سبعة", "خمسة", "ستة"), ("أين تعيش السمكة؟", "الماء", "الشجرة", "الرمل"))]
        d = await rpc(r.s, "zc_open_create", {"p_title": f"تجربة أداء {idx}", "p_questions": qs, "p_count": 3, "p_seconds": 30})
        if "token" not in d: raise Stop("تعذّر إنشاء الغرفة: " + str(d))
        r.token, r.code = d["token"], d["code"]
    async def h(r, op, args=None, tag=None):
        return await rpc(r.s, "zc_h", {"p_token": r.token, "p_op": op, "p_args": args or {}}, tag=tag)
    async def poll(r):
        while not r.done:
            d = await r.h("zc_host_state", tag="حالة المضيف")
            if "status" in d: r.st = d
            await asyncio.sleep(1.5)
    async def act(r, a, want):
        r.want = want; r.t_action = time.perf_counter()
        d = await r.h("zc_host", {"p_action": a}, tag="أمر المضيف (مع النتائج)")
        if "status" not in d: raise Stop(f"أمر المضيف {a} فشل: {d}")
        r.st = d; return d
    async def wait_all(r, studs, key, limit=15):
        t = time.time()
        while time.time() - t < limit:
            if all(key in x.seen for x in studs if x.online): return True
            await asyncio.sleep(0.2)
        ERR.append((CUR, "تأخر", f"{sum(key not in x.seen for x in studs)} طالب لم يصلهم {key} خلال {limit}ث")); return False

async def contest(sess, idx, n, browsers=()):
    r = Room(sess); await r.create(idx)
    studs = [Student(sess, r.code, i + 1, r) for i in range(n)]
    oks = await asyncio.gather(*[x.join() for x in studs])
    studs = [x for x, ok in zip(studs, oks) if ok]
    extra = {}
    for b in browsers: await b.join(r.code)
    if n == 40:
        d = await rpc(sess, "zc_join_named", {"p_code": r.code, "p_name": "تجربة زائدة"}, tag="الطالب 41", ok_err=("full",))
        extra["الطالب رقم 41"] = d.get("error", "دخل!")
    loops = [asyncio.create_task(x.loop()) for x in studs] + [asyncio.create_task(r.poll())]
    total = len(studs) + len(browsers)
    for q in range(3):
        r.cur = q; key = f"question|{q}"
        await r.act("start" if q == 0 else "next", key)
        for b in browsers: await b.question(r.t_action)
        await r.wait_all(studs, key)
        r.t_action = 0
        if q == 2 and studs:  # انقطاع نصف الطلاب ثم عودتهم معاً
            half = studs[::2]
            await asyncio.gather(*[x.drop() for x in half])
            for b in browsers[:1]: await b.offline(True)
            await asyncio.sleep(8)
            await asyncio.gather(*[x.back() for x in half])
            for b in browsers[:1]: await b.offline(False)
            extra["عادوا ووصلهم السؤال"] = f"{sum(x.state.get('status') == 'question' and x.ws is not None for x in half)}/{len(half)}"
        else:
            await asyncio.sleep(3.2)  # العد التنازلي
        burst = q >= 1
        await asyncio.gather(*[x.answer(0 if burst else random.uniform(0, 3)) for x in studs], *[b.answer() for b in browsers])
        t = time.perf_counter()
        while r.st.get("answered", 0) < total and time.perf_counter() - t < 12: await asyncio.sleep(0.1)
        add("ظهور اكتمال الإجابات عند المضيف", (time.perf_counter() - t) * 1000)
        extra[f"س{q+1} إجابات عند المضيف"] = f"{r.st.get('answered')}/{total}"
        key = f"reveal|{q}"
        d = await r.act("reveal", key)
        for b in browsers: await b.reveal(r.t_action)
        await r.wait_all(studs, key)
        r.t_action = 0
        await asyncio.sleep(2)
    d = await r.act("next", "ended|2")
    for b in browsers: await b.ended(r.t_action)
    await r.wait_all(studs, "ended|2")
    r.done = True
    for t in loops: t.cancel()
    scores = [p["score"] for p in d.get("players", [])]
    extra["لاعبون في ترتيب المضيف"] = f"{len(scores)}/{total}"
    extra["الترتيب تنازلي"] = scores == sorted(scores, reverse=True)
    extra["إشارات فورية لكل طالب (متوسط)"] = round(statistics.mean([x.pings for x in studs]), 1) if studs else 0
    for x in studs:
        if x.ws is not None: await x.ws.close()
    return extra

class Browser:
    """طالب بمتصفح حقيقي على الموقع المنشور: يقيس ما يظهر على الشاشة فعلاً."""
    def __init__(s, pw_browser, w, h, label): s.b, s.w, s.h, s.label = pw_browser, w, h, label; s.errs = []
    async def join(s, code):
        s.cx = await s.b.new_context(viewport={"width": s.w, "height": s.h}, locale="ar"); s.pg = await s.cx.new_page()
        s.pg.on("pageerror", lambda e: s.errs.append(str(e)[:150]))
        t = time.perf_counter()
        await s.pg.goto(SITE + "live/?code=" + code); await s.pg.click("#go"); await s.pg.fill("#nm", "تجربة " + s.label); await s.pg.click("#go")
        await s.pg.wait_for_selector("text=أنت في الغرفة", timeout=30000); add("متصفح: فتح الرابط حتى دخول الغرفة", (time.perf_counter() - t) * 1000)
    async def shot(s, n): await s.pg.screenshot(path=f"{OUT}/{s.label}-{n}.png")
    async def question(s, t0):
        if getattr(s, "off", False): return
        await s.pg.wait_for_selector(".opt:not([disabled])", timeout=30000); add("متصفح: أمر المضيف حتى ظهور السؤال", (time.perf_counter() - t0) * 1000); await s.shot("question")
    async def offline(s, v):
        await s.cx.set_offline(v)
        if not v:
            t = time.perf_counter(); await s.pg.wait_for_selector(".opt:not([disabled])", timeout=30000); add("متصفح: جاهزية الأزرار بعد عودة الشبكة", (time.perf_counter() - t) * 1000)
    async def answer(s): await s.pg.locator(".opt").nth(0).click(timeout=20000)
    async def reveal(s, t0):
        await s.pg.wait_for_selector(".pts", timeout=30000); add("متصفح: الكشف حتى ظهور النتيجة", (time.perf_counter() - t0) * 1000); await s.shot("reveal")
    async def ended(s, t0):
        await s.pg.wait_for_selector(".podium", timeout=30000); add("متصفح: إنهاء المسابقة حتى الترتيب", (time.perf_counter() - t0) * 1000); await s.shot("final")

async def main():
    global CUR, M
    from playwright.async_api import async_playwright
    conn = aiohttp.TCPConnector(limit=0)
    async with aiohttp.ClientSession(connector=conn, timeout=aiohttp.ClientTimeout(total=30)) as sess, async_playwright() as pw:
        br = await pw.chromium.launch(); idx = 0
        for name, rooms, n, nb in (("غرفة 10 طلاب", 1, 10, 0), ("غرفة 20 طالباً (منهم متصفحان)", 1, 18, 2), ("غرفة 40 طالباً (الحد الأقصى)", 1, 40, 0), ("3 غرف × 40 = 120 طالباً", 3, 40, 0)):
            CUR = name; M = {}; before = len(ERR); t = time.time()
            res = {"السيناريو": name}
            try:
                browsers = [Browser(br, 390, 844, "جوال"), Browser(br, 820, 1180, "آيباد")][:nb]
                ex = []
                for _ in range(rooms): idx += 1; ex.append(idx)
                out = await asyncio.gather(*[contest(sess, i, n, browsers) for i in ex])
                res["تفاصيل"] = out
                if browsers: res["أخطاء JS"] = sum((b.errs for b in browsers), [])
                for b in browsers: await b.cx.close()
            except Exception as e:
                res["توقف"] = f"{type(e).__name__}: {e}"[:300]
            by = M.pop("_bytes", [])
            res["أزمنة بالمللي ثانية"] = {k: summ(v) for k, v in M.items()}
            res["طلبات"] = len(by); res["بيانات مستلمة KB"] = round(sum(by) / 1024); res["المدة ث"] = round(time.time() - t)
            errs = ERR[before:]; res["أخطاء"] = len(errs); res["عينة أخطاء"] = errs[:8]
            RES.append(res); print(json.dumps(res, ensure_ascii=False), flush=True)
            json.dump(RES, open(f"{OUT}/load.json", "w"), ensure_ascii=False, indent=1)
            slow = [k for k, v in M.items() if k.startswith("zc_") and pct(v, 95) > 5000]
            if "توقف" in res or slow or len(errs) > max(1, 0.02 * len(by)) or any("slow_down" in e[2] or "429" in e[2] for e in errs):
                print("STOP: تجاوز حد التوقف", slow); break
            await asyncio.sleep(20)
        await br.close()
asyncio.run(main())
