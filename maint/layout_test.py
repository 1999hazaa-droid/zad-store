#!/usr/bin/env python3
"""اختبار المقاسات: يصوّر صفحات الألعاب الرئيسية واللعب على 8 مقاسات، ويفشل (رمز 1) عند:
تمرير أفقي، أو قص، أو زر مغطّى، أو فراغ غير متوازن، أو عدد أعمدة يخالف الفئة (انظر games/sizes.css).
لا يرسل شيئًا: كل طلب خارج الخادم المحلي محجوب ما عدا الخطوط.
  python3 maint/layout_test.py [--out layout-shots] [--base http://127.0.0.1:8790/]
"""
import argparse, functools, http.server, json, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZES = [(375, 667), (390, 844), (844, 390), (744, 1133), (820, 1180), (1180, 820), (1366, 768), (1920, 1080)]
KID = """(() => { if (localStorage.getItem('zlt')) return; localStorage.setItem('zlt','1');
  localStorage.setItem('hg_profiles', JSON.stringify(['سالم'])); localStorage.setItem('hg_cur','سالم');
  localStorage.setItem('hg_kid:سالم', JSON.stringify({ch:'boy', grade:2, age:7, name:'سالم', u:Date.now()}));
  localStorage.setItem('hg_mute','1'); localStorage.setItem('hg_vmute','1'); })()"""

# (الاسم، الرابط، هل هي شاشة لعب، خطوة اختيارية)
PAGES = [
    ("welcome", "games/", False, "nokid"),
    ("home", "games/", False, None),
    ("section", "games/", False, "section"),
    ("achievements", "games/#ach", False, None),
    ("profile", "games/#profile", False, None),
    ("play-1", "games/", True, "play0"),
    ("play-2", "games/", True, "play1"),
    ("play-3", "games/", True, "play2"),
    ("play-detective", "games/#g=k6_x_det", True, "open"),
]


def switch_off(pg, file, *names):
    """يقدّم ملف live/<file> بمفاتيح النشر مطفأة (طريقة التراجع)."""
    with open(os.path.join(ROOT, "live", file), encoding="utf-8") as fh:
        body = fh.read()
    for n in names:
        assert f"var {n} = true" in body, f"مفتاح {n} غير موجود في {file}"
        body = body.replace(f"var {n} = true", f"var {n} = false")
    pg.route(f"**/live/{file}*", lambda r: r.fulfill(content_type="application/javascript", body=body))


def expected_cols(w, h):
    if w < 600: return (2, 2)
    if w < 1200: return (4, 4) if w > h else (3, 3)
    return (5, 6)


CHECK = r"""([play, kind]) => {
  const vw = document.documentElement.clientWidth, vh = innerHeight, out = [], seen = new Set();
  const add = (kind, msg) => { const k = kind + msg; if (!seen.has(k) && seen.size < 40) { seen.add(k); out.push([kind, msg]); } };
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')
      + ((e.innerText || '').trim() ? ' «' + e.innerText.trim().replace(/\s+/g, ' ').slice(0, 24) + '»' : '');
  const shown = e => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
    for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; } return true; };
  const inScroller = e => { for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) if (/(auto|scroll)/.test(getComputedStyle(n).overflowX)) return true; return false; };
  const deco = e => e.closest('.sky,#confetti,#zsb,[aria-hidden="true"]');

  const over = document.documentElement.scrollWidth - vw;
  if (over > 1) add('hscroll', 'تمرير أفقي ' + over + 'px');

  const root = document.querySelector('#app') || document.body;
  for (const e of root.querySelectorAll('*')) {
    if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
    if (deco(e) || !shown(e)) continue;
    const r = e.getBoundingClientRect(), leaf = e.matches('button,a,img,input,select,svg') || [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (leaf && (r.right > vw + 1.5 || r.left < -1.5) && !inScroller(e)) add('clip', 'خارج الشاشة: ' + name(e));
    const s = getComputedStyle(e);
    if (leaf && !e.matches('img,svg,input,select') && (e.innerText || '').trim()) {
      const clamp = s.webkitLineClamp !== 'none' || s.textOverflow === 'ellipsis';
      if (!clamp && /(hidden|clip)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 2) add('clip', 'نص مقصوص عرضًا: ' + name(e));
      if (!clamp && /(hidden|clip)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 5) add('clip', 'نص مقصوص طولًا: ' + name(e));
    }
  }

  const y0 = scrollY;
  const btns = [...document.querySelectorAll('button,a[href],[role=button],select,input')].filter(e => shown(e) && !deco(e) && !e.disabled && getComputedStyle(e).pointerEvents !== 'none').slice(0, 90);
  for (const e of btns) {
    e.scrollIntoView({block: 'center', inline: 'center', behavior: 'instant'});
    const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x >= vw || y >= vh) continue;
    const t = document.elementFromPoint(x, y);
    if (t && t !== e && !e.contains(t) && !t.contains(e) && !(t.closest('label') && t.closest('label').contains(e))) add('covered', 'زر مغطّى: ' + name(e) + ' بـ ' + name(t));
  }
  document.querySelectorAll('*').forEach(n => { if (n.scrollLeft && n !== document.body) n.scrollLeft = 0; });
  scrollTo(0, y0);

  // التوازن: هامش المحتوى يمينًا ويسارًا، وعرض العمود على الشاشات الكبيرة
  const items = play ? [...document.querySelectorAll('#stage')]
    : [...document.querySelectorAll('#app button, #app img, #app input, #app h1, #app h2, #app b, #app p, #app summary')].filter(e => !inScroller(e) && !deco(e) && !e.closest('.zhd,.h3nav,.h3sheet,.top,.bar,#zas-btn'));
  const boxes = items.filter(shown).map(e => e.getBoundingClientRect()).filter(r => r.right <= vw + 1 && r.left >= -1);
  if (boxes.length) {
    const L = Math.min(...boxes.map(r => r.left)), R = Math.max(...boxes.map(r => r.right)), gl = Math.round(L), gr = Math.round(vw - R);
    if (Math.abs(gl - gr) > Math.max(32, vw * .06)) add('balance', `هامشان غير متساويين: يسار ${gl} يمين ${gr}`);
    // صفحات البطاقات تملأ العرض؛ شاشات اللعب لها حد أدنى أقل؛ النماذج (الترحيب والملف) عمود واحد متوسط
    const need = play ? .55 : kind === 'cards' ? .72 : 0;
    if (vw >= 600 && (R - L) < Math.min(vw, 1280) * need) add('balance', `عمود ضيق: المحتوى ${Math.round(R - L)} من ${vw}`);
  } else add('balance', 'لم يظهر محتوى متوقع');
  if (play && innerHeight <= 500) {
    scrollTo(0, 0);
    const c = [...document.querySelectorAll('#stage button')].filter(shown);
    if (c.length && !c.some(b => b.getBoundingClientRect().bottom <= vh + 1)) add('clip', 'لا يظهر أي زر من اللعبة دون تمرير');
  }
  if (play) {
    const small = [...document.querySelectorAll('#stage button')].filter(shown).map(b => b.getBoundingClientRect().height).filter(h => h < 30);
    if (small.length) add('small', `أزرار صغيرة جدًا للطفل: أصغرها ${Math.round(Math.min(...small))}px`);
  }
  const cols = [...document.querySelectorAll('.zcats, .grid.zkg')].filter(g => shown(g) && !g.closest('.zfavg') && !g.matches('.zfavg,.zsugg')).map(g => {
    const kids = [...g.children].filter(shown); if (!kids.length) return null;
    const top = kids[0].getBoundingClientRect().top;
    return {n: kids.filter(k => Math.abs(k.getBoundingClientRect().top - top) < 4).length, total: kids.length, tracks: getComputedStyle(g).gridTemplateColumns.split(' ').length};
  }).filter(Boolean);
  return {issues: out, cols, scroll: document.documentElement.scrollHeight - vh};
}"""


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    # الموقع يستعمل روابط /zad-store/ فنخدمه تحت المسار نفسه، وإلا لا تُحمَّل ملفات الهوية أثناء الاختبار
    top = tempfile.mkdtemp(); os.symlink(ROOT, os.path.join(top, "zad-store"))
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 8790), functools.partial(Q, directory=top))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:8790/zad-store/"


def route(r):
    u = r.request.url
    if u.startswith("http://127.0.0.1") or "fonts.googleapis.com" in u or "fonts.gstatic.com" in u or u.startswith("data:"):
        r.continue_()
    else:
        r.abort()


def step_to(pg, step):
    if step in (None, "nokid"): return
    if step != "open":
        cat = pg.locator(".zcat").first
        cat.wait_for(timeout=10000)
        if step == "section":
            cat.click(); return
        pg.locator(".zcat").nth(int(step[4:])).click()
        pg.wait_for_timeout(500)
        pg.locator(".grid.zkg .gcard:not([data-g=huroofi])").first.click()
    pg.wait_for_timeout(900)
    lv = pg.locator(".lvpick button:visible")
    if lv.count(): lv.first.click()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="layout-shots"); ap.add_argument("--base")
    ap.add_argument("--zlk", action="store_true", help="يشغّل معاينة الشكل الجديد")
    a = ap.parse_args()
    base = a.base or serve()
    os.makedirs(a.out, exist_ok=True)
    report = []
    with sync_playwright() as p:
        br = p.chromium.launch()
        for w, h in SIZES:
            touch = w < 1200
            for pname, url, play, step in PAGES:
                ctx = br.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch,
                                     service_workers="block", reduced_motion="reduce", locale="ar-OM")
                ctx.route("**/*", route)
                if step != "nokid": ctx.add_init_script(KID)
                if a.zlk: ctx.add_init_script("sessionStorage.setItem('zlk','1')")
                pg = ctx.new_page(); errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
                row = {"page": pname, "size": f"{w}x{h}", "issues": [], "cols": [], "errors": errs}
                try:
                    pg.goto(base + url, wait_until="load", timeout=30000)
                    pg.wait_for_timeout(900)
                    step_to(pg, step)
                    pg.wait_for_timeout(1400)
                    if play and not pg.locator("#stage").count(): row["issues"].append(["step", "لم تفتح شاشة اللعب"])
                    pg.evaluate("() => scrollTo(0,0)")
                    pg.screenshot(path=f"{a.out}/{pname}_{w}x{h}.jpg", type="jpeg", quality=68)
                    res = pg.evaluate(CHECK, [play, "cards" if pname in ("home", "section", "achievements") else "form"])
                    row["issues"] += res["issues"]; row["cols"] = res["cols"]; row["scroll"] = res["scroll"]
                    lo, hi = expected_cols(w, h)
                    for g in res["cols"]:
                        if not (lo <= g["tracks"] <= hi):
                            row["issues"].append(["cols", f"أعمدة {g['tracks']} والمطلوب {lo}" + (f"–{hi}" if hi != lo else "")])
                except Exception as e:
                    row["issues"].append(["step", str(e).split("\n")[0][:200]])
                    pg.screenshot(path=f"{a.out}/{pname}_{w}x{h}.jpg", type="jpeg", quality=68)
                report.append(row)
                ctx.close()
        br.close()
    json.dump(report, open(f"{a.out}/report.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    bad = [r for r in report if r["issues"] or r["errors"]]
    lines = [f"# اختبار المقاسات: {'فشل' if bad else 'نجح'} ({len(report) - len(bad)}/{len(report)} ناجحة)", ""]
    for r in bad:
        lines.append(f"- **{r['page']} {r['size']}**: " + " | ".join(m for _, m in r["issues"][:6]) + (" | JS: " + r["errors"][0] if r["errors"] else ""))
    open(f"{a.out}/report.md", "w", encoding="utf-8").write("\n".join(lines) + "\n")
    print("\n".join(lines))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
