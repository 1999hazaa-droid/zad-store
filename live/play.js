/* شاشة الطفل: لا حساب ولا اسم حقيقي؛ تذكرة مؤقتة في هذا اللسان فقط */
(function () {
  "use strict";
  var app = document.getElementById("app"), C = window.ZC, KEY = "zc-play";
  var sb = window.supabase.createClient(window.ATHR_SUPABASE_URL, window.ATHR_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, storageKey: "zc-kid" } });
  var me = null, ch = null, live = false, sig = "", deadline = 0, total = 0, busy = false, code = "", pick = { avatar: 0, w1: rnd(), w2: rnd() }, last = 0;
  function rnd() { return Math.floor(Math.random() * 10); }
  function store(v) { try { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else sessionStorage.removeItem(KEY); } catch (e) { /* */ } }
  function $(s) { return app.querySelector(s); }
  function owl(n) { return '<img class="owl" src="../images/owl/owl-' + n + '.webp" alt="بومة زاد">'; }
  var ERR = { not_found: "الرمز غير صحيح أو انتهت الغرفة", locked: "الغرفة مغلقة الآن", full: "الغرفة ممتلئة", slow_down: "محاولات كثيرة، انتظر دقيقة", removed: "أخرجك المقدّم من الغرفة", unknown: "انتهت الجلسة" };

  function joinView(err) {
    app.innerHTML = owl("welcome") + "<h1>تحدي زاد المباشر</h1><p>اكتب رمز الغرفة</p>" +
      '<input class="code" id="code" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="رمز الغرفة">' +
      '<p class="err" role="alert">' + C.esc(err || "") + '</p><button class="btn" id="go">دخول</button>';
    var i = $("#code"); i.value = code;
    var go = function () {
      code = i.value.replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/\D/g, "");
      if (code.length !== 6) return joinView("الرمز ستة أرقام");
      pickView();
    };
    $("#go").onclick = go; i.onkeydown = function (e) { if (e.key === "Enter") go(); };
  }
  function pickView(err) {
    app.innerHTML = "<h2>اختر شخصيتك</h2><div class='avs'>" + C.AV.map(function (a, k) {
      return '<button type="button" class="av" data-a="' + k + '" aria-pressed="' + (k === pick.avatar) + '" aria-label="شخصية ' + (k + 1) + '"><img src="' + C.avatar(k) + '" alt=""></button>';
    }).join("") + "</div><p>اسمك في المسابقة</p><div class='name'>" + C.W1[pick.w1] + " " + C.W2[pick.w2] + "</div>" +
      '<button class="btn light" id="re">اسم آخر</button><p class="err" role="alert">' + C.esc(err || "") + '</p><button class="btn" id="go">جاهز</button>';
    app.querySelectorAll(".av").forEach(function (b) { b.onclick = function () { pick.avatar = +b.dataset.a; pickView(); }; });
    $("#re").onclick = function () { pick.w1 = rnd(); pick.w2 = rnd(); pickView(); };
    $("#go").onclick = async function () {
      this.disabled = true;
      var r = await sb.rpc("zc_join", { p_code: code, p_w1: pick.w1, p_w2: pick.w2, p_avatar: pick.avatar });
      if (r.error) return pickView("تعذّر الاتصال، حاول مرة أخرى");
      if (r.data.error) return r.data.error === "not_found" ? joinView(ERR.not_found) : pickView(ERR[r.data.error] || "تعذّر الدخول");
      me = { token: r.data.token, topic: r.data.topic }; store(me); start();
    };
  }
  function start() {
    sig = "";
    app.innerHTML = owl("waiting") + "<p>لحظة…</p>";
    ch = sb.channel("zc:" + me.topic).on("broadcast", { event: "ping" }, function () { refresh(); })
      .subscribe(function (s) { live = s === "SUBSCRIBED"; });
    refresh();
  }
  function leave(msg) { store(null); me = null; if (ch) sb.removeChannel(ch); ch = null; code = ""; joinView(msg); }
  async function refresh() {
    if (!me || busy) return;
    busy = true; last = Date.now();
    try {
      var r = await sb.rpc("zc_state", { p_token: me.token });
      if (!me) return;
      if (r.error) return;
      var s = r.data;
      if (s.error) return leave(ERR[s.error]);
      if (s.status === "question" && s.left_ms != null) { deadline = performance.now() + s.left_ms; total = s.seconds * 1000; } else deadline = 0;
      var k = [s.status, s.approved, s.cur, s.my_choice, s.answer, s.me.score, JSON.stringify(s.top)].join("|");
      if (k !== sig) { sig = k; render(s); }
    } finally { busy = false; }
  }
  function head(s) { return '<div class="top"><span class="chip">' + C.esc(C.name(s.me)) + '</span><span class="chip">' + (s.cur >= 0 ? "سؤال " + (s.cur + 1) + " / " + s.total + " · " : "") + s.me.score + " نقطة</span></div>"; }
  function render(s) {
    var h = head(s);
    if (s.status === "ended") {
      h += owl("success") + "<h2>انتهت المسابقة، أحسنتم!</h2>" + (s.rank ? "<p>مركزك " + s.rank + "</p>" : "") + (s.top ? '<div class="card">' + C.board(s.top) + "</div>" : "") + '<button class="btn" id="out">خروج</button>';
    } else if (!s.approved) h += owl("waiting") + "<h2>انتظر موافقة المقدّم</h2>";
    else if (s.status === "lobby") h += owl("welcome") + "<h2>أنت في الغرفة</h2><p>تبدأ المسابقة بعد قليل</p>";
    else if (s.status === "paused") h += owl("waiting") + "<h2>توقّف مؤقت</h2>";
    else if (s.status === "question") {
      var done = s.my_choice != null;
      h += (s.seconds ? '<div class="bar"><i id="t"></i></div>' : "") + C.question(s.question) + C.options(s.question, { mine: done ? s.my_choice : -1, off: done }) + (done ? "<p><b>وصلت إجابتك، انتظر النتيجة</b></p>" : "<p class='err' id='e' role='alert'></p>");
    } else {
      var ok = s.my_choice === s.answer;
      h += owl(ok ? "success" : "encouraging") + "<h2>" + (ok ? "أحسنت!" : s.my_choice == null ? "انتهى الوقت" : "حاول في السؤال القادم") + "</h2>" +
        (ok ? '<div class="pts">+' + s.points + "</div>" : "") + C.options(s.question, { answer: s.answer, mine: s.my_choice == null ? -1 : s.my_choice, off: true }) +
        (s.why ? "<p>" + C.esc(s.why) + "</p>" : "") + "<p>مركزك الآن " + s.rank + "</p>";
    }
    app.innerHTML = h;
    var out = $("#out"); if (out) out.onclick = function () { leave(); };
    if (s.status === "question" && s.my_choice == null) app.querySelectorAll(".opt").forEach(function (b) {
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
  setInterval(function () {
    var t = document.getElementById("t");
    if (t && deadline) t.style.width = Math.max(0, Math.min(100, (deadline - performance.now()) / total * 100)) + "%";
    if (me && Date.now() - last > (live ? 4000 : 2000)) refresh();
  }, 250);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });
  try { me = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { me = null; }
  if (me && me.token) start(); else joinView();
})();
