/* ===== «اكتشف وطابق مع زاد» — اللعبة الخامسة: «الأعداد والكميات». تستعمل محرّك zmatch.js نفسه.
   معاينة مخفية: games/?zdq=1 تظهرها في متصفح واحد و?zdq=0 تخفيها. لا يتغيّر شيء عند الزوار (LIVE=false).
   رسومات زاد ثلاثية الأبعاد ورسم هندسي للمكعبات، بلا صوت جهاز ولا تسجيل ولا توليد صوت. ===== */
(function () {
"use strict";
var LIVE = false, on = LIVE;
try {
  var m = location.search.match(/[?&]zdq=([01])/);
  if (m) sessionStorage.setItem("zdq", m[1]);
  var v = sessionStorage.getItem("zdq");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]zdq=1/.test(location.search); }

var PICS = ["1f34e", "2b50", "1f41f", "26bd", "1f33c", "1f353"];
/* k: find | pair، n: عدد البطاقات، x: أعداد زائدة، q: نوع الكمية، lo/hi: المدى */
var L = function (k, n, q, lo, hi, x, glow) { return { k: k, n: n, q: q, lo: lo, hi: hi, x: x || 0, glow: glow, i: "word" }; };
var LV = {
  a1: [L("find", 2, "obj", 1, 2), L("find", 2, "obj", 1, 3), L("find", 3, "obj", 1, 3)],
  a2: [L("find", 3, "obj", 1, 3), L("pair", 2, "obj", 1, 3, 0, 1), L("pair", 2, "obj", 1, 3)],
  a3: [L("pair", 2, "obj", 1, 3), L("pair", 3, "obj", 1, 4), L("pair", 3, "obj", 1, 5)],
  a4: [L("pair", 3, "obj", 1, 5), L("pair", 3, "obj", 2, 6), L("pair", 4, "obj", 2, 7)],
  a5: [L("pair", 3, "obj", 3, 8), L("pair", 4, "obj", 3, 10), L("pair", 4, "obj", 3, 10, 1)],
  a6: [L("pair", 4, "obj", 4, 10), L("pair", 4, "obj", 5, 10, 1), L("pair", 2, "obj", 8, 15, 1)],
  g1: [L("pair", 3, "obj", 6, 12), L("pair", 2, "obj", 11, 20, 1), L("pair", 2, "obj", 11, 20, 2)],
  g2: [L("pair", 3, "base", 11, 50), L("pair", 3, "base", 21, 99), L("pair", 4, "base", 21, 99, 1)],
  g3: [L("pair", 3, "sets", 2, 3), L("pair", 4, "sets", 2, 4), L("pair", 4, "sets", 2, 4, 1)],
  g4: [L("pair", 3, "array", 3, 9), L("pair", 4, "expr", 3, 9), L("pair", 4, "mix", 3, 10, 1)]
};

var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

/* سؤال واحد: [مفتاح البطاقة، الجواب] */
function one(lv, pic) {
  var a = rnd(lv.lo, lv.hi), b, c;
  if (lv.q === "obj") return ["o|" + a + "|" + pic, a];
  if (lv.q === "base") return ["b|" + a, a];
  if (lv.q === "sets") { b = rnd(2, lv.hi); return ["s|" + a + "|" + b + "|" + pic, a * b]; }
  if (lv.q === "array") { b = rnd(3, 6); return ["a|" + a + "|" + b, a * b]; }
  b = rnd(3, lv.hi);
  var op = lv.q === "expr" ? "×" : mix(["×", "÷", "+", "−"])[0];
  if (op === "×") return ["e|" + a + " × " + b, a * b];
  if (op === "÷") return ["e|" + (a * b) + " ÷ " + b, a];
  if (op === "+") { c = rnd(12, 60); b = rnd(12, 39); return ["e|" + c + " + " + b, c + b]; }
  c = rnd(30, 90); b = rnd(11, 28); return ["e|" + c + " − " + b, c - b];
}

function deal(lv) {
  var pic = mix(PICS)[0], rows = [], used = {}, tries = 0;
  while (rows.length < lv.n && tries++ < 400) {
    var q = one(lv, pic);
    if (used[q[1]]) continue;
    used[q[1]] = 1; rows.push([q[0], [String(q[1])]]);
  }
  /* أعداد زائدة قريبة من الأجوبة */
  var extra = [], vals = mix(Object.keys(used).map(Number));
  for (var i = 0; extra.length < lv.x && i < 200; i++) {
    var d = vals[i % vals.length] + mix([-2, -1, 1, 2, 10])[0];
    if (d > 0 && !used[d]) { used[d] = 1; extra.push(String(d)); }
  }
  return { rows: rows, extra: extra };
}

/* خمسة في الصف على الأكثر: العدّ أسهل، والأشياء أكبر */
var cols = function (n) { return Math.min(n, 5); };
var imgs = function (base, pic, n) { var s = ""; for (var i = 0; i < n; i++) s += '<img src="' + (typeof base === "function" ? base(pic) : base + pic + ".webp") + '" alt="" draggable="false">'; return s; };
var grid = function (base, pic, n, c, extra) { return '<span class="zm-grid' + (extra || "") + '" style="--c:' + c + ";--r:" + Math.ceil(n / c) + (extra ? ";flex-grow:" + Math.ceil(n / c) : "") + '">' + imgs(base, pic, n) + "</span>"; };

/* عشرات (أعمدة) وآحاد (مكعبات) */
function blocks(n) {
  var t = Math.floor(n / 10), u = n % 10, s = "", i, j, x = 0, U = 10;
  for (i = 0; i < t; i++, x += 13) for (j = 0; j < 10; j++) s += '<rect x="' + x + '" y="' + j * U + '" width="10" height="10" fill="#8b5cf6" stroke="#fff" stroke-width="1.2"/>';
  if (t) x += 6;
  for (i = 0; i < u; i++) s += '<rect x="' + (x + Math.floor(i / 5) * 13) + '" y="' + (90 - (i % 5) * 13) + '" width="10" height="10" fill="#f59e0b"/>';
  var w = x + (u > 5 ? 23 : u ? 10 : -9);
  return '<svg class="zm-svg" viewBox="0 0 ' + Math.max(w, 40) + ' 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + s + "</svg>";
}
function dots(r, c) {
  var s = "", i, j;
  for (i = 0; i < r; i++) for (j = 0; j < c; j++) s += '<circle cx="' + (j * 12 + 6) + '" cy="' + (i * 12 + 6) + '" r="4.4" fill="#7c3aed"/>';
  return '<svg class="zm-svg" viewBox="0 0 ' + c * 12 + " " + r * 12 + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + s + "</svg>";
}

var BASE = "../images/zad/";
var PACK = {
  cls: "nums", levels: LV, deal: deal, base: BASE,
  how: function (lv) { return lv.k === "find" ? "المس المجموعة لتكتشف عددها" : lv.q === "base" ? "كم يساوي؟ العمود عشرة والمكعب واحد" : lv.q === "sets" ? "عُدّ المجموعات واختر الناتج" : lv.q === "array" ? "صفوف وأعمدة: اختر الناتج" : lv.q === "expr" || lv.q === "mix" ? "احسب واختر الناتج" : "ضع العدد على مجموعته"; },
  sentence: function (lv) { return lv.q === "expr" || lv.q === "mix"; },
  card: function (k, lv) {
    var p = k.split("|"), base = PACK.base, h = "", n, a, b;
    if (p[0] === "e") return { pic: "", text: "", html: '<b class="zm-text"><span class="zm-expr" dir="ltr">' + p[1] + "</span></b>", label: p[1] };
    if (p[0] === "o") {
      n = +p[1];
      h = '<span class="zm-qi">' + (n <= 10 ? grid(base, p[2], n, cols(n)) : grid(base, p[2], 10, 5, " zm-ten") + grid(base, p[2], n - 10, 5, " zm-ten")) + "</span>";
      return { pic: "", html: '<span class="zm-q">' + h + "</span>", label: "مجموعة أشياء" };
    }
    if (p[0] === "b") return { pic: "", html: '<span class="zm-q">' + blocks(+p[1]) + "</span>", label: "أعمدة العشرات ومكعبات الآحاد" };
    if (p[0] === "a") return { pic: "", html: '<span class="zm-q">' + dots(+p[1], +p[2]) + "</span>", label: p[1] + " صفوف في كل صف " + p[2] };
    a = +p[1]; b = +p[2];
    for (n = 0; n < a; n++) h += '<span class="zm-set">' + grid(base, p[3], b, Math.min(b, 2)) + "</span>";
    return { pic: "", html: '<span class="zm-q"><span class="zm-sets" style="--n:' + a + ";--c:" + (a <= 3 ? a : a === 4 ? 2 : 3) + '">' + h + "</span></span>", label: a + " مجموعات في كل منها " + b };
  },
  piece: function (id) { return { pic: "", word: id, slot: '<b class="zm-num">' + id + "</b>" }; }
};

window.ZNum = { pack: PACK };
if (!on || !window.ZMatch || window.ZMATCH_DEMO) return;

var ID = "zm_num";
(window.ZEXT = window.ZEXT || []).push(function (A) {
  var game = A.D(ID, "🔢", "الأعداد والكميات", "طابق العدد مع كميته", ["#DB2777", "#BE185D"], null);
  game.run = function start(t) {
    if (!A.zl.done) return A.zpick(t, function () { start(t); });
    window.ZMatch.mount(t, {
      pack: PACK, plat: true, stage: window.ZMatch.stage(), level: Math.max(1, Math.min(3, A.zl.l || 1)), base: BASE, owl: "../images/owl/",
      snd: { ok: A.snd.ok, pop: A.snd.pop },
      progress: function (q, n) { A.X(n, q); },
      end: function (f, n) { A.T(t, f, n, "عرفت الأعداد وكمياتها!"); }
    });
  };
  A.K.push(game);
  A.ZGI[ID] = "zad/i_numbers.webp"; A.ZA1.add(ID); A.ZST.add(ID);
  ["a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"].forEach(function (s) {
    var Z = A.ZCAT[s];
    if (!Z) return;
    var c = Z.cats.filter(function (x) { return x[0] === "zmatch"; })[0];
    if (c) c[4].push(ID);
    else Z.cats.unshift(["zmatch", "اكتشف وطابق مع زاد", "طابق بالسحب أو اللمس", ["zad/i_numbers.webp"], [ID]]);
  });
});
})();
