/* ===== «صنّف واكتشف مع زاد» — اللعبة الثانية: الكائنات الحية وغير الحية =====
   المحرّك في sortz.js. المفهوم يتدرّج: حيوان أم شيء، ثم حيّ وغير حيّ مع النبات، ثم صفات الأحياء،
   ثم المنتِج والمستهلِك وأصل الأشياء. الرسوم من مكتبة زاد، دون وجوه على ما ليس حيًّا عند الصغار. */
(function () {
"use strict";
var Z = window.ZSORT;
if (!Z) return;
var P = function (bin, img, say) { return [bin, img, "", say || ""]; };
var W = function (bin, text, img) { return [bin, img || "", text, ""]; };
var at = function (bin, c) { return [bin, c[1], c[2], c[3]]; };
var words = function (bin, list) { return list.map(function (t) { return W(bin, t); }); };

/* حيوانات ونباتات وأشياء (بالبطاقة رقم مجموعتها الافتراضي: ٠ حيوان، ١ شيء، ٢ نبات) */
var cat = P(0, "1f431", "nm.cat"), cow = P(0, "1f404", "nm.cow"), sheep = P(0, "1f411", "nm.sheep"), camel = P(0, "1f42a", "nm.camel"),
    eleph = P(0, "1f418", "nm.elephant"), bird = P(0, "1f426", "nm.bird"), fish = P(0, "1f41f", "nm.fish"), turtle = P(0, "1f422", "nm.turtle"),
    rabbit = P(0, "1f430", "nm.rabbit"), rooster = P(0, "1f413", "nm.rooster"), butter = P(0, "1f98b", "nm.butterfly"), bee = P(0, "1f41d", "nm.bee");
var car = P(1, "1f697", "tn.car"), bus = P(1, "1f68c", "tn.bus"), train = P(1, "1f682", "tn.train"), bike = P(1, "1f6b2", "tn.bike"),
    plane = P(1, "2708", "tn.plane"), ball = P(1, "26bd", "ob.ball"), book = P(1, "i_book", "ob.book"), pencil = P(1, "i_pencil", "ob.pencil"),
    chair = P(1, "i_chair"), bed = P(1, "x_bed"), stone = P(1, "x_stone"), key = P(1, "1f511", "ob.key"), shoes = P(1, "x_shoes", "cl.shoes"),
    bucket = P(1, "x_bucket"), teddy = P(1, "1f9f8", "ob.teddy"), rocket = P(1, "1f680", "tn.rocket");
var tree = P(2, "1f333"), palm = P(2, "1f334"), tulip = P(2, "1f337"), sunfl = P(2, "1f33b"), rose = P(2, "1f339"), sprout = P(2, "1f331"), pot = P(2, "x_flowerpot");

var THING = [{ n: "حيوان", ic: "1f436", c: "mild" }, { n: "شيء", ic: "x_box", c: "cold" }];
var LIFE = [{ n: "كائن حيّ", ic: "1f331", c: "mild" }, { n: "غير حيّ", ic: "x_stone", c: "cold" }];
var KINDS = [{ n: "حيوان", ic: "1f436", c: "warm" }, { n: "غير حيّ", ic: "x_box", c: "cold" }, { n: "نبات", ic: "x_plant", c: "mild" }];
var MADE = [KINDS[0], { n: "طبيعيّ غير حيّ", ic: "x_earth", c: "cold" }, KINDS[2], { n: "صنعه الإنسان", ic: "i_chair", c: "rain" }];
var moon = P(1, "x_fullmoon"), saturn = P(1, "x_saturn");

var FOOD = [{ n: "يصنع غذاءه", ic: "x_plant", c: "mild" }, { n: "يأكل غيره", ic: "1f436", c: "warm" }, { n: "لا يتغذّى", ic: "x_box", c: "cold" }];
var ORIGIN = [{ n: "أصله نبات", ic: "x_plant", c: "mild" }, { n: "أصله حيوان", ic: "1f404", c: "warm" }, { n: "لم يأتِ من كائن حيّ", ic: "x_stone", c: "cold" }];
var CHAIN = [{ n: "مُنتِج", ic: "1f333", c: "mild" }, { n: "آكل نبات", ic: "1f992", c: "warm" }, { n: "آكل لحوم", ic: "1f42f", c: "hot" }, { n: "غير حيّ", ic: "x_stone", c: "cold" }];

var lv = function (g, items, pick, q, why) { return { g: g, items: items, pick: pick, q: q || "", why: why || null }; };
var WHY_LIFE = ["الكائن الحيّ يتغذّى وينمو ويتكاثر.", "غير الحيّ لا يتغذّى ولا ينمو ولا يتكاثر."];

var STAGES = {
  a1: { name: "عمر سنة", read: false, one: true, lv: [
    lv(THING, [cat, car], 2), lv(THING, [cat, cow, car, ball], 4), lv(THING, [sheep, bird, bus, book], 4)] },
  a2: { name: "عمر سنتين", read: false, one: true, lv: [
    lv(THING, [cat, cow, car, ball], 4), lv(THING, [camel, fish, train, shoes], 4), lv(THING, [sheep, rabbit, rooster, chair, plane, ball], 6)] },
  a3: { name: "عمر ٣", read: false, lv: [
    lv(THING, [cat, cow, car, chair], 4), lv(THING, [camel, eleph, bird, bike, book, bed], 6), lv(THING, [fish, butter, turtle, bee, pencil, key, rocket, bucket], 8)] },
  a4: { name: "عمر ٤", read: false, lv: [
    lv(LIFE, [cat, at(0, tree), car, ball], 4), lv(LIFE, [camel, at(0, palm), at(0, tulip), train, book, chair], 6),
    lv(LIFE, [bee, fish, at(0, sunfl), at(0, pot), bus, bed, key, shoes], 8)] },
  a5: { name: "عمر ٥", read: true, lv: [
    lv(LIFE, [cow, rooster, at(0, palm), plane, pencil, bucket], 6, "حيّ أم غير حيّ؟", WHY_LIFE),
    lv([KINDS[0], { n: "نبات", ic: "x_plant", c: "mild" }], [eleph, turtle, butter, at(1, tree), at(1, rose), at(1, sunfl)], 6, "حيوان أم نبات؟"),
    lv(KINDS, [camel, fish, bee, palm, tulip, rose, book, bike, stone], 9, "حيوان أم نبات أم غير حيّ؟")] },
  a6: { name: "عمر ٦", read: true, lv: [
    lv(KINDS, [rabbit, butter, tree, sunfl, chair, car], 6, "ثلاث مجموعات: أين يذهب كلٌّ؟"),
    lv(KINDS, [turtle, bee, rooster, sprout, pot, palm, teddy, rocket, train], 9, "انتبه: ليس كل ما له وجه حيًّا", ["الحيوان يأكل ويتحرّك وينمو.", "الدمية والقطار لا يأكلان ولا ينموان.", "النبات ينمو ولا ينتقل من مكانه."]),
    lv(MADE, [camel, bird, tree, rose, stone, moon, saturn, at(3, chair), at(3, key)], 9, "هل هو من الطبيعة أم صنعه الإنسان؟")] },
  g1: { name: "الصف الأول", read: true, lv: [
    lv(LIFE, [W(0, "قِطّة", "1f431"), W(0, "نَخْلة", "1f334"), W(0, "سَمَكة", "1f41f"), W(1, "كُرة", "26bd"), W(1, "كُرْسيّ", "i_chair"), W(1, "حَجَر", "x_stone")], 6, "اقرأ الكلمة وصنّفها", WHY_LIFE),
    lv(LIFE, words(0, ["جَمَل", "عُصْفور", "شَجَرة", "وَرْدة"]).concat(words(1, ["قَلَم", "باب", "سَيّارة", "كِتاب"])), 8, "اقرأ الكلمة دون صورة", WHY_LIFE),
    lv(LIFE, words(0, ["يَأْكُل", "يَنْمو", "يَشْرَبُ الماء"]).concat(words(1, ["لا يَأْكُل", "لا يَنْمو", "لا يَشْرَب"])), 6, "لمن هذه الصفة؟")] },
  g2: { name: "الصف الثاني", read: true, lv: [
    lv(LIFE, words(0, ["يَتَنَفَّس", "يَنْمو", "يَتَكاثَر", "يَحْتاجُ إلى الغِذاء"]).concat(words(1, ["لا يَتَنَفَّس", "لا يَنْمو", "لا يَتَكاثَر", "يُصْنَعُ في المَصْنَع"])), 8, "صفات الحيّ وغير الحيّ", WHY_LIFE),
    lv(KINDS, words(0, ["جَمَل", "نَحْلة", "سُلَحْفاة"]).concat(words(1, ["حَجَر", "سَيّارة", "كِتاب"]), words(2, ["نَخْلة", "وَرْدة", "شَجَرة"])), 9, "حيوان أم نبات أم غير حيّ؟"),
    lv([LIFE[0], LIFE[1]], [W(0, "بَذْرة تُزْرَع"), W(0, "صوصٌ خرج من البيضة"), W(0, "فِطْر"), W(0, "نَمْلة"), W(1, "نار"), W(1, "غَيْمة"), W(1, "ماء"), W(1, "روبوت")], 8, "فكّر: الحركة وحدها لا تعني الحياة", WHY_LIFE)] },
  g3: { name: "الصف الثالث", read: true, lv: [
    lv([FOOD[0], FOOD[1]], [W(0, "نَخْلة", "1f334"), W(0, "دَوّار الشمس", "1f33b"), W(0, "وَرْدة", "1f339"), W(1, "خروف", "1f411"), W(1, "أسد", "1f981"), W(1, "نحلة", "1f41d")], 6, "كيف يحصل على غذائه؟", ["النبات يصنع غذاءه من ضوء الشمس.", "الحيوان يأكل نباتًا أو حيوانًا."]),
    lv(FOOD, [W(0, "شجرة", "1f333"), W(0, "شتلة", "1f331"), W(1, "جمل", "1f42a"), W(1, "سلحفاة", "1f422"), W(2, "حجر", "x_stone"), W(2, "دراجة", "1f6b2"), W(2, "مفتاح", "1f511"), W(0, "توليب", "1f337"), W(1, "أرنب", "1f430")], 9, "كيف يحصل على غذائه؟"),
    lv(FOOD, words(0, ["يصنع غذاءه من ضوء الشمس", "يمتصّ الماء بجذوره", "أوراقه تصنع الغذاء"]).concat(words(1, ["يرعى العشب", "يصطاد ليأكل", "يبحث عن طعامه"]), words(2, ["يتحرّك بالوقود ولا ينمو", "يبقى كما صنعناه"])), 8, "صف من هذا؟")] },
  g4: { name: "الصف الرابع", read: true, lv: [
    lv(ORIGIN, [W(0, "خبز", "1f35e"), W(0, "ورقة كتابة", "x_paper"), W(0, "تفاحة", "1f34e"), W(1, "حليب", "1f95b"), W(1, "عسل", "1f36f"), W(1, "قبعة صوف", "x_woolhat"), W(2, "حجر", "x_stone"), W(2, "علبة معدنية", "x_can"), W(2, "مفتاح", "1f511")], 9, "من أين أتى؟", ["مصدره نبات.", "مصدره حيوان.", "مصدره الأرض أو المعادن."]),
    lv(CHAIN.slice(0, 3), [W(0, "نخلة", "1f334"), W(0, "شتلة", "1f331"), W(0, "دَوّار الشمس", "1f33b"), W(1, "خروف", "1f411"), W(1, "جمل", "1f42a"), W(1, "أرنب", "1f430"), W(2, "أسد", "1f981"), W(2, "ذئب", "1f43a"), W(2, "تمساح", "1f40a")], 9, "موقعه في السلسلة الغذائية", ["المنتِج يصنع غذاءه.", "آكل النبات يتغذّى على النبات.", "آكل اللحوم يتغذّى على الحيوانات."]),
    lv(CHAIN, words(0, ["طحالب", "عشب", "قمح"]).concat(words(1, ["زرافة", "غزال"]), words(2, ["نسر", "قرش"]), words(3, ["الشمس", "الماء", "التربة الجافة"])), 9, "انتبه: ما تحتاجه الأحياء قد يكون غير حيّ")] }
};

Z.LIFE = STAGES;
Z.register({ id: "zs_life", ic: "🌱", title: "حيّ أم غير حيّ؟", img: "1f331", colors: "linear-gradient(135deg,#22C55E,#0284C7)", stages: STAGES, q: "حيّ أم غير حيّ؟", done: "صنّفت الكائنات الحية وغير الحية!" });
})();
