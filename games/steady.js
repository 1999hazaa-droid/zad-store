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
  l.rel = "stylesheet"; l.href = "steady.css?v=3";
  document.head.appendChild(l);

  /* قواعد «شاشة الفوز» تخص .win الابن المباشر للمسرح فقط. بطاقة الإجابة الصحيحة تأخذ الصنف نفسه فكانت
     تتغير مقاساتها وتختفي رسالة الرفيق: نضيّق تلك القواعد في المعاينة. */
  var done = new WeakSet();
  function narrow(rules) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.selectorText) {
        var s = r.selectorText, t = s.replace(/:has\(#stage \.win\)/g, ":has(#stage>.win)")
          .replace(/(body(?:\.v2)?(?:\[[^\]]*\])?) \.win(?![\w-])/g, "$1 #stage>.win");
        if (t !== s) r.selectorText = t;
      } else if (r.cssRules) narrow(r.cssRules);
    }
  }
  function sheets() {
    Array.prototype.forEach.call(document.styleSheets, function (sh) {
      if (done.has(sh)) return;
      try { narrow(sh.cssRules); done.add(sh); } catch (e) {}
    });
  }
  document.addEventListener("load", function (e) { e.target && e.target.tagName === "LINK" && sheets(); }, true);
  document.addEventListener("DOMContentLoaded", sheets);
  window.addEventListener("load", sheets);
  window.addEventListener("hashchange", sheets);
  document.addEventListener("click", sheets, true);

  /* تشجيع الرفيق المختار باسم الطفل: كتابة وحركة فقط، بلا صوت */
  var OK = ["أحسنت{n}!", "رائع{n}! أنت بطل", "ممتاز{n}! واصل", "برافو{n}! إجابة صحيحة"];
  var NO = ["قريب{n}! جرّب ثانية", "لا بأس{n}، أنا معك", "فكّر قليلًا{n}، أنت تقدر", "حاول مرة أخرى{n}"];
  var k = 0;
  window.ZSTEADY = {
    cheer: function (el, type, name, msg) {
      if (msg || (type !== "ok" && type !== "bad")) return "";
      var list = type === "ok" ? OK : NO, text = list[k++ % list.length].replace("{n}", name ? " يا " + name : "");
      return el.dataset.rfName ? el.dataset.rfName + ": " + text : text;
    }
  };
  /* بلا رفيق مختار: بومة زاد بدل صور غير موجودة */
  document.addEventListener("error", function (e) {
    var g = e.target;
    if (g && g.matches && g.matches("#buddy img.zzo") && !g.dataset.zst) { g.dataset.zst = "1"; g.src = "../images/owl/sm/owl-welcome.webp"; }
  }, true);
})();
