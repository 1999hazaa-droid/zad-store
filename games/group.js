/* «العب جماعياً» داخل اللعبة نفسها: تولَّد الأسئلة من مولّد اللعبة (دون نسخها) وتُفتح بها غرفة تحدي زاد.
   منشور للزوار (بقرار المالك «انشر لعبة الجمع» ثم «انشر الألعاب الـ٣٤» ثم «انشر ألعاب الصور»).
   للتراجع: ALL = false (تبقى «الجمع» وحدها)، أو PICTURES = false (بلا ألعاب الصور)، أو LIVE = false (بلا زر) */
(function () {
  "use strict";
  var LIVE = true, ALL = true, PICTURES = true;
  var GAMES = { add: 10 }; /* معرّف اللعبة وعدد الأسئلة */
  /* بقية ألعاب الإجابات المكتوبة التي يُفهم سؤالها دون صوت أو رسم */
  var MORE = ("add2 sub2 add3 sub3 add4 sub4 sub count len skip seq even place2 place3 place4 big2 big4 mul3 mul4 div3 div4 " +
    "round3 round4 cmp plural fem first missing opp ayahend whichsurah duaend daynext monthnext").split(" ");
  if (ALL) MORE.forEach(function (id) { GAMES[id] = 10; });
  /* ألعاب الإجابات المصوّرة: السؤال المكتوب لكل لعبة، لأن غرفة المسابقة بلا صوت */
  var PICS = {
    k_baby: "أين صغير هذا الحيوان؟", k_odd: "ما الصورة المختلفة؟", k4_lpic: "أي صورة تبدأ بهذا الحرف؟",
    k5_rel: "ما الذي يناسبها؟", k6_g1read: "اقرأ الكلمة واختر صورتها", k6_g1riddle: "من أنا؟", k6_g2pic: "اقرأ واختر الصورة"
  };
  if (PICTURES) Object.keys(PICS).forEach(function (id) { GAMES[id] = 10; });
  /* الدفعة الأولى من ألعاب الأسئلة المكتوبة: منشورة للزوار (بقرار المالك «انشرها»). للتراجع: احذف السطر الذي يضيفها إلى GAMES.
     لكل لعبة: نص السؤال من شاشتها، وهل يُعدّ السؤال مكرراً بنصه وحده */
  var WRITTEN = {
    k5_num50: { q: function (t) { return text(t).replace(/^أي /, "أيّ "); } },
    k6_readq: { one: 1, q: function (t) { return Array.prototype.map.call(t.querySelectorAll(".st-tx"), text).join("\n"); } },
    k6_g1madd: { q: text },
    k6_g1form: { one: 1, q: function (t) { return "أيّ حرف هذا؟\n" + text(t.querySelector(".g1big")).replace(/\u200d/g, "\u0640") + "\n" + text(t.querySelector("small")); } },
    k6_g1sent: { one: 1, q: function (t) {
      var w = t.querySelectorAll(".g1w, .g1blank");
      return "أكمل الجملة:\n" + Array.prototype.map.call(w, function (e) { return e.classList.contains("g1blank") ? "……" : text(e); }).join(" ");
    } },
    k6_g1prev: { one: 1, q: function (t) { return "ما " + text(t.querySelector(".g1q")).replace("العدد الذي ", "العدد الذي يأتي ") + " " + text(t.querySelector(".g1big")) + "؟"; } },
    k6_g1coop: { one: 1, q: text }
  };
  Object.keys(WRITTEN).forEach(function (id) { GAMES[id] = 10; });
  /* معاينة الدفعة الثانية (الصف الثاني): تظهر فقط مع games/?p7=1، والزوار بلا تغيير */
  function said(t) { return text(t); }
  var NEXT = {
    k6_g2syn: { one: 1, q: said },
    k6_g2ant: { one: 1, q: said },
    k6_g2pl: { one: 1, q: said },
    /* نص السؤال واحد لكل الجولات: لا تتكرر الكلمة الصحيحة نفسها */
    k6_g2err: { by: 1, q: said },
    k6_g2punc: { one: 1, q: function (t) { return "أيّ علامة نضع في نهاية الجملة؟\n" + text(t.querySelector(".g1sent")) + " ……"; } },
    k6_g2okay: { q: said },
    k6_g2prev: { one: 1, q: WRITTEN.k6_g1prev.q },
    /* النمط يُقرأ من اليمين لليسار كما في شاشة اللعبة */
    k6_g2nseq: { one: 1, q: function (t) {
      var n = Array.prototype.map.call(t.querySelectorAll(".g1seq > span"), function (e) { return e.classList.contains("g1blank") ? "……" : text(e); });
      return "أكمل النمط (" + text(t.querySelector("small")) + "):\n" + n.join(" ، ");
    } }
  };
  if (/[?&]p7=1/.test(location.search)) Object.keys(NEXT).forEach(function (id) { WRITTEN[id] = NEXT[id]; GAMES[id] = 10; });
  if (!LIVE) return;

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
  /* صورة واحدة من صور زاد التي يقبلها خادم المسابقات (رمز الإيموجي)، وإلا فلا */
  function pic(n) {
    var list = n.querySelectorAll("img");
    if (list.length !== 1) return "";
    var m = /(?:^|\/)([0-9a-f]{4,6}(?:-[0-9a-f]{4,6})*)\.webp/.exec(list[0].getAttribute("src") || "");
    return m ? m[1] : "";
  }
  function touchItem(r, id) {
    if (!r || !r.opts || r.pre || r.hide) return null;
    var top = node(r.top), has = top.querySelectorAll("img").length, img = pic(top);
    if (top.querySelector("svg") || has > 1 || (has && !img)) return null;
    var ok = -1, bad = false, choices = r.opts.slice(0, 4).map(function (o, i) {
      if (o.ok) ok = i;
      var d = node(o.h), t = text(d), n = d.querySelectorAll("img").length, p = pic(d);
      if (o.st || d.querySelector("svg") || (n && (!p || t)) || (!n && !t) || t.length > 60) bad = true;
      return n ? { i: p } : { t: t };
    });
    var shown = text(top).replace(/^[?؟]$|\s[?؟]$/g, "").trim();
    var q = PICS[id] + (shown ? "\n" + shown : "");
    if (bad || ok < 0 || choices.length < 2 || q.length > 200) return null;
    var out = { q: q, choices: choices, answer: ok };
    if (img) out.img = img;
    return out;
  }
  function writtenItem(r, id) {
    if (!r || !r.opts || r.pre || r.hide) return null;
    var q = WRITTEN[id].q(node(r.top)), ok = -1;
    var choices = r.opts.slice(0, 4).map(function (o, i) { if (o.ok) ok = i; return { t: text(node(o.h)) }; });
    if (ok < 0 || !q || q.length > 200 || choices.length < 2 || choices.some(function (c) { return !c.t || c.t.length > 60; })) return null;
    return { q: q, choices: choices, answer: ok };
  }
  function touch(game) {
    var list = [], seen = {};
    /* كل تشغيل يختار مجموعة جديدة، فنكرر حتى تكتمل الأسئلة */
    for (var run = 0; list.length < GAMES[game.id] && run < 12; run++) {
      var mk = null, n = 0;
      window.__zgt = function (f, rounds) { mk = f; n = rounds; };
      window.__zgc = function () { };
      try { game.run(document.createElement("div")); } catch (e) { /* */ } finally { delete window.__zgt; delete window.__zgc; }
      if (!mk) break;
      for (var i = 0; list.length < GAMES[game.id] && i < n; i++) {
        var q = null;
        var w = WRITTEN[game.id];
        try { q = w ? writtenItem(mk(i, 2), game.id) : touchItem(mk(i, 2), game.id); } catch (e) { /* */ }
        if (!q) continue;
        var key = w && w.one ? q.q : w && w.by ? q.choices[q.answer].t : q.q + "|" + q.img + "|" + q.choices.map(function (c) { return c.i || c.t; }).sort().join("|");
        if (!seen[key]) { seen[key] = 1; list.push(q); }
      }
    }
    return list;
  }
  function build(game) {
    if (PICS[game.id] || WRITTEN[game.id]) return touch(game);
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
    var box = stage && game && GAMES[game.id] && stage.querySelector(".lvpick"), at = box && (box.querySelector(".lvsub") || box.querySelector(".zst-go"));
    if (!at || box.querySelector(".zgrp")) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "zgrp";
    b.style.cssText = "display:inline-block;margin:0 auto 4px;min-height:44px;padding:8px 18px;border:0;border-radius:999px;background:linear-gradient(135deg,#4B1E91,#4B1E91);color:#fff;font:800 15px Cairo,system-ui,sans-serif;box-shadow:0 4px 0 #4B1E91;cursor:pointer";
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
