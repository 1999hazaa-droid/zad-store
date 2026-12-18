/* زاد التعليمية — تفعيل نظام التصميم الموحّد (css/zad-frame.css القسم 4 + js/zshell.js) على صفحات zad-ui.
   يُحمَّل متزامنًا في <head> قبل أي محتوى. صفحات المتجر يفعّلها js/zad-theme.js بنفس المنطق.
   مرحلة المعاينة: يعمل فقط مع ?zx=1 (يُحفظ في هذا المتصفح)، و?zx=0 يلغيه. */
(function () {
  var d = document.documentElement, on = false, LIVE = false;
  try {
    var q = location.search, L = localStorage;
    if (/[?&]zx=1\b/.test(q)) { L.setItem("zad-zx", "1"); L.removeItem("zad-zx-off"); }
    if (/[?&]zx=0\b/.test(q)) { L.removeItem("zad-zx"); L.setItem("zad-zx-off", "1"); }
    on = LIVE ? L.getItem("zad-zx-off") !== "1" : L.getItem("zad-zx") === "1";
  } catch (e) { on = LIVE; }
  if (!on) return;
  var base = "/zad-store/";
  try { base = new URL(document.currentScript.src).pathname.replace(/js\/zskin\.js$/, ""); } catch (e) { /* */ }
  if (!d.getAttribute("data-zf")) d.setAttribute("data-zf", "z");
  d.setAttribute("data-zx", "");
  if (!document.querySelector('link[href*="zad-frame.css"]')) {
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = base + "css/zad-frame.css?v=19"; l.setAttribute("blocking", "render"); document.head.appendChild(l);
  }
  var s = document.createElement("script"); s.src = base + "js/zshell.js?v=5"; s.defer = true; document.head.appendChild(s);
})();
