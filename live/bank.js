/* المرحلة ٣ (معاينة ?b3=1): بنك الأسئلة، وكشف المتشابه، ومعاينة المسابقة قبل التشغيل.
   المصادر: أسئلة زاد المنشورة، وأسئلة المكتبة (إن أتاحتها القاعدة)، وأسئلة مسابقاتك على هذا الجهاز. */
(function () {
  "use strict";
  var C = window.ZC;
  if (!C.B3) return;
  var LV = { a1: "عمر سنة", a2: "سنتان", a3: "٣ سنوات", a4: "٤ سنوات", a5: "٥ سنوات", a6: "٦ سنوات", g1: "الصف الأول", g2: "الصف الثاني", g3: "الصف الثالث", g4: "الصف الرابع" };
  var DF = { easy: "سهل", mid: "متوسط", adv: "متقدم" };
  var PAGE = 30, cache = {};

  /* ---------- التشابه ---------- */
  function norm(t) {
    return String(t || "").replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[؟?!.,،:؛"'«»()_…]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  }
  function marks(q) { return q.choices.map(function (c) { return norm(c.t) || c.i || ""; }).sort(); }
  function key(q) { return norm(q.q) + "|" + (q.img || "") + "|" + marks(q).join("/"); }
  /* "same": السؤال نفسه. "like": صياغة قريبة. "": مختلف */
  function similar(a, b) {
    if ((a.img || "") !== (b.img || "")) return "";
    var x = marks(a), y = marks(b), both = x.filter(function (v) { return y.indexOf(v) >= 0; }).length;
    var qa = norm(a.q), qb = norm(b.q);
    if (qa === qb) return both === x.length && x.length === y.length ? "same" : both * 2 >= Math.min(x.length, y.length) && both > 0 ? "like" : "";
    /* الأعداد المختلفة تعني مسألة مختلفة */
    var nums = function (s) { return (s.match(/\d+/g) || []).join(","); };
    if (nums(qa) !== nums(qb) || !both) return "";
    var wa = qa.split(" "), wb = qb.split(" ");
    if (wa.length < 3 || wb.length < 3) return "";
    var same = wa.filter(function (w, k) { return wa.indexOf(w) === k && wb.indexOf(w) >= 0; }).length;
    var all = wa.concat(wb).filter(function (w, k, l) { return l.indexOf(w) === k; }).length;
    return same / all >= 0.7 ? "like" : "";
  }
  function twin(q, list) { for (var k = 0; k < list.length; k++) if (similar(q, list[k])) return k; return -1; }

  /* ---------- ما تدعمه القاعدة ---------- */
  var feats = null;
  async function features(sb) {
    if (feats) return feats;
    try { var r = await sb.rpc("zc_features"); if (!r.error && r.data) return (feats = r.data); } catch (e) { /* */ }
    return { x2: false, bank: false };
  }

  /* ---------- تحميل المصادر ---------- */
  function picOk(c, x2) { return !c || /^([0-9a-f]{4,6}(-[0-9a-f]{4,6})*|rd_[a-z0-9_]{1,30})$/.test(c) || (x2 && /^(x|i)_[a-z0-9_]{1,30}$/.test(c)); }
  function usable(q, f, own) {
    var ok = function (c) { return picOk(c, f.x2) || (own && /^(my|up)_[0-9a-f]{32}$/.test(c)); };
    if (q.kind) return q.choices.concat(q.targets || []).every(function (c) { return (c.t || c.i) && ok(c.i); }) && ok(q.img);
    return q.q && q.choices.length > 1 && q.choices.length < 5 && q.answer >= 0 && q.answer < q.choices.length && ok(q.img) && q.choices.every(function (c) { return (c.t || c.i) && ok(c.i) && String(c.t || "").length <= 60; });
  }
  function fromZad(z, q) {
    if (q.ps || !/^(mc|pic|tf)$/.test(q.t)) return null;
    var choices = q.t === "tf" ? [{ t: "صح" }, { t: "خطأ" }] : (q.o || []).map(function (v, k) {
      if (q.t === "pic") return { i: v };
      return q.oi && q.oi[k] ? { t: String(v), i: q.oi[k] } : { t: String(v) };
    });
    return { q: q.q, img: q.img || "", choices: choices, answer: q.t === "tf" && q.a === false ? 1 : 0, why: q.why || "", levels: z.levels || [], subject: z.subject || "", topic: q.sk || z.skill || "", difficulty: z.difficulty || "" };
  }
  async function central(sb, f) {
    var out = [];
    var r = await sb.from("qz_quizzes").select("levels,subject,skill,difficulty,questions").eq("status", "published");
    if (r.error) throw r.error;
    (r.data || []).forEach(function (z) { (z.questions || []).forEach(function (q) { var x = fromZad(z, q); if (x) out.push(x); }); });
    if (f.bank) {
      var l = await sb.rpc("zc_bank");
      if (!l.error && Array.isArray(l.data)) l.data.forEach(function (q) {
        out.push({ q: q.q, img: q.img || "", choices: q.choices, answer: q.answer, why: q.why || "", levels: [q.level], subject: q.subject || "", topic: q.topic || "", difficulty: q.difficulty || "" });
      });
    }
    /* لا يظهر السؤال المكرر مرتين */
    var seen = {}, list = [];
    out.forEach(function (q) {
      if (!usable(q, f)) return;
      var k = key(q), old = seen[k];
      if (!old) { seen[k] = q; list.push(q); return; }
      q.levels.forEach(function (v) { if (old.levels.indexOf(v) < 0) old.levels.push(v); });
    });
    return list;
  }
  /* أسئلتي: من مسابقاتي المحفوظة بمفتاح هذا الجهاز (والمدير: أسئلته المحفوظة) */
  async function mine(sb, f, o) {
    var out = [], seen = {};
    function push(q) { if (usable(q, f, o.ownPics) && !seen[key(q)]) { seen[key(q)] = 1; out.push(q); } }
    var k = ""; try { k = localStorage.getItem("zc-lib-key") || ""; } catch (e) { /* */ }
    if (k) {
      var r = await sb.rpc("zc_set_list", { p_key: k });
      if (r.error) throw r.error;
      var sets = Array.isArray(r.data) ? r.data : [];
      for (var at = 0; at < sets.length; at += 5) {
        var got = await Promise.all(sets.slice(at, at + 5).map(function (s) { return sb.rpc("zc_set_get", { p_key: k, p_id: s.id }); }));
        got.forEach(function (g) {
          var s = g.data; if (!s || !s.questions) return;
          s.questions.forEach(function (q) {
            if (q.kind) {
              var b = window.ZT.built({ kind: q.kind, q: q.q, img: q.img, c: q.c, r: q.r, why: q.why, sec: q.sec, x2: q.x2 });
              if (typeof b === "object") { b.img = b.img || ""; b.vid = o.ownPics ? q.vid || "" : ""; b.levels = s.level ? [s.level] : []; b.subject = ""; b.topic = s.title || ""; b.difficulty = ""; push(b); }
              return;
            }
            var choices = [], answer = -1;
            (q.c || []).forEach(function (c, n) { if (!(c.t || "").trim() && !c.i) return; if (n === q.answer) answer = choices.length; var x = {}; if (c.t) x.t = c.t; if (c.i) x.i = c.i; choices.push(x); });
            push({ q: (q.q || "").trim(), img: q.img || "", choices: choices, answer: answer, why: q.why || "", sec: q.sec || "", x2: !!q.x2, vid: o.ownPics ? q.vid || "" : "", levels: s.level ? [s.level] : [], subject: "", topic: s.title || "", difficulty: "" });
          });
        });
      }
    }
    if (o.admin) {
      var a = await sb.rpc("zc_q_list");
      (a.data || []).forEach(function (q) { push({ q: q.body.q, img: q.body.img || "", choices: q.body.choices, answer: q.answer, why: q.why || "", sec: q.seconds == null ? "" : String(q.seconds), levels: [q.level], subject: "", topic: "أسئلتي المحفوظة", difficulty: "" }); });
    }
    return out;
  }
  /* ترتيب عشوائي للاختيارات حتى لا تكون الصحيحة دائماً الأولى */
  function copy(q) {
    if (q.kind) {
      var z = { q: q.q, kind: q.kind, choices: q.choices, answer: 0 };
      ["targets", "img", "why", "sec", "x2", "vid"].forEach(function (k) { if (q[k]) z[k] = q[k]; });
      return z;
    }
    var order = q.choices.map(function (c, k) { return k; });
    if (!(q.choices.length === 2 && q.choices[0].t === "صح")) for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    var out = { q: q.q, choices: order.map(function (k) { var c = q.choices[k], x = {}; if (c.t) x.t = c.t; if (c.i) x.i = c.i; return x; }), answer: order.indexOf(q.answer) };
    if (q.img) out.img = q.img;
    if (q.why) out.why = q.why;
    if (q.sec) out.sec = q.sec;
    if (q.x2) out.x2 = true;
    if (q.vid) out.vid = q.vid;
    return out;
  }
  function src(c) { var d = document.createElement("div"); d.innerHTML = C.question({ q: "", img: c }); var i = d.querySelector("img"); return i ? i.getAttribute("src") : ""; }
  function thumb(c) { return c ? '<img src="' + C.esc(src(c)) + '" alt="" loading="lazy">' : ""; }

  /* ---------- شاشة البنك ----------
     o: {app, sb, admin, ownPics, level, have[], max, add(list), back()} */
  async function pick(o) {
    var app = o.app, tab = "zad", picked = new Map(), shown = PAGE, f = { lv: LV[o.level] ? o.level : "", sub: "", top: "", df: "", q: "" };
    var $ = function (s) { return app.querySelector(s); };
    app.oninput = app.onchange = null;
    app.className = document.documentElement.hasAttribute("data-zds") ? "zds zds-form" : "";
    app.innerHTML = C.brand + '<div class="bankhead"><h1>بنك الأسئلة</h1><button type="button" class="btn mini light" id="bback">رجوع</button></div>' +
      '<div class="seg" role="group" aria-label="مصدر الأسئلة"><button type="button" class="btn mini gold" data-tab="zad" aria-pressed="true">أسئلة زاد</button> <button type="button" class="btn mini light" data-tab="mine" aria-pressed="false">أسئلتي</button></div>' +
      '<div class="bankf"><input type="search" class="note" id="bq" maxlength="40" placeholder="ابحث في السؤال أو الإجابة…" aria-label="ابحث">' +
      '<select id="blv" aria-label="العمر أو الصف"></select><select id="bsub" aria-label="المادة"></select><select id="btop" aria-label="الموضوع"></select><select id="bdf" aria-label="الصعوبة"></select></div>' +
      '<p class="bankn" id="bn" role="status">لحظة…</p><ul class="bank" id="bl"></ul><p><button type="button" class="btn light mini" id="bmore" hidden>عرض المزيد</button></p>' +
      '<div class="bankbar"><button type="button" class="btn gold" id="badd" disabled>أضف المحدد</button></div>';
    window.scrollTo(0, 0);
    $("#bback").onclick = function () { o.back(); };
    var list = [];
    function opts(el, first, vals, names, cur) {
      el.innerHTML = '<option value="">' + first + "</option>" + vals.map(function (v) { return '<option value="' + C.esc(v) + '"' + (v === cur ? " selected" : "") + ">" + C.esc(names ? names[v] : v) + "</option>"; }).join("");
      el.disabled = !vals.length;
    }
    function uniq(a) { return a.filter(function (v, k) { return v && a.indexOf(v) === k; }); }
    function filters() {
      var lvs = uniq([].concat.apply([], list.map(function (q) { return q.levels; })));
      if (f.lv && lvs.indexOf(f.lv) < 0) f.lv = "";
      opts($("#blv"), "كل الأعمار والصفوف", Object.keys(LV).filter(function (l) { return lvs.indexOf(l) >= 0; }), LV, f.lv);
      var at = list.filter(function (q) { return !f.lv || q.levels.indexOf(f.lv) >= 0; });
      var subs = uniq(at.map(function (q) { return q.subject; })); if (subs.indexOf(f.sub) < 0) f.sub = "";
      opts($("#bsub"), "كل المواد", subs, null, f.sub);
      var tops = uniq(at.filter(function (q) { return !f.sub || q.subject === f.sub; }).map(function (q) { return q.topic; })).sort(); if (tops.indexOf(f.top) < 0) f.top = "";
      opts($("#btop"), "كل المواضيع", tops, null, f.top);
      var dfs = uniq(list.map(function (q) { return q.difficulty; })); if (dfs.indexOf(f.df) < 0) f.df = "";
      opts($("#bdf"), "كل الصعوبات", ["easy", "mid", "adv"].filter(function (d) { return dfs.indexOf(d) >= 0; }), DF, f.df);
      $("#bsub").hidden = !subs.length; $("#bdf").hidden = !dfs.length;
    }
    function hits() {
      var q = norm(f.q);
      return list.filter(function (x) {
        return (!f.lv || x.levels.indexOf(f.lv) >= 0) && (!f.sub || x.subject === f.sub) && (!f.top || x.topic === f.top) && (!f.df || x.difficulty === f.df) &&
          (!q || norm([x.q, x.topic, x.choices.map(function (c) { return c.t || ""; }).join(" ")].join(" ")).indexOf(q) >= 0);
      });
    }
    function bar() {
      var b = $("#badd"); b.disabled = !picked.size;
      b.textContent = picked.size ? "أضف المحدد (" + picked.size + ")" : "أضف المحدد";
    }
    function draw() {
      var h = hits();
      $("#bn").textContent = h.length ? "الأسئلة: " + h.length + " · يمكنك إضافة " + o.max : (list.length ? "لا توجد نتائج بهذا الاختيار" : tab === "mine" ? "لا توجد أسئلة محفوظة على هذا الجهاز بعد" : "لا توجد أسئلة");
      var chosen = [];
      picked.forEach(function (q) { chosen.push(q); });
      $("#bl").innerHTML = h.slice(0, shown).map(function (q) {
        var k = list.indexOf(q), id = key(q), in_ = twin(q, o.have), sim = in_ >= 0 ? similar(q, o.have[in_]) : "";
        var alike = !sim && !picked.has(id) && twin(q, chosen) >= 0;
        return "<li><label" + (sim === "same" ? " class='used'" : "") + "><input type='checkbox' data-k='" + k + "'" + (picked.has(id) ? " checked" : "") + (sim === "same" ? " disabled" : "") + ">" +
          "<span class='bq'><span class='bt' dir='auto'>" + thumb(q.img) + C.esc(q.q) + "</span><span class='bc'>" + q.choices.map(function (c, n) {
            if (q.kind) { var m = q.targets && q.targets[n]; return "<span class='ok' dir='auto'>" + (m ? "" : (n + 1) + ". ") + thumb(c.i) + C.esc(c.t || "") + (m ? " ⇐ " + thumb(m.i) + C.esc(m.t || "") : "") + "</span>"; }
            return "<span" + (n === q.answer ? " class='ok'" : "") + " dir='auto'>" + (n === q.answer ? "✓ " : "") + thumb(c.i) + C.esc(c.t || "") + "</span>";
          }).join("") + "</span><small>" + C.esc([q.levels.map(function (l) { return LV[l]; }).filter(Boolean).slice(0, 3).join("، "), q.topic, DF[q.difficulty]].filter(Boolean).join(" · ")) + "</small>" +
          (sim === "same" ? "<small class='dup'>مضاف في مسابقتك</small>" : sim ? "<small class='dup'>يشبه السؤال " + (in_ + 1) + " في مسابقتك</small>" : alike ? "<small class='dup'>يشبه سؤالاً حدّدته</small>" : "") + "</span></label></li>";
      }).join("");
      $("#bmore").hidden = h.length <= shown;
      app.querySelectorAll("#bl input").forEach(function (i) {
        i.onchange = function () {
          var q = list[+i.dataset.k], id = key(q);
          if (i.checked && picked.size >= o.max) { i.checked = false; $("#bn").textContent = "الحد ٣٠ سؤالاً في المسابقة"; return; }
          if (i.checked) picked.set(id, q); else picked.delete(id);
          bar(); draw();
        };
      });
    }
    async function load() {
      var t = tab;
      $("#bn").textContent = "لحظة…"; $("#bl").innerHTML = ""; $("#bmore").hidden = true; list = [];
      try {
        var ft = await features(o.sb), id = t + (ft.bank ? "b" : "");
        var got = t === "zad" ? cache[id] || (cache[id] = await central(o.sb, ft)) : await mine(o.sb, ft, o);
        if (tab !== t || !$("#bl")) return;
        list = got; filters(); draw();
      } catch (e) { if (tab === t && $("#bn")) $("#bn").textContent = "تعذّر تحميل الأسئلة، تأكد من الاتصال"; }
    }
    $("#blv").onchange = function () { f.lv = this.value; shown = PAGE; filters(); draw(); };
    $("#bsub").onchange = function () { f.sub = this.value; shown = PAGE; filters(); draw(); };
    $("#btop").onchange = function () { f.top = this.value; shown = PAGE; draw(); };
    $("#bdf").onchange = function () { f.df = this.value; shown = PAGE; draw(); };
    $("#bq").oninput = function () { f.q = this.value; shown = PAGE; draw(); };
    $("#bmore").onclick = function () { shown += PAGE; draw(); };
    app.querySelectorAll("[data-tab]").forEach(function (b) {
      b.onclick = function () {
        if (tab === b.dataset.tab) return;
        tab = b.dataset.tab; shown = PAGE; f.sub = f.top = f.df = "";
        app.querySelectorAll("[data-tab]").forEach(function (x) { var on = x === b; x.className = "btn mini " + (on ? "gold" : "light"); x.setAttribute("aria-pressed", on); });
        load();
      };
    });
    $("#badd").onclick = function () {
      var out = [];
      picked.forEach(function (q) { out.push(copy(q)); });
      o.add(out);
    };
    load();
  }

  /* ---------- المعاينة قبل التشغيل ----------
     o: {app, title, secs, questions:[{q,img,choices,answer,why,sec,x2,vid}], start(button), back()} */
  function preview(o) {
    var app = o.app, time = function (s) { return +s ? s + " ثانية" : "بلا مؤقت"; };
    app.oninput = app.onchange = null;
    app.className = document.documentElement.hasAttribute("data-zds") ? "zds zds-form" : "";
    app.innerHTML = C.brand + '<div class="bankhead"><h1>معاينة المسابقة</h1><button type="button" class="btn mini light" id="pback">رجوع</button></div>' +
      '<p class="bankn" dir="auto"><b>' + C.esc(o.title || "مسابقة") + "</b> · " + o.questions.length + " سؤال · " + time(o.secs) + "</p>" +
      '<div class="pvs">' + o.questions.map(function (q, k) {
        return '<div class="card pv"><p class="pvh"><b>' + (k + 1) + '</b> <span>⏱ ' + time(q.sec === undefined || q.sec === "" ? o.secs : q.sec) + "</span>" + (q.x2 ? ' <span class="x2">نقاط مضاعفة ×٢</span>' : "") + "</p>" +
          C.question({ q: q.q, img: q.img, vid: q.vid }) + answerKey(q) + (q.why ? '<p class="why" dir="auto">' + C.esc(q.why) + "</p>" : "") + "</div>";
      }).join("") + "</div>" +
      '<p class="err" id="e" role="alert"></p><div class="bankbar"><button type="button" class="btn gold" id="pgo">▶ ابدأ المنافسة</button></div>';
    app.querySelectorAll("[data-rep]").forEach(function (b) { b.remove(); });
    window.scrollTo(0, 0);
    app.querySelector("#pback").onclick = function () { o.back(); };
    app.querySelector("#pgo").onclick = function () { o.start(this); };
  }

  function answerKey(q) {
    if (!q.kind) return C.options({ choices: q.choices }, { off: true, answer: q.answer });
    var s = window.ZT.sample(q); return C.options(s.q, { off: true, answer: s.answer });
  }

  /* أزرار ترتيب السؤال */
  function moves(k, n) {
    return '<button type="button" class="btn mini light move" data-mv="' + k + ':-1" aria-label="قدّم السؤال ' + (k + 1) + '"' + (k ? "" : " disabled") + ">▲</button>" +
      '<button type="button" class="btn mini light move" data-mv="' + k + ':1" aria-label="أخّر السؤال ' + (k + 1) + '"' + (k < n - 1 ? "" : " disabled") + ">▼</button>";
  }

  window.ZCB = { pick: pick, preview: preview, similar: similar, twin: twin, moves: moves, features: features };
})();
