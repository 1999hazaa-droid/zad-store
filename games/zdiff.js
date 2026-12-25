/* ===== «ابحث عن الفروقات» — صورتان فيهما فروق، يلمسها الطفل.
   معاينة مخفية: games/?zdf=1 تظهرها في متصفح واحد و?zdf=0 تخفيها. لا يتغيّر شيء عند الزوار (LIVE=false).
   المحرّك (ZDiff.mount) مستقل، فتستعمله المنصة وصفحة التجربة معًا.
   رسومات زاد ثلاثية الأبعاد فقط، بلا صوت جهاز ولا تسجيل ولا توليد صوت. ===== */
(function () {
"use strict";
var LIVE = false, on = LIVE;
try {
  var m = location.search.match(/[?&]zdf=([01])/);
  if (m) sessionStorage.setItem("zdf", m[1]);
  var v = sessionStorage.getItem("zdf");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]zdf=1/.test(location.search); }

var W = function (s) { return s.split(" "); };
/* المشاهد: خلفية معتمدة وأشياء تناسبها */
var SCENES = {
  farm: { bg: "x6_farm", items: W("1f404 1f411 1f413 1f414 1f425 1f434 1f437 1f436 1f431 1f430 1f986 1f955 1f952 1f346 1f34e 1f34c 1f347 1f349 1f33b 1f33e 1f9fa x_farmer 1f69c x_wcan x_bucket x_egg 1f95b 1f9c0 1f98b 1f41d") },
  park: { bg: "x6_park", items: W("26bd 1f388 1fa81 1f6b2 1f9f8 1f333 1f337 1f339 1f33c 1f98b 1f426 1f43f 1f436 1f431 1f34e 1f34a 1f353 1f36a 1f9fa 1f392 1f438 1f986 x_ladybug x_sunhat x_sunglasses x_icecream x_bucket 1f681 1f389 1f3ba") },
  sea: { bg: "x6_sea", items: W("1f41f 1f42c 1f40b 1f419 1f422 1f980 1f40a 1f427 1f986 1f438 1f6a2 1f451 1f511 2b50 1f3dd 1f36c 1f388 1fae7 26bd 1f9f8 1f9ed 1f5dd 1f34b x_bucket x_flag x_jar x_shoes x_umbrella x_coin") },
  space: { bg: "x6_space", items: W("1f680 1f310 1f319 1f31b 2b50 1f52d x_saturn x_astro x_earth x_fullmoon x_flag 1f681 2708 1f9ed 1f3c6 1f3c5 1f451 1f511 1f4d6 1f36a 1f355 26bd 1f9f8 1f388 1fa81 1f984 1f432 1f995 1f43c 1f981") }
};
/* أشياء متشابهة: تبديلها أدقّ من تبديل شيء بشيء بعيد عنه */
var SIM = [W("1f34e 1f34f"), W("1f34a 1f34b"), W("1f425 1f423"), W("1f337 1f339"), W("1f33c 1f33b"), W("1f42c 1f40b"), W("1f319 1f31b"),
  W("1f42f 1f981"), W("1f436 1f43a"), W("1f431 1f430"), W("1f697 x_policecar"), W("1f413 1f414"), W("1f34e 1f353"), W("1f3c6 1f3c5"),
  W("1f511 1f5dd"), W("1f680 2708"), W("x_earth 1f310"), W("x_fullmoon x_saturn"), W("1f980 1f419"), W("1f388 26bd")];
/* أشياء ينظر وجهها أو مقدّمتها إلى جهة: قلبها يُلاحَظ */
var FLIP = W("1f697 1f68c 1f69c 1f682 1f6a2 2708 1f681 1f6b2 1f41f 1f422 1f418 1f404 1f434 1f40a 1f427 1f952 x_wcan 1f3ba 1f680 1f43f 1f995 x_policecar 1f511 1f5dd 1f319 x_shoes");

var STAGES = [["a1", "عمر سنة"], ["a2", "عمر سنتين"], ["a3", "عمر ٣"], ["a4", "عمر ٤"], ["a5", "عمر ٥"], ["a6", "عمر ٦"],
  ["g1", "الصف الأول"], ["g2", "الصف الثاني"], ["g3", "الصف الثالث"], ["g4", "الصف الرابع"]];

/* المستوى: [أعمدة، صفوف، عدد الفروق، أنواع الفروق]
   gone شيء ناقص | swap شيء آخر | sim شيء يشبهه | size أصغر | flip مقلوب */
var LV = {
  a1: [[2, 1, 1, "gone"], [2, 1, 1, "swap"], [2, 2, 1, "gone swap"]],
  a2: [[2, 2, 1, "gone"], [2, 2, 1, "swap"], [3, 2, 1, "gone swap"]],
  a3: [[3, 2, 2, "gone swap"], [3, 2, 2, "swap gone"], [3, 3, 3, "gone swap"]],
  a4: [[3, 3, 3, "gone swap"], [3, 3, 3, "swap size"], [3, 3, 4, "gone swap size"]],
  a5: [[3, 3, 4, "gone swap size"], [4, 3, 4, "swap size gone"], [4, 3, 5, "swap size sim"]],
  a6: [[4, 3, 5, "swap size sim"], [4, 4, 5, "sim flip gone"], [4, 4, 6, "sim flip size"]],
  g1: [[4, 3, 4, "sim swap size"], [4, 4, 5, "sim size gone"], [4, 4, 6, "sim flip size"]],
  g2: [[4, 4, 5, "sim flip size"], [4, 4, 6, "sim flip size gone"], [5, 4, 6, "sim flip size"]],
  g3: [[4, 4, 6, "sim flip size"], [5, 4, 7, "sim flip size"], [5, 4, 8, "sim flip size"]],
  g4: [[5, 4, 7, "sim flip size"], [5, 4, 8, "sim flip size"], [5, 5, 8, "sim flip size"]]
};
var ROUNDS = 2;

var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
var simOf = function (c) { var out = []; SIM.forEach(function (p) { var i = p.indexOf(c); if (i >= 0) out.push(p[1 - i]); }); return out; };

/* توزيع جولة: a الصورة الأولى، b الثانية، diff أرقام الخانات المختلفة */
function deal(lv, scene) {
  var n = lv[0] * lv[1], k = lv[2], kinds = lv[3].split(" "), pool = mix(SCENES[scene].items);
  var a = pool.slice(0, n), rest = pool.slice(n), diff = {}, used = {};
  var want = [];
  for (var i = 0; i < k; i++) want.push(kinds[i % kinds.length]);
  var cells = mix(a.map(function (_, i) { return i; })), b = a.map(function (c) { return { c: c }; });
  want.forEach(function (kind) {
    var free = cells.filter(function (i) { return !used[i]; }), i;
    if (kind === "flip") {
      i = free.filter(function (j) { return FLIP.indexOf(a[j]) >= 0; })[0];
      if (i === undefined) {
        var f = rest.filter(function (c) { return FLIP.indexOf(c) >= 0; })[0];
        if (f) { i = free[0]; rest.splice(rest.indexOf(f), 1); a[i] = f; b[i] = { c: f }; }
      }
      if (i === undefined) kind = "size";
    }
    if (kind === "sim") {
      i = free.filter(function (j) { return simOf(a[j]).some(function (c) { return a.indexOf(c) < 0 && rest.indexOf(c) >= 0; }); })[0];
      if (i === undefined) kind = "swap";
      else { var s = simOf(a[i]).filter(function (c) { return a.indexOf(c) < 0 && rest.indexOf(c) >= 0; })[0]; rest.splice(rest.indexOf(s), 1); b[i] = { c: s }; }
    }
    if (i === undefined) i = free[0];
    if (kind === "gone") b[i] = null;
    else if (kind === "swap") b[i] = { c: rest.shift() };
    else if (kind === "size") b[i] = { c: a[i], small: 1 };
    else if (kind === "flip") b[i] = { c: a[i], flip: 1 };
    used[i] = 1; diff[i] = kind;
  });
  return { a: a.map(function (c) { return { c: c }; }), b: b, diff: diff };
}

var url = function (base, c) { return typeof base === "function" ? base(c) : base + c + ".webp"; };
var img = function (base, c, cls) { return '<img' + (cls ? ' class="' + cls + '"' : "") + ' src="' + url(base, c) + '" alt="" draggable="false">'; };

/* ---------- محرّك اللعب ----------
   mount(t, {stage, level, base, owl, snd:{ok,pop}, progress(done,total), end(first,total)}) */
function mount(t, o) {
  var lv = LV[o.stage][o.level - 1], base = o.base, pre = o.stage === "a1" || o.stage === "a2";
  var total = lv[2] * ROUNDS, got = 0, first = 0, round = 0, scenes = mix(Object.keys(SCENES)), idle = 0;
  var snd = function (k) { try { o.snd && o.snd[k] && o.snd[k](); } catch (e) {} };
  var owlImg = function (k) { return url(o.owl, "owl-" + k); };
  o.progress && o.progress(0, total);

  function next() {
    if (!t.isConnected) return;
    if (round >= ROUNDS) return o.end(first, total);
    var scene = scenes[round % scenes.length], d = deal(lv, scene), left = lv[2], miss = 0, foundIn = {};
    var how = "المس ما تغيّر";
    t.innerHTML = '<div class="zd' + (pre ? " pre" : "") + '" dir="rtl">' +
      '<div class="zd-head"><img class="zd-owl" src="' + owlImg("welcome") + '" alt="بومة زاد"><p class="zd-msg" role="status">' + (pre ? "" : how) + "</p>" +
      '<span class="zd-dots" role="img"></span></div><div class="zd-pics"></div></div>';
    var box = t.querySelector(".zd"), pics = box.querySelector(".zd-pics"), owl = box.querySelector(".zd-owl"),
      msg = box.querySelector(".zd-msg"), dots = box.querySelector(".zd-dots");
    var say = function (mood, text) { owl.src = owlImg(mood); msg.textContent = pre ? "" : text; };
    function score() {
      var h = ""; for (var i = 0; i < lv[2]; i++) h += "<i" + (i < lv[2] - left ? ' class="on"' : "") + "></i>";
      dots.innerHTML = h; dots.setAttribute("aria-label", "وجدت " + (lv[2] - left) + " من " + lv[2]);
    }
    ["a", "b"].forEach(function (side) {
      var p = document.createElement("div"); p.className = "zd-pic"; p.dataset.side = side; p.dataset.scene = scene;
      p.style.setProperty("--c", lv[0]); p.style.setProperty("--r", lv[1]);
      p.innerHTML = img(base, SCENES[scene].bg, "zd-bg") + '<div class="zd-grid"></div>';
      var g = p.lastChild;
      d[side].forEach(function (it, i) {
        var c = document.createElement("button"); c.type = "button"; c.className = "zd-cell"; c.dataset.i = i;
        c.setAttribute("aria-label", "خانة " + (i + 1));
        c.innerHTML = it ? img(base, it.c, (it.small ? "small" : "") + (it.flip ? " flip" : "")) : "";
        c.onclick = function () { tap(i, c); };
        g.appendChild(c);
      });
      pics.appendChild(p);
    });
    score();

    function cellsAt(i) { return box.querySelectorAll('.zd-cell[data-i="' + i + '"]'); }
    function hint() {
      var i = Object.keys(d.diff).filter(function (k) { return !foundIn[k]; })[0];
      if (i !== undefined) [].forEach.call(cellsAt(i), function (c) { c.classList.add("hint"); });
    }
    function wait() { clearTimeout(idle); idle = setTimeout(function () { if (box.isConnected && left) hint(); }, pre ? 5000 : 20000); }
    function tap(i, c) {
      if (!left || foundIn[i]) return;
      wait();
      if (!d.diff[i]) {
        miss++; snd("pop");
        c.classList.remove("no"); void c.offsetWidth; c.classList.add("no");
        say("encouraging", "هذان متشابهان، ابحث في مكان آخر");
        if (miss > (pre ? 0 : 2)) hint();
        return;
      }
      foundIn[i] = 1; left--; got++; if (!miss) first++; miss = 0; snd("ok");
      [].forEach.call(box.querySelectorAll(".zd-cell.hint"), function (x) { x.classList.remove("hint"); });
      [].forEach.call(cellsAt(i), function (x) { x.classList.add("found"); });
      score(); o.progress && o.progress(got, total);
      if (!left) {
        clearTimeout(idle); box.classList.add("done"); round++;
        say("success", round >= ROUNDS ? "أحسنت!" : "أحسنت! هيا إلى صورة جديدة");
        setTimeout(next, 1800);
      } else say("success", "وجدت فرقًا!");
    }
    fit(box, pics); wait();
  }

  /* الصورتان تملآن ما بقي من الشاشة دون تمرير: جنبًا إلى جنب في العرض، وفوق بعض في الطول */
  function fit(box, pics) {
    function set() {
      if (!box.isConnected) return window.removeEventListener("resize", set);
      var w = box.clientWidth, top = pics.getBoundingClientRect().top + (window.scrollY || 0), h = window.innerHeight - top - 10;
      function size(h) {
        var row = Math.min((w - 8) / 2, h), col = Math.min(w, (h - 8) / 2), wide = row > col;
        pics.classList.toggle("wide", wide);
        pics.style.setProperty("--s", Math.max(120, Math.floor(wide ? row : col)) + "px");
      }
      size(h);
      /* في المنصة هوامش تحت اللعبة: نصغّر بقدر ما زاد عن الشاشة */
      var over = document.documentElement.scrollHeight - window.innerHeight;
      if (over > 0) size(h - over);
    }
    window.scrollTo(0, 0); set(); requestAnimationFrame(set); setTimeout(set, 350);
    window.addEventListener("resize", set);
  }
  next();
}

window.ZDiff = { mount: mount, stages: STAGES, levels: LV, scenes: SCENES, deal: deal };
if (!on || !window.document || window.ZDIFF_DEMO) return;

/* ---------- ربط اللعبة بالمنصة (في المعاينة فقط): النجوم والتقدم من نظام المنصة نفسه ---------- */
var ID = "zd_spot", API = null;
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
var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "zdiff.css?v=1"; document.head.appendChild(css);
(window.ZEXT = window.ZEXT || []).push(function (A) {
  var game = A.D(ID, "🔍", "ابحث عن الفروقات", "صورتان، ما الذي تغيّر؟", ["#7C3AED", "#5B21B6"], null);
  game.run = function start(t) {
    if (!A.zl.done) return A.zpick(t, function () { start(t); });
    mount(t, {
      stage: stage(), level: Math.max(1, Math.min(3, A.zl.l || 1)), base: "../images/zad/", owl: "../images/owl/",
      snd: { ok: A.snd.ok, pop: A.snd.pop },
      progress: function (q, n) { A.X(n, q); },
      end: function (f, n) { A.T(t, f, n, "وجدت كل الفروقات!"); }
    });
  };
  A.K.push(game);
  A.ZGI[ID] = "zad/1f50d.webp"; A.ZA1.add(ID); A.ZST.add(ID);
  ["a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"].forEach(function (s) {
    var Z = A.ZCAT[s];
    if (!Z) return;
    Z.cats.unshift(["zdiff", "لاحظ الفرق مع زاد", "ابحث عن الفروقات بين صورتين", ["zad/1f50d.webp"], [ID]]);
    if (A.ZHA[s]) A.ZHA[s].zdiff = "a4_memory";
  });
});
})();
