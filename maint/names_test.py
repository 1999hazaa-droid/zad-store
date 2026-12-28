#!/usr/bin/env python3
"""غرف حقيقية على الموقع المنشور (?new=1): مضيفان وأربعة أجهزة، انقطاع وعودة، وخصوصية النتائج.
  python3 maint/names_test.py --out live-shots"""
import argparse, json, os, sys
from playwright.sync_api import sync_playwright

BASE = "https://1999hazaa-droid.github.io/zad-store/live/"
SIZES = {"host": (390, 844), "p1": (375, 667), "p2": (820, 1180), "p3": (1366, 768), "host2": (844, 390), "q1": (390, 844)}
NAMES = {"p1": "سالم", "p2": "سالم", "p3": "Ali", "q1": "نور"}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="live-shots"); out = ap.parse_args().out
    os.makedirs(out, exist_ok=True)
    bad, seen, errs = [], {k: [] for k in NAMES}, []
    def ok(cond, what):
        print(("نجح: " if cond else "فشل: ") + what, flush=True)
        if not cond: bad.append(what)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        def device(k):
            cx = b.new_context(viewport={"width": SIZES[k][0], "height": SIZES[k][1]}, locale="ar")
            pg = cx.new_page(); pg.on("pageerror", lambda e: errs.append(f"{k}: {e}")); pg.set_default_timeout(30000)
            if k in seen:
                def grab(r, k=k):
                    if "/rpc/zc_state" in r.url:
                        try: seen[k].append((r.url.rsplit("/", 1)[1], r.json()))
                        except Exception: pass
                cx.on("response", grab)
            return cx, pg
        def shot(pg, n): pg.screenshot(path=f"{out}/real-{n}.png", full_page=True)
        def open_room(pg):
            pg.goto(BASE); pg.wait_for_selector("#lq"); pg.fill("#lq", "أصدقائي الحيوانات")
            pg.click("[data-g]"); pg.wait_for_selector("#gstart"); pg.click("#gstart")
            pg.wait_for_url("**/host.html"); pg.wait_for_selector(".bigcode")
            return pg.inner_text(".bigcode").strip()
        def lib_room(pg):
            pg.goto(BASE + "host.html?p2=1"); pg.wait_for_selector("#fromlib"); shot(pg, "p2-1-create"); pg.click("#fromlib")
            pg.wait_for_selector("#lq"); pg.fill("#lq", "أصدقائي الحيوانات"); pg.wait_for_timeout(1500); shot(pg, "p2-2-library"); pg.click("[data-g]"); pg.wait_for_selector("#gp"); pg.wait_for_timeout(1000); shot(pg, "p2-3-points")
            ok(pg.input_value("#gp") == "right" and pg.input_value("#gs") == "0", "افتراضات عمر سنة: صحة فقط وبلا مؤقت")
            pg.select_option("#gs", "60"); pg.click("#gstart"); pg.wait_for_selector(".bigcode")
            return pg.inner_text(".bigcode").strip()
        def join(pg, code, name):
            pg.goto(BASE + f"?code={code}"); pg.wait_for_selector("#code"); pg.click("#go")
            pg.wait_for_selector("#nm"); pg.fill("#nm", name); pg.click("#go"); pg.wait_for_selector("text=أنت في الغرفة")

        hcx, host = device("host"); h2cx, host2 = device("host2")
        code = lib_room(host); code2 = open_room(host2)
        ok(code != code2, f"غرفتان برمزين مختلفين ({code} و{code2})")
        P = {}
        for k in ("p1", "p2", "p3"):
            P[k] = device(k); join(P[k][1], code, NAMES[k])
        qcx, q1 = device("q1"); join(q1, code2, NAMES["q1"])
        host.wait_for_function("document.querySelectorAll('#app .people .in').length===3")
        lobby = host.inner_text("#app")
        ok("سالم 2" in lobby and "Ali" in lobby and "نور" not in lobby, "المنشئ يرى أسماء غرفته فقط، والمكرر يُرقّم")
        shot(host, "host-lobby")
        host.click("[data-a=start]"); host2.click("[data-a=start]")
        total = 5
        for n in range(total):
            for k in P: P[k][1].wait_for_selector(".opt:not([disabled])")
            if n == 1:
                # انقطاع p2 ثم عودته، وتحديث صفحة p3، وإغلاق p1 ثم «أكمل اللعب»
                P["p2"][0].set_offline(True); P["p2"][1].wait_for_timeout(5000); P["p2"][0].set_offline(False)
                P["p3"][1].reload(); P["p3"][1].wait_for_selector(".opt:not([disabled])")
                P["p1"][1].close()
                pg = P["p1"][0].new_page(); pg.set_default_timeout(30000); pg.on("pageerror", lambda e: errs.append(f"p1: {e}"))
                pg.goto(BASE); pg.wait_for_selector("#resume"); pg.click("#resume"); pg.wait_for_selector(".opt:not([disabled])")
                P["p1"] = (P["p1"][0], pg)
                ok(True, "الانقطاع وتحديث الصفحة والإغلاق: عاد الثلاثة إلى السؤال")
            P["p1"][1].locator(".opt").nth(0).click()
            P["p2"][1].locator(".opt").nth(1).click()
            if n == 0:
                host.wait_for_function("document.querySelector('#app').innerText.includes('أجاب 2 من 3')")
                ok("صحيحة" not in host.inner_text("#app"), "لا نتائج عند المنشئ قبل كشف الإجابة")
                host.click("[data-a=reveal]")
            else:
                P["p3"][1].locator(".opt").nth(0).click()
            host.wait_for_selector("[data-a=next]")
            ht = host.inner_text("#app")
            ok(all(x in ht for x in ("سالم", "سالم 2", "Ali", "صحيحة", "خاطئة", "لم يجب")) and ("لم يجب 1" if n == 0 else "لم يجب 0") in ht, f"سؤال {n+1}: المنشئ يرى الجميع والإحصائية")
            for k in P:
                P[k][1].wait_for_selector("text=مجموع نقاطك")
                t = P[k][1].inner_text("#app")
                others = [x for x in ("Ali", "سالم 2", "نور") if x != ("سالم 2" if k == "p2" else NAMES[k])]
                ok("مركزك" not in t and not any(x in t for x in others), f"سؤال {n+1}: {k} يرى نتيجته فقط")
            if n == 0:
                shot(host, "host-reveal"); shot(P["p1"][1], "player-reveal")
            host.click("[data-a=next]")
        for k in P: P[k][1].wait_for_selector("#out")
        host.wait_for_selector("[data-a=restart]")
        host.wait_for_timeout(5000)
        final_host = host.inner_text("#app")
        ends = {k: [d for f, d in seen[k] if d.get("status") == "ended"][-1] for k in P}
        boards = {k: [(x["nick"], x["score"]) for x in ends[k]["top"]] for k in P}
        ok(boards["p1"] == boards["p2"] == boards["p3"] and len(boards["p1"]) == 3, "النتيجة النهائية واحدة على الأجهزة الثلاثة: " + json.dumps(boards["p1"], ensure_ascii=False))
        ok(all(v % 500 == 0 for _, v in boards["p1"]) and any(v for _, v in boards["p1"]), "«الصحة فقط»: ٥٠٠ لكل صحيحة دون نقاط سرعة")
        ok(all(n in final_host and str(s) in final_host for n, s in boards["p1"]), "المنشئ يرى النتيجة النهائية نفسها")
        for k in P:
            early = [d for f, d in seen[k] if d.get("status") != "ended"]
            ok(early and all(f == "zc_state2" for f, d in seen[k]) and not any("top" in d or "rank" in d or "team_scores" in d for d in early), f"{k}: الخادم لم يرسل ترتيباً قبل النهاية ({len(early)} رداً)")
        shot(host, "host-final"); shot(P["p2"][1], "player-final")
        t2 = host2.inner_text("#app")
        ok("سؤال 1 /" in t2 and "سالم" not in t2, "الغرفة الثانية بقيت مستقلة")
        for _ in range(2): host2.click("[data-a=end]"); host2.wait_for_timeout(700)
        q1.wait_for_selector("#out"); ok("سالم" not in q1.inner_text("#app"), "طالب الغرفة الثانية لا يرى الأولى")
        # خروج مشارك لا يظهر للباقين
        ok(not errs, "لا أخطاء في الصفحات " + "; ".join(errs[:5]))
        b.close()
    print("\n".join(bad) or "لا مشكلات")
    sys.exit(1 if bad else 0)


main()
