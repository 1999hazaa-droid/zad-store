/* «آيباد بكامل الشاشة»: منشورة بموافقة المالك: games/?zip=0 يعيد السابق في متصفح واحد. لا يغيّر الهاتف. */
(function () {
  "use strict";
  var LIVE = true, on = LIVE;
  try {
    var m = location.search.match(/[?&]zip=([01])/);
    if (m) sessionStorage.setItem("zip", m[1]);
    var v = sessionStorage.getItem("zip");
    if (v !== null) on = v === "1";
  } catch (e) { on = LIVE || /[?&]zip=1/.test(location.search); }
  if (!on) return;
  document.documentElement.classList.add("zip");
  var l = document.createElement("link");
  l.rel = "stylesheet"; l.href = "ipad.css?v=3";
  document.head.appendChild(l);

  var mq = window.matchMedia("(min-width:700px) and (min-height:600px) and (pointer:coarse)");
  /* الأفقي قليل الارتفاع: نصغّر اللعبة لتظهر كاملة (المقاسات نفسها في sizes.css) */
  var low = window.matchMedia("(max-height:500px) and (orientation:landscape)");
  var game = "", cap = 1.9, timer = 0;

  /* ألعاب السحب والرسم تحسب موضع الإصبع، فلا نكبّرها بالتقريب (zoom) */
  function drags(stage) {
    if (stage.querySelector("canvas")) return true;
    var all = stage.getElementsByTagName("*");
    for (var i = 0; i < all.length; i++)
      if (all[i].onpointerdown || all[i].onpointermove || getComputedStyle(all[i]).touchAction === "none") return true;
    return false;
  }
  function fits(stage) {
    var d = document.documentElement;
    return d.scrollHeight <= window.innerHeight + 1 && stage.scrollWidth <= stage.clientWidth + 2;
  }
  function fit() {
    var stage = document.getElementById("stage");
    if (!stage) { game = ""; cap = 1.9; return; }
    stage.style.zoom = ""; stage.style.minHeight = "";
    stage.classList.remove("zip-wide", "zip-fill");
    if (!mq.matches && !low.matches) return;
    if (drags(stage)) { stage.classList.add("zip-wide"); return; }
    if (low.matches) {
      /* من ارتفاع اللعبة الطبيعي، ولا نصغّر أقل من 0.75 كي تبقى الأزرار مقروءة للطفل */
      var r = stage.getBoundingClientRect(), z = (window.innerHeight - r.top - window.scrollY - 6) / r.height;
      if (z < 1) stage.style.zoom = Math.max(document.body.classList.contains("zb2") ? 0.9 : 0.75, z).toFixed(2);
      return;
    }
    var t = document.querySelector(".bar .title"), name = (t && t.textContent) + "|" + window.innerWidth + "x" + window.innerHeight;
    if (name !== game) { game = name; cap = 1.9; }
    var k = Math.min(cap, stage.clientWidth / 440);
    for (; k > 0.85; k -= 0.05) { stage.style.zoom = k.toFixed(2); if (fits(stage)) break; }
    if (k <= 0.85) stage.style.zoom = "0.85";
    k = Math.max(k, 0.85);
    cap = k; /* لا يكبر الحجم من سؤال لآخر في اللعبة نفسها فلا تقفز العناصر */
    /* مدّ مساحة اللعب إلى أسفل الشاشة وتوسيط محتواها */
    var free = window.innerHeight - stage.getBoundingClientRect().bottom - window.scrollY - 10;
    if (free > 20) {
      stage.style.minHeight = Math.floor((stage.getBoundingClientRect().height + free) / k) + "px";
      stage.classList.add("zip-fill");
      if (!fits(stage)) { stage.style.minHeight = ""; stage.classList.remove("zip-fill"); }
    }
  }
  function later() { clearTimeout(timer); timer = setTimeout(fit, 60); }
  new MutationObserver(later).observe(document.getElementById("app"), { childList: true, subtree: true });
  document.addEventListener("load", later, true);
  window.addEventListener("resize", later);
  l.onload = later;
})();
