/* ===== «اكتشف وطابق مع زاد» — اللعبة السابعة: «الأشكال وظلالها». تستعمل محرّك zmatch.js نفسه.
   منشورة للجميع. ?zds=0 تخفيها في متصفح واحد و?zds=1 تعيدها؛ للتراجع الكامل: LIVE=false.
   رسومات زاد ثلاثية الأبعاد ورسم هندسي للأشكال، بلا صوت جهاز ولا تسجيل ولا توليد صوت. ===== */
(function () {
"use strict";
var LIVE = true, on = LIVE;
try {
  var m = location.search.match(/[?&]zds=([01])/);
  if (m) sessionStorage.setItem("zds", m[1]);
  var v = sessionStorage.getItem("zds");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]zds=1/.test(location.search); }

var NAME = {
  "1f430": "أرنب", "1f986": "بطة", "1f42a": "جمل", "1f434": "حصان", "1f411": "خروف", "1f43b": "دب", "1f43a": "ذئب", "1f98a": "ثعلب",
  "1f992": "زرافة", "1f418": "فيل", "1f41f": "سمكة", "2708": "طائرة", "1f680": "صاروخ", "1f34e": "تفاحة", "1f34c": "موز", "1f347": "عنب",
  "1f333": "شجرة", "1f3e0": "بيت", "2b50": "نجمة", "1f511": "مفتاح", "1f6a2": "سفينة", "1f69c": "جرّار", "270f": "قلم", "1f451": "تاج", "1f955": "جزر"
};
var EASY = ["1f430", "1f986", "1f34e", "2b50", "1f3e0", "1f41f", "1f333", "2708", "1f511", "1f34c"];
var ALL = Object.keys(NAME);
var SIM = ["1f430", "1f42a", "1f434", "1f411", "1f43b", "1f43a", "1f98a", "1f992", "1f418"];
/* صور لها اتجاه واضح، فيختلف ظلها المعكوس */
var SIDE = ["1f986", "1f42a", "1f434", "2708", "1f511", "270f", "1f6a2", "1f69c", "1f992"];

/* ---------- الأشكال والمجسمات رسمًا ---------- */
var P = function (d, f) { return '<path d="' + d + '" fill="' + f + '"/>'; };
var SHAPES = {
  circle: ["دائرة", '<circle cx="50" cy="50" r="44" fill="#ef4444"/>'],
  square: ["مربع", '<rect x="10" y="10" width="80" height="80" fill="#3b82f6"/>'],
  triangle: ["مثلث", P("M50 8L94 88H6Z", "#22c55e")],
  rect: ["مستطيل", '<rect x="4" y="24" width="92" height="52" fill="#f59e0b"/>'],
  tall: ["مستطيل", '<rect x="24" y="4" width="52" height="92" fill="#f59e0b"/>'],
  star: ["نجمة", P("M50 4L62 37 97 38 69 59 79 93 50 73 21 93 31 59 3 38 38 37Z", "#eab308")],
  heart: ["قلب", P("M50 90C10 62 4 44 8 30 14 8 40 6 50 26 60 6 86 8 92 30 96 44 90 62 50 90Z", "#ec4899")],
  oval: ["شكل بيضوي", '<ellipse cx="50" cy="50" rx="46" ry="30" fill="#8b5cf6"/>'],
  hexagon: ["سداسي", P("M27 10H73L96 50 73 90H27L4 50Z", "#14b8a6")],
  pentagon: ["خماسي", P("M50 5L95 39 78 92H22L5 39Z", "#f97316")],
  semi: ["نصف دائرة", P("M4 72A46 46 0 0 1 96 72Z", "#06b6d4")],
  trap: ["شبه منحرف", P("M28 22H72L96 80H4Z", "#84cc16")],
  sphere: ["كرة", '<circle cx="50" cy="50" r="44" fill="#ef4444"/><ellipse cx="36" cy="34" rx="14" ry="10" fill="#fca5a5"/>'],
  cube: ["مكعب", P("M14 34H68V88H14Z", "#3b82f6") + P("M14 34L34 14H88L68 34Z", "#93c5fd") + P("M68 34L88 14V68L68 88Z", "#1d4ed8")],
  cylinder: ["أسطوانة", P("M22 18V82C22 97 78 97 78 82V18Z", "#22c55e") + '<ellipse cx="50" cy="18" rx="28" ry="11" fill="#86efac"/>'],
  cone: ["مخروط", P("M50 6L86 80C86 96 14 96 14 80Z", "#f59e0b") + P("M50 6L86 80C86 88 70 92 58 92Z", "#d97706")],
  cuboid: ["متوازي مستطيلات", P("M6 42H76V80H6Z", "#8b5cf6") + P("M6 42L24 24H94L76 42Z", "#c4b5fd") + P("M76 42L94 24V62L76 80Z", "#6d28d9")],
  pyramid: ["هرم قاعدته مربعة", P("M50 8L10 76 60 92Z", "#f97316") + P("M50 8L60 92 92 68Z", "#c2410c")]
};
var FLAT = ["circle", "square", "triangle", "rect", "star", "heart", "oval", "hexagon", "pentagon", "semi", "trap"];
var TURN = ["triangle", "rect", "star", "heart", "oval", "semi", "trap"];
/* المجسم والجهة التي يأتي منها الضوء ← شكل الظل */
var SOLID = [["sphere", "الأمام", "circle"], ["cube", "الأمام", "square"], ["cylinder", "الأمام", "tall"], ["cylinder", "الأعلى", "circle"],
  ["cone", "الأمام", "triangle"], ["cone", "الأعلى", "circle"], ["pyramid", "الأمام", "triangle"], ["pyramid", "الأعلى", "square"], ["cuboid", "الأمام", "rect"], ["cube", "الأعلى", "square"]];

/* ظلال مرسومة مسبقًا لصور خلفيتها غير نظيفة، فلا يخرج الظل متقطّعًا */
var SHADOW = { "1f42a": "x_shcamel", "1f986": "x_shduck", "1f6a2": "x_shship" };
var BASE = "../images/zad/";
function url(c) {
  if (c.indexOf("svg:") === 0) { var q = c.slice(4).split("@");
    return "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112" width="200" height="200"><g transform="rotate(' + (+q[1] || 0) + ' 50 50)">' + SHAPES[q[0]][1] + "</g></svg>"); }
  return typeof PACK.base === "function" ? PACK.base(c) : PACK.base + c + ".webp";
}

/* k: find | pair، n: البطاقات، x: الزائد، q: obj ظل الصورة | flat ظل الشكل | mirror الاتجاه | solid ظل المجسم */
var L = function (k, n, q, pool, x, glow) { return { k: k, n: n, q: q, pool: pool, x: x || 0, glow: glow }; };
var LV = {
  a1: [L("find", 2, "obj", "easy"), L("find", 2, "obj", "easy"), L("find", 3, "obj", "easy")],
  a2: [L("find", 3, "obj", "easy"), L("pair", 2, "obj", "easy", 0, 1), L("pair", 2, "obj", "easy")],
  a3: [L("pair", 2, "obj", "easy"), L("pair", 3, "obj", "easy"), L("pair", 3, "obj", "all")],
  a4: [L("pair", 3, "obj", "all"), L("pair", 3, "obj", "all"), L("pair", 4, "obj", "all")],
  a5: [L("pair", 4, "obj", "all"), L("pair", 4, "obj", "all", 1), L("pair", 4, "obj", "sim", 1)],
  a6: [L("pair", 4, "obj", "sim", 1), L("pair", 3, "flat"), L("pair", 4, "flat")],
  g1: [L("pair", 4, "flat", "", 1), L("pair", 2, "mirror", "", 2), L("pair", 4, "flat", "turn", 1)],
  g2: [L("pair", 4, "obj", "sim", 2), L("pair", 3, "mirror", "", 2), L("pair", 4, "flat", "turn", 2)],
  g3: [L("pair", 3, "mirror", "", 3), L("pair", 3, "solid"), L("pair", 4, "solid")],
  g4: [L("pair", 4, "solid", "", 1), L("pair", 4, "mirror", "", 3), L("pair", 4, "solid", "", 2)]
};

var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
function deal(lv) {
  var rows = [], extra = [], used = {};
  if (lv.q === "obj") {
    var pool = mix(lv.pool === "easy" ? EASY : lv.pool === "sim" ? SIM : ALL);
    pool.slice(0, lv.n).forEach(function (c) { rows.push(["o|" + c, [c]]); });
    extra = pool.slice(lv.n, lv.n + lv.x);
  } else if (lv.q === "mirror") {
    var side = mix(SIDE).slice(0, lv.n);
    side.forEach(function (c) { rows.push(["m|" + c, ["s|" + c]]); });
    extra = mix(side).slice(0, lv.x).map(function (c) { return "m|" + c; });
  } else if (lv.q === "flat") {
    var f = mix(lv.pool === "turn" ? TURN : FLAT), turn = lv.pool === "turn";
    f.slice(0, lv.n).forEach(function (s, i) { rows.push([(turn ? "t" + (1 + i % 3) : "f") + "|" + s, ["svg:" + s]]); });
    extra = f.slice(lv.n, lv.n + lv.x).map(function (s) { return "svg:" + s; });
  } else {
    mix(SOLID).forEach(function (r) {
      if (rows.length < lv.n && !used[r[2]]) { used[r[2]] = 1; rows.push(["d|" + r[0] + "|" + r[1], ["s|svg:" + r[2]]]); }
    });
    extra = mix(["hexagon", "pentagon", "semi", "heart"]).slice(0, lv.x).map(function (s) { return "s|svg:" + s; });
  }
  return { rows: rows, extra: extra };
}

var img = function (c, cls) { return '<img class="' + (cls || "") + '" src="' + url(c) + '" alt="" draggable="false">'; };
var name = function (c) { return c.indexOf("svg:") === 0 ? SHAPES[c.slice(4)][0] : NAME[c]; };
var HOW = { obj: "ضع كل صورة على ظلها", flat: "ضع كل شكل على ظله", mirror: "اختر الظل الذي له الاتجاه نفسه", solid: "اختر ظل كل مجسم" };
var PACK = {
  cls: "shp", levels: LV, deal: deal, base: BASE,
  how: function (lv) { return lv.k === "find" ? "المس الظل لتكتشف صاحبه" : HOW[lv.q]; },
  sentence: function (lv) { return lv.q === "solid"; },
  card: function (key) {
    var p = key.split("|");
    if (p[0] === "m") return { pic: "", text: "", label: NAME[p[1]], html: '<span class="zm-who">' + img(p[1]) + "</span>" };
    if (p[0] === "d") return { pic: "", text: "", label: SHAPES[p[1]][0] + "، الضوء من " + p[2], html: '<span class="zm-who">' + img("svg:" + p[1]) + '</span><b class="zm-text">' + SHAPES[p[1]][0] + "<small>الضوء من " + p[2] + "</small></b>" };
    var c = p[0] === "o" ? p[1] : "svg:" + p[1];
    return { pic: "", text: "", label: "ظل", html: '<span class="zm-who">' + img(p[0].charAt(0) === "t" ? c + "@" + 90 * p[0].charAt(1) : SHADOW[c] || c, "zsh") + "</span>" };
  },
  piece: function (id) {
    var p = id.split("|"), shadow = p.length > 1, c = shadow ? p[1] : p[0];
    var cls = shadow ? "zsh" + (p[0] === "m" ? " zmir" : "") : "";
    var pic = shadow && SHADOW[c] || c;
    return { pic: pic, word: shadow ? "ظل " + name(c) : name(c), slot: img(pic, cls) };
  }
};

window.ZShape = { pack: PACK, url: url };
if (window.document && window.ZMatch) {
  var st = document.createElement("style");
  st.textContent = ".zm.shp img.zsh{filter:brightness(0);opacity:.82}.zm.shp img.zmir{transform:scaleX(-1)}" +
    '.zm.shp .zm-piece[data-key^="s|"] img,.zm.shp .zm-piece[data-key^="m|"] img{filter:brightness(0);opacity:.82}' +
    '.zm.shp .zm-piece[data-key^="m|"] img{transform:scaleX(-1)}' +
    ".zm.shp .zm-text small{display:block;font-weight:700;color:#7c3aed;font-size:.85em}.zm.shp.find .zm-who{display:flex;align-items:center;justify-content:center}" +
    ".zm.shp.sent .zm-who{flex-basis:34%}.zm.shp.sent .zm-text{text-align:center}.zm.shp.sent .zm-piece{--p:clamp(54px,14vw,86px)}";
  document.head.appendChild(st);
}
if (!on || !window.ZMatch || window.ZMATCH_DEMO) return;

var ID = "zm_shape";
(window.ZEXT = window.ZEXT || []).push(function (A) {
  var game = A.D(ID, "🔷", "الأشكال وظلالها", "طابق كل شيء مع ظله", ["#475569", "#1E293B"], null);
  game.run = function start(t) {
    if (!A.zl.done) return A.zpick(t, function () { start(t); });
    window.ZMatch.mount(t, {
      pack: PACK, plat: true, stage: window.ZMatch.stage(), level: Math.max(1, Math.min(3, A.zl.l || 1)), base: url, owl: "../images/owl/",
      snd: { ok: A.snd.ok, pop: A.snd.pop },
      progress: function (q, n) { A.X(n, q); },
      end: function (f, n) { A.T(t, f, n, "عرفت الأشكال وظلالها!"); }
    });
  };
  A.K.push(game);
  A.ZGI[ID] = "zad/2b50.webp"; A.ZA1.add(ID); A.ZST.add(ID);
  ["a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"].forEach(function (s) {
    var Z = A.ZCAT[s];
    if (!Z) return;
    var c = Z.cats.filter(function (x) { return x[0] === "zmatch"; })[0];
    if (c) c[4].push(ID);
    else Z.cats.unshift(["zmatch", "اكتشف وطابق مع زاد", "طابق بالسحب أو اللمس", ["zad/2b50.webp"], [ID]]);
  });
});
})();
