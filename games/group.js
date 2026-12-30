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
  /* الدفعة الثانية (الصف الثاني): منشورة للزوار (بقرار المالك «انشرها»). للتراجع: احذف السطر الذي يضيف NEXT */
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
  Object.keys(NEXT).forEach(function (id) { WRITTEN[id] = NEXT[id]; GAMES[id] = 10; });
  /* الدفعة الثالثة (الصفان الثاني والثالث): منشورة للزوار (بقرار المالك «اكمل الباقي واعتمدهم وانشرهم تلقائيا»).
     للتراجع: احذف السطر full(G23) */
  var PRE = { k6_g2wtr: "هذا الماء عذب أم مالح؟", k6_g3fill: "أكمل الجملة:", k6_g3msw: "أكمل الجملة:", k6_g3rel2: "أكمل العلاقة:" };
  var G23 = "k6_g2story k6_g2wtr k6_g2logic k6_g2pred k6_g2solv k6_g2rsp k6_g2res k6_g3exp k6_g3est k6_g3fill k6_g3msw k6_g3wt k6_g3gerr k6_g3read k6_g3spell k6_g3dual k6_g3hund k6_g3big k6_g3mea k6_g3time k6_g3sys k6_g3eat k6_g3hab k6_g3sun k6_g3mat k6_g3rec k6_g3rel2 k6_g3out k6_g3inf k6_g3dec k6_g3sit k6_g3sch k6_g3main";
  /* qa: لا يتكرر السؤال نفسه بالإجابة نفسها */
  function full(ids, max) {
    ids.split(" ").forEach(function (id) {
      WRITTEN[id] = { qa: 1, max: max, q: function (t) { return (PRE[id] ? PRE[id] + "\n" : "") + screen(t); } };
      GAMES[id] = 10;
    });
  }
  full(G23);
  /* الدفعة الرابعة (الصف الرابع): منشورة للزوار بالقرار نفسه. للتراجع: احذف السطر full(G4) */
  PRE.k6_g4rel2 = "أكمل العلاقة:"; PRE.k6_g4pun = "أيّ علامة نضع في نهاية الجملة؟";
  var G4 = "k6_g4kinds k6_g4end k6_g4numw k6_g4big k6_g4est k6_g4dec k6_g4decc k6_g4shape k6_g4time k6_g4fac k6_g4voc k6_g4ant k6_g4sgp k6_g4ten k6_g4ge k6_g4pun k6_g4spell k6_g4dig k6_g4resp k6_g4skm k6_g4cls k6_g4web k6_g4adp k6_g4mat k6_g4eng k6_g4lgt k6_g4snd k6_g4wth k6_g4spc k6_g4res k6_g4logic k6_g4ded k6_g4rel2 k6_g4err k6_g4prd k6_g4rid k6_g4dec2 k6_g4sit k6_g4coo k6_g4bud k6_g4feel k6_g4cnf k6_g4pop";
  full(G4);
  /* الإحدى عشرة التي صُحّحت نصوصها: منشورة للزوار بقرار المالك «أصلحها وأضفها». للتراجع: احذف السطر full(G5) */
  var G5 = "k6_g2food k6_g3eng k6_g3logic k6_g3flw k6_g4conv k6_g4fof k6_g4multi k6_g3word k6_g4word k6_g4who k6_g4place";
  full(G5);
  /* لعبتا القصص: القصة مع سؤالها أطول من ٢٠٠ حرف، وحد الخادم ٣٠٠. منشورتان بقرار المالك «أضفهما». للتراجع: احذف السطر full(G6, 300) */
  var G6 = "k6_g4read k6_g4main";
  full(G6, 300);
  if (!LIVE) return;

  function node(h) { var t = document.createElement("template"); t.innerHTML = h || ""; return t.content; }
  function text(n) { return n ? n.textContent.replace(/\s+/g, " ").trim() : ""; }
  /* المعادلة والمتسلسلة تبقيان من اليسار لليمين داخل الصفحة العربية */
  function ltr(s) { return s ? "\u2066" + s + "\u2069" : ""; }
  /* نص شاشة السؤال كما يراه اللاعب: كل جزء في سطر، والفراغ «……»، والأرقام والمعادلات من اليسار لليمين */
  function screen(t) {
    var out = [""];
    function add(s) { out[out.length - 1] += s; }
    (function walk(e) {
      if (e.nodeType === 3) { add(e.textContent); return; }
      var c = e.classList, br = e.tagName === "BR", block = false, iso = false;
      if (br) { out.push(""); return; }
      if (c) {
        if (c.contains("g1blank")) { add(" …… "); return; }
        block = /^(P|DIV)$/.test(e.tagName) || c.contains("g1q") || c.contains("g1story") || c.contains("g1sent") || c.contains("lk-h");
        iso = c.contains("g3ltr") || c.contains("mu-eq") || /direction:\s*ltr/.test(e.getAttribute("style") || "");
      }
      if (block) out.push("");
      if (iso) add("\u2066");
      Array.prototype.forEach.call(e.childNodes, walk);
      if (iso) add("\u2069");
      if (block) out.push("");
    })(t);
    return out.map(function (s) { return s.replace(/\s+/g, " ").trim(); }).filter(function (s) { return s.replace(/[\u2066\u2069 ]/g, ""); }).join("\n")
      /* المعادلة المكتوبة داخل الجملة تبقى من اليسار لليمين */
      .replace(/\d[\d.,]*(?:\s*[×÷+−=]\s*\d[\d.,]*)+/g, function (m) { return "\u2066" + m + "\u2069"; });
  }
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
    if (ok < 0 || !q || q.length > (WRITTEN[id].max || 200) || choices.length < 2 || choices.some(function (c) { return !c.t || c.t.length > 60; })) return null;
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
        var key = w && w.one ? q.q : w && w.by ? q.choices[q.answer].t : w && w.qa ? q.q + "|" + q.choices[q.answer].t : q.q + "|" + q.img + "|" + q.choices.map(function (c) { return c.i || c.t; }).sort().join("|");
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
