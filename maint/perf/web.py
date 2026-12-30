"""سرعة الموقع المنشور (قراءة فقط): صفحات وألعاب وملفات، على عدة شبكات ومقاسات."""
import json, os, sys, time, urllib.request, re
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from layout_test import KID
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = "https://1999hazaa-droid.github.io/zad-store/"
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
READ_RPC = re.compile(r"/rest/v1/rpc/(\w+_public|announcements_active|hero_config|icon_overrides|tax_game_links|paths_more|zc_games_list|zc_family_game)\b")
def guard(route):
    r = route.request; u = r.url
    if "supabase.co" in u:
        if "/functions/v1/" in u: return route.abort()
        if r.method not in ("GET", "HEAD", "OPTIONS") and not READ_RPC.search(u): return route.abort()
    return route.continue_()
PAGES = [("الرئيسية", ""), ("الألعاب", "games/"), ("لعبة: المحقق", "games/#g=k6_x_det"), ("لعبة: المزرعة", "games/#g=k_farm"), ("لعبة: العدّ", "games/#g=count"),
         ("حروفي", "games/huroofi/"), ("تحدي زاد: دخول", "live/"), ("تحدي زاد: مضيف", "live/host.html"), ("استكشف", "explore/"), ("الصفوف", "grades/"),
         ("المغامرات", "adventures/"), ("الإنجازات", "achievements/"), ("عن زاد", "about/")]
PAGES = [p for p in PAGES if "#" in p[1] or os.path.exists(os.path.join(ROOT, p[1], "index.html") if not p[1].endswith(".html") else os.path.join(ROOT, p[1]))]
NET = {"واي فاي سريع": None, "4G متوسط (9Mbps)": (9e6, 60), "شبكة ضعيفة (1.6Mbps)": (1.6e6, 150)}
SIZES = {"جوال رأسي": (390, 844), "جوال أفقي": (844, 390), "آيباد رأسي": (820, 1180), "آيباد أفقي": (1180, 820), "كمبيوتر أفقي": (1366, 768), "كمبيوتر رأسي": (1080, 1920)}
INIT = """window.__lcp=0; try{new PerformanceObserver(l=>{for(const e of l.getEntries()) window.__lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})}catch(e){}"""
KIND = {"Image": "صور", "Font": "خطوط", "Script": "JavaScript", "Stylesheet": "تنسيق", "Document": "HTML"}

def measure(b, path, size, net, shot=None, warm=False):
    cx = b.new_context(viewport={"width": size[0], "height": size[1]}, locale="ar")
    cx.add_init_script(INIT)
    if "games/" in path: cx.add_init_script(KID)
    pg = cx.new_page(); cdp = cx.new_cdp_session(pg); cdp.send("Network.enable")
    if net: cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": net[1], "downloadThroughput": net[0] / 8, "uploadThroughput": net[0] / 32})
    else: pg.route("**/*", guard)
    req = {}; done = []; errs = []
    cdp.on("Network.responseReceived", lambda e: req.__setitem__(e["requestId"], (e["type"], e["response"]["url"], e["response"]["status"], e["timestamp"])))
    cdp.on("Network.loadingFinished", lambda e: done.append((e["requestId"], e["encodedDataLength"], e["timestamp"])))
    pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
    def go():
        t = time.time(); pg.goto(SITE + path, wait_until="load", timeout=90000); load = time.time() - t
        try: pg.wait_for_load_state("networkidle", timeout=45000)
        except Exception: pass
        idle = time.time() - t - 0.5
        pg.wait_for_timeout(500)
        v = pg.evaluate("()=>({fcp:(performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||0,lcp:window.__lcp,hs:document.documentElement.scrollWidth-document.documentElement.clientWidth,text:document.body.innerText.trim().length})")
        return load, idle, v
    load, idle, v = go()
    if warm:
        req.clear(); done.clear(); pg.goto("about:blank"); load, idle, v = go()
    kinds = {}; files = []
    for i, n, ts in done:
        if i not in req: continue
        ty, url, st, t0 = req[i]; k = KIND.get(ty, "أخرى"); c = kinds.setdefault(k, [0, 0]); c[0] += 1; c[1] += n
        files.append((round(n / 1024), round((ts - t0) * 1000), url.split("?")[0].replace(SITE, "")[:80]))
    bad = [f"{s} {u[:100]}" for _, u, s, _ in req.values() if s >= 400]
    import collections
    src = collections.Counter(f"{ty} {st} " + ("supabase/" + "/".join(u.split("?")[0].split("/")[3:7]) if "supabase" in u else re.sub(r"[^/]+$", "*", u.split("?")[0].replace(SITE, ""))[:60]) for ty, u, st, _ in req.values())
    if shot: pg.screenshot(path=f"{OUT}/{shot}.jpg", type="jpeg", quality=60)
    cx.close()
    return {"FCP": round(v["fcp"]), "LCP": round(v["lcp"]), "load": round(load * 1000), "idle": round(idle * 1000), "KB": round(sum(c[1] for c in kinds.values()) / 1024),
            "طلبات": sum(c[0] for c in kinds.values()), "أنواع": {k: [c[0], round(c[1] / 1024)] for k, c in kinds.items()}, "أكبر": sorted(files, reverse=True)[:5],
            "أبطأ": sorted(files, key=lambda f: -f[1])[:3], "تمرير أفقي": v["hs"] > 1, "نص": v["text"], "أخطاء": errs[:3], "404": bad[:5], "مصادر": src.most_common(8)}

R = {"صفحات": []}
def save(): json.dump(R, open(f"{OUT}/web.json", "w"), ensure_ascii=False, indent=1)
ALL = dict(PAGES)
todo = [("واي فاي سريع", n) for n in ("الألعاب", "لعبة: المزرعة", "تحدي زاد: دخول", "تحدي زاد: مضيف", "حروفي", "الإنجازات", "عن زاد")] + \
       [("4G متوسط (9Mbps)", n) for n in ("الرئيسية", "الألعاب", "لعبة: المحقق", "تحدي زاد: دخول", "استكشف")] + \
       [("شبكة ضعيفة (1.6Mbps)", n) for n in ("الرئيسية", "الألعاب", "لعبة: المحقق", "تحدي زاد: دخول")]
with sync_playwright() as p:
    b = p.chromium.launch()
    for net_name, name in todo:
        time.sleep(40)
        try: m = measure(b, ALL[name], (390, 844), NET[net_name])
        except Exception as e: m = {"فشل": str(e).split("\n")[0][:200]}
        R["صفحات"].append({"صفحة": name, "شبكة": net_name, **m}); print(net_name, name, json.dumps({k: m.get(k) for k in ("FCP", "LCP", "load", "idle", "KB", "طلبات", "404", "مصادر", "فشل")}, ensure_ascii=False), flush=True); save()
    b.close()
