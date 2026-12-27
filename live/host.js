/* شاشة المقدّم: للمدير فقط في هذه المرحلة، والخادم يتحقق من ذلك في كل أمر */
(function () {
  "use strict";
  var app = document.getElementById("app"), C = window.ZC, KEY = "zc-host";
  var LV = { a2: "سنة إلى سنتين", a3: "٣ سنوات", a4: "٤ سنوات", a5: "٥ سنوات", a6: "٦ سنوات", g1: "الصف الأول", g2: "الصف الثاني", g3: "الصف الثالث", g4: "الصف الرابع" };
  var party = "", sure = 0, sb, room = null, sig = "", busy = false, last = 0, st = null, deadline = 0, qkey = "", revealing = false;
  function $(s) { return app.querySelector(s); }
  function store(v) { try { if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch (e) { /* */ } }
  function msg(t) { var e = document.getElementById("e"); if (e) e.textContent = t; }
  var ERR = { no_players: "لا يوجد لاعب مقبول بعد", no_questions: "لا توجد أسئلة لهذا المستوى", too_many_rooms: "عندك غرف مفتوحة كثيرة، أنهِ بعضها" };
  function why(e) { for (var k in ERR) if (String(e.message).indexOf(k) >= 0) return ERR[k]; return "تعذّر التنفيذ، حاول مرة أخرى"; }

  async function setup() {
    var r = await sb.from("qz_quizzes").select("slug,levels,difficulty,questions").eq("status", "published");
    if (r.error) { app.innerHTML = "<p>تعذّر تحميل الأسئلة</p>"; return; }
    var DF = { easy: "سهل", mid: "متوسط", adv: "متقدم" };
    var by = {};
    r.data.forEach(function (z) {
      var n = (z.questions || []).filter(function (q) { return /^(mc|pic|tf)$/.test(q.t); }).length;
      (z.levels || []).forEach(function (l) { if (LV[l] && n) { by[l] = by[l] || { slugs: [], diff: {} }; by[l].slugs.push(z.slug); (by[l].diff[z.difficulty] = by[l].diff[z.difficulty] || []).push(z.slug); } });
    });
    app.innerHTML = '<img class="owl" src="../images/owl/owl-welcome.webp" alt="بومة زاد"><h1>غرفة مسابقة جديدة</h1><div class="card">' +
      '<label class="f">المستوى<select id="lv">' + Object.keys(LV).filter(function (l) { return by[l]; }).map(function (l) { return '<option value="' + l + '"' + (l === "g1" ? " selected" : "") + ">" + LV[l] + "</option>"; }).join("") + "</select></label>" +
      '<label class="f">الصعوبة<select id="df"><option value="">كل المستويات</option>' + Object.keys(DF).map(function (k) { return '<option value="' + k + '">' + DF[k] + "</option>"; }).join("") + "</select></label>" +
      '<label class="f">طريقة اللعب<select id="tm2"><option value="0">فردي</option><option value="2">فريقان</option><option value="3">٣ فرق</option><option value="4">٤ فرق</option></select></label>' +
      '<label class="f">عدد الأسئلة<select id="n"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label>' +
      '<label class="f">وقت السؤال<select id="s"><option value="0">بلا مؤقت</option><option value="10">10 ثوانٍ</option><option value="20" selected>20 ثانية</option><option value="30">30 ثانية</option><option value="60">60 ثانية</option></select></label>' +
      '<label class="f"><input type="checkbox" id="sp" checked> نقاط إضافية للسرعة</label></div><p class="err" id="e" role="alert"></p><button class="btn gold" id="go">أنشئ الغرفة</button> <button class="btn light" id="his">سجل النتائج</button>';
    $("#his").onclick = history;
    $("#go").onclick = async function () {
      this.disabled = true;
      var lv = $("#lv").value, df = $("#df").value, teams = +$("#tm2").value, slugs = df ? by[lv].diff[df] : by[lv].slugs;
      if (!slugs) { this.disabled = false; return msg("لا توجد أسئلة بهذه الصعوبة لهذا المستوى"); }
      var x = await sb.rpc("zc_create_room", { p_quizzes: slugs, p_count: +$("#n").value, p_seconds: +$("#s").value, p_speed: $("#sp").checked });
      if (x.error) { this.disabled = false; return msg(why(x.error)); }
      var y = await sb.rpc("zc_setup", { p_room: x.data.room, p_teams: teams, p_label: LV[lv] + (df ? " · " + DF[df] : "") });
      room = x.data.room; store(room); sig = ""; await refresh(); if (y.error) msg("أُنشئت الغرفة دون فرق، أنشئ غرفة جديدة إن أردتها");
    };
  }
  async function history() {
    var r = await sb.rpc("zc_history");
    if (r.error) return msg("تعذّر تحميل السجل");
    app.innerHTML = C.brand + "<h1>سجل النتائج</h1>" + (r.data.length ? r.data.map(function (g) {
      var sum = {};
      g.players.forEach(function (p) { if (p.team) { sum[p.team] = sum[p.team] || []; sum[p.team].push(p.score); } });
      var ts = Object.keys(sum).map(function (k) { return { team: +k, score: Math.round(sum[k].reduce(function (a, b) { return a + b; }, 0) / sum[k].length) }; }).sort(function (a, b) { return b.score - a.score; });
      return '<details class="card"><summary><b>' + C.esc(new Date(g.ended_at).toLocaleDateString("ar-OM", { day: "numeric", month: "long" })) + "</b> · " + C.esc(g.label || "") + " · " + g.players.length + " لاعب</summary>" +
        (ts.length ? C.teamBoard(ts) : "") + '<ul class="list">' + g.players.map(function (p) {
          return '<li><img src="' + C.avatar(p.avatar) + '" alt=""><span class="grow">' + C.esc(C.name(p)) + "</span><span>✓ " + p.correct + " من " + g.played + "</span><b>" + p.score + "</b></li>";
        }).join("") + '</ul><h2>الأسئلة</h2><ul class="list">' + g.questions.map(function (q) {
          return '<li><span class="grow">' + C.esc(q.q) + "</span><b>" + q.correct + " / " + q.answered + " صحيحة</b></li>";
        }).join("") + "</ul></details>";
    }).join("") : "<p>لا توجد مسابقات منتهية بعد</p>") + '<button class="btn gold" id="back">رجوع</button>';
    $("#back").onclick = setup;
  }
  async function refresh() {
    if (!room || busy) return;
    busy = true; last = Date.now();
    try {
      var r = await sb.rpc("zc_host_state", { p_room: room });
      if (r.error) { if (r.error.code === "42501") { room = null; store(null); setup(); } return; }
      show(r.data);
    } finally { busy = false; }
  }
  async function act(a, player) {
    if (a === "swap") {
      var w = await sb.rpc("zc_swap", { p_room: room, p_player: player });
      if (w.error) { msg(why(w.error)); return false; }
      await refresh(); return true;
    }
    var r = await sb.rpc("zc_host", { p_room: room, p_action: a, p_player: player || null });
    if (r.error) { msg(why(r.error)); return false; }
    show(r.data); return true;
  }
  function show(s) {
    st = s;
    if (s.status === "question" && s.seconds) {
      var k = s.cur + "|" + s.q_started;
      if (k !== qkey) { qkey = k; deadline = Date.parse(s.q_started) + s.seconds * 1000; if (deadline > Date.now() + s.seconds * 1000) deadline = Date.now() + s.seconds * 1000; }
    } else { deadline = 0; qkey = ""; }
    var key = [s.status, s.cur, s.locked, s.answered, JSON.stringify(s.players)].join("|");
    if (key !== sig) { sig = key; render(s); }
    var ok = s.players.filter(function (p) { return p.approved; }).length;
    if (s.status === "question" && ok && s.answered >= ok) reveal();
  }
  async function reveal() { if (revealing) return; revealing = true; try { await act("reveal"); } finally { revealing = false; } }
  function btn(a, label, cls) { return '<button type="button" class="btn ' + (cls || "light") + '" data-a="' + a + '">' + label + "</button>"; }
  function render(s) {
    var ok = s.players.filter(function (p) { return p.approved; }), wait = s.players.length - ok.length, h = C.brand;
    var key = s.status + "|" + s.cur, fresh = key !== party;
    party = key;
    var people = function () {
      return s.players.length ? '<ul class="people">' + s.players.map(function (p) {
        return '<li class="' + (p.approved ? "in" : "wait") + '"><img src="' + C.avatar(p.avatar) + '" alt=""><span>' + C.esc(C.name(p)) + "</span>" + (p.team ? '<button type="button" class="swap" data-a="swap" data-p="' + p.id + '"' + (s.status === "lobby" ? "" : " disabled") + ">" + C.team(p.team) + "</button>" : "") + "<div>" +
          (p.approved ? "" : '<button class="btn mini" data-a="approve" data-p="' + p.id + '">قبول</button>') + '<button class="btn mini light" data-a="kick" data-p="' + p.id + '">إخراج</button></div></li>';
      }).join("") + "</ul>" : '<p class="pulse">بانتظار الأطفال…</p>';
    };
    var url = location.href.replace(/host\.html.*$/, "");
    if (s.status === "lobby") {
      h += "<p>رمز الدخول</p><div class='bigcode'>" + C.esc(s.code) + "</div><p dir='ltr' class='url'>" + C.esc(url) + "</p><p>" + ok.length + " مقبول · " + wait + " ينتظر</p>" +
        (wait ? btn("approve_all", "قبول الكل") : "") + btn(s.locked ? "unlock" : "lock", s.locked ? "🔒 فتح الغرفة" : "قفل الغرفة") + btn("start", "▶ ابدأ", "gold") + people() + btn("end", "إلغاء الغرفة");
    } else if (s.status === "ended") {
      h += '<img class="owl" src="../images/owl/owl-success.webp" alt="بومة زاد"><h1>الأبطال 🎉</h1>' + (s.team_scores ? C.teamBoard(s.team_scores) : "") + C.podium(ok) + '<div class="card">' + C.board(ok, 40) + "</div>" + btn("restart", "↻ إعادة بنفس الأسئلة", "gold") + btn("new", "غرفة جديدة");
    } else {
      h += '<div class="top"><span class="chip">سؤال ' + (s.cur + 1) + " / " + s.total + '</span><span class="chip big" id="tm"></span><span class="chip">أجاب ' + s.answered + " من " + ok.length + '</span><span class="chip" dir="ltr">' + C.esc(s.code) + "</span></div>" + C.dots(s.cur, s.total) +
        '<div class="bar"><i style="width:' + (ok.length ? Math.min(100, s.answered / ok.length * 100) : 0) + '%"></i></div>' +
        (s.status === "paused" ? '<img class="owl" src="../images/owl/owl-waiting.webp" alt="بومة زاد"><h2>توقّف مؤقت ⏸</h2>' : '<div class="card qcard' + (fresh ? " enter" : "") + '">' + C.question(s.question) + "</div>" + C.options(s.question, { off: true, answer: s.status === "reveal" ? s.answer : null }));
      if (s.status === "reveal") h += (s.why ? '<p class="card why">' + C.esc(s.why) + "</p>" : "") + (s.team_scores ? C.teamBoard(s.team_scores) : "") + '<div class="card">' + C.board(ok, 5) + "</div>" + btn("next", s.cur + 1 >= s.total ? "🏆 النتائج" : "السؤال التالي", "gold");
      else h += "<p>" + (s.status === "paused" ? btn("resume", "▶ استئناف", "gold") : btn("pause", "⏸ إيقاف مؤقت") + btn("reveal", "اكشف الإجابة", "gold")) + "</p>";
      h += btn("end", "إنهاء المسابقة") + (wait || s.status === "reveal" ? "<details><summary>اللاعبون" + (wait ? " (" + wait + " ينتظر)" : "") + "</summary>" + (wait ? btn("approve_all", "قبول الكل") : "") + people() + "</details>" : "");
    }
    if (fresh && s.status === "ended" && ok.length) C.confetti();
    var was = !!app.querySelector("details[open]");
    app.innerHTML = h + '<p class="err" id="e" role="alert"></p>';
    if (was && $("details")) $("details").open = true;
    app.querySelectorAll("[data-a]").forEach(function (b) {
      b.onclick = async function () {
        var a = b.dataset.a;
        if (a === "new") { room = null; store(null); return setup(); }
        /* الإنهاء والإلغاء بضغطتين حتى لا يحدثا بالخطأ */
        if (a === "end" && Date.now() - sure > 4000) { sure = Date.now(); b.textContent = "اضغط مرة أخرى للتأكيد"; return; }
        b.disabled = true;
        if (!(await act(a, b.dataset.p))) b.disabled = false;
      };
    });
  }
  setInterval(function () {
    var t = document.getElementById("tm");
    if (t) t.textContent = deadline ? "⏱ " + Math.max(0, Math.ceil((deadline - Date.now()) / 1000)) : "⏱ —";
    if (deadline && st && st.status === "question" && Date.now() > deadline + 1600) reveal();
    if (room && Date.now() - last > 1500) refresh();
  }, 250);
  (async function () {
    try {
      sb = await window.athrLoadSupabase();
      var u = await sb.auth.getUser(), ad = u.data && u.data.user ? await sb.rpc("is_admin") : null;
      if (!ad || ad.data !== true) { app.innerHTML = '<img class="owl" src="../images/owl/owl-explaining.webp" alt="بومة زاد"><h1>للمدير فقط</h1><p>سجّل الدخول في لوحة التحكم ثم ارجع لهذه الصفحة.</p><a class="btn gold" href="../manage/">لوحة التحكم</a>'; return; }
      try { room = sessionStorage.getItem(KEY); } catch (e) { room = null; }
      if (room) refresh(); else setup();
    } catch (e) { app.innerHTML = "<p>تعذّر الاتصال</p>"; }
  })();
})();
