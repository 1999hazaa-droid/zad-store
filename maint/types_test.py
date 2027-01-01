#!/usr/bin/env python3
"""المرحلة ٤: «رتّب» و«وصّل» (معاينة ?t4=1). خادم وهمي مشترك بين المضيف والطلاب (يحاكي الخلط والتصحيح)،
   على ٨ مقاسات، ثم مضيف وطالبان معاً. منطق القاعدة نفسه يختبره maint/tests/zc_types_test.sql.
   python3 maint/types_test.py --out types-shots"""
import argparse, json, os, random, sys
from playwright.sync_api import sync_playwright
from layout_test import SIZES, serve, route, switch_off
from live_test import CHECK

SB = """(()=>{
const res=d=>Promise.resolve({data:d,error:null});
const sb={storage:{from:()=>({upload:()=>res({})})},auth:{getUser:()=>res({user:null})},
 rpc:(n,a)=>window.zc(n,a||{}).then(d=>({data:d,error:null})),
 from:()=>({select:()=>({eq:()=>res([])})}),channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}};
window.athrLoadSupabase=()=>Promise.resolve(sb);window.supabase={createClient:()=>sb};
})();
"""


def code(a):
    return sum(v * 4 ** k for k, v in enumerate(a))


class Server:
    def __init__(self, types=True):
        self.types, self.qs, self.players, self.status, self.cur, self.sets, self.sent = types, [], {}, "lobby", -1, {}, None

    def typed(self, q):
        n = len(q["choices"]); src = q["choices"] if q["kind"] == "order" else q["targets"]
        perm = list(range(n))
        while perm == list(range(n)):
            random.shuffle(perm)
        shown = [src[k] for k in perm]
        body = {"t": q["kind"], "q": q["q"], "choices": shown if q["kind"] == "order" else q["choices"]}
        if q["kind"] == "match":
            body["targets"] = shown
        if q.get("img"):
            body["img"] = q["img"]
        return body, code([perm.index(p) for p in range(n)])

    def call(self, n, a):
        if n == "zc_h":
            n, a = a["p_op"], a.get("p_args") or {}
        if n == "zc_features":
            return {"x2": True, "bank": True, "types": self.types}
        if n == "zc_bank":
            return []
        if n == "zc_open_create":
            self.sent, self.qs, self.players, self.status, self.cur = a, [], {}, "lobby", -1
            for q in a["p_questions"]:
                b, ans = self.typed(q) if q.get("kind") else ({"t": "mc", "q": q["q"], "choices": q["choices"]}, q["answer"])
                self.qs.append((b, ans))
            return {"room": "r", "code": "482915", "token": "h", "total": len(self.qs)}
        if n == "zc_check":
            return {"ok": True, "title": "تجربة"}
        if n == "zc_join_named":
            t = "p%d" % len(self.players)
            self.players[t] = {"nick": a["p_name"], "score": 0, "num": len(self.players) + 1, "ans": {}}
            return {"token": t, "topic": "x", "num": len(self.players), "nick": a["p_name"]}
        if n == "zc_answer":
            p, b = self.players[a["p_token"]], self.qs[a["p_idx"]]
            if a["p_idx"] in p["ans"]:
                return {"error": "already"}
            ok = a["p_choice"] == b[1]
            p["ans"][a["p_idx"]] = (a["p_choice"], ok, 500 if ok else 0)
            return {"ok": True}
        if n in ("zc_state2", "zc_state"):
            p = self.players[a["p_token"]]
            o = {"status": self.status, "approved": True, "cur": self.cur, "total": len(self.qs), "me": {"num": p["num"], "score": p["score"], "nick": p["nick"], "w1": 0, "w2": 0, "avatar": 0}}
            if self.status in ("question", "reveal"):
                b, ans = self.qs[self.cur]; mine = p["ans"].get(self.cur)
                o.update(question=b, my_choice=mine[0] if mine else None, seconds=0, left_ms=None)
                if self.status == "reveal":
                    o.update(answer=ans, why="", points=mine[2] if mine else 0)
            if self.status == "ended":
                top = sorted(self.players.values(), key=lambda x: -x["score"])
                o.update(rank=1 + sum(x["score"] > p["score"] for x in top), top=[{"nick": x["nick"], "score": x["score"], "num": x["num"]} for x in top])
            return o
        if n in ("zc_host", "zc_host_state"):
            act = a.get("p_action")
            if act == "start":
                self.status, self.cur = "question", 0
            elif act == "reveal" and self.status == "question":
                self.status = "reveal"
                for p in self.players.values():
                    p["score"] += p["ans"].get(self.cur, (0, 0, 0))[2]
            elif act == "next":
                self.status, self.cur = ("ended", self.cur) if self.cur + 1 >= len(self.qs) else ("question", self.cur + 1)
            shown = self.status in ("reveal", "ended")
            pl = []
            for t, p in self.players.items():
                x = p["ans"].get(self.cur)
                pl.append({"id": t, "nick": p["nick"], "num": p["num"], "score": p["score"], "approved": True, "w1": 0, "w2": 0, "avatar": 0,
                           "choice": x[0] if x and shown else None, "correct": x[1] if x and shown else None, "points": x[2] if x and shown else 0})
            o = {"room": "r", "code": "482915", "status": self.status, "locked": False, "cur": self.cur, "total": len(self.qs), "seconds": 0,
                 "players": sorted(pl, key=lambda x: -x["score"]), "answered": sum(self.cur in p["ans"] for p in self.players.values())}
            if self.cur >= 0:
                o["question"] = self.qs[self.cur][0]
                if shown:
                    o["answer"] = self.qs[self.cur][1]
            return o
        if n == "zc_set_list":
            return [dict(s, id=i, count=len(s["questions"]), ready=True, rounds=0, created_at=s["updated_at"]) for i, s in self.sets.items()]
        if n == "zc_set_save":
            self.sets[a["p_id"]] = {"title": a["p_title"], "cover": "", "level": a["p_level"], "ready": True, "updated_at": "2027-01-01T08:00:00Z",
                                    "questions": [dict(q, sec=q.get("sec", "")) for q in a["p_questions"]]}
            return {"id": a["p_id"], "updated_at": "2027-01-01T08:00:00Z", "ready": True}
        if n == "zc_set_get":
            return self.sets[a["p_id"]]
        return None


def page(b, w, h, srv, errs):
    cx = b.new_context(viewport={"width": w, "height": h}, locale="ar")
    cx.expose_function("zc", srv.call)
    pg = cx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); pg.route("**/*", route)
    for f in ("**/js/supabase-config.js", "**/js/vendor/supabase.js"):
        pg.route(f, lambda r: r.fulfill(content_type="application/javascript", body=SB))
    return pg


def order_tap(k, q_correct):
    for t in q_correct:
        k.locator(".zt-grid .zt-i", has_text=t).click()


def match_tap(k, pairs):
    for a, b in pairs:
        k.locator("[data-l]", has_text=a).click(); k.locator("[data-r]", has_text=b).click()


NUMS, PAIRS = ["واحد", "اثنان", "ثلاثة"], [("قطة", "مواء"), ("كلب", "نباح"), ("بقرة", "خوار")]


def run(b, url, out, bad, w, h):
    errs, srv = [], Server()

    def shot(pg, n, full=True):
        pg.wait_for_timeout(350); errs.extend(f"{n}: {p}" for p in pg.evaluate(CHECK)); pg.screenshot(path=f"{out}/{n}-{w}x{h}.png", full_page=full)

    # قبل: بلا ?t4=1 لا يظهر شيء جديد
    host = page(b, w, h, srv, errs)
    switch_off(host, "common.js", "T4")
    host.goto(url + "live/host.html"); host.wait_for_selector("#qq")
    if host.locator("[data-kind]").count(): errs.append("ظهر النوعان والمفتاح مطفأ")
    shot(host, "before-create")
    host.context.close()
    host = page(b, w, h, srv, errs)
    # وبقاعدة لا تدعمهما لا يظهر الزر
    old = page(b, w, h, Server(types=False), errs)
    old.goto(url + "live/host.html?t4=1"); old.wait_for_selector("#qq"); old.wait_for_timeout(500)
    if old.locator("[data-kind]").count(): errs.append("ظهر النوعان قبل دعم القاعدة")
    old.context.close()

    host.goto(url + "live/host.html"); host.wait_for_selector("[data-kind=order]")
    host.fill("#ti", "تجربة"); host.click("[data-kind=order]"); host.fill("#qq", "رتّب الأعداد من الأصغر")
    for i, t in enumerate(NUMS):
        host.fill(f"[data-c='{i}']", t)
    shot(host, "1-create-order")
    host.click("#try"); host.wait_for_selector(".zt-over .zt-grid"); shot(host, "2-try-order", False)
    for t in NUMS:
        host.locator(".zt-over .zt-grid .zt-i", has_text=t).click()
    host.click(".zt-over .zt-send"); host.wait_for_selector(".zt-over .zt-v")
    if "✅" not in host.inner_text(".zt-over .zt-v"): errs.append("«جرّب»: الترتيب الصحيح لم يُقبل")
    host.click(".zt-over .zt-x"); host.click("#add"); host.wait_for_selector("[data-ed]")
    host.click("[data-kind=match]"); host.fill("#qq", "وصّل الحيوان بصوته")
    for i, (a, z) in enumerate(PAIRS):
        host.fill(f"input[data-c='{i}']", a); host.fill(f"input[data-r='{i}']", z)
    host.click("[data-pic='0']"); host.click("[data-code='1f431']"); host.wait_for_selector("input[data-r='0']")
    if host.input_value("input[data-r='0']") != "مواء": errs.append("ضاع النص بعد اختيار الصورة")
    shot(host, "3-create-match")
    host.click("#add"); host.wait_for_selector("[data-ed='1']")
    host.click("[data-ed='1']")
    if host.input_value("input[data-r='2']") != "خوار": errs.append("التعديل لا يعيد الأزواج")
    host.click("#add")

    host.click("#go"); host.click("#pgo"); host.wait_for_selector(".bigcode")
    sent = srv.sent["p_questions"]
    if [q.get("kind") for q in sent] != ["order", "match"]: errs.append("المُرسل: " + json.dumps(sent, ensure_ascii=False))
    k1, k2 = page(b, w, h, srv, errs), page(b, w, h, srv, errs)
    for k, name in ((k1, "تجربة 1"), (k2, "تجربة 2")):
        k.goto(url + "live/?code=482915"); k.click("#go"); k.fill("#nm", name); k.click("#go"); k.wait_for_selector("text=أنت في الغرفة")
    host.wait_for_selector("text=تجربة 2")
    host.click("[data-a=start]")
    # رتّب: الأول صحيح، الثاني معكوس
    for k in (k1, k2):
        k.wait_for_selector(".zt-grid .zt-i:not([disabled])")
    shot(k1, "4-student-order")
    if not k1.locator(".zt-send").is_disabled(): errs.append("«أرسل» يعمل قبل اكتمال الترتيب")
    order_tap(k1, NUMS[:2]); k1.locator(".zt-grid .zt-i", has_text=NUMS[1]).click(); order_tap(k1, NUMS[1:]); shot(k1, "5-student-order-picked")
    shot(host, "6-host-order")
    k1.click(".zt-send"); k1.wait_for_selector("text=وصلت إجابتك")
    order_tap(k2, NUMS[::-1]); k2.click(".zt-send")
    host.wait_for_selector("[data-a=next]"); k1.wait_for_selector(".zt-key"); k2.wait_for_selector(".zt-key")
    shot(k1, "7-reveal-order-right"); shot(k2, "8-reveal-order-wrong"); shot(host, "9-host-order-reveal")
    if "مجموع نقاطك ⭐ 500" not in k1.inner_text("#app") or "مجموع نقاطك ⭐ 0" not in k2.inner_text("#app"): errs.append("نقاط الترتيب")
    if "تجربة 2" in k1.inner_text("#app"): errs.append("الطالب يرى غيره أثناء المنافسة")
    if "تجربة 1" not in host.inner_text("#app") or "تجربة 2" not in host.inner_text("#app"): errs.append("المضيف لا يرى الجميع")
    host.click("[data-a=next]")
    for k in (k1, k2):
        k.wait_for_selector(".zt-cols [data-l]:not([disabled])")
    shot(k1, "10-student-match")
    match_tap(k1, PAIRS); shot(k1, "11-student-match-picked")
    # تحديث الصفحة في منتصف السؤال ثم المتابعة
    k2.reload(); k2.wait_for_selector(".zt-cols [data-l]:not([disabled])")
    match_tap(k2, [(PAIRS[0][0], PAIRS[1][1]), (PAIRS[1][0], PAIRS[0][1]), PAIRS[2]])
    k1.click(".zt-send"); k2.click(".zt-send")
    host.wait_for_selector("[data-a=next]"); k1.wait_for_selector(".zt-pairs"); k2.wait_for_selector(".zt-pairs")
    shot(k1, "12-reveal-match-right"); shot(k2, "13-reveal-match-wrong"); shot(host, "14-host-match-reveal")
    sc = sorted(p["score"] for p in srv.players.values())
    if sc != [0, 1000]: errs.append("النقاط النهائية %s" % sc)
    # إعادة تحميل بعد الإجابة لا تكرر الاحتساب
    k1.reload(); k1.wait_for_selector(".zt-pairs")
    if sorted(p["score"] for p in srv.players.values()) != [0, 1000]: errs.append("تكرر الاحتساب")
    host.click("[data-a=next]"); host.wait_for_selector(".podium"); k1.wait_for_selector(".podium")
    for pg in (host, k1, k2):
        pg.context.close()

    # «مسابقاتي»: حفظ النوعين، ثم فتحهما من جديد، ثم المعاينة
    m = page(b, w, h, Server(), errs)
    m.goto(url + "live/host.html?zm=1&t4=1&b3=1"); m.click("#new"); m.wait_for_selector("[data-kind=match]")
    m.fill("#ti", "أنواع جديدة"); m.click("[data-kind=match]"); m.fill("#qq", "وصّل")
    for i, (a, z) in enumerate(PAIRS):
        m.fill(f"input[data-c='{i}']", a); m.fill(f"input[data-r='{i}']", z)
    m.click("#try"); m.wait_for_selector(".zt-over .zt-cols"); shot(m, "15-editor-try-match", False); m.click(".zt-over .zt-x")
    m.click("#add"); m.click("[data-kind=order]"); m.fill("#qq", "رتّب")
    for i, t in enumerate(NUMS):
        m.fill(f"[data-c='{i}']", t)
    shot(m, "16-editor-order")
    m.click("#save"); m.wait_for_selector("text=جاهزة للتشغيل"); m.click("#back"); m.click("[data-edit]"); m.wait_for_selector("input[data-r='0']")
    if m.input_value("input[data-r='0']") != "مواء": errs.append("الحفظ لا يعيد «وصّل»")
    m.click("#pvw"); m.wait_for_selector("#pgo"); shot(m, "17-preview")
    if m.locator(".pv .zt-pairs li").count() != 3 or m.locator(".pv .zt-seq li").count() != 3: errs.append("معاينة المسابقة")
    m.context.close()
    bad += [f"{w}x{h}: {e}" for e in errs]
    print(f"{w}x{h}: {'OK' if not errs else errs}", flush=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--out", default="types-shots")
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); url = serve(); bad = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in SIZES:
            try:
                run(b, url, a.out, bad, w, h)
            except Exception as e:
                bad.append(f"{w}x{h}: {e}"); print(bad[-1], flush=True)
        b.close()
    print("\n".join(bad) if bad else "كل الاختبارات ناجحة"); sys.exit(1 if bad else 0)
