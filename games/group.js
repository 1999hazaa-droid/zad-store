/* «العب جماعياً» داخل اللعبة نفسها: تولَّد الأسئلة من مولّد اللعبة (دون نسخها) وتُفتح بها غرفة تحدي زاد.
   منشور للزوار (بقرار المالك «انشر لعبة الجمع»). للتراجع: LIVE = false */
(function () {
  "use strict";
  var LIVE = true, on = LIVE;
  var GAMES = { add: 10 }; /* معرّف اللعبة: عدد الأسئلة */
  try {
    if (/[?&]p5=1(&|$)/.test(location.search)) sessionStorage.setItem("zc-p5", "1");
    on = on || !!sessionStorage.getItem("zc-p5");
  } catch (e) { /* */ }
  if (!on) return;

  function node(h) { var t = document.createElement("template"); t.innerHTML = h || ""; return t.content; }
  function text(n) { return n ? n.textContent.replace(/\s+/g, " ").trim() : ""; }
  function item(r) {
    var d = node(r.html), eq = text(d.querySelector(".eq")), pics = text(d.querySelector(".count-box"));
    var ok = -1, choices = r.answers.slice(0, 4).map(function (a, i) { if (a.ok) ok = i; return { t: text(node(a.label)) }; });
    /* المعادلة تبقى من اليسار لليمين داخل الصفحة العربية */
    var q = (eq ? "\u2066" + eq + "\u2069" : text(d)) + (pics ? "  " + pics : "");
    return ok < 0 || !q ? null : { q: q.slice(0, 200), choices: choices, answer: ok };
  }
  function build(game) {
    var gen = null;
    window.__zgc = function (s) { gen = s; };
    try { game.run(document.createElement("div")); } finally { delete window.__zgc; }
    if (!gen) return [];
    var list = [], seen = {};
    for (var i = 0; list.length < GAMES[game.id] && i < 80; i++) {
      var q = item(gen(list.length));
      if (q && !seen[q.q]) { seen[q.q] = 1; list.push(q); }
    }
    return list;
  }
  window.zgroup = function (stage, game) {
    var box = stage && game && GAMES[game.id] && stage.querySelector(".lvpick"), at = box && box.querySelector(".lvsub");
    if (!at || box.querySelector(".zgrp")) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "zgrp";
    b.style.cssText = "display:inline-block;margin:0 auto 4px;min-height:44px;padding:8px 18px;border:0;border-radius:999px;background:linear-gradient(135deg,#6D4BD1,#4B2BB5);color:#fff;font:800 15px Cairo,system-ui,sans-serif;box-shadow:0 4px 0 #33208a;cursor:pointer";
    b.innerHTML = "العب جماعياً · كلٌّ من جهازه";
    b.onclick = function () {
      var list = build(game);
      if (!list.length) return;
      try { sessionStorage.setItem("zc-game", JSON.stringify({ title: game.t, list: list })); } catch (e) { return; }
      location.href = "../live/host.html?zg=1";
    };
    at.insertAdjacentElement("afterend", b);
  };
})();
