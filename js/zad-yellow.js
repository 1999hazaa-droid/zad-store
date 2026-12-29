/* معاينة الرئيسية بالهوية الصفراء. لا تظهر للزوار (LIVE=false): ?zy=1 يفعّلها في هذا المتصفح و?zy=0 يوقفها. */
(function () {
  "use strict";
  var LIVE = false, on = LIVE, D = document, L;
  try { L = localStorage; var q = location.search; if (/[?&]zy=1\b/.test(q)) L.setItem("zad-zy", "1"); if (/[?&]zy=0\b/.test(q)) L.removeItem("zad-zy"); on = LIVE || L.getItem("zad-zy") === "1"; } catch (e) { on = LIVE || /[?&]zy=1\b/.test(location.search); }
  if (!on) return;
  var src = D.currentScript.src, BASE = new URL(src).pathname.replace(/js\/zad-yellow\.js$/, "");
  D.documentElement.setAttribute("data-zy", "");
  var css = D.createElement("link"); css.rel = "stylesheet"; css.href = BASE + "css/zad-yellow.css?v=2"; D.head.appendChild(css);

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function read(k) { try { var o = JSON.parse(L.getItem(k) || "null"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
  function sum(a) { return a.reduce(function (t, v) { return t + (+v || 0); }, 0); }
  /* نفس حساب games/games.js (الدالتان ot و zls) ورتبه (ne): قراءة فقط */
  var RANKS = [["مبتدئ", 0], ["مستكشف", 6], ["متعلّم", 15], ["نشيط", 30], ["ماهر", 50], ["مبدع", 75], ["نجم", 105], ["بطل", 140], ["خبير", 180], ["أسطورة", 225]];
  function kid() {
    var n = ""; try { n = L.getItem("hg_cur") || ""; } catch (e) {}
    if (!n) return { name: "", stars: 0 };
    var k = function (x) { return read(x + ":" + n); };
    var lv = Object.values(k("hg_lv")).reduce(function (t, v) { return t + (Array.isArray(v) ? sum(v) : 0); }, 0);
    var stars = sum(Object.values(k("hg_prog"))) + (+k("hg_daily").done || 0) * 3 + lv + 5 * Object.keys(k("hg_wk")).length + 3 * Object.keys(k("hg_adv")).length + 2 * Object.keys(k("hg_real")).length;
    return { name: n, stars: stars };
  }
  function level(s) {
    var i = 0; RANKS.forEach(function (r, x) { if (s >= r[1]) i = x; });
    var nx = RANKS[i + 1];
    return { t: RANKS[i][0], p: nx ? Math.round((s - RANKS[i][1]) * 100 / (nx[1] - RANKS[i][1])) : 100 };
  }
  var STAR = '<span class="zy-st" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/></svg></span>';
  function meter(k, lv) { return '<span class="zy-bar" role="img" aria-label="' + lv.p + '%"><i style="width:' + lv.p + '%"></i></span>'; }
  function stats(cls) {
    var k = kid(), lv = level(k.stars), inner;
    if (cls === "zy-hi") {
      inner = '<h2>👋 ' + (k.name ? "مرحبًا يا " + esc(k.name) + "!" : "مرحبًا يا بطل!") + "</h2>" +
        (k.name ? '<span class="zy-row">' + STAR + "<b>" + k.stars + "</b>" + meter(k, lv) + "</span>" : '<span class="zy-none">ابدأ اللعب لتجمع النجوم</span>');
      return '<a class="zy-hi" href="' + BASE + (k.name ? "games/#ach" : "games/#start") + '">' + inner + "</a>";
    }
    inner = STAR + "<b>مستواي" + (k.name ? ": " + lv.t : "") + "</b>" +
      (k.name ? meter(k, lv) + "<small>النجوم: " + k.stars + "</small>" : "<small>ابدأ اللعب لتجمع النجوم</small>");
    return '<a class="zy-lvl" href="' + BASE + (k.name ? "games/#ach" : "games/#start") + '">' + inner + "</a>";
  }
  var CARDS = [["subject/", "y_books.webp", "المواد", "a"], ["games/#start", "y_gamepad.svg", "الألعاب", "b"], ["activities/", "1f9e9.webp", "الأنشطة", "a"], ["live/", "1f3c6.webp", "المسابقات", "b"]];
  function img(p, cls, w, h) { return '<img class="' + cls + '" src="' + BASE + p + '" alt="" width="' + w + '" height="' + h + '" decoding="async">'; }

  function home() {
    var view = D.getElementById("view"), hero = view && view.querySelector(".zm-hero");
    if (!hero || view.querySelector(".zy-home")) return;
    D.documentElement.setAttribute("data-zy-home", "");
    var box = D.createElement("div"); box.className = "zy-home";
    box.innerHTML =
      '<section class="zy-hero" aria-labelledby="zy-h1"><div class="zy-wrap zy-hg">' +
      img("images/owl/owl-welcome.webp", "zy-owl", 400, 400) +
      '<div class="zy-tt"><h1 id="zy-h1">زاد التعليمية</h1><p>زادك للتعلّم</p></div>' +
      '<div class="zy-kids" aria-hidden="true">' + img("games/chars/poses/boy-welcome-320.png", "", 168, 320) + img("games/chars/poses/girl1-welcome-320.png", "", 161, 320) + "</div>" +
      '<i class="zy-s s1"></i><i class="zy-s s2"></i><i class="zy-s s3"></i></div>' +
      '<svg class="zy-wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path class="v" d="M0 90V20C220 0 420 62 720 62s520-30 720-18v46z"/><path class="w" d="M0 90V38C220 18 430 78 730 76s520-34 710-20v34z"/></svg></section>' +
      '<section class="zy-body"><div class="zy-wrap">' + stats("zy-hi") +
      '<h2 class="zy-h2">' + img("images/zad/y_gamepad.svg", "", 26, 26) + "استكشف زاد</h2>" +
      '<div class="zy-cards">' + CARDS.map(function (c) { return '<a class="zy-c ' + c[3] + '" href="' + BASE + c[0] + '">' + img("images/zad/" + c[1], "", 96, 96) + "<b>" + c[2] + "</b></a>"; }).join("") + stats("zy-lvl") + "</div></div></section>";
    view.insertBefore(box, view.firstChild);
  }
  /* الشريط العلوي الظاهر هو #ztb (js/zbar.js): نضيف التنقّل داخله، وزر الملف الشخصي موجود فيه أصلًا */
  function header() {
    var row = D.querySelector("#ztb .ztb-r1"); if (!row || row.querySelector(".zy-nav") || !D.querySelector(".zy-home")) return;
    var nav = D.createElement("nav"); nav.className = "zy-nav"; nav.setAttribute("aria-label", "أقسام زاد");
    nav.innerHTML = [["", "الرئيسية"], ["games/", "الألعاب"], ["subject/", "المواد"], ["live/", "المسابقات"], ["achievements/", "إنجازاتي"]]
      .map(function (x, i) { return '<a href="' + BASE + x[0] + '"' + (i ? "" : ' class="on" aria-current="page"') + ">" + x[1] + "</a>"; }).join("");
    row.insertBefore(nav, row.querySelector(".ztb-title"));
  }
  function start() {
    var v = D.getElementById("view"); if (!v) return;
    home(); header(); new MutationObserver(function () { home(); header(); }).observe(D.body, { childList: true, subtree: true });
    var t = D.querySelector('meta[name="theme-color"]'); if (t && v.querySelector(".zy-home")) t.content = "#FFC700";
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
})();
