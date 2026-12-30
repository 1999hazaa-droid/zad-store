"""يفتح كل لعبة ويلعبها بلمس وسحب عشوائيين حتى تُحفظ نتيجة أو تنتهي المحاولات، ثم يعيد التحميل ويتأكد من بقاء التقدم."""
import json, os, random, sys
from common import *
from playwright.sync_api import sync_playwright
shard, total = int(sys.argv[1]), int(sys.argv[2]); OUT = sys.argv[3]; os.makedirs(OUT + "/shots", exist_ok=True)
random.seed(7)
PROG = "()=>JSON.stringify(Object.keys(localStorage).filter(k=>/^hg_(prog|lv|log|qz|daily)/.test(k)).sort().map(k=>[k,localStorage[k]]))"
ACT = r"""(tried)=>{const s=document.querySelector('#stage')||document.querySelector('#app');if(!s)return null;
 const vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>14&&r.height>14&&c.visibility!=='hidden'&&c.pointerEvents!=='none'&&+c.opacity>0.1};
 const all=[...document.querySelectorAll('button,[role=button],[data-i],[data-k],[data-v],.card,.tile,.opt,[draggable=true]')].filter(e=>(s.contains(e)||e.closest('.modal,.ov,.pop,.end,.win,.lvpick'))&&vis(e)&&!e.disabled&&!e.closest('.top,.zhd,.ztab,.zdock'));
 const bad=/رجوع|خروج|الرئيسية|ألعاب أخرى|مشاركة|صوت|موسيقى|طباعة/;
 const next=/التالي|المستوى|متابعة|ابدأ|هيا|تحقق|تأكد|تم|إرسال/;
 const L=all.filter(e=>!bad.test((e.innerText||'')+(e.getAttribute('aria-label')||''))).map(e=>{const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,next:next.test(e.innerText||'')}});
 return L}"""
def main():
    base = serve(); res = []
    with sync_playwright() as p:
        br = p.chromium.launch()
        def ctx_():
            c = br.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, service_workers="block", locale="ar-OM", reduced_motion="reduce")
            c.route("**/*", guard); c.add_init_script(KID); c.add_init_script(SPY); c.add_init_script("window.ZEXT=[function(A){window.__A=A}]")
            return c
        c = ctx_(); pg = c.new_page(); pg.goto(base + "games/"); pg.wait_for_function("window.__A&&window.__A.K.length", timeout=30000); pg.wait_for_timeout(2500)
        games = pg.evaluate("window.__A.K.map(g=>({id:g.id,t:g.t}))"); c.close()
        seen = {}; uniq = [g for g in games if not (g["id"] in seen or seen.update({g["id"]: 1}))]
        if shard == 0: json.dump(games, open(f"{OUT}/catalog.json", "w"), ensure_ascii=False)
        for g in uniq[shard::total]:
            gid = g["id"]; c = ctx_(); pg = c.new_page(); errs, miss = [], []
            pg.on("pageerror", lambda e: errs.append(str(e)[:160])); pg.on("dialog", lambda d: d.dismiss())
            pg.on("response", lambda r: miss.append(f"{r.status} {r.url[len(base):][:80]}") if r.url.startswith(base) and r.status >= 400 else None)
            row = {"id": gid, "t": g["t"], "errors": errs, "missing": miss, "opened": False, "responded": False, "saved": False, "kept": None, "drags": 0}
            n0 = len(BLOCKED)
            try:
                pg.goto(base + "games/#g=" + gid, wait_until="load", timeout=30000); pg.wait_for_timeout(700)
                lv = pg.locator(".lvpick button:visible")
                if lv.count(): row["levels"] = lv.count(); lv.first.click(); pg.wait_for_timeout(500)
                row["opened"] = pg.evaluate("()=>!!document.querySelector('#stage')")
                row["text"] = pg.evaluate("document.body.innerText.trim().slice(0,120)")
                first = pg.evaluate("()=>(document.querySelector('#stage')||document.body).innerHTML"); p0 = pg.evaluate(PROG)
                pg.screenshot(path=f"{OUT}/shots/{gid}.jpg", type="jpeg", quality=35)
                for step in range(140):
                    L = pg.evaluate(ACT, [])
                    if not L: pg.wait_for_timeout(400); L = pg.evaluate(ACT, []) or []
                    if L:
                        nx = [e for e in L if e["next"]]
                        a = random.choice(nx) if nx and random.random() < .5 else random.choice(L)
                        if len(L) > 1 and step % 5 == 4:
                            b = random.choice(L); pg.mouse.move(a["x"], a["y"]); pg.mouse.down(); pg.mouse.move(b["x"], b["y"], steps=6); pg.mouse.up(); row["drags"] += 1
                        else: pg.mouse.click(a["x"], a["y"])
                    pg.wait_for_timeout(90)
                    if step % 6 == 5 and pg.evaluate(PROG) != p0: row["saved"] = True; break
                row["responded"] = pg.evaluate("()=>(document.querySelector('#stage')||document.body).innerHTML") != first
                if pg.evaluate(PROG) != p0: row["saved"] = True
                if row["saved"]:
                    before = pg.evaluate(PROG); pg.reload(); pg.wait_for_timeout(800); row["kept"] = pg.evaluate(PROG) == before
                row["speak"] = pg.evaluate("window.__speak||0"); row["audio"] = pg.evaluate("(window.__audio||[]).length")
                row["tts"] = sum(1 for k, v in BLOCKED[n0:] if k == "fn" and v.startswith("wiam"))
                c2 = pg.evaluate(CHECK, [True, "form"]); row["issues"] = [m for k, m in c2["issues"] if k in ("hscroll", "clip", "covered")][:4]
            except Exception as e:
                errs.append("تعذّر: " + str(e).split("\n")[0][:160])
            res.append(row); c.close(); print(gid, row["opened"], row["saved"], len(errs), flush=True)
            if len(res) % 10 == 0: json.dump(res, open(f"{OUT}/games_{shard}.json", "w"), ensure_ascii=False)
        br.close()
    json.dump(res, open(f"{OUT}/games_{shard}.json", "w"), ensure_ascii=False)
main()
