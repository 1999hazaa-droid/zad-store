/* ===== «اكتشف وطابق مع زاد» — اللعبة الثالثة: «الحيوانات وطعامها». تستعمل محرّك zmatch.js نفسه.
   معاينة مخفية: games/?zde=1 تظهرها في متصفح واحد و?zde=0 تخفيها. لا يتغيّر شيء عند الزوار (LIVE=false).
   رسومات زاد ثلاثية الأبعاد فقط، بلا صوت جهاز ولا تسجيل ولا توليد صوت. ===== */
(function () {
"use strict";
var LIVE = false, on = LIVE;
try {
  var m = location.search.match(/[?&]zde=([01])/);
  if (m) sessionStorage.setItem("zde", m[1]);
  var v = sessionStorage.getItem("zde");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]zde=1/.test(location.search); }

/* الطعام: [الصورة، الاسم] */
var F = {
  carrot: ["1f955", "الجزر"], grass: ["1f33f", "العشب"], banana: ["1f34c", "الموز"], apple: ["1f34e", "التفاح"],
  flower: ["1f33c", "رحيق الزهرة"], honey: ["1f36f", "العسل"], bone: ["1f9b4", "العظمة"], fish: ["1f41f", "السمك"],
  wheat: ["1f33e", "القمح"], seed: ["x_seed", "البذور"], leaf: ["x_leaf", "ورق الشجر"]
};
/* الحيوانات: [الصورة، الاسم، كل ما يأكله من القائمة (أولها طعامه المعروض)، ما يميّزه (الصفان الثالث والرابع)]
   لا تجتمع في جولة واحدة قطعة طعام يأكلها حيوانان معروضان */
var AN = {
  rabbit: ["1f430", "الأرنب", ["carrot", "grass"], "لي أذنان طويلتان، وأقفز."],
  monkey: ["1f435", "القرد", ["banana", "apple"], "أتعلّق بالأغصان وأقفز بينها."],
  bee: ["1f41d", "النحلة", ["flower"], "أطير وأطنّ، وأعيش في خلية."],
  bear: ["1f43b", "الدب", ["honey", "fish", "apple"], "جسمي كبير، وفروي كثيف، وأنام طويلًا في الشتاء."],
  dog: ["1f436", "الكلب", ["bone"], "أنبح، وأحرس البيت."],
  cat: ["1f431", "القطة", ["fish"], "أموء، وأنظف فروي بلساني."],
  penguin: ["1f427", "البطريق", ["fish"], "أنا طائر لا يطير، وأسبح في الماء البارد."],
  chicken: ["1f414", "الدجاجة", ["wheat", "seed"], "أضع البيض، وأقول: قاق."],
  hamster: ["1f439", "الهامستر", ["seed", "carrot", "apple"], "أملأ خدّي، وأجري في العجلة."],
  cow: ["1f404", "البقرة", ["grass"], "يشرب الناس حليبي، وأقول: موو."],
  sheep: ["1f411", "الخروف", ["grass"], "يصنع الناس من صوفي الملابس."],
  horse: ["1f434", "الحصان", ["grass", "carrot", "apple"], "يركبني الناس، وأجري بسرعة."],
  giraffe: ["1f992", "الزرافة", ["leaf"], "رقبتي طويلة جدًا."],
  caterpillar: ["x_caterpillar", "اليرقة", ["leaf"], "أزحف، ثم أصير فراشة."]
};
/* الصف الرابع: مجموعات بحسب نوع الغذاء */
var G = {
  plant: ["1f33f", "يأكل النبات", ["rabbit", "cow", "sheep", "horse", "giraffe"]],
  meat: ["1f41f", "يأكل الحيوانات", ["penguin", "dolphin", "eagle", "frog", "owl"]],
  both: ["1f37d", "يأكل النوعين", ["bear", "chicken", "monkey"]]
};
var MORE = { dolphin: ["1f42c", "الدلفين"], eagle: ["1f985", "النسر"], frog: ["1f438", "الضفدع"], owl: ["1f989", "البومة"] };
var IDS = Object.keys(AN), YOUNG = ["rabbit", "monkey", "bee", "dog", "cat", "cow", "chicken"];

/* k: find | pair | two، n: عدد الحيوانات، x: طعام زائد لا يأكله أي حيوان معروض، clue: البطاقة وصف حيوان، grp: مجموعات */
var LV = {
  a1: [{ k: "find", n: 2, young: 1 }, { k: "find", n: 3, young: 1 }, { k: "find", n: 4, young: 1 }],
  a2: [{ k: "find", n: 4, young: 1 }, { k: "pair", n: 2, glow: 1, young: 1 }, { k: "pair", n: 2, young: 1 }],
  a3: [{ k: "pair", n: 2, young: 1 }, { k: "pair", n: 3, young: 1 }, { k: "pair", n: 3 }],
  a4: [{ k: "pair", n: 3 }, { k: "pair", n: 3, t: "name" }, { k: "pair", n: 4, t: "name" }],
  a5: [{ k: "pair", n: 4, t: "name" }, { k: "pair", n: 4, x: 1, t: "name" }, { k: "two", n: 2, t: "name" }],
  a6: [{ k: "two", n: 2, t: "name" }, { k: "pair", n: 4, x: 1, t: "name" }, { k: "two", n: 3, t: "name" }],
  g1: [{ k: "pair", n: 4, t: "name", i: "both" }, { k: "two", n: 2, t: "name", i: "both" }, { k: "pair", n: 4, x: 1, t: "name", i: "word" }],
  g2: [{ k: "pair", n: 4, t: "name", i: "word" }, { k: "two", n: 3, t: "name", i: "both" }, { k: "two", n: 3, x: 1, t: "name", i: "word" }],
  g3: [{ k: "pair", n: 3, clue: 1, i: "both" }, { k: "pair", n: 4, clue: 1, i: "both" }, { k: "pair", n: 4, x: 1, clue: 1, i: "word" }],
  g4: [{ k: "pair", n: 4, x: 1, clue: 1, i: "word" }, { k: "two", n: 2, grp: 1, i: "both" }, { k: "two", n: 3, grp: 1, i: "word" }]
};

var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

function deal(lv) {
  if (lv.grp) {
    var gs = mix(Object.keys(G)).slice(0, lv.n);
    return { rows: gs.map(function (g) { return [g, mix(G[g][2]).slice(0, 2)]; }), extra: [] };
  }
  var per = lv.k === "two" ? 2 : 1;
  var pool = (lv.young ? YOUNG : IDS).filter(function (a) { return AN[a][2].length >= per; });
  for (var tries = 0; tries < 300; tries++) {
    var rows = [], shown = [], eaters = [];
    mix(pool).forEach(function (a) {
      if (rows.length >= lv.n) return;
      var give = AN[a][2].slice(0, per);
      /* لا يأكل الحيوان الجديد طعامًا معروضًا، ولا يأكل حيوان معروض طعامه */
      if (AN[a][2].some(function (f) { return shown.indexOf(f) >= 0; })) return;
      if (give.some(function (f) { return eaters.indexOf(f) >= 0; })) return;
      rows.push([a, give]); shown = shown.concat(give); eaters = eaters.concat(AN[a][2]);
    });
    if (rows.length < lv.n) continue;
    var spare = mix(Object.keys(F)).filter(function (f) { return eaters.indexOf(f) < 0; });
    return { rows: rows, extra: spare.slice(0, lv.x || 0) };
  }
  return { rows: [["dog", ["bone"]], ["bee", ["flower"]]], extra: [] };
}

var PACK = {
  levels: LV, deal: deal,
  how: function (lv) { return lv.k === "find" ? "المس الحيوان لتكتشف طعامه" : lv.grp ? "ضع كل حيوان في مجموعته" : lv.clue ? "اقرأ الوصف وأعطِ صاحبه طعامه" : lv.k === "two" ? "لكل حيوان طعامان" : "أعطِ كل حيوان طعامه"; },
  sentence: function (lv) { return !!lv.clue; },
  card: function (k, lv) {
    if (lv.grp) return { pic: G[k][0], label: G[k][1], text: G[k][1] };
    var a = AN[k];
    if (lv.clue) return { pic: "", text: a[3], label: a[3] };
    return { pic: a[0], label: a[1], text: lv.t === "name" ? a[1] : "" };
  },
  piece: function (id, lv) {
    if (lv.grp) { var x = AN[id] || MORE[id]; return { pic: x[0], word: x[1] }; }
    return { pic: F[id][0], word: F[id][1] };
  }
};

window.ZFood = { pack: PACK, foods: F, animals: AN, groups: G };
if (!on || !window.ZMatch || window.ZMATCH_DEMO) return;

var ID = "zm_food";
(window.ZEXT = window.ZEXT || []).push(function (A) {
  var game = A.D(ID, "🥕", "الحيوانات وطعامها", "أعطِ كل حيوان طعامه", ["#D97706", "#B45309"], null);
  game.run = function start(t) {
    if (!A.zl.done) return A.zpick(t, function () { start(t); });
    window.ZMatch.mount(t, {
      pack: PACK, plat: true, stage: window.ZMatch.stage(), level: Math.max(1, Math.min(3, A.zl.l || 1)), base: "../images/zad/", owl: "../images/owl/",
      snd: { ok: A.snd.ok, pop: A.snd.pop },
      progress: function (q, n) { A.X(n, q); },
      end: function (f, n) { A.T(t, f, n, "عرفت ماذا تأكل الحيوانات!"); }
    });
  };
  A.K.push(game);
  A.ZGI[ID] = "zad/1f955.webp"; A.ZA1.add(ID); A.ZST.add(ID);
  ["a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"].forEach(function (s) {
    var Z = A.ZCAT[s];
    if (!Z) return;
    var c = Z.cats.filter(function (x) { return x[0] === "zmatch"; })[0];
    if (c) c[4].push(ID);
    else Z.cats.unshift(["zmatch", "اكتشف وطابق مع زاد", "طابق بالسحب أو اللمس", ["zad/1f955.webp"], [ID]]);
  });
});
})();
