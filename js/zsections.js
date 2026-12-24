/* إخفاء مؤقت لأقسام «الملفات التعليمية» و«المكتبة التعليمية» و«الاختبارات والتقييمات».
   المفتاح الوحيد: HIDE. اجعله false ليعود كل شيء كما كان (ثم ارفع ?v= لهذا الملف في الصفحات).
   لا يحذف ملفًا ولا بيانات ولا يمسّ تقدّم الطلاب: يخفي الروابط ويحوّل صفحات الأقسام إلى الألعاب. */
(function () {
  "use strict";
  var HIDE = true;
  if (window.ZOFF) return;
  var D = document, BASE = "/zad-store/";
  try { BASE = new URL(D.currentScript.src).pathname.replace(/js\/zsections\.js$/, ""); } catch (e) { /* */ }
  /* قسم الملفات يشمل صفحات المتجر التي تبيعها: صفحة المنتج والتصنيف والسلة والطلب والتحميل والبحث في المنتجات */
  var OFF = /^(learning-files|library|tests|quizzes|c|p|d|cart|checkout|done|fav|shipping|custom|search)(\/|\.html|$)/;

  function off(url) {
    if (!HIDE) return false;
    try {
      var u = new URL(url, location.origin + BASE);
      return u.origin === location.origin && u.pathname.indexOf(BASE) === 0 && OFF.test(u.pathname.slice(BASE.length));
    } catch (e) { return false; }
  }
  window.ZOFF = { on: HIDE, url: off };
  if (!HIDE) return;

  /* فتح صفحة مخفيّة مباشرة: نحوّل إلى الألعاب (والبحث إلى بحث المنصة) */
  if (off(location.href)) {
    D.documentElement.style.visibility = "hidden";
    var search = location.pathname.slice(BASE.length).indexOf("search") === 0;
    location.replace(BASE + (search ? "find/" + location.search : "games/"));
    return;
  }

  var st = D.createElement("style");
  st.textContent = "[data-zoff]{display:none!important}.zm-chip.c2,.glinks a[href=\"#files\"],.glinks a[href=\"#lib\"]{display:none!important}.zm-grid.zm-short{grid-template-columns:minmax(0,440px)!important;justify-content:center}";
  /* عنوان مجموعة في القائمة اختفت كل روابطها */
  st.textContent += ".menu-label:has(+ .mgroup):not(:has(+ .mgroup > :not([data-zoff]))){display:none!important}";
  D.documentElement.appendChild(st);

  function mark(a) {
    var h = a.getAttribute("href");
    if (h === null || h.charAt(0) === "#") return;
    /* بعض الأشرطة المكتوبة في الصفحات يشير تبويب «المكتبة» فيها إلى الصفحة نفسها، فنعرفه من اسمه */
    var tab = a.parentElement && a.parentElement.className === "ztab" && /^(المكتبة|الملفات|اختبارات)$/.test(a.textContent.trim());
    if (!tab && !off(a.href)) { a.removeAttribute("data-zoff"); return; }
    a.setAttribute("data-zoff", "");
    var li = a.parentElement;
    if (li && li.tagName === "LI" && li.children.length === 1) li.setAttribute("data-zoff", "");
  }
  function scan(n) {
    if (n.nodeType !== 1) return;
    if (n.tagName === "A") mark(n);
    var l = n.getElementsByTagName("a");
    for (var i = 0; i < l.length; i++) mark(l[i]);
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === "attributes") { if (m.target.tagName === "A") mark(m.target); return; }
      for (var i = 0; i < m.addedNodes.length; i++) scan(m.addedNodes[i]);
    });
  }).observe(D.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
  scan(D.documentElement);
})();
