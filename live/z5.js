/* المرحلة الخامسة: واجهات «تحدي زاد» بهوية زاد. معاينة فقط: ?z5=1 يفعّلها في هذا اللسان و?z5=0 يوقفها.
   لا يتغير شيء على الزائر ما دام LIVE=false. شكل فقط: لا يمس السؤال ولا النقاط ولا الخادم. */
(function () {
  var LIVE = false, on = LIVE, me = document.currentScript;
  try {
    var q = location.search;
    if (/[?&]z5=1\b/.test(q)) sessionStorage.setItem("zc-z5", "1");
    if (/[?&]z5=0\b/.test(q)) sessionStorage.setItem("zc-z5", "0");
    var v = sessionStorage.getItem("zc-z5"); if (v) on = v === "1";
  } catch (e) { on = LIVE || /[?&]z5=1\b/.test(location.search); }
  if (!on) return;
  document.documentElement.setAttribute("data-z5", "");
  var l = document.createElement("link"); l.rel = "stylesheet"; l.id = "z5css"; l.href = me.src.replace(/z5\.js.*$/, "z5.css?v=1"); l.setAttribute("blocking", "render");
  /* بعد بقية الأنماط حتى تكون لها الأولوية */
  document.addEventListener("DOMContentLoaded", function () { document.head.appendChild(l); });
})();
