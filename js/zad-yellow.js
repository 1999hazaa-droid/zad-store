/* معاينة الرئيسية بالهوية الصفراء. لا تظهر للزوار (LIVE=false): ?zy=1 يفعّلها في هذا المتصفح و?zy=0 يوقفها. */
(function () {
  "use strict";
  var LIVE = false, on = LIVE, D = document, L;
  try { L = localStorage; var q = location.search; if (/[?&]zy=1\b/.test(q)) L.setItem("zad-zy", "1"); if (/[?&]zy=0\b/.test(q)) L.removeItem("zad-zy"); on = LIVE || L.getItem("zad-zy") === "1"; } catch (e) { on = LIVE || /[?&]zy=1\b/.test(location.search); }
  if (!on || D.documentElement.hasAttribute("data-zy")) return;
  var src = D.currentScript.src, BASE = new URL(src).pathname.replace(/js\/zad-yellow\.js$/, "");
  D.documentElement.setAttribute("data-zy", "");
  var css = D.createElement("link"); css.rel = "stylesheet"; css.href = BASE + "css/zad-yellow.css?v=7"; D.head.appendChild(css);

})();
