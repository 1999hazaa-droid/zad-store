/* فصلي مع زاد — «إدارة فصلي» لصاحب المنصة: خمسة أقسام. يفتح من class/?admin=1 بعد دخول لوحة تحكم زاد بحساب المالك.
   كل ما يُحفظ هنا على هذا الجهاز فقط؛ لا يكتب شيئًا في قاعدة البيانات. */
(function () {
  "use strict";
  var W = window, D = document, C = W.ZadCfg, L = W.ZadLibrary, root, view = "home", find = { q: "", level: "" };
  function h(tag, attrs, kids) {
    var e = D.createElement(tag);
    for (var k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else if (k === "html") e.innerHTML = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function btn(cls, label, fn) { var b = h("button", { type: "button", "class": cls, text: label }); b.addEventListener("click", fn); return b; }
  function toast(m) { var t = h("div", { "class": "ad-toast", role: "status", text: m }); D.body.appendChild(t); setTimeout(function () { t.remove(); }, 2800); }
  function confirm_(msg, yes, fn) {
    var wrap = h("div", { "class": "ad-shade" }, [h("div", { "class": "ad-dialog", role: "alertdialog", "aria-modal": "true" }, [h("p", { text: msg }),
      h("div", { "class": "ad-row" }, [btn("ad-btn danger", yes, function () { wrap.remove(); fn(); }), btn("ad-btn", "إلغاء", function () { wrap.remove(); })])])]);
    D.body.appendChild(wrap);
  }
  var ICON = { lessons: '<path d="M4 5c3-1 6-.5 8 1 2-1.5 5-2 8-1v13c-3-1-6-.5-8 1-2-1.5-5-2-8-1z"/><path d="M12 6v13"/>',
    acts: '<path d="M10 4h4v3a2 2 0 1 0 4 0h2v6h-2a2 2 0 1 0 0 4h2v3H4v-6h2a2 2 0 1 0 0-4H4V7h6z"/>',
    room: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20l4-4 4 4M7 11l3-3 3 3 4-4"/>',
    see: '<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>' };
  function icon(n) { return h("span", { "class": "ad-ico", html: '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + "</svg>" }); }
  var PAGES = [["lessons", "الدروس", "أضف وعدّل وأخفِ"], ["acts", "الأنشطة", "أضف وعدّل وأخفِ"], ["room", "الفصل والسبورة", "الإعدادات الأساسية"], ["see", "معاينة الفصل", "كما يراه الطفل"], ["gear", "الإعدادات", "العنوان والأزرار"]];
  var SUBJ = { arabic: "العربية", math: "الرياضيات", science: "العلوم", skills: "المهارات" };
  var TYPES = [["choice", "اختيار من متعدد"], ["tf", "صح أو خطأ"], ["match", "توصيل"], ["sort", "سحب وتصنيف"], ["order", "ترتيب"], ["pattern", "أكمل النمط"], ["trace", "كتابة وتتبع"]];
  var BUILT = [["letters", "الحروف"], ["words", "الكلمات"], ["count", "الأرقام والعد"], ["math", "الحساب"], ["match", "التوصيل"], ["sort", "التصنيف"], ["pics", "الصور"]];
  function levelName(id) { var x = W.ZadLesson.levels.filter(function (a) { return a[0] === id; })[0]; return x ? x[1] : ""; }

  function go(v) { view = v; history.pushState({ ad: v }, "", location.href); draw(); }
  function page(title, kids) {
    root.textContent = "";
    root.appendChild(h("header", { "class": "ad-top" }, [view === "home" ? h("a", { "class": "ad-back", href: "./", text: "خروج" }) : btn("ad-back", "رجوع", function () { history.back(); }), h("h1", { text: title })]));
    root.appendChild(h("main", { "class": "ad-body" }, kids)); root.scrollTop = 0;
  }
  function note() { return h("p", { "class": "ad-note", text: "ما تحفظه هنا يظهر على هذا الجهاز فقط." }); }
  function save(c, msg) { if (C.save(c)) { toast(msg || "حُفظ"); return true; } toast("لم يُحفظ: مساحة الجهاز لا تكفي"); return false; }
  function toggleHide(kind, id) {
    var c = C.get(), l = c.hide[kind], i = l.indexOf(id);
    if (i < 0) l.push(id); else l.splice(i, 1);
    if (kind === "acts" && ["a", "b", "c", "d"].some(function (lv) { return !BUILT.some(function (a) { return l.indexOf(a[0]) < 0 && !(a[0] === "letters" && lv === "d") && !(a[0] === "math" && lv === "a"); }); })) return toast("يجب أن يبقى نشاط واحد على الأقل");
    if (save(c, i < 0 ? "أُخفي" : "ظهر")) draw();
  }

  /* ───── المعاينة: إطار مستقل لا يكتب على البيانات ───── */
  var SIZES = [["هاتف", 390, 844], ["آيباد", 820, 1180], ["كمبيوتر", 1366, 768]], size = 0, turned = false;
  function frame(query) {
    var s = SIZES[size], w = turned ? s[2] : s[1], hh = turned ? s[1] : s[2];
    var f = h("iframe", { src: "./?preview=1" + (query || ""), title: "معاينة الفصل" }), box = h("div", { "class": "ad-frame" }, [f]);
    f.style.width = w + "px"; f.style.height = hh + "px";
    function fit() { var body = root.querySelector(".ad-body"); body.classList.add("wide"); var k = Math.min(1, (body.clientWidth - 30) / w, (root.clientHeight - 190) / hh); k = Math.max(k, 0.2); f.style.transform = "scale(" + k + ")"; box.style.width = w * k + "px"; box.style.height = hh * k + "px"; }
    setTimeout(fit, 0); return box;
  }
  var shown = "";
  function see(query) {
    shown = query === undefined ? shown : query;
    page("معاينة الفصل", [h("div", { "class": "ad-row" }, SIZES.map(function (s, i) { var b = btn("ad-chip", s[0], function () { size = i; see(); }); b.setAttribute("aria-pressed", size === i); return b; }).concat([btn("ad-chip", "أدِر الشاشة", function () { turned = !turned; see(); })])),
      h("p", { "class": "ad-note", text: "تجربة فقط: لا يُحفظ منها شيء، والفصل الجماعي متوقف فيها." }), frame(shown)]);
  }
  function peek(query) { shown = query; go("see"); }

  /* ───── الدروس ───── */
  function editLesson(x) { L.edit(x, function () { draw(); }); }
  function copyOf(x) { var c = L.fresh(x); if (x.activity) c.activity = true; return c; }
  function row(title, meta, tag, tagCls, img, acts) {
    return h("div", { "class": "ad-item" }, [img ? h("img", { src: "../images/zad/" + img + ".webp", alt: "" }) : null,
      h("div", { "class": "ad-tx" }, [h("b", { text: title }), h("small", { text: meta }), h("i", { "class": "ad-tag " + tagCls, text: tag })]),
      h("div", { "class": "ad-acts" }, acts)]);
  }
  function sig(x) { return JSON.stringify(x.steps.map(function (s) { var o = {}; for (var k in s) if (k !== "answer") o[k] = s[k]; return o; })); }
  function lessonRow(x, dups) {
    var hidden = x.own ? x.status === "hidden" : C.get().hide.lessons.indexOf(x.id) >= 0;
    var tag = hidden ? "مخفي" : x.own && x.status === "draft" ? "مسودة" : "ظاهر";
    var acts = [btn("ad-btn", "معاينة", function () { peek("&lesson=" + encodeURIComponent(x.id)); }),
      btn("ad-btn", "تعديل", function () { if (x.own) return editLesson(JSON.parse(JSON.stringify(x))); toast("الأصل يبقى كما هو؛ تعدّل نسخة منه"); editLesson(copyOf(x)); }),
      btn("ad-btn", hidden ? "إظهار" : "إخفاء", function () {
        if (!x.own) return toggleHide("lessons", x.id);
        var y = JSON.parse(JSON.stringify(x)); if (y.status !== "ready" && L.problem(y)) return toast(L.problem(y));
        y.status = y.status === "ready" ? "hidden" : "ready"; if (L.put(y)) { toast(y.status === "ready" ? "ظهر" : "أُخفي"); draw(); }
      }),
      btn("ad-btn", "نسخ", function () { var c = copyOf(x); if (L.put(c)) { toast("نُسخ كمسودة"); draw(); } })];
    if (x.own) acts.push(btn("ad-btn danger", "حذف", function () { confirm_("تحذف «" + x.title + "» من هذا الجهاز؟", "احذف", function () { if (L.remove(x.id)) draw(); }); }));
    return row(x.title || "بلا عنوان", levelName(x.level) + " · " + SUBJ[x.subject] + (x.own ? " · من إعدادك" : " · جاهز (تجريبي)") + (dups && dups[sig(x)] > 1 ? " · مكرر" : ""), tag, tag === "ظاهر" ? "on" : "", x.cover, acts);
  }
  function filterBar(onChange) {
    var s = h("input", { type: "search", placeholder: "ابحث", "aria-label": "ابحث" }); s.value = find.q; s.addEventListener("input", function () { find.q = s.value; onChange(); });
    var l = h("select", { "aria-label": "العمر أو الصف" }, [h("option", { value: "", text: "كل الأعمار" })].concat(W.ZadLesson.levels.map(function (o) { return h("option", { value: o[0], text: o[1] }); })));
    l.value = find.level; l.addEventListener("change", function () { find.level = l.value; onChange(); });
    return h("div", { "class": "ad-find" }, [s, l]);
  }
  function match(x) { var n = function (t) { return String(t).replace(/[أإآ]/g, "ا"); }; return (!find.level || x.level === find.level) && (!find.q.trim() || n(x.title + " " + x.topic).indexOf(n(find.q.trim())) >= 0); }
  function lessons() {
    var list = h("div"), all = L.mine().filter(function (x) { return !x.activity; }).concat(W.ZadLessons.list);
    function fill() { list.textContent = ""; var shownList = all.filter(match); shownList.forEach(function (x) { list.appendChild(lessonRow(x)); }); if (!shownList.length) list.appendChild(h("p", { "class": "ad-note", text: "لا درس بهذا البحث." })); }
    page("الدروس", [btn("ad-btn main", "＋ درس جديد", function () { editLesson(L.fresh()); }), note(), filterBar(fill), list]); fill();
  }

  /* ───── الأنشطة ───── */
  var newType = "choice";
  function acts() {
    var mine = L.mine(), dups = {}; mine.concat(W.ZadLessons.list).forEach(function (x) { x.steps.forEach(function (s) { var k = sig({ steps: [s] }); dups[k] = (dups[k] || 0) + 1; }); });
    var type = h("select", { "aria-label": "نوع النشاط" }, TYPES.map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
    type.value = newType; type.addEventListener("change", function () { newType = type.value; });
    var own = mine.filter(function (x) { return x.activity; }), hidden = C.get().hide.acts;
    page("الأنشطة", [h("div", { "class": "ad-find" }, [type, btn("ad-btn main", "＋ نشاط جديد", function () { var x = L.fresh(); x.activity = true; x.steps = [L.blank(newType)]; editLesson(x); })]), note(),
      h("h2", { text: "أنشطتك" }), h("div", {}, own.length ? own.map(function (x) { return lessonRow(x, dups); }) : [h("p", { "class": "ad-note", text: "لا أنشطة لك بعد." })]),
      h("h2", { text: "أنشطة الفصل الفردي الجاهزة" }), h("div", {}, BUILT.map(function (a) {
        var off = hidden.indexOf(a[0]) >= 0;
        return row(a[1], "أسئلتها تتولد تلقائيًا حسب العمر", off ? "مخفي" : "ظاهر", off ? "" : "on", null, [btn("ad-btn", "معاينة", function () { peek("&act=" + a[0]); }), btn("ad-btn", off ? "إظهار" : "إخفاء", function () { toggleHide("acts", a[0]); })]);
      }))]);
  }

  /* ───── نماذج الإعدادات: حفظ وإلغاء وتراجع ───── */
  function check(label, on, set) { var i = h("input", { type: "checkbox" }); i.checked = on; i.addEventListener("change", function () { set(i.checked); }); return h("label", { "class": "ad-sw" }, [h("span", { text: label }), i]); }
  function pick(label, list, value, set) { var s = h("select", {}, list.map(function (o) { return h("option", { value: String(o[0]), text: o[1] }); })); s.value = String(value); s.addEventListener("change", function () { set(s.value); }); return h("label", { "class": "ad-f" }, [h("span", { text: label }), s]); }
  function text(label, value, max, set) { var i = h("input", { type: "text", maxlength: max }); i.value = value; i.addEventListener("input", function () { set(i.value); }); return h("label", { "class": "ad-f" }, [h("span", { text: label }), i]); }
  function box(title, kids) { return h("section", { "class": "ad-card" }, [h("h2", { text: title })].concat(kids)); }
  function actions(c, redraw) {
    return [h("div", { "class": "ad-save" }, [btn("ad-btn main", "حفظ", function () { if (save(c)) redraw(); }), btn("ad-btn", "إلغاء", function () { history.back(); })]),
      h("div", { "class": "ad-row" }, [C.canUndo() ? btn("ad-link", "تراجع عن آخر حفظ", function () { if (C.undo()) { toast("رجعت الإعدادات السابقة"); redraw(); } }) : null,
        btn("ad-link", "الإعدادات الأصلية", function () { confirm_("ترجع كل إعدادات الفصل إلى الأصل؟ لا تُحذف دروسك.", "رجّعها", function () { var d = C.defaults(); d.hide = C.get().hide; if (save(d, "رجعت الإعدادات الأصلية")) redraw(); }); })])];
  }
  function room() {
    var c = C.get(), b = c.board;
    var tools = [["erase", "الممحاة"], ["shape", "الأشكال"], ["text", "النص"], ["cards", "البطاقات"], ["pics", "الصور"], ["select", "التحديد"]];
    page("الفصل والسبورة", [note(),
      box("القلم", [pick("لون البداية", [["#1b1b1b", "أسود"], ["#4B1E91", "بنفسجي"], ["#1565C0", "أزرق"], ["#C8102E", "أحمر"], ["#00853E", "أخضر"], ["#F57C00", "برتقالي"]], b.color, function (v) { b.color = v; }),
        pick("سماكة البداية", [[3, "رفيع"], [6, "متوسط"], [11, "عريض"], [20, "عريض جدًا"]], b.size, function (v) { b.size = +v; })]),
      box("أدوات السبورة", tools.map(function (t) { return check(t[1], b.tools[t[0]], function (v) { b.tools[t[0]] = v; }); })),
      box("داخل الفصل", [check("اللوحات على الجدار", c.room.posters, function (v) { c.room.posters = v; }), check("الساعة", c.room.clock, function (v) { c.room.clock = v; }), check("بومة زاد", c.room.owl, function (v) { c.room.owl = v; }), check("ابدأ بالمنظر الجانبي", c.side, function (v) { c.side = v; })]),
      box("طريقة الدراسة", [check("الفصل الفردي", c.modes.lesson, function (v) { c.modes.lesson = v; }), check("الفصل الجماعي", c.modes.group, function (v) { c.modes.group = v; })])
    ].concat(actions(c, draw)));
  }
  function settings() {
    var c = C.get();
    page("الإعدادات", [note(),
      box("العناوين", [text("اسم القسم", c.title, 30, function (v) { c.title = v; }), text("الترحيب على السبورة", c.welcome, 40, function (v) { c.welcome = v; })]),
      box("أزرار الصفحة الرئيسية", [check("مكتبة الدروس", c.modes.library, function (v) { c.modes.library = v; }), check("جلساتي", c.modes.records, function (v) { c.modes.records = v; })])
    ].concat(actions(c, draw)));
  }
  function home() {
    page("إدارة فصلي", PAGES.map(function (p) { var b = h("button", { type: "button", "class": "ad-big" }, [icon(p[0]), h("span", {}, [h("b", { text: p[1] }), h("small", { text: p[2] })])]); b.addEventListener("click", function () { if (p[0] === "see") shown = ""; go(p[0]); }); return b; }));
  }
  function draw() { ({ home: home, lessons: lessons, acts: acts, room: room, see: see, gear: settings })[view](); }

  /* ───── الدخول: نفس حساب لوحة تحكم زاد، للمالك فقط ───── */
  function gate(msg, retry) {
    root.textContent = "";
    root.appendChild(h("div", { "class": "ad-gate" }, [h("img", { src: "../images/owl/owl-explaining.webp", alt: "بومة زاد" }), h("h1", { text: "إدارة فصلي" }), h("p", { role: "status", text: msg }),
      retry ? h("a", { "class": "ad-btn main", href: "../manage/", text: "سجّل الدخول" }) : null, retry ? btn("ad-btn", "حاول مرة أخرى", check_) : null, h("a", { "class": "ad-link", href: "./", text: "رجوع للفصل" })]));
  }
  function script(src) { return new Promise(function (ok, no) { var s = D.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { s.remove(); no(); }; D.head.appendChild(s); }); }
  var sb;
  function check_() {
    gate("جارٍ التحقق…");
    var ready = sb ? Promise.resolve() : script("../js/supabase-config.js").then(function () { return script("../js/vendor/supabase.js"); }).then(function () { return script("../js/zmfa.js"); }).then(function () {
      /* global ATHR_SUPABASE_URL, ATHR_SUPABASE_PUBLISHABLE_KEY */
      sb = W.supabase.createClient(ATHR_SUPABASE_URL, ATHR_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "zad-admin-auth" } });
    });
    ready.then(function () { return sb.auth.getSession(); }).then(function (r) {
      if (!r.data.session) return gate("هذه الصفحة لصاحب المنصة فقط.", true);
      return W.zMfa.pending(sb).then(function (p) {
        if (p) return gate("أكمل خطوة التحقق من لوحة تحكم زاد.", true);
        return sb.rpc("my_access").then(function (a) {
          if (a.error) return gate("تعذّر التحقق. تأكد من الإنترنت.", true);
          if (!a.data || a.data.role !== "owner") return gate("هذا الحساب ليس حساب صاحب المنصة.", true);
          view = "home"; draw();
        });
      });
    }).catch(function () { gate("تعذّر التحقق. تأكد من الإنترنت.", true); });
  }
  root = h("section", { id: "ad", "aria-label": "إدارة فصلي" }); D.body.appendChild(root); D.documentElement.classList.add("ad-on");
  W.addEventListener("popstate", function () { var st = history.state || {}; if (st.lb || !root.querySelector(".ad-top")) return; view = st.ad || "home"; draw(); });
  check_();
})();
