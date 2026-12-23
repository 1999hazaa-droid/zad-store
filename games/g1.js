/* ===== زاد — خمس ألعاب للصف الأول فقط: أبطال القراءة، تحدي العمليات، صياد الأخطاء، مغامرة العلوم، مهمة المستكشف.
   معاينة قبل النشر: ?zg1=1 (و ?zg1=0 يطفئها). لا تغيّر شيئًا للزوار وهي مطفأة.
   المحتوى في DATA، وتعدّله لوحة التحكم (جدول game_content) عبر manage/g1adm.js. التسجيل بخطّاف واحد ZADG1 من games.js ===== */
(function () {
"use strict";
var LIVE = false;
var ON = (function () {
  try {
    var q = new URLSearchParams(location.search).get("zg1");
    if (q !== null) sessionStorage.setItem("zg1", q);
    var v = sessionStorage.getItem("zg1");
    return LIVE ? v !== "0" : v === "1";
  } catch (e) { return /[?&]zg1=1/.test(location.search) || LIVE; }
})();

/* ---------- المحتوى (كل صف كائن؛ المفتاح: اللعبة + الجزء + المستوى) ---------- */
var R = function (keys, rows) { return rows.map(function (r) { var o = {}; keys.split(" ").forEach(function (k, i) { o[k] = r[i]; }); return o; }); };
var DATA = {
/* أبطال القراءة — ١) هل الجملة تطابق الصورة؟ */
rt: R("text pic pic2 ok why", [
  ["هٰذَا قِطٌّ.", "1f431", "", 1, "الصورة صورة قطّ."],
  ["هٰذِهِ سَمَكَةٌ.", "1f426", "", 0, "هذا عصفور، وليس سمكة."],
  ["هٰذِهِ شَجَرَةٌ.", "1f333", "", 1, "الصورة صورة شجرة."],
  ["الوَلَدُ يَقْرَأُ كِتَابًا.", "1f9d2", "1f4d6", 1, "مع الولد كتاب يقرؤه."],
  ["الأَرْنَبُ يَأْكُلُ جَزَرَةً.", "1f430", "1f34e", 0, "هذه تفاحة، وليست جزرة."],
  ["القِطَّةُ تَشْرَبُ الحَلِيبَ.", "1f431", "1f95b", 1, "مع القطة كأس حليب."],
  ["القَمَرُ فِي السَّمَاءِ.", "2600", "", 0, "هذه الشمس، وليست القمر."],
  ["مَعَ البِنْتِ بَالُونٌ.", "1f9d2", "1f388", 1, "في الصورة بالون."],
  ["هٰذِهِ سَيَّارَةٌ.", "1f682", "", 0, "هذا قطار، وليس سيارة."],
  ["البَطَّةُ عِنْدَ المَاءِ.", "1f986", "1f4a7", 1, "البطة والماء في الصورة."]
]),
/* ٢) الجواب كلمة من داخل الجملة */
rw: R("text q ans pic", [
  ["ذَهَبَ سَالِمٌ إِلَى المَدْرَسَةِ.", "أَيْنَ ذَهَبَ سَالِمٌ؟", "المَدْرَسَةِ", "1f392"],
  ["أَكَلَتْ مَرْيَمُ تُفَّاحَةً حَمْرَاءَ.", "مَاذَا أَكَلَتْ مَرْيَمُ؟", "تُفَّاحَةً", "1f34e"],
  ["نَامَ القِطُّ تَحْتَ الكُرْسِيِّ.", "مَنِ الَّذِي نَامَ؟", "القِطُّ", "1f431"],
  ["يَلْعَبُ أَحْمَدُ بِالكُرَةِ.", "مَنِ الَّذِي يَلْعَبُ؟", "أَحْمَدُ", "26bd"],
  ["زَرَعَ جَدِّي نَخْلَةً فِي المَزْرَعَةِ.", "مَاذَا زَرَعَ جَدِّي؟", "نَخْلَةً", "1f334"],
  ["تَطِيرُ الفَرَاشَةُ فَوْقَ الزَّهْرَةِ.", "فَوْقَ مَاذَا تَطِيرُ الفَرَاشَةُ؟", "الزَّهْرَةِ", "1f98b"],
  ["شَرِبَتْ هِنْدُ الحَلِيبَ صَبَاحًا.", "مَتَى شَرِبَتْ هِنْدُ الحَلِيبَ؟", "صَبَاحًا", "1f95b"],
  ["قَرَأَتْ لَيْلَى قِصَّةً قَصِيرَةً.", "مَاذَا قَرَأَتْ لَيْلَى؟", "قِصَّةً", "1f4d6"]
]),
/* ٣) قصة قصيرة: اضغط الجملة التي فيها الجواب (a = رقم الجملة) */
rs: R("pic s1 s2 s3 q1 a1 q2 a2", [
  ["1f431", "عِنْدَ نُورَةَ قِطَّةٌ صَغِيرَةٌ.", "لَوْنُ القِطَّةِ أَبْيَضُ.", "تُحِبُّ القِطَّةُ شُرْبَ الحَلِيبِ.", "مَا لَوْنُ القِطَّةِ؟", 2, "مَاذَا تُحِبُّ القِطَّةُ؟", 3],
  ["x6_sea", "خَرَجَ خَالِدٌ مَعَ أَبِيهِ إِلَى البَحْرِ.", "جَمَعَ خَالِدٌ الأَصْدَافَ.", "عَادَا إِلَى البَيْتِ عِنْدَ المَغْرِبِ.", "مَاذَا جَمَعَ خَالِدٌ؟", 2, "مَتَى عَادَا إِلَى البَيْتِ؟", 3],
  ["1f331", "زَرَعَتْ سَلْمَى بَذْرَةً فِي الأَصِيصِ.", "سَقَتْهَا بِالمَاءِ كُلَّ يَوْمٍ.", "بَعْدَ أَيَّامٍ ظَهَرَتْ نَبْتَةٌ خَضْرَاءُ.", "أَيْنَ زَرَعَتْ سَلْمَى البَذْرَةَ؟", 1, "مَاذَا ظَهَرَ بَعْدَ أَيَّامٍ؟", 3],
  ["1f68c", "اِسْتَيْقَظَ مَاجِدٌ مُبَكِّرًا.", "غَسَلَ وَجْهَهُ وَأَسْنَانَهُ.", "رَكِبَ الحَافِلَةَ إِلَى المَدْرَسَةِ.", "مَاذَا غَسَلَ مَاجِدٌ؟", 2, "كَيْفَ ذَهَبَ إِلَى المَدْرَسَةِ؟", 3]
]),
/* تحدي العمليات: أكبر عدد لكل مستوى، وصورة ركّاب الحافلة */
om: R("n", [[10], [15], [20]]),
ob: R("name pic", [["أطفال", "1f9d2"], ["أرانب", "1f430"], ["قطط", "1f431"], ["دببة", "1f9f8"]]),
/* صياد الأخطاء: bad = الكلمة المكتوبة خطأ داخل الجملة، good = صوابها، other = خيار خاطئ آخر */
s1: R("text bad good other why", [
  ["هذه مدرسه كبيرة", "مدرسه", "مدرسة", "مدرست", "في آخر الكلمة تاء مربوطة (ة) بنقطتين، ننطقها تاءً عند الوصل."],
  ["القطه تشرب الحليب", "القطه", "القطة", "القطت", "كلمة القطة تنتهي بتاء مربوطة (ة) لا بهاء."],
  ["فتح أبي البب", "البب", "الباب", "البوب", "نسمع مدًّا طويلًا بالألف، فنكتب الألف: باب."],
  ["العصفر فوق الشجرة", "العصفر", "العصفور", "العصفار", "نسمع مدًّا بالواو: عصفور."],
  ["المفتح على الطاولة", "المفتح", "المفتاح", "المفتوح", "نسمع مدًّا بالألف بعد التاء: مفتاح."],
  ["التفاحة لذذة", "لذذة", "لذيذة", "لذاذة", "نسمع مدًّا بالياء: لذيذة."],
  ["السمكه في الماء", "السمكه", "السمكة", "السمكت", "كلمة السمكة تنتهي بتاء مربوطة (ة)."]
]),
s2: R("text bad good other why", [
  ["اكل سامي الموز", "اكل", "أكل", "إكل", "الهمزة المفتوحة في أول الكلمة تُكتب فوق الألف: أ."],
  ["اشمس ساطعة", "اشمس", "الشمس", "أشمس", "اللام الشمسية تُكتب ولا تُنطق: الشمس."],
  ["امي تطبخ الطعام", "امي", "أمي", "إمي", "الهمزة المضمومة تُكتب فوق الألف: أُمي."],
  ["هذا ابريق الماء", "ابريق", "إبريق", "أبريق", "الهمزة المكسورة تُكتب تحت الألف: إ."],
  ["انجوم تلمع ليلا", "انجوم", "النجوم", "أنجوم", "اللام الشمسية لا ننطقها لكننا نكتبها: النجوم."],
  ["رأيت اسدا كبيرا", "اسدا", "أسدا", "إسدا", "أسد يبدأ بهمزة مفتوحة فوق الألف."],
  ["اتمر حلو المذاق", "اتمر", "التمر", "أتمر", "التاء حرف شمسي: نكتب ال ولا ننطق اللام."]
]),
s3: R("text bad good other why", [
  ["القلم علي المكتب", "علي", "على", "علا", "حرف الجر «على» ينتهي بألف مقصورة (ى) بلا نقطتين."],
  ["ذهب الولد الي البيت", "الي", "إلى", "إلي", "«إلى» همزتها تحت الألف وآخرها ى بلا نقطتين."],
  ["السقر يطير عاليا", "السقر", "الصقر", "الزقر", "نسمع صوت الصاد المفخّم: صقر."],
  ["التائر في العش", "التائر", "الطائر", "الدائر", "نسمع صوت الطاء المفخّم: طائر."],
  ["الزباب حشرة صغيرة", "الزباب", "الذباب", "الضباب", "الذال يخرج معها طرف اللسان: ذباب."],
  ["الدفدع يقفز", "الدفدع", "الضفدع", "الظفدع", "ضفدع تبدأ بالضاد."],
  ["الضل تحت الشجرة", "الضل", "الظل", "الدل", "ظلّ الشجرة يُكتب بالظاء."]
]),
/* مغامرة العلوم */
l1: R("name pic alive", [["قطة", "1f431", 1], ["شجرة", "1f333", 1], ["سمكة", "1f41f", 1], ["كرة", "26bd", 0], ["حجر", "x_stone", 0], ["كتاب", "1f4d6", 0]]),
l2: R("name pic alive", [["وردة", "1f339", 1], ["عصفور", "1f426", 1], ["نحلة", "1f41d", 1], ["سلحفاة", "1f422", 1], ["سيارة", "1f697", 0], ["دمية دب", "1f9f8", 0], ["قلم", "270f", 0], ["بالون", "1f388", 0]]),
l3: R("name pic alive", [["نخلة", "1f334", 1], ["يرقة", "x_caterpillar", 1], ["فراشة", "1f98b", 1], ["ضفدع", "1f438", 1], ["غيمة", "2601", 0], ["قطار", "1f682", 0], ["صاروخ", "1f680", 0], ["رجل ثلج", "x_snowman", 0]]),
pj: R("q part why", [
  ["أيّ جزء يشرب الماء من التربة؟", "root", "الجذر يمتص الماء من التربة."],
  ["أيّ جزء يرفع الأوراق وينقل إليها الماء؟", "stem", "الساق تحمل النبات وتنقل الماء."],
  ["أيّ جزء يصنع غذاء النبات من ضوء الشمس؟", "leaf", "الورقة تصنع الغذاء بضوء الشمس."],
  ["أيّ جزء تخرج منه الثمار والبذور؟", "flower", "من الزهرة تتكوّن الثمرة والبذور."],
  ["أيّ جزء يثبّت النبات في الأرض؟", "root", "الجذور تثبّت النبات فلا يقع."]
]),
se: R("text pic senses why", [
  ["الطبل صوته عالٍ.", "1f941", "سمع", "نسمع الأصوات بالأذن."],
  ["للعطر رائحة طيبة.", "1f338", "شم", "نشم الروائح بالأنف."],
  ["العسل طعمه حلو.", "1f36f", "ذوق", "نتذوق الطعم باللسان."],
  ["الجرس ذهبي ويرنّ.", "i_bell", "بصر سمع", "نرى اللون بالعين ونسمع الرنين بالأذن."],
  ["الوردة حمراء ورائحتها جميلة.", "1f339", "بصر شم", "نرى اللون بالعين ونشم الرائحة بالأنف."],
  ["الليمون أصفر وطعمه حامض.", "1f34b", "بصر ذوق", "نرى اللون بالعين ونتذوق الحموضة باللسان."],
  ["القطة فروها ناعم وصوتها مواء.", "1f431", "لمس سمع", "نلمس الفرو باليد ونسمع المواء بالأذن."],
  ["الخبز ساخن ورائحته شهية.", "1f35e", "لمس شم", "نحس السخونة بالجلد ونشم الرائحة بالأنف."]
]),
en: R("name pic tool toolpic why", [
  ["صنبور مفتوح", "x_water", "أغلقه بيدي", "x_hand", "إغلاق الصنبور يحفظ الماء."],
  ["قشر موز على الأرض", "x_peel", "حاوية بقايا الطعام", "x_foodbin", "المكان النظيف آمن وصحي."],
  ["نبتة عطشانة", "1f331", "إبريق السقي", "x_wcan", "النبات يحتاج إلى الماء ليعيش."],
  ["ورق مرمي", "x_paper", "حاوية التدوير", "x_recbin", "تدوير الورق يحمي الأشجار."]
]),
/* مهمة المستكشف */
qp: R("lv seq at wrong", [
  [1, "1 2 3 4 5", 4, 9], [1, "4 5 6 7 8", 3, 2], [1, "2 4 6 8 10", 3, 5],
  [2, "2 4 6 8 10", 4, 9], [2, "5 10 15 20 25", 3, 12], [2, "9 10 11 12 13", 4, 21],
  [3, "20 18 16 14 12", 3, 15], [3, "3 6 9 12 15", 4, 11], [3, "10 9 8 7 6", 2, 4]
]),
qd: R("word at pic", [
  ["بطة", 1, "1f986"], ["تفاحة", 1, "1f34e"], ["ثعلب", 1, "1f98a"], ["نحلة", 1, "1f41d"], ["جمل", 1, "1f42a"], ["خروف", 1, "1f411"],
  ["ذئب", 1, "1f43a"], ["زرافة", 1, "1f992"], ["شمس", 1, "2600"], ["غيمة", 1, "2601"], ["فيل", 1, "1f418"], ["قمر", 1, "1f319"]
]),
qc: R("n1 p1 n2 p2 n3 p3 why", [
  ["عشب", "1f33f", "أرنب", "1f430", "ثعلب", "1f98a", "الأرنب يأكل العشب، والثعلب يأكل الأرنب."],
  ["ورقة", "x_leaf", "يرقة", "x_caterpillar", "عصفور", "1f426", "اليرقة تأكل الورقة، والعصفور يأكل اليرقة."],
  ["عشب", "1f33f", "خروف", "1f411", "ذئب", "1f43a", "الخروف يأكل العشب، والذئب يأكل الخروف."],
  ["قمح", "1f33e", "فأر", "1f42d", "بومة", "1f989", "الفأر يأكل القمح، والبومة تأكل الفأر."]
]),
ql: R("lv name n", [[1, "القلم", 4], [1, "الشريط", 3], [1, "الدودة", 5], [2, "القلم", 7], [2, "الشريط", 6], [2, "الدودة", 8], [3, "القلم", 10], [3, "الشريط", 9], [3, "الدودة", 7]])
};

/* ---------- حقول التعديل لكل قائمة (تستعملها لوحة التحكم)، والحد الأدنى لعدد الصفوف ---------- */
var F = {
  t: function (k, l) { return { k: k, l: l, type: "text" }; },
  p: function (k, l) { return { k: k, l: l, type: "pic" }; },
  n: function (k, l, min, max) { return { k: k, l: l, type: "num", min: min, max: max }; }
};
var spellF = [F.t("text", "الجملة كما تظهر (فيها كلمة خطأ)"), F.t("bad", "الكلمة الخطأ"), F.t("good", "الكلمة الصحيحة"), F.t("other", "خيار خاطئ آخر"), F.t("why", "الشرح")];
var liveF = [F.t("name", "الاسم"), F.p("pic", "الصورة"), { k: "alive", l: "كائن حي", type: "bool" }];
var LISTS = {
  rt: { l: "الجملة والصورة (صح أم خطأ)", min: 4, f: [F.t("text", "الجملة"), F.p("pic", "الصورة"), { k: "pic2", l: "صورة ثانية (اختياري)", type: "pic", opt: true }, { k: "ok", l: "الجملة تطابق الصورة", type: "bool" }, F.t("why", "الشرح")] },
  rw: { l: "الجواب من داخل الجملة", min: 3, f: [F.t("text", "الجملة"), F.t("q", "السؤال"), F.t("ans", "كلمة الجواب كما هي في الجملة"), F.p("pic", "الصورة")] },
  rs: { l: "القصص القصيرة", min: 2, f: [F.p("pic", "الصورة"), F.t("s1", "الجملة ١"), F.t("s2", "الجملة ٢"), F.t("s3", "الجملة ٣"), F.t("q1", "السؤال الأول"), F.n("a1", "رقم جملة جوابه", 1, 3), F.t("q2", "السؤال الثاني"), F.n("a2", "رقم جملة جوابه", 1, 3)] },
  om: { l: "أكبر عدد في كل مستوى (سهل ثم متوسط ثم أصعب)", min: 3, fixed: true, f: [F.n("n", "العدد", 6, 20)] },
  ob: { l: "ركّاب الحافلة", min: 1, f: [F.t("name", "الاسم (جمع)"), F.p("pic", "الصورة")] },
  s1: { l: "أخطاء المستوى السهل", min: 4, f: spellF },
  s2: { l: "أخطاء المستوى المتوسط", min: 4, f: spellF },
  s3: { l: "أخطاء المستوى الأصعب", min: 4, f: spellF },
  l1: { l: "حيّ أم لا — سهل", min: 4, f: liveF },
  l2: { l: "حيّ أم لا — متوسط", min: 4, f: liveF },
  l3: { l: "حيّ أم لا — أصعب", min: 4, f: liveF },
  pj: { l: "وظائف أجزاء النبات", min: 3, f: [F.t("q", "السؤال"), { k: "part", l: "الجزء", type: "sel", opts: [["root", "الجذر"], ["stem", "الساق"], ["leaf", "الورقة"], ["flower", "الزهرة"]] }, F.t("why", "الشرح")] },
  se: { l: "الحواس", min: 4, f: [F.t("text", "الموقف"), F.p("pic", "الصورة"), F.t("senses", "الحواس (بصر سمع شم ذوق لمس)"), F.t("why", "الشرح")] },
  en: { l: "أنقذ الحديقة", min: 4, f: [F.t("name", "المشكلة"), F.p("pic", "صورتها"), F.t("tool", "الحل"), F.p("toolpic", "صورة الحل"), F.t("why", "الشرح")] },
  qp: { l: "أنماط الأعداد", min: 6, f: [F.n("lv", "المستوى", 1, 3), F.t("seq", "النمط الصحيح (خمسة أعداد بينها مسافة)"), F.n("at", "موضع العدد الدخيل", 1, 5), F.n("wrong", "العدد الدخيل", 0, 100)] },
  qd: { l: "كلمات النقاط", min: 4, f: [F.t("word", "الكلمة"), F.n("at", "رقم الحرف المنقوط", 1, 8), F.p("pic", "الصورة")] },
  qc: { l: "السلاسل الغذائية", min: 2, f: [F.t("n1", "الأول (نبات)"), F.p("p1", "صورته"), F.t("n2", "يأكله"), F.p("p2", "صورته"), F.t("n3", "يأكل الثاني"), F.p("p3", "صورته"), F.t("why", "الشرح")] },
  ql: { l: "القياس بالمكعبات", min: 3, f: [F.n("lv", "المستوى", 1, 3), F.t("name", "الشيء"), F.n("n", "طوله بالمكعبات", 2, 10)] }
};
var SCHEMA = {
  k1_zread: ["rt", "rw", "rs"], k1_zops: ["om", "ob"], k1_zspell: ["s1", "s2", "s3"],
  k1_zsci: ["l1", "l2", "l3", "pj", "se", "en"], k1_zquest: ["qp", "qd", "qc", "ql"]
};

/* الحروف المنقوطة: الرسم بلا نقاط + عدد النقاط فوق (u) أو تحت (d) */
var DOTS = { "ب": ["ٮ", 0, 1], "ت": ["ٮ", 2, 0], "ث": ["ٮ", 3, 0], "ن": ["ں", 1, 0], "ج": ["ح", 0, 1], "خ": ["ح", 1, 0], "ذ": ["د", 1, 0], "ز": ["ر", 1, 0], "ش": ["س", 3, 0], "ض": ["ص", 1, 0], "ظ": ["ط", 1, 0], "غ": ["ع", 1, 0], "ف": ["ڡ", 1, 0], "ق": ["ٯ", 2, 0] };
var SENSES = [["بصر", "x_eye", "العين"], ["سمع", "x_ear", "الأذن"], ["شم", "x_nose", "الأنف"], ["ذوق", "x_mouth", "اللسان"], ["لمس", "x_hand", "اليد"]];

/* ---------- فحص الصفوف (نفسه في اللعبة وفي لوحة التحكم) ---------- */
var clean = function (v) { return String(v == null ? "" : v).replace(/[<>"'&`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 120); };
var CODE = /^[A-Za-z0-9_-]{1,30}$/;
var media = function (v, db) {
  var s = String(v == null ? "" : v).trim();
  if (CODE.test(s)) return s;
  var base = db && db.url ? db.url + "/storage/v1/object/public/quiz-media/" : null;
  return base && s.indexOf(base) === 0 && /^[A-Za-z0-9_\/.-]+$/.test(s.slice(base.length)) ? s : "";
};
var bare = function (w) { return w.replace(/[.،؟!]/g, ""); };
var DB = null;
function convert(key, r) {
  if (!r || !LISTS[key]) return null;
  var o = {}, bad = false;
  LISTS[key].f.forEach(function (f) {
    var v = r[f.k];
    if (f.type === "text") { o[f.k] = clean(v); if (!o[f.k]) bad = true; }
    else if (f.type === "pic") { o[f.k] = media(v, DB); if (!o[f.k] && !f.opt) bad = true; }
    else if (f.type === "num") { var n = Number(v); if (String(v).trim() === "" || n !== Math.floor(n) || n < f.min || n > f.max) bad = true; o[f.k] = n; }
    else if (f.type === "bool") o[f.k] = v && v !== "0" ? 1 : 0;
    else if (f.type === "sel") { o[f.k] = String(v); if (!f.opts.some(function (x) { return x[0] === o[f.k]; })) bad = true; }
  });
  if (bad) return null;
  if (r.snd) { var s = media(r.snd, DB); if (/^https:/.test(s)) o.snd = s; }
  if (key === "rw" && o.text.split(" ").map(bare).indexOf(bare(o.ans)) < 0) return null;
  if (key[0] === "s" && key.length === 2 && key !== "se" && (o.text.split(" ").indexOf(o.bad) < 0 || o.good === o.bad || o.other === o.good || o.other === o.bad)) return null;
  if (key === "se" && !o.senses.split(" ").every(function (x) { return SENSES.some(function (y) { return y[0] === x; }); })) return null;
  if (key === "qp") { var q = o.seq.split(" ").map(Number); if (q.length !== 5 || q.some(function (x) { return x !== Math.floor(x) || x < 0 || x > 100; }) || q[o.at - 1] === o.wrong) return null; }
  if (key === "qd" && !DOTS[o.word.charAt(o.at - 1)]) return null;
  return o;
}
var BASE = JSON.parse(JSON.stringify(DATA));
function apply(id, content) {
  (SCHEMA[id] || []).forEach(function (key) {
    var L = LISTS[key], rows = content && Array.isArray(content[key]) ? content[key].slice(0, 30).map(function (r) { return convert(key, r); }).filter(Boolean) : [];
    if (rows.length < L.min) return;
    if ((key === "qp" || key === "ql") && [1, 2, 3].some(function (l) { return !rows.some(function (r) { return r.lv === l; }); })) return;
    DATA[key] = rows;
  });
}
var loaded = {};
function load(id, db) {
  if (!db || !db.url || !SCHEMA[id]) return null;
  DB = db;
  if (!loaded[id]) {
    var c = new AbortController(), tm = setTimeout(function () { c.abort(); }, 1500);
    loaded[id] = fetch(db.url + "/rest/v1/game_content?select=data&game_id=eq." + id, { headers: { apikey: db.key, Authorization: "Bearer " + db.key }, signal: c.signal })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) { clearTimeout(tm); rows[0] && apply(id, rows[0].data); }).catch(function () {});
  }
  return loaded[id];
}
window.ZADG1_ADM = { data: BASE, lists: LISTS, schema: SCHEMA, apply: apply, check: function (key, r, db) { if (db) DB = db; return convert(key, r) != null; } };

/* ---------- التسجيل في المنصة: الصف الأول فقط ---------- */
if (!ON) return;
window.ZADG1 = function (A) {
var K = A.K, st = A.st, zl = A.zl;
var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
var src = function (p) { return /^https:/.test(p) ? p : "../images/zad/" + p + ".webp"; };
var IM = function (p, cls, alt) { return '<img class="zq1i ' + (cls || "") + '" src="' + src(p) + '" alt="' + (alt || "") + '" draggable="false">'; };
var owl = function (pose) { return '<img class="zq1owl" src="../images/owl/sm/owl-' + pose + '.webp" alt="بومة زاد" draggable="false">'; };
var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
var btn = function (cls, html, label) { var b = el("button", cls, html); b.type = "button"; if (label) b.setAttribute("aria-label", label); return b; };
var voiceOff = function () { try { return localStorage.getItem("hg_vmute") === "1"; } catch (e) { return false; } };
/* الصوت بلا تكلفة: نشغّل مقطع صوت الموقع إن كان محفوظًا من قبل، وإلا صوت الجهاز العربي المجاني.
   لا تستدعي هذه الألعاب دالة التوليد المدفوعة (wiam-tts) أبدًا. */
var audio = null, clips = {}, turn = 0;
var playUrl = function (u) { try { audio && audio.pause(); audio = new Audio(u); audio.play().catch(function () {}); } catch (e) { /* */ } };
var device = function (text) {
  try {
    var S = window.speechSynthesis; if (!S) return;
    S.cancel();
    var u = new window.SpeechSynthesisUtterance(text); u.lang = "ar-SA"; u.rate = 0.85;
    var v = S.getVoices().filter(function (x) { return /^ar/i.test(x.lang); })[0]; if (v) u.voice = v;
    S.speak(u);
  } catch (e) { /* */ }
};
var clip = function (text) {
  if (!(text in clips)) clips[text] = (async function () {
    try {
      var b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("hala1|" + A.znorm(text)));
      var h = Array.from(new Uint8Array(b)).slice(0, 12).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
      var u = A.db.url + "/storage/v1/object/public/wiam/" + h + ".mp3", r = await fetch(u, { method: "HEAD" });
      return r.ok ? u : "";
    } catch (e) { return ""; }
  })();
  return clips[text];
};
var say = function (text, snd) {
  var mine = ++turn;
  if (voiceOff()) return;
  try { audio && audio.pause(); window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* */ }
  if (snd) return playUrl(snd);
  clip(text).then(function (u) { if (mine !== turn) return; u ? playUrl(u) : device(text); });
};

/* إعدادات لوحة التحكم (game_meta): الصعوبة ١–٣ ترفع المستوى أو تنزله خطوة، والمراحل ١–٣ تقصّر اللعبة */
var CFG = { diff: 2, stages: 3 };
var level = function () { return Math.max(1, Math.min(3, (zl.m ? 3 : zl.l || 1) + CFG.diff - 2)); };
var master = function () { return !!zl.m; };

/* ---------- محرّك المراحل: stages = [{name, rounds:[fn(s)]}] مع حفظ موضع الطفل وشارة لكل مرحلة ---------- */
function play(t, id, stages, msg) {
  var rounds = [];
  stages.forEach(function (g, gi) { g.rounds.forEach(function (fn) { rounds.push({ fn: fn, s: gi }); }); });
  var n = rounds.length, i = 0, first = 0;
  var key = A.vt("hg_g1_" + id + "_" + (zl.m ? 4 : zl.l || 1));
  try { var sv = JSON.parse(localStorage.getItem(key) || "null"); if (sv && sv.n === n && sv.i > 0 && sv.i < n) { i = sv.i; first = sv.f || 0; } } catch (e) { /* */ }
  var keep = function () { try { i < n ? localStorage.setItem(key, JSON.stringify({ i: i, f: first, n: n })) : localStorage.removeItem(key); } catch (e) { /* */ } };
  function badge(done) {
    A.X(n, i);
    t.innerHTML = '<div class="zq1" dir="rtl"><div class="zq1badge">' + owl("success") + '<div class="zq1medal">' + IM("1f3c5") + "</div><h3>شارة المرحلة " + (done + 1) + "</h3><p>أنهيت «" + stages[done].name + "»</p><p class=\"mut\">التالي: " + stages[done + 1].name + "</p></div></div>";
    var b = btn("zq1go", "المرحلة التالية");
    t.querySelector(".zq1badge").appendChild(b);
    b.onclick = function () { show(true); };
    A.$.ok(); say("أنهيت المرحلة، أحسنت!");
  }
  function show(skipBadge) {
    if (!t.isConnected) return;
    if (i >= n) { keep(); return A.T(t, first, n, msg); }
    if (!skipBadge && i > 0 && rounds[i].s !== rounds[i - 1].s) return badge(rounds[i - 1].s);
    A.X(n, i);
    var g = rounds[i].s;
    t.innerHTML = '<div class="zq1" dir="rtl"><div class="zq1stage"><span>المرحلة ' + (g + 1) + " من " + stages.length + "</span><b>" + stages[g].name + '</b></div><div class="zq1top">' + owl("explaining") + '<p class="zq1q" aria-live="polite"></p><button type="button" class="zq1say" aria-label="أعد السماع">🔊</button></div><div class="zq1b"></div><p class="zq1fb" role="status"></p><div class="zq1next"></div></div>';
    var box = t.querySelector(".zq1"), q = box.querySelector(".zq1q"), fb = box.querySelector(".zq1fb"), o = box.querySelector(".zq1owl"), spoken = "", sound = "";
    var s = {
      el: box.querySelector(".zq1b"), miss: 0, done: false,
      ask: function (text, more, snd) { q.textContent = text; spoken = more || text; sound = snd || ""; setTimeout(function () { box.isConnected && !s.done && say(spoken, sound); }, 300); },
      pose: function (p) { o.src = "../images/owl/sm/owl-" + p + ".webp"; },
      note: function (text) { fb.className = "zq1fb"; fb.textContent = text; },
      tick: function (text) { A.$.ok(); s.pose("success"); fb.className = "zq1fb ok"; fb.textContent = text || "أحسنت!"; },
      bad: function (text) { s.miss++; A.$.bad(); s.pose("encouraging"); fb.className = "zq1fb no"; fb.textContent = text || "فكّر مرة أخرى"; say(fb.textContent); },
      win: function (why) {
        if (s.done) return; s.done = true;
        if (!s.miss) first++;
        s.tick(why); why && say(why);
        i++; keep();
        var b = btn("zq1go", "التالي");
        box.querySelector(".zq1next").appendChild(b);
        b.onclick = function () { show(); };
        setTimeout(function () { b.isConnected && b.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 60);
      },
      alive: function () { return box.isConnected; }
    };
    box.querySelector(".zq1say").onclick = function () { say(spoken, sound); };
    rounds[i].fn(s);
  }
  show();
}
var stagesFor = function (list) { return list.slice(0, Math.max(1, Math.min(3, CFG.stages))); };
var shake = function (b) { b.classList.add("shake"); setTimeout(function () { b.classList.remove("shake"); }, 450); };

/* ١) أبطال القراءة: صدّق أو صحّح، ثم الجواب كلمةٌ من الجملة، ثم «أين الدليل؟» في قصة */
function gRead(t) {
  var L = level(), n1 = L === 1 ? 3 : 4, n2 = 3, n3 = L === 3 ? 2 : 1;
  var truths = mix(DATA.rt), words = mix(DATA.rw), stories = mix(DATA.rs);
  var s1 = truths.slice(0, n1).map(function (c) {
    return function (s) {
      s.el.innerHTML = '<div class="zq1scene">' + IM(c.pic, "big") + (c.pic2 ? IM(c.pic2, "big") : "") + '</div><p class="zq1text">' + c.text + '</p><div class="zq1row"></div>';
      var row = s.el.querySelector(".zq1row");
      s.ask("اقرأ: هل الجملة تطابق الصورة؟", L === 1 && !master() ? "اقرأ: " + c.text + " هل الجملة تطابق الصورة؟" : "اقرأ الجملة، ثم قل: هل تطابق الصورة؟", c.snd);
      [[1, "✔ تطابق"], [0, "✘ لا تطابق"]].forEach(function (v) {
        var b = btn("zq1w", v[1]);
        b.onclick = function () {
          if (s.done) return;
          if (v[0] === c.ok) { b.classList.add("zq1ok"); s.win(c.why); }
          else { b.disabled = true; b.classList.add("off"); shake(b); s.bad("انظر إلى الصورة واقرأ الجملة مرة أخرى"); }
        };
        row.appendChild(b);
      });
    };
  });
  var s2 = words.slice(0, n2).map(function (c) {
    return function (s) {
      s.el.innerHTML = '<div class="zq1scene">' + IM(c.pic, "big") + '</div><div class="zq1sent"></div>';
      var line = s.el.querySelector(".zq1sent"), ans = bare(c.ans);
      s.ask(c.q, c.q + " اضغط الكلمة التي فيها الجواب من الجملة", c.snd);
      if (L === 1 && !master()) line.before(listen(c.text));
      c.text.split(" ").forEach(function (w) {
        var b = btn("zq1w", w);
        b.onclick = function () {
          if (s.done) return;
          if (bare(w) === ans) { b.classList.add("zq1ok"); s.win("نعم، الجواب: " + bare(w)); return; }
          shake(b); s.bad(s.miss >= 1 ? "انظر إلى الكلمة المضيئة" : "اقرأ السؤال ثم الجملة مرة أخرى");
          if (s.miss >= 2) Array.prototype.forEach.call(line.children, function (x) { if (bare(x.textContent) === ans) x.classList.add("hint"); });
        };
        line.appendChild(b);
      });
    };
  });
  var s3 = [];
  stories.slice(0, n3).forEach(function (c) {
    [[c.q1, c.a1], [c.q2, c.a2]].forEach(function (qa) {
      s3.push(function (s) {
        s.el.innerHTML = '<div class="zq1scene small">' + IM(c.pic, "big") + '</div><div class="zq1story"></div>';
        var box = s.el.querySelector(".zq1story"), all = [c.s1, c.s2, c.s3];
        s.ask(qa[0], qa[0] + " اقرأ القصة، ثم اضغط الجملة التي فيها الجواب", c.snd);
        if (L === 1 && !master()) box.before(listen(all.join(" ")));
        all.forEach(function (line, j) {
          var b = btn("zq1line", "<i>" + (j + 1) + "</i><span>" + line + "</span>");
          b.onclick = function () {
            if (s.done) return;
            if (j + 1 === qa[1]) { b.classList.add("zq1ok"); s.win("هذا هو الدليل: " + line); return; }
            b.disabled = true; b.classList.add("off"); s.bad("هذه الجملة لا تجيب عن السؤال");
            if (s.miss >= 2 && box.children[qa[1] - 1]) box.children[qa[1] - 1].classList.add("hint");
          };
          box.appendChild(b);
        });
      });
    });
  });
  play(t, "k1_zread", stagesFor([{ name: "صدّق أو صحّح", rounds: s1 }, { name: "صِد كلمة الجواب", rounds: s2 }, { name: "أين الدليل؟", rounds: s3 }]), "أنت من أبطال القراءة!");
}
function listen(text) { var b = btn("zq1listen", "🔊 اسمع القراءة"); b.onclick = function () { say(text); }; return b; }


/* ٢) تحدي العمليات: قفزات على خط الأعداد، حافلة الأعداد، ثم بطاقتا الهدف */
function gOps(t) {
  var L = level(), max = DATA.om[L - 1] ? DATA.om[L - 1].n : 10, streak = 0;
  function fuel(s) {
    var f = el("div", "zq1fuel", '<span>سلسلة السرعة</span><div><i style="width:' + Math.min(100, streak * 20) + '%"></i></div>' + IM("1f680"));
    s.el.appendChild(f);
  }
  function scored(s, why) { streak = s.miss ? 0 : streak + 1; var i = s.el.querySelector(".zq1fuel i"); if (i) i.style.width = Math.min(100, streak * 20) + "%"; s.win(why + (streak >= 3 ? " — سرعة رائعة!" : "")); }
  var hop = [], bus = [], target = [];
  [0, 1, 2].forEach(function (k) {
    hop.push(function (s) {
      var plus = k !== 1, a, b;
      if (plus) { a = rnd(1, max - 3); b = rnd(1, Math.min(L + 2, max - a)); } else { a = rnd(3, max); b = rnd(1, Math.min(L + 2, a)); }
      var res = plus ? a + b : a - b, sign = plus ? "+" : "−", cur = a;
      s.el.innerHTML = '<p class="zq1eq" dir="ltr"><bdi>' + a + " " + sign + " " + b + ' = ؟</bdi></p><div class="zq1line-n" dir="ltr"></div>';
      fuel(s);
      var line = s.el.querySelector(".zq1line-n");
      s.ask("أين يصل الأرنب؟ اضغط العدد", "الأرنب عند العدد " + a + ". يقفز " + b + (plus ? " إلى الأمام" : " إلى الخلف") + ". أين يصل؟");
      var nums = [];
      for (var v = 0; v <= max; v++) {
        (function (v) {
          var c = btn("zq1num", "<b>" + v + "</b>");
          if (v === a) c.appendChild(el("span", "zq1hop", IM("1f430")));
          c.onclick = function () {
            if (s.done || s.busy) return;
            if (v !== res) { shake(c); s.bad("عُدّ القفزات واحدة واحدة: " + b + (plus ? " إلى الأمام" : " إلى الخلف")); if (s.miss >= 2) nums[res].classList.add("hint"); return; }
            s.busy = true;
            var bunny = line.querySelector(".zq1hop");
            (function step() {
              if (!s.alive()) return;
              if (cur === res) { c.classList.add("zq1ok"); scored(s, a + " " + sign + " " + b + " = " + res); return; }
              cur += plus ? 1 : -1; nums[cur].appendChild(bunny); nums[cur].classList.add("trail"); A.$.ok(); setTimeout(step, 330);
            })();
          };
          nums.push(c); line.appendChild(c);
        })(v);
      }
    });
    bus.push(function (s) {
      var who = DATA.ob[rnd(0, DATA.ob.length - 1)], cap = Math.min(max, L === 1 ? 8 : L === 2 ? 12 : 16);
      var on = k !== 1, a = on ? rnd(2, cap - 3) : rnd(4, cap), b = on ? rnd(1, Math.min(4, cap - a)) : rnd(1, a - 1), res = on ? a + b : a - b;
      s.el.innerHTML = '<div class="zq1bus"><div class="zq1seats"></div><div class="zq1wheels"><i></i><i></i></div></div><p class="zq1story-n"></p><div class="zq1row"></div>';
      fuel(s);
      var seats = s.el.querySelector(".zq1seats"), line = s.el.querySelector(".zq1story-n"), row = s.el.querySelector(".zq1row");
      for (var j = 0; j < a; j++) seats.insertAdjacentHTML("beforeend", "<span>" + IM(who.pic) + "</span>");
      var text = "في الحافلة " + a + " " + who.name + "، " + (on ? "ثم صعد " : "ثم نزل ") + b + ".";
      line.textContent = text;
      s.ask("كم صار في الحافلة؟", text + " كم صار في الحافلة؟", who.snd);
      setTimeout(function () {
        if (!s.alive()) return;
        if (on) for (var m = 0; m < b; m++) seats.insertAdjacentHTML("beforeend", '<span class="in">' + IM(who.pic) + "</span>");
        else Array.prototype.slice.call(seats.children, -b).forEach(function (x) { x.classList.add("out"); });
      }, 900);
      var opts = [res];
      mix([res - 1, res + 1, res + 2, res - 2, a, b]).forEach(function (v) { if (opts.length < 3 && v >= 0 && v <= 20 && opts.indexOf(v) < 0) opts.push(v); });
      mix(opts).forEach(function (v) {
        var c = btn("zq1w num", String(v));
        c.onclick = function () {
          if (s.done) return;
          if (v === res) { c.classList.add("zq1ok"); scored(s, a + (on ? " + " : " − ") + b + " = " + res); }
          else { c.disabled = true; c.classList.add("off"); s.bad(on ? "صعد ركاب، فالعدد يزيد. عُدّهم" : "نزل ركاب، فالعدد ينقص. عُدّ الباقين"); }
        };
        row.appendChild(c);
      });
    });
    target.push(function (s) {
      var goal, x, cards, picked = null;
      goal = rnd(L === 1 ? 5 : L === 2 ? 9 : 12, max); x = rnd(1, goal - 1); cards = [x, goal - x];
      var guard = 0, size = L === 1 ? 4 : 6;
      while (cards.length < size && guard++ < 300) {
        var v = rnd(1, goal - 1);
        if (cards.indexOf(v) < 0 && cards.indexOf(goal - v) < 0) cards.push(v);
      }
      s.el.innerHTML = '<div class="zq1target"><span>الهدف</span><b>' + goal + '</b></div><div class="zq1cards"></div><p class="zq1eq" dir="ltr"><bdi>؟ + ؟ = ' + goal + "</bdi></p>";
      fuel(s);
      var box = s.el.querySelector(".zq1cards"), eq = s.el.querySelector(".zq1eq bdi");
      s.ask("اختر بطاقتين مجموعهما " + goal);
      mix(cards).forEach(function (v) {
        var c = btn("zq1card", "<b>" + v + "</b>"); c.dataset.v = v;
        c.onclick = function () {
          if (s.done) return;
          if (picked === c) { picked = null; c.classList.remove("on"); eq.textContent = "؟ + ؟ = " + goal; return; }
          if (!picked) { picked = c; c.classList.add("on"); eq.textContent = v + " + ؟ = " + goal; return; }
          var a = +picked.dataset.v;
          if (a + v === goal) { c.classList.add("zq1ok"); picked.classList.add("zq1ok"); eq.textContent = a + " + " + v + " = " + goal; scored(s, a + " + " + v + " = " + goal); return; }
          s.bad(a + " + " + v + " = " + (a + v) + (a + v > goal ? "، وهو أكبر من الهدف" : "، وهو أصغر من الهدف"));
          picked.classList.remove("on"); picked = null; eq.textContent = "؟ + ؟ = " + goal;
          if (s.miss >= 2) Array.prototype.forEach.call(box.children, function (y) { if (+y.dataset.v === x || +y.dataset.v === goal - x) y.classList.add("hint"); });
        };
        box.appendChild(c);
      });
    });
  });
  play(t, "k1_zops", stagesFor([{ name: "قفزات الأعداد", rounds: hop }, { name: "حافلة الأعداد", rounds: bus }, { name: "بطاقتا الهدف", rounds: target }]), "بطل العمليات!");
}

/* ٣) صياد الأخطاء: اصطد الكلمة الخطأ بالشبكة، ثم اختر صوابها واعرف السبب */
function gSpell(t) {
  var L = level(), list = mix(DATA["s" + L]).slice(0, 6);
  var mk = function (c) {
    return function (s) {
      var shown = L === 1 && !master();
      s.el.innerHTML = '<div class="zq1sea"></div><div class="zq1net" hidden></div>';
      var sea = s.el.querySelector(".zq1sea"), net = s.el.querySelector(".zq1net");
      s.ask("اصطد الكلمة المكتوبة خطأ", "في الجملة كلمة مكتوبة خطأ. اضغط عليها لتصطادها", c.snd);
      c.text.split(" ").forEach(function (w, j) {
        var b = btn("zq1fish f" + (j % 3), w);
        b.onclick = function () {
          if (s.done || s.caught) return;
          if (w !== c.bad) {
            shake(b); s.bad("«" + w + "» مكتوبة صح. ابحث في كلمة أخرى");
            if (s.miss >= 2 || (shown && s.miss >= 1)) Array.prototype.forEach.call(sea.children, function (x) { if (x.textContent === c.bad) x.classList.add("hint"); });
            return;
          }
          s.caught = true; b.classList.add("caught"); b.classList.remove("hint"); A.$.ok();
          s.note("اصطدتها! كيف تُكتب صحيحة؟"); net.hidden = false;
          s.ask("اختر الكتابة الصحيحة", "أحسنت، اصطدتها. اختر الكتابة الصحيحة");
          mix([c.good, c.other]).forEach(function (x) {
            var o = btn("zq1w", x);
            o.onclick = function () {
              if (s.done) return;
              if (x === c.good) { o.classList.add("zq1ok"); b.textContent = c.good; b.classList.remove("caught"); b.classList.add("fixed"); s.win(c.why); }
              else { o.disabled = true; o.classList.add("off"); s.bad("تذكّر: " + c.why); }
            };
            net.appendChild(o);
          });
        };
        sea.appendChild(b);
      });
    };
  };
  var third = [list.slice(0, 2), list.slice(2, 4), list.slice(4, 6)];
  play(t, "k1_zspell", stagesFor(third.filter(function (x) { return x.length; }).map(function (x, j) { return { name: ["صيد الشاطئ", "صيد النهر", "صيد الأعماق"][j], rounds: x.map(mk) }; })), "صياد ماهر! كتبت الكلمات صحيحة");
}

/* ٤) مغامرة العلوم: عدسة المستكشف، وظائف النبات، مختبر الحواس، أنقذ الحديقة */
var PLANT = '<svg class="zq1plant" viewBox="0 0 220 260" aria-hidden="false"><rect x="0" y="180" width="220" height="80" rx="14" fill="#c98f5a"/><rect x="0" y="180" width="220" height="10" fill="#a9713f"/>' +
  '<g class="pp" data-p="root" tabindex="0" role="button" aria-label="الجذر"><rect x="60" y="188" width="100" height="70" fill="transparent"/><path d="M110 186v58M110 196c-16 8-24 22-36 30M110 204c18 8 24 20 38 28M110 222c-10 8-14 16-18 26M110 220c8 8 12 14 16 24" stroke="#fff3df" stroke-width="7" fill="none" stroke-linecap="round"/></g>' +
  '<g class="pp" data-p="stem" tabindex="0" role="button" aria-label="الساق"><rect x="92" y="78" width="36" height="102" fill="transparent"/><path d="M110 184V70" stroke="#2e8b3d" stroke-width="13" fill="none" stroke-linecap="round"/></g>' +
  '<g class="pp" data-p="leaf" tabindex="0" role="button" aria-label="الورقة"><path d="M108 140C70 148 44 128 36 100c32-8 66 6 72 40z" fill="#4cbb5a"/><path d="M112 122c38 8 64-12 72-40-32-8-66 6-72 40z" fill="#5fca6b"/></g>' +
  '<g class="pp" data-p="flower" tabindex="0" role="button" aria-label="الزهرة"><g fill="#ff7fb0"><circle cx="110" cy="30" r="22"/><circle cx="84" cy="50" r="22"/><circle cx="136" cy="50" r="22"/><circle cx="94" cy="76" r="22"/><circle cx="126" cy="76" r="22"/></g><circle cx="110" cy="56" r="19" fill="#ffc93c"/></g></svg>';
var PART = { root: "الجذر", stem: "الساق", leaf: "الورقة", flower: "الزهرة" };
function gSci(t) {
  var L = level();
  var live = function (s) {
    var all = mix(DATA["l" + L]), alive = all.filter(function (x) { return x.alive; }), left = alive.length;
    s.el.innerHTML = '<div class="zq1field"></div><p class="zq1count"></p>';
    var field = s.el.querySelector(".zq1field"), count = s.el.querySelector(".zq1count");
    var upd = function () { count.textContent = "🔍 وجدت " + (alive.length - left) + " من " + alive.length; };
    upd();
    s.ask("بعدسة المستكشف: اضغط كل كائن حي", "بعدسة المستكشف، ابحث عن كل الكائنات الحية. الكائن الحي يأكل ويشرب وينمو");
    all.forEach(function (x) {
      var b = btn("zq1thing", IM(x.pic) + "<b>" + x.name + "</b>");
      b.onclick = function () {
        if (s.done || b.disabled) return;
        if (!x.alive) { shake(b); s.bad(x.name + " لا يأكل ولا ينمو، فهو غير حي"); return; }
        b.disabled = true; b.classList.add("zq1ok"); left--; upd(); say(x.name);
        if (!left) s.win("الكائنات الحية تأكل وتشرب وتنمو.");
        else s.tick("نعم، " + x.name + " كائن حي");
      };
      field.appendChild(b);
    });
  };
  var plant = mix(DATA.pj).slice(0, 3).map(function (c) {
    return function (s) {
      s.el.innerHTML = '<div class="zq1plantbox">' + PLANT + '</div><p class="zq1hint">المس الجزء في الرسم</p>';
      var parts = s.el.querySelectorAll(".pp");
      s.ask(c.q, c.q + " المس الجزء في الرسم", c.snd);
      Array.prototype.forEach.call(parts, function (g) {
        var go = function () {
          if (s.done) return;
          if (g.dataset.p === c.part) { g.classList.add("zq1ok"); s.win(PART[c.part] + ": " + c.why); return; }
          g.classList.add("off"); s.bad("هذا " + PART[g.dataset.p] + "، وليس هو المطلوب");
          if (s.miss >= 2) s.el.querySelector('.pp[data-p="' + c.part + '"]').classList.add("hint");
        };
        g.addEventListener("click", go);
        g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
    };
  });
  var pool = mix(DATA.se), one = pool.filter(function (x) { return x.senses.split(" ").length === 1; }), two = pool.filter(function (x) { return x.senses.split(" ").length > 1; });
  var senseList = (L === 1 ? one.slice(0, 2).concat(two.slice(0, 1)) : L === 2 ? one.slice(0, 1).concat(two.slice(0, 2)) : two.slice(0, 3));
  if (senseList.length < 3) senseList = pool.slice(0, 3);
  var senses = senseList.map(function (c) {
    return function (s) {
      var need = c.senses.split(" "), got = 0;
      s.el.innerHTML = '<div class="zq1scene">' + IM(c.pic, "big") + '</div><p class="zq1text">' + c.text + '</p><div class="zq1senses"></div>';
      var row = s.el.querySelector(".zq1senses");
      s.ask(need.length > 1 ? "بأيّ حاستين نعرف ذلك؟ اخترهما" : "بأيّ حاسة نعرف ذلك؟", c.text + (need.length > 1 ? " بأي حاستين نعرف ذلك؟" : " بأي حاسة نعرف ذلك؟"), c.snd);
      SENSES.forEach(function (x) {
        var b = btn("zq1sense", IM(x[1]) + "<b>" + x[0] + "</b><small>" + x[2] + "</small>");
        b.onclick = function () {
          if (s.done || b.disabled) return;
          if (need.indexOf(x[0]) >= 0) { b.disabled = true; b.classList.add("zq1ok"); b.classList.remove("hint"); got++; if (got === need.length) s.win(c.why); else s.tick("صحيح، وحاسة أخرى أيضًا"); return; }
          b.disabled = true; b.classList.add("off"); s.bad("حاسة " + x[0] + " لا تخبرنا بهذا");
          if (s.miss >= 2) Array.prototype.forEach.call(row.children, function (y, j) { if (need.indexOf(SENSES[j][0]) >= 0 && !y.disabled) y.classList.add("hint"); });
        };
        row.appendChild(b);
      });
    };
  });
  var garden = function (s) {
    var set = mix(DATA.en).slice(0, 4), left = set.length, held = null;
    s.el.innerHTML = '<div class="zq1garden"></div><p class="zq1hint">اختر الحل من الأسفل، ثم اضغط المشكلة</p><div class="zq1tools"></div>';
    var g = s.el.querySelector(".zq1garden"), tools = s.el.querySelector(".zq1tools");
    s.ask("أنقذ الحديقة: ضع الحل المناسب على كل مشكلة", "أنقذ الحديقة. اختر الحل، ثم اضغط على المشكلة التي يحلها");
    set.forEach(function (x) {
      var b = btn("zq1thing bad", IM(x.pic) + "<b>" + x.name + "</b>");
      b.onclick = function () {
        if (s.done || b.disabled) return;
        if (!held) { s.note("اختر الحل أولًا من الأسفل"); say(x.name); return; }
        if (held.x !== x) { shake(b); s.bad("«" + held.x.tool + "» لا يحل هذه المشكلة"); if (s.miss >= 2) b.classList.add("hint"); return; }
        b.disabled = true; b.classList.remove("bad", "hint"); b.classList.add("zq1ok"); held.b.disabled = true; held.b.classList.remove("on"); held.b.classList.add("off"); held = null; left--;
        if (!left) { g.classList.add("clean"); s.win("الحديقة نظيفة وجميلة! " + x.why); } else { s.tick(x.why); say(x.why); }
      };
      g.appendChild(b);
    });
    mix(set).forEach(function (x) {
      var b = btn("zq1sense", IM(x.toolpic) + "<b>" + x.tool + "</b>");
      b.onclick = function () {
        if (s.done || b.disabled) return;
        Array.prototype.forEach.call(tools.children, function (y) { y.classList.remove("on"); });
        b.classList.add("on"); held = { x: x, b: b }; say(x.tool);
      };
      tools.appendChild(b);
    });
  };
  play(t, "k1_zsci", stagesFor([
    { name: "عالم الأحياء", rounds: [live].concat(plant) },
    { name: "مختبر الحواس", rounds: senses },
    { name: "أنقذ البيئة", rounds: [garden] }
  ]), "مستكشف العلوم أنت!");
}

/* ٥) مهمة المستكشف: محطات رياضيات ولغة وعلوم على خريطة، وكل محطة تمنح بلورة، وآخرها بوابة الكنز */
function gQuest(t) {
  var L = level(), names = ["جسر الأعداد", "ورشة النقاط", "غابة الغذاء", "مقياس المكعبات", "بوابة الكنز"];
  var icons = ["i_numbers", "i_pencil", "1f33f", "1f4cf", "1f511"];
  var count = CFG.stages >= 3 ? 5 : CFG.stages === 2 ? 4 : 3;
  var order = count === 5 ? [0, 1, 2, 3, 4] : count === 4 ? [0, 1, 2, 4] : [0, 1, 4];
  var gems = mix([2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 15, 17, 19]).slice(0, order.length - 1);
  function map(s, at) {
    var m = el("ol", "zq1map");
    order.forEach(function (k, j) {
      var li = el("li", j < at ? "done" : j === at ? "now" : "", IM(icons[k]) + "<span>" + names[k] + "</span>" + (j < at && j < gems.length ? "<em>" + gems[j] + "</em>" : ""));
      if (j === at) li.setAttribute("aria-current", "step");
      m.appendChild(li);
    });
    s.el.appendChild(m);
  }
  var pick = function (list) { var f = list.filter(function (x) { return x.lv === L; }); return mix(f.length ? f : list); };
  var station = [
    function () {
      return pick(DATA.qp).slice(0, 2).map(function (c) {
        return function (s, at) {
          var seq = c.seq.split(" ").map(Number), shown = seq.slice(); shown[c.at - 1] = c.wrong;
          var good = seq[c.at - 1];
          map(s, at);
          var box = el("div", "zq1stones"), opts = el("div", "zq1row"); box.dir = "ltr";
          s.el.appendChild(box); s.el.appendChild(opts);
          s.ask("في النمط عدد دخيل. اضغط عليه", "اقرأ الأعداد على الحجارة. واحد منها ليس من النمط. اضغط عليه");
          shown.forEach(function (v, j) {
            var b = btn("zq1stone", String(v));
            b.onclick = function () {
              if (s.done || s.found) return;
              if (j !== c.at - 1) { shake(b); s.bad("هذا العدد في مكانه. انظر كيف تتغيّر الأعداد"); if (s.miss >= 2) box.children[c.at - 1].classList.add("hint"); return; }
              s.found = true; b.classList.remove("hint"); b.classList.add("caught"); b.textContent = "؟"; A.$.ok();
              s.ask("ما العدد الصحيح مكانه؟");
              var list = [good];
              mix([good + 1, good - 1, good + 2, good - 2, c.wrong]).forEach(function (x) { if (list.length < 3 && x >= 0 && list.indexOf(x) < 0) list.push(x); });
              mix(list).forEach(function (x) {
                var o = btn("zq1w num", String(x));
                o.onclick = function () {
                  if (s.done) return;
                  if (x === good) { b.textContent = x; b.classList.remove("caught"); b.classList.add("zq1ok"); o.classList.add("zq1ok"); s.win("النمط الصحيح: " + seq.join(" ثم ")); }
                  else { o.disabled = true; o.classList.add("off"); s.bad("جرّب عددًا آخر يناسب النمط"); }
                };
                opts.appendChild(o);
              });
            };
            box.appendChild(b);
          });
        };
      });
    },
    function () {
      return mix(DATA.qd).slice(0, 2).map(function (c) {
        return function (s, at) {
          var letter = c.word.charAt(c.at - 1), d = DOTS[letter], up = 0, down = 0;
          map(s, at);
          var letters = c.word.split("").map(function (ch, j) { return "<span" + (j === c.at - 1 ? ' class="q"' : "") + ">" + (j === c.at - 1 ? "؟" : ch) + "</span>"; }).join("");
          var box = el("div", "zq1dots", '<div class="zq1word">' + IM(c.pic, "big") + '<div class="zq1letters">' + letters + '</div></div><div class="zq1pad"><button type="button" class="z up" aria-label="أضف نقطة فوق الحرف"></button><span class="sk">' + d[0] + '</span><button type="button" class="z down" aria-label="أضف نقطة تحت الحرف"></button></div>');
          s.el.appendChild(box);
          var zu = box.querySelector(".up"), zd = box.querySelector(".down"), ok = btn("zq1go", "تم");
          var draw = function () { zu.textContent = up ? new Array(up + 1).join("●") : "+ فوق"; zd.textContent = down ? new Array(down + 1).join("●") : "+ تحت"; zu.classList.toggle("has", !!up); zd.classList.toggle("has", !!down); };
          draw();
          zu.onclick = function () { if (s.done) return; up = (up + 1) % 4; down = 0; draw(); };
          zd.onclick = function () { if (s.done) return; down = down ? 0 : 1; up = 0; draw(); };
          box.appendChild(ok);
          s.ask("ضع النقاط لتكتب الكلمة صحيحة", "الصورة: " + c.word + ". الحرف الناقص بلا نقاط. ضع النقاط في مكانها ثم اضغط تم", c.snd);
          ok.onclick = function () {
            if (s.done) return;
            if (up === d[1] && down === d[2]) {
              box.querySelector(".q").textContent = letter; box.querySelector(".sk").textContent = letter; zu.textContent = ""; zd.textContent = ""; zu.classList.remove("has"); zd.classList.remove("has"); ok.hidden = true;
              s.win("الكلمة: " + c.word + "، وفيها حرف " + letter);
            } else {
              var hint = d[1] ? (d[1] === 1 ? "نقطة واحدة فوق" : d[1] === 2 ? "نقطتان فوق" : "ثلاث نقاط فوق") : "نقطة واحدة تحت";
              s.bad(s.miss >= 1 ? "الحرف " + letter + " له " + hint : "قل الكلمة بصوتك: " + c.word + ". أيّ حرف تسمع؟");
            }
          };
        };
      });
    },
    function () {
      return mix(DATA.qc).slice(0, L === 3 ? 2 : 1).map(function (c) {
        return function (s, at) {
          var items = [[c.n1, c.p1], [c.n2, c.p2], [c.n3, c.p3]], pos = 0;
          map(s, at);
          var chain = el("div", "zq1chain", "<span></span><i>←</i><span></span><i>←</i><span></span>"), row = el("div", "zq1row");
          s.el.appendChild(chain); s.el.appendChild(row);
          var slots = chain.querySelectorAll("span");
          s.ask("رتّب السلسلة الغذائية: من يُؤكل أولًا؟", "رتّب السلسلة الغذائية. ابدأ بالنبات، ثم من يأكله، ثم من يأكل الثاني", c.snd);
          var sh = mix(items); if (sh[0] === items[0] && sh[1] === items[1]) sh.reverse();
          sh.forEach(function (x) {
            var b = btn("zq1thing", IM(x[1]) + "<b>" + x[0] + "</b>");
            b.onclick = function () {
              if (s.done || b.disabled) return;
              if (x !== items[pos]) { shake(b); s.bad(pos === 0 ? "نبدأ بالنبات" : "من يأكل " + items[pos - 1][0] + "؟"); if (s.miss >= 2) b.parentNode.children[sh.indexOf(items[pos])].classList.add("hint"); return; }
              b.disabled = true; b.classList.remove("hint"); b.classList.add("off"); slots[pos].innerHTML = IM(x[1]) + "<b>" + x[0] + "</b>"; say(x[0]); pos++;
              if (pos === 3) s.win(c.why); else s.tick("صحيح");
            };
            row.appendChild(b);
          });
        };
      });
    },
    function () {
      return pick(DATA.ql).slice(0, 2).map(function (c, k) {
        return function (s, at) {
          var n = 0;
          map(s, at);
          var box = el("div", "zq1measure", '<div class="zq1thinglen k' + (k % 2) + '" style="--n:' + c.n + '"></div><div class="zq1cubes" style="--n:' + c.n + '"></div><p class="zq1hint">ضع المكعبات تحت ' + c.name + ' حتى تساوي طوله</p><div class="zq1row"></div>');
          s.el.appendChild(box);
          var cubes = box.querySelector(".zq1cubes"), row = box.querySelector(".zq1row");
          var minus = btn("zq1step", "−", "أزل مكعبًا"), plus = btn("zq1step", "+", "ضع مكعبًا"), ok = btn("zq1go", "قِس");
          var draw = function () { var h = ""; for (var j = 0; j < n; j++) h += "<i>" + (j + 1) + "</i>"; cubes.innerHTML = h; };
          plus.onclick = function () { if (s.done || n >= 10) return; n++; draw(); say(String(n)); };
          minus.onclick = function () { if (s.done || !n) return; n--; draw(); };
          ok.onclick = function () {
            if (s.done) return;
            if (n === c.n) { cubes.classList.add("zq1ok"); s.win("طول " + c.name + " " + n + " مكعبات"); }
            else s.bad(n < c.n ? "المكعبات أقصر من " + c.name : "المكعبات أطول من " + c.name);
          };
          [minus, plus, ok].forEach(function (b) { row.appendChild(b); });
          s.ask("كم مكعبًا طول " + c.name + "؟", "قِس " + c.name + " بالمكعبات. ضع المكعبات واحدًا واحدًا ثم اضغط قس", c.snd);
        };
      });
    },
    function () {
      return [function (s, at) {
        var sorted = gems.slice().sort(function (a, b) { return a - b; }), pos = 0;
        map(s, at);
        var gate = el("div", "zq1gate"), row = el("div", "zq1row");
        s.el.appendChild(gate); s.el.appendChild(row);
        sorted.forEach(function () { gate.appendChild(el("span")); });
        s.ask("افتح البوابة: رتّب أعداد البلورات من الأصغر", "افتح بوابة الكنز. اضغط أعداد البلورات من الأصغر إلى الأكبر");
        var sh = mix(gems); if (sh.join() === sorted.join()) sh.reverse();
        sh.forEach(function (v) {
          var b = btn("zq1gem", String(v));
          b.onclick = function () {
            if (s.done || b.disabled) return;
            if (v !== sorted[pos]) { shake(b); s.bad("ابحث عن أصغر عدد بقي"); if (s.miss >= 2) Array.prototype.forEach.call(row.children, function (y) { if (+y.textContent === sorted[pos]) y.classList.add("hint"); }); return; }
            b.disabled = true; b.classList.remove("hint"); b.classList.add("off"); gate.children[pos].textContent = v; gate.children[pos].classList.add("on"); pos++;
            if (pos === sorted.length) { gate.classList.add("open"); gate.insertAdjacentHTML("beforeend", IM("1f3c6", "big")); s.win("انفتحت البوابة! أكملت المهمة"); } else s.tick("صحيح");
          };
          row.appendChild(b);
        });
      }];
    }
  ];
  play(t, "k1_zquest", order.map(function (k, at) {
    return { name: names[k], rounds: station[k]().map(function (fn) { return function (s) { fn(s, at); }; }) };
  }), "أكملت مهمة المستكشف!");
}

/* ---------- البطاقات والقسم والربط بالصف الأول ---------- */
var G = [
  ["k1_zread", "🦸", "أبطال القراءة", "اقرأ وجِد الدليل", ["#8B5CF6", "#5B21B6"], gRead, "zad/i_books.webp", "arabic", ["القراءة", "الفهم القرائي"]],
  ["k1_zops", "🚀", "تحدي العمليات", "جمع وطرح بسرعة", ["#F59E0B", "#B45309"], gOps, "zad/i_rocket.webp", "math", ["العمليات الحسابية", "حل المسائل"]],
  ["k1_zspell", "🎣", "صياد الأخطاء", "اصطد الخطأ وصحّحه", ["#6D28D9", "#4C1D95"], gSpell, "zad/i_target.webp", "arabic", ["الإملاء", "الكتابة"]],
  ["k1_zsci", "🔬", "مغامرة العلوم", "لاحظ وافهم واكتشف", ["#7C3AED", "#0F766E"], gSci, "zad/i_microscope.webp", "science", ["الملاحظة", "مفاهيم علمية"]],
  ["k1_zquest", "🧭", "مهمة المستكشف", "محطات في رحلة واحدة", ["#D97706", "#7C3AED"], gQuest, "zad/1f9ed.webp", "think", ["حل المشكلات", "التفكير المنطقي"]]
];
var g1 = st.find(function (x) { return x.id === "g1"; }), Z = A.ZCAT.g1, ids = [];
G.forEach(function (g) {
  if (K.some(function (k) { return k.id === g[0] || (g1.games.indexOf(k.id) >= 0 && k.t === g[2]); })) return; /* منع التكرار */
  var run = function (t) {
    var go = function () {
      if (!t.isConnected) return;
      var m = (A.meta && A.meta(g[0])) || {};
      CFG = { diff: m.diff || 2, stages: m.stages || 3 }; g[5](t);
    }, wait = load(g[0], A.db);
    wait ? wait.then(go) : go();
  };
  K.push({ id: g[0], ic: g[1], t: g[2], s: g[3], c: "linear-gradient(135deg," + g[4][0] + "," + g[4][1] + ")", run: run });
  A.ZGI[g[0]] = g[6]; A.ZNK.add(g[0]); ids.push(g[0]);
  A.ZSKR.unshift([new RegExp("^" + g[0] + "$"), g[8]]);
  var c = Z && Z.cats.find(function (x) { return x[0] === g[7]; }); c && c[4].unshift(g[0]);
});
if (!ids.length) return;
g1.games.unshift.apply(g1.games, ids);
if (Z) {
  Z.cats.unshift(["zg1c", "مغامرات الصف الأول", "خمس ألعاب جديدة للصف الأول", ["zad/i_map.webp"], ids]);
  A.ZHA.g1 && (A.ZHA.g1.zg1c = "g1_think");
}
A._e.push(["g1new", "نجم الصف الأول", "أنهِ ألعاب الصف الأول الخمس الجديدة", "trophy", function () { return ids.every(function (i) { return A.zget(i).some(function (v) { return v > 0; }); }); }]);
};
})();
