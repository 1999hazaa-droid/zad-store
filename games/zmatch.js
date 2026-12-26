/* ===== «اكتشف وطابق مع زاد» — النموذج الأول: «من يعمل بماذا؟» (المهن مع المركبات والأدوات).
   منشورة للجميع. ?zdm=0 تخفيها في متصفح واحد و?zdm=1 تعيدها؛ للتراجع الكامل: LIVE=false.
   المحرّك (ZMatch.mount) مستقل، فتستعمله المنصة وصفحة التجربة معًا، وبقية ألعاب السلسلة لاحقًا.
   رسومات زاد ثلاثية الأبعاد فقط، بلا صوت جهاز ولا تسجيل ولا توليد صوت. ===== */
(function () {
"use strict";
var LIVE = true, on = LIVE;
try {
  var m = location.search.match(/[?&]zdm=([01])/);
  if (m) sessionStorage.setItem("zdm", m[1]);
  var v = sessionStorage.getItem("zdm");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]zdm=1/.test(location.search); }

/* ---------- المحتوى: [رمز العامل، اسمه، صورة المركبة أو الأداة، اسمها] ---------- */
var W = {
  police: ["x_police", "الشرطي"], fire: ["x_firefighter", "رجل الإطفاء"], pilot: ["x_pilot", "الطيّار"],
  farmer: ["x_farmer", "المزارع"], astro: ["x_astro", "رائد الفضاء"], doctor: ["x_doctor", "الطبيب"],
  chef: ["x_chef", "الطبّاخ"], builder: ["x_builder", "البنّاء"], teacher: ["x_teacher", "المعلّمة"]
};
var IT = {
  pcar: ["x_policecar", "سيارة الشرطة", "police"], ftruck: ["x_firetruck", "سيارة الإطفاء", "fire"], plane: ["2708", "الطائرة", "pilot"],
  tractor: ["1f69c", "الجرّار", "farmer"], rocket: ["1f680", "الصاروخ", "astro"], stetho: ["x_stetho", "السمّاعة الطبية", "doctor"],
  pot: ["x_pot", "القِدر", "chef"], hammer: ["x_hammer", "المطرقة", "builder"], board: ["x_board", "السبورة", "teacher"],
  spoon: ["x_spoon", "الملعقة", "chef"], nail: ["x_nail", "المسمار", "builder"], wcan: ["x_wcan", "مِرشّة الماء", "farmer"],
  bucket: ["x_bucket", "دلو الماء", "fire"]
};
var VEH = ["pcar", "ftruck", "plane", "tractor", "rocket"], TOOL = ["stetho", "pot", "hammer", "board"], MIX = VEH.concat(TOOL);
var TWO = { chef: ["pot", "spoon"], builder: ["hammer", "nail"], farmer: ["tractor", "wcan"], fire: ["ftruck", "bucket"] };
/* الصف الثاني: العمل */
var JOB = { police: "ينظّم المرور ويحفظ الأمن", fire: "يطفئ الحرائق", pilot: "يسافر بالناس في الجو", farmer: "يزرع الأرض",
  astro: "يسافر إلى الفضاء", doctor: "يعالج المرضى", chef: "يطبخ الطعام", builder: "يبني البيوت", teacher: "تشرح الدرس" };
/* الصف الثالث: موقف يحتاج إلى صاحب مهنة */
var NEED = { police: "تعطّلت إشارة المرور وازدحمت السيارات.", fire: "تصاعد دخان كثيف من مبنى.", doctor: "يشعر سالم بالحمّى منذ أمس.",
  farmer: "حان وقت حراثة الأرض وبذر القمح.", chef: "الضيوف قادمون ونريد وجبة لذيذة.", builder: "تريد أسرة أن يكون لها بيت جديد.",
  teacher: "يريد الطلاب أن يتعلّموا القسمة.", pilot: "يريد مسافرون الوصول إلى بلد بعيد بسرعة.", astro: "قمر صناعي يدور حول الأرض ويحتاج إلى إصلاح." };
/* الصف الرابع: استنتاج دون كلمة دالة */
var THINK = { police: "ضاع طفل في السوق وأهله يبحثون عنه.", fire: "قطة عالقة في مكان مرتفع لا يصل إليه إلا سلّم طويل.",
  doctor: "نريد أن نطمئن على دقّات القلب.", farmer: "ذبلت المحاصيل وقلّ الماء في الحقل.", chef: "نحتاج إلى غداء صحي لمئة شخص.",
  builder: "ظهر شقّ كبير في جدار المنزل.", teacher: "لم يفهم الطلاب التجربة ويحتاجون إلى من يبسّطها.",
  pilot: "يجب أن يعبر المسافرون البحر قبل المساء.", astro: "يريد العلماء صخورًا من سطح القمر." };
var ALL = Object.keys(NEED);

/* ---------- المستويات لكل فئة ----------
   k: find اكتشاف باللمس | pair مطابقة | two لكل عامل شيئان
   n: عدد العمال، x: خيارات زائدة، pool: العناصر، t: ما يظهر على بطاقة العامل، i: ما يظهر على القطعة،
   glow: المكان الصحيح يلمع من البداية، ws: من تُؤخذ منهم البطاقات */
function L(o) { return o; }
var LV = {
  a1: [L({ k: "find", n: 2, pool: VEH }), L({ k: "find", n: 3, pool: VEH }), L({ k: "find", n: 4, pool: MIX })],
  a2: [L({ k: "find", n: 4, pool: VEH }), L({ k: "pair", n: 2, pool: VEH, glow: 1 }), L({ k: "pair", n: 2, pool: MIX })],
  a3: [L({ k: "pair", n: 2, pool: VEH }), L({ k: "pair", n: 3, pool: VEH }), L({ k: "pair", n: 3, pool: TOOL })],
  a4: [L({ k: "pair", n: 3, pool: VEH }), L({ k: "pair", n: 3, pool: TOOL, t: "name" }), L({ k: "pair", n: 4, pool: MIX, t: "name" })],
  a5: [L({ k: "pair", n: 4, pool: VEH, t: "name" }), L({ k: "pair", n: 4, pool: MIX, t: "name" }), L({ k: "pair", n: 4, x: 1, pool: MIX, t: "name" })],
  a6: [L({ k: "pair", n: 4, x: 1, pool: MIX, t: "name" }), L({ k: "two", n: 2, t: "name" }), L({ k: "two", n: 3, t: "name" })],
  g1: [L({ k: "pair", n: 4, pool: MIX, t: "name", i: "both" }), L({ k: "pair", n: 4, pool: MIX, t: "name", i: "word" }), L({ k: "pair", n: 4, x: 1, pool: MIX, t: "name", i: "word" })],
  g2: [L({ k: "pair", n: 4, pool: MIX, t: "job", i: "both" }), L({ k: "pair", n: 4, pool: MIX, t: "job", i: "word" }), L({ k: "pair", n: 4, x: 1, ws: ALL, t: "jobonly", i: "who" })],
  g3: [L({ k: "pair", n: 3, ws: ALL, t: "need", i: "who" }), L({ k: "pair", n: 4, ws: ALL, t: "need", i: "who" }), L({ k: "pair", n: 4, x: 1, ws: ALL, t: "need", i: "who" })],
  g4: [L({ k: "pair", n: 4, ws: ALL, t: "think", i: "who" }), L({ k: "pair", n: 4, x: 1, ws: ALL, t: "think", i: "who" }), L({ k: "pair", n: 4, x: 1, pool: MIX, t: "think", i: "word" })]
};
var STAGES = [["a1", "عمر سنة"], ["a2", "عمر سنتين"], ["a3", "عمر ٣"], ["a4", "عمر ٤"], ["a5", "عمر ٥"], ["a6", "عمر ٦"],
  ["g1", "الصف الأول"], ["g2", "الصف الثاني"], ["g3", "الصف الثالث"], ["g4", "الصف الرابع"]];

var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
/* عمال لا يتكرر صاحبهم */
function choose(pool, n) {
  var seen = {}, out = [];
  mix(pool).forEach(function (id) { var w = IT[id][2]; if (out.length < n && !seen[w]) { seen[w] = 1; out.push([w, [id]]); } });
  return out;
}
function deal(lv) {
  var rows, extra = [];
  if (lv.k === "two") rows = mix(Object.keys(TWO)).slice(0, lv.n).map(function (w) { return [w, TWO[w]]; });
  else if (lv.ws) {
    var all = mix(lv.ws);
    rows = all.slice(0, lv.n).map(function (w) { return [w, [w]]; });
    extra = all.slice(lv.n, lv.n + (lv.x || 0));
  } else {
    var c = choose(lv.pool, lv.n + (lv.x || 0));
    rows = c.slice(0, lv.n);
    extra = c.slice(lv.n).map(function (r) { return r[1][0]; });
  }
  return { rows: rows, extra: extra };
}
/* ما يخص هذه اللعبة وحدها؛ المحرّك يقبل حزمة أخرى بالشكل نفسه (zhome.js) */
var JOBS = {
  levels: LV, deal: deal,
  how: function (lv) { return lv.k === "find" ? "المس صاحب المهنة لتكتشف" : lv.i === "who" ? "اسحب صاحب المهنة إلى بطاقته" : lv.k === "two" ? "لكل صاحب مهنة شيئان" : "اسحب كل شيء إلى صاحبه"; },
  sentence: function (lv) { return lv.t === "job" || lv.t === "jobonly" || lv.t === "need" || lv.t === "think"; },
  card: function (k, lv) {
    var w = W[k], t = lv.t;
    return { pic: t === "need" || t === "think" || t === "jobonly" ? "" : w[0], label: w[1],
      text: t === "name" ? w[1] : t === "job" || t === "jobonly" ? JOB[k] : t === "need" ? NEED[k] : t === "think" ? THINK[k] : "" };
  },
  piece: function (id, lv) { var x = lv.i === "who" ? W[id] : IT[id]; return { pic: x[0], word: x[1] }; }
};

/* base: مسار مجلد الصور، أو دالة تعيد العنوان (صفحة التجربة) */
var url = function (base, c) { return typeof base === "function" ? base(c) : base + c + ".webp"; };
var img = function (base, c) { return '<img src="' + url(base, c) + '" alt="" draggable="false">'; };

/* ---------- محرّك اللعب ----------
   mount(t, {stage, level, base, owl, snd:{ok,pop}, progress(done,total), end(first,total)}) */
function mount(t, o) {
  var P = o.pack || JOBS, lv = P.levels[o.stage][o.level - 1], base = o.base, pre = o.stage === "a1" || o.stage === "a2";
  var ROUNDS = 2, total = lv.n * (lv.k === "two" ? 2 : 1) * ROUNDS, got = 0, first = 0, round = 0;
  var snd = function (k) { try { o.snd && o.snd[k] && o.snd[k](); } catch (e) {} };
  var owlImg = function (k) { return url(o.owl, "owl-" + k); };
  o.progress && o.progress(0, total);

  function next() {
    if (!t.isConnected) return;
    if (round >= ROUNDS) return o.end(first, total);
    var d = P.deal(lv), how = P.how(lv), sentence = P.sentence(lv);
    t.innerHTML = '<div class="zm' + (pre ? " pre" : "") + (sentence ? " sent" : "") + (lv.k === "two" ? " two" : "") + (o.plat ? " plat" : "") + (P.cls ? " " + P.cls : "") + '" dir="rtl" data-n="' + d.rows.length + '">' +
      '<div class="zm-head"><img class="zm-owl" src="' + owlImg("welcome") + '" alt="بومة زاد"><p class="zm-msg" role="status">' + (pre ? "" : how) + "</p></div>" +
      '<div class="zm-targets"></div><div class="zm-tray"></div></div>';
    var box = t.querySelector(".zm"), T = box.querySelector(".zm-targets"), tray = box.querySelector(".zm-tray"),
      owl = box.querySelector(".zm-owl"), msg = box.querySelector(".zm-msg"), left = 0, sel = null;
    var say = function (mood, text) { owl.src = owlImg(mood); msg.textContent = pre ? "" : text; };

    function celebrate(card) {
      snd("ok"); card.classList.add("yes");
      var s = document.createElement("span"); s.className = "zm-stars"; s.innerHTML = img(base, "i_star") + img(base, "i_star") + img(base, "i_star");
      card.appendChild(s); setTimeout(function () { s.remove(); }, 1100);
    }
    function finishRound() {
      box.classList.add("done"); say("success", "أحسنت! " + (round + 1 >= ROUNDS ? "" : "هيا إلى جولة جديدة"));
      round++; setTimeout(next, 1600);
    }
    function step() { got++; left--; o.progress && o.progress(got, total); if (!left) finishRound(); }

    d.rows.forEach(function (r) {
      var k = P.card(r[0], lv), need = r[1].length;
      var c = document.createElement("button"); c.type = "button"; c.className = "zm-card"; c.zNeed = r[1].slice();
      var who = k.pic ? '<span class="zm-who' + (k.scene ? " scene" : "") + '">' + img(base, k.pic) + "</span>" : "";
      var slots = ""; for (var j = 0; j < need; j++) slots += '<span class="zm-slot">' + (lv.k === "find" ? "" : "<i>؟</i>") + "</span>";
      c.innerHTML = (k.html || who) + (k.text ? '<b class="zm-text">' + k.text + "</b>" : "") + '<span class="zm-slots">' + slots + "</span>";
      c.setAttribute("aria-label", k.text || k.label);
      T.appendChild(c);
    });

    if (lv.k === "find") {
      left = d.rows.length; box.classList.add("find"); tray.remove();
      [].forEach.call(T.children, function (c, j) {
        var item = P.piece(d.rows[j][1][0], lv);
        c.onclick = function () {
          if (c.classList.contains("yes")) { c.classList.remove("again"); void c.offsetWidth; c.classList.add("again"); snd("pop"); return; }
          c.querySelector(".zm-slot").innerHTML = item.slot || img(base, item.pic); first++; celebrate(c); say("success", item.word); step();
        };
      });
      fit(box); return;
    }

    /* القطع: ما تقبله البطاقات، ومعه خيارات زائدة */
    var piece = function (id) { var x = P.piece(id, lv); return { key: id, pic: x.pic, word: x.word, slot: x.slot }; };
    var pieces = [];
    d.rows.forEach(function (r) { r[1].forEach(function (id) { pieces.push(piece(id)); }); });
    left = pieces.length;
    d.extra.forEach(function (x) { pieces.push(piece(x)); });
    var mode = lv.i || "pic";
    mix(pieces).forEach(function (p) {
      var b = document.createElement("button"); b.type = "button"; b.className = "zm-piece " + mode; b.dataset.key = p.key; b.zMiss = 0;
      b.setAttribute("aria-label", p.word);
      b.innerHTML = (mode === "word" ? "" : img(base, p.pic)) + (mode === "pic" ? "" : "<b>" + p.word + "</b>");
      b.zPic = p.pic; b.zSlot = p.slot; tray.appendChild(b); drag(b);
    });

    function unselect() { if (sel) sel.classList.remove("sel"); sel = null; [].forEach.call(T.children, function (c) { c.classList.remove("open"); }); }
    function select(b) {
      var same = sel === b; unselect(); if (same) return;
      sel = b; b.classList.add("sel"); snd("pop");
      [].forEach.call(T.children, function (c) { if (c.zNeed.length) c.classList.add("open"); });
      if (lv.glow) hint(b);
    }
    function home(b) { return [].filter.call(T.children, function (c) { return c.zNeed.indexOf(b.dataset.key) >= 0; })[0]; }
    function hint(b) { var h = home(b); h && h.classList.add("hint"); }
    function place(b, c) {
      if (b.disabled || !c || box.classList.contains("done")) return;
      var k = c.zNeed.indexOf(b.dataset.key);
      if (k < 0) {
        if (!c.zNeed.length) return;
        b.zMiss++; snd("pop");
        b.classList.remove("back"); void b.offsetWidth; b.classList.add("back");
        say("encouraging", "قريب! جرّب بطاقة أخرى");
        if (b.zMiss > 1 || pre) hint(b);
        return;
      }
      c.zNeed.splice(k, 1); unselect(); if (!b.zMiss) first++;
      [].forEach.call(T.children, function (x) { x.classList.remove("hint"); });
      var slot = [].filter.call(c.querySelectorAll(".zm-slot"), function (s) { return !s.classList.contains("full"); })[0];
      slot.classList.add("full"); slot.innerHTML = b.zSlot || img(base, b.zPic);
      b.disabled = true; b.classList.add("used");
      celebrate(c); say("success", "أحسنت!"); step();
    }
    [].forEach.call(T.children, function (c) { c.onclick = function () { if (sel) place(sel, c); }; });

    function drag(src) {
      var dragged = false;
      src.addEventListener("pointerdown", function (e) {
        if (e.button > 0 || src.disabled) return;
        e.preventDefault(); dragged = false;
        var x0 = e.clientX, y0 = e.clientY, ghost = null, r = src.getBoundingClientRect();
        function move(ev) {
          if (ev.pointerId !== e.pointerId) return;
          if (!ghost) {
            if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 10) return;
            ghost = src.cloneNode(true); ghost.classList.add("zm-ghost"); ghost.classList.remove("sel", "back");
            ghost.style.width = r.width + "px"; ghost.style.height = r.height + "px";
            box.appendChild(ghost); src.classList.add("lift");
          }
          ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
        }
        function up(ev) {
          if (ev.pointerId !== e.pointerId) return;
          window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
          src.classList.remove("lift");
          if (!ghost) return;
          dragged = true; ghost.remove();
          if (ev.type !== "pointerup") return;
          var hit = [].filter.call(T.children, function (c) {
            var b = c.getBoundingClientRect();
            return ev.clientX > b.left - 8 && ev.clientX < b.right + 8 && ev.clientY > b.top - 8 && ev.clientY < b.bottom + 8;
          })[0];
          hit && place(src, hit);
        }
        window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
      });
      src.onclick = function () { if (dragged) { dragged = false; return; } if (!src.disabled) select(src); };
    }
    fit(box);
  }

  /* اللعبة تملأ ما بقي من الشاشة دون تمرير: نحسب عدد أعمدة البطاقات من شكل المساحة */
  function fit(box) {
    function set() {
      if (!box.isConnected) return window.removeEventListener("resize", set);
      var top = box.getBoundingClientRect().top + (window.scrollY || 0), h = Math.max(window.innerHeight <= 500 ? 240 : 420, window.innerHeight - top - 10);
      box.style.height = h + "px";
      var over = document.documentElement.scrollHeight - window.innerHeight;
      if (over > 0) box.style.height = Math.max(window.innerHeight <= 500 ? 240 : 420, h - over) + "px";
      var w = box.clientWidth, n = +box.dataset.n, wide = w > box.clientHeight * 1.15, sent = box.classList.contains("sent");
      box.classList.toggle("wide", wide);
      var nums = !sent && box.classList.contains("nums") && !box.classList.contains("find");
      var rows = nums || !sent && !wide && n <= 3 && box.clientHeight > w;
      box.classList.toggle("rows", rows);
      var cols = sent ? (wide ? 2 : 1) : nums ? (!wide ? 1 : n === 3 ? 3 : 2) : rows ? 1 : wide ? n : n <= 2 ? n : n === 3 ? 3 : 2;
      box.style.setProperty("--cols", cols);
    }
    window.scrollTo(0, 0); set(); requestAnimationFrame(set); setTimeout(set, 350);
    window.addEventListener("resize", set);
  }
  next();
}

window.ZMatch = { mount: mount, stages: STAGES, levels: LV, stage: stage };
if (!on || !window.document || window.ZMATCH_DEMO) return;

/* ---------- ربط اللعبة بالمنصة (النجوم والأقسام): النجوم والتقدم من نظام المنصة نفسه ---------- */
var ID = "zm_jobs", API = null;
var prev = window.ZCENTER;
window.ZCENTER = function (a) { API = a; return prev && prev.apply(this, arguments); };
/* نقرأ العمر والصف فقط من ملف الطفل المحلي، لا الاسم ولا غيره */
function stage() {
  try {
    var k = JSON.parse(localStorage.getItem("hg_kid:" + localStorage.getItem("hg_cur")) || "null");
    if (k) {
      if (k.grade >= 1) return "g" + Math.min(4, k.grade);
      var a = k.age || 5;
      return a <= 1 ? "a1" : a <= 6 ? "a" + a : "g" + Math.min(4, a - 6);
    }
  } catch (e) {}
  var s = API && API.stage && API.stage();
  return s && LV[s.id] ? s.id : "a5";
}
var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "zmatch.css?v=3"; document.head.appendChild(css);
(window.ZEXT = window.ZEXT || []).push(function (A) {
  var game = A.D(ID, "🔗", "من يعمل بماذا؟", "طابق المهنة بمركبتها وأداتها", ["#7C3AED", "#5B21B6"], null);
  game.run = function start(t) {
    if (!A.zl.done) return A.zpick(t, function () { start(t); });
    mount(t, {
      plat: true, stage: stage(), level: Math.max(1, Math.min(3, A.zl.l || 1)), base: "../images/zad/", owl: "../images/owl/",
      snd: { ok: A.snd.ok, pop: A.snd.pop },
      progress: function (q, n) { A.X(n, q); },
      end: function (f, n) { A.T(t, f, n, "عرفت من يعمل بماذا!"); }
    });
  };
  A.K.push(game);
  A.ZGI[ID] = "zad/x_policecar.webp"; A.ZA1.add(ID); A.ZST.add(ID);
  ["a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"].forEach(function (s) {
    var Z = A.ZCAT[s];
    if (!Z) return;
    Z.cats.unshift(["zmatch", "اكتشف وطابق مع زاد", "طابق بالسحب أو اللمس", ["zad/x_police.webp"], [ID]]);
    if (A.ZHA[s]) A.ZHA[s].zmatch = "a4_jobs";
  });
});
})();
