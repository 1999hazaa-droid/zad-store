/* أنشئ مسابقة: أي زائر ينشئها ويصبح مضيفها. الخادم يتحقق من تذكرة الغرفة في كل أمر */
(function () {
  "use strict";
  var app = document.getElementById("app"), C = window.ZC;
  var LV = { a2: "سنة إلى سنتين", a3: "٣ سنوات", a4: "٤ سنوات", a5: "٥ سنوات", a6: "٦ سنوات", g1: "الصف الأول", g2: "الصف الثاني", g3: "الصف الثالث", g4: "الصف الرابع" };
  var party = "", sure = 0, sb, room = null, sig = "", busy = false, last = 0, st = null, deadline = 0, qkey = "", revealing = false;
  function $(s) { return app.querySelector(s); }
  var player = new Audio(), auKey = "", auList = [], auRun = 0;
  var SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
  var auUrl = function (f) { return "../games/audio/" + String(f).replace(/[^a-z0-9_./-]/g, "") + ".mp3"; };
  /* آيفون لا يشغّل الصوت تلقائياً إلا بعد لمسة: نجهّز المشغّل عند أول ضغطة */
  function unlock() { if (unlock.done) return; unlock.done = true; try { player.src = SILENT; var p = player.play(); if (p) p.catch(function () { unlock.done = false; }); } catch (e) { unlock.done = false; } }
  function playAu(i, run) {
    if (i === undefined) { i = 0; run = ++auRun; }
    if (run !== auRun || i >= auList.length) return;
    player.onended = function () { playAu(i + 1, run); };
    player.src = auUrl(auList[i]);
    var p = player.play(); if (p) p.catch(function () { /* زر «استمع» يبقى متاحاً */ });
  }
  function stopAu() { auRun++; try { player.pause(); } catch (e) { /* */ } }
  async function audioFor(s) {
    var k = room + "|" + s.cur + "|" + s.q_started;
    if (k === auKey) return;
    auKey = k; auList = []; stopAu();
    var r = await rpc("zc_audio");
    if (auKey !== k) return;
    if (r.error || !r.data) { auKey = ""; return; }
    auList = r.data; playAu();
  }
  /* صاحب المسابقة هو مضيفها: تذكرة سرية لغرفته وحدها، تُحفظ على جهازه ٦ ساعات */
  var admin = false, OWN = "zc-own", TAB = "zc-own-tab", DRAFT = "zc-draft";
  var ADMIN_ONLY = { zc_history: 1, zc_q_list: 1, zc_q_save: 1, zc_q_delete: 1 };
  async function rpc(name, args) {
    if (ADMIN_ONLY[name]) return sb.rpc(name, args);
    var r = await sb.rpc("zc_h", { p_token: room, p_op: name, p_args: args || {} });
    if (!r.error && r.data && r.data.error) return { data: null, error: { message: r.data.error } };
    return r;
  }
  function store(v) {
    try {
      if (v) { localStorage.setItem(OWN, JSON.stringify({ token: v, at: Date.now() })); sessionStorage.setItem(TAB, "1"); }
      else { localStorage.removeItem(OWN); sessionStorage.removeItem(TAB); }
    } catch (e) { /* */ }
  }
  function owned() { try { var v = JSON.parse(localStorage.getItem(OWN)); return v && v.token && Date.now() - v.at < 216e5 ? v.token : null; } catch (e) { return null; } }
  function msg(t) { var e = document.getElementById("e"); if (e) e.textContent = t; }
  var ERR = { no_players: "لم ينضم أحد بعد", no_questions: "لا توجد أسئلة جاهزة بهذا الاختيار", bad_questions: "راجع الأسئلة: كل سؤال يحتاج نصاً واختيارين وإجابة صحيحة", slow_down: "أُنشئت مسابقات كثيرة، انتظر قليلاً ثم حاول", closed: "إنشاء المسابقات متوقف حالياً", bad_text: "في العنوان أو الأسئلة كلمة غير مناسبة، عدّلها ثم حاول" };
  function why(e) { for (var k in ERR) if (String(e.message).indexOf(k) >= 0) return ERR[k]; return "تعذّر التنفيذ، حاول مرة أخرى"; }

  /* المسودة تبقى على الجهاز حتى لا تضيع الأسئلة عند تحديث الصفحة */
  function blank() { return { q: "", img: "", c: [{ t: "" }, { t: "" }, { t: "" }, { t: "" }], answer: 0, why: "", sec: "", x2: false, kind: "", r: [] }; }
  function fresh() { return { title: "", mode: "own", list: [], ed: blank(), ei: null, lv: "g1", n: "10", s: "20", teams: "0", t1: "", t2: "", df: "", au: "", sp: true }; }
  var d = fresh(), by = {}, more = false;
  function loadDraft() { try { var v = JSON.parse(localStorage.getItem(DRAFT)); if (v && Array.isArray(v.list) && v.ed && Array.isArray(v.ed.c)) d = Object.assign(fresh(), v); } catch (e) { /* */ } }
  function saveDraft() { try { localStorage.setItem(DRAFT, JSON.stringify(d)); } catch (e) { /* */ } }
  function opt(list, cur) { return list.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === cur ? " selected" : "") + ">" + x[1] + "</option>"; }).join(""); }
  function icon(c) { var x = document.createElement("div"); x.innerHTML = C.question({ q: "", img: c }); var i = x.querySelector("img"); return i ? i.getAttribute("src") : ""; }
  function picBtn(where, code, label) { return '<button type="button" class="pic" data-pic="' + where + '" aria-label="' + label + '">' + (code ? '<img src="' + C.esc(icon(code)) + '" alt="">' : "🖼") + "</button>"; }
  var TIMES = [["0", "بلا مؤقت"], ["10", "10 ثوانٍ"], ["20", "20 ثانية"], ["30", "30 ثانية"], ["60", "60 ثانية"]];

  /* سؤال المحرر: null إن كان فارغاً، أو رسالة خطأ، أو السؤال الجاهز */
  function built(e) {
    if (e.kind) return !e.q.trim() && !e.img && !e.c.concat(e.r || []).some(function (c) { return c && ((c.t || "").trim() || c.i); }) ? null : window.ZT.built(e);
    var ch = [], ans = -1;
    e.c.forEach(function (c, k) {
      var t = (c.t || "").trim();
      if (!t && !c.i) return;
      if (k === e.answer) ans = ch.length;
      var x = {}; if (t) x.t = t; if (c.i) x.i = c.i; ch.push(x);
    });
    var q = e.q.trim();
    if (!q && !ch.length && !e.img) return null;
    if (q.length < 2) return "اكتب السؤال";
    if (ch.length < 2) return "اكتب اختيارين على الأقل";
    if (ans < 0) return "حدّد الإجابة الصحيحة من الدوائر";
    var out = { q: q, choices: ch, answer: ans };
    if (e.img) out.img = e.img;
    if (e.why.trim()) out.why = e.why.trim();
    if (e.sec !== "") out.sec = e.sec;
    if (e.x2) out.x2 = true;
    return out;
  }
  function unbuilt(q) { var e = blank(); if (q.kind) { e.kind = q.kind; e.r = window.ZT.pad(q.targets, 3); } e.q = q.q; e.img = q.img || ""; e.answer = q.answer; e.why = q.why || ""; e.sec = q.sec || ""; e.x2 = !!q.x2; q.choices.forEach(function (c, k) { e.c[k] = { t: c.t || "", i: c.i }; }); return e; }

  function read() {
    if (!$("#ti")) return;
    d.title = $("#ti").value; d.s = $("#s").value; d.teams = $("#tm2").value; d.sp = $("#sp").checked;
    if ($("#tn1")) { d.t1 = $("#tn1").value; d.t2 = $("#tn2").value; }
    if ($("#qq")) {
      d.ed.q = $("#qq").value; d.ed.why = $("#qw").value; d.ed.sec = $("#qt").value;
      app.querySelectorAll("[data-c]").forEach(function (i) { d.ed.c[+i.dataset.c].t = i.value; });
      app.querySelectorAll("input[data-r]").forEach(function (i) { d.ed.r = window.ZT.pad(d.ed.r, 3); d.ed.r[+i.dataset.r].t = i.value; });
      var r = app.querySelector("input[name=ok]:checked"); if (r) d.ed.answer = +r.value;
      if ($("#qp")) d.ed.x2 = $("#qp").value === "2";
    }
    if ($("#lv")) { d.lv = $("#lv").value; d.n = $("#n").value; d.df = $("#df").value; d.au = $("#au").value; }
    more = !!($("#more") && $("#more").open);
    saveDraft();
  }
  async function setup() {
    loadDraft();
    var r = await sb.from("qz_quizzes").select("slug,levels,difficulty,questions").eq("status", "published");
    by = {};
    (r.data || []).forEach(function (z) {
      if (!(z.questions || []).some(function (q) { return /^(mc|pic|tf)$/.test(q.t); })) return;
      (z.levels || []).forEach(function (l) { if (LV[l]) by[l] = true; });
    });
    form();
  }
  var ZDS = document.documentElement.hasAttribute("data-zds");
  function view(name) { app.className = ZDS && name ? "zds " + name : ""; }
  function form(note) {
    view("zds-form");
    var own = d.mode !== "bank", e = d.ed, h;
    if (e.kind && !types) e.kind = "";
    h = (ZDS ? '<header class="zds-head"><img src="../images/owl/owl-welcome.webp" alt="بومة زاد"><h1>أنشئ مسابقة</h1><a class="btn light mini" id="mine" href="host.html?zm=1">📚 مسابقاتي</a></header><div class="card panel zds-about">' : '<img class="owl" src="../images/owl/owl-welcome.webp" alt="بومة زاد"><h1>أنشئ مسابقة</h1><p><a class="btn light mini" id="mine" href="host.html?zm=1">📚 مسابقاتي المحفوظة</a></p><div class="card panel">') + '<label class="f">عنوان المسابقة<input class="note" id="ti" maxlength="80" placeholder="مثلاً: مسابقة العائلة" value="' + C.esc(d.title) + '"></label>' +
      '<div class="seg" role="group" aria-label="مصدر الأسئلة"><button type="button" class="btn mini' + (own ? " gold" : " light") + '" data-m="own" aria-pressed="' + own + '">أكتب أسئلتي</button> <button type="button" class="btn mini' + (own ? " light" : " gold") + '" data-m="bank" aria-pressed="' + !own + '">أسئلة جاهزة من زاد</button>' + (C.P2 ? ' <button type="button" class="btn mini light" id="fromlib">📚 لعبة من المكتبة</button>' : "") + "</div></div>";
    if (own) {
      h += (d.list.length ? '<div class="card"><p>أسئلتك: ' + d.list.length + '</p><ul class="list">' + d.list.map(function (q, k) {
        return '<li><span class="grow" dir="auto">' + (k + 1) + ". " + C.esc(q.q) + (q.kind ? " <small>" + window.ZT.NAMES[q.kind] + "</small>" : "") + (C.B3 ? (q.x2 ? ' <span class="x2">×٢</span>' : "") + likeNote(d.list, k) + '</span>' + window.ZCB.moves(k, d.list.length) : '</span>') + '<button type="button" class="btn mini" data-ed="' + k + '">تعديل</button><button type="button" class="btn mini light" data-del="' + k + '">حذف</button></li>';
      }).join("") + "</ul></div>" : "") +
        '<div class="card panel qform">' + (C.B3 ? '<button type="button" class="btn light bankbtn" id="bank">🗂 اختر من بنك الأسئلة</button>' : "") + '<h2>' + (d.ei != null ? "تعديل السؤال " + (d.ei + 1) : "السؤال " + (d.list.length + 1)) + "</h2>" + (types ? window.ZT.kinds(e) : "") +
        '<label class="f">السؤال<textarea class="note" id="qq" maxlength="200" rows="2">' + C.esc(e.q) + "</textarea></label>" +
        '<div class="row"><span class="grow">صورة للسؤال (اختيارية)</span>' + picBtn("q", e.img, "صورة السؤال") + "</div>" +
        (e.kind ? window.ZT.fields(e, picBtn) :
        "<p><small>اضغط الدائرة بجانب الإجابة الصحيحة</small></p>" +
        e.c.map(function (c, k) {
          return '<div class="row"><input type="radio" name="ok" value="' + k + '"' + (e.answer === k ? " checked" : "") + ' aria-label="الإجابة الصحيحة ' + (k + 1) + '"><input class="note grow" data-c="' + k + '" maxlength="60" placeholder="اختيار ' + (k + 1) + (k > 1 ? " (اختياري)" : "") + '" value="' + C.esc(c.t || "") + '">' + picBtn(k, c.i, "صورة الاختيار " + (k + 1)) + "</div>";
        }).join("")) +
        '<details><summary>إضافات لهذا السؤال</summary><label class="f">شرح يظهر بعد الإجابة<input class="note" id="qw" maxlength="200" value="' + C.esc(e.why) + '"></label><label class="f">وقت هذا السؤال<select id="qt">' + opt([["", "مثل وقت المسابقة"]].concat(TIMES), e.sec) + "</select></label>" + (C.B3 && feats.x2 ? '<label class="f">نقاط السؤال<select id="qp">' + opt([["1", "عادية"], ["2", "مضاعفة ×٢"]], e.x2 ? "2" : "1") + "</select></label>" : "") + "</details>" +
        (types && e.kind ? '<button type="button" class="btn light" id="try">👁 جرّب السؤال</button>' : "") +
        '<button type="button" class="btn light" id="add">' + (d.ei != null ? "حفظ التعديل" : "＋ أضف سؤالاً آخر") + "</button>" +
        (admin ? ' <button type="button" class="btn light mini" id="imp">أضف من أسئلتي المحفوظة</button>' : "") + "</div>";
    } else {
      h += '<div class="card panel zds-bank"><label class="f">المستوى<select id="lv">' + opt(Object.keys(LV).filter(function (l) { return by[l]; }).map(function (l) { return [l, LV[l]]; }), d.lv) + "</select></label>" +
        '<label class="f">عدد الأسئلة<select id="n">' + opt([["5", "5"], ["10", "10"], ["15", "15"], ["20", "20"]], d.n) + "</select></label></div>";
    }
    h += '<div class="card panel zds-set"><label class="f">وقت الإجابة<select id="s">' + opt(TIMES, d.s) + "</select></label>" +
      '<details id="more"' + (more ? " open" : "") + "><summary>خيارات إضافية</summary>" +
      '<label class="f">طريقة اللعب<select id="tm2">' + opt([["0", "فردي"], ["2", "فريقان"], ["3", "٣ فرق"], ["4", "٤ فرق"]], d.teams) + "</select></label>" +
      (C.TM && d.teams === "2" ? [1, 2].map(function (k) { return '<label class="f">اسم الفريق ' + (k === 1 ? "الأول" : "الثاني") + ' (اختياري)<input class="note" id="tn' + k + '" maxlength="20" autocomplete="off" placeholder="الفريق ' + C.TEAMS[k - 1] + '" value="' + C.esc(d["t" + k]) + '"></label>'; }).join("") : "") +
      (own ? "" : '<label class="f">الصعوبة<select id="df">' + opt([["", "كل المستويات"], ["easy", "سهل"], ["mid", "متوسط"], ["adv", "متقدم"]], d.df) + '</select></label><label class="f">أسئلة الصوت<select id="au">' + opt([["", "بدون"], ["mix", "ثلث الأسئلة"], ["only", "كل الأسئلة"]], d.au) + "</select></label>") +
      '<label class="f"><input type="checkbox" id="sp"' + (d.sp ? " checked" : "") + "> نقاط إضافية للسرعة</label></details></div>" +
      '<p class="err" id="e" role="alert">' + C.esc(note || "") + '</p>' + (C.P3 && window.ZCSELF.mine().length ? '<p><button type="button" class="btn light" id="selfs">📅 تحدياتي الذاتية</button></p>' : "") + '<button type="button" class="btn gold big" id="go">ابدأ المسابقة</button>' +
      "<p><small>لا تكتب أسماء أطفال حقيقية في الأسئلة</small></p><p><a class='btn light mini' href='./'>رجوع</a>" + (admin ? ' <a class="btn light mini" href="review.html">مراجعة الصور</a> <button type="button" class="btn light mini" id="his">سجل النتائج</button> <button type="button" class="btn light mini" id="myq">أسئلتي المحفوظة</button>' : "") + "</p>";
    app.innerHTML = h;
    C.cols(app, ".zds-about, .zds-set", own ? ".card:not(.zds-about):not(.zds-set)" : ".zds-bank");
    app.oninput = app.onchange = read;
    if (C.TM) $("#tm2").addEventListener("change", function () { read(); form(); });
    app.querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { read(); d.mode = b.dataset.m; saveDraft(); form(); }; });
    app.querySelectorAll("[data-pic]").forEach(function (b) { b.onclick = function () { read(); pick(b.dataset.pic); }; });
    app.querySelectorAll("[data-ed]").forEach(function (b) { b.onclick = function () { read(); d.ei = +b.dataset.ed; d.ed = unbuilt(d.list[d.ei]); saveDraft(); form(); }; });
    app.querySelectorAll("[data-del]").forEach(function (b) {
      b.onclick = function () {
        if (b.textContent !== "تأكيد الحذف") { b.textContent = "تأكيد الحذف"; return; }
        read(); var k = +b.dataset.del; d.list.splice(k, 1);
        if (d.ei === k) { d.ei = null; d.ed = blank(); } else if (d.ei > k) d.ei--;
        saveDraft(); form();
      };
    });
    if ($("#add")) $("#add").onclick = function () {
      read(); var q = built(d.ed);
      if (!q || typeof q === "string") return msg(q || "اكتب السؤال");
      if (d.ei == null && d.list.length >= 30) return msg("الحد ٣٠ سؤالاً");
      if (C.B3) {
        /* سؤال مشابه: تنبيه أولاً، والضغطة الثانية تضيفه */
        var rest = d.list.filter(function (x, k) { return k !== d.ei; }), t = window.ZCB.twin(q, rest), mark = JSON.stringify(q);
        if (t >= 0 && twinOk !== mark) { twinOk = mark; return msg("يوجد سؤال مشابه في مسابقتك. اضغط مرة أخرى لإضافته"); }
      }
      if (d.ei != null) d.list[d.ei] = q; else d.list.push(q);
      d.ei = null; d.ed = blank(); saveDraft(); form();
    };
    app.querySelectorAll("[data-kind]").forEach(function (b) {
      b.onclick = function () { read(); d.ed.kind = b.dataset.kind; if (d.ed.kind) d.ed.r = window.ZT.pad(d.ed.r, 3); saveDraft(); form(); };
    });
    if ($("#try")) $("#try").onclick = function () {
      read(); var q = built(d.ed);
      if (!q || typeof q === "string") return msg(q || "اكتب السؤال");
      window.ZT.tryIt(q);
    };
    if ($("#imp")) $("#imp").onclick = importSaved;
    if ($("#bank")) $("#bank").onclick = bank;
    app.querySelectorAll("[data-mv]").forEach(function (b) {
      b.onclick = function () {
        read(); var p = b.dataset.mv.split(":"), k = +p[0], to = k + +p[1], x = d.list[k];
        d.list[k] = d.list[to]; d.list[to] = x;
        if (d.ei === k) d.ei = to; else if (d.ei === to) d.ei = k;
        saveDraft(); form();
      };
    });
    if ($("#fromlib")) $("#fromlib").onclick = library;
    if ($("#his")) $("#his").onclick = history;
    if ($("#myq")) $("#myq").onclick = function () { read(); app.oninput = app.onchange = null; window.ZCQ({ app: app, rpc: function (n, a) { return sb.rpc(n, a); }, sb: sb, admin: true, levels: LV, back: form }); };
    $("#go").onclick = create;
    if ($("#selfs")) $("#selfs").onclick = selfList;
  }
  /* المرحلة ٣ (?b3=1): ملاحظة التشابه، والبنك */
  var feats = { x2: false }, types = false, twinOk = "";
  function likeNote(list, k) { var t = window.ZCB.twin(list[k], list.slice(0, k)); return t < 0 ? "" : ' <small class="dup">يشبه السؤال ' + (t + 1) + "</small>"; }
  function bank() {
    read();
    window.ZCB.pick({ app: app, sb: sb, admin: admin, ownPics: false, level: d.lv, have: d.list, max: 30 - d.list.length, back: form,
      add: function (got) { d.list = d.list.concat(got).slice(0, 30); saveDraft(); form(); window.scrollTo(0, 0); } });
  }
  /* ألعاب المكتبة نفسها داخل «أنشئ مسابقة» */
  function library() {
    read(); app.oninput = app.onchange = null;
    var show = function () {
      app.className = ZDS ? "zds zds-home" : "";
      app.innerHTML = C.brand + '<p><button type="button" class="btn light mini" id="back" style="min-height:44px">رجوع</button></p><section id="lib" class="lib"></section>';
      $("#back").onclick = function () { form(); };
      window.ZCLIB($("#lib"), sb, app, show);
      window.scrollTo(0, 0);
    };
    show();
  }
  /* للمدير: أسئلته المحفوظة في الخادم تُنسخ إلى هذه المسابقة */
  async function importSaved() {
    read();
    var r = await sb.rpc("zc_q_list");
    if (r.error) return msg("تعذّر تحميل أسئلتك");
    app.oninput = app.onchange = null;
    app.innerHTML = C.brand + '<div class="card panel"><h2>أسئلتي المحفوظة</h2>' + (r.data.length ? '<ul class="list">' + r.data.map(function (q, k) {
      return '<li><label class="grow" dir="auto"><input type="checkbox" data-k="' + k + '"> ' + C.esc(q.body.q) + " <small>" + (LV[q.level] || "") + "</small></label></li>";
    }).join("") + '</ul><button type="button" class="btn gold" id="ok">أضف المحدد</button>' : "<p>لم تحفظ أسئلة بعد</p>") + '<button type="button" class="btn light" id="back">رجوع</button></div>';
    $("#back").onclick = function () { form(); };
    if ($("#ok")) $("#ok").onclick = function () {
      app.querySelectorAll("[data-k]:checked").forEach(function (i) {
        var q = r.data[+i.dataset.k], x = { q: q.body.q, choices: q.body.choices, answer: q.answer };
        if (q.body.img) x.img = q.body.img;
        if (q.why) x.why = q.why;
        if (q.seconds != null) x.sec = String(q.seconds);
        if (d.list.length < 30) d.list.push(x);
      });
      saveDraft(); form();
    };
  }
  /* صور زاد الجاهزة فقط؛ رفع الصور للمدير من «أسئلتي المحفوظة» */
  function pick(where) {
    app.oninput = app.onchange = null;
    app.innerHTML = C.brand + '<div class="card panel"><h2>اختر صورة</h2><div class="pics">' + window.ZCPICS.map(function (p) {
      return '<button type="button" class="pic" data-code="' + p + '"><img src="' + C.esc(icon(p)) + '" alt=""></button>';
    }).join("") + '</div><button type="button" class="btn light" data-code="">بلا صورة</button><button type="button" class="btn light" id="back">رجوع</button></div>';
    $("#back").onclick = function () { form(); };
    app.querySelectorAll("[data-code]").forEach(function (b) {
      b.onclick = function () {
        if (where === "q") d.ed.img = b.dataset.code; else if (where.charAt(0) === "r") { d.ed.r = window.ZT.pad(d.ed.r, 3); d.ed.r[+where.slice(1)].i = b.dataset.code || undefined; } else d.ed.c[+where].i = b.dataset.code || undefined;
        saveDraft(); form();
      };
    });
  }
  async function create(ev, ready) {
    if (!ready) read();
    unlock();
    var go = ready ? ready.go : $("#go"), own = ready ? true : d.mode !== "bank", list = ready ? ready.list : d.list.slice();
    if (own && !ready) {
      var q = built(d.ed);
      if (typeof q === "string") return msg(q);
      if (q) { if (d.ei != null) list[d.ei] = q; else if (list.length < 30) list.push(q); }
      if (!list.length) return msg("اكتب سؤالاً واحداً على الأقل");
      /* المعاينة قبل البدء */
      if (C.B3) return window.ZCB.preview({ app: app, title: d.title, secs: +d.s, questions: list, back: form, start: function (b) { create(null, { go: b, list: list }); } });
    }
    go.disabled = true;
    var r = await sb.rpc("zc_open_create", { p_title: d.title, p_questions: own ? list : null, p_level: own ? null : d.lv + (d.df ? ":" + d.df : ""), p_count: own ? list.length : +d.n, p_seconds: +d.s });
    if (r.error || r.data.error) { go.disabled = false; return msg(why(r.error || { message: r.data.error })); }
    if (own) { d.list = list; d.ed = blank(); d.ei = null; saveDraft(); }
    app.oninput = app.onchange = null;
    room = r.data.token; store(room); sig = ""; party = "";
    var note = "";
    if (+d.teams && (await rpc("zc_setup", { p_teams: +d.teams })).error) note = "أُنشئت المسابقة دون فرق";
    else if (C.TM && d.teams === "2") {
      var tn = await rpc("zc_team_names", { p_names: [d.t1, d.t2] });
      if (tn.error) note = /bad_text/.test(tn.error.message) ? "اسم الفريق فيه كلمة غير مناسبة، فبقيت أسماء الألوان" : "تعذّر حفظ اسمي الفريقين";
    }
    if (!d.sp) await rpc("speed", { on: false });
    if (!own && d.au) {
      var small = d.lv === "a2" || d.lv === "a3", kinds = small ? ["sound", "color"] : d.lv.charAt(0) === "a" ? ["sound", "color", "letter"] : ["sound", "letter"];
      if ((await rpc("zc_audio_setup", { p_mode: d.au, p_kinds: kinds, p_opts: small ? 3 : 4 })).error) note = "أُنشئت المسابقة دون أسئلة صوت";
    }
    await refresh(); window.scrollTo(0, 0); if (note) msg(note);
  }
  /* مسابقة من لعبة في «ألعاب زاد» (زر «العب جماعياً» داخل اللعبة): الأسئلة من مولّد اللعبة نفسها */
  function fromGame() {
    if (!/[?&]zg=1(&|$)/.test(location.search)) return null;
    try { var g = JSON.parse(sessionStorage.getItem("zc-game")); return g && g.list && g.list.length ? g : null; } catch (e) { return null; }
  }
  function gameSetup(g, note) {
    view("zds-form");
    app.oninput = app.onchange = null;
    /* القصص الطويلة تحتاج وقت قراءة: ٦٠ ثانية مبدئياً، وللمنشئ أن يغيّرها */
    var long = g.list.some(function (x) { return x.q.length > 150; });
    app.innerHTML = C.brand + '<div class="card panel"><h2>' + C.esc(g.title) + " · لعب جماعي</h2><p>" + g.list.length + ' أسئلة، وكل طفل يجيب من جهازه.</p><p class="q' + (long ? " long" : "") + '" dir="auto">' + C.esc(g.list[0].q) + "</p>" +
      '<label class="f">وقت الإجابة<select id="s">' + opt(TIMES, long ? "60" : d.s) + "</select></label>" +
      '<button type="button" class="btn gold" id="go">أنشئ الغرفة</button><p class="err" id="e" role="alert">' + C.esc(note || "") + '</p><p><a class="btn light mini" href="../games/">رجوع للألعاب</a></p></div>';
    $("#go").onclick = async function () {
      unlock(); var go = $("#go"), secs = +$("#s").value; go.disabled = true;
      var r = await sb.rpc("zc_open_create", { p_title: g.title, p_questions: g.list, p_level: null, p_count: g.list.length, p_seconds: secs });
      if (r.error || r.data.error) { go.disabled = false; return msg(why(r.error || { message: r.data.error })); }
      d.s = String(secs);
      try { sessionStorage.removeItem("zc-game"); history_replace(); } catch (e) { /* */ }
      room = r.data.token; store(room); sig = ""; party = "";
      await refresh(); window.scrollTo(0, 0);
    };
  }
  function history_replace() { window.history.replaceState(null, "", "host.html"); }
  async function history() {
    var r = await rpc("zc_history");
    if (r.error) return msg("تعذّر تحميل السجل");
    app.innerHTML = C.brand + "<h1>سجل النتائج</h1>" + (r.data.length ? r.data.map(function (g) {
      var sum = {};
      g.players.forEach(function (p) { if (p.team) { sum[p.team] = sum[p.team] || []; sum[p.team].push(p.score); } });
      var ts = Object.keys(sum).map(function (k) { return { team: +k, score: Math.round(sum[k].reduce(function (a, b) { return a + b; }, 0) / sum[k].length) }; }).sort(function (a, b) { return b.score - a.score; });
      return '<details class="card"><summary><b>' + C.esc(new Date(g.ended_at).toLocaleDateString("ar-OM", { day: "numeric", month: "long" })) + "</b> · " + C.esc(g.label || "") + " · " + g.players.length + " لاعب</summary>" +
        (ts.length ? C.teamBoard(ts) : "") + '<ul class="list">' + g.players.map(function (p) {
          return '<li>' + C.face(p) + '<span class="grow">' + C.esc(C.name(p)) + "</span><span>✓ " + p.correct + " من " + g.played + "</span><b>" + p.score + "</b></li>";
        }).join("") + '</ul><h2>الأسئلة</h2><ul class="list">' + g.questions.map(function (q) {
          return '<li><span class="grow">' + C.esc(q.q) + "</span><b>" + q.correct + " / " + q.answered + " صحيحة</b></li>";
        }).join("") + "</ul></details>";
    }).join("") : "<p>لا توجد مسابقات منتهية بعد</p>") + '<button class="btn gold" id="back">رجوع</button>';
    $("#back").onclick = function () { form(); };
  }
  async function refresh() {
    if (!room || busy) return;
    busy = true; last = Date.now();
    try {
      var r = await rpc("zc_host_state");
      if (r.error) { if (r.error.message === "gone") { room = null; store(null); setup(); } return; }
      show(r.data);
    } finally { busy = false; }
  }
  async function act(a, player) {
    if (a === "swap") {
      var w = await rpc("zc_swap", { p_player: player });
      if (w.error) { msg(why(w.error)); return false; }
      await refresh(); return true;
    }
    var r = await rpc("zc_host", { p_action: a, p_player: player || null });
    if (r.error) { msg(why(r.error)); return false; }
    show(r.data); return true;
  }
  function show(s) {
    st = s;
    if (s.status === "question" && s.seconds) {
      var k = s.cur + "|" + s.q_started;
      if (k !== qkey) { qkey = k; deadline = Date.parse(s.q_started) + s.seconds * 1000; if (deadline > Date.now() + s.seconds * 1000 + 3000) deadline = Date.now() + s.seconds * 1000 + 3000; }
    } else { deadline = 0; qkey = ""; }
    var key = [s.status, s.cur, s.locked, s.answered, JSON.stringify(s.players)].join("|");
    if (key !== sig) { sig = key; render(s); }
    if (s.status === "question" && s.question && s.question.t === "au") audioFor(s);
    else if (s.status !== "reveal") stopAu();
    var ok = s.players.filter(function (p) { return p.approved; }).length;
    if (s.status === "question" && ok && s.answered >= ok) reveal();
  }
  async function reveal() { if (revealing) return; revealing = true; try { await act("reveal"); } finally { revealing = false; } }
  function btn(a, label, cls) { return '<button type="button" class="btn ' + (cls || "light") + '" data-a="' + a + '">' + label + "</button>"; }
  /* بعد كل سؤال على جهاز المنشئ: الإحصائية ثم كل متسابق: إجابته ونقاط السؤال والمجموع، مرتبين */
  function results(s, ok) {
    var right = 0, wrong = 0, none = 0;
    ok.forEach(function (p) { if (p.choice == null) none++; else if (p.correct) right++; else wrong++; });
    return '<div class="top" style="margin-top:14px"><span class="chip">✅ صحيحة ' + right + '</span><span class="chip">❌ خاطئة ' + wrong + '</span><span class="chip">⏳ لم يجب ' + none + "</span></div>" +
      '<div class="card"><ol class="list">' + ok.map(function (p, i) {
        var z = window.ZT.typed(s.question) && p.choice != null;
        var c = p.choice == null || z ? null : s.question.choices[p.choice];
        var said = z ? (p.correct ? "✅ " : "❌ ") + window.ZT.said(s.question, p.choice) : !c ? "لم يجب" : (p.correct ? "✅ " : "❌ ") + (c.i ? '<img src="' + C.esc(icon(c.i)) + '" alt="" style="width:28px;height:28px;object-fit:contain;vertical-align:middle">' : "") + (c.t || c.nm ? '<span dir="auto">' + C.esc(c.t || c.nm) + "</span>" : "");
        return "<li><b>" + (i + 1) + "</b>" + C.face(p) + '<span class="grow" dir="auto">' + C.esc(C.name(p)) + "<br><small>" + said + "</small></span><small>+" + (p.points || 0) + "</small><b>" + p.score + "</b></li>";
      }).join("") + "</ol></div>";
  }
  function render(s) {
    view(document.documentElement.hasAttribute("data-zds3") ? "zds-play" : "");
    var ok = s.players.filter(function (p) { return p.approved; }), h = C.brand;
    var key = s.status + "|" + s.cur, fresh = key !== party;
    party = key;
    var person = function (p) {
        return '<li class="in">' + C.face(p) + '<span>' + C.esc(C.name(p)) + "</span>" + (p.team ? '<button type="button" class="swap" data-a="swap" data-p="' + p.id + '"' + (s.status === "lobby" ? "" : " disabled") + ">" + C.team(p.team, s.team_names) + "</button>" : "") +
          '<div><button class="btn mini light" data-a="kick" data-p="' + p.id + '">إخراج</button></div></li>';
    };
    /* مع أسماء الفرق (النموذج): كل فريق وأعضاؤه في عمود، والضغط على اسم الفريق ينقل الطالب */
    var people = function () {
      if (!s.players.length) return '<p class="pulse">بانتظار المشاركين…</p>';
      if (!s.team_names) return '<ul class="people">' + s.players.map(person).join("") + "</ul>";
      return '<div class="tmcols">' + [1, 2].map(function (k) {
        var l = s.players.filter(function (p) { return p.team === k; });
        return '<section class="card"><h2>' + C.team(k, s.team_names) + " <small>" + l.length + '</small></h2><ul class="people">' + l.map(person).join("") + "</ul></section>";
      }).join("") + "</div>" + (s.status === "lobby" ? "<p><small>لنقل طالب اضغط اسم فريقه</small></p>" : "");
    };
    var url = location.href.replace(/host\.html.*$/, "");
    if (s.status === "lobby") {
      h += "<p>رمز الانضمام</p><div class='bigcode'>" + C.esc(s.code) + "</div><p dir='ltr' class='url'>" + C.esc(url) + "</p><p><button type='button' class='btn gold' id='share'>📤 شارك رابط المسابقة</button></p><p>" + ok.length + " في الغرفة</p>" +
        btn("start", "▶ السؤال الأول", "gold") + (C.P3 ? '<details class="card"><summary>📅 أو اجعلها تحدياً ذاتياً</summary><label class="f">ينتهي بعد<select id="sd"><option value="1">يوم</option><option value="3" selected>٣ أيام</option><option value="7">أسبوع</option><option value="14">أسبوعين</option></select></label><button type="button" class="btn gold" id="selfgo">ابدأ التحدي الذاتي</button><p><small>كل طالب يحل في وقته، والأسماء تبقى حتى يوم بعد الموعد</small></p></details>' : "") + people() + btn(s.locked ? "unlock" : "lock", s.locked ? "🔒 فتح الغرفة" : "قفل الغرفة") + btn("end", "إلغاء المسابقة");
    } else if (s.status === "ended") {
      h += '<img class="owl" src="../images/owl/owl-success.webp" alt="بومة زاد"><h1>الأبطال 🎉</h1>' + (s.team_scores ? C.teamBoard(s.team_scores, s.team_names) : "") + C.podium(ok) + '<div class="card">' + C.board(ok, 40) + "</div>" + btn("restart", "↻ إعادة بنفس الأسئلة", "gold") + btn("new", "مسابقة جديدة");
    } else {
      h += '<div class="top"><span class="chip">سؤال ' + (s.cur + 1) + " / " + s.total + '</span><span class="chip big" id="tm"></span><span class="chip">أجاب ' + s.answered + " من " + ok.length + '</span><span class="chip" dir="ltr">' + C.esc(s.code) + "</span></div>" + C.dots(s.cur, s.total) +
        '<div class="bar"><i style="width:' + (ok.length ? Math.min(100, s.answered / ok.length * 100) : 0) + '%"></i></div>' +
        (s.status === "paused" ? '<img class="owl" src="../images/owl/owl-waiting.webp" alt="بومة زاد"><h2>توقّف مؤقت ⏸</h2>' : '<div class="card qcard' + (fresh ? " enter" : "") + '">' + C.question(s.question) + (s.question.t === "au" ? '<button type="button" class="btn gold" id="play">🔊 استمع</button>' : "") + "</div>" + C.options(s.question, { off: true, answer: s.status === "reveal" ? s.answer : null }));
      if (s.status === "reveal") h += (s.why ? '<p class="card why">' + C.esc(s.why) + "</p>" : "") + (s.team_scores ? C.teamBoard(s.team_scores, s.team_names) + "<p><small>نقاط الفريق = متوسط نقاط أعضائه</small></p>" : "") + (C.NEW ? results(s, ok) : '<div class="card">' + C.board(ok, 5) + "</div>") + btn("next", s.cur + 1 >= s.total ? "🏆 النتائج" : "السؤال التالي", "gold");
      else h += "<p>" + (s.status === "paused" ? btn("resume", "▶ استئناف", "gold") : btn("pause", "⏸ إيقاف مؤقت") + btn("reveal", "اكشف الإجابة", "gold")) + "</p>";
      h += btn("end", "إنهاء المسابقة") + (s.status === "reveal" ? "<details><summary>المشاركون</summary>" + people() + "</details>" : "");
    }
    if (fresh && s.status === "ended" && ok.length) C.confetti();
    if (window.ZFX) window.ZFX.host(app, s);
    var was = !!app.querySelector("details[open]");
    C.keep(app, h + '<p class="err" id="e" role="alert"></p>');
    if ($("#share")) $("#share").onclick = async function () {
      var link = location.href.replace(/host\.html.*$/, "") + "?code=" + s.code + (C.NEW ? "&new=1" : ""), text = "انضم إلى مسابقتي في «تحدي زاد المباشر» بالرمز " + s.code;
      try { if (navigator.share) await navigator.share({ text: text, url: link }); else { await navigator.clipboard.writeText(text + "\n" + link); msg("نُسخ الرابط والرمز"); } }
      catch (e) { if (e.name !== "AbortError") msg("تعذّرت المشاركة، اقرأ الرمز للمشاركين"); }
    };
    if ($("#selfgo")) $("#selfgo").onclick = selfStart;
    if ($("#play")) $("#play").onclick = function () { unlock.done = true; if (auList.length) playAu(); else { auKey = ""; audioFor(s); } };
    if (was && $("details")) $("details").open = true;
    app.querySelectorAll("[data-a]").forEach(function (b) {
      b.onclick = async function () {
        var a = b.dataset.a;
        unlock();
        if (a === "new") { room = null; store(null); return setup(); }
        /* الإنهاء والإلغاء بضغطتين حتى لا يحدثا بالخطأ */
        if (a === "end" && Date.now() - sure > 4000) { sure = Date.now(); b.textContent = "اضغط مرة أخرى للتأكيد"; return; }
        b.disabled = true;
        if (!(await act(a, b.dataset.p))) b.disabled = false;
      };
    });
  }
  /* التحدي الذاتي: الغرفة نفسها تُفتح للحل في أي وقت حتى الموعد */
  async function selfStart() {
    var go = $("#selfgo"), t = room; go.disabled = true;
    var r = await sb.rpc("zc_self_open", { p_token: t, p_days: +$("#sd").value });
    if (r.error || r.data.error) { go.disabled = false; return msg(r.data && r.data.error === "audio" ? "أسئلة الصوت لا تصلح للتحدي الذاتي" : "تعذّر التنفيذ، حاول مرة أخرى"); }
    window.ZCSELF.saveHost(t, r.data.deadline, "");
    room = null; store(null); selfView(t);
  }
  function selfView(t) { app.oninput = app.onchange = null; window.ZCSELF.host({ app: app, sb: sb, token: t, back: form }); }
  function selfList() {
    app.oninput = app.onchange = null;
    app.innerHTML = C.brand + '<div class="card panel"><h2>تحدياتي الذاتية</h2>' + window.ZCSELF.mine().map(function (x, k) {
      return '<p><button type="button" class="btn light" data-self="' + k + '">📅 ينتهي ' + C.esc(window.ZCSELF.when(x.deadline)) + "</button></p>";
    }).join("") + '<button type="button" class="btn gold" id="back">رجوع</button></div>';
    $("#back").onclick = function () { form(); };
    app.querySelectorAll("[data-self]").forEach(function (b) { b.onclick = function () { selfView(window.ZCSELF.mine()[+b.dataset.self].token); }; });
  }
  setInterval(function () {
    var t = document.getElementById("tm");
    var rem = deadline ? deadline - Date.now() : 0, full = deadline && st ? st.seconds * 1000 : 0;
    C.countdown(deadline && st.status === "question" ? rem - full : 0);
    if (t) t.textContent = deadline ? "⏱ " + Math.max(0, Math.ceil(Math.min(rem, full) / 1000)) : "⏱ —";
    if (deadline && st && st.status === "question" && Date.now() > deadline + 1600) reveal();
    if (room && Date.now() - last > 1500) refresh();
  }, 250);
  (async function () {
    if (/[?&]zm=1(&|$)/.test(location.search)) return; /* شاشة «مسابقاتي»: mine.js */
    try {
      sb = await window.athrLoadSupabase();
      if (C.B3) feats = await window.ZCB.features(sb);
      if (C.T4) types = await window.ZT.supported(sb);
      try { var u = await sb.auth.getUser(), ad = u.data && u.data.user ? await sb.rpc("is_admin") : null; admin = !!ad && ad.data === true; } catch (e) { admin = false; }
      var tok = owned(), tab = false, g = fromGame(), start = g ? function () { gameSetup(g); } : setup;
      if (!tok) return start();
      try { tab = !!sessionStorage.getItem(TAB); } catch (e) { /* */ }
      room = tok;
      var r = await rpc("zc_host_state");
      if (r.error || (!tab && r.data.status === "ended") || (g && r.data.status === "ended")) { room = null; store(null); return start(); }
      if (tab && !g) return show(r.data);
      /* لسان جديد: قد يكون الجهاز مشتركاً، فنسأل قبل فتح التحكم */
      room = null;
      view("zds-form");
      app.innerHTML = C.brand + '<div class="card panel"><h2>عندك مسابقة مفتوحة</h2><div class="bigcode sm">' + C.esc(r.data.code) + '</div><button type="button" class="btn gold" id="cont">تابعها</button> <button type="button" class="btn light" id="other">مسابقة جديدة</button></div>';
      $("#cont").onclick = function () { room = tok; store(tok); sig = ""; refresh(); };
      $("#other").onclick = function () { store(null); start(); };
    } catch (e) { app.innerHTML = "<p>تعذّر الاتصال</p>"; }
  })();
})();
