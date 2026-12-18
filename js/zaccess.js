/* زاد التعليمية — سهولة الوصول
   أُزيل زر «سهولة الوصول» العائم ولوحته (2026-12-18). بقي: احترام إعداد «تقليل الحركة» في جهاز الزائر، والإعدادات السابقة المحفوظة تُمسح كي لا يبقى أحد عالقًا بحجم أو تباين لا يستطيع تغييره.
   + مؤشر تركيز واضح لكل الصفحات، رابط «انتقل إلى المحتوى»، ونُظهر ✕ بجانب لون الخطأ في الألعاب (لا يعتمد الخطأ على اللون وحده).
   لا يمسّ منطق الألعاب أو بياناتها. */
(function () {
  "use strict";
  if (window.__zacc) return;
  var D = document, H = D.documentElement, KEY = "zad-a11y";
  var LV = [0.9, 1, 1.1, 1.2, 1.35], LVN = ["90%", "100%", "110%", "120%", "135%"];
  var st = { t: 1, hc: 0, rm: null };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* */ } return null; }
  /* الإعدادات اليدوية (حجم النص والتباين) كانت تُضبط من الزر العائم الذي أُزيل، فنمسح المحفوظ منها */
  ls(KEY, null);
  var PREV = /[?&]zlprev=1\b/.test(location.search);
  function save() { if (PREV) return; if (st.t === 1 && !st.hc && st.rm === null) ls(KEY, null); else ls(KEY, JSON.stringify(st)); }
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  function rmOn() { return st.rm === null ? !!mq.matches : !!st.rm; }

  /* ---------- CSS ---------- */
  function css() {
    if (D.getElementById("za-css")) return;
    var z = D.createElement("style"); z.id = "za-css";
    var zoom = ""; LV.forEach(function (v, i) { if (i !== 1) zoom += "html.za-t" + i + " body{zoom:" + v + "}html.za-t" + i + " body>header,html.za-t" + i + " body .ztop{zoom:" + (1 / v).toFixed(4) + "}"; });
    zoom += "@media(max-width:359px){html.za-t4 body{zoom:1.2}html.za-t4 body>header,html.za-t4 body .ztop{zoom:.8333}}html[class*=za-t] .ztop .zw{flex-wrap:wrap;row-gap:4px}html[class*=za-t] .zm-fb{flex-wrap:wrap!important}html[class*=za-t] .zm-fb a{white-space:normal!important}";
    z.textContent = zoom +
      /* مؤشر تركيز واضح (حلقة بنفسجية + حلقة بيضاء تظهر على الخلفيات الداكنة والفاتحة) */
      "html :is(a,button,input,select,textarea,summary,[tabindex],[role=button],[role=tab],[role=switch]):focus-visible{outline:3px solid #5B2FC9!important;outline-offset:2px!important;box-shadow:0 0 0 2px #fff!important}" +
      /* تقليل الحركة */
      "html.za-rm *,html.za-rm *::before,html.za-rm *::after{animation-duration:.001ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.001ms!important;transition-delay:0s!important;scroll-behavior:auto!important}html.za-rm #confetti{display:none!important}" +
      /* تباين مرتفع (الهوية البنفسجية باقية: العناوين والروابط والحدود بنفسجي داكن) */
      "html.za-hc a:not([class*=btn]):not([class^=z]){text-decoration:underline}html.za-hc :is(p,li,td,span,label) a{text-decoration:underline!important}html.za-hc :is(input,select,textarea){border:2px solid #1b0b4a!important}html.za-hc :is(h1,h2,h3,h4){text-shadow:none!important}html.za-hc ::placeholder{color:#3b3358!important;opacity:1}" +
      /* الخطأ لا يعتمد على اللون: علامة ✕ بجانب لون الخطأ (النجاح له علامة ✓ أصلاً) */
      "body.v2 .opt.no:after{content:\"✕\";position:absolute;top:6px;inset-inline-start:10px;width:30px;height:30px;border-radius:50%;background:#C62828;color:#fff;font-size:18px;line-height:30px;font-weight:800;text-align:center}" +
      /* رابط التخطي */
      ".za-skip{position:fixed;top:-100px;inset-inline-start:8px;z-index:100000;background:#351078;color:#fff;padding:10px 16px;border-radius:0 0 12px 12px;font:700 15px/1.4 Cairo,system-ui,sans-serif;text-decoration:none}.za-skip:focus{top:0}" +
      ".za-vh{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;padding:0}";
    (D.head || H).appendChild(z);
  }
  /* المنصة بالعربية فقط: نحذف اختيار اللغة القديم المحفوظ في المتصفح */
  try { localStorage.removeItem("zad-lang"); localStorage.removeItem("huroof_lang"); } catch (e) { /* */ }
  var EN = function () { return H.lang === "en"; };
  var T = {
    ar: { name: "سهولة الوصول", size: "حجم النص", inc: "تكبير النص", dec: "تصغير النص", rst: "إعادة الحجم الافتراضي", hc: "تباين مرتفع", rm: "تقليل الحركة", on: "مفعّل", off: "متوقف", reset: "إعادة ضبط كل الإعدادات", close: "إغلاق", skip: "انتقل إلى المحتوى", note: "تُحفظ إعداداتك على هذا الجهاز فقط.", sz: "حجم النص الآن ", max: "وصلت إلى أكبر حجم", min: "وصلت إلى أصغر حجم", done: "أُعيدت الإعدادات الافتراضية" },
    en: { name: "Accessibility", size: "Text size", inc: "Increase text size", dec: "Decrease text size", rst: "Reset text size", hc: "High contrast", rm: "Reduce motion", on: "On", off: "Off", reset: "Reset all settings", close: "Close", skip: "Skip to content", note: "Your settings are saved on this device only.", sz: "Text size is now ", max: "Largest size reached", min: "Smallest size reached", done: "Defaults restored" }
  };
  var tx = function (k) { return T[EN() ? "en" : "ar"][k]; };

  /* ---------- تطبيق الإعدادات ---------- */
  function apply() {
    LV.forEach(function (v, i) { H.classList.toggle("za-t" + i, i === st.t && i !== 1); });
    H.classList.toggle("za-hc", !!st.hc);
    H.classList.toggle("za-rm", rmOn());
    if (st.hc) hcRun(); else hcOff();
  }

  /* ---------- التباين المرتفع: نرفع تباين النص حتى 7:1 دون تغيير الهوية (نبقي لون النص قريبًا من لونه الأصلي) ---------- */
  var hcOrig = new WeakMap(), hcEls = new Set(), hcMO = null, hcT = 0;
  function parse(c) { var m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; var p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
  function lum(r) { var a = r.slice(0, 3).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function bgOf(el) {
    var layers = [];
    for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
      var cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return null; /* خلفية صورة/تدرّج: لا نحكم عليها */
      var c = parse(cs.backgroundColor);
      if (c && c[3] > 0) { layers.push(c); if (c[3] >= 0.99) break; }
    }
    var base = [255, 255, 255];
    for (var i = layers.length - 1; i >= 0; i--) { var l = layers[i], a = l[3]; base = [l[0] * a + base[0] * (1 - a), l[1] * a + base[1] * (1 - a), l[2] * a + base[2] * (1 - a)]; }
    return base;
  }
  function fixEl(el) {
    if (!el || el.nodeType !== 1 || el.closest("svg,canvas,[data-za-skip]")) return;
    var own = false;
    for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) { own = true; break; }
    if (!own) return;
    var cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none") return;
    var fg = parse(cs.color), bg = bgOf(el); if (!fg || !bg) return;
    if (fg[3] < 1) { fg = [fg[0] * fg[3] + bg[0] * (1 - fg[3]), fg[1] * fg[3] + bg[1] * (1 - fg[3]), fg[2] * fg[3] + bg[2] * (1 - fg[3]), 1]; }
    var big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
    var need = big ? 4.5 : 7;
    if (ratio(fg, bg) >= need) return;
    var target = lum(bg) > 0.4 ? [0, 0, 0] : [255, 255, 255], best = null;
    for (var k = 1; k <= 10; k++) { var f = k / 10, c = [fg[0] + (target[0] - fg[0]) * f, fg[1] + (target[1] - fg[1]) * f, fg[2] + (target[2] - fg[2]) * f]; if (ratio(c, bg) >= need) { best = c; break; } }
    if (!best) best = target;
    if (!hcOrig.has(el)) { hcOrig.set(el, el.style.getPropertyValue("color") + "|" + el.style.getPropertyPriority("color")); hcEls.add(el); }
    el.style.setProperty("color", "rgb(" + best.map(Math.round).join(",") + ")", "important");
  }
  function hcPass(root) {
    var list = (root || D.body).querySelectorAll("*"), i = 0;
    (function chunk() { var end = Math.min(i + 400, list.length); for (; i < end; i++) fixEl(list[i]); if (i < list.length && st.hc) setTimeout(chunk, 0); })();
  }
  function hcRun() {
    if (!D.body) return;
    hcPass();
    if (!hcMO) { hcMO = new MutationObserver(function () { clearTimeout(hcT); hcT = setTimeout(function () { if (st.hc) hcPass(); }, 350); }); hcMO.observe(D.body, { childList: true, subtree: true }); }
  }
  function hcOff() {
    if (hcMO) { hcMO.disconnect(); hcMO = null; }
    hcEls.forEach(function (el) { var o = (hcOrig.get(el) || "|").split("|"); if (o[0]) el.style.setProperty("color", o[0], o[1] || ""); else el.style.removeProperty("color"); });
    hcEls.clear();
  }

  /* ---------- رابط تخطي المحتوى ---------- */
  function skipLink() {
    if (D.querySelector(".za-skip") || !D.body) return;
    var has = Array.prototype.some.call(D.querySelectorAll('a[href^="#"]'), function (a) { return /المحتوى|skip/i.test(a.textContent || "") || /skip/i.test(a.className || ""); });
    if (has) return;
    var t = D.querySelector("main,[role=main],#main,#app");
    if (!t) return;
    if (!t.id) t.id = "za-main";
    if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "-1");
    var a = D.createElement("a"); a.className = "za-skip"; a.href = "#" + t.id; a.textContent = tx("skip"); a.setAttribute("data-zl-skip", "");
    a.addEventListener("click", function () { setTimeout(function () { try { t.focus({ preventScroll: false }); } catch (e) { /* */ } }, 0); });
    D.body.insertBefore(a, D.body.firstChild);
  }

  /* اسم الرابط يجب أن يتضمن النص الظاهر (WCAG 2.5.3): نترك النص الظاهر اسمًا للشعار */
  function brandFix() { var b = D.getElementById("brand"); if (b && b.hasAttribute("aria-label")) { b.removeAttribute("aria-label"); b.setAttribute("title", EN() ? "Home" : "الرئيسية"); } }
  /* النسخة الإنجليزية: تسمية عربية على عنصر نصه الظاهر إنجليزي تخالف الاسم الظاهر (WCAG 2.5.3) — نترك النص الظاهر اسمًا */
  var AR = /[\u0600-\u06FF]/;
  function enLabels() {
    if (!EN() || !D.body) return;
    D.querySelectorAll("a[aria-label],button[aria-label]").forEach(function (e) {
      var l = e.getAttribute("aria-label"), t = (e.textContent || "").trim();
      if (AR.test(l) && t && !AR.test(t)) { e.setAttribute("title", l); e.removeAttribute("aria-label"); }
    });
  }
  function start() {
    css(); apply(); skipLink(); brandFix(); enLabels(); try { var lt; new MutationObserver(function () { if (!EN()) return; clearTimeout(lt); lt = setTimeout(enLabels, 250); }).observe(D.body, { childList: true, subtree: true }); } catch (e) { /* */ }
    var n = 0, iv = setInterval(function () { skipLink(); brandFix(); if (++n > 12) clearInterval(iv); }, 600);
    D.addEventListener("zlang", function () { setTimeout(enLabels, 400); var s = D.querySelector(".za-skip"); if (s) s.textContent = tx("skip"); });
    if (mq.addEventListener) mq.addEventListener("change", function () { if (st.rm === null) apply(); });
    new MutationObserver(function () { var s = D.querySelector(".za-skip"); if (s) s.textContent = tx("skip"); }).observe(H, { attributes: true, attributeFilter: ["lang"] });
  }
  window.__zacc = { get: function () { return JSON.parse(JSON.stringify(st)); }, set: function (o) { st = Object.assign(st, o); save(); apply(); } };
  /* نطبّق الحجم والحركة والتباين مبكرًا قدر الإمكان */
  css(); apply();
  /* الواجهة غير الحرجة (رابط التخطي) تُبنى وقت الخمول كي لا تؤخّر أول عرض؛ أما الحجم والتباين والحركة فتُطبَّق فورًا أعلاه */
  var idle = window.requestIdleCallback ? function (f) { window.requestIdleCallback(f, { timeout: 1200 }); } : function (f) { setTimeout(f, 200); };
  function later() { idle(start); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", later); else later();
})();
