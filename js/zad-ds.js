/* معاينة معيار زاد للصفحات القائمة: ?ds=1 يفعّلها في هذا اللسان و?ds=0 يوقفها.
   النشر لكل صفحة على حدة: data-live="1" على وسم السكربت (للتراجع احذفه). بدونه لا يتغير على الزائر شيء.
   data-css: أنماط الصفحة المبنية على المعيار (بجانب الصفحة). */
(function () {
  var me = document.currentScript, LIVE = me.getAttribute("data-live") === "1", on = LIVE;
  try {
    if (/[?&]ds=1\b/.test(location.search)) sessionStorage.setItem("zad-ds", "1");
    if (/[?&]ds=0\b/.test(location.search)) sessionStorage.setItem("zad-ds", "0");
    var v = sessionStorage.getItem("zad-ds"); if (v) on = v === "1";
  } catch (e) { /* */ }
  if (!on) return;
  document.documentElement.setAttribute("data-zds", "");
  /* شاشات اللعب (المرحلة ٣) لها مفتاح منفصل، لأن صفحاتها تشترك مع ما نُشر: معاينة، أو data-live3="1" */
  var pre = false; try { pre = sessionStorage.getItem("zad-ds") === "1"; } catch (e) { /* */ }
  if (pre || me.getAttribute("data-live3") === "1") document.documentElement.setAttribute("data-zds3", "");
  var base = me.src.replace(/js\/[^\/]+$/, "");
  [base + "css/zad-ds.css?v=1", me.getAttribute("data-css")].forEach(function (href) {
    if (!href) return;
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; l.setAttribute("blocking", "render"); document.head.appendChild(l);
  });
})();
