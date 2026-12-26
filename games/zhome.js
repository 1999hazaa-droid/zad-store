/* ===== «اكتشف وطابق مع زاد» — اللعبة الثانية: «الحيوانات وبيوتها». تستعمل محرّك zmatch.js نفسه.
   منشورة للجميع. ?zdh=0 تخفيها في متصفح واحد و?zdh=1 تعيدها؛ للتراجع الكامل: LIVE=false.
   رسومات زاد ثلاثية الأبعاد فقط، بلا صوت جهاز ولا تسجيل ولا توليد صوت. ===== */
(function () {
"use strict";
var LIVE = true, on = LIVE;
try {
  var m = location.search.match(/[?&]zdh=([01])/);
  if (m) sessionStorage.setItem("zdh", m[1]);
  var v = sessionStorage.getItem("zdh");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]zdh=1/.test(location.search); }

/* البيئات: [الصورة، الاسم، الوصف (الصف الثاني)] */
var H = {
  sea: ["x6_sea", "البحر", "ماؤه مالح وأمواجه كثيرة"], farm: ["x6_farm", "المزرعة", "يعتني فيها المزارع بالحيوانات"],
  pond: ["x6_park", "الحديقة والبركة", "فيها ماء عذب وعشب أخضر"], tree: ["1f333", "الشجرة", "عالية ولها أغصان وأوراق"],
  home: ["1f3e0", "البيت", "نعيش فيه مع حيواناتنا الأليفة"]
};
/* الحيوانات: [الصورة، الاسم، بيئته، ما يميّزه (الصفان الثالث والرابع)] — لا يُكرَّر وصف على حيوانين */
var AN = {
  fish: ["1f41f", "السمكة", "sea", "لي خياشيم وزعانف."], whale: ["1f40b", "الحوت", "sea", "أنا أضخم من في البحر، وأتنفس الهواء."],
  dolphin: ["1f42c", "الدلفين", "sea", "أقفز فوق الأمواج، وأتنفس الهواء، وأُعرف بذكائي."], octopus: ["1f419", "الأخطبوط", "sea", "لي ثماني أذرع."],
  crab: ["1f980", "السرطان", "sea", "أمشي على جانبي، ولي مقصّان."],
  cow: ["1f404", "البقرة", "farm", "آكل العشب، ويشرب الناس حليبي، وأقول: موو."], sheep: ["1f411", "الخروف", "farm", "يصنع الناس من صوفي الملابس."],
  rooster: ["1f413", "الديك", "farm", "أصيح مع الفجر."], horse: ["1f434", "الحصان", "farm", "يركبني الناس، وأجري بسرعة."],
  duck: ["1f986", "البطة", "pond", "بين أصابع قدمي غشاء يساعدني على السباحة."], frog: ["1f438", "الضفدع", "pond", "أبدأ حياتي أبا ذنيبة في الماء."],
  butterfly: ["1f98b", "الفراشة", "pond", "كنت يرقة، ثم خرجت من الشرنقة."], ladybug: ["x_ladybug", "الدعسوقة", "pond", "جناحاي أحمران وعليهما نقاط سود."],
  owl: ["1f989", "البومة", "tree", "أرى جيدًا في الليل."], squirrel: ["1f43f", "السنجاب", "tree", "أخزّن الجوز لأيام البرد."],
  koala: ["1f428", "الكوالا", "tree", "آكل أوراق الأوكالبتوس، وأنام كثيرًا."], monkey: ["1f435", "القرد", "tree", "أتعلّق بالأغصان وأقفز بينها."],
  bird: ["1f426", "العصفور", "tree", "أبني عشّي من القش، وأغرّد في الصباح."],
  cat: ["1f431", "القطة", "home", "أموء، وأنظف فروي بلساني."], hamster: ["1f439", "الهامستر", "home", "أملأ خدّي بالحبوب، وأجري في العجلة."]
};
var HS = ["sea", "farm", "pond", "tree", "home"], YOUNG = ["sea", "farm", "pond", "tree"];
var IDS = Object.keys(AN);

/* k: find | pair | two، n: عدد البطاقات، x: حيوان زائد من بيئة غير معروضة، clue: البطاقة وصف حيوان */
var LV = {
  a1: [{ k: "find", n: 2 }, { k: "find", n: 3 }, { k: "find", n: 4 }],
  a2: [{ k: "find", n: 4 }, { k: "pair", n: 2, glow: 1 }, { k: "pair", n: 2 }],
  a3: [{ k: "pair", n: 2 }, { k: "pair", n: 3 }, { k: "pair", n: 3 }],
  a4: [{ k: "pair", n: 3 }, { k: "pair", n: 3, t: "name" }, { k: "pair", n: 4, t: "name" }],
  a5: [{ k: "pair", n: 4, t: "name" }, { k: "pair", n: 4, x: 1, t: "name" }, { k: "two", n: 2, t: "name" }],
  a6: [{ k: "two", n: 2, t: "name" }, { k: "two", n: 3, t: "name" }, { k: "two", n: 3, x: 1, t: "name" }],
  g1: [{ k: "pair", n: 4, t: "name", i: "both" }, { k: "two", n: 3, t: "name", i: "both" }, { k: "two", n: 3, x: 1, t: "name", i: "word" }],
  g2: [{ k: "pair", n: 4, t: "desc", i: "both" }, { k: "two", n: 3, t: "desc", i: "both" }, { k: "two", n: 3, x: 1, t: "desc", i: "word" }],
  g3: [{ k: "pair", n: 3, clue: 1, i: "who" }, { k: "pair", n: 4, clue: 1, i: "who" }, { k: "pair", n: 4, x: 1, clue: 1, i: "who" }],
  g4: [{ k: "pair", n: 4, clue: 1, i: "who" }, { k: "pair", n: 4, x: 1, clue: 1, i: "word" }, { k: "two", n: 3, x: 1, t: "desc", i: "word" }]
};

var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
var of = function (h) { return mix(IDS.filter(function (a) { return AN[a][2] === h; })); };

function deal(lv) {
  if (lv.clue) {
    var all = mix(IDS);
    return { rows: all.slice(0, lv.n).map(function (a) { return [a, [a]]; }), extra: all.slice(lv.n, lv.n + (lv.x || 0)) };
  }
  var hs = mix(lv.n <= 4 && !lv.t ? YOUNG : HS), per = lv.k === "two" ? 2 : 1;
  return {
    rows: hs.slice(0, lv.n).map(function (h) { return [h, of(h).slice(0, per)]; }),
    extra: hs.slice(lv.n, lv.n + (lv.x || 0)).map(function (h) { return of(h)[0]; })
  };
}

var PACK = {
  levels: LV, deal: deal,
  how: function (lv) { return lv.k === "find" ? "المس المكان لتكتشف من يعيش فيه" : lv.clue ? "اسحب الحيوان إلى وصفه" : lv.k === "two" ? "لكل مكان حيوانان" : "أعد كل حيوان إلى بيته"; },
  sentence: function (lv) { return !!lv.clue || lv.t === "desc"; },
  card: function (k, lv) {
    if (lv.clue) return { pic: "", text: AN[k][3], label: AN[k][3] };
    var h = H[k];
    return { pic: h[0], scene: h[0].indexOf("x6_") === 0, label: h[1], text: lv.t === "name" ? h[1] : lv.t === "desc" ? h[2] : "" };
  },
  piece: function (id) { return { pic: AN[id][0], word: AN[id][1] }; }
};

window.ZHome = { pack: PACK, habitats: H, animals: AN };
if (!on || !window.ZMatch || window.ZMATCH_DEMO) return;

var ID = "zm_homes";
(window.ZEXT = window.ZEXT || []).push(function (A) {
  var game = A.D(ID, "🏠", "الحيوانات وبيوتها", "أعد كل حيوان إلى بيته", ["#059669", "#047857"], null);
  game.run = function start(t) {
    if (!A.zl.done) return A.zpick(t, function () { start(t); });
    window.ZMatch.mount(t, {
      pack: PACK, plat: true, stage: window.ZMatch.stage(), level: Math.max(1, Math.min(3, A.zl.l || 1)), base: "../images/zad/", owl: "../images/owl/",
      snd: { ok: A.snd.ok, pop: A.snd.pop },
      progress: function (q, n) { A.X(n, q); },
      end: function (f, n) { A.T(t, f, n, "عرفت أين تعيش الحيوانات!"); }
    });
  };
  A.K.push(game);
  A.ZGI[ID] = "zad/1f42c.webp"; A.ZA1.add(ID); A.ZST.add(ID);
  ["a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"].forEach(function (s) {
    var Z = A.ZCAT[s];
    if (!Z) return;
    var c = Z.cats.filter(function (x) { return x[0] === "zmatch"; })[0];
    if (c) c[4].push(ID);
    else Z.cats.unshift(["zmatch", "اكتشف وطابق مع زاد", "طابق بالسحب أو اللمس", ["zad/1f42c.webp"], [ID]]);
  });
});
})();
