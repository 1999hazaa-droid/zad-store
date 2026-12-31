/* معايير التصميم لـ«تحدي زاد»: منشورة للزوار. ?z7=0 يوقفها في هذا اللسان للمقارنة.
   للتراجع: LIVE=false ثم ارفع ?v= في صفحات live/. */
(function () {
  var LIVE = true, on = LIVE, me = document.currentScript;
  try {
    var q = location.search;
    if (/[?&]z7=1\b/.test(q)) sessionStorage.setItem("zc-z7", "1");
    if (/[?&]z7=0\b/.test(q)) sessionStorage.setItem("zc-z7", "0");
    var v = sessionStorage.getItem("zc-z7"); if (v) on = v === "1";
  } catch (e) { on = LIVE || /[?&]z7=1\b/.test(location.search); }
  if (!on) return;
  document.documentElement.setAttribute("data-z7", "");
  var l = document.createElement("link"); l.rel = "stylesheet"; l.id = "z7css"; l.href = me.src.replace(/z7\.js.*$/, "z7.css?v=2"); l.setAttribute("blocking", "render");
  /* بعد بقية الأنماط حتى تكون لها الأولوية */
  document.addEventListener("DOMContentLoaded", function () { document.head.appendChild(l); });
})();
