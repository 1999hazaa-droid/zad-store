/* معاينة معايير التصميم لـ«تحدي زاد»: ?z7=1 يفعّلها في هذا اللسان و?z7=0 يوقفها.
   لا يتغير شيء على الزائر ما دام LIVE=false. */
(function () {
  var LIVE = false, on = LIVE, me = document.currentScript;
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
