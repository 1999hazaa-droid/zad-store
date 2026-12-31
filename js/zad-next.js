/* المنصة على المرجع الرسمي الجديد (الرئيسية والألعاب وتحدي زاد والمواد والصفوف والأنشطة والمسارات والإنجازات). منشورة للزوار؛ للتراجع: LIVE=false ثم ارفع ?v=. */
(function () {
  "use strict";
  var LIVE = true, on = LIVE, D = document, H = D.documentElement;
  try { var L = localStorage, q = location.search; if (/[?&]zn=1\b/.test(q)) L.setItem("zad-zn", "1"); if (/[?&]zn=0\b/.test(q)) L.removeItem("zad-zn"); on = LIVE || L.getItem("zad-zn") === "1"; } catch (e) { on = LIVE || /[?&]zn=1\b/.test(location.search); }
  if (!on || H.hasAttribute("data-zn")) return;
  var BASE = "/zad-store/";
  try { BASE = new URL(D.currentScript.src).pathname.replace(/js\/zad-next\.js$/, ""); } catch (e) { /* */ }
  H.setAttribute("data-zn", "");
  var css = D.createElement("link"); css.rel = "stylesheet"; css.href = BASE + "css/zad-next.css?v=8"; css.setAttribute("blocking", "render"); D.head.appendChild(css);

  var CATS = [["subject/", "1f4da", "المواد"], ["games/", "1f3ae", "الألعاب"], ["activities/", "1f9e9", "الأنشطة"], ["live/", "1f3c6", "المسابقات"]];
  var NAV = [["", "الرئيسية", "home"], ["games/", "الألعاب", "blocks"], ["subject/", "المواد", "books"], ["live/", "المسابقات", "trophy"], ["achievements/", "إنجازاتي", "star"]];
  var PATH = location.pathname.replace(/index\.html$/, "").replace(BASE, "");
  var UNDER = { "games/": /^(games|free|adventures|my)\//, "subject/": /^(subject|grades?)\//, "live/": /^live\//, "achievements/": /^(achievements|portfolio)\// };
  function here(t) { return (t[0] ? UNDER[t[0]].test(PATH) : PATH === "") ? ' class="on" aria-current="page"' : ""; }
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
    n.innerHTML = NAV.map(function (t, i) { return '<a href="' + BASE + t[0] + '"' + here(t) + "><b>" + img("images/ill/" + t[2] + ".svg", 26) + "</b><span>" + t[1] + "</span></a>"; }).join("") + keep;
  }
  /* «المسارات» تنتقل من الشريط إلى قائمة «المزيد» فلا يضيع الوصول إليها */
  function moreSheet() {
    var m = D.querySelector("#zmore nav"); if (!m || m.querySelector("[data-zn]")) return;
    m.insertAdjacentHTML("afterbegin", '<a data-zn href="' + BASE + 'paths/">المسارات التعليمية</a>');
  }
  function topNav() {
    var row = D.querySelector("#ztb .ztb-r1"); if (!row || row.querySelector(".zn-nav")) return;
    var logo = row.querySelector(".ztb-logo"); if (!logo) return;
    logo.insertAdjacentHTML("afterend", '<nav class="zn-nav" aria-label="التنقل الرئيسي">' + NAV.map(function (t) { return '<a href="' + BASE + t[0] + '"' + here(t) + ">" + img("images/ill/" + t[2] + ".svg", 22) + "<span>" + t[1] + "</span></a>"; }).join("") + "</nav>");
  }
  /* زر البومة العائم يرتفع فوق أي زر رئيسي يقع تحته، فلا يغطيه */
  function dock() {
    var b = D.getElementById("zas-btn"); if (!b) return;
    var up = +b.getAttribute("data-up") || 0, r = b.getBoundingClientRect(), base = { left: r.left, right: r.right, top: r.top + up, bottom: r.bottom + up }, y = 0;
    var els = [].map.call(D.querySelectorAll(".zch-go,.zgc-play,.zgc-more,.zn-cats a,.h3hero button,.lvgo,.zst-go,#view .zm-card,main.zds-home .zds-btn,main.zds-home a.zds-card"), function (e) { return e.getBoundingClientRect(); }).filter(function (t) { return t.width; });
    for (var n = 0; n < 6; n++) {
      var hit = els.filter(function (t) { return t.left < base.right && t.right > base.left && t.top < base.bottom - y && t.bottom > base.top - y; })[0];
      if (!hit) break;
      y = base.bottom - hit.top + 8;
    }
    if (y > innerHeight / 2) y = 0;
    if (y !== up) { b.setAttribute("data-up", y); b.style.translate = "0 " + -y + "px"; }
  }
  var dq = false;
  function later() { if (dq) return; dq = true; setTimeout(function () { dq = false; dock(); }, 80); }
  /* شريط صفحة الألعاب: الأقسام الستة نفسها. أزراره الأصلية باقية (تُضاف الروابط في آخره ويرتبها CSS)،
     و«المسارات» تنتقل إلى «المزيد» وتضغط زرها الأصلي */
  function gameTabs() {
    var n = D.querySelector(".zhub .h3nav"); if (!n || n.querySelector("a[data-zn]")) return;
    n.setAttribute("data-zn", "");
    [NAV[0], NAV[2], NAV[3]].forEach(function (t) { n.insertAdjacentHTML("beforeend", '<a data-zn="' + t[2] + '" href="' + BASE + t[0] + '">' + img("images/ill/" + t[2] + ".svg", 22) + "<span>" + t[1] + "</span></a>"); });
    /* أيقونات الشريط نفسها المستعملة في بقية الصفحات (بدل الرموز الخطية) */
    [[1, "blocks"], [3, "star"], [4, "more"]].forEach(function (x) { var s = n.querySelector("button:nth-child(" + x[0] + ") svg"); if (s) s.outerHTML = img("images/ill/" + x[1] + ".svg", 22); });
    var more = D.querySelector('.zhub .h3sheet [data-s="more"]'), path = n.querySelector("button:nth-child(2)");
    if (!more || !path) return;
    var b = D.createElement("button"); b.type = "button"; b.className = "h3r zn-path";
    b.innerHTML = img("images/ill/map.svg", 40) + "<span><b>المسارات التعليمية</b></span>";
    b.onclick = function () { D.querySelector(".zhub .h3sheet").hidden = true; path.click(); };
    more.insertBefore(b, more.firstChild);
  }
  function run() { gameTabs(); hero(); cats(); tabs(); moreSheet(); topNav(); later(); }
  function start() {
    run();
    addEventListener("scroll", later, { passive: true }); addEventListener("resize", later); addEventListener("load", later);
    var queued = false;
    new MutationObserver(function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; run(); }); }).observe(D.body, { childList: true, subtree: true });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
})();
