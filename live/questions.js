/* أسئلتي المحفوظة (للمدير): تُحفظ في الخادم ولا يقرأها الأطفال. رفع الصور للمدير فقط */
window.ZCPICS = "1f431 1f436 1f404 1f411 1f434 1f413 1f986 1f981 1f418 1f438 1f41d 1f435 1f42a 1f41f 1f426 1f98b 1f34e 1f34c 1f347 1f34a 1f349 1f353 1f955 1f697 1f68c 2708 1f6a2 1f3e0 1f333 1f338 2600 2b50 1f319 1f327 1f4d6 270f 26bd 1f388 1f95b 1f35e 1f455 1f9b7 1f590 1f441 rd_circle_red rd_circle_blue rd_circle_green rd_circle_yellow".split(" ");
window.ZCQ = function (o) {
  "use strict";
  var app = o.app, C = window.ZC, list = [], edit = null, draft = null;
  var PICS = window.ZCPICS;
  var BAD = { bad_question: "اكتب السؤال (حرفان على الأقل)", bad_choices: "اكتب اختيارين على الأقل", bad_answer: "حدّد الإجابة الصحيحة", bad_image: "هذه الصورة غير مقبولة", too_many_questions: "وصلت إلى ٢٠٠ سؤال، احذف بعضها" };
  function $(s) { return app.querySelector(s); }
  function msg(t) { var e = $("#e"); if (e) e.textContent = t; }
  function icon(c) { var d = document.createElement("div"); d.innerHTML = C.question({ q: "", img: c }); var i = d.querySelector("img"); return i ? i.getAttribute("src") : ""; }
  function blank(level) { return { level: level || "g1", q: "", img: "", c: [{ t: "" }, { t: "" }, { t: "" }, { t: "" }], answer: 0, why: "", sec: "" }; }
  async function load() {
    var r = await o.rpc("zc_q_list");
    if (r.error) { msg("تعذّر تحميل أسئلتك"); return false; }
    list = r.data || []; return true;
  }
  async function show() {
    if (!(await load())) return;
    draft = draft || blank(); render();
  }
  function picBtn(where, code, label) {
    return '<button type="button" class="pic" data-pic="' + where + '" aria-label="' + label + '">' + (code ? '<img src="' + C.esc(icon(code)) + '" alt="">' : "🖼") + "</button>";
  }
  function render() {
    var d = draft;
    app.innerHTML = C.brand + "<h1>أسئلتي</h1><div class='card panel qform'><h2>" + (edit ? "تعديل السؤال" : "سؤال جديد") + "</h2>" +
      '<label class="f">المستوى<select id="ql">' + Object.keys(o.levels).map(function (l) { return '<option value="' + l + '"' + (l === d.level ? " selected" : "") + ">" + o.levels[l] + "</option>"; }).join("") + "</select></label>" +
      '<label class="f">السؤال<textarea class="note" id="qq" maxlength="200" rows="2">' + C.esc(d.q) + "</textarea></label>" +
      '<div class="row"><span class="grow">صورة السؤال (اختيارية)</span>' + picBtn("q", d.img, "صورة السؤال") + "</div>" +
      "<p><small>حدّد الدائرة بجانب الإجابة الصحيحة</small></p>" +
      d.c.map(function (c, k) {
        return '<div class="row"><input type="radio" name="ok" value="' + k + '"' + (d.answer === k ? " checked" : "") + ' aria-label="الإجابة الصحيحة ' + (k + 1) + '"><input class="note grow" data-c="' + k + '" maxlength="60" placeholder="اختيار ' + (k + 1) + (k > 1 ? " (اختياري)" : "") + '" value="' + C.esc(c.t || "") + '">' + picBtn(k, c.i, "صورة الاختيار " + (k + 1)) + "</div>";
      }).join("") +
      '<label class="f">شرح يظهر بعد الإجابة (اختياري)<input class="note" id="qw" maxlength="200" value="' + C.esc(d.why) + '"></label>' +
      '<label class="f">وقت هذا السؤال<select id="qt">' + [["", "مثل وقت الغرفة"], ["0", "بلا مؤقت"], ["10", "10 ثوانٍ"], ["20", "20 ثانية"], ["30", "30 ثانية"], ["60", "60 ثانية"]].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === d.sec ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select></label>" +
      '<p class="err" id="e" role="alert"></p><button class="btn gold" id="qs">حفظ السؤال</button>' + (edit ? '<button class="btn light" id="qc">إلغاء التعديل</button>' : "") + "</div>" +
      (list.length ? '<div class="card"><p>أسئلتك: ' + list.length + '</p><ul class="list">' + list.map(function (q) {
        return '<li><span class="grow" dir="auto">' + C.esc(q.body.q) + "<br><small>" + (o.levels[q.level] || "") + '</small></span><button class="btn mini" data-ed="' + q.id + '">تعديل</button><button class="btn mini light" data-del="' + q.id + '">حذف</button></li>';
      }).join("") + "</ul></div>" : "<p>لم تكتب أسئلة بعد</p>") + '<button class="btn light" id="back">رجوع</button>';
    $("#back").onclick = function () { edit = null; draft = null; o.back(); };
    if ($("#qc")) $("#qc").onclick = function () { edit = null; draft = blank(draft.level); render(); };
    app.querySelectorAll("[data-pic]").forEach(function (b) { b.onclick = function () { read(); pick(b.dataset.pic); }; });
    app.querySelectorAll("[data-ed]").forEach(function (b) {
      b.onclick = function () {
        var q = list.filter(function (x) { return x.id === b.dataset.ed; })[0];
        edit = q.id; draft = blank(q.level); draft.q = q.body.q; draft.img = q.body.img || ""; draft.answer = q.answer; draft.why = q.why || ""; draft.sec = q.seconds == null ? "" : String(q.seconds);
        q.body.choices.forEach(function (c, k) { draft.c[k] = { t: c.t || "", i: c.i }; });
        render(); window.scrollTo(0, 0);
      };
    });
    app.querySelectorAll("[data-del]").forEach(function (b) {
      b.onclick = async function () {
        if (b.textContent !== "تأكيد الحذف") { b.textContent = "تأكيد الحذف"; return; }
        read(); b.disabled = true;
        var r = await o.rpc("zc_q_delete", { p_id: b.dataset.del });
        if (r.error) { b.disabled = false; return msg("تعذّر الحذف"); }
        if (edit === b.dataset.del) { edit = null; draft = blank(draft.level); }
        if (await load()) render();
      };
    });
    $("#qs").onclick = save;
  }
  function read() {
    draft.level = $("#ql").value; draft.q = $("#qq").value; draft.why = $("#qw").value; draft.sec = $("#qt").value;
    app.querySelectorAll("[data-c]").forEach(function (i) { draft.c[+i.dataset.c].t = i.value; });
    var r = app.querySelector("input[name=ok]:checked"); draft.answer = r ? +r.value : 0;
  }
  async function save() {
    read();
    var ch = [], ans = -1;
    draft.c.forEach(function (c, k) {
      var t = (c.t || "").trim();
      if (!t && !c.i) return;
      if (k === draft.answer) ans = ch.length;
      var x = {}; if (t) x.t = t; if (c.i) x.i = c.i; ch.push(x);
    });
    if (draft.q.trim().length < 2) return msg(BAD.bad_question);
    if (ch.length < 2) return msg(BAD.bad_choices);
    if (ans < 0) return msg(BAD.bad_answer);
    $("#qs").disabled = true;
    var r = await o.rpc("zc_q_save", { p_id: edit, p_level: draft.level, p_q: draft.q, p_img: draft.img, p_choices: ch, p_answer: ans, p_why: draft.why, p_seconds: draft.sec === "" ? null : +draft.sec });
    if (r.error) {
      $("#qs").disabled = false;
      for (var k in BAD) if (String(r.error.message).indexOf(k) >= 0) return msg(BAD[k]);
      return msg("تعذّر الحفظ، حاول مرة أخرى");
    }
    edit = null; draft = blank(draft.level);
    if (await load()) { render(); msg("حُفظ السؤال ✓"); }
  }
  function set(where, code) { if (where === "q") draft.img = code; else draft.c[+where].i = code || undefined; render(); }
  function pick(where) {
    app.innerHTML = C.brand + '<div class="card panel"><h2>اختر صورة</h2><div class="pics">' + PICS.map(function (p) {
      return '<button type="button" class="pic" data-code="' + p + '"><img src="' + C.esc(icon(p)) + '" alt=""></button>';
    }).join("") + "</div>" + (o.admin ? '<p><label class="btn gold">ارفع صورة من جهازك<input type="file" id="up" accept="image/*" hidden></label></p><p><small>لا ترفع صور أطفال أو أشخاص</small></p>' : "") +
      '<p class="err" id="e" role="alert"></p><button class="btn light" data-code="">بلا صورة</button><button class="btn light" id="back">رجوع</button></div>';
    $("#back").onclick = render;
    app.querySelectorAll("[data-code]").forEach(function (b) { b.onclick = function () { set(where, b.dataset.code); }; });
    if ($("#up")) $("#up").onchange = async function () {
      var f = this.files && this.files[0];
      if (!f) return;
      msg("جارٍ الرفع…");
      try { set(where, await upload(f)); } catch (e) { msg("تعذّر رفع الصورة"); }
    };
  }
  /* تصغير الصورة قبل رفعها، وإعادة رسمها تحذف بيانات الموقع المخفية فيها */
  async function upload(file) {
    var url = URL.createObjectURL(file), img = new Image();
    await new Promise(function (ok, no) { img.onload = ok; img.onerror = no; img.src = url; });
    var k = Math.min(1, 600 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(img.width * k)); cv.height = Math.max(1, Math.round(img.height * k));
    var g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(url);
    var blob = await new Promise(function (ok) { cv.toBlob(ok, "image/jpeg", 0.85); });
    var hex = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    var r = await o.sb.storage.from("quiz-media").upload("zc/" + hex + ".jpg", blob, { contentType: "image/jpeg" });
    if (r.error) throw r.error;
    return "up_" + hex;
  }
  return show();
};
