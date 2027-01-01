/* فصلي مع زاد — «الفصل الفردي» (المرحلة الثالثة): معلّم أو ولي أمر وطفل واحد على جهاز واحد.
   لا حسابات ولا رمز ولا اتصال بين أجهزة ولا صوت. سجل الدروس على هذا الجهاز فقط، بلا أي بيانات عن الطفل. */
(function () {
  "use strict";
  var D = document, W = window, B = W.ZadBoard, LOG = "zad_class_log";
  var LEVELS = [["a", "١–٣ سنوات"], ["b", "٤–٦ سنوات"], ["c", "الصف ١–٢"], ["d", "الصف ٣–٤"]];
  /* [رمز الصورة، الاسم، الصنف] من صور زاد المعتمدة */
  var P = [["1f981", "أسد", "animal"], ["1f404", "بقرة", "animal"], ["1f42a", "جمل", "animal"], ["1f411", "خروف", "animal"], ["1f414", "دجاجة", "animal"], ["1f41f", "سمكة", "animal"], ["1f418", "فيل", "animal"], ["1f426", "عصفور", "animal"], ["1f41d", "نحلة", "animal"],
    ["1f34e", "تفاحة", "fruit"], ["1f34c", "موزة", "fruit"], ["1f34a", "برتقالة", "fruit"], ["1f347", "عنب", "fruit"], ["1f353", "فراولة", "fruit"],
    ["1f697", "سيارة", "ride"], ["1f68c", "حافلة", "ride"], ["2708", "طائرة", "ride"], ["1f6a2", "سفينة", "ride"],
    ["2600", "شمس", ""], ["1f319", "قمر", ""], ["1f3e0", "بيت", ""], ["1f334", "نخلة", ""], ["26bd", "كرة", ""], ["1f4da", "كتب", ""], ["270f", "قلم", ""]];
  var KINDS = { animal: "حيوانات", fruit: "فواكه", ride: "مركبات" };
  /* الأنشطة: أضف نشاطًا جديدًا بسطر هنا ودالة ترسمه */
  var ACTS = [
    { id: "letters", name: "الحروف", levels: "abc", run: letters },
    { id: "words", name: "الكلمات", levels: "abcd", run: words },
    { id: "count", name: "الأرقام والعد", levels: "abcd", run: count },
    { id: "math", name: "الحساب", levels: "bcd", run: math },
    { id: "match", name: "التوصيل", levels: "abcd", run: match },
    { id: "sort", name: "التصنيف", levels: "abcd", run: sort },
    { id: "pics", name: "الصور", levels: "abcd", run: gallery }
  ];
  /* الأنشطة التي أخفاها صاحب المنصة لا تظهر (لا تُحذف) */
  var ALL = ACTS.slice();
  if (W.ZadCfg) { var off = W.ZadCfg.get().hide.acts; ACTS = ACTS.filter(function (a) { return off.indexOf(a.id) < 0; }); if (!ACTS.length) ACTS = ALL; }
  var ui, session = null, ROUNDS = 5, run_ = null;
  function R() { return W.ZadReports; }
  function score(key, firstTry, q, right) {   // تسجيل إجابة من النشاط الجاري
    if (!R() || !session) return;
    if (!run_) run_ = R().start({ act: session.act, title: actName(session.act), level: session.level });
    run_.answer(key, firstTry, q, right);
  }

  function h(tag, attrs, kids) {
    var e = D.createElement(tag);
    for (var k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function btn(cls, label, fn, kids) {
    var b = h("button", { type: "button", "class": cls }, kids);
    if (!kids) b.textContent = label; else b.setAttribute("aria-label", label);
    b.addEventListener("click", fn); return b;
  }
  function img(code, alt) { return h("img", { src: "../images/zad/" + code + ".webp", alt: alt || "", draggable: "false" }); }
  function digits(n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function some(a, n) { return shuffle(a).slice(0, n); }
  function plain(w) { return w.replace(/^ا|^إ/, "أ")[0]; }

  /* ───── سجل الدروس ───── */
  function read() { try { var l = JSON.parse(localStorage.getItem(LOG)); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function write(l) { try { localStorage.setItem(LOG, JSON.stringify(l.slice(0, 30))); } catch (e) { /* المساحة ممتلئة: الدرس يستمر دون تسجيل */ } }
  function record() {
    if (!session) return;
    var l = read().filter(function (x) { return x.at !== session.at; });
    l.unshift({ at: session.at, level: session.level, first: session.first, acts: session.used, done: session.done });
    write(l);
    if (W.ZadSessions) W.ZadSessions.solo(session.at, session.level, session.used.map(function (id) { return { id: id, name: actName(id), done: !!(session.ok && session.ok[id]) }; }));
  }
  function actName(id) { var a = ACTS.filter(function (x) { return x.id === id; })[0]; return a ? a.name : id; }
  function levelName(id) { var a = LEVELS.filter(function (x) { return x[0] === id; })[0]; return a ? a[1] : ""; }

  /* ───── الشاشات ───── */
  function view(children, cls) { ui.root.textContent = ""; ui.root.className = cls; children.forEach(function (c) { ui.root.appendChild(c); }); }
  function show(on) { ui.root.hidden = !on; D.documentElement.classList.toggle("ls-open", on); }
  var pick = { level: "b", act: "letters" };
  function setup() {
    var acts = ACTS.filter(function (a) { return a.levels.indexOf(pick.level) >= 0; });
    if (!acts.some(function (a) { return a.id === pick.act; })) pick.act = acts[0].id;
    function chips(list, key) {
      return h("div", { "class": "ls-chips" }, list.map(function (x) {
        var b = btn("ls-chip", x[1], function () { pick[key] = x[0]; setup(); }); b.setAttribute("aria-pressed", pick[key] === x[0]); return b;
      }));
    }
    view([h("div", { "class": "ls-card" }, [
      h("img", { src: "../images/owl/owl-explaining.webp", alt: "بومة زاد", "class": "ls-owl" }),
      h("h2", { text: "الفصل الفردي" }),
      R() ? h("p", { text: "من يتعلم؟ (دون أسماء)" }) : null, R() ? R().kidChips() : null,
      h("p", { text: "عمر الطفل أو صفّه" }), chips(LEVELS, "level"),
      h("p", { text: "بماذا نبدأ؟" }), chips([["board", "السبورة"]].concat(acts.map(function (a) { return [a.id, a.name]; })), "act"),
      btn("ls-go", "ابدأ الدرس", function () { start(pick.level, pick.act); }),
      h("div", { "class": "ls-chips" }, [btn("ls-link", "سجل الدروس", log), btn("ls-link", "رجوع للفصل", function () { history.back(); })])
    ])], "ls-setup");
  }
  function open() {
    if (!ui.root.hidden) return;
    history.pushState({ ls: 1 }, "", location.href); show(true); setup();
  }
  function start(level, first) {
    function go() {
      session = { at: Date.now(), level: level, first: first, used: [], done: false, act: "" };
      B.backLabel("الدرس", "رجوع للدرس");
      record(); lesson(); if (first === "board") B.open(); else run(first);
    }
    if (B.empty()) return go();
    ask("على السبورة عمل سابق.", [["أكمل عليه", go], ["ابدأ بسبورة فارغة", function () { B.clear(); go(); }, "danger"], ["إلغاء"]]);
  }
  function lesson() {
    var tabs = h("nav", { "class": "ls-tabs", "aria-label": "أنشطة الدرس" }, ACTS.filter(function (a) { return a.levels.indexOf(session.level) >= 0; }).map(function (a) {
      var b = btn("ls-tab", a.name, function () { run(a.id); }); b.setAttribute("data-act", a.id); return b;
    }));
    if (W.ZadLibrary) tabs.appendChild(btn("ls-lib", "المكتبة", function () { W.ZadLibrary.open(session.level); }));
    ui.stage = h("div", { "class": "ls-stage" });
    ui.title = h("b", { text: "الدرس" });
    view([
      h("header", { "class": "ls-top" }, [btn("ls-end", "إنهاء الدرس", end), ui.title, btn("ls-board", "السبورة", function () { B.open(); })]),
      ui.stage, tabs
    ], "ls-lesson");
    idle();
  }
  function idle() {
    ui.stage.textContent = "";
    ui.stage.appendChild(h("div", { "class": "ls-idle" }, [
      h("img", { src: "../images/owl/owl-explaining.webp", alt: "بومة زاد", "class": "ls-owl" }),
      h("p", { text: "اشرح على السبورة، أو اختر نشاطًا من الأسفل." }),
      btn("ls-go", "افتح السبورة", function () { B.open(); })
    ]));
  }
  function run(id) {
    var a = ACTS.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    session.act = id; if (session.used.indexOf(id) < 0) session.used.push(id); record();
    ui.title.textContent = a.name;
    [].forEach.call(ui.root.querySelectorAll(".ls-tab"), function (b) {
      var on = b.getAttribute("data-act") === id; b.setAttribute("aria-pressed", on); if (on && b.scrollIntoView) b.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
    run_ = null; a.run(session.level);
  }
  function screen(question, body, send) {
    ui.stage.textContent = "";
    var fb = h("p", { "class": "ls-fb", role: "status" });
    var foot = h("div", { "class": "ls-foot" }, [send ? btn("ls-link", "أرسل إلى السبورة", send) : null]);
    ui.stage.appendChild(h("h3", { "class": "ls-q", text: question }));
    ui.stage.appendChild(h("div", { "class": "ls-body" }, body));
    ui.stage.appendChild(fb); ui.stage.appendChild(foot);
    ui.stage.scrollTop = 0;
    return { fb: fb, foot: foot };
  }
  function finish(s) {               // انتهت جولة من النشاط
    session.done = true; (session.ok = session.ok || {})[session.act] = 1; record();
    ui.stage.textContent = "";
    var id = session.act;
    if (run_) run_.finish();
    var fed = run_ && R().summary(run_);
    ui.stage.appendChild(h("div", { "class": "ls-idle" }, [
      h("p", { "class": "ls-big", text: "⭐ أحسنت ⭐" }), s ? h("p", { text: s }) : null, fed,
      btn("ls-go", "مرة أخرى", function () { run(id); }),
      btn("ls-link", "إلى السبورة", function () { B.open(); })
    ]));
  }
  /* سؤال باختيارات: make(i) ترجع {q, show, choices:[{label,node,ok}], send} */
  function quiz(n, make) {
    var i = 0;
    (function next() {
      var it = make(i), answered = false, missed = false, s;
      var opts = h("div", { "class": "ls-choices" }, shuffle(it.choices).map(function (c) {
        var b = btn("ls-choice", c.label, function () {
          if (answered) return;
          if (!c.ok) { missed = true; b.classList.add("no"); s.fb.textContent = "حاول مرة أخرى"; return; }
          answered = true; score(i, !missed, it.q + (it.show && it.show[0] && it.show[0].textContent ? " " + it.show[0].textContent : ""), c.label); b.classList.add("yes"); s.fb.textContent = "أحسنت ⭐";
          s.foot.appendChild(btn("ls-go small", "التالي", function () { i++; if (i >= n) finish(); else next(); }));
        }, c.node ? [c.node] : null);
        if (c.ok) b.setAttribute("data-ok", "1");
        return b;
      }));
      s = screen(it.q, [h("div", { "class": "ls-show" }, it.show || []), opts], it.send);
      s.fb.textContent = digits(i + 1) + " من " + digits(n);
    })();
  }
  /* بطاقات استكشاف للأصغر سنًا */
  function explore(list, make) {
    var i = 0;
    (function next() {
      var it = make(list[i]), s = screen(it.q, [h("div", { "class": "ls-show big" }, it.show)], it.send);
      s.fb.textContent = digits(i + 1) + " من " + digits(list.length);
      s.foot.appendChild(btn("ls-go small", "التالي", function () { i++; if (i >= list.length) finish(); else next(); }));
    })();
  }
  function word(t) { return h("span", { "class": "ls-word", text: t }); }
  function startsWith(letter) { return P.filter(function (p) { return plain(p[1]) === letter; }); }
  var WITH = B.letters.filter(function (l) { return startsWith(l).length; });

  function letters(level) {
    if (level === "a") return explore(some(WITH, ROUNDS), function (l) {
      var p = some(startsWith(l), 1)[0];
      return { q: l + " — " + p[1], show: [word(l), img(p[0], p[1])], send: function () { B.text(l); B.picture(p[0]); } };
    });
    var ls = some(WITH, ROUNDS);
    quiz(ls.length, function (i) {
      var l = ls[i], right = some(startsWith(l), 1)[0], wrong = some(P.filter(function (p) { return plain(p[1]) !== l; }), 2);
      if (level === "c") return { q: "بأي حرف تبدأ الكلمة؟", show: [img(right[0], right[1])], send: function () { B.picture(right[0]); },
        choices: [{ label: l, ok: true }].concat(some(WITH.filter(function (x) { return x !== l; }), 2).map(function (x) { return { label: x }; })) };
      return { q: "أي صورة تبدأ بالحرف؟", show: [word(l)], send: function () { B.text(l); },
        choices: [right].concat(wrong).map(function (p) { return { label: p[1], node: img(p[0], p[1]), ok: p === right }; }) };
    });
  }
  function words(level) {
    var short = P.filter(function (p) { return p[1].length <= (level === "a" || level === "b" ? 4 : 7); });
    if (level === "a") return explore(some(short, ROUNDS), function (p) {
      return { q: p[1], show: [img(p[0], p[1]), word(p[1])], send: function () { B.picture(p[0]); B.text(p[1]); } };
    });
    var list = some(short, ROUNDS);
    quiz(list.length, function (i) {
      var p = list[i], others = some(P.filter(function (x) { return x !== p && x[1] !== p[1]; }), 2), all = [p].concat(others);
      if (level === "b") return { q: "اقرأ، ثم اختر الصورة", show: [word(p[1])], send: function () { B.text(p[1]); },
        choices: all.map(function (x) { return { label: x[1], node: img(x[0]), ok: x === p }; }) };
      if (level === "c") return { q: "اختر الكلمة المناسبة", show: [img(p[0])], send: function () { B.picture(p[0]); },
        choices: all.map(function (x) { return { label: x[1], ok: x === p }; }) };
      var k = rnd(0, p[1].length - 1), miss = p[1][k], shown = p[1].slice(0, k) + " ؟ " + p[1].slice(k + 1);
      return { q: "ما الحرف الناقص؟", show: [img(p[0], p[1]), word(shown)], send: function () { B.picture(p[0]); B.text(shown); },
        choices: [{ label: miss, ok: true }].concat(some(B.letters.filter(function (x) { return x !== miss && x !== plain(miss); }), 2).map(function (x) { return { label: x }; })) };
    });
  }
  function numbers(right, min, max, n) {
    var set = [right];
    while (set.length < n) { var v = rnd(Math.max(min, right - 4), Math.min(max, right + 4)); if (set.indexOf(v) < 0) set.push(v); }
    return set.map(function (v) { return { label: digits(v), ok: v === right }; });
  }
  function count(level) {
    var max = level === "a" ? 3 : level === "b" ? 10 : 20;
    quiz(ROUNDS, function () {
      if (level === "d") {
        var a = rnd(10, 999), b; do { b = rnd(10, 999); } while (b === a);
        return { q: "أيّ العددين أكبر؟", send: function () { B.text(digits(a) + "   ،   " + digits(b)); },
          choices: [{ label: digits(a), ok: a > b }, { label: digits(b), ok: b > a }] };
      }
      var n = rnd(1, max), p = some(P, 1)[0], pics = [];
      for (var i = 0; i < n; i++) pics.push(img(p[0], p[1]));
      return { q: "كم العدد؟", show: [h("div", { "class": "ls-count" + (n > 10 ? " many" : "") }, pics)], send: function () { B.text(digits(n)); },
        choices: numbers(n, 1, max, 3) };
    });
  }
  function math(level) {
    quiz(ROUNDS, function () {
      var ops = level === "d" ? ["+", "−", "×", "÷"] : ["+", "−"], op = some(ops, 1)[0], max = level === "b" ? 10 : level === "c" ? 20 : 1000, a, b, r;
      if (level === "b") op = "+";
      if (op === "+") { a = rnd(1, max - 1); b = rnd(1, max - a); r = a + b; }
      else if (op === "−") { a = rnd(2, max); b = rnd(1, a - 1); r = a - b; }
      else if (op === "×") { a = rnd(2, 10); b = rnd(2, 10); r = a * b; }
      else { b = rnd(2, 10); r = rnd(2, 10); a = b * r; }
      var eq = digits(a) + " " + op + " " + digits(b) + " = ";
      return { q: "احسب", show: [word(eq + "؟")], send: function () { B.text(eq); }, choices: numbers(r, 0, Math.max(max, 100), 3) };
    });
  }
  /* التوصيل: المس كلمة ثم صورتها */
  function match(level) {
    var n = level === "a" ? 2 : level === "b" ? 3 : 4, set = some(P, n), chosen = null, left = n, s, missed = {};
    function side(cls, list, make) {
      return h("div", { "class": "ls-col " + cls }, list.map(function (p) {
        var b = btn("ls-choice", p[1], function () {
          if (b.disabled) return;
          if (cls === "words") { if (chosen) chosen.b.classList.remove("on"); chosen = { p: p, b: b }; b.classList.add("on"); s.fb.textContent = "الآن المس الصورة"; return; }
          if (!chosen) { s.fb.textContent = "المس الكلمة أولًا"; return; }
          if (chosen.p !== p) { missed[chosen.p[0]] = 1; s.fb.textContent = "حاول مرة أخرى"; return; }
          score(p[0], !missed[p[0]], "صورة الكلمة", p[1]);
          [b, chosen.b].forEach(function (x) { x.disabled = true; x.classList.remove("on"); x.classList.add("yes"); });
          chosen = null; s.fb.textContent = "أحسنت ⭐"; if (!--left) setTimeout(function () { if (session && session.act === "match") finish(); }, 700);
        }, make(p));
        b.setAttribute("data-k", p[0]); return b;
      }));
    }
    s = screen("صِل الكلمة بصورتها", [h("div", { "class": "ls-match" }, [side("words", shuffle(set), function (p) { return [word(p[1])]; }), side("imgs", shuffle(set), function (p) { return [img(p[0])]; })])]);
  }
  /* التصنيف: اسحب الصورة إلى سلتها، أو المسها ثم المس السلة */
  function sort(level) {
    var kinds = level === "d" ? ["animal", "fruit", "ride"] : some(["animal", "fruit", "ride"], 2), per = level === "a" ? 1 : level === "b" ? 2 : level === "c" ? 3 : 2;
    var items = [], chosen = null, left, s, missed = {};
    kinds.forEach(function (k) { items = items.concat(some(P.filter(function (p) { return p[2] === k; }), per)); });
    left = items.length;
    var pool = h("div", { "class": "ls-pool" }), bins = kinds.map(function (k) {
      var b = btn("ls-bin", KINDS[k], function () { if (chosen) drop(chosen, b); else s.fb.textContent = "المس صورة أولًا"; }, [h("b", { text: KINDS[k] }), h("div")]);
      b.setAttribute("data-kind", k); return b;
    });
    function drop(item, bin) {
      item.el.classList.remove("on"); chosen = null;
      if (item.p[2] !== bin.getAttribute("data-kind")) { missed[item.p[0]] = 1; s.fb.textContent = "حاول مرة أخرى"; return; }
      score(item.p[0], !missed[item.p[0]], "أين " + item.p[1] + "؟", KINDS[item.p[2]]);
      bin.lastChild.appendChild(img(item.p[0], item.p[1])); item.el.remove(); s.fb.textContent = "أحسنت ⭐";
      if (!--left) setTimeout(function () { if (session && session.act === "sort") finish(); }, 700);
    }
    shuffle(items).forEach(function (p) {
      var el = h("button", { type: "button", "class": "ls-drag", "aria-label": p[1], "data-k": p[2] }, [img(p[0])]), item = { p: p, el: el }, start = null, moved = false;
      el.addEventListener("pointerdown", function (e) { start = [e.clientX, e.clientY]; moved = false; try { el.setPointerCapture(e.pointerId); } catch (x) {} });
      el.addEventListener("pointermove", function (e) {
        if (!start) return;
        var dx = e.clientX - start[0], dy = e.clientY - start[1]; if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
        if (moved) { el.style.transform = "translate(" + dx + "px," + dy + "px)"; el.style.zIndex = 3; }
      });
      function release(e) {
        if (!start) return; start = null; el.style.transform = ""; el.style.zIndex = "";
        if (!moved || e.type === "pointercancel") return;
        var bin = bins.filter(function (b) { var r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; })[0];
        if (bin) drop(item, bin);
      }
      el.addEventListener("pointerup", release); el.addEventListener("pointercancel", release);
      el.addEventListener("click", function () {
        if (moved) { moved = false; return; }
        if (chosen) chosen.el.classList.remove("on");
        chosen = item; el.classList.add("on"); s.fb.textContent = "الآن المس السلة";
      });
      pool.appendChild(el);
    });
    s = screen("ضع كل صورة في مكانها", [pool, h("div", { "class": "ls-bins" }, bins)]);
  }
  function gallery() {
    var grid = h("div", { "class": "ls-grid" });
    var s = screen("المس صورة لتشرحها على السبورة", [grid]);
    P.forEach(function (p) {
      grid.appendChild(btn("ls-pic", p[1], function () { B.picture(p[0]); B.text(p[1]); session.done = true; record(); }, [img(p[0]), h("small", { text: p[1] })]));
    });
    s.fb.textContent = "";
  }

  /* ───── الإنهاء والسجل ───── */
  function ask(msg, choices) {
    var box = h("div", { "class": "ls-dialog", role: "dialog", "aria-modal": "true" }, [h("p", { text: msg })]);
    var wrap = h("div", { "class": "ls-shade" }, [box]);
    choices.forEach(function (c) { box.appendChild(btn("ls-chip " + (c[2] || ""), c[0], function () { wrap.remove(); if (c[1]) c[1](); })); });
    D.body.appendChild(wrap);
  }
  function close() { record(); if (W.ZadSessions) W.ZadSessions.endSolo(session.at); session = null; B.backLabel("الفصل", "رجوع للفصل"); setup(); }
  function end() {
    if (D.querySelector(".ls-shade")) return;
    if (!B.unsaved()) return ask("تنهي الدرس؟", [["أنهِ الدرس", close, "danger"], ["أكمل الدرس"]]);
    ask("في السبورة عمل لم تحفظه في «لوحاتي».", [
      ["احفظ وأنهِ", function () {
        if (B.save()) close();
        else ask("لم يُحفظ: «لوحاتي» ممتلئة (٣) أو مساحة الجهاز لا تكفي.", [["أنهِ دون حفظ", close, "danger"], ["أكمل الدرس"]]);
      }], ["أنهِ دون حفظ", close, "danger"], ["أكمل الدرس"]]);
  }
  function log() {
    var list = read();
    view([h("div", { "class": "ls-card" }, [
      h("h2", { text: "سجل الدروس" }),
      h("p", { "class": "ls-note", text: "على هذا الجهاز فقط، دون أي بيانات عن الطفل. يراه من يستعمل الجهاز." }),
      list.length ? null : h("p", { text: "لا توجد دروس بعد." })
    ].concat(list.map(function (x) {
      var when = new Date(x.at).toLocaleString("ar-OM", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
      var used = (x.acts || []).map(actName).join("، ") || "السبورة";
      return h("div", { "class": "ls-row" }, [
        h("div", {}, [h("b", { text: when }), h("span", { text: levelName(x.level) + " · " + used }), h("span", { "class": x.done ? "ok" : "", text: x.done ? "مكتمل" : "لم يكتمل" })]),
        btn("ls-chip", "أعد الدرس", function () { pick.level = x.level; pick.act = (x.acts && x.acts[0]) || "board"; start(pick.level, pick.act); })
      ]);
    })).concat([h("div", { "class": "ls-chips" }, [
      list.length ? btn("ls-chip danger", "امسح السجل", function () { ask("تمسح سجل الدروس كله؟", [["امسح", function () { write([]); log(); }, "danger"], ["إلغاء"]]); }) : null,
      btn("ls-chip", "رجوع", setup)
    ])]))], "ls-setup");
  }

  /* للمعاينة من «إدارة فصلي»: يفتح نشاطًا واحدًا مباشرة */
  W.ZadLessonUI = { preview: function (id) {
    var a = ALL.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    ACTS = ALL; var lv = a.levels.indexOf("b") >= 0 ? "b" : a.levels[0]; open(); start(lv, id);
  } };
  W.ZadLesson = { P: P, digits: digits, rnd: rnd, shuffle: shuffle, some: some, levels: LEVELS };
  ui = { root: h("section", { id: "ls", "aria-label": "الفصل الفردي", hidden: "" }) };
  D.body.appendChild(ui.root);
  D.getElementById("lesson").addEventListener("click", open);
  if (history.state && history.state.ls) history.replaceState(null, "", location.href);
  W.addEventListener("popstate", function () {
    var st = history.state || {};
    if (st.wb) return;
    if (st.ls) return;                                   // رجعنا من السبورة إلى الدرس
    if (ui.root.hidden) return;
    if (session) { history.pushState({ ls: 1 }, "", location.href); end(); }   // زر الرجوع أثناء الدرس يطلب التأكيد
    else show(false);
  });
})();
