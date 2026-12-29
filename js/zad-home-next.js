/* معاينة الرئيسية على المرجع الرسمي الجديد (صورة المالك + دليل الهوية). لا تظهر للزوار (LIVE=false): ?zn=1 يفعّلها و?zn=0 يوقفها. */
(function () {
  "use strict";
  var LIVE = false, on = LIVE, D = document, H = D.documentElement;
  try { var L = localStorage, q = location.search; if (/[?&]zn=1\b/.test(q)) L.setItem("zad-zn", "1"); if (/[?&]zn=0\b/.test(q)) L.removeItem("zad-zn"); on = LIVE || L.getItem("zad-zn") === "1"; } catch (e) { on = LIVE || /[?&]zn=1\b/.test(location.search); }
  if (!on) return;
  var BASE = "/zad-store/";
  try { BASE = new URL(D.currentScript.src).pathname.replace(/js\/zad-home-next\.js$/, ""); } catch (e) { /* */ }
  H.setAttribute("data-zn", "");
  var css = D.createElement("link"); css.rel = "stylesheet"; css.href = BASE + "css/zad-home-next.css?v=1"; css.setAttribute("blocking", "render"); D.head.appendChild(css);

  var CATS = [["subject/", "1f4da", "المواد"], ["games/", "1f3ae", "الألعاب"], ["activities/", "1f9e9", "الأنشطة"], ["live/", "1f3c6", "المسابقات"]];
  var NAV = [["", "الرئيسية", "home"], ["games/", "الألعاب", "blocks"], ["subject/", "المواد", "books"], ["live/", "المسابقات", "trophy"], ["achievements/", "إنجازاتي", "star"]];
  function img(src, w, cls) { return '<img src="' + BASE + src + '" alt="" width="' + w + '" height="' + w + '"' + (cls ? ' class="' + cls + '"' : "") + ' decoding="async">'; }

  function hero() {
    var h = D.querySelector("#view .zm-hero"); if (!h || h.querySelector(".zn-owl")) return;
    var hv = h.querySelector(".zm-hv"); if (!hv) return;
    hv.insertAdjacentHTML("beforeend", '<img class="zn-owl" src="' + BASE + 'images/owl/owl-welcome.webp" alt="" decoding="async">');
    h.insertAdjacentHTML("beforeend", '<svg class="zn-wave" viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10C70-6 130 30 220 20S340 2 400 8V34H0Z" fill="#4B1E91"/><path d="M0 18C70 2 130 37 220 27S340 10 400 16V34H0Z" fill="#fff"/></svg>');
  }
  function cats() {
    var top = D.querySelector("#view #sections"); if (!top || D.querySelector(".zn-cats")) return;
    var n = D.createElement("nav"); n.className = "zn-cats"; n.setAttribute("aria-label", "أقسام زاد");
    n.innerHTML = CATS.map(function (c) { return '<a href="' + BASE + c[0] + '">' + img("images/zad/" + c[1] + ".webp", 64) + "<b>" + c[2] + "</b></a>"; }).join("");
    top.parentNode.insertBefore(n, top);
  }
  function tabs() {
    var n = D.querySelector(".ztab"); if (!n || n.querySelectorAll("a").length === NAV.length + 1) { if (n) n.setAttribute("data-zn", "1"); return; }
    var more = n.querySelector("a[data-zmore]"); if (!more) return;
    n.setAttribute("data-zn", "1");
    var keep = more.outerHTML;
    n.innerHTML = NAV.map(function (t, i) { return '<a href="' + BASE + t[0] + '"' + (i ? "" : ' class="on" aria-current="page"') + "><b>" + img("images/ill/" + t[2] + ".svg", 26) + "</b><span>" + t[1] + "</span></a>"; }).join("") + keep;
  }
  /* «المسارات» تنتقل من الشريط إلى قائمة «المزيد» فلا يضيع الوصول إليها */
  function moreSheet() {
    var m = D.querySelector("#zmore nav"); if (!m || m.querySelector("[data-zn]")) return;
    m.insertAdjacentHTML("afterbegin", '<a data-zn href="' + BASE + 'paths/">المسارات التعليمية</a>');
  }
  function topNav() {
    var row = D.querySelector("#ztb .ztb-r1"); if (!row || row.querySelector(".zn-nav")) return;
    var logo = row.querySelector(".ztb-logo"); if (!logo) return;
    logo.insertAdjacentHTML("afterend", '<nav class="zn-nav" aria-label="التنقل الرئيسي">' + NAV.map(function (t, i) { return '<a href="' + BASE + t[0] + '"' + (i ? "" : ' aria-current="page"') + ">" + img("images/ill/" + t[2] + ".svg", 22) + "<span>" + t[1] + "</span></a>"; }).join("") + "</nav>");
  }
  function run() { hero(); cats(); tabs(); moreSheet(); topNav(); }
  function start() {
    run();
    var queued = false;
    new MutationObserver(function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; run(); }); }).observe(D.body, { childList: true, subtree: true });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
})();
