/* مكتبة المسابقات الجاهزة (منشورة: تعرض الألعاب التي حالتها published فقط): البطاقة تنشئ غرفة وتسلّم المضيف إلى host.html */
(function () {
  "use strict";
  var C = window.ZC, LV = { a1: "عمر سنة", a2: "عمر سنتين", a3: "عمر ٣", a4: "عمر ٤", a5: "عمر ٥", a6: "عمر ٦", g1: "الصف الأول", g2: "الصف الثاني", g3: "الصف الثالث", g4: "الصف الرابع" };
  var ERR = { slow_down: "أُنشئت مسابقات كثيرة، انتظر قليلاً ثم حاول", closed: "إنشاء المسابقات متوقف حالياً", no_questions: "هذه اللعبة غير متاحة الآن" };
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };
  /* الغلاف: بومة زاد المعتمدة بوضعية المادة، مع رسم اللعبة، ولون المادة */
  var LOOK = { "العلوم": ["explaining", "c1"], "الرياضيات": ["thinking", "c2"], "اللغة العربية": ["learning", "c3"], "القيم والمهارات الحياتية": ["encouraging", "c4"] };
  function cover(g) {
    var c = String(g.cover).replace(/[^A-Za-z0-9_-]/g, ""), k = LOOK[g.subject] || ["welcome", "c0"];
    return '<span class="cover ' + k[1] + '" aria-hidden="true"><img class="o" src="../images/owl/owl-' + k[0] + '.webp" alt="">' + (c ? '<img class="p" src="../images/zad/' + c + '.webp" alt="">' : "") + "</span>";
  }
  /* بحث متسامح مع الهمزات والتاء المربوطة والتشكيل */
  function plain(t) { return String(t || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim().toLowerCase(); }
  var KEEP = "zc-lib";
  window.ZCLIB = async function (box, sb, app, back) {
    var r = await sb.rpc("zc_games_list", { p_preview: false });
    if (!box.isConnected || r.error || !r.data || !r.data.length) return;
    var games = r.data, f = { by: games.some(function (g) { return g.level[0] === "a"; }) ? "a" : "g", lv: "", sub: "", q: "" };
    try { var v = JSON.parse(sessionStorage.getItem(KEEP)); if (v && (v.by === "a" || v.by === "g")) f = { by: v.by, lv: String(v.lv || ""), sub: String(v.sub || ""), q: String(v.q || "") }; } catch (e) { /* */ }
    var subs = games.map(function (g) { return g.subject; }).filter(function (x, k, a) { return a.indexOf(x) === k; });
    if (f.sub && subs.indexOf(f.sub) < 0) f.sub = "";
    var zds = document.documentElement.hasAttribute("data-zds"), AGES = ["a1", "a2", "a3", "a4", "a5", "a6"], GRADES = ["g1", "g2", "g3", "g4"];
    /* معيار زاد: البحث وقائمتان منسدلتان بدل صفوف الأزرار، بنفس التصفية */
    function opts(list, cur) { return list.map(function (x) { return '<option value="' + C.esc(x[0]) + '"' + (x[0] === cur ? " selected" : "") + ">" + C.esc(x[1]) + "</option>"; }).join(""); }
    box.innerHTML = zds ? '<h2 class="zds-h2">مكتبة المسابقات</h2><div class="zds-filters">' +
      '<input type="search" class="zds-field" id="lq" placeholder="ابحث عن لعبة…" aria-label="ابحث عن لعبة" maxlength="40">' +
      '<select class="zds-field" id="llv" aria-label="العمر أو الصف"></select><select class="zds-field" id="lsub" aria-label="المادة"></select></div>' +
      '<p class="lcount" id="lc" aria-live="polite"></p><div class="games" id="lg"></div>' : "<h2>مكتبة المسابقات الجاهزة</h2>" +
      '<input type="search" class="lsearch" id="lq" placeholder="ابحث عن لعبة…" aria-label="ابحث عن لعبة" maxlength="40">' +
      '<div class="ltabs" role="group" aria-label="طريقة التصفح"><button type="button" data-by="a">حسب العمر</button><button type="button" data-by="g">حسب الصف</button></div>' +
      '<div class="lchips" id="llv" role="group" aria-label="العمر أو الصف"></div><div class="lchips sub" id="lsub" role="group" aria-label="المادة"></div>' +
      '<p class="lcount" id="lc" aria-live="polite"></p><div class="games" id="lg"></div>';
    var $ = function (x) { return box.querySelector(x); };
    function chip(k, v, label) { return '<button type="button" data-' + k + '="' + C.esc(v) + '" aria-pressed="' + (f[k] === v) + '">' + C.esc(label) + "</button>"; }
    function draw() {
      try { sessionStorage.setItem(KEEP, JSON.stringify(f)); } catch (e) { /* */ }
      box.querySelectorAll("[data-by]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.by === f.by); });
      var ids = f.by === "a" ? AGES : GRADES;
      if (zds) {
        var cur = f.by + ":" + f.lv, group = function (by, all, list) { return '<optgroup label="' + (by === "a" ? "حسب العمر" : "حسب الصف") + '">' + opts([[by + ":", all]].concat(list.map(function (l) { return [by + ":" + l, LV[l]]; })), cur) + "</optgroup>"; };
        $("#llv").innerHTML = group("a", "كل الأعمار", AGES) + group("g", "كل الصفوف", GRADES);
        $("#lsub").innerHTML = opts([["", "كل المواد"]].concat(subs.map(function (x) { return [x, x]; })), f.sub);
      } else {
        $("#llv").innerHTML = chip("lv", "", "الكل") + ids.map(function (l) { return chip("lv", l, LV[l]); }).join("");
        $("#lsub").innerHTML = subs.length > 1 ? chip("sub", "", "كل المواد") + subs.map(function (x) { return chip("sub", x, x); }).join("") : "";
      }
      var q = plain(f.q), list = games.filter(function (g) {
        /* البحث يشمل كل الأعمار والصفوف، وبقية الأزرار تصفّي ما ظهر */
        if (q) return plain([g.title, g.descr, g.subject, g.topic, LV[g.level]].join(" ")).indexOf(q) >= 0 && (!f.sub || g.subject === f.sub);
        return g.level[0] === f.by && (!f.lv || g.level === f.lv) && (!f.sub || g.subject === f.sub);
      });
      $("#lc").textContent = q ? "نتائج البحث: " + AR(list.length) : "";
      $("#lg").innerHTML = list.length ? list.map(function (g) {
        return '<article class="game">' + cover(g) + "<h3>" + C.esc(g.title) + "</h3><p>" + C.esc(g.descr) + "</p><small>" + C.esc(LV[g.level] || "") + (zds ? " · " + AR(g.n) + " سؤالاً" : " ، " + AR(g.n) + " سؤالاً") + "</small>" +
          '<button type="button" class="btn gold" data-g="' + games.indexOf(g) + '">العب الآن</button></article>';
      }).join("") : '<div class="lempty"><img src="../images/owl/owl-waiting.webp" alt=""><p>' + (q ? "ما لقينا لعبة بهذا الاسم" : "ألعاب هذه الفئة قريباً") + "</p>" +
        (!q && /^a[123]$/.test(f.lv) ? '<a class="btn light mini" href="family.html">العبوا الآن في وضع العائلة</a>' : "") + "</div>";
      box.querySelectorAll("#llv button").forEach(function (b) { b.onclick = function () { f.lv = b.dataset.lv; draw(); }; });
      box.querySelectorAll("#lsub button").forEach(function (b) { b.onclick = function () { f.sub = b.dataset.sub; draw(); }; });
      box.querySelectorAll("[data-g]").forEach(function (b) { b.onclick = function () { detail(games[+b.dataset.g], sb, app, back); }; });
    }
    if (zds) {
      $("#llv").onchange = function () { var v = this.value.split(":"); f.by = v[0]; f.lv = v[1]; f.q = ""; $("#lq").value = ""; draw(); };
      $("#lsub").onchange = function () { f.sub = this.value; draw(); };
    }
    $("#lq").value = f.q;
    $("#lq").oninput = function () { f.q = this.value; draw(); };
    box.querySelectorAll("[data-by]").forEach(function (b) { b.onclick = function () { f.by = b.dataset.by; f.lv = ""; f.q = ""; $("#lq").value = ""; draw(); }; });
    draw();
  };
  function detail(g, sb, app, back) {
    var backRow = '<p><a class="btn light mini" data-back href="./">رجوع</a></p>';
    function wire() { var a = app.querySelector("[data-back]"); if (back) a.onclick = function (e) { e.preventDefault(); back(); }; }
    var zds = document.documentElement.hasAttribute("data-zds");
    app.className = zds ? "zds zds-detail" : "";
    var small = /^a[123]$/.test(g.level), family = "family.html?g=" + encodeURIComponent(g.slug);
    /* عند إيقاف C.NEW تعود الأعمار ١–٣ إلى جهاز واحد مع الأهل */
    if (small && !C.NEW) {
      app.innerHTML = C.brand + '<div class="card panel">' + cover(g) + "<h1>" + C.esc(g.title) + "</h1><p>" + C.esc(g.descr) + "</p><p><b>" + C.esc(LV[g.level]) + " ، " + AR(g.n) + " سؤالاً</b></p>" +
        "<p>جهاز واحد: اقرأ السؤال لطفلك، ودعه يلمس الإجابة</p>" +
        '<a class="btn gold big" href="' + family + '">العبوا معًا</a></div>' + backRow;
      wire(); window.scrollTo(0, 0);
      return;
    }
    /* الصغار: جولة قصيرة وبلا مؤقت افتراضاً */
    var counts = (small ? [5, 10] : [10, 20]).filter(function (n) { return n < g.n; });
    var times = [["20", "٢٠ ثانية"], ["30", "٣٠ ثانية"], ["60", "٦٠ ثانية"], ["0", "بلا مؤقت"]];
    if (small) times.unshift(times.pop());
    else if (C.P2 && /^(a[456]|g[12])$/.test(g.level)) times.unshift(times.splice(1, 1)[0]);
    app.innerHTML = C.brand + '<div class="card panel">' + cover(g) + "<h1>" + C.esc(g.title) + "</h1><p>" + C.esc(g.descr) + "</p><p><b>" + C.esc(LV[g.level] || "") + " ، " + C.esc(g.subject) + " ، " + AR(g.n) + " سؤالاً</b></p>" +
      (zds ? '<div class="zds-opts">' : "") + '<label class="f">عدد الأسئلة<select id="gn">' + counts.map(function (n) { return '<option value="' + n + '">' + AR(n) + "</option>"; }).join("") + '<option value="">كل الأسئلة (' + AR(g.n) + ")</option></select></label>" +
      '<label class="f">وقت الإجابة<select id="gs">' + times.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + "</option>"; }).join("") + '</select></label>' +
      (C.P2 ? '<label class="f">النقاط<select id="gp">' + (small ? '<option value="right">الصحة فقط</option><option value="speed">الصحة والسرعة</option>' : '<option value="speed">الصحة والسرعة</option><option value="right">الصحة فقط</option>') + "</select></label>" : "") + (zds ? "</div>" : "") +
      (C.P2 ? "<p><small>الصحيحة ٥٠٠ نقطة، والسرعة تزيد حتى ٥٠٠</small></p>" : "") +
      (small ? "<p>كل طفل بجهازه، ومعه أحد الكبار يقرأ له السؤال</p>" : "") +
      '<p class="err" id="ge" role="alert"></p><button type="button" class="btn gold big" id="gstart">ابدأ المسابقة</button></div>' + (small ? '<p><a class="btn light mini" href="' + family + '">أو العبوا على جهاز واحد</a></p>' : "") + backRow;
    wire(); window.scrollTo(0, 0);
    var go = app.querySelector("#gstart");
    go.onclick = async function () {
      go.disabled = true;
      var n = app.querySelector("#gn").value;
      var r = await sb.rpc("zc_open_game", { p_game: g.slug, p_count: n ? +n : null, p_seconds: +app.querySelector("#gs").value });
      if (r.error || r.data.error) { go.disabled = false; app.querySelector("#ge").textContent = (r.data && ERR[r.data.error]) || "تعذّر التنفيذ، حاول مرة أخرى"; return; }
      if (C.P2 && app.querySelector("#gp").value === "right") {
        var p = await sb.rpc("zc_h", { p_token: r.data.token, p_op: "speed", p_args: { on: false } });
        if (p.error || (p.data && p.data.error)) { go.disabled = false; app.querySelector("#ge").textContent = "تعذّر ضبط النقاط، حاول مرة أخرى"; return; }
      }
      /* نفس تذكرة المضيف التي تقرأها host.js */
      try { localStorage.setItem("zc-own", JSON.stringify({ token: r.data.token, at: Date.now() })); sessionStorage.setItem("zc-own-tab", "1"); }
      catch (e) { go.disabled = false; app.querySelector("#ge").textContent = "المتصفح يمنع الحفظ، أغلق التصفح الخاص ثم حاول"; return; }
      location.href = "host.html";
    };
  }
})();
