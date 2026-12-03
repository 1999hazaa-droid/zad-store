/* نظام اللغات (العربية الافتراضية + English) — يبدّل اللغة في الصفحة نفسها.
   - لا يترجم شيئاً إلا إذا كان له إدخال في القاموس (i18n/en.json) أو ترجمة معتمدة محفوظة من لوحة الإدارة.
   - ما ليس له ترجمة يبقى بلغته الأصلية (لا ترجمة آلية ولا محتوى مترجم وهمي).
   - يقلب اتجاه التصميم (RTL↔LTR) بعكس قواعد CSS الفيزيائية فعلياً، ويُرجعها عند العودة للعربية.
   - اللغة الافتراضية عربية دائماً؛ لا تتغير إلا باختيار الزائر (أو ?lang=en في الرابط). */
(function () {
  "use strict";
  var KEY = "zad-lang", AR = /[؀-ۿ]/;
  var me = document.currentScript, base = "";
  try { base = (me && me.src ? me.src : "").replace(/js\/zlang\.js.*$/, ""); } catch (e) {}
  var Z = (window.__zlang = window.__zlang || {});
  var lang = "ar", dict = null, over = {}, ready = false, pending = null;

  var PREV = /[?&]zlprev=1\b/.test(location.search); /* معاينة الإدارة: لا تحفظ اللغة في متصفح المدير */
  function store(k, v) { if (PREV && v !== undefined) return null; try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e2) {} } return null; }
  function readLang() {
    var m = location.search.match(/[?&]lang=(en|ar)\b/);
    if (m) { store(KEY, m[1]); return m[1]; }
    return store(KEY) === "en" ? "en" : "ar";
  }

  /* ---------- الترجمة ---------- */
  var LAT = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
  function lookup(k) {
    if (over && Object.prototype.hasOwnProperty.call(over, k) && over[k]) return over[k];
    if (dict && Object.prototype.hasOwnProperty.call(dict, k) && dict[k] !== "") return dict[k];
    return null;
  }
  function numTpl(c) {
    var nums = [];
    var t = c.replace(/[0-9٠-٩]+(?:[.,][0-9٠-٩]+)?/g, function (m) { nums.push(m.replace(/[٠-٩]/g, function (d) { return LAT[d]; })); return "{n}"; });
    if (!nums.length) return null;
    var v = lookup(t);
    if (v == null) return null;
    var i = 0;
    return v.replace(/\{(\d?)\}|\{n\}/g, function (m, d) { var x = d ? nums[d - 1] : nums[i++]; return x == null ? "" : x; });
  }
  var ARROW = { "←": "→", "→": "←", "‹": "›", "›": "‹", "«": "»", "»": "«" };
  function t1(c, depth) {
    var v = lookup(c);
    if (v != null) return v;
    v = numTpl(c);
    if (v != null) return v;
    if (depth > 3) return null;
    var m;
    /* رموز بادئة: › 🏠 ⬇ ↩ ... */
    if ((m = c.match(/^([^؀-ۿA-Za-z0-9{]+)\s*(.+)$/)) && AR.test(m[2])) {
      var r = t1(m[2], depth + 1);
      if (r != null) return m[1].replace(/[‹›«»←→]/g, function (a) { return ARROW[a]; }) .replace(/\s*$/, " ") + r;
    }
    /* رموز لاحقة: ← */
    if ((m = c.match(/^(.+?)\s*([←→‹›]+)$/)) && AR.test(m[1])) {
      var r2 = t1(m[1], depth + 1);
      if (r2 != null) return r2 + " " + m[2].replace(/[←→‹›]/g, function (a) { return ARROW[a]; });
    }
    /* عنوان الصفحة: X | منصة زاد التعليمية */
    var parts = c.split(/\s+\|\s+/);
    if (parts.length > 1) { var o = tseg(parts, " | ", depth); if (o != null) return o; }
    parts = c.split(/\s+·\s+/);
    if (parts.length > 1) { var o2 = tseg(parts, " · ", depth); if (o2 != null) return o2; }
    parts = c.split(/\s+[–—]\s+/);
    if (parts.length > 1) { var o3 = tseg(parts, " – ", depth); if (o3 != null) return o3; }
    return null;
  }
  function tseg(parts, sep, depth) {
    var hit = 0, out = parts.map(function (p) {
      if (!AR.test(p)) return p;
      var r = t1(p.trim(), depth + 1);
      if (r != null) { hit++; return r; }
      return p;
    });
    return hit ? out.join(sep) : null;
  }
  function tr(s) {
    if (!s || !AR.test(s)) return null;
    var lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    var core = s.trim().replace(/\s+/g, " ");
    var r = t1(core, 0);
    return r == null ? null : lead + r + trail;
  }
  Z.tr = tr;

  /* ---------- مشي DOM ---------- */
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, SVG: 1, TITLE: 0 };
  var ATTRS = ["placeholder", "title", "aria-label", "alt"];
  var textOrig = new WeakMap(), textLast = new WeakMap(), tracked = new Set();
  var attrOrig = new WeakMap(), attrEls = new Set();
  var busy = false;
  /* منطقة اللعب والاختبار محتوى تعليمي: لا يمسّه القاموس حتى لا تتغير الأسئلة أو الإجابات */
  var PLAYPAGE = /\/quizzes\/(play|quiz)\//.test(location.pathname);

  function skipEl(el) {
    for (; el && el.nodeType === 1; el = el.parentElement) {
      if (SKIP[el.tagName]) return true;
      if (el.hasAttribute && (el.hasAttribute("data-zl-skip") || el.hasAttribute("data-zl-keep"))) return true;
      if (el.id === "stage" || (el.id === "aview" && PLAYPAGE)) return true;
    }
    return false;
  }
  function doText(n) {
    var cur = n.nodeValue;
    if (textLast.has(n) && textLast.get(n) !== cur) textOrig.delete(n);
    var o = textOrig.has(n) ? textOrig.get(n) : cur;
    var r = tr(o);
    if (r == null) { if (textOrig.has(n) && cur !== o) { n.nodeValue = o; } textOrig.delete(n); textLast.delete(n); tracked.delete(n); return; }
    textOrig.set(n, o); textLast.set(n, r); tracked.add(n);
    if (cur !== r) n.nodeValue = r;
  }
  function doAttrs(el) {
    var rec = attrOrig.get(el) || {}, any = false;
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var cur = el.getAttribute(a), r0 = rec[a];
      var o = r0 && r0.last === cur ? r0.o : cur;
      var r = tr(o);
      if (r == null) { delete rec[a]; return; }
      rec[a] = { o: o, last: r }; any = true;
      if (cur !== r) el.setAttribute(a, r);
    });
    if (any) { attrOrig.set(el, rec); attrEls.add(el); } else { attrOrig.delete(el); attrEls.delete(el); }
  }
  function walk(root) {
    if (!root || skipEl(root.nodeType === 1 ? root : root.parentElement)) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    var tw = document.createTreeWalker(root, 5 /* element|text */, {
      acceptNode: function (n) {
        if (n.nodeType === 1 && !n.hasAttribute("data-zl-skip") && !n.hasAttribute("data-zl-keep") && (n.tagName === "TEXTAREA" || !SKIP[n.tagName])) doAttrs(n);
        if (n.nodeType === 1) return (SKIP[n.tagName] || n.hasAttribute("data-zl-skip") || n.hasAttribute("data-zl-keep")) ? 2 : 3;
        return 1;
      }
    });
    var n;
    if (root.nodeType === 1) doAttrs(root);
    while ((n = tw.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  function revert() {
    tracked.forEach(function (n) { if (textOrig.has(n)) { n.nodeValue = textOrig.get(n); } });
    tracked.clear();
    attrEls.forEach(function (el) {
      var rec = attrOrig.get(el); if (!rec) return;
      Object.keys(rec).forEach(function (a) { el.setAttribute(a, rec[a].o); });
    });
    attrEls.clear();
  }
  function doTitle() {
    var t = document.querySelector("title"); if (t && t.firstChild) doText(t.firstChild);
  }

  /* ---------- قلب اتجاه CSS ---------- */
  var SW = {
    "margin-left": "margin-right", "margin-right": "margin-left", "padding-left": "padding-right", "padding-right": "padding-left",
    "left": "right", "right": "left",
    "border-left-width": "border-right-width", "border-right-width": "border-left-width", "border-left-style": "border-right-style", "border-right-style": "border-left-style", "border-left-color": "border-right-color", "border-right-color": "border-left-color",
    "border-top-left-radius": "border-top-right-radius", "border-top-right-radius": "border-top-left-radius", "border-bottom-left-radius": "border-bottom-right-radius", "border-bottom-right-radius": "border-bottom-left-radius",
    "scroll-margin-left": "scroll-margin-right", "scroll-margin-right": "scroll-margin-left", "scroll-padding-left": "scroll-padding-right", "scroll-padding-right": "scroll-padding-left"
  };
  var KW = { left: "right", right: "left" };
  function swapVal(p, v) {
    if (p === "text-align" || p === "float" || p === "clear" || p === "text-align-last") return KW[v] || v;
    if (p === "background-position-x" || p === "object-position") return v.replace(/\b(left|right)\b/g, function (a) { return KW[a]; });
    if (p === "content" && /[‹›«»←→]/.test(v)) return v.replace(/[‹›«»←→]/g, function (a) { return ARROW[a]; });
    if (p === "transform" || p === "translate") {
      var neg = function (x) { x = x.trim(); if (/^-/.test(x)) return x.slice(1); if (/^\+?[\d.]/.test(x) && parseFloat(x) !== 0) return "-" + x.replace(/^\+/, ""); return x; };
      return v.replace(/translateX\(([^)]+)\)/g, function (m, a) { return "translateX(" + neg(a) + ")"; })
              .replace(/translate\(\s*([^,)]+)/g, function (m, a) { return "translate(" + neg(a); })
              .replace(/translate3d\(\s*([^,)]+)/g, function (m, a) { return "translate3d(" + neg(a); });
    }
    if (p === "box-shadow" || p === "text-shadow") {
      return splitComma(v).map(function (part) {
        var tk = splitTop(part), done = false;
        return tk.map(function (t) { if (!done && /^-?[\d.]+(px|em|rem)?$/.test(t)) { done = true; return t === "0" || parseFloat(t) === 0 ? t : (t[0] === "-" ? t.slice(1) : "-" + t); } return t; }).join(" ");
      }).join(", ");
    }
    if (/gradient\(/.test(v) && (p === "background-image" || p === "mask-image" || p === "-webkit-mask-image" || p === "border-image-source")) {
      return v.replace(/linear-gradient\(\s*(to\s+(?:left|right)|-?[\d.]+deg)/g, function (m, a) {
        if (/^to/.test(a)) return "linear-gradient(" + a.replace(/left|right/, function (w) { return KW[w]; });
        var d = (360 - parseFloat(a)) % 360; if (d < 0) d += 360; return "linear-gradient(" + d + "deg";
      });
    }
    return v;
  }
  var HAS = /(left|right|float|text-align|clear|direction|content|background-position|scroll-|transform|translate|shadow|gradient)/;
  function splitComma(v) {
    var out = [], d = 0, cur = "";
    for (var i = 0; i < v.length; i++) { var ch = v[i]; if (ch === "(") d++; else if (ch === ")") d--; if (ch === "," && d === 0) { out.push(cur.trim()); cur = ""; } else cur += ch; }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function splitTop(v) {
    var out = [], d = 0, cur = "";
    for (var i = 0; i < v.length; i++) {
      var ch = v[i];
      if (ch === "(") d++; else if (ch === ")") d--;
      if (ch === " " && d === 0) { if (cur) out.push(cur); cur = ""; } else cur += ch;
    }
    if (cur) out.push(cur);
    return out;
  }
  var origRules = new Map(), doneRules = new WeakSet(), doneInline = new WeakMap();
  function flipStyle(st, isRoot, remember) {
    var props = [], i, p, v, pr, changed = false;
    for (i = 0; i < st.length; i++) {
      p = st[i];
      if (SW[p] || p === "text-align" || p === "float" || p === "clear" || p === "background-position-x" || p === "content" || p === "object-position" || p === "direction" || p === "transform" || p === "translate" || p === "box-shadow" || p === "text-shadow" || p === "background-image" || p === "mask-image" || p === "-webkit-mask-image") props.push(p);
    }
    /* اختصارات تحوي var()/env()/max() لا تُفكّ إلى longhands: نقلب الرمزين الثاني والرابع */
    var SH = ["padding", "margin", "scroll-padding", "scroll-margin", "border-width", "border-color", "border-style"], shDone = false;
    SH.forEach(function (sh) {
      var val = st.getPropertyValue(sh);
      if (!val || !/(var|env|max|min|clamp|calc)\(/.test(val)) return;
      var tk = splitTop(val);
      if (tk.length !== 4 || tk[1] === tk[3]) return;
      remember && remember();
      var pri = st.getPropertyPriority(sh);
      st.setProperty(sh, [tk[0], tk[3], tk[2], tk[1]].join(" "), pri); shDone = true;
    });
    props = props.filter(function (q) { return st.getPropertyValue(q) !== ""; });
    if (!props.length) return shDone;
    var next = props.map(function (q) {
      var val = st.getPropertyValue(q), pri = st.getPropertyPriority(q);
      if (q === "direction") return { from: q, to: q, v: val === "rtl" ? "ltr" : val, pri: pri };
      return { from: q, to: SW[q] || q, v: swapVal(q, val), pri: pri };
    });
    remember && remember();
    next.forEach(function (x) { st.removeProperty(x.from); });
    next.forEach(function (x) { st.setProperty(x.to, x.v, x.pri); changed = true; });
    return changed;
  }
  function walkRules(rules) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.type === 1) {
        if (doneRules.has(r)) continue;
        doneRules.add(r);
        var sel = r.selectorText || "";
        var root = /^(html|body|:root)(\s*,\s*(html|body|:root))*$/.test(sel.trim());
        if (!HAS.test(r.style.cssText)) continue;
        (function (rule) { flipStyle(rule.style, root, function () { if (!origRules.has(rule)) origRules.set(rule, rule.style.cssText); }); })(r);
      } else if (r.cssRules && (r.type === 4 || r.type === 12)) {
        walkRules(r.cssRules);
      }
    }
  }
  function flipSheets() {
    var sheets = document.styleSheets;
    for (var i = 0; i < sheets.length; i++) {
      var rules; try { rules = sheets[i].cssRules; } catch (e) { continue; }
      if (rules) walkRules(rules);
    }
  }
  function flipInline(root) {
    var els = (root.nodeType === 1 ? [root] : []).concat([].slice.call((root.querySelectorAll ? root : document).querySelectorAll("[style]")));
    els.forEach(function (el) {
      if (!el.getAttribute || !el.hasAttribute("style")) return;
      var cur = el.getAttribute("style");
      var d = doneInline.get(el);
      if (d && d.flipped === cur) return;
      if (!HAS.test(cur)) return;
      var before = cur;
      var ch = flipStyle(el.style, false, null);
      if (ch) doneInline.set(el, { o: before, flipped: el.getAttribute("style") });
    });
  }
  function unflip() {
    origRules.forEach(function (css, rule) { try { rule.style.cssText = css; } catch (e) {} });
    origRules.clear(); doneRules = new WeakSet();
    document.querySelectorAll("[style]").forEach(function (el) {
      var d = doneInline.get(el);
      if (d && el.getAttribute("style") === d.flipped) el.setAttribute("style", d.o);
      doneInline.delete(el);
    });
  }

  /* ---------- الاتجاه والزر ---------- */
  function setDir(l) {
    var h = document.documentElement;
    if (h.lang !== l) h.lang = l;
    var d = l === "en" ? "ltr" : "rtl";
    if (h.dir !== d) h.dir = d;
    h.classList.toggle("zl-en", l === "en");
  }
  function css() {
    if (document.getElementById("zl-css")) return;
    var s = document.createElement("style"); s.id = "zl-css";
    s.textContent =
      "#zl-btn.zl-btn{color:#fff!important;background:rgba(255,255,255,.16)!important;border-color:rgba(255,255,255,.6)!important}.zl-btn{font:700 14px/1 inherit;font-family:inherit;display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:40px;padding:0 12px;margin:0 6px;border-radius:12px;border:1.5px solid rgba(255,255,255,.55);background:rgba(255,255,255,.14);color:#fff;cursor:pointer;white-space:nowrap;-webkit-tap-highlight-color:transparent;flex:0 0 auto}" +
      "#zl-btn.zl-float{background:#4a2a8a!important}" +
      ".zl-btn:hover{background:rgba(255,255,255,.26)}.zl-btn:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
      "@media(max-width:900px){.ztop .zw{gap:6px}.ztop nav{gap:0}.ztop nav a{padding:8px 7px}.ztop .zl-btn{margin:0 2px;padding:0 9px;min-width:40px}}" +
      ".zl-btn.zl-float{position:fixed;bottom:calc(88px + env(safe-area-inset-bottom,0px));inset-inline-end:12px;z-index:9998;margin:0;background:#4a2a8a!important;border-color:#fff!important;box-shadow:0 4px 16px rgba(60,30,120,.35)}body[data-gm=\"1\"] .zl-btn.zl-float{display:none}" +
      "body:has(header.zhd) .zl-btn.zl-float{position:absolute;bottom:auto;top:calc(80px + env(safe-area-inset-top,0px))}" +
      "html.zl-en .zbk svg,html.zl-en .zl-flip{transform:scaleX(-1)}" +
      "html.zl-en body{font-family:Cairo,'Segoe UI',system-ui,-apple-system,sans-serif}" +
      ".zl-note{position:fixed;inset-inline:12px;bottom:12px;z-index:9999;max-width:520px;margin:0 auto;background:#fff;color:#2b1a55;border:1px solid #c9b8f5;border-radius:14px;padding:10px 14px;font:600 13px/1.5 Cairo,system-ui,sans-serif;box-shadow:0 8px 28px rgba(60,30,120,.25);display:flex;gap:10px;align-items:center}" +
      ".zl-note button{border:0;background:#4a2a8a;color:#fff;border-radius:8px;padding:6px 10px;font:700 12px Cairo,system-ui,sans-serif;cursor:pointer}";
    document.head.appendChild(s);
  }
  function ensureBtn() {
    var cfg = Z.cfg && Z.cfg();
    var on = !(cfg && cfg.enabled === false);
    if (document.body) document.documentElement.classList.add("zl-hasbtn");
    var b = document.getElementById("zl-btn");
    if (!on) { if (b) b.remove(); return; }
    /* مسار سريع: الزر في مكانه وبحالته الصحيحة فلا نلمس DOM (يوفّر إعادة حساب التخطيط) */
    if (b && b.parentNode && b.getAttribute("data-zl-l") === lang && b.isConnected && (b.parentNode.matches(".ztop .zw,#top .top-row") || b.classList.contains("zl-float"))) return;
    var host = document.querySelector(".ztop .zw");
    var before = host && host.querySelector(".zn-search");
    if (!host) { host = document.querySelector("#top .top-row"); before = host && host.querySelector(".srch-btn,#searchBox"); }
    var floatMode = false;
    if (!host && document.getElementById("app") && /\/games\//.test(location.pathname)) { host = document.body; before = null; floatMode = true; }
    if (!host) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement("button"); b.type = "button"; b.id = "zl-btn"; b.className = "zl-btn";
      b.addEventListener("click", function () { Z.set(lang === "en" ? "ar" : "en"); });
    }
    if (b.parentNode !== host) host.insertBefore(b, before && before.parentNode === host ? before : null);
    var en = lang === "en";
    b.textContent = en ? "العربية" : "English";
    b.setAttribute("lang", en ? "ar" : "en");
    b.setAttribute("aria-label", en ? "التبديل إلى العربية" : "Switch to English");
    b.setAttribute("data-zl-skip", "");
    b.classList.toggle("zl-float", floatMode);
    b.setAttribute("data-zl-l", lang);
  }

  /* ---------- التطبيق ---------- */
  function applyAll() {
    busy = true;
    try {
      if (lang === "en") { flipSheets(); walk(document.body || document.documentElement); doTitle(); flipInline(document); }
      else { revert(); unflip(); doTitle(); }
      setDir(lang); ensureBtn();
    } finally { busy = false; }
  }
  var raf = 0, dirtyRoots = new Set(), fullDirty = false;
  function schedule() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; flush(); }); }
  function flush() {
    if (lang !== "en" || !dict) { setDir(lang); ensureBtn(); dirtyRoots.clear(); fullDirty = false; return; }
    busy = true;
    try {
      flipSheets();
      if (fullDirty) { fullDirty = false; dirtyRoots.clear(); walk(document.body); }
      else { dirtyRoots.forEach(function (r) { if (r.isConnected || r.nodeType === 3 && r.parentNode) { walk(r); if (r.nodeType === 1) flipInline(r); } }); dirtyRoots.clear(); }
      doTitle(); setDir(lang); ensureBtn();
    } finally { busy = false; }
  }
  function observe() {
    var mo = new MutationObserver(function (list) {
      if (busy) return;
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === "childList") {
          for (var j = 0; j < m.addedNodes.length; j++) { var n = m.addedNodes[j]; if (n.nodeType === 1 || n.nodeType === 3) dirtyRoots.add(n); }
          if (m.target && m.target.nodeType === 1 && m.target.tagName === "HEAD") fullDirty = fullDirty || false;
        } else if (m.type === "characterData") { if (m.target.nodeType === 3) dirtyRoots.add(m.target); }
        else if (m.type === "attributes") {
          if (m.target === document.documentElement) { schedule(); continue; }
          if (m.attributeName === "style") dirtyRoots.add(m.target); else dirtyRoots.add(m.target);
        }
      }
      schedule();
    });
    mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["lang", "dir", "placeholder", "title", "aria-label", "alt", "style"] });
    document.addEventListener("load", function (e) { if (e.target && e.target.tagName === "LINK" && lang === "en") schedule(); }, true);
  }

  /* ---------- الإعدادات من لوحة الإدارة (محفوظة في الخادم) ---------- */
  Z.cfg = function () { try { var g = window.__zsite && window.__zsite.get && window.__zsite.get(); return (g && g.i18n) || null; } catch (e) { return null; } };
  function loadOver() {
    var c = Z.cfg(); over = {};
    if (c && c.over && typeof c.over === "object") Object.keys(c.over).forEach(function (k) { var v = c.over[k]; if (typeof v === "string") over[k] = v; });
  }
  function loadDict(cb) {
    if (dict) return cb();
    var done = false, fin = function (d) { if (done) return; done = true; dict = d || {}; cb(); };
    try {
      fetch(base + "i18n/en.json?v=13").then(function (r) { return r.ok ? r.json() : {}; }).then(fin, function () { fin({}); });
    } catch (e) { fin({}); }
    setTimeout(function () { fin({}); }, 4000);
  }


  /* ---------- إشعار «الترجمة قيد المراجعة» للصفحات غير المعتمدة ---------- */
  function pageKey() {
    var p = location.pathname.replace(/^.*?\/zad-store\//, "").replace(/^\/+/, "").replace(/index\.html$/, "");
    try { p = decodeURIComponent(p); } catch (e) {}
    return p;
  }
  Z.pageKey = pageKey;
  function noteSync() {
    var old = document.getElementById("zl-note");
    if (lang !== "en" || window.top !== window.self) { if (old) old.remove(); return; }
    var c = Z.cfg() || {}, ap = c.approved || {};
    if (c.enabled === false || ap[pageKey()]) { if (old) old.remove(); return; }
    var k = "zl-note-" + pageKey();
    try { if (sessionStorage.getItem(k)) return; } catch (e) {}
    if (old) return;
    var d = document.createElement("div"); d.id = "zl-note"; d.className = "zl-note"; d.setAttribute("data-zl-skip", ""); d.setAttribute("role", "status");
    d.innerHTML = "<span>The English version of this page is still under review. Some text may appear in its original Arabic.</span><button type=\"button\" aria-label=\"OK, dismiss notice\">OK</button>";
    d.querySelector("button").onclick = function () { try { sessionStorage.setItem(k, "1"); } catch (e) {} d.remove(); };
    document.body.appendChild(d);
  }
  document.addEventListener("zlang", noteSync);

  Z.lang = function () { return lang; };
  Z.set = function (l) {
    l = l === "en" ? "en" : "ar";
    if (l === lang && ready) return;
    store(KEY, l);
    var go = function () {
      lang = l; loadOver(); applyAll();
      document.documentElement.classList.remove("zl-pre");
      try { document.dispatchEvent(new CustomEvent("zlang", { detail: { lang: l } })); } catch (e) {}
    };
    if (l === "en") loadDict(go); else go();
  };
  /* معاينة من لوحة الإدارة: تطبّق ترجمات مسودة دون حفظ */
  Z.preview = function (o) { over = o || {}; if (lang === "en") { revert(); applyAll(); } };
  window.addEventListener("message", function (e) {
    if (e.source !== window.parent || e.origin !== location.origin) return;
    var d = e.data;
    if (d && d.zl === "lang") { Z.set(d.lang); if (d.over) Z.preview(d.over); }
  });

  function start() {
    css();
    lang = readLang();
    observe();
    var after = function () { if (lang === "en") { loadDict(function () { ready = true; loadOver(); applyAll(); document.documentElement.classList.remove("zl-pre"); try { document.dispatchEvent(new CustomEvent("zlang", { detail: { lang: "en" } })); } catch (e) {} noteSync(); }); } else { ready = true; setDir("ar"); ensureBtn(); document.documentElement.classList.remove("zl-pre"); } };
    var fin = function () { loadOver(); after(); };
    if (window.__zsite && window.__zsite.ready) { try { window.__zsite.ready.then(fin, fin); } catch (e) { fin(); } } else fin();
    /* الزر يظهر أيضاً بعد رسم الصفحة الرئيسية الديناميكية */
    var tries = 0, iv = setInterval(function () { ensureBtn(); if (ready) noteSync(); if (++tries > 24) clearInterval(iv); }, 500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
