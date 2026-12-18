/* زاد التعليمية — الواجهة الترحيبية الموحّدة (مكوّن مشترك لكل الصفحات)
   ─────────────────────────────────────────────────────────────────
   المكوّن: window.zHero(d) يعيد HTML لواجهة ترحيبية قصيرة:
     d.title   العنوان (HTML مسموح)      d.desc   وصف سطر أو سطرين
     d.bc      مسار التنقل (HTML)         d.badges [نص...] شارات العمر/الصف عند الحاجة فقط
     d.owl     تعبير بومة زاد الرسمية: welcome|thinking|explaining|encouraging|success|learning|waiting|apology
     d.cta     {t:"نص الزر", href:"رابط"} أو {t:"…", go:"محدد عنصر في الصفحة"}  — زر رئيسي واحد (اختياري)
     d.tone    لون القسم: games|library|tests|subject|grade|files|home|help|account|default
   الترقية التلقائية: رؤوس الصفحات القديمة (.zph/.gh/.zgh، رأس الألعاب .zhd، رأس الاختبارات .qz-hero،
   رأس أقسام المكتبة #aview>.hero، رأس الرئيسية .zm-hero) تُحوَّل إلى هذا المكوّن في مكانها:
   تُنقل عناصرها الحقيقية (العنوان، الوصف، الأرقام، الروابط) ولا يُعاد إنشاؤها، فيبقى كل منطق الصفحة كما هو.
   بيانات كل صفحة (الزر، التعبير، اللون) في الجدول CFG أدناه. التوثيق: maint/DESIGN_SYSTEM.md. */
(function () {
  "use strict";
  var D = document, R = D.documentElement;
  if (window.zHero || !R.hasAttribute("data-zh")) return;
  var base = "/zad-store/";
  try { var cs = D.currentScript; if (cs && cs.src) base = new URL(cs.src).pathname.replace(/js\/zhero\.js$/, ""); } catch (e) { /* */ }
  var OWLS = { welcome: 1, thinking: 1, explaining: 1, encouraging: 1, success: 1, learning: 1, waiting: 1, apology: 1 };
  var owlSrc = function (x) { return base + "images/owl/sm/owl-" + (OWLS[x] ? x : "welcome") + ".webp"; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var owlImg = function (x) { return '<img class="zwh-owl" src="' + owlSrc(x) + '" alt="" width="160" height="160" decoding="async">'; };
  var ctaHtml = function (c) {
    if (!c || !c.t) return "";
    return '<a class="zwh-cta" href="' + esc(c.href || (/^#[\w-]+$/.test(c.go || "") ? c.go : "#")) + '"' + (c.go ? ' data-zh-go="' + esc(c.go) + '"' : "") + ">" + esc(c.t) + "</a>";
  };
  var badgesHtml = function (b) {
    b = (b || []).filter(Boolean);
    return b.length ? '<p class="zwh-bd">' + b.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</p>" : "";
  };

  /* المكوّن نفسه (للصفحات التي تبني رأسها بالبرمجة) */
  function zHero(d) {
    d = d || {};
    return '<section class="zwh" data-tone="' + esc(d.tone || tone()) + '"><div class="zw"><div class="zwh-card"><div class="zwh-tx">' +
      (d.bc ? '<div class="zbc zwh-bc">' + d.bc + "</div>" : "") + badgesHtml(d.badges) +
      '<h1 class="zwh-t">' + (d.title || "") + "</h1>" + (d.desc ? '<p class="zwh-d">' + d.desc + "</p>" : "") +
      ctaHtml(d.cta) + "</div>" + owlImg(d.owl) + "</div></div></section>";
  }

  /* ── بيانات الصفحات: الزر الرئيسي وتعبير البومة ولون القسم حسب المسار ── */
  var P = location.pathname.slice(base.length).replace(/index\.html$/, "").replace(/\/+$/, "");
  var SEG = P.split("/")[0] || "";
  var M = "main";
  var CFG = {
    "": { tone: "home", owl: "welcome", cta: { t: "اختر صف طفلك", go: "#grades" } },
    "404.html": { tone: "home", owl: "apology" },
    about: { tone: "home", owl: "welcome" },
    activities: { tone: "library", owl: "encouraging", cta: { t: "تصفّح الأنشطة", go: M } },
    adventures: { tone: "games", owl: "encouraging", cta: { t: "ابدأ مغامرة", go: "#list" } },
    arts: { tone: "library", owl: "encouraging" },
    cards: { tone: "library", owl: "learning", cta: { t: "افتح البطاقات", go: M } },
    daily: { tone: "library", owl: "explaining", cta: { t: "تصفّح المواقف", go: M } },
    eval: { tone: "account", owl: "thinking", cta: { t: "تصفّح المعايير", go: M } },
    experiments: { tone: "library", owl: "thinking", cta: { t: "تصفّح التجارب", go: M } },
    find: { tone: "default", owl: "thinking", cta: { t: "ابدأ البحث", go: M } },
    free: { tone: "games", owl: "welcome", cta: { t: "ابدأ اللعب", go: M } },
    gallery: { tone: "account", owl: "success", cta: { t: "افتح المعرض", go: M } },
    goals: { tone: "account", owl: "encouraging", cta: { t: "تصفّح الأهداف", go: M } },
    grade: { tone: "grade", owl: "welcome", cta: { t: "اختر الصف", go: M } },
    grades: { tone: "grade", owl: "welcome", cta: { t: "اختر العمر أو الصف", go: M } },
    guides: { tone: "help", owl: "explaining", cta: { t: "تصفّح الأدلة", go: M } },
    help: { tone: "help", owl: "explaining" },
    integrated: { tone: "library", owl: "encouraging", cta: { t: "تصفّح الأنشطة", go: M } },
    "learning-files": { tone: "files", owl: "learning", cta: { t: "تصفّح الملفات", go: M } },
    library: { tone: "library", owl: "learning", cta: { t: "اقرأ القصص", href: base + "stories/" } },
    map: { tone: "account", owl: "thinking", cta: { t: "افتح الخريطة", go: M } },
    media: { tone: "library", owl: "explaining", cta: { t: "تصفّح الوسائل", go: M } },
    my: { tone: "games", owl: "success", cta: { t: "العب الآن", go: M } },
    packs: { tone: "files", owl: "learning", cta: { t: "تصفّح الحزم", go: M } },
    paths: { tone: "library", owl: "thinking", cta: { t: "اختر مسارًا", go: M } },
    plans: { tone: "games", owl: "welcome", cta: { t: "ادخل إلى تعلّم والعب", href: base + "learn/" } },
    recent: { tone: "account", owl: "waiting", cta: { t: "تابع التعلّم", go: M } },
    recommend: { tone: "account", owl: "thinking", cta: { t: "اعرض المقترحات", go: M } },
    review: { tone: "tests", owl: "learning", cta: { t: "ابدأ المراجعة", go: M } },
    saved: { tone: "account", owl: "success", cta: { t: "افتح المحفوظ", go: M } },
    series: { tone: "library", owl: "learning", cta: { t: "تصفّح السلاسل", go: M } },
    skills: { tone: "library", owl: "thinking", cta: { t: "تصفّح المهارات", go: M } },
    skp: { tone: "account", owl: "success", cta: { t: "تصفّح المهارات", go: M } },
    stories: { tone: "library", owl: "learning", cta: { t: "اختر قصة", go: M } },
    subject: { tone: "subject", owl: "explaining", cta: { t: "اختر المادة", go: M } },
    summaries: { tone: "files", owl: "learning", cta: { t: "تصفّح الملخصات", go: M } },
    support: { tone: "help", owl: "encouraging", cta: { t: "تصفّح التدريبات", go: M } },
    tasks: { tone: "account", owl: "encouraging", cta: { t: "مهام اليوم", go: M } },
    updates: { tone: "help", owl: "success" },
    week: { tone: "account", owl: "encouraging", cta: { t: "مهام الأسبوع", go: M } },
    wiki: { tone: "library", owl: "explaining", cta: { t: "تصفّح الموسوعة", go: M } },
    /* أقسام تُبنى رؤوسها بالبرمجة داخل #aview */
    bank: { tone: "library", owl: "encouraging", cta: { t: "ابدأ نشاطًا", go: "@after" } },
    dict: { tone: "library", owl: "learning", cta: { t: "تصفّح الكلمات", go: "@after" } },
    life: { tone: "library", owl: "encouraging", cta: { t: "ابدأ نشاطًا", go: "@after" } },
    quizzes: { tone: "tests", owl: "thinking", cta: { t: "ابدأ اختبارًا", go: "@after" } },
    language: { tone: "library", owl: "learning", cta: { t: "تصفّح الكلمات", go: "@after" } },
    ready: { tone: "library", owl: "encouraging", cta: { t: "ابدأ الاستعداد", go: "@after" } },
    values: { tone: "library", owl: "encouraging", cta: { t: "ابدأ نشاطًا", go: "@after" } },
    explore: { tone: "library", owl: "explaining", cta: { t: "ابدأ الاستكشاف", go: "@after" } },
    digital: { tone: "library", owl: "explaining", cta: { t: "ابدأ التعلّم", go: "@after" } },
    songs: { tone: "library", owl: "success", cta: { t: "استمع الآن", go: "@after" } },
    videos: { tone: "library", owl: "explaining", cta: { t: "شاهد الدروس", go: "@after" } },
    projects: { tone: "library", owl: "thinking", cta: { t: "ابدأ مشروعًا", go: "@after" } },
    tests: { tone: "tests", owl: "thinking" },
    games: { tone: "games", owl: "welcome" }
  };
  var GN = { 1: "الصف الأول", 2: "الصف الثاني", 3: "الصف الثالث", 4: "الصف الرابع" };
  var SUBJ = { ar: "اللغة العربية", en: "اللغة الإنجليزية", math: "الرياضيات", sci: "العلوم", life: "المهارات الحياتية", art: "التربية الفنية" };
  function cfg() {
    var c = CFG[SEG] || { tone: "default", owl: "welcome" }, p2 = P.split("/")[1];
    if (SEG === "grade" && GN[p2]) c = { tone: "grade", owl: "welcome", cta: { t: "ألعاب " + GN[p2], go: "#games" } };
    if (SEG === "subject" && SUBJ[p2]) c = { tone: "subject", owl: "explaining", cta: { t: "تصفّح " + SUBJ[p2], go: M } };
    return c;
  }
  function tone() { return cfg().tone || "default"; }

  /* ── أدوات الترقية ── */
  var EMO = /^[\s\u2190-\u21FF\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D]*(?:[\uD83C-\uDBFF][\uDC00-\uDFFF][\uFE0F\u200D]*)*[\s\uFE0F]*/;
  function cleanTitle(h1) {
    /* إزالة الرموز التعبيرية والأيقونات من بداية العنوان فقط (النص كما هو) */
    var n = h1.firstChild;
    while (n && n.nodeType === 1 && n.tagName === "IMG") { n.classList.add("zwh-old"); n = n.nextSibling; }
    if (n && n.nodeType === 3) n.nodeValue = n.nodeValue.replace(EMO, "");
    var br = h1.querySelectorAll("br"); for (var i = 0; i < br.length; i++) br[i].replaceWith(" ");
    h1.classList.add("zwh-t");
  }
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function isText(p) { return p && p.tagName === "P" && !p.className && !p.querySelector("a,button,input,select"); }
  function hasOther() { var x = D.querySelectorAll(".zwh"); for (var i = 0; i < x.length; i++) if (x[i].isConnected) return true; return false; }

  /* يبني بطاقة المكوّن حول عناصر حقيقية موجودة */
  function build(host, tx, o) {
    tx.classList.add("zwh-tx");
    var h1 = tx.querySelector("h1"); if (h1) cleanTitle(h1);
    var bc = tx.querySelector(".zbc"); if (bc) { bc.classList.add("zwh-bc"); tx.insertBefore(bc, tx.firstChild); }
    if (o.badges && o.badges.length) { var b = el("p", "zwh-bd", badgesHtml(o.badges).replace(/^<p class="zwh-bd">|<\/p>$/g, "")); h1 ? tx.insertBefore(b, h1) : tx.appendChild(b); }
    /* الوصف: أول فقرة نصية بعد العنوان؛ الفقرات النصية الإضافية تُطوى (تبقى في الصفحة) */
    var ps = [].slice.call(tx.querySelectorAll(":scope > p, :scope > div > p")).filter(isText), first = null;
    if (o.desc) { first = el("p", "zwh-d"); first.textContent = o.desc; h1 && h1.nextSibling ? tx.insertBefore(first, h1.nextSibling) : tx.appendChild(first); ps.forEach(function (p) { p.classList.add("zwh-more"); }); }
    else ps.forEach(function (p, i) { if (i === 0) { p.classList.add("zwh-d"); first = p; } else p.classList.add("zwh-more"); });
    /* أرقام/شرائح موجودة في الرأس (عدد الملفات، أعمار، إحصاءات الصف) تبقى كشرائح صغيرة */
    [].forEach.call(tx.querySelectorAll(".zst,.gst,.ab-chips,.mt"), function (x) { x.classList.add("zwh-chips"); });
    /* زر رئيسي واحد: من بيانات الصفحة، أو أول رابط في فقرة الأزرار الموجودة؛ بقية الروابط تبقى روابط نصية صغيرة */
    var cps = [].slice.call(tx.querySelectorAll("p")).filter(function (p) { return p.querySelector("a") && !p.closest(".zbc,.zwh-chips") && !p.classList.contains("zwh-d"); });
    var cta = o.cta === false ? null : o.cta;
    if (!cta && cps.length) {
      var a0 = cps[0].querySelector("a");
      if (a0) { a0.className = "zwh-cta"; var im = a0.querySelectorAll("img"); for (var k = 0; k < im.length; k++) im[k].remove(); tx.appendChild(a0); }
    }
    cps.forEach(function (p) {
      if (o.dropLinks) { p.classList.add("zwh-old"); return; }
      if (p.querySelector("a")) { p.className = "zwh-links"; [].forEach.call(p.querySelectorAll("img"), function (i) { i.classList.add("zwh-old"); }); tx.appendChild(p); } else p.remove();
    });
    if (cta) tx.appendChild(el("span", null, ctaHtml(cta)).firstChild);
    var card = el("div", "zwh-card"); card.appendChild(tx); card.insertAdjacentHTML("beforeend", owlImg(o.owl));
    host.classList.add("zwh"); host.setAttribute("data-tone", o.tone || tone());
    return card;
  }

  /* 1) رؤوس صفحات zad-ui الثابتة والمبنية بالبرمجة: .zph / .gh / .zgh / .qz-hero */
  function upHead(s) {
    if (s.classList.contains("zwh") || !s.querySelector("h1") || hasOther()) return;
    var zw = s.querySelector(":scope > .zw") || s, tx = zw.querySelector(":scope > div:not(.qz-zz)");
    if (!tx) return;
    var c = cfg(), o = { tone: c.tone, owl: c.owl, cta: c.cta };
    if (SEG === "library") o.dropLinks = true; /* رابط الملفات موجود في البطاقة التي تحت الرأس مباشرة */
    var zz = s.querySelector(".qz-zz");
    if (zz) {
      var im = zz.querySelector("img"), m = im && /owl-(\w+)\.webp/.exec(im.getAttribute("src") || "");
      if (m) o.owl = m[1];
      zz.classList.add("zwh-old");
      var app = s.parentNode || D;
      o.cta = app.querySelector(".qz-lvs") ? { t: "ابدأ اختبارًا", go: ".qz-lvs" } : app.querySelector(".qz-gen,.qz-genbar") ? false : app.querySelector(".qz-list .qz-card,.qz-list button,.qz-list a") ? { t: "اختر اختبارًا", go: ".qz-list" } : false;
    }
    [].forEach.call(zw.querySelectorAll(":scope > img, :scope > div > img.lpose"), function (i) { i.classList.add("zwh-old"); });
    s.removeAttribute("style");
    zw.appendChild(build(s, tx, o));
    s.setAttribute("data-zh", "1");
  }

  /* 2) رأس أقسام المكتبة المبني داخل #aview: <div class="hero"><img><div><h1>…</h1><p>…</p></div></div> */
  function upHub(h) {
    if (h.classList.contains("zwh") || !h.querySelector("h1") || hasOther()) return;
    var tx = h.querySelector(":scope > div"); if (!tx) return;
    var c = cfg(), stg = h.nextElementSibling, hub = stg && stg.classList.contains("stg");
    var o = { tone: c.tone, owl: hub ? c.owl : "explaining", cta: hub ? c.cta : false, badges: [] };
    if (hub) { var on = stg.querySelector(".zpill.on"); if (on && !/^الكل$/.test(on.textContent.trim())) o.badges.push(on.textContent.trim()); }
    [].forEach.call(h.querySelectorAll(":scope > img"), function (i) { i.classList.add("zwh-old"); });
    if (o.cta && o.cta.go === "@after") o.cta = { t: o.cta.t, go: "@after" };
    h.style.removeProperty("--bg");
    var card = build(h, tx, o);
    h.appendChild(card);
    h.classList.add("zwh-inl");
    h.setAttribute("data-zh", "1");
  }

  /* 3) رأس تطبيق الألعاب: header.zhd > .top (أزرار) + section.zhero (مشهد القلعة/المدرسة) */
  function upGames(hd) {
    var zh = hd.querySelector(":scope > .zhero"); if (!zh || hd.getAttribute("data-zh")) return;
    var h = zh.querySelector(".zhh1"), tag = zh.querySelector(".zhpl span"), hub = hd.parentNode;
    var wl = hub && hub.querySelector(".zhwl"), qh = hub && hub.querySelector(".zqh");
    var desc = wl ? wl.textContent.trim() : qh && qh.querySelector("p") ? qh.querySelector("p").textContent.trim() : tag ? tag.textContent.trim() : "";
    if (wl) wl.classList.add("zwh-old");
    if (qh) qh.classList.add("zwh-old");
    var go = hub && hub.querySelector(".zcats,.zkg") ? ".zcats,.zkg" : "";
    var ht = h ? h.innerHTML.replace(/<br\s*\/?>/g, " ") : "ألعاب زاد التعليمية";
    var sec = D.createElement("div");
    sec.innerHTML = zHero({ title: ht, desc: esc(desc), owl: "welcome", tone: "games", cta: go ? { t: "ابدأ اللعب", go: go } : null });
    var nz = sec.firstChild; nz.classList.add("zwh-games"); nz.setAttribute("data-zh", "1");
    zh.replaceWith(nz);
    hd.removeAttribute("data-sc"); hd.setAttribute("data-zh", "1");
  }

  /* 4) رأس الصفحة الرئيسية .zm-hero */
  function upHome(s) {
    return; /* الرئيسية تعرض بطاقة الألعاب التعليمية المجانية بدل الواجهة الترحيبية (طلب المالك 2026-12-18) */
    if (s.classList.contains("zwh") || hasOther()) return;
    var tx = s.querySelector(".zm-ht"), wrap = s.querySelector(".zm-hg"); if (!tx || !wrap) return;
    var lead = tx.querySelector(".zm-lead"); if (lead) lead.classList.add("zwh-d");
    var k = tx.querySelector(".zm-kick"), c = cfg(), o = { tone: "home", owl: "welcome", cta: c.cta, badges: [] };
    if (k) { o.badges.push(k.textContent.trim()); k.classList.add("zwh-old"); }
    var v = s.querySelector(".zm-hv"); if (v) v.classList.add("zwh-old");
    var em = tx.querySelector("h1 em"); if (em) em.classList.add("zwh-em");
    wrap.appendChild(build(s, tx, o));
    s.setAttribute("data-zh", "1");
  }

  /* 5) رأس «ألعابي» (my/): section.zsec يحمل العنوان مباشرة */
  function upSec(s) {
    if (s.classList.contains("zwh") || hasOther()) return;
    var h1 = s.querySelector(":scope > h1"); if (!h1) return;
    h1.removeAttribute("style");
    var tx = el("div"); while (s.firstChild) tx.appendChild(s.firstChild);
    var sub = tx.querySelector(".zsub"); if (sub) sub.classList.remove("zsub");
    var zw = el("div", "zw"); s.appendChild(zw); s.removeAttribute("style");
    var c = cfg(); zw.appendChild(build(s, tx, { tone: c.tone, owl: c.owl, cta: c.cta }));
    s.setAttribute("data-zh", "1");
  }

  function scan(root) {
    var list = root.querySelectorAll ? root.querySelectorAll(".zph,.gh,.zgh,.qz-hero,#aview>.hero,header.zhd,section.zm-hero") : [];
    var all = [].slice.call(list);
    if (root.matches && root.matches(".zph,.gh,.zgh,.qz-hero,#aview>.hero,header.zhd,section.zm-hero")) all.unshift(root);
    all.forEach(function (s) {
      try {
        if (s.matches("header.zhd")) upGames(s);
        else if (s.matches("section.zm-hero")) upHome(s);
        else if (s.matches("#aview>.hero")) upHub(s);
        else upHead(s);
      } catch (e) { /* لا نكسر الصفحة إذا تعذّرت الترقية */ }
    });
    if (SEG === "my") { var ms = D.querySelector("main > section.zsec"); if (ms && ms.querySelector(":scope > h1")) try { upSec(ms); } catch (e) { /* */ } }
  }

  /* الزر الذي ينقل إلى جزء من الصفحة */
  D.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a.zwh-cta[data-zh-go]"); if (!a) return;
    var g = a.getAttribute("data-zh-go"), t = null, hero = a.closest(".zwh");
    if (g === "@after") { t = hero && hero.nextElementSibling; while (t && (t.classList.contains("stg") || !t.offsetHeight)) t = t.nextElementSibling; }
    else if (g === "main") { t = D.querySelector("main"); if (t && hero && t.contains(hero)) { t = hero.nextElementSibling; } }
    else { try { t = D.querySelector(g); } catch (x) { t = null; } }
    if (!t && hero) t = hero.nextElementSibling;
    if (!t) return;
    e.preventDefault();
    var top = D.querySelector("header.ztop,.zhd .top,#top,.top-bar"), off = top ? Math.max(0, top.getBoundingClientRect().height) : 0;
    var y = t.getBoundingClientRect().top + window.pageYOffset - off - 8;
    var rm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, y), behavior: rm ? "auto" : "smooth" });
    try { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); } catch (x) { /* */ }
  });

  zHero.cfg = cfg; zHero.scan = scan; zHero.owl = owlSrc;
  window.zHero = zHero;

  /* تشغيل: أثناء تحليل الصفحة وبعده، ومع كل تغيير تبنيه الصفحة بالبرمجة */
  R.setAttribute("data-zh", "1");
  var busy = false;
  var mo = new MutationObserver(function () { if (busy) return; busy = true; try { scan(D); } finally { busy = false; } mo.takeRecords(); });
  mo.observe(R, { childList: true, subtree: true });
  if (D.readyState !== "loading") scan(D); else D.addEventListener("DOMContentLoaded", function () { scan(D); });
})();
