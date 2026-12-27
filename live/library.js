/* مكتبة المسابقات الجاهزة (معاينة ?lib=1): البطاقة تنشئ غرفة وتسلّم المضيف إلى host.html */
(function () {
  "use strict";
  var C = window.ZC, LV = { a1: "عمر سنة", a2: "عمر سنتين", a3: "عمر ٣", a4: "عمر ٤", a5: "عمر ٥", a6: "عمر ٦", g1: "الصف الأول", g2: "الصف الثاني", g3: "الصف الثالث", g4: "الصف الرابع" };
  var ERR = { slow_down: "أُنشئت مسابقات كثيرة، انتظر قليلاً ثم حاول", closed: "إنشاء المسابقات متوقف حالياً", no_questions: "هذه اللعبة غير متاحة الآن" };
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };
  function cover(g) {
    var c = String(g.cover).replace(/[^A-Za-z0-9_-]/g, "");
    return '<span class="cover" aria-hidden="true"><img src="../images/owl/owl-face.webp" alt="">' + (c ? '<img src="../images/zad/' + c + '.webp" alt="">' : "") + "</span>";
  }
  window.ZCLIB = async function (box, sb, app) {
    var r = await sb.rpc("zc_games_list", { p_preview: true });
    if (!box.isConnected || r.error || !r.data || !r.data.length) return;
    box.innerHTML = "<h2>مكتبة المسابقات الجاهزة</h2><div class='games'>" + r.data.map(function (g, k) {
      return '<article class="game">' + cover(g) + "<h3>" + C.esc(g.title) + "</h3><p>" + C.esc(g.descr) + "</p><small>" + C.esc(LV[g.level] || "") + " ، " + AR(g.n) + " سؤالاً</small>" +
        '<button type="button" class="btn gold" data-g="' + k + '">العب الآن</button></article>';
    }).join("") + "</div>";
    box.querySelectorAll("[data-g]").forEach(function (b) { b.onclick = function () { detail(r.data[+b.dataset.g], sb, app); }; });
  };
  function detail(g, sb, app) {
    var counts = [10, 20].filter(function (n) { return n < g.n; });
    app.innerHTML = C.brand + '<div class="card panel">' + cover(g) + "<h1>" + C.esc(g.title) + "</h1><p>" + C.esc(g.descr) + "</p><p><b>" + C.esc(LV[g.level] || "") + " ، " + C.esc(g.subject) + " ، " + AR(g.n) + " سؤالاً</b></p>" +
      '<label class="f">عدد الأسئلة<select id="gn">' + counts.map(function (n) { return '<option value="' + n + '">' + AR(n) + "</option>"; }).join("") + '<option value="">كل الأسئلة (' + AR(g.n) + ")</option></select></label>" +
      '<label class="f">وقت الإجابة<select id="gs"><option value="20">٢٠ ثانية</option><option value="30">٣٠ ثانية</option><option value="60">٦٠ ثانية</option><option value="0">بلا مؤقت</option></select></label>' +
      '<p class="err" id="ge" role="alert"></p><button type="button" class="btn gold big" id="gstart">ابدأ المسابقة</button></div><p><a class="btn light mini" href="./?lib=1">رجوع</a></p>';
    window.scrollTo(0, 0);
    var go = app.querySelector("#gstart");
    go.onclick = async function () {
      go.disabled = true;
      var n = app.querySelector("#gn").value;
      var r = await sb.rpc("zc_open_game", { p_game: g.slug, p_count: n ? +n : null, p_seconds: +app.querySelector("#gs").value });
      if (r.error || r.data.error) { go.disabled = false; app.querySelector("#ge").textContent = (r.data && ERR[r.data.error]) || "تعذّر التنفيذ، حاول مرة أخرى"; return; }
      /* نفس تذكرة المضيف التي تقرأها host.js */
      try { localStorage.setItem("zc-own", JSON.stringify({ token: r.data.token, at: Date.now() })); sessionStorage.setItem("zc-own-tab", "1"); }
      catch (e) { go.disabled = false; app.querySelector("#ge").textContent = "المتصفح يمنع الحفظ، أغلق التصفح الخاص ثم حاول"; return; }
      location.href = "host.html";
    };
  }
})();
