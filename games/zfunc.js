/* ===== «اكتشف وطابق مع زاد» — اللعبة الرابعة: «الأشياء ووظائفها». تستعمل محرّك zmatch.js نفسه.
   معاينة مخفية: games/?zdo=1 تظهرها في متصفح واحد و?zdo=0 تخفيها. لا يتغيّر شيء عند الزوار (LIVE=false).
   رسومات زاد ثلاثية الأبعاد فقط، بلا صوت جهاز ولا تسجيل ولا توليد صوت. ===== */
(function () {
"use strict";
var LIVE = false, on = LIVE;
try {
  var m = location.search.match(/[?&]zdo=([01])/);
  if (m) sessionStorage.setItem("zdo", m[1]);
  var v = sessionStorage.getItem("zdo");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]zdo=1/.test(location.search); }

/* الشيء: [صورته، اسمه، ما يقترن به (للصغار)، اسم المقترن، وظيفته (الصف الثاني)، موقف يحتاج إليه (الثالث والرابع)] */
var O = {
  key: ["1f511", "المفتاح", "1f6aa", "الباب", "نفتح به القفل", "عاد سالم إلى البيت فوجد الباب مقفلًا."],
  hammer: ["x_hammer", "المطرقة", "x_nail", "المسمار", "ندقّ بها المسمار", "يريد أبي أن يثبّت لوحة على الجدار."],
  pencil: ["270f", "قلم الرصاص", "x_paper", "الورقة", "نكتب به، ونمحو ما كتبنا", "تريد مريم أن تكتب واجبها، وقد تحتاج إلى المحو."],
  brush: ["1f58c", "الفرشاة", "1f3a8", "الألوان", "نلوّن بها رسومنا", "رسمنا بحرًا كبيرًا ونريد أن ندهنه بالأزرق."],
  wcan: ["x_wcan", "مِرشّة الماء", "x_flowerpot", "الزهرة", "نسقي بها الزرع", "جفّ تراب الزهرة وذبلت أوراقها."],
  tbrush: ["1faa5", "فرشاة الأسنان", "1f9b7", "السنّ", "ننظّف بها أسناننا", "انتهى العشاء وحان وقت النوم، وفي الفم بقايا طعام."],
  umbrella: ["x_umbrella", "المظلّة", "1f327", "المطر", "تحمينا من البلل", "الغيوم سوداء ونريد الخروج دون أن نبتلّ."],
  glasses: ["x_sunglasses", "النظّارة الشمسية", "2600", "الشمس", "تحمي أعيننا من الضوء القوي", "الضوء في الخارج قويّ ويؤذي العينين."],
  mittens: ["x_mittens", "القفّازان", "x_hand", "اليد", "يدفئان أيدينا", "الجو بارد جدًا وأصابعنا ترتجف."],
  socks: ["x_socks", "الجوربان", "x_foot", "القدم", "نلبسهما تحت الحذاء", "يريد خالد أن يلبس حذاءه، فماذا يلبس قبله؟"],
  pot: ["x_pot", "القِدر", "x_soup", "الحساء", "نطبخ فيه الطعام", "تريد أمي أن تطبخ حساءً للعائلة."],
  glass: ["1f50d", "العدسة المكبّرة", "x_ladybug", "الدعسوقة", "تكبّر الأشياء الصغيرة", "نريد أن نعدّ النقاط على حشرة صغيرة جدًا."],
  scope: ["1f52d", "المنظار الفلكي", "x_fullmoon", "القمر", "نرى به أجرام السماء البعيدة", "يريد يوسف أن يرى فوهات القمر."],
  bed: ["x_bed", "السرير", "x_sleep", "النوم", "ننام عليه", "تعب ناصر بعد يوم طويل ويريد أن يستريح ليلًا."],
  soap: ["1f9fc", "الصابون", "1fae7", "الرغوة", "نغسل به أيدينا", "لعبنا بالتراب ونريد أن نأكل."],
  ruler: ["1f4cf", "المسطرة", "", "", "نقيس بها الطول", "نريد أن نعرف طول القلم، وأن نرسم خطًا مستقيمًا."],
  scissors: ["x_scissors", "المقصّ", "", "", "نقصّ به الورق", "نريد أن نصنع من الورقة شكل قلب."],
  alarm: ["23f0", "المنبّه", "", "", "يوقظنا في الوقت", "لا تريد سارة أن تتأخر عن المدرسة غدًا."],
  compass: ["1f9ed", "البوصلة", "", "", "تدلّنا على الاتجاهات", "تاه الكشّافة ويريدون معرفة جهة الشمال."],
  bag: ["1f392", "الحقيبة", "", "", "نحمل فيها كتبنا", "عندنا كتب ودفاتر ونريد أن نأخذها إلى المدرسة."],
  lamp: ["1f4a1", "المصباح", "", "", "يضيء المكان", "حلّ الظلام ولا نرى ما في الغرفة."],
  cart: ["1f6d2", "عربة التسوّق", "", "", "ندفعها وفيها المشتريات", "اشترينا أغراضًا ثقيلة كثيرة من المتجر."]
};
var IDS = Object.keys(O);
var PAIRED = IDS.filter(function (k) { return O[k][2]; });
var YOUNG = ["key", "hammer", "pencil", "wcan", "tbrush", "umbrella", "socks", "bed"];
/* لا يجتمعان في جولة: لكليهما الجواب نفسه تقريبًا */
var CLASH = [["pencil", "brush"], ["socks", "mittens"]];

/* k: find | pair، n: عدد البطاقات، x: أشياء زائدة، pool: young | paired | all، t: ما على البطاقة، i: ما على القطعة */
var LV = {
  a1: [{ k: "find", n: 2, pool: "young" }, { k: "find", n: 3, pool: "young" }, { k: "find", n: 4, pool: "young" }],
  a2: [{ k: "find", n: 4, pool: "young" }, { k: "pair", n: 2, glow: 1, pool: "young" }, { k: "pair", n: 2, pool: "young" }],
  a3: [{ k: "pair", n: 2, pool: "young" }, { k: "pair", n: 3, pool: "young" }, { k: "pair", n: 3, pool: "paired" }],
  a4: [{ k: "pair", n: 3, pool: "paired" }, { k: "pair", n: 3, pool: "paired", t: "name" }, { k: "pair", n: 4, pool: "paired", t: "name" }],
  a5: [{ k: "pair", n: 4, pool: "paired", t: "name" }, { k: "pair", n: 4, x: 1, pool: "paired", t: "name" }, { k: "pair", n: 3, pool: "all", t: "use", i: "both" }],
  a6: [{ k: "pair", n: 4, x: 1, pool: "paired", t: "name" }, { k: "pair", n: 3, pool: "all", t: "use", i: "both" }, { k: "pair", n: 4, x: 1, pool: "all", t: "use", i: "both" }],
  g1: [{ k: "pair", n: 4, pool: "paired", t: "name", i: "both" }, { k: "pair", n: 3, pool: "all", t: "use", i: "both" }, { k: "pair", n: 4, x: 1, pool: "all", t: "use", i: "word" }],
  g2: [{ k: "pair", n: 4, pool: "all", t: "use", i: "both" }, { k: "pair", n: 4, x: 1, pool: "all", t: "use", i: "word" }, { k: "pair", n: 3, pool: "all", t: "sit", i: "both" }],
  g3: [{ k: "pair", n: 3, pool: "all", t: "sit", i: "both" }, { k: "pair", n: 4, pool: "all", t: "sit", i: "both" }, { k: "pair", n: 4, x: 1, pool: "all", t: "sit", i: "word" }],
  g4: [{ k: "pair", n: 4, pool: "all", t: "sit", i: "word" }, { k: "pair", n: 4, x: 1, pool: "all", t: "sit", i: "word" }, { k: "pair", n: 4, x: 2, pool: "all", t: "sit", i: "word" }]
};

var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
function deal(lv) {
  var pool = lv.pool === "young" ? YOUNG : lv.pool === "paired" ? PAIRED : IDS, got = [];
  mix(pool).forEach(function (k) {
    if (got.length >= lv.n + (lv.x || 0)) return;
    if (CLASH.some(function (c) { return c.indexOf(k) >= 0 && c.some(function (o) { return got.indexOf(o) >= 0; }); })) return;
    got.push(k);
  });
  return { rows: got.slice(0, lv.n).map(function (k) { return [k, [k]]; }), extra: got.slice(lv.n) };
}

var PACK = {
  levels: LV, deal: deal,
  how: function (lv) { return lv.k === "find" ? "المس الشيء لتكتشف أين نستعمله" : lv.t === "use" ? "ضع كل شيء عند وظيفته" : lv.t === "sit" ? "اقرأ الموقف واختر ما نحتاج إليه" : "طابق كل شيء مع ما يناسبه"; },
  sentence: function (lv) { return lv.t === "use" || lv.t === "sit"; },
  card: function (k, lv) {
    var o = O[k];
    if (lv.k === "find") return { pic: o[0], label: o[1], text: "" };
    if (lv.t === "use") return { pic: "", label: o[4], text: o[4] };
    if (lv.t === "sit") return { pic: "", label: o[5], text: o[5] };
    return { pic: o[2], label: o[3], text: lv.t === "name" ? o[3] : "" };
  },
  piece: function (id, lv) {
    var o = O[id];
    return lv.k === "find" ? { pic: o[2], word: o[1] + ": " + o[4] } : { pic: o[0], word: o[1] };
  }
};

window.ZFunc = { pack: PACK, objects: O };
if (!on || !window.ZMatch || window.ZMATCH_DEMO) return;

var ID = "zm_func";
(window.ZEXT = window.ZEXT || []).push(function (A) {
  var game = A.D(ID, "🔑", "الأشياء ووظائفها", "لماذا نستعمل كل شيء؟", ["#2563EB", "#1D4ED8"], null);
  game.run = function start(t) {
    if (!A.zl.done) return A.zpick(t, function () { start(t); });
    window.ZMatch.mount(t, {
      pack: PACK, plat: true, stage: window.ZMatch.stage(), level: Math.max(1, Math.min(3, A.zl.l || 1)), base: "../images/zad/", owl: "../images/owl/",
      snd: { ok: A.snd.ok, pop: A.snd.pop },
      progress: function (q, n) { A.X(n, q); },
      end: function (f, n) { A.T(t, f, n, "عرفت لماذا نستعمل الأشياء!"); }
    });
  };
  A.K.push(game);
  A.ZGI[ID] = "zad/1f511.webp"; A.ZA1.add(ID); A.ZST.add(ID);
  ["a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"].forEach(function (s) {
    var Z = A.ZCAT[s];
    if (!Z) return;
    var c = Z.cats.filter(function (x) { return x[0] === "zmatch"; })[0];
    if (c) c[4].push(ID);
    else Z.cats.unshift(["zmatch", "اكتشف وطابق مع زاد", "طابق بالسحب أو اللمس", ["zad/1f511.webp"], [ID]]);
  });
});
})();
