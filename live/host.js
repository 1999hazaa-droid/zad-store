/* شاشة المقدّم: للمدير، أو لمن معه كود مقدّم. الخادم يتحقق من الصلاحية في كل أمر */
(function () {
  "use strict";
  var app = document.getElementById("app"), C = window.ZC, KEY = "zc-host";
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
    var r = await rpc("zc_audio", { p_room: room });
    if (auKey !== k) return;
    if (r.error || !r.data) { auKey = ""; return; }
    auList = r.data; playAu();
  }
  var key = "", admin = false, SK = "zc-key";
  function saveKey(v) { key = v || ""; try { if (v) sessionStorage.setItem(SK, v); else sessionStorage.removeItem(SK); } catch (e) { /* */ } }
  /* المدير يستدعي الدوال مباشرة، وصاحب الكود عبر بوابة zc_k */
  async function rpc(name, args) {
    if (!key) return sb.rpc(name, args);
    var r = await sb.rpc("zc_k", { p_key: key, p_op: name, p_args: args || {} });
    if (!r.error && r.data && r.data.error) {
      if (r.data.error === "bad_key") { room = null; store(null); saveKey(""); gate("الكود غير صحيح أو انتهى"); }
      return { data: null, error: { message: r.data.error } };
    }
    return r;
  }
  function gate(err) {
    app.innerHTML = '<img class="owl" src="../images/owl/owl-welcome.webp" alt="بومة زاد"><h1>مقدّم المسابقة</h1><div class="card panel"><p>اكتب كود المقدّم</p>' +
      '<input class="code" id="key" maxlength="14" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="كود المقدّم">' +
      '<p class="err" id="e" role="alert">' + C.esc(err || "") + '</p><button class="btn gold" id="ok">دخول</button></div><p><a class="btn light mini" href="./">رجوع</a> <a class="btn light mini" href="../manage/">أنا المدير</a></p><p><small>الكود يعطيه لك صاحب المنصة. بعد دخول المدير ارجع إلى هذه الصفحة.</small></p>';
    $("#ok").onclick = async function () {
      var v = $("#key").value.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
      if (v.length !== 10) return msg("الكود عشرة رموز");
      this.disabled = true;
      var r = await sb.rpc("zc_k", { p_key: v, p_op: "me" });
      if (r.error || r.data.error) { this.disabled = false; return msg(r.data && r.data.error === "slow_down" ? "محاولات كثيرة، انتظر دقيقة" : "الكود غير صحيح أو انتهى"); }
      saveKey(v); setup();
    };
  }
  var KIND = { teacher: "معلمة", family: "أسرة" };
  async function codes(fresh) {
    var r = await sb.rpc("zc_code_list");
    if (r.error) return msg("تعذّر تحميل الأكواد");
    app.innerHTML = C.brand + "<h1>أكواد المقدّمين</h1>" + (fresh ? '<div class="card"><p>الكود الجديد، انسخه الآن فلن يظهر مرة أخرى</p><div class="bigcode sm" id="new">' + C.esc(fresh) + "</div></div>" : "") +
      '<div class="card panel"><label class="f">لمن<select id="kd"><option value="teacher">معلمة (حتى ٣ غرف)</option><option value="family">أسرة (غرفة واحدة)</option></select></label>' +
      '<label class="f">المدة<select id="dy"><option value="30">شهر</option><option value="90">٣ أشهر</option><option value="365">سنة</option></select></label>' +
      '<label class="f">ملاحظة لك (اختياري)<input class="note" id="nt" maxlength="60"></label><button class="btn gold" id="mk">أنشئ كوداً</button></div>' +
      (r.data.length ? '<div class="card"><ul class="list">' + r.data.map(function (c) {
        return '<li><span class="grow"><b>' + KIND[c.kind] + "</b> " + C.esc(c.label || "") + "<br><small>" + (c.active ? "ينتهي " + C.esc(new Date(c.expires_at).toLocaleDateString("ar-OM")) : "متوقف") + "</small></span>" +
          (c.active ? '<button class="btn mini" data-r="' + c.id + '">إيقاف</button>' : "") + "</li>";
      }).join("") + "</ul></div>" : "<p>لا توجد أكواد بعد</p>") + '<p class="err" id="e" role="alert"></p><button class="btn light" id="back">رجوع</button>';
    $("#back").onclick = setup;
    $("#mk").onclick = async function () {
      this.disabled = true;
      var x = await sb.rpc("zc_code_create", { p_kind: $("#kd").value, p_label: $("#nt").value, p_days: +$("#dy").value });
      if (x.error) { this.disabled = false; return msg("تعذّر إنشاء الكود"); }
      codes(x.data.code);
    };
    app.querySelectorAll("[data-r]").forEach(function (b) {
      b.onclick = async function () {
        if (b.textContent !== "تأكيد الإيقاف") { b.textContent = "تأكيد الإيقاف"; return; }
        b.disabled = true;
        var x = await sb.rpc("zc_code_revoke", { p_id: b.dataset.r });
        if (x.error) return msg("تعذّر الإيقاف");
        codes();
      };
    });
  }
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
    app.innerHTML = '<img class="owl" src="../images/owl/owl-welcome.webp" alt="بومة زاد"><h1>إنشاء تحدٍّ</h1><ol class="steps"><li>اختر الأسئلة</li><li>أنشئ الغرفة</li><li>شارك الرمز</li></ol><div class="card">' +
      '<label class="f">الأسئلة<select id="src"><option value="">من بنك زاد</option><option value="own">من أسئلتي</option></select></label>' +
      '<label class="f">المستوى<select id="lv">' + Object.keys(LV).filter(function (l) { return by[l]; }).map(function (l) { return '<option value="' + l + '"' + (l === "g1" ? " selected" : "") + ">" + LV[l] + "</option>"; }).join("") + "</select></label>" +
      '<label class="f">الصعوبة<select id="df"><option value="">كل المستويات</option>' + Object.keys(DF).map(function (k) { return '<option value="' + k + '">' + DF[k] + "</option>"; }).join("") + "</select></label>" +
      '<label class="f">طريقة اللعب<select id="tm2"><option value="0">فردي</option><option value="2">فريقان</option><option value="3">٣ فرق</option><option value="4">٤ فرق</option></select></label>' +
      '<label class="f">عدد الأسئلة<select id="n"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label>' +
      '<label class="f">وقت السؤال<select id="s"><option value="0">بلا مؤقت</option><option value="10">10 ثوانٍ</option><option value="20" selected>20 ثانية</option><option value="30">30 ثانية</option><option value="60">60 ثانية</option></select></label>' +
      '<label class="f">أسئلة الصوت<select id="au"><option value="">بدون</option><option value="mix">ثلث الأسئلة</option><option value="only">كل الأسئلة</option></select></label>' +
      '<label class="f"><input type="checkbox" id="sp" checked> نقاط إضافية للسرعة</label></div><p class="err" id="e" role="alert"></p><button class="btn gold" id="go">أنشئ الغرفة</button> <button class="btn light" id="his">سجل النتائج</button> <button class="btn light" id="myq">أسئلتي</button> ' + (admin ? '<button class="btn light" id="cds">أكواد المقدّمين</button>' : '<button class="btn light" id="bye">خروج</button>');
    if ($("#cds")) $("#cds").onclick = function () { codes(); };
    if ($("#bye")) $("#bye").onclick = function () { saveKey(""); room = null; store(null); gate(); };
    $("#his").onclick = history;
    $("#myq").onclick = function () { window.ZCQ({ app: app, rpc: rpc, sb: sb, admin: admin && !key, levels: LV, back: setup }); };
    var bank = $("#lv").innerHTML;
    $("#src").onchange = function () {
      var own = this.value === "own";
      /* أسئلتي: كل المستويات متاحة، ولا صعوبة ولا أسئلة صوت */
      $("#lv").innerHTML = own ? Object.keys(LV).map(function (l) { return '<option value="' + l + '"' + (l === "g1" ? " selected" : "") + ">" + LV[l] + "</option>"; }).join("") : bank;
      $("#df").parentNode.hidden = own; $("#au").parentNode.hidden = own; msg("");
    };
    $("#go").onclick = async function () {
      this.disabled = true;
      unlock(); var own = $("#src").value === "own", au = own ? "" : $("#au").value, lv = $("#lv").value, df = own ? "" : $("#df").value, teams = +$("#tm2").value, slugs = own ? [] : df ? by[lv].diff[df] : by[lv].slugs;
      if (!slugs) { this.disabled = false; return msg("لا توجد أسئلة بهذه الصعوبة لهذا المستوى"); }
      var x = own ? await rpc("zc_create_own", { p_level: lv, p_count: +$("#n").value, p_seconds: +$("#s").value, p_speed: $("#sp").checked }) : await rpc("zc_create_room", { p_quizzes: slugs, p_count: +$("#n").value, p_seconds: +$("#s").value, p_speed: $("#sp").checked });
      if (x.error) { this.disabled = false; return msg(why(x.error)); }
      var y = await rpc("zc_setup", { p_room: x.data.room, p_teams: teams, p_label: LV[lv] + (own ? " · أسئلتي" : df ? " · " + DF[df] : "") });
      var z = null;
      if (au) {
        var small = lv === "a2" || lv === "a3", kinds = small ? ["sound", "color"] : lv.charAt(0) === "a" ? ["sound", "color", "letter"] : ["sound", "letter"];
        z = await rpc("zc_audio_setup", { p_room: x.data.room, p_mode: au, p_kinds: kinds, p_opts: small ? 3 : 4 });
      }
      await rpc("zc_countdown", { p_room: x.data.room });
      room = x.data.room; store(room); sig = ""; await refresh(); if (z && z.error) return msg("أُنشئت الغرفة دون أسئلة صوت، أنشئ غرفة جديدة إن أردتها"); if (y.error) msg("أُنشئت الغرفة دون فرق، أنشئ غرفة جديدة إن أردتها");
    };
  }
  async function history() {
    var r = await rpc("zc_history");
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
      var r = await rpc("zc_host_state", { p_room: room });
      if (r.error) { if (r.error.code === "42501") { room = null; store(null); setup(); } return; }
      show(r.data);
    } finally { busy = false; }
  }
  async function act(a, player) {
    if (a === "swap") {
      var w = await rpc("zc_swap", { p_room: room, p_player: player });
      if (w.error) { msg(why(w.error)); return false; }
      await refresh(); return true;
    }
    var r = await rpc("zc_host", { p_room: room, p_action: a, p_player: player || null });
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
      h += "<p>رمز الدخول</p><div class='bigcode'>" + C.esc(s.code) + "</div><p dir='ltr' class='url'>" + C.esc(url) + "</p><p><button type='button' class='btn gold' id='share'>📤 شارك الرمز</button></p><p>" + ok.length + " مقبول · " + wait + " ينتظر</p>" +
        (wait ? btn("approve_all", "قبول الكل") : "") + btn(s.locked ? "unlock" : "lock", s.locked ? "🔒 فتح الغرفة" : "قفل الغرفة") + btn("start", "▶ ابدأ", "gold") + people() + btn("end", "إلغاء الغرفة");
    } else if (s.status === "ended") {
      h += '<img class="owl" src="../images/owl/owl-success.webp" alt="بومة زاد"><h1>الأبطال 🎉</h1>' + (s.team_scores ? C.teamBoard(s.team_scores) : "") + C.podium(ok) + '<div class="card">' + C.board(ok, 40) + "</div>" + btn("restart", "↻ إعادة بنفس الأسئلة", "gold") + btn("new", "غرفة جديدة");
    } else {
      h += '<div class="top"><span class="chip">سؤال ' + (s.cur + 1) + " / " + s.total + '</span><span class="chip big" id="tm"></span><span class="chip">أجاب ' + s.answered + " من " + ok.length + '</span><span class="chip" dir="ltr">' + C.esc(s.code) + "</span></div>" + C.dots(s.cur, s.total) +
        '<div class="bar"><i style="width:' + (ok.length ? Math.min(100, s.answered / ok.length * 100) : 0) + '%"></i></div>' +
        (s.status === "paused" ? '<img class="owl" src="../images/owl/owl-waiting.webp" alt="بومة زاد"><h2>توقّف مؤقت ⏸</h2>' : '<div class="card qcard' + (fresh ? " enter" : "") + '">' + C.question(s.question) + (s.question.t === "au" ? '<button type="button" class="btn gold" id="play">🔊 استمع</button>' : "") + "</div>" + C.options(s.question, { off: true, answer: s.status === "reveal" ? s.answer : null }));
      if (s.status === "reveal") h += (s.why ? '<p class="card why">' + C.esc(s.why) + "</p>" : "") + (s.team_scores ? C.teamBoard(s.team_scores) : "") + '<div class="card">' + C.board(ok, 5) + "</div>" + btn("next", s.cur + 1 >= s.total ? "🏆 النتائج" : "السؤال التالي", "gold");
      else h += "<p>" + (s.status === "paused" ? btn("resume", "▶ استئناف", "gold") : btn("pause", "⏸ إيقاف مؤقت") + btn("reveal", "اكشف الإجابة", "gold")) + "</p>";
      h += btn("end", "إنهاء المسابقة") + (wait || s.status === "reveal" ? "<details><summary>اللاعبون" + (wait ? " (" + wait + " ينتظر)" : "") + "</summary>" + (wait ? btn("approve_all", "قبول الكل") : "") + people() + "</details>" : "");
    }
    if (fresh && s.status === "ended" && ok.length) C.confetti();
    var was = !!app.querySelector("details[open]");
    app.innerHTML = h + '<p class="err" id="e" role="alert"></p>';
    if ($("#share")) $("#share").onclick = async function () {
      var link = location.href.replace(/host\.html.*$/, "") + "?code=" + s.code, text = "ادخل «تحدي زاد المباشر» برمز الغرفة " + s.code;
      try { if (navigator.share) await navigator.share({ text: text, url: link }); else { await navigator.clipboard.writeText(text + "\n" + link); msg("نُسخ الرابط والرمز"); } }
      catch (e) { if (e.name !== "AbortError") msg("تعذّرت المشاركة، اكتب الرمز للطلاب"); }
    };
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
  setInterval(function () {
    var t = document.getElementById("tm");
    var rem = deadline ? deadline - Date.now() : 0, full = deadline && st ? st.seconds * 1000 : 0;
    C.countdown(deadline && st.status === "question" ? rem - full : 0);
    if (t) t.textContent = deadline ? "⏱ " + Math.max(0, Math.ceil(Math.min(rem, full) / 1000)) : "⏱ —";
    if (deadline && st && st.status === "question" && Date.now() > deadline + 1600) reveal();
    if (room && Date.now() - last > 1500) refresh();
  }, 250);
  (async function () {
    try {
      sb = await window.athrLoadSupabase();
      var u = await sb.auth.getUser(), ad = u.data && u.data.user ? await sb.rpc("is_admin") : null;
      admin = !!ad && ad.data === true;
      if (!admin) {
        try { key = sessionStorage.getItem(SK) || ""; } catch (e) { key = ""; }
        if (!key) return gate();
      }
      try { room = sessionStorage.getItem(KEY); } catch (e) { room = null; }
      if (room) refresh(); else setup();
    } catch (e) { app.innerHTML = "<p>تعذّر الاتصال</p>"; }
  })();
})();
