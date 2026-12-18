/* زاد التعليمية — سهولة الوصول
   قائمة «سهولة الوصول»: تكبير/تصغير/إعادة الحجم، تباين مرتفع، تقليل الحركة. تُحفظ التفضيلات في متصفح الزائر فقط (localStorage) ويمكن إعادة ضبطها.
   + مؤشر تركيز واضح لكل الصفحات، رابط «انتقل إلى المحتوى»، ونُظهر ✕ بجانب لون الخطأ في الألعاب (لا يعتمد الخطأ على اللون وحده).
   لا يمسّ منطق الألعاب أو بياناتها. */
(function () {
  "use strict";
  /* معاينة التصميم الجديد (2026-12-18): ?zas2=1 تفعّلها في هذا المتصفح فقط، و?zas2=0 تلغيها */
  try { var zpv = /[?&]zas2=([01])\b/.exec(location.search); if (zpv) localStorage.setItem("zad-zas2", zpv[1]); if (localStorage.getItem("zad-zas2") === "1") { var zns = document.createElement("script"); zns.src = document.currentScript.src.replace(/zaccess\.js(\?.*)?$/, "zaccess-next.js?v=1"); document.head.appendChild(zns); return; } } catch (e) { /* */ }
  if (window.__zacc) return;
  var D = document, H = D.documentElement, KEY = "zad-a11y";
  var LV = [0.9, 1, 1.1, 1.2, 1.35], LVN = ["90%", "100%", "110%", "120%", "135%"];
  var st = { t: 1, hc: 0, rm: null };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* */ } return null; }
  try { var s0 = JSON.parse(ls(KEY) || "{}"); if (typeof s0.t === "number" && s0.t >= 0 && s0.t < LV.length) st.t = s0.t | 0; st.hc = s0.hc ? 1 : 0; st.rm = s0.rm === 0 || s0.rm === 1 ? s0.rm : null; } catch (e) { /* */ }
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
      /* الزر واللوحة */
      "#za-btn{position:fixed;bottom:calc(var(--zas-b,12px) + env(safe-area-inset-bottom,0px));inset-inline-start:12px;z-index:9997;width:48px;height:48px;border-radius:50%;border:2px solid #fff;background:#351078;color:#fff;display:grid;place-items:center;cursor:pointer;padding:0;box-shadow:0 4px 16px rgba(36,10,94,.4);-webkit-tap-highlight-color:transparent}#za-btn svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}body[data-gm=\"1\"]~#za-btn,html:has(body[data-gm=\"1\"]) #za-btn{display:none}" +
      "#za-panel{position:fixed;bottom:calc(var(--zas-b,12px) + 58px + env(safe-area-inset-bottom,0px));inset-inline-start:12px;z-index:9999;width:min(340px,calc(100vw - 24px));max-height:calc(100vh - var(--zas-b,12px) - 80px);overflow:auto;background:#fff;color:#1b1038;border:2px solid #351078;border-radius:18px;padding:14px;box-shadow:0 12px 36px rgba(36,10,94,.35);font:600 15px/1.6 Cairo,system-ui,sans-serif;text-align:start}" +
      "#za-panel[hidden]{display:none}#za-panel h2{margin:0 0 8px;font-size:18px;color:#351078}#za-panel .za-row{display:flex;gap:8px;align-items:center;margin:10px 0}#za-panel .za-lab{flex:1 1 auto;font-weight:700}" +
      "#za-panel button{font:700 16px/1 Cairo,system-ui,sans-serif;min-width:48px;min-height:48px;border-radius:12px;border:2px solid #351078;background:#fff;color:#351078;cursor:pointer;padding:0 12px}#za-panel button:hover{background:#efe7ff}" +
      "#za-panel .za-val{min-width:52px;text-align:center;font-weight:800}#za-panel button[role=switch]{min-width:64px}#za-panel button[aria-checked=true]{background:#351078;color:#fff}#za-panel .za-reset{width:100%;margin-top:6px}#za-panel .za-x{position:absolute;inset-block-start:8px;inset-inline-end:8px;min-width:44px;min-height:44px;padding:0;border-radius:50%}#za-panel .za-note{font-size:13px;color:#4a3f6b;margin:8px 0 0}" +
      ".za-vh{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;padding:0}";
    (D.head || H).appendChild(z);
  }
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
    if (panel) paintPanel();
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
    if (!el || el.nodeType !== 1 || el.closest("#za-panel,#za-btn,svg,canvas,[data-za-skip]")) return;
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

  /* ---------- الزر واللوحة ---------- */
  var btn, panel, live, lastFocus;
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5l7 1.5 7-1.5M12 10v4.5M8.5 21l3.5-6.5 3.5 6.5"/></svg>';
  function say(m) { if (live) { live.textContent = ""; setTimeout(function () { live.textContent = m; }, 40); } }
  function build() {
    if (btn || !D.body) return;
    btn = D.createElement("button"); btn.type = "button"; btn.id = "za-btn"; btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "za-panel"); btn.setAttribute("data-zl-skip", ""); btn.setAttribute("data-za-skip", "");
    btn.innerHTML = ICON + '<span class="za-vh"></span>';
    panel = D.createElement("div"); panel.id = "za-panel"; panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-labelledby", "za-h"); panel.setAttribute("data-zl-skip", ""); panel.setAttribute("data-za-skip", "");
    live = D.createElement("div"); live.className = "za-vh"; live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite"); live.setAttribute("data-zl-skip", "");
    H.appendChild(btn); H.appendChild(panel); H.appendChild(live);
    btn.addEventListener("click", function () { panel.hidden ? open() : close(true); });
    panel.addEventListener("click", onPanel);
    D.addEventListener("keydown", function (e) {
      if (panel.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); close(true); }
      else if (e.key === "Tab") {
        var f = Array.prototype.slice.call(panel.querySelectorAll("button")); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && D.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && D.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    D.addEventListener("pointerdown", function (e) { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) close(false); });
    paintPanel();
  }
  function open() { lastFocus = D.activeElement; panel.hidden = false; btn.setAttribute("aria-expanded", "true"); paintPanel(); var f = panel.querySelector("button[data-a=inc]"); if (f) f.focus(); }
  function close(ret) { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); if (ret) btn.focus(); }
  function paintPanel() {
    if (!btn) return;
    btn.setAttribute("aria-label", tx("name")); btn.title = tx("name"); btn.firstChild && (btn.querySelector(".za-vh").textContent = "");
    panel.setAttribute("dir", EN() ? "ltr" : "rtl"); panel.setAttribute("lang", EN() ? "en" : "ar");
    var sw = function (a, label, on) { return '<div class="za-row"><span class="za-lab" id="za-l-' + a + '">' + label + '</span><button type="button" role="switch" data-a="' + a + '" aria-checked="' + (on ? "true" : "false") + '" aria-labelledby="za-l-' + a + '">' + (on ? tx("on") : tx("off")) + "</button></div>"; };
    var focusA = D.activeElement && panel.contains(D.activeElement) ? D.activeElement.getAttribute("data-a") : null;
    panel.innerHTML = '<button type="button" class="za-x" data-a="close" aria-label="' + tx("close") + '">✕</button><h2 id="za-h">' + tx("name") + "</h2>" +
      '<div class="za-row" role="group" aria-labelledby="za-sz"><span class="za-lab" id="za-sz">' + tx("size") + '</span><button type="button" data-a="dec" aria-label="' + tx("dec") + '"' + (st.t <= 0 ? ' aria-disabled="true"' : "") + '>A−</button><span class="za-val" aria-hidden="true">' + LVN[st.t] + '</span><button type="button" data-a="inc" aria-label="' + tx("inc") + '"' + (st.t >= LV.length - 1 ? ' aria-disabled="true"' : "") + '>A+</button></div>' +
      '<div class="za-row"><button type="button" data-a="rst" class="za-reset" style="margin:0" aria-label="' + tx("rst") + '">100%</button></div>' +
      sw("hc", tx("hc"), st.hc) + sw("rm", tx("rm"), rmOn()) +
      '<button type="button" data-a="reset" class="za-reset">' + tx("reset") + '</button><p class="za-note">' + tx("note") + "</p>";
    if (focusA) { var f = panel.querySelector('[data-a="' + focusA + '"]'); if (f) f.focus(); }
  }
  function onPanel(e) {
    var b = e.target.closest && e.target.closest("button[data-a]"); if (!b) return;
    var a = b.getAttribute("data-a");
    if (a === "close") return close(true);
    if (a === "inc") { if (st.t < LV.length - 1) st.t++; say(st.t >= LV.length - 1 ? tx("max") : tx("sz") + LVN[st.t]); }
    else if (a === "dec") { if (st.t > 0) st.t--; say(st.t <= 0 ? tx("min") : tx("sz") + LVN[st.t]); }
    else if (a === "rst") { st.t = 1; say(tx("sz") + LVN[1]); }
    else if (a === "hc") { st.hc = st.hc ? 0 : 1; say(tx("hc") + ": " + (st.hc ? tx("on") : tx("off"))); }
    else if (a === "rm") { st.rm = rmOn() ? 1 : 0; st.rm = rmOn() ? 0 : 1; say(tx("rm") + ": " + (rmOn() ? tx("on") : tx("off"))); }
    else if (a === "reset") { st = { t: 1, hc: 0, rm: null }; say(tx("done")); }
    save(); apply();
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
  /* لا نغطي الشريط السفلي: نقيس أي عنصر ثابت ملاصق للأسفل ونرفع الزر فوقه */
  function bottomOffset() {
    var m = 0;
    try {
      var scan = function (e) {
        if (!e || e.id === "za-btn" || e.id === "za-panel" || e.id === "zas-btn" || e.id === "zas-p") return;
        var cs = getComputedStyle(e); if (cs.position !== "fixed" || cs.display === "none" || cs.visibility === "hidden") return;
        var r = e.getBoundingClientRect();
        if (r.height > 0 && r.height < 200 && r.bottom >= innerHeight - 24 && r.top > innerHeight * 0.5 && r.right > 0 && r.left < innerWidth) m = Math.max(m, innerHeight - r.top);
      };
      [].forEach.call(D.body.children, scan);
      [].forEach.call(D.querySelectorAll(".ztab,#buybar,.buybar,.zbuy"), scan);
    } catch (e) { /* */ }
    H.style.setProperty("--zas-b", (m + 12) + "px");
  }
  function start() {
    css(); apply(); build(); skipLink(); brandFix(); bottomOffset(); addEventListener("resize", bottomOffset); try { var bt; new MutationObserver(function () { clearTimeout(bt); bt = setTimeout(bottomOffset, 120); }).observe(D.body, { childList: true }); } catch (e) { /* */ } setTimeout(bottomOffset, 800); enLabels(); try { var lt; new MutationObserver(function () { if (!EN()) return; clearTimeout(lt); lt = setTimeout(enLabels, 250); }).observe(D.body, { childList: true, subtree: true }); } catch (e) { /* */ }
    var n = 0, iv = setInterval(function () { skipLink(); brandFix(); if (!D.getElementById("za-btn") && D.body) { btn = null; build(); } if (++n > 12) clearInterval(iv); }, 600);
    D.addEventListener("zlang", function () { setTimeout(enLabels, 400); paintPanel(); var s = D.querySelector(".za-skip"); if (s) s.textContent = tx("skip"); });
    if (mq.addEventListener) mq.addEventListener("change", function () { if (st.rm === null) apply(); });
    new MutationObserver(function () { if (btn && T) { var ln = H.lang; if (btn._l !== ln) { btn._l = ln; paintPanel(); var s = D.querySelector(".za-skip"); if (s) s.textContent = tx("skip"); } } }).observe(H, { attributes: true, attributeFilter: ["lang"] });
  }
  window.__zacc = { get: function () { return JSON.parse(JSON.stringify(st)); }, set: function (o) { st = Object.assign(st, o); save(); apply(); } };
  /* نطبّق الحجم والحركة والتباين مبكرًا قدر الإمكان */
  css(); apply();
  /* الواجهة غير الحرجة (الزر واللوحة ورابط التخطي) تُبنى وقت الخمول كي لا تؤخّر أول عرض؛ أما الحجم والتباين والحركة فتُطبَّق فورًا أعلاه */
  var idle = window.requestIdleCallback ? function (f) { window.requestIdleCallback(f, { timeout: 1200 }); } : function (f) { setTimeout(f, 200); };
  function later() { idle(start); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", later); else later();
})();
