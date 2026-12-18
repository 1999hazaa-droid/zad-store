/* زاد التعليمية — المكوّنات المشتركة لنظام التصميم الموحّد (تعمل فقط عندما يحمل <html> السمة data-zx).
   - صفحات المتجر والرئيسية (data-zf=s): الشريط السفلي للجوال + زر بحث صغير يفتح خانة بحث المتجر.
   - صفحات zad-ui (data-zf=z): التذييل الموحّد (نفس روابط تذييل الرئيسية).
   - كل الصفحات: طيّ القوائم الطويلة details.zx-more تحت «المزيد».
   لا يغيّر أي وظيفة أو بيانات؛ النصوص تُترجم تلقائيًا عبر js/zlang.js. */
(function () {
  "use strict";
  var D = document, H = D.documentElement;
  if (!H.hasAttribute("data-zx") || window.__zshell) return;
  window.__zshell = 1;
  var BASE = "/zad-store/";
  try { BASE = new URL(D.currentScript.src).pathname.replace(/js\/zshell\.js$/, ""); } catch (e) { /* */ }
  var FAM = H.getAttribute("data-zf") || "";
  var PATH = location.pathname.replace(/index\.html$/, "");
  var REL = PATH.indexOf(BASE) === 0 ? PATH.slice(BASE.length) : PATH.replace(/^\//, "");

  function el(tag, attrs, html) { var e = D.createElement(tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }

  var TABS = [
    ["", "home.svg", "الرئيسية", /^$/],
    ["free/", "blocks.svg", "ألعاب", /^(free|games|adventures|paths|my)\//],
    ["library/", "books.svg", "المكتبة", /^(library|stories|cards|activities|media|guides|wiki|experiments|arts|language|values|explore|life|digital|ready|songs|videos|bank|projects|dict|summaries|packs)\//],
    ["learning-files/", "notebook.svg", "الملفات", /^(learning-files|c|p|d|cart|checkout|done|fav|shipping|custom)\//],
    ["tests/", "target.svg", "اختبارات", /^(tests|quizzes|eval|skp|review)\//],
    ["learn/", "star.svg", "تعلّم", /^learn\//]
  ];

  function tabBar() {
    if (D.querySelector(".ztab")) return;
    var hit = -1;
    TABS.forEach(function (t, i) { if (hit < 0 && t[3].test(REL)) hit = i; });
    var n = el("nav", { "class": "ztab", id: "zshell-tab", "aria-label": "التنقل السفلي" });
    n.innerHTML = TABS.map(function (t, i) {
      return '<a href="' + BASE + t[0] + '"' + (i === hit ? ' class="on" aria-current="page"' : "") + '><b><img src="' + BASE + "images/ill/" + t[1] + '" alt="" width="26" height="26"></b>' + t[2] + "</a>";
    }).join("");
    D.body.appendChild(n);
  }

  function searchToggle() {
    var row = D.querySelector(".top-row");
    if (!row || row.querySelector(".srch-btn,.zx-srch")) return;
    var box = row.querySelector(".search");
    if (!box) return;
    var b = el("button", { type: "button", "class": "icon-btn zx-srch", "aria-label": "بحث", "aria-expanded": "false" },
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>');
    b.addEventListener("click", function () {
      var open = row.classList.toggle("zx-so");
      b.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) { var i = box.querySelector("input"); if (i) i.focus(); }
    });
    row.appendChild(b);
  }

  function footer() {
    if (D.querySelector("footer,.zfoot,#footer,.zsf")) return;
    var L1 = [["free/", "الألعاب المجانية"], ["grades/", "اختر صفك"], ["library/", "المكتبة التعليمية"], ["learning-files/", "الملفات التعليمية"], ["tests/", "الاختبارات والتقييمات"], ["learn/", "تعلّم والعب مع زوزو"]];
    var L2 = [["about/", "عن زاد التعليمية"], ["help/", "المساعدة والملاحظات"], ["updates/", "تحديثات زاد"], ["privacy/", "سياسة الخصوصية"], ["terms/", "شروط الاستخدام"]];
    function ul(a) { return "<ul>" + a.map(function (x) { return '<li><a href="' + BASE + x[0] + '">' + x[1] + "</a></li>"; }).join("") + "</ul>"; }
    var f = el("footer", { "class": "zsf", id: "zsf" },
      '<div class="zsf-in"><div class="zsf-b"><img src="' + BASE + 'images/logo-zad-s.png" alt="" width="34" height="34"><div><b>منصة زاد التعليمية</b><small>منصة تعليمية للأطفال من سنة إلى الصف الرابع.</small></div></div>' +
      '<nav class="zsf-c" aria-label="روابط المنصة"><div><h3>تعلّم مع زاد</h3>' + ul(L1) + '</div><div><h3>عن المنصة</h3>' + ul(L2).replace("</ul>", '<li><a href="https://wa.me/96877058066" rel="noopener">التواصل معنا</a></li></ul>') + "</div></nav>" +
      '<p class="zsf-x">© ' + new Date().getFullYear() + " منصة زاد التعليمية – جميع الحقوق محفوظة.</p></div>");
    var tab = D.querySelector(".ztab");
    if (tab && tab.parentNode === D.body) D.body.insertBefore(f, tab); else D.body.appendChild(f);
  }

  function collapse() {
    [].forEach.call(D.querySelectorAll("details.zx-more[open]"), function (d) { if (!d.dataset.zxDone) { d.dataset.zxDone = "1"; d.removeAttribute("open"); } });
  }

  function run() {
    try {
      if (FAM === "s") { tabBar(); searchToggle(); }
      if (FAM === "z") footer();
      collapse();
    } catch (e) { /* لا نعطّل الصفحة أبدًا */ }
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", run); else run();
  /* صفحات المتجر تبني الشريط العلوي بعد التحميل أحيانًا */
  if (FAM === "s") setTimeout(run, 1200);
})();
