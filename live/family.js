/* وضع العائلة (سنة إلى ٣): جهاز واحد مع الأهل، بلا غرفة ولا مؤقت ولا ترتيب ولا حفظ */
(function () {
  "use strict";
  var app = document.getElementById("app"), C = window.ZC, list = [], i = 0, by = {};
  /* ?g=اسم لعبة من المكتبة: تُلعب أسئلتها هنا بدل أسئلة البنك العام */
  var GAME = (/[?&]g=([a-z0-9_]{1,40})(?:&|$)/.exec(location.search) || [])[1];
  function $(s) { return app.querySelector(s); }
  if (document.documentElement.hasAttribute("data-zds3")) app.className = "zds zds-play zfam";
  function owl(n) { return '<img class="owl" src="../images/owl/owl-' + n + '.webp" alt="بومة زاد">'; }
  function shuf(a) { for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
  /* الخيار الأول في المصدر هو الصحيح */
  function prep(q) {
    var ch = q.t === "tf" ? [{ t: "صح", ok: q.a === true }, { t: "خطأ", ok: q.a === false }]
      : shuf(q.o.map(function (x, k) { return q.t === "pic" ? { i: x, nm: (q.nm || [])[k], ok: k === 0 } : { t: x, i: (q.oi || [])[k], ok: k === 0 }; }));
    var o = {}; for (var p in q) o[p] = q[p];
    o.choices = ch; return o;
  }
  function home() {
    app.innerHTML = C.brand + owl("welcome") + "<h1>العبوا معًا</h1><p>اقرأ السؤال لطفلك، ودعه يلمس الإجابة</p>" +
      [["a2", "سنة إلى سنتين"], ["a3", "٣ سنوات"]].filter(function (l) { return by[l[0]]; }).map(function (l) { return '<button class="btn gold" data-l="' + l[0] + '">' + l[1] + "</button>"; }).join("");
    app.querySelectorAll("[data-l]").forEach(function (b) { b.onclick = function () { list = shuf(by[b.dataset.l].slice()).slice(0, 8).map(prep); i = 0; show(); }; });
  }
  function prepLib(q) {
    var o = {}; for (var p in q) o[p] = q[p];
    o.choices = shuf(q.choices.map(function (c, k) { return { t: c.t, i: c.i, nm: c.nm, ok: k === q.answer }; })); return o;
  }
  function gameHome(z) {
    app.innerHTML = C.brand + owl("welcome") + "<h1>" + C.esc(z.title) + "</h1><p>اقرأ السؤال لطفلك، ودعه يلمس الإجابة</p><button class='btn gold' id='go'>ابدأ</button><p><a class='btn light mini' href='./'>رجوع للمكتبة</a></p>";
    $("#go").onclick = function () { list = shuf(z.questions.slice()).slice(0, 8).map(prepLib); i = 0; show(); };
  }
  function show() {
    var q = list[i], done = false;
    app.innerHTML = C.brand + C.dots(i, list.length) + '<div class="card qcard enter">' + C.question(q) + "</div>" + C.options(q) + '<p class="rank" id="fb" aria-live="polite"></p><button class="btn light mini" id="out">إنهاء</button>';
    $("#out").onclick = back;
    app.querySelectorAll(".opt").forEach(function (b) {
      b.onclick = function () {
        if (done) return;
        if (!q.choices[+b.dataset.k].ok) { b.classList.add("dim"); b.disabled = true; $("#fb").textContent = "حاول مرة أخرى 💜"; return; }
        done = true; b.classList.add("right");
        app.querySelectorAll(".opt").forEach(function (x) { if (x !== b) x.classList.add("dim"); x.disabled = true; });
        $("#fb").textContent = "أحسنت! 🎉"; C.confetti();
        var n = document.createElement("button"); n.className = "btn gold"; n.textContent = "التالي";
        n.onclick = function () { i++; if (i < list.length) show(); else end(); };
        $("#fb").after(n); n.scrollIntoView({ block: "nearest" });
      };
    });
  }
  function end() {
    app.innerHTML = C.brand + owl("success") + "<h1>أحسنتم جميعًا! 🎉</h1><button class=\'btn gold\' id=\'again\'>نلعب مرة أخرى</button>";
    $("#again").onclick = back; C.confetti();
  }
  var back = home;
  (async function () {
    try {
      if (GAME) {
        var g = await fetch(window.ATHR_SUPABASE_URL + "/rest/v1/rpc/zc_family_game", { method: "POST", headers: { apikey: window.ATHR_SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_game: GAME }) });
        if (!g.ok) throw new Error(g.status);
        var z = await g.json();
        if (z && z.questions.length) { back = function () { gameHome(z); }; back(); return; }
      }
      var r = await fetch(window.ATHR_SUPABASE_URL + "/rest/v1/qz_quizzes?select=levels,questions&status=eq.published&levels=ov.%7Ba2,a3%7D", { headers: { apikey: window.ATHR_SUPABASE_PUBLISHABLE_KEY } });
      if (!r.ok) throw new Error(r.status);
      (await r.json()).forEach(function (z) {
        var qs = (z.questions || []).filter(function (q) { return /^(mc|pic|tf)$/.test(q.t); });
        (z.levels || []).forEach(function (l) { if ((l === "a2" || l === "a3") && qs.length) by[l] = (by[l] || []).concat(qs); });
      });
      home();
    } catch (e) {
      app.innerHTML = C.brand + owl("welcome") + "<h1>وضع العائلة</h1><p>تعذّر تحميل الأسئلة، تأكد من الاتصال</p><button class='btn gold' id='retry'>أعد المحاولة</button>";
      $("#retry").onclick = function () { location.reload(); };
    }
  })();
})();
