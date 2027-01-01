/* فصلي مع زاد — «جلساتي» (المرحلة السادسة): الجلسات، والدروس المستعملة، وسجل التعلم.
   كل شيء على هذا الجهاز فقط: لا قاعدة بيانات، ولا أسماء أطفال، ولا صوت ولا صورة.
   الجلسة الجماعية تُحفظ عند المعلم بأعداد الإجابات فقط دون أسماء. */
(function () {
  "use strict";
  var D = document, W = window, B = W.ZadBoard, Z = W.ZadLesson, KEY = "zad_class_sessions", MAX = 40;
  var root, tab = "sessions", find = "", warned = 0;
  var d = Z.digits;

  function h(tag, attrs, kids) {
    var e = D.createElement(tag);
    for (var k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function btn(cls, label, fn) { var b = h("button", { type: "button", "class": cls, text: label }); b.addEventListener("click", fn); return b; }
  function toast(msg) { var t = h("div", { "class": "lv-toast lb-toast", role: "status", text: msg }); D.body.appendChild(t); setTimeout(function () { t.remove(); }, 3200); }
  function ask(msg, yes, fn) {
    var wrap = h("div", { "class": "ls-shade lb-shade" }), box = h("div", { "class": "ls-dialog", role: "dialog", "aria-modal": "true" }, [h("p", { text: msg })]);
    box.appendChild(btn("ls-chip danger", yes, function () { wrap.remove(); fn(); }));
    box.appendChild(btn("ls-chip", "إلغاء", function () { wrap.remove(); }));
    wrap.appendChild(box); D.body.appendChild(wrap);
  }
  function when(t) { return new Date(t).toLocaleString("ar-OM", { weekday: "short", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }); }

  /* ───── التخزين ───── */
  function all() { try { var l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function store(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); return true; }
    catch (e) { if (Date.now() - warned > 20000) { warned = Date.now(); toast("تعذّر حفظ سجل الجلسة: مساحة الجهاز ممتلئة"); } return false; }
  }
  /* يعدّل جلسة واحدة (أو ينشئها) ثم يحفظ */
  function change(id, make, fn) {
    var list = all(), s = list.filter(function (x) { return x.id === id; })[0], fresh = !s;
    if (!s) { if (!make) return false; s = make(); s.id = id; list.unshift(s); }
    var before = JSON.stringify(s); fn(s);
    if (!fresh && JSON.stringify(s) === before) return true;
    s.updated = Date.now(); return store(list);
  }
  function blank(type, level) { return { kid: type === "solo" && W.ZadReports ? W.ZadReports.kid() : 0, type: type, start: Date.now(), end: 0, level: level || "", lessons: [], acts: [], results: [], note: "", board: null }; }

  /* ───── ما تسجله الفصول ───── */
  var solo = "", gid = "";            // الجلسة الفردية أو الجماعية الجارية
  function soloId() { return solo; }
  function current(group) { return group ? gid : solo; }
  var API = {
    solo: function (at, level, acts) {
      solo = "s" + at;
      change(solo, function () { var s = blank("solo", level); s.start = at; return s; }, function (s) { s.acts = acts; });
    },
    endSolo: function (at) { change("s" + at, null, function (s) { s.end = Date.now(); }); solo = ""; },
    lessonStart: function (les, group, steps) {
      var id = current(group);
      if (!id) { id = (group ? "g" : "s") + Date.now(); if (!group) solo = id; }
      change(id, function () { var s = blank(group ? "group" : "solo", les.level); if (!group) s.own = true; return s; }, function (s) {
        if (!s.level) s.level = les.level;
        var x = s.lessons.filter(function (l) { return l.id === les.id; })[0];
        if (!x) { x = { id: les.id, done: [] }; s.lessons.push(x); }           // الدرس نفسه لا يتكرر في الجلسة
        x.title = les.title; x.steps = steps; x.at = Date.now();
        s.lessons.forEach(function (l) { l.running = l === x; });
        x.les = JSON.parse(JSON.stringify(les));                             // نسخة تحفظ ترتيب الأنشطة ومحتواها
      });
    },
    step: function (lessonId, group, i) {
      change(current(group), null, function (s) {
        s.lessons.forEach(function (l) { if (l.id === lessonId && l.done.indexOf(i) < 0) l.done.push(i); });
      });
    },
    lessonEnd: function (group) {
      if (group) { change(gid, null, function (s) { s.lessons.forEach(function (l) { l.running = false; }); }); return; }
      change(solo, null, function (s) { if (s.own) { s.end = Date.now(); solo = ""; } });
    },
    group: function (x, r, board) {
      gid = "g" + x.token.slice(0, 16);
      change(gid, function () { var s = blank("group"); s.start = x.until - 3 * 3600e3; s.until = x.until; return s; }, function (s) {
        s.until = x.until;
        if (r.players) s.students = Math.max(s.students || 0, r.players.length);
        if (board && board.items.length) s.board = { w: board.w, h: board.h, items: board.items };
        var a = r.act;
        if (a && r.players) {
          var counts = a.choices.map(function (c, i) { return r.players.filter(function (p) { return p.choice === i; }).length; });
          var last = s.lessons.filter(function (l) { return l.running; })[0];
          var res = { topic: last ? last.les.topic : "", lesson: last ? last.id : "", n: r.act_id, q: a.q, choices: a.choices.map(function (c) { return c.t || ""; }), counts: counts, answer: a.answer };
          var k = -1; s.results.forEach(function (o, i) { if (o.n === res.n) k = i; });
          if (k >= 0) { res.topic = s.results[k].topic; res.lesson = s.results[k].lesson; }
          if (k < 0) s.results.push(res); else s.results[k] = res;
        }
      });
    },
    groupEnd: function (token) {
      change("g" + token.slice(0, 16), null, function (s) { s.end = Date.now(); }); gid = "";
    },
    open: function () { open(); }
  };

  /* ───── الدخول: سؤال للكبار (حاجز بسيط لا كلمة سر) ───── */
  function gate(then) {
    var a = Z.rnd(3, 9), b = Z.rnd(4, 9), wrap = h("div", { "class": "ls-shade lb-shade" });
    var input = h("input", { "class": "zs-gate", inputmode: "numeric", "aria-label": "ناتج الضرب", autocomplete: "off" });
    var msg = h("p", { "class": "zs-err", role: "alert" });
    var box = h("div", { "class": "ls-dialog", role: "dialog", "aria-modal": "true", "aria-label": "للكبار فقط" }, [
      h("p", { text: "للمعلم وولي الأمر" }), h("p", { text: "كم يساوي " + d(a) + " × " + d(b) + "؟" }), input, msg]);
    function check() {
      var v = input.value.replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }).trim();
      if (+v !== a * b) { msg.textContent = "الإجابة غير صحيحة"; input.value = ""; return; }
      wrap.remove(); then();
    }
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
    box.appendChild(btn("ls-chip", "دخول", check)); box.appendChild(btn("ls-chip", "إلغاء", function () { wrap.remove(); }));
    wrap.appendChild(box); D.body.appendChild(wrap); input.focus();
  }

  /* ───── الشاشة ───── */
  function open() {
    if (!root.hidden) return;
    var st = {}; for (var k in history.state || {}) st[k] = history.state[k]; st.zs = 1;
    history.pushState(st, "", location.href); root.hidden = false; D.documentElement.classList.add("zs-open"); list();
  }
  function hide() { root.hidden = true; D.documentElement.classList.remove("zs-open"); root.textContent = ""; }
  function close(then) {
    if (history.state && history.state.zs) { if (then) W.addEventListener("popstate", function once() { W.removeEventListener("popstate", once); setTimeout(then, 0); }); history.back(); }
    else { hide(); if (then) then(); }
  }
  function page(title, back, kids) {
    root.textContent = "";
    root.appendChild(h("header", { "class": "lb-top" }, [btn("lb-back", "رجوع", back), h("h2", { text: title })]));
    var body = h("div", { "class": "lb-body" }, kids); root.appendChild(body); root.scrollTop = 0; return body;
  }
  function live() { try { var x = JSON.parse(localStorage.getItem("zad_class_live")); return x && x.role === "host" && x.until > Date.now() ? "g" + x.token.slice(0, 16) : ""; } catch (e) { return ""; } }
  function state(s) {
    if (s.type === "group") return s.end ? "منتهية" : s.id === live() ? "جارية" : "لم تُنهَ من هذا الجهاز";
    return s.end ? "منتهية" : s.id === soloId() ? "جارية" : "أُغلقت دون إنهاء";
  }
  function titles(s) { return s.lessons.map(function (l) { return l.title; }).concat(s.acts.map(function (a) { return a.name; })).join("، ") || "السبورة"; }
  function complete(l) { return l.done.length >= l.steps; }
  /* سطر لكل درس أو نشاط في كل جلسة */
  function records() {
    var out = [];
    all().forEach(function (s) {
      s.lessons.forEach(function (l) { out.push({ s: s.id, key: l.id, title: l.title, kind: "درس", at: l.at, done: complete(l), got: l.done.length, of: l.steps, type: s.type, note: l.note || "" }); });
      s.acts.forEach(function (a) { out.push({ s: s.id, key: "act:" + a.id, title: a.name, kind: "نشاط", at: s.start, done: a.done, type: s.type, note: a.note || "" }); });
    });
    return out.sort(function (a, b) { return b.at - a.at; });
  }
  function used() {                   // كل درس مرة واحدة: آخر نسخة وعدد المرات
    var map = {}, out = [];
    all().forEach(function (s) { s.lessons.forEach(function (l) {
      if (!map[l.id]) out.push(map[l.id] = { les: l.les, at: l.at, n: 0 });
      map[l.id].n++; if (l.at > map[l.id].at) { map[l.id].at = l.at; map[l.id].les = l.les; }
    }); });
    return out.sort(function (a, b) { return b.at - a.at; });
  }
  function norm(t) { return String(t).replace(/[أإآ]/g, "ا"); }
  function match(text) { return !find.trim() || norm(text).indexOf(norm(find.trim())) >= 0; }
  function list() {
    var rows = h("div", { "class": "zs-list" });
    var search = h("input", { type: "search", "class": "lb-search", placeholder: "ابحث", "aria-label": "ابحث" }); search.value = find;
    search.addEventListener("input", function () { find = search.value; fill(); });
    function fill() {
      rows.textContent = "";
      if (tab === "sessions") all().filter(function (s) { return match(titles(s) + " " + when(s.start)); }).forEach(function (s) {
        var st = state(s);
        rows.appendChild(h("div", { "class": "zs-card", "data-id": s.id }, [
          h("div", {}, [h("b", { text: titles(s) }), h("small", { text: when(s.start) }),
            h("span", { "class": "zs-tags" }, [h("i", { text: s.type === "group" ? "جماعية" : "فردية" }), h("i", { "class": st === "جارية" ? "on" : "", text: st })])]),
          btn("ls-chip", "افتح", function () { detail(s.id); })]));
      });
      if (tab === "lessons") used().filter(function (u) { return match(u.les.title); }).forEach(function (u) {
        rows.appendChild(h("div", { "class": "zs-card" }, [
          h("div", {}, [h("b", { text: u.les.title }), h("small", { text: "آخر مرة: " + when(u.at) + " · " + d(u.n) + (u.n === 1 ? " مرة" : " مرات") })]),
          btn("ls-chip", "أعد تشغيله", function () { replay(u.les); })]));
      });
      if (tab === "works") B.works().filter(function (w) { return match(w.name); }).forEach(function (w) {
        rows.appendChild(h("div", { "class": "zs-card" }, [
          h("div", {}, [h("b", { text: w.name }), h("small", { text: "آخر تعديل: " + when(w.updated || w.at) })]),
          btn("ls-chip", "افتح وعدّل", function () { close(function () { B.openWork(w.id); }); })]));
      });
      if (tab === "log") records().filter(function (r) { return match(r.title + " " + r.note); }).forEach(function (r) {
        var area = h("textarea", { "aria-label": "ملاحظة على " + r.title, placeholder: "ملاحظة تعليمية (اختياري)", maxlength: "200", rows: "2" }); area.value = r.note;
        var ok = h("small", { role: "status" });
        area.addEventListener("input", function () { ok.textContent = ""; });
        var keep = btn("ls-chip", "احفظ الملاحظة", function () {
          var done = change(r.s, null, function (s) {
            var t = r.kind === "درس" ? s.lessons.filter(function (l) { return l.id === r.key; })[0] : s.acts.filter(function (a) { return "act:" + a.id === r.key; })[0];
            if (t) t.note = area.value.trim();
          });
          ok.textContent = done ? "حُفظت" : "لم تُحفظ";
        });
        rows.appendChild(h("div", { "class": "zs-card zs-log" }, [
          h("div", {}, [h("b", { text: r.title }), h("small", { text: r.kind + " · " + (r.type === "group" ? "جماعي" : "فردي") + " · " + when(r.at) }),
            h("span", { "class": "zs-tags" }, [h("i", { "class": r.done ? "on" : "", text: r.done ? "مكتمل" : "غير مكتمل" }), r.of ? h("i", { text: d(r.got) + " من " + d(r.of) }) : null])]),
          area, h("span", { "class": "zs-acts" }, [keep, ok])]));
      });
      if (!rows.children.length) rows.appendChild(h("p", { "class": "lb-note", text: find.trim() ? "لا نتيجة لهذا البحث." : "لا يوجد شيء هنا بعد." }));
    }
    var tabs = [["sessions", "الجلسات"], ["lessons", "الدروس المستعملة"], ["works", "أعمال السبورة"], ["log", "سجل التعلم"], ["child", "تقدم الطفل"], ["teacher", "تقرير المعلم"]];
    if (tab === "child" || tab === "teacher") {
      var box = h("div"), ctx = { replay: replay, library: function () { close(function () { W.ZadLibrary.library(); }); }, confirm: ask };
      page("جلساتي", function () { close(); }, [tabRow(tabs), note(), box]);
      return W.ZadReports[tab](box, ctx);
    }
    page("جلساتي", function () { close(); }, [
      tabRow(tabs),
      h("div", { "class": "lb-find" }, [search]),
      note(),
      rows]);
    fill();
  }
  function tabRow(tabs) { return h("div", { "class": "lb-chips", role: "group", "aria-label": "القسم" }, tabs.map(function (t) { var b = btn("ls-chip", t[1], function () { tab = t[0]; list(); }); b.setAttribute("aria-pressed", tab === t[0]); return b; })); }
  function note() { return h("p", { "class": "lb-note", text: "محفوظة على هذا الجهاز فقط، دون أسماء أطفال. قد تضيع إذا مُسحت بيانات المتصفح." }); }
  function replay(les) { close(function () { W.ZadLibrary.replay(les); }); }
  function detail(id) {
    var s = all().filter(function (x) { return x.id === id; })[0]; if (!s) return list();
    var st = state(s), kids = [h("p", { "class": "zs-meta", text: when(s.start) + " · " + (s.type === "group" ? "جماعية" : "فردية") + " · " + st + (s.students ? " · عدد الطلاب: " + d(s.students) : "") })];
    if (s.lessons.length) kids.push(h("h3", { text: "الدروس" }));
    s.lessons.forEach(function (l) {
      kids.push(h("div", { "class": "zs-card" }, [h("div", {}, [h("b", { text: l.title }), h("small", { text: (complete(l) ? "مكتمل" : "غير مكتمل") + " · " + d(l.done.length) + " من " + d(l.steps) })]),
        btn("ls-chip", "أعد تشغيله", function () { replay(l.les); })]));
    });
    if (s.acts.length) { kids.push(h("h3", { text: "الأنشطة" })); s.acts.forEach(function (a) { kids.push(h("div", { "class": "zs-card" }, [h("div", {}, [h("b", { text: a.name }), h("small", { text: a.done ? "مكتمل" : "غير مكتمل" })])])); }); }
    if (s.results.length) {
      kids.push(h("h3", { text: "نتائج الأسئلة (أعداد دون أسماء)" }));
      s.results.forEach(function (r) {
        kids.push(h("div", { "class": "zs-card zs-res" }, [h("b", { text: r.q })].concat(r.choices.map(function (c, i) {
          return h("small", { "class": i === r.answer ? "yes" : "", text: (c || "الصورة " + d(i + 1)) + ": " + d(r.counts[i]) + (i === r.answer ? " ✓" : "") });
        }))));
      });
    }
    var canvas = null;
    if (s.board) { canvas = h("canvas", { "class": "zs-board", role: "img", "aria-label": "محتوى السبورة المحفوظ" }); kids.push(h("h3", { text: "السبورة عند آخر حفظ" })); kids.push(canvas); }
    var acts = h("div", { "class": "lb-actions" });
    if (st === "جارية" && s.type === "group") acts.appendChild(btn("ls-chip lb-main", "ارجع إلى الفصل", function () { close(function () { D.getElementById("group").click(); }); }));
    acts.appendChild(btn("ls-chip danger", "احذف الجلسة", function () {
      if (st === "جارية") return toast("أنهِ الجلسة أولًا");
      ask("تحذف هذه الجلسة وملاحظاتها من هذا الجهاز؟", "احذف", function () { if (store(all().filter(function (x) { return x.id !== id; }))) list(); });
    }));
    kids.push(acts);
    page("تفاصيل الجلسة", list, kids);
    if (canvas) { B.render(canvas, s.board); setTimeout(function () { if (canvas.isConnected) B.render(canvas, s.board); }, 500); }
  }

  root = h("section", { id: "zs", "aria-label": "جلساتي", hidden: "" });
  D.body.appendChild(root);
  D.getElementById("records").addEventListener("click", function () { gate(open); });
  if (history.state && history.state.zs) history.replaceState(null, "", location.href);
  W.addEventListener("popstate", function () { if (!(history.state && history.state.zs) && !root.hidden) hide(); });
  W.ZadSessions = API;
})();
