/* فصلي مع زاد — «مكتبة الدروس» (المرحلة الخامسة).
   لا تكرر السبورة ولا الفصل: الدرس يُعرض على السبورة نفسها، وسؤال الفصل الجماعي يمر بدوال الفصل نفسها (الخادم يتحقق من المعلم).
   «دروسي» محفوظة على هذا الجهاز فقط: لا قاعدة بيانات ولا بيانات أطفال. المحتوى الجاهز للقراءة فقط. */
(function () {
  "use strict";
  var D = document, W = window, B = W.ZadBoard, Z = W.ZadLesson, DATA = W.ZadLessons, KEY = "zad_class_lessons", N = DATA.names;
  var SUBJECTS = [["arabic", "العربية"], ["math", "الرياضيات"], ["science", "العلوم"], ["skills", "المهارات"]];
  var TYPES = [["explain", "شرح"], ["vocab", "صور ومفردات"], ["trace", "كتابة وتتبع"], ["match", "توصيل"], ["sort", "سحب وتصنيف"], ["order", "ترتيب"], ["choice", "اختيار من متعدد"], ["tf", "صح أو خطأ"], ["pattern", "أكمل النمط"], ["sheet", "ورقة عمل"]];
  var STATUS = { draft: "مسودة", ready: "ظاهر", hidden: "مخفي" };
  var exit = null;   // يعود إلى «إدارة فصلي» بعد التحرير
  var root, panel, filter = { tab: "all", q: "", level: "", subject: "", topic: "" }, play = null, draft = null;

  function h(tag, attrs, kids) {
    var e = D.createElement(tag);
    for (var k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function btn(cls, label, fn, kids) {
    var b = h("button", { type: "button", "class": cls }, kids);
    if (!kids) b.textContent = label; else b.setAttribute("aria-label", label);
    if (fn) b.addEventListener("click", fn); return b;
  }
  function img(code, alt) { return h("img", { src: "../images/zad/" + code + ".webp", alt: alt || "", draggable: "false" }); }
  function name(list, id) { var x = list.filter(function (a) { return a[0] === id; })[0]; return x ? x[1] : ""; }
  var d = Z.digits;
  function young(level) { return level === "a" || level === "b"; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ───── دروسي (على هذا الجهاز) ───── */
  function mine() { try { var l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function store(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { toast("لم يُحفظ: مساحة الجهاز لا تكفي"); return false; } }
  function put(les) {
    var list = mine(), i = -1; list.forEach(function (x, k) { if (x.id === les.id) i = k; });
    if (i < 0) { if (list.length >= 30) { toast("وصلت إلى ٣٠ درسًا. احذف درسًا أولًا."); return false; } list.unshift(les); } else list[i] = les;
    return store(list);
  }
  function fresh(from) {
    var x = from ? clone(from) : { level: "b", subject: "arabic", topic: "", title: "", desc: "", cover: "1f4da", steps: [] };
    x.id = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); x.status = "draft"; x.own = true;
    if (from) x.title = ("نسخة من " + x.title).slice(0, 60);
    return x;
  }

  function toast(msg) { var t = h("div", { "class": "lv-toast lb-toast", role: "status", text: msg }); D.body.appendChild(t); setTimeout(function () { t.remove(); }, 2800); }
  function ask(msg, choices) {
    var box = h("div", { "class": "ls-dialog", role: "dialog", "aria-modal": "true" }, [h("p", { text: msg })]);
    var wrap = h("div", { "class": "ls-shade lb-shade" }, [box]);
    choices.forEach(function (c) { box.appendChild(btn("ls-chip " + (c[2] || ""), c[0], function () { wrap.remove(); if (c[1]) c[1](); })); });
    D.body.appendChild(wrap);
  }
  function hosting() { return !!(W.ZadLive && W.ZadLive.hosting()); }

  /* ───── فتح المكتبة وإغلاقها ───── */
  var after = null;
  function open(level) {
    if (B.liveRole_() === "student") return;
    if (!root.hidden) return;
    if (typeof level === "string") filter.level = level;
    var st = {}; for (var k in history.state || {}) st[k] = history.state[k]; st.lb = 1;
    history.pushState(st, "", location.href);
    root.hidden = false; D.documentElement.classList.add("lb-open"); browse();
  }
  function hide() { root.hidden = true; D.documentElement.classList.remove("lb-open"); root.textContent = ""; }
  function close(then) { after = then || null; if (history.state && history.state.lb) history.back(); else { hide(); if (after) { var f = after; after = null; f(); } } }

  function page(title, back, kids) {
    root.textContent = "";
    root.appendChild(h("header", { "class": "lb-top" }, [btn("lb-back", "رجوع", back), h("h2", { text: title })]));
    var body = h("div", { "class": "lb-body" }, kids); root.appendChild(body); root.scrollTop = 0; return body;
  }
  function chips(list, on, pick, label) {
    return h("div", { "class": "lb-chips", role: "group", "aria-label": label || "" }, list.map(function (x) { var b = btn("ls-chip", x[1], function () { pick(x[0]); }); b.setAttribute("aria-pressed", x[0] === on); return b; }));
  }
  function shared() { var off = W.ZadCfg ? W.ZadCfg.get().hide.lessons : []; return DATA.list.filter(function (x) { return off.indexOf(x.id) < 0; }); }
  function visible() {
    var list = filter.tab === "mine" ? mine() : shared().concat(mine().filter(function (x) { return x.status === "ready"; }));
    if (filter.tab === "fav") { var f = favs(); list = list.filter(function (x) { return f.indexOf(x.id) >= 0; }); }
    var q = filter.q.trim().replace(/[أإآ]/g, "ا");
    return list.filter(function (x) {
      if (filter.level && x.level !== filter.level) return false;
      if (filter.subject && x.subject !== filter.subject) return false;
      if (filter.topic && x.topic !== filter.topic) return false;
      return !q || (x.title + " " + x.desc + " " + x.topic).replace(/[أإآ]/g, "ا").indexOf(q) >= 0;
    });
  }
  var FAV = "zad_class_fav";
  function favs() { try { var l = JSON.parse(localStorage.getItem(FAV)); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function fav(id) {
    var l = favs(), i = l.indexOf(id); if (i < 0) l.unshift(id); else l.splice(i, 1);
    try { localStorage.setItem(FAV, JSON.stringify(l)); return true; } catch (e) { toast("لم يُحفظ: مساحة الجهاز لا تكفي"); return false; }
  }
  function tag(les) { return les.own ? (filter.tab === "mine" ? STATUS[les.status] : "من إعدادك") : "تجريبي"; }
  function browse() {
    var grid = h("div", { "class": "lb-grid" }), count = h("p", { "class": "lb-count", role: "status" });
    function fill() {
      var list = visible(); grid.textContent = "";
      list.forEach(function (x) {
        grid.appendChild(btn("lb-card", x.title, function () { preview(x); }, [img(x.cover), h("b", { text: x.title || "درس بلا عنوان" }), h("small", { text: x.desc }),
          h("span", { "class": "lb-tags" }, [h("i", { text: name(Z.levels, x.level) }), h("i", { "class": x.own ? "own" : "trial", text: tag(x) })])]));
      });
      count.textContent = list.length ? "عدد الدروس: " + d(list.length) : filter.tab === "fav" ? "لا دروس مفضلة بعد. افتح درسًا واضغط «أضف إلى المفضلة»." : filter.tab === "mine" ? "لا دروس لك بعد. أنشئ درسًا، أو انسخ درسًا جاهزًا وعدّله." : "لا يوجد درس بهذه الاختيارات.";
    }
    var search = h("input", { type: "search", "class": "lb-search", placeholder: "ابحث عن درس", "aria-label": "ابحث عن درس" });
    search.value = filter.q; search.addEventListener("input", function () { filter.q = search.value; fill(); });
    var pool = filter.tab === "mine" ? mine() : shared().concat(mine().filter(function (x) { return x.status === "ready"; }));
    var topics = []; pool.forEach(function (x) { if (x.topic && (!filter.subject || x.subject === filter.subject) && (!filter.level || x.level === filter.level) && topics.indexOf(x.topic) < 0) topics.push(x.topic); });
    if (topics.indexOf(filter.topic) < 0) filter.topic = "";
    var sel = h("select", { "class": "lb-topic", "aria-label": "الموضوع" }, [h("option", { value: "", text: "كل الموضوعات" })].concat(topics.map(function (t) { return h("option", { value: t, text: t }); })));
    sel.value = filter.topic; sel.addEventListener("change", function () { filter.topic = sel.value; fill(); });
    function set(key) { return function (v) { filter[key] = v; browse(); }; }
    function drop(key, label, all, list) {
      var e = h("select", { "aria-label": label }, [h("option", { value: "", text: all })].concat(list.map(function (o) { return h("option", { value: o[0], text: o[1] }); })));
      e.value = filter[key]; e.addEventListener("change", function () { filter[key] = e.value; browse(); }); return e;
    }
    sel.className = "";
    page("مكتبة الدروس", function () { close(); }, [
      chips([["all", "كل الدروس"], ["fav", "المفضلة"], ["mine", "دروسي"]], filter.tab, set("tab"), "القسم"),
      h("div", { "class": "lb-find" }, [search]),
      h("div", { "class": "lb-find" }, [drop("level", "العمر أو الصف", "كل الأعمار", Z.levels), drop("subject", "المادة", "كل المواد", SUBJECTS), sel]),
      filter.tab === "mine" ? h("div", { "class": "lb-chips" }, [btn("ls-chip lb-main", "درس جديد", function () { edit(fresh()); })]) : null,
      h("p", { "class": "lb-note", text: filter.tab === "mine" ? "دروسك محفوظة على هذا الجهاز فقط. «ظاهر» يضيف الدرس إلى «كل الدروس» على هذا الجهاز." : "الدروس الجاهزة تجريبية: لم يراجعها معلم بعد، ولا تتبع منهجًا رسميًا." }),
      count, grid]);
    fill();
  }
  function summary(s) {
    var t = s.t;
    if (t === "explain") return [s.big, s.text].filter(Boolean).join(" · ");
    if (t === "vocab" || t === "match") return (s.items || s.pics).map(function (c) { return N[c]; }).join("، ");
    if (t === "trace") return s.glyph;
    if (t === "sort") return (s.q || "") + " (" + s.bins.map(function (b) { return b.name; }).join(" / ") + ")";
    if (t === "sheet") return s.title;
    if (t === "pattern") return s.seq.map(function (c) { return N[c]; }).join("، ") + "، ؟";
    return s.q;
  }
  function preview(les) {
    var body = page("معاينة الدرس", browse, [
      h("div", { "class": "lb-head" }, [img(les.cover), h("h3", { text: les.title || "درس بلا عنوان" }), h("p", { text: les.desc }),
        h("p", { "class": "lb-note", text: name(Z.levels, les.level) + " · " + name(SUBJECTS, les.subject) + (les.topic ? " · " + les.topic : "") + " · " + (les.own ? "من إعدادك، على هذا الجهاز" : "محتوى تجريبي لم يراجعه معلم") })]),
      h("ol", { "class": "lb-steps" }, les.steps.map(function (s) {
        var pics = s.items && s.t === "vocab" ? s.items : s.pics || (s.show && s.show.img ? [s.show.img] : []);
        return h("li", {}, [h("b", { text: name(TYPES, s.t) }), h("span", { text: summary(s) }), pics.length ? h("span", { "class": "lb-thumbs" }, pics.slice(0, 4).map(function (c) { return img(c, N[c]); })) : null]);
      })),
      young(les.level) ? h("p", { "class": "lb-note", text: "للصغار: يقرأ الكبير التعليمات، والإجابة بلمس الصور." }) : null,
      hosting() ? h("p", { "class": "lb-note", text: "في الفصل الجماعي: يرى الطلاب السبورة، وتتحول أنشطة التوصيل والتصنيف والترتيب إلى أسئلة يجيبون عنها من أجهزتهم." }) : null]);
    if (!hosting() && W.ZadReports) { body.appendChild(h("p", { "class": "lb-note", text: "من يتعلم؟ (دون أسماء)" })); body.appendChild(W.ZadReports.kidChips()); }
    var acts = h("div", { "class": "lb-actions" });
    if (les.steps.length) acts.appendChild(btn("ls-chip lb-main", "شغّل الدرس", function () { start(les); }));
    var on = favs().indexOf(les.id) >= 0;
    var star = btn("ls-chip", on ? "★ في المفضلة" : "☆ أضف إلى المفضلة", function () { if (fav(les.id)) preview(les); }); star.setAttribute("aria-pressed", on); acts.appendChild(star);
    acts.appendChild(btn("ls-chip", "انسخ لتعديله", function () { edit(fresh(les)); }));
    if (les.own) {
      acts.appendChild(btn("ls-chip", "عدّل", function () { edit(clone(les)); }));
      acts.appendChild(btn("ls-chip", les.status === "ready" ? "أخفِ" : "أظهر", function () {
        var x = clone(les); if (x.status !== "ready" && problem(x)) return toast(problem(x));
        x.status = x.status === "ready" ? "hidden" : "ready"; if (put(x)) preview(x);
      }));
      acts.appendChild(btn("ls-chip danger", "احذف", function () { ask("تحذف «" + les.title + "» من هذا الجهاز؟", [["احذف", function () { store(mine().filter(function (x) { return x.id !== les.id; })); browse(); }, "danger"], ["إلغاء"]]); }));
    }
    body.appendChild(acts);
  }

  /* ───── تشغيل الدرس على السبورة ───── */
  function wrapText(t, n) { var out = [], line = ""; String(t).split(" ").forEach(function (w) { if (line && (line + " " + w).length > n) { out.push(line); line = w; } else line = line ? line + " " + w : w; }); out.push(line); return out.join("\n"); }
  function row(codes, fy, fs) {
    var per = Math.min(codes.length, 6);
    return codes.map(function (c, i) {
      var r = Math.floor(i / per), k = i % per, n = r ? codes.length - per : per;
      return { img: c, fx: 0.5 + ((n - 1) / 2 - k) * Math.min(0.94 / per, 0.3), fy: fy + r * fs * 0.8, fs: Math.min(fs, codes.length > 3 ? fs * 0.7 : fs) };
    });
  }
  function slide(s) {
    var out = [];
    if (s.t === "explain") {
      if (s.big) out.push({ str: s.big, fx: 0.5, fy: 0.2, fs: 0.22, c: "#4B1E91" });
      if (s.pics && s.pics.length) out = out.concat(row(s.pics, s.big ? 0.52 : 0.4, 0.24));
      if (s.text) out.push({ str: wrapText(s.text, 26), fx: 0.5, fy: s.big || (s.pics && s.pics.length) ? 0.84 : 0.45, fs: 0.085 });
    } else if (s.t === "vocab") {
      var n = s.items.length, cols = n <= 2 ? n : n <= 4 ? 2 : 3, rows = Math.ceil(n / cols);
      s.items.forEach(function (c, i) {
        var x = 0.5 + ((cols - 1) / 2 - i % cols) * (0.9 / cols), y = (Math.floor(i / cols) + 0.5) / rows;
        out.push({ img: c, fx: x, fy: y - 0.08 / rows, fs: rows > 1 ? 0.24 : 0.34 }); out.push({ str: N[c], fx: x, fy: y + 0.33 / rows, fs: 0.08, fw: 0.9 / cols });
      });
    } else if (s.t === "trace") {
      out.push({ str: "تتبّع ثم اكتب وحدك", fx: 0.5, fy: 0.1, fs: 0.07 });
      out.push({ str: s.glyph, fx: 0.5, fy: 0.52, fs: 0.5, c: "#CFC6E4", fw: 0.85 });
    } else if (s.t === "sheet") {
      out.push({ str: wrapText(s.title, 28), fx: 0.5, fy: 0.12, fs: 0.085, c: "#4B1E91" });
      s.lines.forEach(function (l, i) { out.push({ str: l, fx: 0.5, fy: 0.3 + i * (0.62 / Math.max(3, s.lines.length)), fs: 0.085 }); });
    }
    return out;
  }
  function askSlide(a) {
    var out = [{ str: wrapText(a.q, 24), fx: 0.5, fy: 0.24, fs: 0.1, c: "#4B1E91" }], s = a.show || {};
    if (s.img) { var list = []; for (var i = 0; i < (s.n || 1); i++) list.push(s.img); out = out.concat(row(list, 0.58, 0.22)); }
    if (s.seq) out = out.concat(row(s.seq.slice().reverse(), 0.58, 0.18));
    if (s.text) out.push({ str: s.text, fx: 0.5, fy: 0.6, fs: 0.16 });
    return out;
  }
  function onBoard(s) { return s.t === "explain" || s.t === "vocab" || s.t === "trace" || s.t === "sheet"; }
  /* سؤال بصيغة الفصل الجماعي: {q, show, choices, answer} */
  function asked(q, show, choices, answer) {
    var right = choices[answer], list = Z.shuffle(choices);
    return { t: "ask", q: q, data: { q: q, show: show || {}, choices: list, answer: list.indexOf(right) } };
  }
  function face(c) { return { img: c, t: N[c] }; }
  function questions(s, level) {
    if (s.t === "choice") return [{ t: "ask", data: { q: s.q, show: s.show || {}, choices: clone(s.choices), answer: s.answer } }];
    if (s.t === "tf") return [{ t: "ask", data: { q: s.q, show: s.show || {}, choices: [{ t: "✓ صح" }, { t: "✗ خطأ" }], answer: s.answer ? 0 : 1 } }];
    if (s.t === "pattern") return [{ t: "ask", data: { q: "ماذا يأتي بعد؟", show: { seq: s.seq }, choices: s.choices.map(face), answer: s.answer } }];
    if (s.t === "match") return s.pics.slice(0, 4).map(function (c) {
      var others = Z.some(s.pics.filter(function (x) { return x !== c; }), 2);
      return s.same ? asked("اختر الصورة المطابقة", { img: c }, [face(c)].concat(others.map(face)), 0)
        : asked("اختر الكلمة المناسبة", { img: c }, [{ t: N[c] }].concat(others.map(function (x) { return { t: N[x] }; })), 0);
    });
    if (s.t === "sort") {
      var all = [];
      s.bins.forEach(function (b, k) { b.items.forEach(function (c) { all.push([c, k]); }); });
      return Z.some(all, 4).map(function (x) {
        var choices = s.bins.map(function (b) { var o = { t: b.name }; if (b.icon) o.img = b.icon; else if (b.color) o.color = b.color; return o; });
        return { t: "ask", data: { q: "أين نضعها؟", show: { img: x[0] }, choices: choices, answer: x[1] } };
      });
    }
    if (s.t === "order") {
      var out = [];
      for (var i = 0; i < Math.min(3, s.items.length - 1); i++) {
        var rest = s.items.slice(i + 1);
        out.push(asked(i ? "وما الذي يأتي بعد «" + s.items[i - 1] + "»؟" : s.q + ": ما الأول؟", {}, [{ t: s.items[i] }].concat(Z.some(rest, 3).map(function (t) { return { t: t }; })), 0));
      }
      return out;
    }
    return [s];
  }
  function start(les) {
    var group = hosting(), steps = [];
    les.steps.forEach(function (s) { if (group && !onBoard(s)) steps = steps.concat(questions(s, les.level)); else steps.push(s); });
    function go() { close(function () { begin(les, steps, group); }); }
    if (play) return ask("تنهي الدرس الحالي وتبدأ هذا؟", [["ابدأ الجديد", function () { finish(true); go(); }], ["إلغاء"]]);
    if (B.empty()) return go();
    ask("على السبورة عمل. يظهر الدرس مكانه، ويعود عملك كما كان عند إنهاء الدرس.", [["ابدأ الدرس", go], ["إلغاء"]]);
  }
  function begin(les, steps, group) {
    var ui = B.ui();
    B.lessonStart();
    if (W.ZadSessions) W.ZadSessions.lessonStart(les, group, steps.length);
    play = { run: !group && W.ZadReports ? W.ZadReports.start({ ref: les.id, title: les.title, level: les.level, subject: les.subject, topic: les.topic }) : null, les: les, steps: steps, group: group, i: 0, pages: [], done: [], bar: h("div", { "class": "lb-bar" }), act: h("div", { "class": "lb-act", hidden: "" }) };
    ui.root.insertBefore(play.bar, ui.root.querySelector(".wb-top"));
    ui.stage.appendChild(play.act);
    ui.root.classList.add("wb-lesson"); B.relayout();
    step(0);
  }
  function step(i) {
    if (!play || i < 0 || i >= play.steps.length) return;
    var p = play;
    if (p.shown !== undefined) p.pages[p.shown] = B.lessonPage();
    p.i = p.shown = i;
    var s = p.steps[i];
    if (onBoard(s) && W.ZadSessions) W.ZadSessions.step(p.les.id, p.group, i);
    p.prev = i ? btn("lb-nav", "السابق", function () { step(p.i - 1); }) : h("span", { "class": "lb-nav" });
    p.bar.textContent = "";
    p.bar.appendChild(btn("lb-nav end", "إنهاء", function () { endAsk(); }));
    p.bar.appendChild(p.prev);
    p.bar.appendChild(h("span", { "class": "lb-title", role: "status" }, [h("b", { text: p.les.title }), h("small", { text: d(i + 1) + " من " + d(p.steps.length) })]));
    p.bar.appendChild(i + 1 < p.steps.length ? btn("lb-nav go", "التالي", function () { step(p.i + 1); }) : h("span", { "class": "lb-nav" }));
    if (p.group) W.ZadLive.close();
    B.lessonShow(p.pages[i], onBoard(s) ? slide(s) : s.t === "ask" ? askSlide(s.data) : []);
    if (onBoard(s)) { p.act.hidden = true; p.act.textContent = ""; } else activity(s);
  }
  function endAsk() {                 // تأكيد الإنهاء، ومعه نتيجة أنشطة الدرس إن وُجدت
    ask("تنهي الدرس؟ يعود عملك السابق على السبورة.", [["أنهِ الدرس", function () { finish(); }, "danger"], ["أكمل"]]);
    var fed = play && play.run && W.ZadReports.summary(play.run), box = D.querySelector(".lb-shade .ls-dialog");
    if (fed && box) box.insertBefore(fed, box.children[1]);
  }
  /* سجّل إجابة: المفتاح رقم الخطوة مع العنصر حتى لا تتكرر */
  function score(item, firstTry, q, right) { if (play && play.run) play.run.answer(play.i + ":" + item, firstTry, q, right); }
  function finish(keep) {
    if (!play) return;
    var p = play; play = null;
    if (p.run) p.run.finish(p.steps.every(function (s, i) { return onBoard(s) || p.done[i]; }));
    if (W.ZadSessions) W.ZadSessions.lessonEnd(p.group);
    var ui = B.ui();
    p.bar.remove(); p.act.remove(); ui.root.classList.remove("wb-lesson");
    if (p.group && hosting()) W.ZadLive.close();
    var wasClosed = B.lessonEnd(); B.relayout();
    if (!keep && wasClosed && !p.group && history.state && history.state.wb) history.back();
  }
  /* النشاط يظهر داخل إطار السبورة، و«ارسم» يخفيه مؤقتًا */
  function activity(s) {
    var p = play, box = p.act; box.textContent = ""; box.hidden = false;
    var q = s.t === "pattern" ? "ماذا يأتي بعد؟" : s.t === "ask" ? s.data.q : s.q;
    var fb = h("p", { "class": "ls-fb", role: "status" }), body = h("div", { "class": "lb-actbody" }), foot = h("div", { "class": "ls-foot" });
    var reopen = btn("lb-reopen", "النشاط", function () { reopen.remove(); box.hidden = false; });
    foot.appendChild(btn("ls-link", "ارسم على السبورة", function () { box.hidden = true; B.ui().stage.appendChild(reopen); }));
    var old = B.ui().stage.querySelector(".lb-reopen"); if (old) old.remove();
    box.appendChild(h("h3", { "class": "ls-q", text: q })); box.appendChild(body); box.appendChild(fb); box.appendChild(foot);
    function done() {
      fb.textContent = "أحسنت ⭐"; p.done[p.i] = true; if (W.ZadSessions) W.ZadSessions.step(p.les.id, p.group, p.i);
      if (p.i + 1 < p.steps.length) foot.appendChild(btn("ls-go small", "التالي", function () { step(p.i + 1); }));
      else foot.appendChild(btn("ls-go small", "أنهِ الدرس", function () { finish(); }));
    }
    if (s.t === "ask") return send(s.data, body, fb, foot, box);
    if (s.t === "choice" || s.t === "tf" || s.t === "pattern") return quiz(questions(s)[0].data, body, fb, done);
    if (s.t === "match") return match(s, body, fb, done);
    if (s.t === "sort") return sort(s, body, fb, done);
    if (s.t === "order") return order(s, body, fb, done);
  }
  function faceNode(c) {
    if (c.img) { var g = []; for (var i = 0; i < (c.n || 1); i++) g.push(img(c.img, c.t)); return c.n ? h("span", { "class": "lb-many" }, g) : g[0]; }
    return c.color ? h("span", { "class": "lb-swatch", style: "background:" + c.color }) : h("span", { text: c.t });
  }
  function showNode(s) {
    var kids = [];
    if (s.img) for (var i = 0; i < (s.n || 1); i++) kids.push(img(s.img, N[s.img]));
    (s.seq || []).forEach(function (c) { kids.push(img(c, N[c])); });
    if (s.seq) kids.push(h("b", { text: "؟" }));
    if (s.text) kids.push(h("b", { text: s.text }));
    return h("div", { "class": "lb-show" + (s.n > 3 || s.seq ? " many" : ""), dir: "rtl" }, kids);
  }
  function quiz(a, body, fb, done) {
    var over = false, missed = false;
    body.appendChild(showNode(a.show));
    body.appendChild(h("div", { "class": "ls-choices" }, a.choices.map(function (c, i) {
      var b = btn("ls-choice", c.t, function () {
        if (over) return;
        if (a.answer >= 0 && i !== a.answer) { missed = true; b.classList.add("no"); fb.textContent = "حاول مرة أخرى"; return; }
        over = true; score("q", !missed, a.q + (a.show && a.show.text ? " " + a.show.text : ""), c.t); b.classList.add("yes"); done();
      }, [faceNode(c)]);
      if (i === a.answer) b.setAttribute("data-ok", "1");
      return b;
    })));
  }
  /* في الفصل الجماعي: المعلم يرى السؤال ثم يرسله، والنتائج في لوحة الفصل */
  function send(a, body, fb, foot, box) {
    body.appendChild(showNode(a.show));
    body.appendChild(h("div", { "class": "ls-choices" }, a.choices.map(function (c, i) { return h("span", { "class": "ls-choice" + (i === a.answer ? " yes" : "") }, [faceNode(c)]); })));
    var b = btn("ls-go small lb-send", "أرسل السؤال للطلاب", function () {
      b.disabled = true;
      W.ZadLive.ask(a).then(function (r) { if (r.error) { b.disabled = false; return; } box.hidden = true; if (W.ZadSessions && play) W.ZadSessions.step(play.les.id, true, play.i); });
    });
    foot.appendChild(b);
  }
  function match(s, body, fb, done) {
    var set = Z.some(s.pics, Math.min(4, s.pics.length)), chosen = null, left = set.length, missed = {};
    function side(cls, list) {
      return h("div", { "class": "ls-col " + cls }, list.map(function (c) {
        var b = btn("ls-choice", N[c], function () {
          if (b.disabled) return;
          if (cls === "words") { if (chosen) chosen.b.classList.remove("on"); chosen = { c: c, b: b }; b.classList.add("on"); fb.textContent = "الآن المس الصورة"; return; }
          if (!chosen) { fb.textContent = "المس من العمود الأيمن أولًا"; return; }
          if (chosen.c !== c) { missed[chosen.c] = 1; fb.textContent = "حاول مرة أخرى"; return; }
          score(c, !missed[c], s.q, N[c]);
          [b, chosen.b].forEach(function (x) { x.disabled = true; x.classList.remove("on"); x.classList.add("yes"); });
          chosen = null; fb.textContent = "أحسنت ⭐"; if (!--left) done();
        }, [cls === "words" && !s.same ? h("span", { "class": "ls-word", text: N[c] }) : img(c)]);
        b.setAttribute("data-k", c); return b;
      }));
    }
    body.appendChild(h("div", { "class": "ls-match" }, [side("words", Z.shuffle(set)), side("imgs", Z.shuffle(set))]));
  }
  function sort(s, body, fb, done) {
    var items = [], chosen = null, left;
    s.bins.forEach(function (bin, k) { bin.items.forEach(function (c) { items.push([c, k]); }); });
    left = items.length; var missed = {};
    var pool = h("div", { "class": "ls-pool" }), bins = s.bins.map(function (bin, k) {
      var b = btn("ls-bin", bin.name, function () { if (chosen) drop(chosen, b); else fb.textContent = "المس صورة أولًا"; },
        [bin.icon ? img(bin.icon) : bin.color ? h("span", { "class": "lb-swatch", style: "background:" + bin.color }) : null, h("b", { text: bin.name }), h("div")]);
      b.setAttribute("data-kind", k); return b;
    });
    function drop(item, bin) {
      item.el.classList.remove("on"); chosen = null;
      if (String(item.k) !== bin.getAttribute("data-kind")) { missed[item.c] = 1; fb.textContent = "حاول مرة أخرى"; return; }
      score(item.c, !missed[item.c], "أين " + N[item.c] + "؟", s.bins[item.k].name);
      bin.lastChild.appendChild(img(item.c, N[item.c])); item.el.remove(); fb.textContent = "أحسنت ⭐"; if (!--left) done();
    }
    Z.shuffle(items).forEach(function (x) {
      var el = h("button", { type: "button", "class": "ls-drag", "aria-label": N[x[0]], "data-k": x[1] }, [img(x[0])]), item = { c: x[0], k: x[1], el: el }, from = null, moved = false;
      el.addEventListener("pointerdown", function (e) { from = [e.clientX, e.clientY]; moved = false; try { el.setPointerCapture(e.pointerId); } catch (err) { /* */ } });
      el.addEventListener("pointermove", function (e) {
        if (!from) return;
        var dx = e.clientX - from[0], dy = e.clientY - from[1]; if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
        if (moved) { el.style.transform = "translate(" + dx + "px," + dy + "px)"; el.style.zIndex = 3; }
      });
      function release(e) {
        if (!from) return; from = null; el.style.transform = ""; el.style.zIndex = "";
        if (!moved || e.type === "pointercancel") return;
        var bin = bins.filter(function (b) { var r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; })[0];
        if (bin) drop(item, bin);
      }
      el.addEventListener("pointerup", release); el.addEventListener("pointercancel", release);
      el.addEventListener("click", function () {
        if (moved) { moved = false; return; }
        if (chosen) chosen.el.classList.remove("on");
        chosen = item; el.classList.add("on"); fb.textContent = "الآن المس المكان المناسب";
      });
      pool.appendChild(el);
    });
    body.appendChild(pool); body.appendChild(h("div", { "class": "ls-bins" }, bins));
  }
  function order(s, body, fb, done) {
    var next = 0, missed = false, line = h("div", { "class": "lb-line", "aria-label": "ترتيبك" }), pool = h("div", { "class": "ls-choices" });
    var mixed = Z.shuffle(s.items);
    if (mixed.join("|") === s.items.join("|")) mixed.push(mixed.shift());
    mixed.forEach(function (t) {
      var b = btn("ls-choice lb-order", t, function () {
        if (t !== s.items[next]) { missed = true; fb.textContent = "حاول مرة أخرى"; return; }
        score(next, !missed, s.q, t); missed = false; next++; b.remove(); line.appendChild(h("span", { text: t })); fb.textContent = "أحسنت ⭐"; if (next === s.items.length) done();
      });
      pool.appendChild(b);
    });
    body.appendChild(line); body.appendChild(pool);
  }

  /* ───── إنشاء درس وتعديله ───── */
  function blank(t) {
    return { explain: { t: t, big: "", text: "", pics: [] }, vocab: { t: t, items: [] }, trace: { t: t, glyph: "" }, match: { t: t, q: "صِل الكلمة بصورتها", pics: [] },
      sort: { t: t, q: "ضع كل صورة في مكانها", bins: [{ name: "", items: [] }, { name: "", items: [] }] }, order: { t: t, q: "رتّب", items: [] },
      choice: { t: t, q: "", choices: [{ t: "" }, { t: "" }], answer: 0 }, tf: { t: t, q: "", answer: true }, pattern: { t: t, seq: [], choices: [], answer: 0 }, sheet: { t: t, title: "", lines: [] } }[t];
  }
  function stepProblem(s) {
    if (s.t === "explain") return s.big || s.text || s.pics.length ? "" : "اكتب شرحًا أو أضف صورة";
    if (s.t === "vocab") return s.items.length ? "" : "أضف صورة";
    if (s.t === "trace") return s.glyph ? "" : "اكتب الحرف أو العدد";
    if (s.t === "match") return s.pics.length >= 2 && s.pics.filter(function (c, i) { return s.pics.indexOf(c) === i; }).length === s.pics.length ? "" : "أضف صورتين مختلفتين على الأقل";
    if (s.t === "sort") return s.bins.every(function (b) { return b.name && b.items.length; }) ? "" : "سمِّ المجموعتين وأضف صورًا لكل منهما";
    if (s.t === "order") return s.items.length >= 2 && s.items.filter(function (c, i) { return s.items.indexOf(c) === i; }).length === s.items.length ? "" : "اكتب سطرين مختلفين على الأقل";
    if (s.t === "choice") return s.q && s.choices.length >= 2 && s.choices.every(function (c) { return c.t; }) && s.choices[s.answer] ? "" : "اكتب السؤال والاختيارات وحدد الصحيح";
    if (s.t === "tf") return s.q ? "" : "اكتب العبارة";
    if (s.t === "pattern") return s.seq.length >= 2 && s.choices.length === 2 && s.choices[0] !== s.choices[1] ? "" : "أضف النمط وصورتين مختلفتين للإجابة (الأولى هي الصحيحة)";
    return s.title && s.lines.length ? "" : "اكتب العنوان وسطرًا على الأقل";
  }
  function problem(x) {
    if (!x.title.trim()) return "اكتب عنوان الدرس";
    if (!x.steps.length) return "أضف خطوة على الأقل";
    for (var i = 0; i < x.steps.length; i++) { var p = stepProblem(x.steps[i]); if (p) return "الخطوة " + d(i + 1) + ": " + p; }
    return "";
  }
  function field(label, value, on, opts) {
    var e = h(opts && opts.area ? "textarea" : "input", { "aria-label": label, placeholder: label, maxlength: (opts && opts.max) || 80, rows: (opts && opts.rows) || 3 });
    e.value = value || ""; e.addEventListener("input", function () { on(e.value); }); return e;
  }
  function select(label, list, value, on) {
    var e = h("select", { "aria-label": label }, list.map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
    e.value = value; e.addEventListener("change", function () { on(e.value); }); return e;
  }
  function picker(label, list, max) {            // صور زاد فقط: المس لتضيف، والمس المختارة لتحذفها
    var chosen = h("div", { "class": "lb-chosen" });
    function draw() {
      chosen.textContent = "";
      list.forEach(function (c, i) { chosen.appendChild(btn("lb-picked", "احذف " + N[c], function () { list.splice(i, 1); draw(); }, [img(c)])); });
      chosen.appendChild(btn("ls-chip", label, function () {
        if (list.length >= max) return toast("الحد " + d(max));
        var grid = h("div", { "class": "ls-grid" }), box = h("div", { "class": "ls-dialog lb-pics", role: "dialog", "aria-modal": "true", "aria-label": label }, [h("p", { text: label }), grid]);
        var wrap = h("div", { "class": "ls-shade lb-shade" }, [box]);
        Object.keys(N).forEach(function (c) { grid.appendChild(btn("ls-pic", N[c], function () { wrap.remove(); list.push(c); draw(); }, [img(c), h("small", { text: N[c] })])); });
        box.appendChild(btn("ls-chip", "إغلاق", function () { wrap.remove(); })); D.body.appendChild(wrap);
      }));
    }
    draw(); return chosen;
  }
  function stepEditor(s, redraw) {
    var k = [];
    function text(key, label, opts) { k.push(field(label, s[key], function (v) { s[key] = v; }, opts)); }
    if (s.t === "explain") { text("big", "حرف أو عدد كبير (اختياري)", { max: 16 }); text("text", "نص الشرح", { area: 1, max: 120 }); k.push(picker("أضف صورة", s.pics, 6)); }
    if (s.t === "vocab") k.push(picker("أضف صورة", s.items, 6));
    if (s.t === "trace") text("glyph", "الحرف أو العدد أو الكلمة", { max: 8 });
    if (s.t === "match") { text("q", "التعليمات"); k.push(picker("أضف صورة", s.pics, 4)); }
    if (s.t === "sort") { text("q", "التعليمات"); s.bins.forEach(function (b, i) { k.push(field("اسم المجموعة " + d(i + 1), b.name, function (v) { b.name = v.trim(); }, { max: 20 })); k.push(picker("صور المجموعة " + d(i + 1), b.items, 4)); }); }
    if (s.t === "order") { text("q", "التعليمات"); k.push(field("العناصر بالترتيب الصحيح، كل عنصر في سطر", s.items.join("\n"), function (v) { s.items = v.split("\n").map(function (x) { return x.trim().slice(0, 24); }).filter(Boolean).slice(0, 5); }, { area: 1, max: 130, rows: 5 })); }
    if (s.t === "choice") {
      text("q", "السؤال");
      s.choices.forEach(function (c, i) { k.push(field("الاختيار " + d(i + 1), c.t, function (v) { s.choices[i] = { t: v.trim() }; }, { max: 40 })); });
      if (s.choices.length < 4) k.push(btn("ls-chip", "اختيار آخر", function () { s.choices.push({ t: "" }); redraw(); }));
      if (s.choices.length > 2) k.push(btn("ls-chip", "احذف آخر اختيار", function () { s.choices.pop(); if (s.answer >= s.choices.length) s.answer = 0; redraw(); }));
      k.push(select("الإجابة الصحيحة", s.choices.map(function (c, i) { return [String(i), "الصحيح: الاختيار " + d(i + 1)]; }), String(s.answer), function (v) { s.answer = +v; }));
    }
    if (s.t === "tf") { text("q", "العبارة"); k.push(select("الإجابة", [["1", "صح"], ["0", "خطأ"]], s.answer ? "1" : "0", function (v) { s.answer = v === "1"; })); }
    if (s.t === "pattern") { k.push(picker("أضف إلى النمط", s.seq, 6)); k.push(picker("الإجابة: الصحيحة ثم الخاطئة", s.choices, 2)); }
    if (s.t === "sheet") { text("title", "عنوان الورقة"); k.push(field("أسطر الورقة، كل سطر مسألة", s.lines.join("\n"), function (v) { s.lines = v.split("\n").map(function (x) { return x.trim().slice(0, 40); }).filter(Boolean).slice(0, 6); }, { area: 1, max: 260, rows: 5 })); }
    return k;
  }
  function edit(x) {
    draft = x;
    function redraw() { var y = root.scrollTop; edit(draft); root.scrollTop = y; }
    function save(status) {
      if (status === "ready" && problem(x)) return toast(problem(x));
      var y = clone(x); y.status = status; y.title = y.title.trim() || "درس بلا عنوان";
      if (put(y)) { toast(status === "ready" ? "حُفظ، ويظهر في «كل الدروس» على هذا الجهاز" : "حُفظت المسودة على هذا الجهاز"); if (exit) return leave(); filter.tab = "mine"; preview(y); }
    }
    var steps = x.steps.map(function (s, i) {
      return h("fieldset", { "class": "lb-step" }, [h("legend", { text: d(i + 1) + ". " + name(TYPES, s.t) })].concat(stepEditor(s, redraw)).concat([h("div", { "class": "lb-chips" }, [
        i ? btn("ls-chip", "قدّم", function () { x.steps.splice(i - 1, 0, x.steps.splice(i, 1)[0]); redraw(); }) : null,
        btn("ls-chip danger", "احذف الخطوة", function () { ask("تحذف هذه الخطوة؟", [["احذف", function () { x.steps.splice(i, 1); redraw(); }, "danger"], ["إلغاء"]]); })])]));
    });
    var type = "explain";
    page(x.activity ? "تحرير النشاط" : "تحرير الدرس", function () { ask("تخرج دون حفظ التعديلات؟", [["اخرج", exit ? leave : browse, "danger"], ["أكمل التعديل"]]); }, [
      h("div", { "class": "lb-form" }, [
        field(x.activity ? "عنوان النشاط" : "عنوان الدرس", x.title, function (v) { x.title = v; }, { max: 60 }),
        select("العمر أو الصف", Z.levels, x.level, function (v) { x.level = v; }),
        select("المادة", SUBJECTS, x.subject, function (v) { x.subject = v; }),
        h("details", { "class": "lb-more" }, [h("summary", { text: "خيارات إضافية" }),
          field("وصف قصير", x.desc, function (v) { x.desc = v; }, { max: 100 }),
          field("الموضوع", x.topic, function (v) { x.topic = v.trim(); }, { max: 24 }),
          select("صورة الدرس", Object.keys(N).map(function (c) { return [c, "صورة الدرس: " + N[c]]; }), x.cover, function (v) { x.cover = v; })])
      ].concat(steps).concat([
        h("div", { "class": "lb-add" }, [select("نوع الخطوة", TYPES, type, function (v) { type = v; }), btn("ls-chip", "أضف خطوة", function () {
          if (x.steps.length >= 12) return toast("الحد ١٢ خطوة"); x.steps.push(blank(type)); redraw(); })]),
        h("div", { "class": "lb-actions" }, [btn("ls-chip", "معاينة", function () { try2(x); }), btn("ls-chip", "احفظ مسودة", function () { save("draft"); }), btn("ls-chip lb-main", "احفظ وأظهره", function () { save("ready"); })])
      ]))]);
  }

  /* معاينة ما لم يُحفظ بعد: إطار مستقل لا يكتب على البيانات */
  function try2(x) {
    var y = clone(x); y.title = y.title.trim() || "معاينة"; y.own = true;
    var p = problem(y); if (p) return toast(p);
    try { sessionStorage.setItem("zad_preview_draft", JSON.stringify(y)); } catch (e) { return toast("تعذّرت المعاينة"); }
    var f = h("iframe", { src: "./?preview=1&lesson=draft", title: "معاينة" });
    var box = h("div", { "class": "lb-try", role: "dialog", "aria-modal": "true" }, [btn("ls-chip lb-main", "إغلاق المعاينة", function () { box.remove(); }), f]);
    D.body.appendChild(box);
  }
  function leave() { var f = exit; exit = null; close(f); }
  function editFor(x, done) {
    exit = done;
    if (root.hidden) { var st = {}; for (var k in history.state || {}) st[k] = history.state[k]; st.lb = 1; history.pushState(st, "", location.href); root.hidden = false; D.documentElement.classList.add("lb-open"); }
    edit(x);
  }

  /* ───── البدء ───── */
  root = h("section", { id: "lb", "aria-label": "مكتبة الدروس", hidden: "" });
  D.body.appendChild(root);
  D.getElementById("library").addEventListener("click", function () { exit = null; open(); });
  if (history.state && history.state.lb) history.replaceState(null, "", location.href);
  W.addEventListener("popstate", function () {
    var st = history.state || {};
    if (!st.lb && !root.hidden) { hide(); if (!after && exit) { after = exit; exit = null; } if (after) { var f = after; after = null; f(); } return; }
    // زر الرجوع أثناء درس فردي: تبقى السبورة ويُطلب التأكيد
    if (play && !play.group && !st.wb && !st.lb) {
      var s2 = {}; for (var k in st) s2[k] = st[k]; s2.wb = 1; history.pushState(s2, "", location.href); W.dispatchEvent(new PopStateEvent("popstate", { state: s2 }));
      if (!D.querySelector(".lb-shade")) endAsk();
    }
  });
  W.ZadLibrary = { mine: mine, put: put, fresh: fresh, blank: blank, problem: problem, edit: editFor,
    remove: function (id) { return store(mine().filter(function (x) { return x.id !== id; })); }, library: function () { open(""); }, open: open, replay: function (les) { filter.tab = "all"; open(); preview(les); }, favs: favs, abort: function () { if (play) { var p = play; play = null; p.bar.remove(); p.act.remove(); B.ui().root.classList.remove("wb-lesson"); } if (!root.hidden) close(); } };
})();
