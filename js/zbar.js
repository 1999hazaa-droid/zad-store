/* الشريط العلوي الموحّد لكل صفحات زاد (css/zbar.css). ?ztb=0 يعيد الرؤوس السابقة في متصفح واحد.
   لا يغيّر أي وظيفة: أزراره تضغط أزرار الصفحة الأصلية (الصوت، الموسيقى، الرجوع، القائمة). */
(function () {
  "use strict";
  var LIVE = true, on = LIVE;
  try { var m = location.search.match(/[?&]ztb=([01])/); if (m) sessionStorage.setItem("ztb", m[1]); var v = sessionStorage.getItem("ztb"); if (v !== null) on = v === "1"; } catch (e) { /* */ }
  if (!on || window.__zbar) return;
  window.__zbar = 1;
  var D = document, H = D.documentElement, BASE = "/";
  try { BASE = new URL(D.currentScript.src).pathname.replace(/js\/zbar\.js$/, ""); } catch (e) { /* */ }
  var PATH = location.pathname.replace(/index\.html$/, "");
  var REL = PATH.indexOf(BASE) === 0 ? PATH.slice(BASE.length) : PATH.replace(/^\//, "");
  if (/^(manage|maint)\/|^admin|^upload-files|^learn\/admin\/|^games\/(identity|status)/.test(REL)) return;
  var GAMES = REL === "games/";
  var INGAMES = /^games\//.test(REL); /* زرا الصوت والموسيقى يظهران داخل قسم الألعاب فقط */

  H.classList.add("ztb-on");
  var l = D.createElement("link"); l.rel = "stylesheet"; l.href = BASE + "css/zbar.css?v=5"; l.setAttribute("blocking", "render"); D.head.appendChild(l);

  /* لون أعلى الشاشة (شريط حالة الآيفون) بلون الشريط نفسه، فلا تظهر طبقة فاتحة ضبابية فوقه */
  var tc = D.querySelector('meta[name="theme-color"]') || D.head.appendChild(D.createElement("meta"));
  tc.name = "theme-color"; tc.content = "#2a0e66";

  var $ = function (s, r) { return (r || D).querySelector(s); };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* */ } }

  /* خارج صفحة الألعاب: إيقاف الصوت يسكت صوت الجهاز والمقاطع الصوتية */
  if (!GAMES) {
    var sp = window.speechSynthesis;
    if (sp && sp.speak) { var speak = sp.speak.bind(sp); try { sp.speak = function (u) { if (get("hg_vmute") !== "1") speak(u); }; } catch (e) { /* */ } }
    var play = window.HTMLMediaElement && HTMLMediaElement.prototype.play;
    if (play) HTMLMediaElement.prototype.play = function () { if (this.tagName === "AUDIO" && get("hg_vmute") === "1") this.muted = true; return play.apply(this, arguments); };
  }

  function svg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>"; }
  var IC = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    sound: '<path d="M4 9.5v5h3.6L12 18.6V5.4L7.6 9.5z"/><path d="M15.2 9.2a3.8 3.8 0 0 1 0 5.6M17.6 6.8a7.2 7.2 0 0 1 0 10.4"/>',
    music: '<path d="M9 17.2V6.4l10.2-2.3v10.8"/><circle cx="6.6" cy="17.4" r="2.4"/><circle cx="16.8" cy="15" r="2.4"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-5 7-5s6 1 7 5"/>',
    back: '<path d="m9 6 6 6-6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>'
  };

  var bar, searchBox, lastW = 0;
  function btn(cls, label, icon) { return '<button type="button" class="ztb-b ' + cls + '" aria-label="' + label + '" title="' + label + '">' + svg(IC[icon]) + "</button>"; }

  function kid() {
    var id = get("hg_cur"); if (!id) return null;
    try {
      var k = JSON.parse(get("hg_kid:" + id) || "null"); if (!k) return null;
      var g = ["", "الأول", "الثاني", "الثالث", "الرابع"][k.grade || 0];
      var a = k.age ? (k.age === 1 ? "سنة" : k.age === 2 ? "سنتين" : k.age + " سنوات") : "";
      return { n: k.n || k.name || "", ch: /^(boy|girl1|girl2)$/.test(k.ch) ? k.ch : "", s: g ? "ألعاب الصف " + g : a ? "ألعاب عمر " + a : "" };
    } catch (e) { return null; }
  }

  function flags() {
    [["ztb-snd", "hg_vmute", "صوت بومة زاد والأصوات"], ["ztb-mus", "hg_mute", "الموسيقى"]].forEach(function (x) {
      var b = $("." + x[0], bar), off = get(x[1]) === "1";
      if (b.classList.contains("off") !== off) b.classList.toggle("off", off);
      b.setAttribute("aria-pressed", off ? "false" : "true");
    });
  }
  function toggle(orig, key) {
    var o = $(orig);
    if (GAMES && o) o.click(); else set(key, get(key) === "1" ? "0" : "1");
    flags();
  }

  /* البحث */
  function closeSearch() {
    var hubQ = $(".zhub .zcx .zcq");
    if (hubQ) {
      if (hubQ.value) { hubQ.value = ""; hubQ.dispatchEvent(new Event("input", { bubbles: true })); }
      [].forEach.call(D.querySelectorAll(".zhub .zcx select"), function (s) { if (s.selectedIndex > 0) { s.selectedIndex = 0; s.dispatchEvent(new Event("change", { bubbles: true })); } });
    }
    H.classList.remove("ztb-so"); searchBox.hidden = true;
    $(".ztb-src", bar).setAttribute("aria-expanded", "false");
  }
  function openSearch() {
    if (H.classList.contains("ztb-so")) return closeSearch();
    H.classList.add("ztb-so"); searchBox.hidden = false;
    $(".ztb-src", bar).setAttribute("aria-expanded", "true");
    var hubQ = $(".zhub .zcx .zcq");
    searchBox.classList.toggle("hub", !!hubQ);
    var q = hubQ || $("input", searchBox);
    scrollTo(0, 0); q.focus({ preventScroll: true });
  }

  function back() {
    var b = $("#zcback");
    if (!b || !$(".zhub.h3cat")) b = $("#app .top #back, #app .bar #back, #app .top #zhome, #zbk button");
    if (b) b.click();
    else if (history.length > 1 && D.referrer.indexOf(location.origin) === 0) history.back();
    else location.href = BASE;
  }

  function build() {
    var store = !!$("header.top .top-row");
    bar = D.createElement("div"); bar.id = "ztb"; bar.dir = "rtl"; if (store) bar.className = "store";
    bar.innerHTML = '<div class="ztb-in"><div class="ztb-r1">' +
      (store ? btn("ztb-menu", "القائمة", "menu") : "") +
      '<a class="ztb-logo" href="' + BASE + '" aria-label="منصة زاد التعليمية — الرئيسية"><img src="' + BASE + 'images/logo-zad-s.png" alt="زاد" width="42" height="42"><b class="ztb-name">منصة زاد <span>التعليمية</span></b></a>' +
      '<b class="ztb-title"></b>' +
      btn("ztb-src", "البحث", "search") + btn("ztb-snd", "الصوت", "sound") + btn("ztb-mus", "الموسيقى", "music") +
      btn("ztb-me", "الملف الشخصي", "user") +
      '<button type="button" class="ztb-b ztb-back" aria-label="رجوع" title="رجوع">' + svg(IC.back) + "<span>رجوع</span></button>" +
      '</div><div class="ztb-r2" hidden><div><b></b><span></span></div></div>' +
      '<form class="ztb-search" role="search" hidden><input type="search" name="q" enterkeyhint="search" autocomplete="off" placeholder="ابحث في زاد" aria-label="البحث">' +
      '<button type="submit" class="ztb-go">بحث وتصفية</button><button type="button" class="ztb-x">' + svg(IC.x) + "<span>إغلاق</span></button></form></div>";
    searchBox = $(".ztb-search", bar);
    $(".ztb-src", bar).onclick = openSearch;
    $(".ztb-x", bar).onclick = closeSearch;
    searchBox.onsubmit = function (e) { e.preventDefault(); location.href = BASE + (store ? "search/" : "find/") + "?q=" + encodeURIComponent($("input", searchBox).value.trim()); };
    $(".ztb-snd", bar).onclick = function () { toggle("#vmute", "hg_vmute"); };
    $(".ztb-mus", bar).onclick = function () { toggle("#mute", "hg_mute"); };
    $(".ztb-back", bar).onclick = back;
    $(".ztb-me", bar).onclick = function () { location.href = BASE + "games/#profile"; if (GAMES) location.reload(); };
    var mn = $(".ztb-menu", bar); if (mn) mn.onclick = function () { var o = $("#menuBtn"); o && o.click(); };
    $(".ztb-back", bar).hidden = REL === "";
    $(".ztb-snd", bar).hidden = $(".ztb-mus", bar).hidden = !INGAMES;
    D.body.insertBefore(bar, D.body.firstChild);
    if (!$("#zsb")) { var cap = D.createElement("div"); cap.id = "ztb-cap"; cap.setAttribute("aria-hidden", "true"); D.body.appendChild(cap); }
    flags(); sync(); fit();
    var queued = false;
    new MutationObserver(function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; sync(); }); })
      .observe(D.body, { childList: true, subtree: true, characterData: true });
    addEventListener("resize", fit);
    addEventListener("load", fit);
    addEventListener("storage", function () { flags(); sync(); });
    addEventListener("pageshow", function () { flags(); sync(); });
  }

  /* الشريط بعرض الشاشة حتى لو كان لـ body حشوة أو عرض محدود */
  function fit() {
    lastW = H.clientWidth;
    var s = bar.style; s.marginLeft = s.marginRight = s.marginTop = "0px"; s.width = "auto";
    var r = bar.getBoundingClientRect(), w = H.clientWidth, top = r.top + scrollY;
    s.width = w + "px";
    r = bar.getBoundingClientRect();
    s.marginLeft = -r.left + "px";
    s.marginRight = "0px";
    r = bar.getBoundingClientRect();
    if (Math.abs(r.left) > 1) s.marginLeft = (parseFloat(s.marginLeft) - r.left) + "px";
    if (top > 0 && top < 40) s.marginTop = -top + "px";
  }

  function text(e, t) { if (e && e.textContent !== t) e.textContent = t; }
  function show(e, yes) { if (e && e.hidden === yes) e.hidden = !yes; }
  function sync() {
    if (H.clientWidth !== lastW) fit(); /* ظهور شريط التمرير يغيّر العرض */
    var title = $("#app .bar .title"), playing = !!(title && $("#stage"));
    show($(".ztb-src", bar), !playing); show($(".ztb-me", bar), !playing);
    text($(".ztb-title", bar), playing ? title.textContent : "");
    bar.classList.toggle("play", playing);
    var logo = $(".ztb-logo", bar); if (playing) logo.removeAttribute("href"); else if (!logo.getAttribute("href")) logo.setAttribute("href", BASE);
    var gb = $("#app .bar");
    if (gb) gb.classList.toggle("ztb-empty", ![].some.call(gb.children, function (c) { return !c.matches("#back,.title,.zdock,#vmute,#mute") && !c.hidden; }));
    var k = kid(), who = $(".zhub .h3who b"), r2 = $(".ztb-r2", bar);
    var name = who && who.textContent ? who.textContent : k && k.n ? "أهلًا يا " + k.n : "";
    var sub = ($(".zhub .h3who span") || {}).textContent || (k && k.s) || "";
    /* الترحيب لا يظهر في الصفحة الرئيسية، وفي قسم الألعاب يظهر داخل بطاقة وبجانبه صورة الطفل */
    /* في رئيسية الألعاب تنتقل العبارة إلى بطاقة الطفل تحت الشريط (games/home2.js) */
    show(r2, !playing && !!name && !$("#view .zm-hero") && !$(".zhub:not(.h3cat) .h3kid:not([hidden])"));
    text($("b", r2), name); text($("span", r2), sub);
    var av = $("img", r2), ch = INGAMES && k && k.ch;
    r2.classList.toggle("ztb-kidcard", !!ch);
    if (ch) {
      if (!av) { av = D.createElement("img"); av.alt = ""; av.width = av.height = 60; r2.insertBefore(av, r2.firstChild); }
      var src = BASE + "games/chars/" + ch + "-160.png";
      if (av.getAttribute("src") !== src) av.setAttribute("src", src);
    } else if (av) av.remove();
    var h = $("header.ztop");
    if (h) { var nav = $("nav", h), seen = !!(nav && nav.getClientRects().length); h.classList.toggle("ztb-none", !seen && innerWidth < 900); }
    var t = $("header.top");
    if (t) t.classList.toggle("ztb-none", ![].some.call(t.querySelectorAll(".top-row>*,.bars>*"), function (e) { return !e.hidden && getComputedStyle(e).display !== "none" && (e.textContent.trim() || e.children.length); }));
    if (H.classList.contains("ztb-so") && playing) closeSearch();
    flags();
  }

  if (D.body) build(); else D.addEventListener("DOMContentLoaded", build);
})();
