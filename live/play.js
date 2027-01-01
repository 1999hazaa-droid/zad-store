/* شاشة الطفل: لا حساب ولا اسم حقيقي؛ تذكرة مؤقتة في هذا اللسان فقط */
(function () {
  "use strict";
  var app = document.getElementById("app"), C = window.ZC, KEY = "zc-play", LOG = "zc-progress";
  var sb = window.supabase.createClient(window.ATHR_SUPABASE_URL, window.ATHR_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, storageKey: "zc-kid" } });
  var party = "", me = null, ch = null, live = false, sig = "", deadline = 0, total = 0, busy = false, code = "", title = "", pick = { avatar: 0, w1: rnd(), w2: rnd() }, last = 0;
  function rnd() { return Math.floor(Math.random() * 10); }
  /* التذكرة في اللسان، ونسخة على الجهاز ٦ ساعات حتى يعود الطفل لنقاطه إن أغلق الصفحة */
  var SAVE = "zc-resume";
  function saved() { try { var v = JSON.parse(localStorage.getItem(SAVE)); return v && v.token && Date.now() - v.at < 216e5 ? v : null; } catch (e) { return null; } }
  function forget(token) { try { var v = saved(); if (!v || v.token === token) localStorage.removeItem(SAVE); } catch (e) { /* */ } }
  function store(v) {
    try { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else sessionStorage.removeItem(KEY); } catch (e) { /* */ }
    if (v) { try { localStorage.setItem(SAVE, JSON.stringify({ token: v.token, topic: v.topic, at: Date.now() })); } catch (e) { /* */ } }
    else if (me) forget(me.token);
  }
  function $(s) { return app.querySelector(s); }
  function owl(n) { return '<img class="owl" src="../images/owl/owl-' + n + '.webp" alt="بومة زاد">'; }
  var ERR = { not_found: "الرمز غير صحيح أو انتهت الغرفة", locked: "الغرفة مغلقة الآن", full: "الغرفة ممتلئة", slow_down: "محاولات كثيرة، انتظر دقيقة", removed: "أخرجك صاحب المسابقة من الغرفة", unknown: "انتهت الجلسة" };

  /* تقدّم الطفل يبقى على جهازه فقط: تاريخ ونقاط ومركز، دون أي اسم حقيقي */
  function history() { try { return JSON.parse(localStorage.getItem(LOG)) || []; } catch (e) { return []; } }
  function remember(s) {
    if (!s.rank || !s.me) return;
    var list = history(), id = (me.token || "").slice(0, 8) + "-" + s.total;
    list = list.filter(function (x) { return x.id !== id; });
    list.unshift({ id: id, d: new Date().toISOString().slice(0, 10), s: s.me.score, r: s.rank });
    try { localStorage.setItem(LOG, JSON.stringify(list.slice(0, 10))); } catch (e) { /* */ }
  }
  function mine() {
    var list = history();
    return window.ZCSELF.links() + (list.length ? '<details class="card"><summary>مسابقاتي السابقة</summary><ul class="list">' + list.map(function (x) {
      return '<li><span class="grow">' + C.esc(x.d) + "</span><span>مركز " + (x.r | 0) + "</span><b>⭐ " + (x.s | 0) + "</b></li>";
    }).join("") + "</ul></details>" : "");
  }
  /* البداية: خياران واضحان. الرمز في الرابط (مشاركة المعلم) يفتح الانضمام مباشرة */
  /* مكتبة المسابقات منشورة للزوار (بموافقة المالك). لإخفائها: LIB = false، أو اجعل حالة الألعاب preview */
  var LIB = true;
  var linked = (/[?&]code=(\d{6})(?!\d)/.exec(location.search) || [])[1] || "";
  function joinView(err) {
    if (err) return codeView(err);
    if (ZDS) return homeCompact();
    app.className = "";
    app.innerHTML = owl("welcome") + "<h1>تحدي زاد المباشر</h1>" +
      '<a class="choice make" href="host.html"><b>أنشئ مسابقة</b><span>اكتب أسئلتك وشارك الرمز</span></a>' +
      '<button type="button" class="choice join" id="join"><b>انضم إلى مسابقة</b><span>برمز الغرفة</span></button>' +
      mine() + '<p><a class="btn light mini" href="family.html">وضع العائلة (سنة إلى ٣)</a> <a class="btn light mini" href="../">الرئيسية</a></p>' + (LIB ? '<section id="lib" class="lib"></section>' : "");
    $("#join").onclick = function () { codeView(); };
    if (LIB) window.ZCLIB($("#lib"), sb, app);
  }
  /* معيار زاد (معاينة ?ds=1): الرأس في سطر، والزران متجاوران، وباقي الوظائف كما هي */
  var ZDS = document.documentElement.hasAttribute("data-zds");
  function homeCompact() {
    app.className = "zds zds-home";
    app.innerHTML = '<div class="zds-top"><header class="zds-head"><img src="../images/owl/owl-welcome.webp" alt="بومة زاد"><h1>تحدي زاد المباشر</h1><a class="zds-btn zds-btn--light" href="../">الرئيسية</a></header>' +
      '<div class="zds-row"><a class="make zds-btn zds-btn--gold" href="host.html">＋ أنشئ مسابقة</a><button type="button" class="zds-btn" id="join">انضم برمز</button></div>' +
      '<p class="zds-fam"><a class="zds-btn zds-btn--light" href="family.html">وضع العائلة (سنة إلى ٣)</a></p>' + mine() + "</div>" + (LIB ? '<section id="lib" class="lib"></section>' : "");
    $("#join").onclick = function () { codeView(); };
    if (LIB) window.ZCLIB($("#lib"), sb, app);
  }
  /* شاشات اللعب على معيار زاد (المرحلة ٣) */
  function playView() { app.className = document.documentElement.hasAttribute("data-zds3") ? "zds zds-play" : ""; }
  function codeView(err) {
    playView();
    app.innerHTML = owl("welcome") + "<h1>انضم إلى مسابقة</h1><div class='card panel'><p>اكتب رمز الغرفة</p>" +
      '<input class="code" id="code" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="رمز الغرفة">' +
      '<p class="err" role="alert">' + C.esc(err || "") + '</p><button class="btn gold" id="go">دخول</button></div><p><button type="button" class="btn light mini" id="home">رجوع</button></p>';
    var i = $("#code"); i.value = code;
    var go = async function () {
      code = i.value.replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/\D/g, "");
      if (code.length !== 6) return codeView("الرمز ستة أرقام");
      $("#go").disabled = true;
      var r = await sb.rpc("zc_check", { p_code: code });
      if (r.data && r.data.title) title = r.data.title;
      if (r.error) return codeView("تعذّر الاتصال، حاول مرة أخرى");
      if (r.data.error) return codeView(ERR[r.data.error] || "تعذّر الدخول");
      pickView();
    };
    $("#go").onclick = go; i.onkeydown = function (e) { if (e.key === "Enter") go(); };
    $("#home").onclick = function () { code = ""; joinView(); };
  }
  /* حقل واحد: الاسم الذي يريده المشارك لهذه المسابقة فقط */
  var typed = "";
  function nameView(err) {
    playView();
    app.innerHTML = C.brand + "<div class='card panel'>" + (title ? "<p dir='auto'><b>" + C.esc(title) + "</b></p>" : "") + '<h2><label for="nm">اكتب اسمك</label></h2>' +
      '<input class="note" id="nm" maxlength="20" autocomplete="off" enterkeyhint="go" dir="auto" style="text-align:center;font-size:20px;width:100%">' +
      "<p><small>اسمك الأول أو أي اسم تحبه</small></p>" +
      '<p class="err" role="alert">' + C.esc(err || "") + '</p><button class="btn gold big" id="go">دخول</button></div>';
    var i = $("#nm"); i.value = typed;
    var go = async function () {
      typed = i.value.trim();
      if (!typed) return nameView("اكتب اسمك أولاً");
      $("#go").disabled = true;
      var r = await sb.rpc("zc_join_named", { p_code: code, p_name: typed });
      if (r.error) return nameView("تعذّر الاتصال، حاول مرة أخرى");
      if (r.data.error) return r.data.error === "not_found" ? codeView(ERR.not_found) : nameView(r.data.error === "bad_name" ? "اكتب اسماً آخر" : ERR[r.data.error] || "تعذّر الدخول");
      me = { token: r.data.token, topic: r.data.topic }; store(me); start();
    };
    $("#go").onclick = go; i.onkeydown = function (e) { if (e.key === "Enter") go(); };
  }
  function pickView(err) {
    if (C.NEW) return nameView(err);
    playView();
    app.innerHTML = C.brand + "<div class='card panel'>" + (title ? "<p dir='auto'><b>" + C.esc(title) + "</b></p>" : "") + "<h2>اختر شخصيتك</h2><div class='avs'>" + C.AV.map(function (a, k) {
      return '<button type="button" class="av" data-a="' + k + '" aria-pressed="' + (k === pick.avatar) + '" aria-label="شخصية ' + (k + 1) + '"><img src="' + C.avatar(k) + '" alt=""></button>';
    }).join("") + "</div><p>اسمك في المسابقة</p><div class='name'>" + C.W1[pick.w1] + " " + C.W2[pick.w2] + "</div>" +
      '<button class="btn light" id="re">اسم آخر</button><p class="err" role="alert">' + C.esc(err || "") + '</p><button class="btn gold" id="go">جاهز</button></div>';
    app.querySelectorAll(".av").forEach(function (b) { b.onclick = function () { pick.avatar = +b.dataset.a; pickView(); }; });
    $("#re").onclick = function () { pick.w1 = rnd(); pick.w2 = rnd(); pickView(); };
    $("#go").onclick = async function () {
      this.disabled = true;
      var r = await sb.rpc("zc_join", { p_code: code, p_w1: pick.w1, p_w2: pick.w2, p_avatar: pick.avatar });
      if (r.error) return pickView("تعذّر الاتصال، حاول مرة أخرى");
      if (r.data.error) return r.data.error === "not_found" ? codeView(ERR.not_found) : pickView(ERR[r.data.error] || "تعذّر الدخول");
      me = { token: r.data.token, topic: r.data.topic }; store(me); start();
    };
  }
  function start() {
    sig = ""; C.countdown(0); playView();
    app.innerHTML = owl("waiting") + "<p>لحظة…</p>";
    ch = sb.channel("zc:" + me.topic).on("broadcast", { event: "ping" }, function () { refresh(); })
      .subscribe(function (s) { live = s === "SUBSCRIBED"; });
    refresh();
  }
  function leave(msg) { C.countdown(0); store(null); me = null; if (ch) sb.removeChannel(ch); ch = null; code = ""; joinView(msg); }
  async function refresh() {
    if (!me || busy) return;
    busy = true; last = Date.now();
    try {
      var r = await sb.rpc(C.NEW ? "zc_state2" : "zc_state", { p_token: me.token });
      if (!me) return;
      if (r.error) return;
      var s = r.data;
      if (s.error) return leave(ERR[s.error]);
      /* تحدٍّ ذاتي: نترك القناة المباشرة ونكمل في self.js */
      if (s.mode === "self") { var t = me.token; if (ch) sb.removeChannel(ch); ch = null; store(null); me = null; C.countdown(0); return window.ZCSELF.play({ app: app, sb: sb, token: t }); }
      if (s.status === "question" && s.left_ms != null) { deadline = performance.now() + s.left_ms; total = s.seconds * 1000; } else deadline = 0;
      var k = [s.status, s.approved, s.cur, s.my_choice, s.answer, s.me.score, s.my_team, JSON.stringify(s.top), JSON.stringify(s.team_scores), s.points, JSON.stringify(s.team_names), JSON.stringify(s.mates)].join("|");
      if (k !== sig) { sig = k; render(s); }
    } finally { busy = false; }
  }
  function head(s) {
    return C.brand + '<div class="top"><span class="chip">' + C.face(s.me) + '' + C.esc(C.name(s.me)) + '</span><span class="chip">⭐ ' + s.me.score + "</span></div>" + (s.my_team ? "<p class='mt'>" + C.team(s.my_team, s.team_names) + "</p>" : "") +
      (s.cur >= 0 && s.status !== "ended" ? C.dots(s.cur, s.total) + '<p class="count">سؤال ' + (s.cur + 1) + " من " + s.total + "</p>" : "");
  }
  function meCard(s) { return '<div class="card panel">' + C.face(s.me, "hero") + '<div class="name">' + C.esc(C.name(s.me)) + "</div>" + C.team(s.my_team, s.team_names) + mates(s) + "</div>"; }
  /* أعضاء فريقي بأسمائهم فقط، دون نقاط (حين يسمّي المضيف الفريقين) */
  function mates(s) {
    return s.team_names && s.mates ? '<p class="mates-h">فريقك</p><ul class="mates">' + s.mates.map(function (p) { return '<li dir="auto">' + C.esc(C.name(p)) + "</li>"; }).join("") + "</ul>" : "";
  }
  function render(s) {
    playView();
    var h = head(s), key = s.status + "|" + s.cur, fresh = key !== party;
    party = key;
    if (s.status === "ended") {
      var t = s.rank === 1 ? "أنت البطل!" : s.rank && s.rank <= 3 ? "من الأبطال!" : "أحسنتم جميعًا!";
      remember(s);
      h += owl("success") + "<h1>" + t + "</h1>" + (s.team_scores ? C.teamBoard(s.team_scores, s.team_names) : "") + (s.top ? C.podium(s.top) : "") + (s.rank ? '<p class="rank">مركزك ' + s.rank + "</p>" : "") + (s.top && (C.NEW || s.top.length > 3) ? '<div class="card">' + C.board(s.top, C.NEW ? 40 : 5) + "</div>" : "") + (C.NEW ? '<p class="rank">' + C.esc(C.name(s.me)) + " : ⭐ " + s.me.score + "</p>" : "") + '<button class="btn" id="out">خروج</button>';
    } else if (!s.approved) h += owl("waiting") + "<h2>انتظر موافقة صاحب المسابقة</h2>" + meCard(s);
    else if (s.status === "lobby") h += owl("welcome") + "<h2>أنت في الغرفة 👋</h2>" + meCard(s) + '<p class="pulse">تبدأ المسابقة بعد قليل</p>';
    else if (s.status === "paused") h += owl("waiting") + "<h2>توقّف مؤقت ⏸</h2><p>ارتح قليلًا، سنكمل بعد لحظات</p>";
    else if (s.status === "question") {
      var done = s.my_choice != null;
      h += (s.seconds ? '<div class="timer"><b id="sec"></b><div class="bar"><i id="t"></i></div></div>' : "") + '<div class="card qcard' + (fresh ? " enter" : "") + '">' + C.question(s.question) + "</div>" + C.options(s.question, { mine: done ? s.my_choice : -1, off: done }) + (done ? '<p class="sent pulse">✉️ وصلت إجابتك، انتظر النتيجة</p>' : "<p class='err' id='e' role='alert'></p>");
    } else {
      var ok = s.my_choice === s.answer;
      h += owl(ok ? "success" : "encouraging") + "<h2>" + (ok ? "أحسنت!" : s.my_choice == null ? "انتهى الوقت" : "حاول في السؤال القادم") + "</h2>" +
        (C.NEW ? '<div class="pts pop">+' + s.points + '</div><p class="rank">مجموع نقاطك ⭐ ' + s.me.score + "</p>" : ok ? '<div class="pts pop">+' + s.points + "</div>" : "") + C.options(s.question, { answer: s.answer, mine: s.my_choice == null ? -1 : s.my_choice, off: true }) +
        (s.why ? '<p class="card why">' + C.esc(s.why) + "</p>" : "") + (C.NEW ? "" : '<p class="rank">مركزك الآن ' + s.rank + "</p>" + (s.team_scores ? C.teamBoard(s.team_scores) : ""));
    }
    if (fresh && ((s.status === "ended") || (s.status === "reveal" && s.my_choice === s.answer))) C.confetti();
    C.keep(app, h);
    if (window.ZFX) window.ZFX.render(app, s);
    var out = $("#out"); if (out) out.onclick = function () { leave(); };
    if (s.status === "question" && s.my_choice == null && window.ZT.typed(s.question)) window.ZT.bind(app, s.question, s.cur, async function (choice, again) {
      var r = await sb.rpc("zc_answer", { p_token: me.token, p_idx: s.cur, p_choice: choice });
      sig = "";
      if (r.error) { again(); if ($("#e")) $("#e").textContent = "لم تصل الإجابة، اضغط مرة أخرى"; return; }
      refresh();
    });
    else if (s.status === "question" && s.my_choice == null) app.querySelectorAll(".opt").forEach(function (b) {
      b.onclick = async function () {
        app.querySelectorAll(".opt").forEach(function (x) { x.disabled = true; });
        b.classList.add("mine");
        var r = await sb.rpc("zc_answer", { p_token: me.token, p_idx: s.cur, p_choice: +b.dataset.k });
        sig = "";
        if (r.error) { app.querySelectorAll(".opt").forEach(function (x) { x.disabled = false; x.classList.remove("mine"); }); if ($("#e")) $("#e").textContent = "لم تصل الإجابة، اضغط مرة أخرى"; return; }
        refresh();
      };
    });
  }
  /* فتح جديد للصفحة: اعرض المتابعة ولا تدخل تلقائيًا (قد يكون الجهاز مشتركًا) */
  async function offer() {
    playView();
    var v = saved();
    if (!v) return joinView();
    app.innerHTML = owl("waiting") + "<p>لحظة…</p>";
    var r = await sb.rpc(C.NEW ? "zc_state2" : "zc_state", { p_token: v.token });
    if (r.error) return joinView();
    var s = r.data;
    if (s.error || s.status === "ended") { forget(v.token); return joinView(); }
    app.innerHTML = C.brand + '<div class="card panel"><h2>كنت في مسابقة</h2>' + C.face(s.me, "hero") + '<div class="name">' + C.esc(C.name(s.me)) + "</div><p>⭐ " + (s.me.score | 0) + '</p><button class="btn gold" id="resume">أكمل اللعب</button> <button class="btn light" id="fresh">لست أنا، دخول جديد</button></div>';
    $("#resume").onclick = function () { me = { token: v.token, topic: v.topic }; store(me); start(); };
    $("#fresh").onclick = function () { forget(v.token); joinView(); };
  }
  setInterval(function () {
    var t = document.getElementById("t"), n = document.getElementById("sec");
    var rem = deadline ? deadline - performance.now() : 0;
    C.countdown(deadline ? rem - total : 0);
    if (n && deadline) n.textContent = Math.max(0, Math.ceil(Math.min(rem, total) / 1000));
    if (t && deadline) t.style.width = Math.max(0, Math.min(100, (deadline - performance.now()) / total * 100)) + "%";
    if (me && Date.now() - last > (live ? 4000 : 2000)) refresh();
  }, 250);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });
  try { me = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { me = null; }
  var k = linked && window.ZCSELF.kid(linked);
  if (window.ZFX && window.ZFX.demo) { me = null; window.ZFX.demo(app, playView); } else if (k) window.ZCSELF.play({ app: app, sb: sb, token: k.token }); else if (me && me.token) start(); else if (linked && !saved()) { code = linked; codeView(); } else offer();
})();
