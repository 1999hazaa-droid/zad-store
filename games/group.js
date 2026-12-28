/* «العب جماعياً» داخل اللعبة نفسها: تولَّد الأسئلة من مولّد اللعبة (دون نسخها) وتُفتح بها غرفة تحدي زاد.
   منشور للزوار (بقرار المالك «انشر لعبة الجمع»). للتراجع: LIVE = false */
(function () {
  "use strict";
  var LIVE = true, more = false;
  var GAMES = { add: 10 }; /* منشور: معرّف اللعبة وعدد الأسئلة */
  /* معاينة فقط (?p5=1): بقية ألعاب الإجابات المكتوبة التي يُفهم سؤالها دون صوت أو رسم */
  var MORE = ("add2 sub2 add3 sub3 add4 sub4 sub count len skip seq even place2 place3 place4 big2 big4 mul3 mul4 div3 div4 " +
    "round3 round4 cmp plural fem first missing opp ayahend whichsurah duaend daynext monthnext").split(" ");
  try {
    if (/[?&]p5=1(&|$)/.test(location.search)) sessionStorage.setItem("zc-p5", "1");
    more = !!sessionStorage.getItem("zc-p5");
  } catch (e) { /* */ }
  if (more) MORE.forEach(function (id) { GAMES[id] = 10; });
  if (!LIVE && !more) return;

  function node(h) { var t = document.createElement("template"); t.innerHTML = h || ""; return t.content; }
  function text(n) { return n ? n.textContent.replace(/\s+/g, " ").trim() : ""; }
  /* المعادلة والمتسلسلة تبقيان من اليسار لليمين داخل الصفحة العربية */
  function ltr(s) { return s ? "\u2066" + s + "\u2069" : ""; }
  /* نص السؤال من شاشة اللعبة: المطلوب أولاً، ثم المعادلة أو الكلمة أو الآية، ثم رسوم العدّ */
  function words(h, id) {
    var head = [], body = [], tail = [];
    Array.prototype.forEach.call(node(h).children, function (el) {
      var c = el.classList;
      if (el.querySelector(".cal")) return; /* ورقة تقويم للزينة */
      if (c.contains("seq")) body.push(ltr(Array.prototype.map.call(el.children, text).join("  ")));
      else if (c.contains("eq")) body.push(ltr(text(el)));
      else if (c.contains("count-box")) tail.push(text(el));
      else if (c.contains("ayah")) {
        /* الآية بين قوسيها، والدعاء بين علامتي تنصيص، وفراغه لا ينكسر على سطرين */
        var a = text(el).replace(/\uff3f+/g, function (m) { return m.split("").join("\u2060"); });
        body.push(id === "duaend" ? "«" + a + "»" : "\ufd3f" + a + "\ufd3e");
      } else (c.contains("prompt") ? head : body).push(text(el));
    });
    /* كل جزء في سطر كما في شاشة اللعبة؛ «الجمع» المنشورة تبقى كما هي */
    return head.concat(body, tail).filter(Boolean).join(id === "add" ? "  " : "\n");
  }
  function item(r, id) {
    var q = words(r.html, id), ok = -1;
    var choices = r.answers.slice(0, 4).map(function (a, i) { if (a.ok) ok = i; return { t: text(node(a.label)) }; });
    /* لا نقصّ سؤالاً أبداً (آية أو دعاء): إن طال عن حدّ الخادم نتركه */
    if (ok < 0 || !q || q.length > 200 || choices.length < 2 || choices.some(function (c) { return !c.t || c.t.length > 60; })) return null;
    return { q: q, choices: choices, answer: ok };
  }
  function build(game) {
    var gen = null, rounds = 10;
    window.__zgc = function (s, n) { gen = s; rounds = n || 10; };
    try { game.run(document.createElement("div")); } finally { delete window.__zgc; }
    if (!gen) return [];
    var list = [], seen = {}, max = Math.min(GAMES[game.id], rounds);
    for (var i = 0; list.length < max && i < 80; i++) {
      var q = null;
      try { q = item(gen(list.length), game.id); } catch (e) { /* */ }
      if (!q) continue;
      var key = q.q + "|" + q.choices.map(function (c) { return c.t; }).sort().join("|");
      if (!seen[key]) { seen[key] = 1; list.push(q); }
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
