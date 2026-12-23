/* ===== خمس ألعاب الصف الثاني الجديدة. معاينة: ?zg2=1 (و ?zg2=0 للإلغاء) — لا تغيّر شيئًا للزوار قبل النشر.
   المحتوى كله في DATA (قابل للتعديل من لوحة التحكم عبر game_content)، والتسجيل عبر خطّاف واحد ZGR2 من games.js.
   الصوت: مقطع «هلا» المخزّن إن وُجد (مجاني)، وإلا صوت الجهاز. هذا الملف لا يولّد صوتًا مدفوعًا أبدًا. ===== */
(function () {
"use strict";
var ON = false;
try {
  if (/[?&]zg2=1/.test(location.search)) sessionStorage.setItem("zg2", "1");
  if (/[?&]zg2=0/.test(location.search)) sessionStorage.removeItem("zg2");
  ON = sessionStorage.getItem("zg2") === "1";
} catch (e) { ON = /[?&]zg2=1/.test(location.search); }

/* ---------- المحتوى ---------- */
var DATA = {
/* [الصحيح, خطأ, خطأ, القاعدة, جملة] */
spell: {
 1: [
  ["مدرسة", "مدرسه", "مدرست", "تنتهي بتاء مربوطة (ة): عند الوصل ننطقها تاءً، فنقول «مدرستي».", "أذهب إلى المدرسة صباحًا."],
  ["حقيبة", "حقيبه", "حقيبت", "تاء مربوطة (ة): نقف عليها هاءً، ونكتبها بنقطتين.", "في الحقيبة كتب ودفاتر."],
  ["شجرة", "شجره", "شجرت", "تاء مربوطة (ة) في آخر الاسم المفرد المؤنث.", "جلسنا تحت الشجرة."],
  ["بيت", "بية", "بيه", "تاء مفتوحة (ت): تبقى تاءً حتى عند الوقف.", "بيت جدي واسع."],
  ["بنت", "بنة", "بنه", "تاء مفتوحة (ت): ننطقها تاءً دائمًا.", "هذه بنت مجتهدة."],
  ["وجه", "وجة", "وجت", "هذه هاء أصلية (ه) وليست تاء، فلا ننقطها: «وجهي».", "أغسل وجهي كل صباح."],
  ["عصفور", "عصفر", "عصفار", "فيها مدّ بالواو: الضمة طويلة فنكتب الواو.", "العصفور يغرد على الغصن."],
  ["جميل", "جمل", "جمييل", "فيها مدّ بالياء: نكتب ياءً واحدة.", "المنظر جميل."],
  ["كتاب", "كتب", "كتوب", "فيها مدّ بالألف: الفتحة طويلة فنكتب الألف.", "قرأت كتاب القصص."]
 ],
 2: [
  ["الشمس", "اشمس", "أشمس", "اللام الشمسية تُكتب ولا تُنطق.", "طلعت الشمس من الشرق."],
  ["التمر", "اتمر", "أتمر", "اللام الشمسية تُكتب ولا تُنطق، والتاء بعدها مشددة.", "التمر غذاء مفيد."],
  ["الدجاجة", "ادجاجة", "اددجاجة", "نكتب «ال» ثم الدال، ولو كانت اللام لا تُنطق.", "الدجاجة تبيض."],
  ["القمر", "اقمر", "ألقمر", "اللام القمرية تُكتب وتُنطق، وهمزة «ال» لا تُكتب.", "القمر منير في الليل."],
  ["أرنب", "ارنب", "إرنب", "همزة قطع مفتوحة تُكتب فوق الألف.", "الأرنب يقفز بسرعة."],
  ["إبرة", "ابرة", "أبرة", "همزة مكسورة تُكتب تحت الألف.", "الإبرة حادة فننتبه."],
  ["رأس", "راس", "رءس", "الهمزة هنا تُكتب على الألف لأن ما قبلها مفتوح.", "وضعت القبعة على رأسي."],
  ["ذئب", "ذيب", "ذأب", "الهمزة هنا على نبرة لأن الكسرة أقوى الحركات.", "الذئب يعيش في البرية."],
  ["سماء", "سما", "سمأ", "همزة على السطر بعد الألف.", "السماء صافية."],
  ["مؤمن", "مومن", "مأمن", "همزة على الواو لأن ما قبلها مضموم.", "المؤمن يحب الخير."]
 ],
 3: [
  ["كتابًا", "كتابن", "كتابنا", "التنوين يُنطق نونًا ولا يُكتب نونًا، ومع الفتح نزيد ألفًا.", "قرأت كتابًا مفيدًا."],
  ["قلمٌ", "قلمن", "قلمون", "تنوين الضم ضمتان فوق الحرف، لا حرف نون.", "هذا قلمٌ جديد."],
  ["عصا", "عصى", "عصاء", "أصل ألفها واو (عصوان)، فنكتبها ألفًا قائمة.", "يتوكأ الجد على عصا."],
  ["فتى", "فتا", "فتي", "أصل ألفها ياء (فتيان)، فنكتبها ألفًا مقصورة (ى).", "ساعد الفتى جاره."],
  ["مستشفى", "مستشفا", "مستشفي", "الألف في آخر الكلمة الطويلة تُكتب مقصورة (ى).", "زرنا المستشفى."],
  ["هذا", "هاذا", "هذى", "«هذا» كلمة خاصة: نمدّ الهاء نطقًا ولا نكتب الألف.", "هذا بيتنا."],
  ["ذلك", "ذالك", "ذلكا", "«ذلك» كلمة خاصة: ننطق المد ولا نكتبه.", "ذلك الجبل عالٍ."],
  ["لكن", "لاكن", "لكنن", "«لكن» تُنطق بمد بعد اللام ولا تُكتب الألف.", "الجو حار لكن البحر قريب."],
  ["معلّم", "معللم", "مععلم", "الشدة تعني حرفين مدغمين، نكتب حرفًا واحدًا فوقه شدة.", "المعلّم يشرح الدرس."]
 ]
},
/* [الاسم, الثمن, الصورة] */
bank: {
 1: [["قلم", 7, "i_pencil"], ["ممحاة", 4, "i_eraser"], ["دفتر", 12, "i_notebook"], ["كرة", 15, "26bd"], ["مسطرة", 6, "i_ruler"], ["ألوان", 18, "i_palette"]],
 2: [["كتاب قصص", 25, "i_book"], ["دمية دب", 32, "i_teddy"], ["حقيبة", 45, "i_bag"], ["ساعة", 38, "i_clock"], ["مظلة", 27, "x_umbrella"], ["فرشاة رسم", 23, "i_brush"]],
 3: [["دراجة صغيرة", 95, "1f6b2"], ["لوح رسم", 74, "i_board"], ["طائرة ورقية", 55, "1fa81"], ["مصباح قراءة", 66, "i_lamp"], ["صندوق أدوات", 82, "i_tools"], ["مجهر صغير", 90, "i_microscope"]]
},
/* [عدد المجموعات, في كل مجموعة, الأشياء, الوعاء, الصورة] */
mul: {
 1: [[2, 2, "تفاحتان", "طبق", "1f34e"], [3, 2, "سمكتان", "حوض", "1f41f"], [2, 5, "5 نجوم", "علبة", "2b50"], [4, 2, "زهرتان", "مزهرية", "1f33c"], [3, 5, "5 فراولات", "سلة", "1f353"], [2, 3, "3 بالونات", "يد", "1f388"], [5, 2, "جزرتان", "حزمة", "1f955"], [3, 3, "3 كرات", "صندوق", "26bd"]],
 2: [[3, 4, "4 تفاحات", "سلة", "1f34e"], [4, 3, "3 أسماك", "حوض", "1f41f"], [5, 3, "3 زهرات", "مزهرية", "1f33c"], [2, 6, "6 نجوم", "علبة", "2b50"], [4, 4, "4 كتب", "رف", "1f4d6"], [3, 5, "5 فراولات", "طبق", "1f353"], [5, 4, "4 جزرات", "حزمة", "1f955"], [4, 5, "5 بالونات", "يد", "1f388"]],
 3: [[4, 6, "6 نخلات", "صف", "1f334"], [6, 3, "3 سيارات", "موقف", "1f697"], [5, 5, "5 نجوم", "علبة", "2b50"], [3, 6, "6 تفاحات", "صندوق", "1f34e"], [6, 4, "4 بطات", "بركة", "1f986"], [4, 5, "5 أزهار", "حوض", "1f338"], [5, 6, "6 كرات", "شبكة", "26bd"], [6, 5, "5 فراشات", "حديقة", "1f98b"]]
},
/* قصة: {t, pic, s:[جمل], q:[["s",سؤال,رقم الجملة,شرح],["w",سؤال,"كلمة",شرح],["c",سؤال,[الصحيح,خطأ,خطأ],رقم جملة الدليل,شرح]]} */
read: {
 1: [
  { t: "قطة ليلى", pic: "1f431", s: ["عند ليلى قطة صغيرة.", "لون القطة أبيض.", "تحب القطة اللعب بالكرة.", "في الليل تنام القطة في سلتها."], q: [["s", "المس الجملة التي تخبرنا أين تنام القطة.", 3, "الجملة الأخيرة تقول إنها تنام في سلتها."], ["w", "ما لون القطة؟ المس الكلمة في القصة.", "أبيض", "قالت القصة: لون القطة أبيض."], ["c", "ما الهدية التي تُفرح القطة؟", ["كرة", "كتاب", "حقيبة"], 2, "نستنتج ذلك لأنها تحب اللعب بالكرة."]] },
  { t: "بذرة سالم", pic: "1f331", s: ["زرع سالم بذرة في حديقة البيت.", "كان يسقيها كل صباح.", "بعد أيام ظهرت ورقة خضراء.", "فرح سالم وأخبر أمه."], q: [["s", "المس الجملة التي تخبرنا ماذا ظهر بعد أيام.", 2, "ظهرت ورقة خضراء."], ["w", "متى كان سالم يسقي البذرة؟ المس الكلمة.", "صباح", "كان يسقيها كل صباح."], ["c", "لماذا نمت البذرة؟", ["لأن سالم كان يعتني بها", "لأن أمه اشترتها", "لأن سالم أخبر أمه"], 1, "السقي كل يوم ساعدها على النمو."]] },
  { t: "يوم في البحر", pic: "1f41f", s: ["ذهبت هند مع أسرتها إلى البحر يوم الجمعة.", "بنت هند قلعة من الرمل.", "رأى أخوها سمكة صغيرة.", "عادت الأسرة قبل غروب الشمس."], q: [["s", "المس الجملة التي تخبرنا ماذا بنت هند.", 1, "بنت قلعة من الرمل."], ["w", "في أي يوم ذهبت الأسرة؟ المس الكلمة.", "الجمعة", "ذهبوا يوم الجمعة."], ["c", "متى عادت الأسرة؟", ["في آخر النهار", "في الصباح الباكر", "في منتصف الليل"], 3, "قبل الغروب يعني آخر النهار."]] }
 ],
 2: [
  { t: "أمين في المكتبة", pic: "1f4da", s: ["زار أمين مكتبة المدرسة يوم الاثنين.", "اختار كتابًا عن النحل.", "قرأ أن النحلة تزور الأزهار لتجمع الرحيق.", "وعرف أن الرحيق يتحول إلى عسل داخل الخلية.", "أعاد الكتاب بعد أسبوع وحكى لأصدقائه ما تعلمه."], q: [["s", "المس الجملة التي تخبرنا أين يتحول الرحيق إلى عسل.", 3, "يتحول داخل الخلية."], ["w", "عن ماذا كان الكتاب؟ المس الكلمة.", "النحل", "كان كتابًا عن النحل."], ["c", "لماذا تزور النحلة الأزهار؟", ["لتجمع الرحيق", "لتنام فيها", "لتشرب ماء البحر"], 2, "تجمع الرحيق لتصنع العسل."]] },
  { t: "يوم المطر", pic: "1f327", s: ["استيقظت ريم فرأت الغيوم تملأ السماء.", "أخذت مظلتها الحمراء قبل أن تخرج.", "في الطريق بدأ المطر يهطل.", "رأت ريم جارتها الكبيرة تمشي بلا مظلة.", "مشت ريم بجانبها حتى وصلت الجارة إلى بيتها."], q: [["s", "المس الجملة التي تدل على أن ريم ساعدت جارتها.", 4, "مشت معها تحت المظلة حتى بيتها."], ["w", "ما لون المظلة؟ المس الكلمة.", "الحمراء", "مظلتها حمراء."], ["c", "لماذا أخذت ريم المظلة؟", ["لأنها توقعت المطر حين رأت الغيوم", "لأنها ذاهبة إلى البحر", "لأن الشمس حارة جدًا"], 0, "الغيوم علامة على قرب المطر."]] },
  { t: "نخلة جدي", pic: "1f334", s: ["في مزرعة جدي نخلة عالية.", "يسقيها جدي من الفلج.", "في الصيف ينضج رطبها.", "نجمع الرطب ونوزع منه على الجيران.", "يقول جدي: النخلة تعطينا خيرًا كثيرًا."], q: [["s", "المس الجملة التي تخبرنا ماذا نفعل بالرطب.", 3, "نجمعه ونوزع منه على الجيران."], ["w", "من أين يسقي الجد النخلة؟ المس الكلمة.", "الفلج", "يسقيها من الفلج."], ["c", "ماذا نعرف عن هذه الأسرة؟", ["أنها كريمة مع جيرانها", "أنها تبيع النخيل", "أنها لا تحب الرطب"], 3, "توزيع الرطب على الجيران كرم."]] }
 ],
 3: [
  { t: "السلحفاة البحرية", pic: "1f422", s: ["في ولاية صور شواطئ تزورها السلاحف البحرية.", "تخرج أنثى السلحفاة من البحر ليلًا.", "تحفر حفرة في الرمل وتضع فيها بيضها.", "بعد نحو شهرين تخرج الصغار وتتجه إلى البحر.", "لذلك لا نترك أضواء قوية على الشاطئ حتى لا تضيع الصغار طريقها."], q: [["s", "المس الجملة التي تخبرنا أين تضع السلحفاة بيضها.", 2, "تضعه في حفرة في الرمل."], ["w", "متى تخرج أنثى السلحفاة من البحر؟ المس الكلمة.", "ليلًا", "تخرج ليلًا حين يهدأ الشاطئ."], ["c", "لماذا نطفئ الأضواء القوية على الشاطئ؟", ["حتى لا تضيع الصغار طريقها إلى البحر", "حتى ينام الصيادون", "لأن السلاحف تخاف الرمل"], 4, "الأضواء تربك الصغار."]] },
  { t: "فكرة فاطمة", pic: "1f33b", s: ["لاحظت فاطمة أن نباتات الصف بدأت تذبل.", "فحصت التربة فوجدتها جافة تمامًا.", "اقترحت على زملائها جدولًا للسقي.", "صار يسقيها كل يوم طالب واحد.", "بعد أسبوع عادت الأوراق خضراء قوية."], q: [["s", "المس الجملة التي تبين الحل الذي اقترحته فاطمة.", 2, "الحل جدول للسقي."], ["w", "كيف وجدت فاطمة التربة؟ المس الكلمة.", "جافة", "وجدتها جافة."], ["c", "لماذا ذبلت النباتات؟", ["لأنها لم تكن تُسقى", "لأنها تُسقى كثيرًا", "لأن أوراقها خضراء"], 1, "التربة الجافة تعني أن الماء لم يصلها."]] },
  { t: "الحقيبة الضائعة", pic: "1f392", s: ["وجد يوسف حقيبة صغيرة في ساحة المدرسة.", "لم يفتحها بل حملها إلى المعلمة.", "قرأت المعلمة الاسم المكتوب على البطاقة.", "كانت الحقيبة لطالب في الصف الأول اسمه مازن.", "شكر مازن يوسف وكان سعيدًا جدًا."], q: [["s", "المس الجملة التي تدل على أمانة يوسف.", 1, "لم يفتحها وسلّمها للمعلمة."], ["w", "ما اسم صاحب الحقيبة؟ المس الكلمة.", "مازن", "صاحبها مازن."], ["c", "كيف عرفت المعلمة صاحب الحقيبة؟", ["من الاسم المكتوب على البطاقة", "من لون الحقيبة", "لأن يوسف يعرفه"], 2, "قرأت الاسم على البطاقة."]] }
 ]
},
/* مواقف الساعة: [الموقف, الساعة, الدقيقة] */
time: {
 1: [["يستيقظ سالم الساعة 6 تمامًا.", 6, 0], ["يبدأ طابور الصباح الساعة 7 تمامًا.", 7, 0], ["تنتهي المدرسة الساعة 1 تمامًا.", 1, 0], ["ينام خالد الساعة 8 تمامًا.", 8, 0], ["موعد الغداء الساعة 2 تمامًا.", 2, 0], ["تلعب مريم الساعة 5 تمامًا.", 5, 0]],
 2: [["تبدأ الحصة الأولى الساعة 7 والنصف.", 7, 30], ["موعد التمرين الساعة 4 والنصف.", 4, 30], ["تشرب مريم الحليب الساعة 6 والنصف.", 6, 30], ["يقرأ أحمد قصة الساعة 8 والنصف.", 8, 30], ["وقت الفسحة الساعة 9 والنصف.", 9, 30], ["يزور الأطفال جدهم الساعة 5 والنصف.", 5, 30]],
 3: [["تصل الحافلة الساعة 6 والربع.", 6, 15], ["يبدأ البرنامج الساعة 3 والربع.", 3, 15], ["موعد الطبيب الساعة 5 إلا ربعًا.", 4, 45], ["تغلق المكتبة الساعة 12 إلا ربعًا.", 11, 45], ["يسقي ناصر الزرع الساعة 4 والربع.", 4, 15], ["ينام الرضيع الساعة 8 إلا ربعًا.", 7, 45]]
}
};

/* ---------- تعديلات لوحة التحكم (جدول game_content). كل نص يُنظَّف، والقائمة الناقصة تُهمل ---------- */
var SCHEMA = { g2n_spell: [["w1", 7], ["w2", 7], ["w3", 7]], g2n_bank: [["i1", 4], ["i2", 4], ["i3", 4]], g2n_mul: [["m1", 7], ["m2", 7], ["m3", 7]], g2n_read: [["r1", 2], ["r2", 2], ["r3", 2]], g2n_time: [["c1", 4], ["c2", 4], ["c3", 4]] };
var KEYDATA = { w: "spell", i: "bank", m: "mul", r: "read", c: "time" };
var clean = function (v, n) { return String(v == null ? "" : v).replace(/[<>"'&`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, n || 120); };
var UP = /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/library\/games\/g2\/[A-Za-z0-9._-]{1,80}$/;
var pic = function (p) { p = String(p || ""); return /^[A-Za-z0-9_-]{1,30}$/.test(p) || UP.test(p) ? p : ""; };
var snd = function (u) { u = String(u || ""); return UP.test(u) ? u : ""; };
var uniq = function (a) { return a.every(function (x, j) { return a.indexOf(x) === j; }); };
var int = function (v, lo, hi) { var n = Number(String(v == null ? "" : v).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })); return String(v).trim() !== "" && n === Math.floor(n) && n >= lo && n <= hi ? n : null; };
var bare = function (w) { return String(w).replace(/[ً-ٰٟـ.،؛:!؟«»]/g, ""); };
function convert(key, r) {
  if (!r) return null;
  var k = key[0];
  if (k === "w") {
    var w = [clean(r.word, 20), clean(r.bad1, 20), clean(r.bad2, 20)], rule = clean(r.rule, 140);
    return w.every(Boolean) && uniq(w) && rule ? [w[0], w[1], w[2], rule, clean(r.sent, 80), snd(r.audio), pic(r.img)] : null;
  }
  if (k === "i") {
    var name = clean(r.name, 24), price = int(r.price, 1, key === "i1" ? 20 : key === "i2" ? 50 : 100);
    return name && price && pic(r.img) ? [name, price, pic(r.img)] : null;
  }
  if (k === "m") {
    var g = int(r.groups, 2, 6), e = int(r.each, 2, 6), what = clean(r.thing, 24), box = clean(r.box, 16);
    return g && e && what && box && pic(r.img) ? [g, e, what, box, pic(r.img)] : null;
  }
  if (k === "c") {
    var text = clean(r.text, 80), h = int(r.h, 1, 12), m = int(r.m, 0, 45);
    return text && h && m !== null && m % (key === "c1" ? 60 : key === "c2" ? 30 : 15) === 0 ? [text, h, m, snd(r.audio)] : null;
  }
  var s = String(r.text || "").split(/\n+/).map(function (x) { return clean(x, 90); }).filter(Boolean);
  var si = int(r.sAns, 1, s.length), ci = int(r.cEv, 1, s.length), word = clean(r.wAns, 20), opts = [clean(r.cA, 60), clean(r.cB, 60), clean(r.cC, 60)];
  var found = s.join(" ").split(" ").some(function (x) { return bare(x) === bare(word); });
  if (!(clean(r.title, 30) && s.length >= 3 && s.length <= 6 && si && ci && word && found && clean(r.sQ) && clean(r.wQ) && clean(r.cQ) && opts.every(Boolean) && uniq(opts))) return null;
  return { t: clean(r.title, 30), pic: pic(r.img) || "1f4d6", audio: snd(r.audio), s: s, q: [["s", clean(r.sQ), si - 1, clean(r.sWhy)], ["w", clean(r.wQ), word, clean(r.wWhy)], ["c", clean(r.cQ), opts, ci - 1, clean(r.cWhy)]] };
}
function apply(id, content) {
  (SCHEMA[id] || []).forEach(function (k) {
    var key = k[0], rows = content && Array.isArray(content[key]) ? content[key].slice(0, 20).map(function (r) { return convert(key, r); }).filter(Boolean) : [];
    if (rows.length >= k[1]) DATA[KEYDATA[key[0]]][key[1]] = rows;
  });
}
window.ZGR2_ADM = { data: DATA, schema: SCHEMA, apply: apply, check: function (key, r) { return convert(key, r) != null; } };
if (!ON) return;

var loaded = {};
function load(id, db) {
  if (!db || !db.url || !SCHEMA[id]) return null;
  if (!loaded[id]) {
    var c = new AbortController(), tm = setTimeout(function () { c.abort(); }, 1500);
    loaded[id] = fetch(db.url + "/rest/v1/game_content?select=data&game_id=eq." + id, { headers: { apikey: db.key, Authorization: "Bearer " + db.key }, signal: c.signal })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) { clearTimeout(tm); rows[0] && apply(id, rows[0].data); }).catch(function () {});
  }
  return loaded[id];
}

/* ---------- الصوت (بلا توليد مدفوع) ---------- */
var player = null, turn = 0, cache = {};
var muted = function () { try { return localStorage.getItem("hg_vmute") === "1"; } catch (e) { return false; } };
var spoken = function (t) { return String(t).replace(/×/g, " ضرب ").replace(/\+/g, " زائد ").replace(/=/g, " يساوي ").replace(/−/g, " ناقص ").replace(/[«»"()]/g, " ").replace(/\s+/g, " ").trim(); };
function hush() { turn++; try { player && player.pause(); } catch (e) {} try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} }
function device(text) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  try {
    var u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().filter(function (x) { return /^ar/i.test(x.lang); })[0];
    u.lang = v ? v.lang : "ar-SA"; if (v) u.voice = v; u.rate = 0.85;
    speechSynthesis.speak(u);
  } catch (e) {}
}
function play(url) { try { player = player || new Audio(); player.src = url; var p = player.play(); p && p.catch && p.catch(function () {}); } catch (e) {} }
/* المقطع المخزّن لنفس النص (إن سبق توليده في الموقع) يُشغَّل مجانًا، وإلا صوت الجهاز */
function stored(text, db) {
  if (!db || !db.url || !window.crypto || !crypto.subtle || text.length > 88) return Promise.resolve(null);
  if (!cache[text]) cache[text] = crypto.subtle.digest("SHA-256", new TextEncoder().encode("hala1|" + text)).then(function (b) {
    var h = Array.prototype.slice.call(new Uint8Array(b), 0, 12).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    var u = db.url + "/storage/v1/object/public/wiam/" + h + ".mp3";
    return fetch(u, { method: "HEAD" }).then(function (r) { return r.ok ? u : null; });
  }).catch(function () { return null; });
  return cache[text];
}
function say(text, db, audio) {
  hush(); if (muted()) return;
  if (audio) return play(audio);
  var t = spoken(text), mine = turn;
  stored(t, db).then(function (u) { if (mine !== turn || muted()) return; u ? play(u) : device(t); });
}
/* فتح صوت الجهاز على الآيفون من داخل ضغطة المستخدم */
var unlocked = false;
function unlock() { if (unlocked) return; unlocked = true; try { window.speechSynthesis && speechSynthesis.speak(new SpeechSynthesisUtterance("")); } catch (e) {} }

/* ---------- التسجيل ---------- */
(window.ZEXT = window.ZEXT || []).push(function (A) {
var K = A.K, st = A.st;
var IM = function (c, cls, alt) { return '<img class="g2i ' + (cls || "") + '" src="' + (UP.test(c) ? c : "../images/zad/" + c + ".webp") + '" alt="' + (alt || "") + '" draggable="false">'; };
var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
/* إعدادات لوحة التحكم (game_meta): الصعوبة ١–٣ تنزل أو ترفع المستوى خطوة، والمراحل ١–٣ تقصّر الجولة */
var DIFF = 2, PART = 1;
var lv = function () { return Math.max(1, Math.min(3, (A.zl.m ? 3 : A.zl.l || 1) + DIFF - 2)); };
var test = function () { return !!A.zl.m; };
var count = function () { return Math.max(1, Math.ceil((test() ? 6 : [5, 6, 7][lv() - 1]) * PART)); };
function btn(cls, html, label) { var b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html; if (label) b.setAttribute("aria-label", label); return b; }
function shake(b) { b.classList.add("shake"); setTimeout(function () { b.classList.remove("shake"); }, 450); }

/* محرّك الجولات: mk(s, i). النجوم من الإجابات الصحيحة من أول محاولة، بلا أي مؤقّت ولا عقوبة */
function run(t, n, msg, mk) {
  var i = 0, first = 0;
  function next() {
    if (!t.isConnected) return;
    hush();
    if (i >= n) return A.T(t, first, n, msg);
    A.X(n, i);
    t.innerHTML = '<div class="g2" dir="rtl"><div class="g2top"><img class="g2owl" src="../images/owl/sm/owl-explaining.webp" alt="بومة زاد" draggable="false"><p class="g2q" aria-live="polite"></p><button type="button" class="g2say" aria-label="اسمع مرة أخرى">🔊</button></div><div class="g2b"></div><button type="button" class="g2hint" hidden>💡 تلميح</button><p class="g2fb" role="status"></p><div class="g2why" hidden><p></p><button type="button" class="g2next">التالي ◀</button></div></div>';
    var box = t.querySelector(".g2"), q = box.querySelector(".g2q"), fb = box.querySelector(".g2fb"), owl = box.querySelector(".g2owl"), hb = box.querySelector(".g2hint"), why = box.querySelector(".g2why");
    var last = "", clip = "", hint = null;
    var s = {
      el: box.querySelector(".g2b"), miss: 0, done: false,
      alive: function () { return box.isConnected; },
      say: function (text, audio) { say(text, A.db, audio); },
      ask: function (text, voice, audio) { q.textContent = text; last = voice || text; clip = audio || ""; setTimeout(function () { box.isConnected && !s.done && say(last, A.db, clip); }, 250); },
      pose: function (p) { owl.src = "../images/owl/sm/owl-" + p + ".webp"; },
      hint: function (fn) { hint = fn; hb.hidden = !fn || test(); },
      note: function (text) { fb.className = "g2fb"; fb.textContent = text; },
      step: function (text) { A.snd.ok(); fb.className = "g2fb ok"; fb.textContent = text || "أحسنت!"; },
      bad: function (text) { s.miss++; A.snd.bad(); s.pose("encouraging"); fb.className = "g2fb no"; fb.textContent = text || "حاول مرة أخرى"; say(fb.textContent, A.db); },
      end: function (title, explain) {
        if (s.done) return; s.done = true;
        if (!s.miss) first++;
        A.snd.ok(); s.pose("success"); hb.hidden = true;
        fb.className = "g2fb ok"; fb.textContent = title || "أحسنت!";
        why.hidden = false; why.querySelector("p").textContent = explain || ""; why.querySelector("p").hidden = !explain;
        say((title || "أحسنت") + ". " + (explain || ""), A.db);
        var nx = why.querySelector(".g2next"); nx.textContent = i + 1 >= n ? "النتيجة ◀" : "التالي ◀";
        nx.onclick = function () { nx.disabled = true; i++; next(); };
        setTimeout(function () { nx.isConnected && nx.scrollIntoView && nx.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 60);
      }
    };
    box.querySelector(".g2say").onclick = function () { say(last, A.db, clip); };
    hb.onclick = function () { hint && !s.done && hint(); };
    mk(s, i);
  }
  next();
}
/* أزرار اختيار: الخطأ يُعطَّل دون عقوبة */
function choose(s, host, list, right, cls, onRight, onWrong) {
  list.forEach(function (x) {
    var b = btn(cls || "g2w", x.html);
    b.dataset.v = x.v;
    b.onclick = function () {
      if (s.done || b.disabled) return;
      if (x.v === right) { b.classList.add("win"); onRight(); }
      else { b.classList.add("off"); b.disabled = true; shake(b); onWrong(x); }
    };
    host.appendChild(b);
  });
}
var glow = function (host, v) { Array.prototype.forEach.call(host.children, function (b) { if (b.dataset.v === String(v)) b.classList.add("hint"); }); };

/* ١) سباق الإملاء: كل إجابة صحيحة تقدّم البومة خطوة نحو خط النهاية (بلا مؤقّت) */
function gSpell(t) {
  var L = lv(), n = count(), list = mix(DATA.spell[L]).slice(0, n);
  n = list.length;
  run(t, n, "وصلت إلى خط النهاية!", function (s, i) {
    var c = list[i];
    s.el.innerHTML = '<div class="g2track" aria-label="تقدّمت ' + i + " من " + n + '"><span class="g2run" style="--p:' + i / n + '"><img src="../images/owl/sm/owl-success.webp" alt=""></span><b>' + IM("x_flag") + "</b></div>" + (c[6] ? IM(c[6], "g2big") : "") + '<div class="g2bank"></div>';
    var run_ = s.el.querySelector(".g2run"), bank = s.el.querySelector(".g2bank");
    s.ask("اسمع ثم اختر الكتابة الصحيحة", "اكتب كلمة " + c[0] + ". " + (c[4] || ""), c[5]);
    s.hint(function () { s.note("انتبه: " + c[3]); s.say(c[4] || c[0], c[5]); });
    choose(s, bank, mix([c[0], c[1], c[2]]).map(function (w) { return { v: w, html: w }; }), c[0], "g2w big", function () {
      run_.style.setProperty("--p", (i + 1) / n);
      s.end("صحيح: " + c[0], c[3]);
    }, function () { s.bad("ليست هذه. " + c[3]); if (s.miss >= 2) glow(bank, c[0]); });
  });
}

/* ٢) بنك الأرقام: عملة لعب تعليمية. عدّ الخزنة، محفظة الثمن المناسب، دفتر الحساب */
function coins(v) {
  var out = [];
  [20, 10, 5, 1].forEach(function (d) { while (v >= d) { out.push(d); v -= d; } });
  return out;
}
var coinHtml = function (d) { return '<span class="g2coin d' + d + '"><b>' + d + "</b></span>"; };
var purse = function (list) { return '<span class="g2coins">' + list.map(coinHtml).join("") + "</span>"; };
function gBank(t) {
  var L = lv(), n = count(), max = [20, 50, 100][L - 1], items = mix(DATA.bank[L]);
  run(t, n, "أنت أمين بنك ماهر!", function (s, i) {
    var kind = ["count", "pay", "book"][i % 3], it = items[i % items.length];
    var tag = '<p class="g2tag">🏦 ' + { count: "عدّ الخزنة", pay: "محفظة الشراء", book: "دفتر الادخار" }[kind] + " · ريال زاد (عملة لعب)</p>";
    if (kind === "count") {
      var total = rnd(Math.round(max / 3), max), list = mix(coins(total));
      s.el.innerHTML = tag + '<div class="g2safe">' + purse(list) + '</div><div class="g2bank"></div>';
      var bank = s.el.querySelector(".g2bank");
      s.ask("كم ريال زاد في الخزنة؟");
      s.hint(function () {
        var sum = 0, sorted = list.slice().sort(function (a, b) { return b - a; });
        s.el.querySelector(".g2safe").innerHTML = purse(sorted);
        s.note("ابدأ بالأكبر: " + sorted.map(function (d) { sum += d; return sum; }).join(" ثم "));
      });
      choose(s, bank, mix([total, total + (L === 1 ? 1 : 10), Math.max(1, total - (L === 1 ? 2 : 5))]).map(function (v) { return { v: v, html: String(v) }; }), total, "g2w", function () {
        s.end("في الخزنة " + total + " ريال زاد", "نعدّ القطع الكبيرة أولًا ثم الصغيرة.");
      }, function () { s.bad("عُدّ القطع مرة أخرى، وابدأ بالأكبر"); if (s.miss >= 2) glow(bank, total); });
      return;
    }
    if (kind === "pay") {
      var price = it[1], more = price + (L === 1 ? 2 : 5), less = Math.max(1, price - (L === 1 ? 1 : 5));
      s.el.innerHTML = tag + '<div class="g2item">' + IM(it[2], "g2big") + "<b>" + it[0] + "</b><em>" + price + ' ريال زاد</em></div><div class="g2list"></div>';
      var host = s.el.querySelector(".g2list");
      s.ask("أي محفظة فيها ثمن " + it[0] + " تمامًا؟", "أي محفظة فيها " + price + " ريال زاد تمامًا؟");
      s.hint(function () { s.note("اجمع قطع كل محفظة، وابحث عن " + price); });
      choose(s, host, mix([price, more, less]).map(function (v) { return { v: v, html: purse(coins(v)) }; }), price, "g2opt", function () {
        s.end("المبلغ المناسب " + price, coins(price).join(" + ") + " = " + price);
      }, function (x) { s.bad(x.v > price ? "هذه المحفظة فيها " + x.v + "، أكثر من الثمن" : "هذه المحفظة فيها " + x.v + "، لا تكفي"); });
      return;
    }
    /* دفتر الادخار: رصيد، ثم إيداع وسحب */
    var IN = ["ادّخرت من مصروفك", "هدية من جدك", "جائزة التفوق"], OUT = ["اشتريت عصيرًا", "تصدّقت للمحتاجين", "اشتريت قلمًا"];
    var cap = [20, 50, 100][L - 1], start = rnd(Math.ceil(cap / 4), Math.floor(cap / 2)), bal = start, rows = [["الرصيد أولًا", start]], steps = [String(start)];
    for (var k = 0; k < (L === 1 ? 1 : 2); k++) {
      var dep = L === 1 ? i % 2 === 0 : k === 0, amt = rnd(1, Math.max(2, Math.floor(cap / 4)));
      if (!dep && amt >= bal) amt = Math.max(1, bal - 1);
      bal += dep ? amt : -amt;
      rows.push([mix(dep ? IN : OUT)[0], (dep ? "+ " : "− ") + amt]); steps.push((dep ? "+ " : "− ") + amt);
    }
    s.el.innerHTML = tag + '<table class="g2book"><tbody>' + rows.map(function (r) { return "<tr><th>" + r[0] + '</th><td dir="ltr">' + r[1] + "</td></tr>"; }).join("") + '<tr><th>الرصيد الآن</th><td class="g2now">؟</td></tr></tbody></table><div class="g2bank"></div>';
    var opts = s.el.querySelector(".g2bank");
    s.ask("كم صار رصيدك في البنك؟", "كان رصيدك " + start + ". " + rows.slice(1).map(function (r) { return r[0] + " " + (r[1].charAt(0) === "+" ? "فزاد " : "فنقص ") + r[1].slice(2); }).join(". ") + ". كم صار رصيدك؟");
    s.hint(function () { s.note("الإيداع نجمعه (+) والسحب نطرحه (−)، سطرًا سطرًا."); });
    var near = [bal, bal + rnd(1, 3), Math.max(0, bal - rnd(1, 3))];
    if (near[2] === bal) near[2] = bal + 5;
    choose(s, opts, mix(near).map(function (v) { return { v: v, html: String(v) }; }), bal, "g2w", function () {
      s.el.querySelector(".g2now").textContent = bal;
      var sum = steps.join(" ") + " = " + bal;
      if (L === 1 || it[1] === bal) return s.end("رصيدك " + bal, sum);
      /* خطوة ثانية: هل يكفي للشراء؟ */
      var ok = bal >= it[1];
      s.step("رصيدك " + bal);
      opts.innerHTML = "";
      s.ask("هل يكفي رصيدك لشراء " + it[0] + " بثمن " + it[1] + "؟");
      choose(s, opts, [{ v: true, html: "نعم يكفي" }, { v: false, html: "لا يكفي" }], ok, "g2w", function () {
        s.end(ok ? "نعم، يكفي ويبقى " + (bal - it[1]) : "لا، ينقصك " + (it[1] - bal), ok ? bal + " − " + it[1] + " = " + (bal - it[1]) : "ادّخر أكثر ثم اشترِ. " + it[1] + " − " + bal + " = " + (it[1] - bal));
      }, function () { s.bad("قارن رصيدك " + bal + " بالثمن " + it[1]); });
    }, function () { s.bad("احسب سطرًا سطرًا"); if (s.miss >= 2) glow(opts, bal); });
  });
}

/* ٣) عالم الضرب: قفزات الضفدع، زراعة الصفوف، ثم ربط الجمع المتكرر بعلامة الضرب */
var plus = function (g, e) { return new Array(g + 1).join(e + " + ").slice(0, -3); };
var eq = function (x) { return '<bdi dir="ltr">' + x + "</bdi>"; };
var many2 = function (n, two, plural) { return n === 2 ? two : n + " " + plural; };
function gMul(t) {
  var L = lv(), n = count(), list = mix(DATA.mul[L]);
  run(t, n, "فتحت كل جزر عالم الضرب!", function (s, i) {
    var p = list[i % list.length], g = p[0], e = p[1], total = g * e, kind = ["jump", "field", "link"][i % 3];
    var island = '<div class="g2isles" aria-label="الجزيرة ' + (i % 3 + 1) + '">' + [["1f438", "بحيرة القفز"], ["1f331", "حقل الصفوف"], ["1f511", "قلعة الرمز"]].map(function (x, k) { return '<span class="' + (k === i % 3 ? "now" : "") + '">' + IM(x[0]) + "<small>" + x[1] + "</small></span>"; }).join("") + "</div>";
    var explain = many2(g, "مجموعتان", "مجموعات") + "، في كل مجموعة " + e + ": " + plus(g, e) + " = " + total + "، أي " + g + " × " + e + " = " + total;
    if (kind === "jump") {
      var jumps = 0;
      s.el.innerHTML = island + '<div class="g2line" dir="ltr"></div><p class="g2sum" dir="ltr"></p><div class="g2ctl"></div><div class="g2bank"></div>';
      var line = s.el.querySelector(".g2line"), sum = s.el.querySelector(".g2sum"), ctl = s.el.querySelector(".g2ctl"), bank = s.el.querySelector(".g2bank");
      for (var k = 0; k <= total; k++) line.insertAdjacentHTML("beforeend", '<i class="' + (k % e === 0 ? "mark" : "") + '"><em>' + (test() && k ? "" : k % e === 0 ? k : "") + "</em></i>");
      line.firstChild.insertAdjacentHTML("afterbegin", IM("1f438", "g2frog"));
      s.ask("اقفز " + many2(g, "مرتين", "مرات") + "، كل قفزة " + e + ". أين يصل الضفدع؟");
      var go = btn("g2go", "اقفز 🐸");
      go.onclick = function () {
        if (jumps >= g) return;
        jumps++;
        var cell = line.children[jumps * e]; cell.insertBefore(line.querySelector(".g2frog"), cell.firstChild);
        sum.textContent = plus(jumps, e) + (jumps < g ? "" : " = ؟");
        cell.scrollIntoView && cell.scrollIntoView({ block: "nearest", inline: "center" });
        s.say(String(e));
        if (jumps === g) {
          go.hidden = true;
          line.querySelectorAll("em").forEach(function (x) { if (x.textContent === String(total)) x.textContent = "؟"; });
          choose(s, bank, mix([total, total + e, total - e]).map(function (v) { return { v: v, html: String(v) }; }), total, "g2w", function () { s.end("وصل إلى " + total, explain); }, function () { s.bad("اجمع القفزات: " + plus(g, e)); if (s.miss >= 2) glow(bank, total); });
        }
      };
      ctl.appendChild(go);
      s.hint(function () { s.note("كل قفزة تزيد " + e + ". اضغط «اقفز» " + many2(g, "مرتين", "مرات") + "."); });
      return;
    }
    if (kind === "field") {
      var rows = 1, per = 1;
      s.el.innerHTML = island + '<p class="g2story">' + IM(p[4]) + " جهّز " + many2(g, "صفين", "صفوف") + "، في كل صف " + e + '</p><div class="g2field"></div><p class="g2sum" dir="ltr"></p><div class="g2ctl"></div>';
      var field = s.el.querySelector(".g2field"), tot = s.el.querySelector(".g2sum"), pad = s.el.querySelector(".g2ctl");
      var draw = function () {
        field.innerHTML = "";
        for (var r = 0; r < rows; r++) { var h = '<div class="g2row">'; for (var c = 0; c < per; c++) h += IM(p[4]); field.insertAdjacentHTML("beforeend", h + "</div>"); }
        tot.textContent = test() ? "" : plus(rows, per);
      };
      s.ask("ازرع " + many2(g, "صفين", "صفوف") + "، في كل صف " + e);
      [["الصفوف", function (d) { rows = Math.max(1, Math.min(6, rows + d)); }, function () { return rows; }], ["في كل صف", function (d) { per = Math.max(1, Math.min(6, per + d)); }, function () { return per; }]].forEach(function (c) {
        var wrap = document.createElement("div"); wrap.className = "g2stepper"; wrap.innerHTML = "<span>" + c[0] + ' <b>1</b></span>';
        var m = btn("g2step", "−", "أنقص " + c[0]), a = btn("g2step", "+", "زد " + c[0]);
        [[m, -1], [a, 1]].forEach(function (x) { x[0].onclick = function () { if (s.done) return; c[1](x[1]); wrap.querySelector("b").textContent = c[2](); draw(); }; wrap.appendChild(x[0]); });
        pad.appendChild(wrap);
      });
      var ok = btn("g2go", "تم الزرع ✓");
      ok.onclick = function () {
        if (s.done) return;
        if (rows === g && per === e) { field.classList.add("win"); tot.textContent = plus(g, e) + " = " + total; return s.end("حقل رائع: " + total, explain); }
        s.bad(rows !== g ? "عدد الصفوف يجب أن يكون " + g : "في كل صف " + e);
      };
      pad.appendChild(ok); draw();
      s.hint(function () { s.note("الصف هو السطر الأفقي. نريد " + many2(g, "سطرين", "أسطر") + "، في كل سطر " + e + "."); });
      return;
    }
    var groups = ""; for (var j = 0; j < g; j++) { var h = ""; for (var m2 = 0; m2 < e; m2++) h += IM(p[4]); groups += '<span class="g2grp">' + h + "</span>"; }
    var right = g + " × " + e;
    var wrong = [g + " + " + e, g + " × " + (e + 1), (g + 1) + " × " + e].filter(function (x) { return x !== right && x !== e + " × " + g; });
    s.el.innerHTML = island + '<p class="g2story">في كل ' + p[3] + " " + p[2] + '</p><div class="g2groups">' + groups + '</div><p class="g2sum">' + eq(plus(g, e) + " = " + total) + '</p><div class="g2bank"></div>';
    var b2 = s.el.querySelector(".g2bank");
    s.ask("أيّ عملية ضرب تعني هذا الجمع؟", "عندنا " + many2(g, "مجموعتان", "مجموعات") + "، في كل مجموعة " + e + ". أي عملية ضرب تعني هذا الجمع؟");
    s.hint(function () { s.note("العدد الأول: كم مجموعة؟ والثاني: كم في كل مجموعة؟"); });
    choose(s, b2, mix([right].concat(mix(wrong).slice(0, 2))).map(function (v) { return { v: v, html: eq(v) }; }), right, "g2w", function () { s.end(g + " × " + e + " = " + total, explain); }, function () { s.bad("عُدّ المجموعات، ثم ما في كل مجموعة"); if (s.miss >= 2) glow(b2, right); });
  });
}

/* ٤) رحلة القارئ الذكي: الإجابة من داخل النص (المس الجملة أو الكلمة)، والاستنتاج مع دليله */
function gRead(t) {
  var L = lv(), stories = mix(DATA.read[L]).slice(0, 2), qs = [];
  stories.forEach(function (st_, k) { st_.q.forEach(function (q, j) { qs.push([st_, q, j, k]); }); });
  var n = Math.max(1, Math.ceil(qs.length * PART));
  run(t, n, "أنهيت الرحلة، أنت قارئ ذكي!", function (s, i) {
    var story = qs[i][0], q = qs[i][1], kind = q[0];
    var road = '<div class="g2road" aria-label="المحطة ' + (i + 1) + " من " + n + '">' + qs.slice(0, n).map(function (x, k) { return '<span class="' + (k < i ? "got" : k === i ? "now" : "") + '"></span>'; }).join("") + "</div>";
    s.el.innerHTML = road + '<div class="g2page"><h3>' + IM(story.pic) + story.t + '</h3><button type="button" class="g2listen">🔊 اسمع القصة</button><div class="g2text"></div></div><div class="g2bank"></div>';
    var text = s.el.querySelector(".g2text"), bank = s.el.querySelector(".g2bank");
    var full = story.s.join(" ");
    s.el.querySelector(".g2listen").onclick = function () { s.say(full, story.audio); };
    var proof = function (idx) { var x = text.querySelectorAll(".g2sent")[idx]; x && x.classList.add("win"); };
    var render = function (mode, onPick) {
      text.innerHTML = "";
      story.s.forEach(function (sent, si) {
        if (mode === "w") {
          var p = document.createElement("p"); p.className = "g2sent";
          sent.split(" ").forEach(function (w) { var b = btn("g2word", w); b.onclick = function () { onPick(bare(w), b); }; p.appendChild(b); p.appendChild(document.createTextNode(" ")); });
          text.appendChild(p);
        } else if (mode === "s") {
          var b = btn("g2sent tap", sent); b.onclick = function () { onPick(si, b); }; text.appendChild(b);
        } else text.appendChild(Object.assign(document.createElement("p"), { className: "g2sent", textContent: sent }));
      });
    };
    if (kind === "c") {
      render("", null);
      s.ask(q[1]);
      s.hint(function () { s.note("فكّر: ما الجملة التي تساعدك؟"); text.querySelectorAll(".g2sent")[q[3]].classList.add("hint"); });
      choose(s, bank, mix(q[2]).map(function (v) { return { v: v, html: v }; }), q[2][0], "g2opt", function () {
        s.step("استنتاج صحيح! الآن أين الدليل؟");
        bank.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
        s.ask("المس الجملة التي تدل على إجابتك");
        s.hint(function () { text.querySelectorAll(".g2sent")[q[3]].classList.add("hint"); });
        render("s", function (si, b) {
          if (s.done) return;
          if (si === q[3]) { proof(si); b.classList.add("win"); s.end("وجدت الدليل!", q[4]); }
          else { shake(b); s.bad("اقرأ الجمل مرة أخرى، أيّها يدل على الإجابة؟"); }
        });
      }, function () { s.bad("اقرأ القصة مرة أخرى"); });
      return;
    }
    render(kind, function (v, b) {
      if (s.done) return;
      if (kind === "s" ? v === q[2] : v === bare(q[2])) { b.classList.add("win"); s.end("أحسنت! وجدتها في النص", q[3]); }
      else { shake(b); s.bad(kind === "s" ? "ليست هذه الجملة" : "ليست هذه الكلمة"); }
    });
    s.ask(q[1]);
    s.hint(function () {
      var idx = kind === "s" ? q[2] : story.s.findIndex(function (x) { return x.split(" ").some(function (w) { return bare(w) === bare(q[2]); }); });
      var x = text.querySelectorAll(".g2sent")[idx]; x && x.classList.add("hint");
      s.note(kind === "s" ? "انظر إلى الجملة المضيئة" : "الكلمة في السطر المضيء");
    });
  });
}

/* ٥) تحدي الزمن والطبيعة: اضبط الساعة، تقويم اللعبة، لوحة الطقس، عجلة الفصول */
var DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
var SKY = [["2600", "مشمس", "مشمسًا"], ["1f327", "ممطر", "ممطرًا"], ["2601", "غائم", "غائمًا"], ["x_wind", "عاصف", "عاصفًا"]];
var SEASONS = [["الشتاء", "1f327", "الجو بارد وقد تمطر."], ["الربيع", "1f338", "تتفتح الأزهار ويعتدل الجو."], ["الصيف", "2600", "الجو حار، وينضج الرطب."], ["الخريف", "1f33e", "يخف الحر، وتتساقط أوراق بعض الأشجار."]];
function clockSvg(h, m) {
  var out = '<svg class="g2clock" viewBox="0 0 120 120" role="img" aria-label="ساعة بعقارب"><circle cx="60" cy="60" r="56" fill="#fff" stroke="#5B2FC9" stroke-width="5"/>';
  for (var k = 1; k <= 12; k++) { var a = k * Math.PI / 6; out += '<text x="' + (60 + 43 * Math.sin(a)).toFixed(1) + '" y="' + (64 - 43 * Math.cos(a)).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#2b1b5e">' + k + "</text>"; }
  var ha = (h % 12 + m / 60) * 30, ma = m * 6;
  return out + '<line x1="60" y1="60" x2="60" y2="34" stroke="#2b1b5e" stroke-width="5" stroke-linecap="round" transform="rotate(' + ha + ' 60 60)"/><line x1="60" y1="60" x2="60" y2="22" stroke="#F5B301" stroke-width="4" stroke-linecap="round" transform="rotate(' + ma + ' 60 60)"/><circle cx="60" cy="60" r="4" fill="#5B2FC9"/></svg>';
}
var timeName = function (h, m) { return m === 0 ? h + " تمامًا" : m === 30 ? h + " والنصف" : m === 15 ? h + " والربع" : (h % 12 + 1) + " إلا ربعًا"; };
function gTime(t) {
  var L = lv(), n = count(), list = mix(DATA.time[L]);
  run(t, n, "أنت خبير الزمن والطبيعة!", function (s, i) {
    var kind = ["clock", "cal", "sky", "season"][i % 4], round = Math.floor(i / 4);
    var tag = '<p class="g2tag">' + { clock: "🕒 اضبط الساعة", cal: "📅 تقويم اللعبة", sky: "⛅ لوحة الطقس", season: "🍃 عجلة الفصول" }[kind] + "</p>";
    if (kind === "clock") {
      var c = list[round % list.length], h = c[1] === 12 ? 6 : 12, m = 0, step = [60, 30, 15][L - 1];
      s.el.innerHTML = tag + '<div class="g2face"></div><div class="g2ctl"></div>';
      var face = s.el.querySelector(".g2face"), ctl = s.el.querySelector(".g2ctl");
      var draw = function () { face.innerHTML = clockSvg(h, m); };
      var hb = btn("g2w", "عقرب الساعات ↻"), mb = btn("g2w gold", "عقرب الدقائق ↻"), ok = btn("g2go", "هكذا ✓");
      hb.onclick = function () { if (s.done) return; h = h % 12 + 1; draw(); };
      mb.onclick = function () { if (s.done) return; m = (m + step) % 60; draw(); };
      ok.onclick = function () {
        if (s.done) return;
        if (h === c[1] && m === c[2]) return s.end("الساعة " + timeName(h, m), m === 0 ? "العقرب الطويل على 12، والقصير على " + h + "." : "العقرب الطويل على " + (m / 5) + "، وهذا يعني " + m + " دقيقة.");
        s.bad(m !== c[2] ? "انظر إلى العقرب الطويل (الدقائق)" : "انظر إلى العقرب القصير (الساعات)");
      };
      ctl.appendChild(hb); if (L > 1) ctl.appendChild(mb); ctl.appendChild(ok); draw();
      s.ask(c[0] + " اضبط الساعة.", c[0] + " اضبط الساعة", c[3]);
      s.hint(function () { s.note("القصير للساعات، والطويل للدقائق: 12 تمامًا، و6 نصف، و3 ربع، و9 إلا ربعًا."); });
      return;
    }
    if (kind === "cal") {
      var first = rnd(0, 6), dayOf = function (d) { return (first + d - 1) % 7; }, target, question, how;
      if (L === 1) {
        var wd = rnd(0, 6); target = 1 + (wd - first + 7) % 7; question = "المس أول يوم " + DAYS[wd] + " في الشهر."; how = "ننظر في عمود " + DAYS[wd] + " ونأخذ أول تاريخ.";
      } else if (L === 2) {
        var d = rnd(3, 20), mode = mix([[7, "بعد أسبوع"], [-2, "قبل يومين"], [2, "بعد يومين"]])[0]; target = d + mode[0];
        question = "اليوم " + DAYS[dayOf(d)] + " " + d + ". المس موعد الرحلة " + mode[1] + "."; how = mode[0] === 7 ? "الأسبوع 7 أيام: " + d + " + 7 = " + target : "نعدّ يومين " + (mode[0] > 0 ? "إلى الأمام" : "إلى الخلف") + " فنصل إلى " + target;
      } else {
        var d3 = rnd(1, 12), m3 = mix([[14, "بعد أسبوعين"], [10, "بعد 10 أيام"], [-1, "قبله بيوم"]])[0]; if (d3 + m3[0] < 1) d3 = 2; target = d3 + m3[0];
        question = "معرض الكتاب يوم " + d3 + ". المس التاريخ " + m3[1] + "."; how = d3 + (m3[0] > 0 ? " + " + m3[0] : " − 1") + " = " + target + "، وهو يوم " + DAYS[dayOf(target)] + ".";
      }
      var h_ = '<div class="g2cal">' + ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"].map(function (x) { return "<small>" + x + "</small>"; }).join("");
      for (var b0 = 0; b0 < first; b0++) h_ += "<i></i>";
      s.el.innerHTML = tag + h_ + "</div>";
      var cal = s.el.querySelector(".g2cal");
      for (var day = 1; day <= 30; day++) (function (day) {
        var b = btn("g2day", String(day)); b.dataset.v = day;
        b.onclick = function () { if (s.done) return; if (day === target) { b.classList.add("win"); s.end("صحيح، " + DAYS[dayOf(day)] + " " + day, how); } else { shake(b); s.bad("ليس " + day + ". عُدّ على التقويم خطوة خطوة"); if (s.miss >= 2) glow(cal, target); } };
        cal.appendChild(b);
      })(day);
      s.ask(question);
      s.hint(function () { s.note(L === 1 ? "أسماء الأيام في أعلى الأعمدة." : "السطر الواحد أسبوع (7 أيام): النزول سطرًا يعني أسبوعًا."); });
      return;
    }
    if (kind === "sky") {
      var week = [0, 1, 2, 3, 4].map(function () { return rnd(0, 3); }), want = rnd(0, 3), at = rnd(0, 4);
      week[at] = want;
      var table = '<div class="g2week">' + week.map(function (w, k) { return '<button type="button" class="g2wx" data-v="' + w + '">' + IM(SKY[w][0], "", SKY[w][1]) + "<b>" + DAYS[k] + "</b><small>" + SKY[w][1] + "</small></button>"; }).join("") + "</div>";
      s.el.innerHTML = tag + table + '<div class="g2bank"></div>';
      var host = s.el.querySelector(".g2week"), bank = s.el.querySelector(".g2bank"), many = week.filter(function (w) { return w === want; }).length;
      if (L === 1) {
        s.ask(want === 1 ? "المس يومًا نحتاج فيه إلى المظلة." : "المس يومًا " + SKY[want][2] + ".");
        host.querySelectorAll(".g2wx").forEach(function (b) { b.onclick = function () { if (s.done) return; if (+b.dataset.v === want) { b.classList.add("win"); s.end("صحيح، يوم " + b.querySelector("b").textContent, "رمز " + SKY[want][1] + " يدل على حالة الطقس ذلك اليوم."); } else { shake(b); s.bad("انظر إلى رمز كل يوم"); } }; });
        s.hint(function () { glow(host, want); });
        return;
      }
      var value = many, qtext = "كم يومًا كان " + SKY[want][2] + " هذا الأسبوع؟", how2 = "نعدّ الرموز المتشابهة: " + many + ".";
      if (L === 3) {
        var rest = week.filter(function (w) { return w !== want; }).length; value = rest; qtext = "كم يومًا لم يكن " + SKY[want][2] + "؟"; how2 = "أيام الدراسة 5، وعدد الأيام ذات الرمز " + SKY[want][1] + " هو " + many + "، إذن 5 − " + many + " = " + rest + ".";
      }
      s.ask(qtext);
      s.hint(function () { glow(host, want); s.note("الأيام المضيئة حالتها " + SKY[want][1]); });
      choose(s, bank, mix([value, (value + 1) % 6, (value + 2) % 6]).map(function (v) { return { v: v, html: String(v) }; }), value, "g2w", function () { s.end("صحيح: " + value, how2); }, function () { s.bad("عُدّ مرة أخرى بهدوء"); if (s.miss >= 2) glow(bank, value); });
      return;
    }
    var now = rnd(0, 3), mv = L === 1 ? 1 : L === 2 ? 3 : 2, goal = (now + mv) % 4, pos = now;
    var phrase = L === 1 ? "الذي يأتي بعده" : L === 2 ? "الذي جاء قبله" : "الذي يأتي بعد فصلين";
    s.el.innerHTML = tag + '<div class="g2wheel" aria-live="polite"></div><div class="g2ctl"></div>';
    var wheel = s.el.querySelector(".g2wheel"), pad = s.el.querySelector(".g2ctl");
    var show = function () { wheel.innerHTML = SEASONS.map(function (x, k) { return '<span class="' + (k === pos ? "now" : "") + '">' + IM(x[1]) + "<b>" + x[0] + "</b></span>"; }).join('<i aria-hidden="true">←</i>'); };
    var turnB = btn("g2w", "أدر العجلة ↻"), okB = btn("g2go", "هذا هو ✓");
    turnB.onclick = function () { if (s.done) return; pos = (pos + 1) % 4; show(); s.say(SEASONS[pos][0]); };
    okB.onclick = function () {
      if (s.done) return;
      if (pos === goal) return s.end("إنه " + SEASONS[goal][0], SEASONS[goal][2]);
      s.bad("ترتيب الفصول: الشتاء ثم الربيع ثم الصيف ثم الخريف");
    };
    pad.appendChild(turnB); pad.appendChild(okB); show();
    s.ask("نحن في " + SEASONS[now][0] + ". أدر العجلة إلى الفصل " + phrase + ".");
    s.hint(function () { s.note("الشتاء ثم الربيع ثم الصيف ثم الخريف، ثم نعود إلى الشتاء."); });
  });
}

/* ---------- التسجيل في المنصة: الصف الثاني فقط ---------- */
var G = [
  ["g2n_spell", "🏁", "سباق الإملاء", "اسمع واختر الكتابة الصحيحة", ["#8B5CF6", "#6D28D9"], gSpell, "zad/x_flag.webp", "arabic"],
  ["g2n_bank", "🏦", "بنك الأرقام", "عدّ وادّخر واشترِ بعملة اللعب", ["#F59E0B", "#B45309"], gBank, "zad/x_coin.webp", "math"],
  ["g2n_mul", "✖️", "عالم الضرب", "الضرب جمع متكرر", ["#10B981", "#047857"], gMul, "zad/i_rocket.webp", "math"],
  ["g2n_read", "📖", "رحلة القارئ الذكي", "اقرأ وابحث عن الدليل", ["#EC4899", "#BE185D"], gRead, "zad/i_books.webp", "arabic"],
  ["g2n_time", "🕒", "تحدي الزمن والطبيعة", "الساعة والتقويم والطقس والفصول", ["#0EA5E9", "#0369A1"], gTime, "zad/i_clock.webp", "time"]
];
var ids = G.map(function (g) { return g[0]; });
G.forEach(function (g) {
  var start = function (t) {
    unlock();
    if (!A.zl.done) return A.zpick(t, function () { start(t); });
    var go = function () {
      if (!t.isConnected) return;
      var m = (A.meta && A.meta(g[0])) || {};
      DIFF = m.diff || 2; PART = (m.stages || 3) / 3; g[5](t);
    }, wait = load(g[0], A.db);
    wait ? wait.then(go) : go();
  };
  /* A.reg يرفض المعرّف أو الاسم المكرر في الصف نفسه */
  if (A.reg({ id: g[0], ic: g[1], t: g[2], s: g[3], c: "linear-gradient(135deg," + g[4][0] + "," + g[4][1] + ")", run: start }, "g2")) A.ZGI[g[0]] = g[6];
  else ids.splice(ids.indexOf(g[0]), 1);
});
var stage = st.find(function (x) { return x.id === "g2"; });
stage.games.unshift.apply(stage.games, ids.filter(function (i) { return stage.games.indexOf(i) < 0; }));
G.filter(function (g) { return ids.indexOf(g[0]) >= 0; }).forEach(function (g) {
  var cat = A.ZCAT.g2.cats.find(function (c) { return c[0] === g[7]; }) || A.ZCAT.g2.cats[0];
  if (cat[4].indexOf(g[0]) < 0) cat[4].splice(ids.filter(function (i) { return cat[4].indexOf(i) >= 0; }).length, 0, g[0]);
});
A._e.push(["g2new", "بطل الصف الثاني", "أنهِ ألعاب الصف الثاني الخمس الجديدة", "rocket", function () { return ids.every(function (i) { return A.zget(i).some(function (v) { return v > 0; }); }); }]);
});
})();
