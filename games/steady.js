/* «تصميم ثابت أثناء اللعب» (معاينة): games/?zst=1 يشغّلها و ?zst=0 يطفئها. LIVE=false فلا يتغيّر شيء على الزوار.
   تبدأ بلعبة «المحقق العلمي» فقط (.z6det). لا تلمس الأسئلة ولا تقدّم الطفل. */
(function () {
  "use strict";
  var LIVE = false, on = LIVE;
  try {
    var m = location.search.match(/[?&]zst=([01])/);
    if (m) sessionStorage.setItem("zst", m[1]);
    var v = sessionStorage.getItem("zst");
    if (v !== null) on = v === "1";
  } catch (e) { on = LIVE || /[?&]zst=1/.test(location.search); }
  if (!on) return;
  document.documentElement.classList.add("zst");
  var l = document.createElement("link");
  l.rel = "stylesheet"; l.href = "steady.css?v=1";
  document.head.appendChild(l);
})();
