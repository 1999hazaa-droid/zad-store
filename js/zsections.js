/* إغلاق مؤقت لأقسام «الملفات التعليمية» و«المكتبة التعليمية» و«الاختبارات والتقييمات».
   المفتاح الوحيد: HIDE. اجعله false ليُفتح كل شيء كما كان (ثم ارفع ?v= لهذا الملف في الصفحات).
   لا يحذف ملفًا ولا بيانات ولا يمسّ تقدّم الطلاب: المغلق يختفي من الشريط السفلي والتذييل وروابط أعلى الصفحة وبطاقات الرئيسية، ويظهر بقفل «مغلق» في بقية الصفحات، ولا يُفتح للزوار. */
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

  var MSG_CSS = ".zlock-msg{position:fixed;inset-inline:16px;bottom:96px;margin-inline:auto;max-width:320px;padding:12px 16px;border-radius:14px;background:#2b1b5e;color:#fff;font:800 15px/1.7 Cairo,system-ui,sans-serif;text-align:center;z-index:100001;box-shadow:0 8px 24px #0004}";
  var msgT = 0;
  function say() {
    if (!D.getElementById("zlock-css")) { var c = D.createElement("style"); c.id = "zlock-css"; c.textContent = MSG_CSS; D.documentElement.appendChild(c); }
    var m = D.querySelector(".zlock-msg");
    if (!m) { m = D.createElement("div"); m.className = "zlock-msg"; m.setAttribute("role", "status"); D.body.appendChild(m); }
    m.textContent = "هذا القسم مغلق حاليًا";
    clearTimeout(msgT); msgT = setTimeout(function () { m.remove(); }, 2000);
  }

  /* «تعلّم والعب مع بومة زاد» مغلق للزوار دائمًا (لا يتبع HIDE): نفس رسالة بقية المغلقة.
     من عنده جلسة دخول محفوظة يمرّ، والصفحة نفسها تتحقق أنه المالك. الرابط المباشر يبقى لدخول المالك. */
  window.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.origin !== location.origin || a.pathname.replace(/index\.html$/, "") !== BASE + "learn/") return;
    try { if (localStorage.getItem("zad-sess") || localStorage.getItem("zad-admin-auth")) return; } catch (x) { /* */ }
    e.preventDefault(); e.stopImmediatePropagation();
    say();
  }, true);
  if (!HIDE) return;

  /* فتح صفحة مخفيّة مباشرة: نحوّل إلى الألعاب (والبحث إلى بحث المنصة) */
  if (off(location.href)) {
    D.documentElement.style.visibility = "hidden";
    var search = location.pathname.slice(BASE.length).indexOf("search") === 0;
    location.replace(BASE + (search ? "find/" + location.search : "games/"));
    return;
  }

  var LOCK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='5' y='11' width='14' height='10' rx='2'/%3E%3Cpath d='M8 11V8a4 4 0 0 1 8 0v3'/%3E%3C/svg%3E\")";
  var st = D.createElement("style");
  st.textContent =
    "[data-zlock]{cursor:not-allowed!important}" +
    "[data-zlock] img,[data-zlock] svg{filter:grayscale(.55)}" +
    "[data-zlock]::after{content:\"مغلق\";display:inline-block;margin-inline-start:6px;padding:1px 8px 1px 8px;padding-inline-start:22px;border-radius:99px;background:#2b1b5e " + LOCK + " no-repeat right 7px center/12px 12px;color:#fff;font:800 11px/1.7 Cairo,system-ui,sans-serif;white-space:nowrap;opacity:1;width:auto;height:auto;vertical-align:middle;box-shadow:0 0 0 1px #ffffff55}" +
    "html[dir=ltr] [data-zlock]::after{background-position:left 7px center}" +
    /* البطاقات: الشارة في زاويتها بدل «ادخل» */
    ".zm-card[data-zlock],.glinks a[data-zlock]{position:relative}" +
    ".zm-card[data-zlock]::after,.glinks a[data-zlock]::after{position:absolute;bottom:8px;left:8px;margin:0}" +
    ".zm-card[data-zlock] .zm-go{visibility:hidden}" +
    ".ab-card[data-zlock] span{display:none}.ab-card[data-zlock]::after{align-self:flex-start;justify-self:start;width:fit-content;margin:0}" +
    /* الشريط السفلي */
        /* الشريط السفلي والتذييل وروابط أعلى الصفحة وبطاقات الرئيسية: المغلق يختفي تمامًا بلا فراغ */
    ".ztab a[data-zlock],.ztab a[href$=\"learn/\"],.zfo a[data-zlock],.ztop nav a[data-zlock],.ztop nav a[href$=\"learn/\"],.zm-short>.zm-card[data-zlock],.zm-short>.zm-card.zm-lk,.zm-chip.c2{display:none!important}" +
    ".zm-short:not(:has(>.zm-card:not([data-zlock]):not(.zm-lk))),.zm-shorts .wrap:not(:has(.zm-card:not([data-zlock]):not(.zm-lk)))>.zm-head{display:none!important}" +
    "html body:has(.zm-top) main#view{min-height:0!important}" +
    /* أزرار الأيقونات (السلة): قفل صغير دون كلمة */
    ".ztb-cart[data-zlock],.cart-btn[data-zlock],.wa-float[data-zlock]{position:relative}" +
    ".ztb-cart[data-zlock]::after,.cart-btn[data-zlock]::after{content:\"\";position:absolute;bottom:-3px;left:-3px;width:18px;height:18px;padding:0;margin:0;background-position:center;background-size:11px 11px}";
  D.documentElement.appendChild(st);

  /* النقر على المغلق لا يفتح شيئًا */
  function block(e) {
    var a = e.target && e.target.closest ? e.target.closest("[data-zlock]") : null;
    if (!a) return;
    e.preventDefault(); e.stopImmediatePropagation();
    say();
  }
  window.addEventListener("click", block, true);
  window.addEventListener("auxclick", block, true);

  function mark(a) {
    var h = a.getAttribute("href");
    if (h === null) return;
    var lock;
    /* بطاقات «انتقل إلى القسم» في صفحات الصفوف روابط داخلية */
    if (h.charAt(0) === "#") lock = !!(a.parentElement && a.parentElement.className === "glinks" && /^#(files|lib|quiz)$/.test(h));
    else {
      /* بعض الأشرطة المكتوبة في الصفحات يشير تبويب «المكتبة» فيها إلى الصفحة نفسها، فنعرفه من اسمه */
      var tab = a.parentElement && a.parentElement.className === "ztab" && /^(المكتبة|الملفات|اختبارات)$/.test(a.textContent.trim());
      lock = tab || off(a.href);
    }
    if (lock) { a.setAttribute("data-zlock", ""); a.setAttribute("aria-disabled", "true"); }
    else if (a.hasAttribute("data-zlock")) { a.removeAttribute("data-zlock"); a.removeAttribute("aria-disabled"); }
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
