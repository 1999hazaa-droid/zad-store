/* زاد التعليمية — المكوّنات المشتركة لنظام التصميم الموحّد (تعمل فقط عندما يحمل <html> السمة data-zx).
   - صفحات المتجر والرئيسية (data-zf=s): الشريط السفلي للجوال + زر بحث صغير يفتح خانة بحث المتجر.
   - صفحات zad-ui (data-zf=z): التذييل الموحّد (نفس روابط تذييل الرئيسية).
   - كل الصفحات: طيّ القوائم الطويلة details.zx-more تحت «المزيد».
   لا يغيّر أي وظيفة أو بيانات. */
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

  /* الأقسام المغلقة (js/zsections.js) لا تُعرض: لا في الشريط ولا في «المزيد» ولا في التذييل. تعود وحدها عند فتحها. */
  function open(path) { return !(window.ZOFF && window.ZOFF.url(BASE + path)); }
  var TABS = [
    ["", "home.svg", "الرئيسية", /^$/],
    ["games/", "blocks.svg", "الألعاب", /^(free|games|adventures|my)\//],
    ["paths/", "map.svg", "المسارات", /^(paths|series)\//],
    ["achievements/", "trophy.svg", "الإنجازات", /^(achievements|portfolio)\//],
    ["help/", "more.svg", "المزيد", /^(about|help|privacy|terms|updates)\//]
  ];
  var MORE = TABS.length - 1;
  var MORE_LINKS = [["library/", "المكتبة التعليمية"], ["learning-files/", "الملفات التعليمية"], ["tests/", "الاختبارات"], ["about/", "عن زاد"], ["https://wa.me/96877058066", "تواصل معنا"], ["help/", "المساعدة"], ["privacy/", "سياسة الخصوصية"], ["terms/", "شروط الاستخدام"]];

  function tabLinks(hit) {
    return TABS.map(function (t, i) {
      return '<a href="' + BASE + t[0] + '"' + (i === MORE ? ' data-zmore aria-haspopup="dialog" aria-expanded="false"' : "") + (i === hit ? ' class="on" aria-current="page"' : "") + '><b><img src="' + BASE + "images/ill/" + t[1] + '" alt="" width="26" height="26"></b><span>' + t[2] + "</span></a>";
    }).join("");
  }

  /* لوحة «المزيد»: تفتح فوق الشريط، وتُغلق بالضغط خارجها أو بزر Esc */
  function moreSheet(btn) {
    var old = D.getElementById("zmore");
    function close() { var m = D.getElementById("zmore"); if (m) m.remove(); btn.setAttribute("aria-expanded", "false"); D.removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") { close(); btn.focus(); } }
    if (old) { close(); return; }
    var links = MORE_LINKS.filter(function (x) { return /^https:/.test(x[0]) || open(x[0]); }).map(function (x) {
      var out = /^https:/.test(x[0]);
      return '<a href="' + (out ? x[0] : BASE + x[0]) + '"' + (out ? ' target="_blank" rel="noopener"' : "") + ">" + x[1] + "</a>";
    }).join("");
    var m = el("div", { id: "zmore", "class": "zmore" }, '<div class="zmore-p" role="dialog" aria-label="المزيد"><h2>المزيد</h2><nav>' + links + "</nav></div>");
    m.addEventListener("click", function (e) { if (e.target === m) close(); });
    D.body.appendChild(m);
    btn.setAttribute("aria-expanded", "true");
    D.addEventListener("keydown", esc);
    var first = m.querySelector("a"); if (first) first.focus({ preventScroll: true });
  }
  D.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".ztab a[data-zmore]") : null;
    if (!b) return;
    e.preventDefault(); moreSheet(b);
  });

  /* الشريط السفلي: نبنيه إن لم يكن في الصفحة. وإن كان مكتوبًا في الصفحة نفسها نتركه كما هو إذا كان بالأقسام الستة
     ورسوماتها، وإلا (نسخ قديمة بالرموز أو بأقسام ناقصة) نستبدل محتواه بالأقسام الستة نفسها وروابطها. */
  function tabBar() {
    var hit = -1;
    TABS.forEach(function (t, i) { if (hit < 0 && t[3].test(REL)) hit = i; });
    var n = D.querySelector(".ztab");
    if (n) {
      var a = n.querySelectorAll("a"), ok = a.length === TABS.length;
      for (var i = 0; ok && i < a.length; i++) if (!a[i].querySelector("img") || !a[i].querySelector("span") || a[i].textContent.trim() !== TABS[i][2]) ok = false;
      if (!ok) {
        var was = n.querySelector("a.on,a[aria-current=page]"), wl = was ? was.textContent.trim() : "";
        TABS.forEach(function (t, j) { if (t[2] === wl) hit = j; });
        n.innerHTML = tabLinks(hit);
      }
      else if (hit >= 0 && !n.querySelector("a.on,a[aria-current=page]")) { a[hit].classList.add("on"); a[hit].setAttribute("aria-current", "page"); }
      if (!n.getAttribute("aria-label")) n.setAttribute("aria-label", "التنقل السفلي");
      return;
    }
    n = el("nav", { "class": "ztab", id: "zshell-tab", "aria-label": "التنقل السفلي" });
    n.innerHTML = tabLinks(hit);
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

  /* التذييل المختصر (zfo): FOOT_LIVE يفعّله للجميع؛ ?zfo=1 يفعّله في هذا المتصفح للمعاينة و?zfo=0 يوقفه.
     نفس التذييل يبنيه js/views.js (a.footer) في صفحات المتجر والرئيسية. */
  var FOOT_LIVE = true, FOOT_NEW = FOOT_LIVE;
  try { if (/[?&]zfo=1\b/.test(location.search)) localStorage.setItem("zad-zfo", "1"); if (/[?&]zfo=0\b/.test(location.search)) localStorage.removeItem("zad-zfo"); FOOT_NEW = FOOT_LIVE || localStorage.getItem("zad-zfo") === "1"; } catch (x) { /* */ }
  var FL = [["", "الرئيسية", /^$/], ["games/", "الألعاب", /^(games|free)\//], ["paths/", "المسارات", /^paths\//], ["achievements/", "الإنجازات", /^achievements\//], ["library/", "المكتبة", /^library\//], ["tests/", "الاختبارات", /^tests\//]];
  var FS = [["about/", "عن زاد"], ["https://wa.me/96877058066", "تواصل معنا"], ["privacy/", "الخصوصية"], ["terms/", "الشروط"]];
  function footerNew() {
    var nav = FL.filter(function (x) { return open(x[0]); }).map(function (x) { return '<a href="' + BASE + x[0] + '"' + (x[2].test(REL) ? ' aria-current="page"' : "") + ">" + x[1] + "</a>"; }).join("");
    var sm = FS.map(function (x) { return /^https:/.test(x[0]) ? '<a href="' + x[0] + '" target="_blank" rel="noopener">' + x[1] + "</a>" : '<a href="' + BASE + x[0] + '">' + x[1] + "</a>"; }).join("");
    return '<div class="zfo"><a class="zfo-b" href="' + BASE + '"><img src="' + BASE + 'images/logo-zad-s.png" alt="" width="44" height="44" loading="lazy" decoding="async"><span><b>منصة زاد التعليمية</b><small>نتعلّم ونكتشف ونستمتع</small></span></a>' +
      '<nav class="zfo-n" aria-label="روابط المنصة">' + nav + '</nav><nav class="zfo-s" aria-label="عن المنصة">' + sm + "</nav>" +
      '<p class="zfo-x">© ' + new Date().getFullYear() + " منصة زاد التعليمية – جميع الحقوق محفوظة.</p></div>";
  }

  function footer() {
    if (D.querySelector("footer,.zfoot,#footer,.zsf")) return;
    if (FOOT_NEW) {
      var fn = el("footer", { "class": "zsf", id: "zsf" }, footerNew());
      var tb = D.querySelector(".ztab");
      if (tb && tb.parentNode === D.body) D.body.insertBefore(fn, tb); else D.body.appendChild(fn);
      return;
    }
    var L1 = [["free/", "الألعاب المجانية"], ["grades/", "اختر صفك"], ["library/", "المكتبة التعليمية"], ["learning-files/", "الملفات التعليمية"], ["tests/", "الاختبارات والتقييمات"], ["learn/", "تعلّم والعب مع بومة زاد"]];
    var L2 = [["about/", "عن زاد التعليمية"], ["help/", "المساعدة والملاحظات"], ["updates/", "تحديثات زاد"], ["privacy/", "سياسة الخصوصية"], ["terms/", "شروط الاستخدام"]];
    function ul(a) { return "<ul>" + a.map(function (x) { return '<li><a href="' + BASE + x[0] + '">' + x[1] + "</a></li>"; }).join("") + "</ul>"; }
    var f = el("footer", { "class": "zsf", id: "zsf" },
      '<div class="zsf-in"><div class="zsf-b"><img src="' + BASE + 'images/logo-zad-s.png" alt="" width="34" height="34"><div><b>منصة زاد التعليمية</b><small>منصة تعليمية للأطفال من سنة إلى الصف الرابع.</small></div></div>' +
      '<nav class="zsf-c" aria-label="روابط المنصة"><div><h3>تعلّم مع زاد</h3>' + ul(L1) + '</div><div><h3>عن المنصة</h3>' + ul(L2).replace("</ul>", '<li><a href="https://wa.me/96877058066" rel="noopener">التواصل معنا</a></li></ul>') + "</div></nav>" +
      '<p class="zsf-x">© ' + new Date().getFullYear() + " منصة زاد التعليمية – جميع الحقوق محفوظة.</p></div>");
    var tab = D.querySelector(".ztab");
    if (tab && tab.parentNode === D.body) D.body.insertBefore(f, tab); else D.body.appendChild(f);
  }


  /* القوائم الطويلة جدًا (عشرات البطاقات في صفحة واحدة): نعرض أول مجموعة وزر «عرض المزيد» بدل تمرير طويل.
     لا يُحذف أي عنصر؛ كل العناصر تبقى في الصفحة ويظهر الباقي بضغطة، وتبقى فلاتر الصفحة تعمل كما هي. */
  var CAP_MIN = 16;
  /* قوائم مقسّمة حسب المجال أو المرحلة (بنك الأنشطة، المشاريع، القاموس، الحزم): كل مجموعة تعرض أول 4 على الجوال */
  var GROUPED = ".bkl,.pk-grid";
  /* طيّ قوائم المواد على الجوال: مفعّل للجميع (FOLD_LIVE=true)؛ اجعله false ليعمل فقط مع ?zxf=1 للاختبار */
  var FOLD_LIVE = true, FOLD_ON = FOLD_LIVE;
  try { if (/[?&]zxf=1\b/.test(location.search)) localStorage.setItem("zad-zxf", "1"); if (/[?&]zxf=0\b/.test(location.search)) localStorage.removeItem("zad-zxf"); FOLD_ON = FOLD_LIVE || localStorage.getItem("zad-zxf") === "1"; } catch (x) { /* */ }
  function capN(e) { var g = e && e.matches(GROUPED); return innerWidth <= 720 ? (g ? 4 : 10) : (g ? 8 : 20); }
  function cardLike(e) {
    var k = e.children, n = k.length; if (n < (e.matches(GROUPED) ? (FOLD_ON ? 3 : 7) : CAP_MIN)) return false;
    if (e.closest("nav,select,table,svg,form,.ztab,[data-zx-nocap],.stage,.zsf,header,footer,[role=group],[role=tablist],[role=radiogroup],[role=listbox],[role=toolbar]")) return false;
    if (/^(INPUT|OPTION|LABEL|SPAN|B|I|IMG)$/.test(k[0].tagName)) return false;
    var hs = 0, m = 0; for (var j = 0; j < n && m < 6; j++) { var h = k[j].offsetHeight; if (h) { hs += h; m++; } }
    if (!m || hs / m < (e.id === "qlist" ? 40 : 70)) return false; /* بطاقات الاختبارات المصغّرة أقصر، وتبقى مطويّة */
    var c = {}, best = 0;
    for (var i = 0; i < n; i++) { var t = k[i].tagName + "." + (k[i].classList[0] || ""); c[t] = (c[t] || 0) + 1; if (c[t] > best) best = c[t]; }
    return best / n >= 0.8;
  }
  var capped = [];
  /* عدد العناصر الظاهرة في كل القوائم المقسّمة (بعد بحث الصفحة وفلاترها) */
  function groupedTotal() {
    var t = 0;
    [].forEach.call(D.querySelectorAll(GROUPED), function (g) { [].forEach.call(g.children, function (c) { if (c.hasAttribute("data-zxh") || c.getClientRects().length) t++; }); });
    return t;
  }
  function applyCap(e) {
    var k = e.children, N = capN(e), shown = 0, hidden = 0, i, grp = e.matches(GROUPED);
    for (i = 0; i < k.length; i++) if (k[i].hasAttribute("data-zxh")) k[i].removeAttribute("data-zxh");
    var all = e.dataset.zxAll === "1";
    /* الجوال: قائمة كل مادة مطويّة حتى يضغط عليها، إلا إذا قلّت النتائج بعد البحث أو التصفية */
    var fold = FOLD_ON && grp && innerWidth <= 720;
    if (fold && groupedTotal() <= 8) fold = false;
    if (fold) { var first = D.querySelector(GROUPED) === e, st = e.dataset.zxOpen; all = st === "1" || (!st && first); N = 0; }
    if (!all) for (i = 0; i < k.length; i++) {
      var c = k[i]; if (c.classList.contains("zx-morebtn")) continue;
      if (!c.getClientRects().length) continue;
      if (shown < N) shown++; else { c.setAttribute("data-zxh", ""); hidden++; }
    }
    if (!fold && hidden && hidden < (grp ? 3 : 4)) { for (i = 0; i < k.length; i++) k[i].removeAttribute("data-zxh"); hidden = 0; }
    var b = e.nextElementSibling && e.nextElementSibling.classList.contains("zx-morewrap") ? e.nextElementSibling : null;
    if (!b) {
      b = el("div", { "class": "zx-morewrap" }, '<button type="button" class="zx-morebtn"><span>عرض المزيد</span> <b></b></button>');
      b.firstChild.addEventListener("click", function () {
        var open = e.dataset.zxFold === "1" && b.firstChild.getAttribute("aria-expanded") === "true";
        if (e.dataset.zxFold === "1") e.dataset.zxOpen = open ? "0" : "1"; else e.dataset.zxAll = "1";
        applyCap(e);
        if (open) { var h = e.previousElementSibling; (h || e).scrollIntoView({ block: "nearest" }); }
      });
      e.parentNode.insertBefore(b, e.nextSibling);
    }
    e.dataset.zxFold = fold ? "1" : "";
    var bt = b.firstChild, sp = bt.querySelector("span"), cnt = 0;
    for (i = 0; i < k.length; i++) if (k[i].getClientRects().length || k[i].hasAttribute("data-zxh")) cnt++;
    if (fold && all) { b.hidden = false; sp.textContent = "إخفاء القائمة"; bt.querySelector("b").textContent = ""; bt.setAttribute("aria-expanded", "true"); bt.classList.add("zx-less"); return; }
    bt.classList.remove("zx-less");
    if (fold) { b.hidden = !hidden; sp.textContent = "اعرض القائمة"; bt.querySelector("b").textContent = "(" + hidden + ")"; bt.setAttribute("aria-expanded", "false"); return; }
    bt.removeAttribute("aria-expanded");
    b.hidden = !hidden; sp.textContent = "عرض المزيد"; bt.querySelector("b").textContent = "(" + hidden + ")";
  }
  var capT = 0;
  function capAll() {
    clearTimeout(capT);
    capT = setTimeout(function () {
      try {
        var root = D.querySelector("main") || D.getElementById("view") || D.body;
        [].forEach.call(root.querySelectorAll("div,ul,ol,section"), function (e) {
          if (capped.indexOf(e) < 0 && cardLike(e)) {
            capped.push(e);
            new MutationObserver(function (m) { if (m.some(function (x) { return x.type === "childList" || x.attributeName !== "data-zxh"; })) { clearTimeout(e._zt); e._zt = setTimeout(function () { applyCap(e); }, 120); } })
              .observe(e, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class", "style"] });
          }
        });
        capped = capped.filter(function (e) { return e.isConnected; });
        capped.forEach(applyCap);
      } catch (x) { /* */ }
    }, 250);
  }

  function collapse() {
    [].forEach.call(D.querySelectorAll("details.zx-more[open]"), function (d) { if (!d.dataset.zxDone) { d.dataset.zxDone = "1"; d.removeAttribute("open"); } });
  }

  function run() {
    try {
      if (FAM === "s") { tabBar(); searchToggle(); }
      if (FAM === "z") {
        var PLAY = /(^|\/)(play|quiz|check|studio|read)\//.test(REL);
        if (!PLAY) {
          footer(); tabBar(); capAll();
          new MutationObserver(function (m) { if (m.some(function (x) { for (var i = 0; i < x.addedNodes.length; i++) { var n = x.addedNodes[i]; if (n.nodeType === 1 && !(n.classList && n.classList.contains("zx-morewrap"))) return true; } return false; })) capAll(); }).observe(D.querySelector("main") || D.body, { childList: true, subtree: true });
        }
      }
      collapse();
    } catch (e) { /* لا نعطّل الصفحة أبدًا */ }
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", run); else run();
  /* صفحات المتجر تبني الشريط العلوي بعد التحميل أحيانًا */
  if (FAM === "s") setTimeout(run, 1200);
})();
