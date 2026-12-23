/* ===== خمس ألعاب الصف الرابع الجديدة: تحدي العباقرة، غرفة المحقق اللغوي، مختبر الابتكار، مدير المدينة الذكية، تحدي البيانات والأرقام.
   معاينة: ?zg4=1 (و ?zg4=0 للإلغاء) — لا تغيّر شيئًا للزوار قبل النشر.
   المحتوى كله في DATA (قابل للتعديل من لوحة التحكم عبر game_content)، والتسجيل عبر window.ZEXT.
   الصوت: مقطع «هلا» المخزّن إن وُجد (مجاني)، وإلا صوت الجهاز. هذا الملف لا يولّد صوتًا مدفوعًا أبدًا. ===== */
(function () {
"use strict";
var ON = false;
try {
  if (/[?&]zg4=1/.test(location.search)) sessionStorage.setItem("zg4", "1");
  if (/[?&]zg4=0/.test(location.search)) sessionStorage.removeItem("zg4");
  ON = sessionStorage.getItem("zg4") === "1";
} catch (e) { ON = /[?&]zg4=1/.test(location.search); }

/* =============================== المحتوى الأصلي =============================== */
/* كل صف كائن بنفس حقول لوحة التحكم، فيكون التعديل منها مباشرًا */
var R = function (names, rows) { return rows.map(function (r) { var o = {}; names.split(" ").forEach(function (n, i) { o[n] = r[i] == null ? "" : String(r[i]); }); return o; }); };
var M = function (rows) { return R("nums target", rows); };
var F = function (rows) { return R("n d", rows); };
var E = function (rows) { return R("a op b to", rows); };
var B = function (rows) { return R("left m k", rows); };
var CASE = "title intro s1 r1 c1 s2 r2 c2 s3 r3 c3 note kind n1 t1 k1 n2 t2 k2 n3 t3 k3 culprit report ending";
var FLT = function (rows) { return R("fault story", rows); };
var CIR = function (rows) { return R("type s1 s2 broken", rows); };
var JOB = function (rows) { return R("job water heat elec flex light why", rows); };
var ITM = function (rows) { return R("name img mag", rows); };
var POL = function (rows) { return R("count story", rows); };
var ENG = function (rows) { return R("story need p1 p2 p3", rows); };
var DAY = function (rows) { return R("story power water clean green money q a b c why", rows); };
var SET = function (rows) { return R("title unit kind step labels values ask", rows); };

var DATA = {
g4n_genius: {
  m1: M([["3، 4، 5", 17], ["10، 6، 2", 32], ["8، 2، 7", 23], ["20، 5، 9", 13], ["9، 3، 4", 31], ["15، 5، 6", 18]]),
  m2: M([["6، 7، 8", 50], ["25، 4، 15", 85], ["36، 6، 14", 20], ["12، 8، 5", 100], ["9، 9، 19", 100], ["48، 8، 25", 31]]),
  m3: M([["25، 8، 6، 4", 176], ["7، 8، 50، 6", 100], ["7، 5، 40، 8", 83], ["9، 6، 30، 4", 96], ["100، 4، 7، 25", 200], ["15، 6، 8، 9", 162]]),
  f1: F([[1, 2], [1, 4], [3, 4], [2, 3], [3, 5], [4, 6], [2, 5]]),
  f2: F([[3, 8], [5, 8], [5, 6], [7, 10], [4, 9], [7, 12], [3, 7]]),
  f3: F([[5, 4], [3, 2], [7, 4], [4, 3], [9, 8], [7, 6], [8, 5]]),
  e1: E([[48, "+", 33, 10], [91, "−", 39, 10], [62, "+", 29, 10], [78, "−", 21, 10], [57, "+", 34, 10]]),
  e2: E([[398, "+", 512, 100], [803, "−", 296, 100], [689, "+", 207, 100], [912, "−", 488, 100], [304, "+", 498, 100]]),
  e3: E([[49, "×", 6, 50], [31, "×", 19, 100], [298, "×", 4, 100], [52, "×", 39, 100], [204, "×", 3, 100]]),
  b1: B([["45+27", 1, 50], ["90−36", 1, 20], ["8×7", 1, 30], ["63÷9", 1, 2], ["34+58", 1, 60]]),
  b2: B([["6×8", 4, 0], ["100−28", 9, 0], ["25+38", 7, 0], ["9×4", 6, 0], ["81−25", 8, 0]]),
  b3: B([["9×8", 6, 12], ["250−70", 8, 20], ["12×5", 7, 4], ["15×4", 9, 6], ["500−140", 40, 0]])
},
g4n_detective: {
  c1: R(CASE, [["لغز مفتاح المكتبة", "اختفى مفتاح مكتبة الصف، وعلى الطاولة ورقة بلا توقيع. اجمع الأدلة واعرف من كتبها.",
    "قرأَ الطالبُ القصةَ", "فعل|فاعل|مفعول به", "صاحب الورقة كان في المكتبة وقت القراءة.",
    "المكتبةُ واسعةٌ", "مبتدأ|خبر", "المكتبة واسعة، وفيها حقائب على الرف.",
    "وضعَ الولدُ الكتابَ", "فعل|فاعل|مفعول به", "صاحب الورقة ولد.",
    "المفتاح في الحقيبه الزرقاء", "تاء مربوطة كُتبت هاءً",
    "مريم", "ذهبت البنت الى السوق", "همزة قطع ناقصة",
    "خالد", "زرعنا شجره أمام البيت", "تاء مربوطة كُتبت هاءً",
    "ليلى", "رسمت قلمن جميلًا", "تنوين كُتب نونًا",
    2, "وجدَ المحققُ المفتاحَ في [الحقيبةِ|الحقيبهِ] الزرقاءِ. خالدٌ [حفظَ|حفظتْ] المفتاحَ حتى لا يضيعَ، ثم [أعادَهُ|أعادَها] إلى [المكتبةِ|المكتبهِ].",
    "خالد حفظ المفتاح في حقيبته حتى لا يضيع! شكره الجميع، وصار للمفتاح علّاقة خاصة."]]),
  c2: R(CASE, [["لغز نبتة الصف", "عادت نبتة الصف الذابلة خضراء، وبجانبها ورقة صغيرة. من اعتنى بها سرًّا؟",
    "سقى الطالبُ النبتةَ صباحًا", "فعل|فاعل|مفعول به|-", "من سقاها طالب يأتي صباحًا.",
    "الزهرةُ في النافذةِ", "مبتدأ|حرف جر|اسم مجرور", "الورقة كانت عند النافذة.",
    "كتبَ الولدُ رسالةً", "فعل|فاعل|مفعول به", "صاحب الورقة ولد.",
    "انا أحب النبتة كثيرًا", "همزة قطع ناقصة",
    "هند", "هذه مدرسه نظيفة", "تاء مربوطة كُتبت هاءً",
    "سعيد", "قرأت كتابن مفيدًا", "تنوين كُتب نونًا",
    "ناصر", "اخي طالب مجتهد", "همزة قطع ناقصة",
    3, "[الطالبُ|الطالبَ] ناصرٌ هو من سقى [النبتةَ|النبتةُ]. كان [يأتي|تأتي] كلَّ صباحٍ [إلى|على] الصفِّ قبلَ الجميعِ.",
    "ناصر كان يسقي النبتة كل صباح دون أن يطلب منه أحد. فاختاره الصف «حارس النبتة»."]]),
  c3: R(CASE, [["لغز رسالة الشكر", "وصلت رسالة شكر بلا توقيع إلى حارس المدرسة. من كتبتها؟",
    "يحرسُ العمُّ المدرسةَ بأمانةٍ", "فعل|فاعل|مفعول به|-", "الرسالة موجهة إلى الحارس.",
    "كانَ الجوُّ حارًّا", "فعل ناقص|اسم كان|خبر كان", "في يوم حار ضاعت المحفظة.",
    "وجدَتِ البنتُ محفظتَها", "فعل|فاعل|مفعول به", "صاحبة الرسالة بنت.",
    "شكرن لك على مساعدتك", "تنوين كُتب نونًا",
    "سارة", "هذا قلمن جديد", "تنوين كُتب نونًا",
    "يوسف", "لعبت مع صديقي في الحديقه", "تاء مربوطة كُتبت هاءً",
    "آمنة", "امي تعمل معلمة", "همزة قطع ناقصة",
    1, "كتبتْ سارةُ [الرسالةَ|الرسالةُ] لأنَّ الحارسَ وجدَ [محفظتَها|محفظتُها]. قالتْ لهُ: [شكرًا|شكرن] جزيلًا، فأنتَ [رجلٌ|رجلًا] أمينٌ.",
    "سارة كتبت الرسالة لتشكر الحارس الأمين. علّقها في غرفته وفرح بها كثيرًا."]])
},
g4n_lab: {
  a1: FLT([["wire", "مصباح المكتب لا يضيء. ابحث عن القطعة المعطّلة."], ["switch", "جرس النموذج صامت ومصباحه مطفأ."], ["battery", "المصباح اليدوي توقف فجأة."]]),
  a2: FLT([["bulb", "استُبدلت البطارية وما زال المصباح مطفأً."], ["wire", "انقطع الضوء بعد تحريك الطاولة."], ["battery", "نموذج البيت المضيء انطفأ."]]),
  a3: FLT([["bulb", "كل شيء يبدو سليمًا، لكن لا ضوء."], ["switch", "أُغلق المفتاح ولم يمر التيار."], ["wire", "سلك تالف من الداخل لا يُرى بالعين."]]),
  s1: CIR([["series", "on", "off", "0"], ["series", "off", "off", "0"], ["parallel", "on", "off", "0"], ["parallel", "on", "on", "0"]]),
  s2: CIR([["parallel", "off", "on", "0"], ["series", "on", "off", "1"], ["parallel", "on", "on", "1"], ["main", "on", "off", "0"]]),
  s3: CIR([["main", "off", "on", "0"], ["main", "on", "on", "1"], ["series", "on", "off", "2"], ["main", "on", "on", "0"], ["parallel", "on", "on", "2"]]),
  t1: JOB([["مقبض قدر ساخن", "", "لا", "", "لا", "", "المقبض يُصنع من مادة لا تنقل الحرارة بسرعة حتى لا نحترق."], ["معطف للمطر", "لا", "", "لا", "نعم", "", "معطف المطر لا يمتص الماء وينثني مع الجسم، ولا يوصل الكهرباء."], ["منشفة للتجفيف", "نعم", "", "", "نعم", "", "المنشفة تمتص الماء وتنثني."]]),
  t2: JOB([["غلاف سلك كهربائي", "لا", "", "لا", "نعم", "", "الغلاف عازل للكهرباء ومرن ولا يمتص الماء."], ["قلب السلك الكهربائي", "", "", "نعم", "نعم", "", "قلب السلك معدن: يوصل الكهرباء وينثني."], ["نافذة الفصل", "لا", "", "", "", "نعم", "النافذة يمر منها الضوء ولا تمتص الماء."]]),
  t3: JOB([["قاعدة إناء فوق النار", "", "نعم", "", "لا", "", "قاعدة الإناء تنقل الحرارة إلى الطعام وتبقى صلبة."], ["قفاز كهربائي للأمان", "لا", "لا", "لا", "نعم", "", "القفاز عازل للكهرباء والحرارة، ومرن لليد."], ["مسطرة شفافة صلبة", "لا", "", "لا", "لا", "نعم", "مادة يمر منها الضوء وصلبة ولا توصل الكهرباء."]]),
  g1: ITM([["مسمار حديد", "x_nail", "نعم"], ["مقص حديد", "x_scissors", "نعم"], ["مطرقة رأسها حديد", "x_hammer", "نعم"], ["ممحاة", "i_eraser", "لا"], ["ورقة", "x_paper", "لا"], ["زجاجة بلاستيك", "x_pbottle", "لا"], ["ورقة شجر", "x_leaf", "لا"]]),
  g2: ITM([["مسمار حديد", "x_nail", "نعم"], ["مقص حديد", "x_scissors", "نعم"], ["مطرقة رأسها حديد", "x_hammer", "نعم"], ["علبة ألمنيوم", "x_can", "لا"], ["قلم خشب", "i_pencil", "لا"], ["حجر جيري", "x_stone", "لا"], ["مسطرة بلاستيك", "i_ruler", "لا"]]),
  g3: ITM([["مسمار حديد", "x_nail", "نعم"], ["مطرقة رأسها حديد", "x_hammer", "نعم"], ["مقص حديد", "x_scissors", "نعم"], ["علبة ألمنيوم", "x_can", "لا"], ["عملة نحاس", "x_coin", "لا"], ["كأس زجاج", "x_jar", "لا"], ["ملعقة خشب", "x_spoon", "لا"]]),
  p1: POL([["1", "ادفع العربة نحو المحطة بمغناطيس خلفها."], ["1", "عربة الإمداد تنتظر دفعة."]]),
  p2: POL([["2", "مغناطيس يدفع من الخلف، وآخر يسحب من الأمام."], ["2", "المسار أطول: نحتاج دفعًا وسحبًا."]]),
  p3: POL([["2", "اضبط المغناطيسين معًا قبل التشغيل، فمحاولة واحدة تكفي المخترع الماهر."]]),
  w1: ENG([["منارة صغيرة تحتاج 6 وحدات في الليل.", 6, "2,0", "2,1", "0,2"], ["مصباح الحديقة يحتاج 8 وحدات.", 8, "1,0", "2,1", "1,2"]]),
  w2: ENG([["منارة الميناء تحتاج 10 وحدات.", 10, "1,2", "2,1", "0,2"], ["محطة الرصد تحتاج 8 وحدات في يوم غائم.", 8, "0,1", "1,0", "1,2"]]),
  w3: ENG([["منارة زاد الكبرى تحتاج 12 وحدة كاملة.", 12, "1,2", "2,1", "0,2"], ["ليلة طويلة: المنارة تحتاج 10 وحدات.", 10, "1,0", "2,1", "1,2"]])
},
g4n_city: {
  d1: DAY([
    ["انتقلت ثلاث عائلات إلى المدينة. وفّر لها الكهرباء والماء.", 4, 2, 0, 0, 14, "تسرّب ماء من أنبوب في الشارع. ماذا تفعل؟", "نبلّغ فورًا لإصلاحه", "نتركه حتى الغد", "نغطيه بالتراب", "إصلاح التسرّب بسرعة يحفظ الماء."],
    ["تكاثرت النفايات قرب البيوت.", 4, 2, 2, 0, 4, "أين نضع قشر الفاكهة؟", "في حاوية النفايات العضوية", "على الرصيف", "مع الزجاج", "فرز النفايات يسهّل إعادة استعمالها."],
    ["طلب السكان مكانًا أخضر للعب.", 6, 4, 2, 2, 9, "كيف نحافظ على الحديقة؟", "نسقي صباحًا أو مساءً ولا نقطف الزهور", "نسقي وقت الظهيرة بكثرة", "نمشي على الزرع", "السقي صباحًا أو مساءً يقلّل التبخر."]]),
  d2: DAY([
    ["مدينة جديدة: وفّر الأساسيات. المروحة لا توضع بجانب بيت.", 6, 4, 2, 0, 17, "فاتورة الكهرباء مرتفعة. ما القرار الأفضل؟", "نطفئ الأنوار غير المستعملة", "نترك كل الأنوار", "نفتح الثلاجة طويلًا", "الترشيد يقلّل الحاجة إلى محطات جديدة."],
    ["سكن المدينة أطفال كثيرون، وزادت الحاجة.", 8, 6, 3, 2, 10, "معك 20 ريال مدينة، واشتريت حديقتين سعر الواحدة 2. كم يبقى؟", "16", "18", "14", "حديقتان: 2 × 2 = 4، ثم 20 − 4 = 16."],
    ["جاء الصيف الحار فزاد استهلاك الماء.", 8, 9, 4, 2, 9, "كيف نوفّر الماء في الصيف؟", "نصلح الحنفيات ونغلقها بعد الاستعمال", "نغسل الشارع بالخرطوم", "نترك الماء يجري أثناء تنظيف الأسنان", "إغلاق الحنفية يوفّر لترات كثيرة كل يوم."],
    ["مهرجان المدينة: الكل يريد مدينة نظيفة وخضراء.", 10, 9, 6, 4, 10, "ما أفضل وسيلة لحضور المهرجان القريب؟", "المشي أو الحافلة", "سيارة لكل شخص", "ترك السيارة تعمل وأنت واقف", "المشي والحافلة يقلّلان الدخان."]]),
  d3: DAY([
    ["مدينة ساحلية: خطّط مكان كل مرفق، فالأرض محدودة.", 8, 5, 4, 0, 21, "في صندوق المدرسة 19 ريالًا، واشترت مروحتين سعر الواحدة 5. كم يبقى؟", "9", "14", "10", "2 × 5 = 10، ثم 19 − 10 = 9."],
    ["افتتحت مدرسة جديدة.", 10, 7, 4, 3, 10, "انقطع التيار عن المدرسة. من نخبر؟", "إدارة المدرسة وفني الكهرباء", "نلمس الأسلاك بأنفسنا", "لا نخبر أحدًا", "لا نلمس الأسلاك أبدًا؛ المختص هو من يصلحها."],
    ["مصنع تعليب صغير يحتاج ماءً وكهرباء.", 12, 10, 6, 4, 14, "دخان المصنع يزعج السكان. ما الحل؟", "مرشّحات للدخان وأشجار حوله", "نغلق النوافذ فقط", "نزيد الدخان ليلًا", "المرشّحات تقلّل التلوث، والأشجار تنقّي الهواء."],
    ["زار المدينة وفد ليختار «المدينة الذكية».", 12, 10, 8, 6, 12, "أي قرار يجعل المدينة ذكية؟", "طاقة متجددة وفرز للنفايات وترشيد للماء", "بناء أكبر عدد من المباني", "قطع الأشجار لتوسيع الطرق", "المدينة الذكية تحسن استعمال مواردها وتحفظ بيئتها."]])
},
g4n_data: {
  s1: SET([["استعارة الكتب من مكتبة الصف", "كتاب", "bars", 1, "الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس", "4|7|5|9|3", "في أي يوم نحتاج أمين مكتبة مساعدًا؟"],
    ["عصائر بيعت في المقصف", "كوب", "bars", 1, "برتقال|تفاح|مانجو|ليمون|فراولة", "8|6|10|3|7", "أي عصير نحضّر منه أكثر الأسبوع القادم؟"]]),
  s2: SET([["زجاجات أعادت الصفوف تدويرها", "زجاجة", "bars", 5, "4أ|4ب|4ج|4د|4هـ", "20|35|25|40|15", "أي صف يستحق درع التدوير؟"],
    ["زوار معرض العلوم", "زائر", "pict", 5, "الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس", "30|45|25|50|40", "في أي يوم نحتاج مرشدين أكثر؟"]]),
  s3: SET([["درجات الحرارة التي سجّلتها محطة المدرسة", "درجة", "line", 2, "الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس", "24|28|26|32|22", "أي يوم نؤجل فيه الرياضة الخارجية لشدة الحر؟"],
    ["أشجار زرعتها فرق المدرسة", "شجرة", "pict", 5, "النخلة|السدر|الغاف|اللبان|المانجو", "35|20|30|15|10", "أي فريق زرع أكثر فيستحق التكريم؟"]])
}
};

/* =============================== لوحة التحكم: الحقول والفحص =============================== */
var clean = function (v, n) { return String(v == null ? "" : v).replace(/[<>"'&`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, n || 160); };
var num = function (v) { var s = String(v == null ? "" : v).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).trim(); return /^\d{1,5}$/.test(s) ? Number(s) : null; };
var int = function (v, lo, hi) { var n = num(v); return n !== null && n >= lo && n <= hi ? n : null; };
var listNums = function (v) { var a = String(v || "").split(/[،,|\s]+/).filter(Boolean).map(num); return a.every(function (x) { return x !== null; }) ? a : []; };
var split = function (v) { return String(v || "").split("|").map(function (x) { return x.trim(); }).filter(Boolean); };
var uniq = function (a) { return a.every(function (x, j) { return a.indexOf(x) === j; }); };
var UP = /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/library\/games\/g4\/[A-Za-z0-9._-]{1,80}$/;
var pic = function (p) { p = String(p || ""); return /^[A-Za-z0-9_-]{1,30}$/.test(p) || UP.test(p) ? p : ""; };
var snd = function (u) { u = String(u || ""); return UP.test(u) ? u : ""; };

function calc(a, op, b) {
  if (op === "+") return a + b;
  if (op === "−") return a - b >= 0 ? a - b : null;
  if (op === "×") return a * b;
  return b && a % b === 0 ? a / b : null;
}
var OPN = { "+": "+", "-": "−", "−": "−", "×": "×", "*": "×", "x": "×", "÷": "÷", "/": "÷" };
function expr(s) {
  var m = String(s || "").replace(/\s/g, "").match(/^(\d{1,4})([+\-−×*x÷\/])(\d{1,4})$/);
  if (!m) return null;
  var v = calc(+m[1], OPN[m[2]], +m[3]);
  return v === null ? null : { text: m[1] + " " + OPN[m[2]] + " " + m[3], v: v };
}
/* حل آلة الأعداد بدمج كل عددين: يعيد خطوات الحل أو null */
function solve(nums, target) {
  if (nums.length < 2) return null;
  for (var i = 0; i < nums.length; i++) for (var j = 0; j < nums.length; j++) {
    if (i === j) continue;
    var ops = ["×", "+", "−", "÷"];
    for (var k = 0; k < 4; k++) {
      var v = calc(nums[i], ops[k], nums[j]);
      if (v === null || v === 0) continue;
      var step = nums[i] + " " + ops[k] + " " + nums[j] + " = " + v;
      if (v === target) return [step];
      var rest = nums.filter(function (_, x) { return x !== i && x !== j; }).concat(v), r = solve(rest, target);
      if (r) return [step].concat(r);
    }
  }
  return null;
}
var MATS = [
  ["خشب", "1f333", { water: 1, heat: 0, elec: 0, flex: 0, light: 0 }],
  ["معدن رقيق", "x_nail", { water: 0, heat: 1, elec: 1, flex: 1, light: 0 }],
  ["مطاط", "26bd", { water: 0, heat: 0, elec: 0, flex: 1, light: 0 }],
  ["قماش قطني", "x_scarf", { water: 1, heat: 0, elec: 0, flex: 1, light: 0 }],
  ["زجاج", "x_jar", { water: 0, heat: 0, elec: 0, flex: 0, light: 1 }],
  ["بلاستيك صلب", "i_blocks", { water: 0, heat: 0, elec: 0, flex: 0, light: 0 }],
  ["بلاستيك شفاف صلب", "x_pbottle", { water: 0, heat: 0, elec: 0, flex: 0, light: 1 }],
  ["معدن سميك", "x_pot", { water: 0, heat: 1, elec: 1, flex: 0, light: 0 }]
];
var PROPS = { water: ["يمتص الماء", "لا يمتص الماء", "1f4a7", "اختبار الماء"], heat: ["ينقل الحرارة بسرعة", "لا ينقل الحرارة بسرعة", "1f525", "اختبار الحرارة"], elec: ["يوصل الكهرباء", "لا يوصل الكهرباء", "i_bulb", "اختبار الكهرباء"], flex: ["ينثني", "صلب لا ينثني", "1f4aa", "اختبار الثني"], light: ["يمر منه الضوء", "لا يمر منه الضوء", "2600", "اختبار الضوء"] };
var needsOf = function (row) { return Object.keys(PROPS).filter(function (k) { return row[k] === "نعم" || row[k] === "لا"; }).map(function (k) { return [k, row[k] === "نعم" ? 1 : 0]; }); };
var fits = function (mat, needs) { return needs.every(function (n) { return mat[2][n[0]] === n[1]; }); };
var FAC = [
  ["solar", "لوح شمسي", "2600", 3, "power", 2],
  ["wind", "مروحة رياح", "x_wind", 5, "power", 4],
  ["tank", "خزان ماء", "x_bucket", 3, "water", 2],
  ["desal", "محطة تحلية", "1f4a7", 6, "water", 5],
  ["bins", "حاويات", "x_recbin", 1, "clean", 1],
  ["recycle", "مركز تدوير", "x_pbottle", 4, "clean", 4],
  ["park", "حديقة", "1f333", 2, "green", 2]
];
var METER = { power: ["الكهرباء", "i_bulb"], water: ["الماء", "1f4a7"], clean: ["النظافة", "x_recbin"], green: ["المساحة الخضراء", "1f333"] };
var LAND = 9, SEA = 3;
/* أقل تكلفة لتلبية حاجة اليوم ضمن عدد المربعات، أو Infinity */
function cheapest(need) {
  var best = Infinity;
  for (var so = 0; so <= 6; so++) for (var wi = 0; wi <= 3; wi++) {
    if (so * 2 + wi * 4 < need.power) continue;
    for (var de = 0; de <= SEA; de++) for (var ta = 0; ta <= 6; ta++) {
      if (ta * 2 + de * 5 < need.water) continue;
      for (var rc = 0; rc <= 3; rc++) {
        var bi = Math.max(0, need.clean - rc * 4), pa = Math.ceil(need.green / 2);
        if (so + wi + ta + rc + bi + pa > LAND) continue;
        var c = so * 3 + wi * 5 + ta * 3 + de * 6 + rc * 4 + bi + pa * 2;
        if (c < best) best = c;
      }
    }
  }
  return best;
}
var segs = function (text) { return String(text).split(/(\[[^\]]*\])/).filter(Boolean).map(function (x) { return x[0] === "[" ? x.slice(1, -1).split("|").map(function (y) { return y.trim(); }) : x; }); };

/* convert(game, key, row) → صف نظيف صالح أو null. المفتاح = حرف المرحلة + المستوى */
function convert(game, key, r) {
  if (!r) return null;
  var k = key[0], L = +key[1], o = {}, i;
  Object.keys(r).forEach(function (n) { o[n] = n === "audio" ? snd(r[n]) : n === "img" ? pic(r[n]) : clean(r[n], n === "report" || n === "intro" || n === "ending" ? 320 : 160); });
  if (game === "g4n_genius") {
    if (k === "m") { var a = listNums(o.nums), t = int(o.target, 1, 2000); return a.length >= 3 && a.length <= 4 && t && a.every(function (x) { return x > 0 && x <= 200; }) && a.indexOf(t) < 0 && solve(a, t) ? o : null; }
    if (k === "f") { var n = int(o.n, 1, 30), d = int(o.d, 2, 12); return n && d && n < (L === 3 ? 2 * d : d) ? o : null; }
    if (k === "e") { var x = int(o.a, 1, 9999), y = int(o.b, 1, 9999), to = int(o.to, 10, 1000); o.op = OPN[o.op]; return x && y && to && o.op && o.op !== "÷" && calc(x, o.op, y) !== null && calc(x, o.op, y) <= 20000 ? o : null; }
    var l = expr(o.left), m = int(o.m, 1, 100), c = int(o.k, 0, 900);
    return l && m && c !== null && (l.v - c) % m === 0 && (l.v - c) / m > 0 && (l.v - c) / m <= 200 ? o : null;
  }
  if (game === "g4n_detective") {
    for (i = 1; i <= 3; i++) {
      var words = String(o["s" + i] || "").split(" ").filter(Boolean), roles = String(o["r" + i] || "").split("|").map(function (x) { return x.trim(); });
      if (words.length < 2 || words.length > 6 || roles.length !== words.length || !roles.some(function (x) { return x && x !== "-"; })) return null;
    }
    var rep = segs(o.report), gaps = rep.filter(Array.isArray), cul = int(o.culprit, 1, 3);
    if (!(o.title && o.intro && o.note && o.kind && o.ending && cul && o.n1 && o.n2 && o.n3 && o.t1 && o.t2 && o.t3)) return null;
    if (!(gaps.length >= 2 && gaps.length <= 6 && gaps.every(function (g) { return g.length >= 2 && uniq(g) && g.every(Boolean); }))) return null;
    var kinds = [o.k1, o.k2, o.k3];
    return uniq(kinds) && kinds[cul - 1] === o.kind ? o : null;
  }
  if (game === "g4n_lab") {
    if (k === "a") return ["battery", "wire", "switch", "bulb"].indexOf(o.fault) >= 0 && o.story ? o : null;
    if (k === "s") return ["series", "parallel", "main"].indexOf(o.type) >= 0 && /^(on|off)$/.test(o.s1) && /^(on|off)$/.test(o.s2) && /^[012]$/.test(o.broken) ? o : null;
    if (k === "t") { var needs = needsOf(o); return o.job && needs.length && MATS.some(function (mt) { return fits(mt, needs); }) && !MATS.every(function (mt) { return fits(mt, needs); }) ? o : null; }
    if (k === "g") { return o.name && o.img && /^(نعم|لا)$/.test(o.mag) ? o : null; }
    if (k === "p") return int(o.count, 1, 2) && o.story ? o : null;
    var need = int(o.need, 2, 12), total = 0;
    for (i = 1; i <= 3; i++) { var pr = listNums(o["p" + i]); if (pr.length !== 2 || pr[0] > 2 || pr[1] > 2) return null; total += Math.max(pr[0], pr[1]) * 2; }
    return o.story && need && need <= total ? o : null;
  }
  if (game === "g4n_city") {
    var dn = { power: int(o.power, 0, 20), water: int(o.water, 0, 20), clean: int(o.clean, 0, 12), green: int(o.green, 0, 8) };
    if (Object.keys(dn).some(function (z) { return dn[z] === null; }) || int(o.money, 0, 60) === null || !o.story) return null;
    if (o.q && !(o.a && o.b && o.c && uniq([o.a, o.b, o.c]))) return null;
    return cheapest(dn) < Infinity ? o : null;
  }
  var labels = split(o.labels), vals = split(o.values).map(num), step = int(o.step, 1, 10);
  if (!(o.title && o.unit && o.ask && /^(bars|line|pict)$/.test(o.kind) && step && labels.length >= 3 && labels.length <= 6 && labels.length === vals.length && uniq(labels))) return null;
  if (!vals.every(function (v) { return v !== null && v > 0 && v % step === 0 && v / step <= 20; })) return null;
  var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
  return vals.filter(function (v) { return v === mx; }).length === 1 && mx !== mn ? o : null;
}
/* القواعد المجمّعة: عدد المهمات الأدنى لكل مجموعة (المدينة: أيام المستوى بالترتيب) */
var MIN = { g4n_genius: { m: 3, f: 3, e: 3, b: 3 }, g4n_detective: { c: 1 }, g4n_lab: { a: 1, s: 2, t: 1, g: 6, p: 1, w: 1 }, g4n_city: { d: 2 }, g4n_data: { s: 1 } };
var minOf = function (game, key) { return MIN[game][key[0]]; };
/* يدقق مجموعة كاملة: المغناطيس يحتاج معدنين منجذبين وغير منجذبين، والمدينة ميزانيتها تكفي كل يوم */
function checkList(game, key, rows) {
  if (game === "g4n_lab" && key[0] === "g" && (rows.filter(function (r) { return r.mag === "نعم"; }).length < 3 || rows.filter(function (r) { return r.mag === "لا"; }).length < 3)) return "أضف ثلاثة أشياء ينجذب وثلاثة لا تنجذب على الأقل";
  if (game === "g4n_city") {
    var money = 0, i;
    for (i = 0; i < rows.length; i++) { money += num(rows[i].money); if (cheapest({ power: num(rows[i].power), water: num(rows[i].water), clean: num(rows[i].clean), green: num(rows[i].green) }) > money) return "الميزانية لا تكفي حاجة اليوم " + (i + 1); }
  }
  return "";
}
function apply(game, content) {
  Object.keys(DATA[game] || {}).forEach(function (key) {
    var rows = content && Array.isArray(content[key]) ? content[key].slice(0, 20).map(function (r) { return convert(game, key, r); }).filter(Boolean) : [];
    if (rows.length >= minOf(game, key) && !checkList(game, key, rows)) DATA[game][key] = rows;
  });
}
window.ZG4 = { data: DATA, apply: apply, convert: convert, checkList: checkList, minOf: minOf, solve: solve, cheapest: cheapest, mats: MATS };
if (!ON) return;

var loaded = {};
function load(id, db) {
  if (!db || !db.url) return null;
  if (!loaded[id]) {
    var c = new AbortController(), tm = setTimeout(function () { c.abort(); }, 1500);
    loaded[id] = fetch(db.url + "/rest/v1/game_content?select=data&game_id=eq." + id, { headers: { apikey: db.key, Authorization: "Bearer " + db.key }, signal: c.signal })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) { clearTimeout(tm); rows[0] && apply(id, rows[0].data); }).catch(function () {});
  }
  return loaded[id];
}

/* =============================== الصوت (بلا توليد مدفوع) =============================== */
var player = null, turn = 0, cache = {};
var muted = function () { try { return localStorage.getItem("hg_vmute") === "1" || localStorage.getItem("hg_mute") === "1"; } catch (e) { return false; } };
var spoken = function (t) { return String(t).replace(/×/g, " ضرب ").replace(/÷/g, " على ").replace(/\+/g, " زائد ").replace(/=/g, " يساوي ").replace(/−/g, " ناقص ").replace(/[«»"()\[\]|▢]/g, " ").replace(/\s+/g, " ").trim(); };
function hush() { turn++; try { player && player.pause(); } catch (e) {} try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} }
function device(text) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  try {
    var u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().filter(function (x) { return /^ar/i.test(x.lang); })[0];
    u.lang = v ? v.lang : "ar-SA"; if (v) u.voice = v; u.rate = 0.9;
    speechSynthesis.speak(u);
  } catch (e) {}
}
function play(url) { try { player = player || new Audio(); player.src = url; var p = player.play(); p && p.catch && p.catch(function () {}); } catch (e) {} }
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
var unlocked = false;
function unlock() { if (unlocked) return; unlocked = true; try { window.speechSynthesis && speechSynthesis.speak(new SpeechSynthesisUtterance("")); } catch (e) {} }

/* =============================== التسجيل والمحرّك =============================== */
(window.ZEXT = window.ZEXT || []).push(function (A) {
var K = A.K, st = A.st;
var src = function (c) { return UP.test(c) ? c : "../images/zad/" + c + ".webp"; };
var IM = function (c, cls) { return '<img class="g4i ' + (cls || "") + '" src="' + src(c) + '" alt="" draggable="false" decoding="async">'; };
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
var DIFF = 2, PART = 1;
var lv = function () { return Math.max(1, Math.min(3, (A.zl.m ? 3 : A.zl.l || 1) + DIFF - 2)); };
var test = function () { return !!A.zl.m; };
var part = function (n) { return Math.max(1, Math.ceil(n * PART)); };
var pick = function (game, key, n) { return mix(DATA[game][key]).slice(0, part(n)); };
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (tag === "button") e.type = "button"; return e; }
var btn = function (cls, html, fn) { var b = el("button", cls, html); if (fn) b.onclick = function () { fn(b); }; return b; };
function shake(b) { if (!b) return; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }
var ltr = function (s) { return '<bdi dir="ltr">' + esc(s) + "</bdi>"; };
var OWL = function (p) { return "../images/owl/sm/owl-" + p + ".webp"; };
function top(t) { try { t.scrollTop = 0; t.firstElementChild.scrollIntoView({ block: "start" }); } catch (e) {} }

/* مغامرة: مقدمة، ثم خطوات (كل خطوة {stage, run(s)})، ثم خاتمة، ثم شاشة النجوم.
   النجوم من الخطوات المنجزة من أول محاولة. لا مؤقّت ولا عقوبة. */
function adventure(t, cfg) {
  var steps = cfg.steps, n = steps.length, i = 0, first = 0;
  var stages = []; steps.forEach(function (x) { if (stages.indexOf(x.stage) < 0) stages.push(x.stage); });
  function card(kind, title, text, icon, label, go) {
    t.innerHTML = "";
    var box = el("div", "g4 g4card " + kind); box.dir = "rtl";
    box.innerHTML = '<img class="g4owlbig" src="' + OWL(kind === "outro" ? "success" : "welcome") + '" alt="بومة زاد" draggable="false">' + IM(icon, "g4hero") + "<h3>" + esc(title) + "</h3><p>" + esc(text) + "</p>" +
      (kind === "intro" ? '<ol class="g4road">' + stages.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" : '<p class="g4badge">' + IM("1f3c5") + "<b>" + esc(cfg.badge) + "</b></p>");
    var pic_ = kind === "intro" && cfg.row && cfg.row.img;
    pic_ && box.querySelector("h3").insertAdjacentHTML("afterend", IM(pic_, "g4pic"));
    box.appendChild(btn("g4go", label, go));
    t.appendChild(box); top(t);
    say(title + ". " + text, A.db, kind === "intro" && cfg.row ? cfg.row.audio : "");
  }
  function next() {
    if (!t.isConnected) return;
    hush();
    if (i >= n) return card("outro", cfg.outro[0], cfg.outro[1], cfg.icon, "شاهد نتيجتك", function () { hush(); var k = n < 4 ? 2 : 1; A.T(t, first * k, n * k, cfg.msg); });
    A.X(n, i);
    var step = steps[i];
    t.innerHTML = '<div class="g4" dir="rtl"><p class="g4stage"><b>' + esc(step.stage) + "</b><span>" + (stages.indexOf(step.stage) + 1) + " من " + stages.length + '</span></p><div class="g4top"><img class="g4owl" src="' + OWL("explaining") + '" alt="بومة زاد" draggable="false"><p class="g4q" aria-live="polite"></p><button type="button" class="g4say" aria-label="اسمع مرة أخرى">' + IM("i_sound") + '</button></div><div class="g4b"></div><button type="button" class="g4hint" hidden>' + IM("i_bulb") + ' تلميح</button><p class="g4fb" role="status"></p><div class="g4why" hidden><h4>خطوات الحل</h4><p></p><button type="button" class="g4go g4next"></button></div></div>';
    var row = step.row || {};
    row.img && !step.noImg && t.querySelector(".g4top").insertAdjacentHTML("afterend", IM(row.img, "g4pic"));
    var box = t.querySelector(".g4"), q = box.querySelector(".g4q"), fb = box.querySelector(".g4fb"), owl = box.querySelector(".g4owl"), hb = box.querySelector(".g4hint"), why = box.querySelector(".g4why");
    var last = "", clip = "", hint = null;
    var s = {
      el: box.querySelector(".g4b"), miss: 0, done: false,
      alive: function () { return box.isConnected; },
      ask: function (text, audio) { q.textContent = text; last = text; clip = audio || row.audio || ""; setTimeout(function () { box.isConnected && !s.done && say(last, A.db, clip); }, 250); },
      hint: function (fn) { hint = fn; hb.hidden = !fn || test(); },
      note: function (text, ok) { fb.className = "g4fb" + (ok ? " ok" : ""); fb.textContent = text || ""; },
      ok: function (text) { A.snd.ok(); s.note(text || "أحسنت!", true); },
      bad: function (text) { s.miss++; A.snd.bad(); owl.src = OWL("encouraging"); fb.className = "g4fb no"; fb.textContent = text || "حاول مرة أخرى"; say(fb.textContent, A.db); if (s.miss >= 2) hb.classList.add("pulse"); },
      end: function (title, explain) {
        if (s.done) return; s.done = true;
        if (!s.miss) first++;
        A.snd.ok(); owl.src = OWL("success"); hb.hidden = true;
        s.note(title || "أحسنت!", true);
        why.hidden = false; why.querySelector("p").textContent = explain || "";
        why.querySelector("h4").hidden = !explain;
        say((title || "أحسنت") + ". " + (explain || ""), A.db);
        var nx = why.querySelector(".g4next"); nx.textContent = i + 1 >= n ? "النهاية" : "التالي";
        nx.onclick = function () { nx.disabled = true; i++; next(); };
        setTimeout(function () { nx.isConnected && nx.scrollIntoView && nx.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 60);
      }
    };
    box.querySelector(".g4say").onclick = function () { say(last, A.db, clip); };
    hb.onclick = function () { hint && !s.done && hint(); };
    step.run(s); top(t);
  }
  card("intro", cfg.title, cfg.intro, cfg.icon, "ابدأ المغامرة", next);
}

/* =============================== ١) تحدي العباقرة: برج من أربعة طوابق =============================== */
function machine(row) {
  return { stage: "طابق آلة الأعداد", row: row, run: function (s) {
    var nums = listNums(row.nums), target = num(row.target), sol = solve(nums, target);
    var cards = nums.map(function (v) { return { v: v }; }), history = [], a = null, op = null;
    s.el.innerHTML = '<p class="g4target">الهدف <b>' + ltr(target) + '</b></p><div class="g4row g4cards" dir="ltr"></div><div class="g4row g4ops" dir="ltr"></div><ol class="g4log"></ol><div class="g4row g4ctl"></div>';
    var ch = s.el.querySelector(".g4cards"), ops = s.el.querySelector(".g4ops"), log = s.el.querySelector(".g4log"), ctl = s.el.querySelector(".g4ctl");
    function draw() {
      ch.innerHTML = ""; cards.forEach(function (c, j) { ch.appendChild(btn("g4num" + (a === j ? " sel" : ""), String(c.v), function () { tap(j); })); });
      ops.innerHTML = ""; ["+", "−", "×", "÷"].forEach(function (o) { ops.appendChild(btn("g4op" + (op === o ? " sel" : ""), o, function () { if (s.done) return; if (a === null) return s.note("اختر عددًا أولًا"); op = o; draw(); })); });
      log.innerHTML = history.map(function (h) { return "<li>" + ltr(h.text) + "</li>"; }).join("");
    }
    function tap(j) {
      if (s.done) return;
      if (a === null || op === null) { a = a === j ? null : j; op = null; return draw(); }
      if (j === a) return;
      var v = calc(cards[a].v, op, cards[j].v);
      if (v === null) { s.note("هذه العملية لا تعطي عددًا صحيحًا موجبًا، جرّب غيرها"); op = null; return draw(); }
      history.push({ text: cards[a].v + " " + op + " " + cards[j].v + " = " + v, cards: cards.slice() });
      var rest = cards.filter(function (_, x) { return x !== a && x !== j; }); rest.push({ v: v }); cards = rest; a = op = null; draw();
      if (v === target) return s.end("وصلت إلى الهدف!", "خطواتك: " + history.map(function (h) { return h.text; }).join("، ثم ") + ".");
      if (cards.length === 1) s.bad("لم تصل إلى " + target + " بعد. اضغط «تراجع» وفكّر في طريقة أخرى");
    }
    ctl.appendChild(btn("g4alt", "تراجع", function () { if (s.done || !history.length) return; cards = history.pop().cards; a = op = null; s.note(""); draw(); }));
    s.ask("اختر عددًا، ثم عملية، ثم عددًا آخر، حتى تصنع العدد " + target + ". فكّر قبل أن تختار.");
    s.hint(function () { s.note("جرّب أن تبدأ بـ " + sol[0].split("=")[0].trim()); });
    draw();
  } };
}
function numberLine(row) {
  return { stage: "طابق خط الكسور", row: row, run: function (s) {
    var n = num(row.n), d = num(row.d), L = lv(), max = n >= d ? 2 : 1, val = n / d, snap = L < 3, pos = 0, ticks = "";
    var every = snap ? d * max : max, i;
    for (i = 0; i <= every; i++) { var whole = snap ? i % d === 0 : true; ticks += '<i class="' + (whole ? "big" : "") + '" style="left:' + (i / every * 100) + '%">' + (whole ? "<b>" + (snap ? i / d : i) + "</b>" : "") + "</i>"; }
    s.el.innerHTML = '<p class="g4target">ضع الكسر <b class="g4frac"><span>' + n + "</span><span>" + d + '</span></b></p><div class="g4line" dir="ltr" role="slider" tabindex="0" aria-label="خط الأعداد" aria-valuemin="0" aria-valuemax="' + max + '">' + ticks + '<em class="g4mark" style="left:0%"></em></div><div class="g4row g4ctl" dir="ltr"></div>';
    var line = s.el.querySelector(".g4line"), mark = s.el.querySelector(".g4mark"), ctl = s.el.querySelector(".g4ctl"), unit = snap ? 1 / d : 0.05;
    function set(x) { x = Math.max(0, Math.min(max, x)); pos = snap ? Math.round(x * d) / d : x; mark.style.left = (pos / max * 100) + "%"; line.setAttribute("aria-valuenow", pos.toFixed(2)); }
    function at(e) { if (s.done) return; var r = line.getBoundingClientRect(); set((e.clientX - r.left) / r.width * max); }
    line.addEventListener("pointerdown", function (e) { e.preventDefault(); try { line.setPointerCapture(e.pointerId); } catch (x) {} at(e); });
    line.addEventListener("pointermove", function (e) { if (e.buttons) at(e); });
    line.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); !s.done && set(pos + (e.key === "ArrowRight" ? unit : -unit)); } });
    ctl.appendChild(btn("g4alt", "◀", function () { !s.done && set(pos - unit); }));
    ctl.appendChild(btn("g4go", "هنا مكانه", function () {
      if (s.done) return;
      if (Math.abs(pos - val) <= (snap ? 0.001 : 0.07)) { set(val); return s.end("في مكانه الصحيح!", "المقام " + d + " يعني أن كل وحدة مقسومة إلى " + d + " أجزاء متساوية، والبسط " + n + " يعني أن نعدّ " + n + " منها بدءًا من الصفر" + (max === 2 ? "، فيتجاوز الواحد." : ".")); }
      s.bad(pos < val ? "الكسر أبعد إلى اليمين" : "الكسر أقرب إلى الصفر");
    }));
    ctl.appendChild(btn("g4alt", "▶", function () { !s.done && set(pos + unit); }));
    s.ask("اسحب النقطة إلى مكان الكسر " + n + " على " + d + " على خط الأعداد");
    s.hint(function () { s.note("قسّم من 0 إلى 1 إلى " + d + " أجزاء متساوية، ثم عُدّ " + n); });
  } };
}
function estimate(row) {
  return { stage: "طابق المقدِّر", row: row, run: function (s) {
    var a = num(row.a), b = num(row.b), op = OPN[row.op], to = num(row.to), exact = calc(a, op, b);
    var rd = function (x, u) { return Math.round(x / u) * u; };
    var ua = op === "×" ? (a >= 100 ? 100 : a >= 10 ? 10 : 1) : to, ub = op === "×" ? (b >= 100 ? 100 : b >= 10 ? 10 : 1) : to;
    var ra = rd(a, ua), rb = rd(b, ub), est = calc(ra, op, rb);
    var step = op === "×" ? (est >= 1000 ? 100 : 50) : to, max = Math.max(step * 10, Math.ceil(est * 1.8 / step) * step);
    s.el.innerHTML = '<p class="g4target"><b>' + ltr(a + " " + op + " " + b) + '</b> تقريبًا؟</p><output class="g4out">' + 0 + '</output><input class="g4range" type="range" dir="ltr" min="0" max="' + max + '" step="' + step + '" value="0" aria-label="التقدير"><div class="g4row g4ctl" dir="ltr"></div>';
    var rg = s.el.querySelector(".g4range"), out = s.el.querySelector(".g4out"), ctl = s.el.querySelector(".g4ctl");
    rg.oninput = function () { out.textContent = rg.value; };
    var bump = function (k) { if (s.done) return; rg.value = +rg.value + k * step; out.textContent = rg.value; };
    ctl.appendChild(btn("g4alt", "−", function () { bump(-1); }));
    ctl.appendChild(btn("g4go", "هذا تقديري", function () {
      if (s.done) return;
      if (Math.abs(+rg.value - est) < step) return s.end("تقدير ذكي!", "نقرّب أولًا: " + a + " ≈ " + ra + " و" + b + " ≈ " + rb + "، إذن " + ra + " " + op + " " + rb + " = " + est + ". والناتج الدقيق " + exact + "، فالتقدير قريب منه.");
      s.bad(+rg.value < est ? "تقديرك صغير. قرّب العددين ثم احسب" : "تقديرك كبير. قرّب العددين ثم احسب");
    }));
    ctl.appendChild(btn("g4alt", "+", function () { bump(1); }));
    s.ask("لا تحسب بدقة. قرّب العددين ثم حرّك المؤشر إلى الناتج التقريبي.");
    s.hint(function () { s.note(a + " قريب من " + ra + "، و" + b + " قريب من " + rb); });
  } };
}
function balance(row) {
  return { stage: "طابق الميزان", row: row, run: function (s) {
    var l = expr(row.left), m = num(row.m), c = num(row.k), want = (l.v - c) / m, x = 0;
    var right = function () { return (m > 1 ? m + " × " : "") + "▢" + (c ? " + " + c : ""); };
    s.el.innerHTML = '<div class="g4scale" dir="ltr"><div class="g4beam"><span class="g4pan"><b>' + esc(l.text) + '</b></span><span class="g4pan"><b class="g4rt">' + esc(right()) + '</b></span></div><i class="g4foot"></i></div><p class="g4target">▢ = <b class="g4val">0</b></p><div class="g4row g4ctl" dir="ltr"></div><div class="g4row g4run"></div>';
    var beam = s.el.querySelector(".g4beam"), val = s.el.querySelector(".g4val"), ctl = s.el.querySelector(".g4ctl"), rt = s.el.querySelector(".g4rt");
    var set = function (v) { x = Math.max(0, Math.min(999, v)); val.textContent = x; beam.style.setProperty("--tilt", "0deg"); rt.textContent = right(); };
    [-10, -1, 1, 10].forEach(function (k) { ctl.appendChild(btn("g4alt", (k > 0 ? "+" : "−") + Math.abs(k), function () { !s.done && set(x + k); })); });
    s.el.querySelector(".g4run").appendChild(btn("g4go", "زِن", function () {
      if (s.done) return;
      var rv = m * x + c; rt.textContent = right().replace("▢", x);
      beam.style.setProperty("--tilt", rv === l.v ? "0deg" : rv > l.v ? "8deg" : "-8deg");
      if (rv === l.v) return s.end("الكفتان متوازنتان!", "الكفة اليسرى " + l.text + " = " + l.v + ". " + (c ? "نطرح " + c + " فيبقى " + (l.v - c) + "، " : "") + (m > 1 ? "ثم نقسم على " + m + "، " : "") + "إذن ▢ = " + want + ".");
      s.bad(rv > l.v ? "الكفة اليمنى أثقل، صغّر العدد" : "الكفة اليسرى أثقل، كبّر العدد");
    }));
    s.ask("ما العدد الذي يجعل الكفتين متساويتين؟ احسب أولًا ثم اضغط «زِن».");
    s.hint(function () { s.note("احسب الكفة اليسرى أولًا: " + l.text + " = " + l.v); });
  } };
}
function gGenius(t) {
  var L = lv(), G = "g4n_genius";
  adventure(t, {
    title: "برج العباقرة", icon: "i_castle", badge: "تاج العباقرة",
    intro: "في قمة البرج تاج ذهبي. اصعد أربعة طوابق: آلة الأعداد، وخط الكسور، والمقدِّر، والميزان.",
    outro: ["وصلت إلى القمة!", "تاج العباقرة لك، لأنك فكّرت قبل أن تختار."], msg: "صعدت برج العباقرة!",
    steps: pick(G, "m" + L, 2).map(machine).concat(pick(G, "f" + L, 2).map(numberLine), pick(G, "e" + L, 2).map(estimate), pick(G, "b" + L, 2).map(balance))
  });
}

/* =============================== ٢) غرفة المحقق اللغوي =============================== */
var ROLEWHY = { "فعل": "الفعل يدل على عمل وقع في زمن", "فاعل": "الفاعل من قام بالفعل، وهو مرفوع", "مفعول به": "المفعول به ما وقع عليه الفعل، وهو منصوب", "مبتدأ": "المبتدأ نبدأ به الجملة الاسمية، وهو مرفوع", "خبر": "الخبر يكمل معنى المبتدأ، وهو مرفوع", "حرف جر": "حرف الجر مثل: في، على، من، إلى", "اسم مجرور": "الاسم بعد حرف الجر مجرور", "فعل ناقص": "«كان» فعل ناقص يدخل على الجملة الاسمية", "اسم كان": "اسم كان مرفوع", "خبر كان": "خبر كان منصوب" };
var ROLES = ["فعل", "فاعل", "مفعول به", "مبتدأ", "خبر", "حرف جر", "اسم مجرور", "فعل ناقص", "اسم كان", "خبر كان"];
var KINDWHY = { "تاء مربوطة كُتبت هاءً": "التاء المربوطة تُنطق تاءً عند الوصل، فنكتب فوق الهاء نقطتين: ة.", "همزة قطع ناقصة": "همزة القطع تُنطق دائمًا، فنكتبها: أ أو إ.", "تنوين كُتب نونًا": "التنوين نون تُنطق ولا تُكتب، فنكتب الحركتين: ـًا، ـٌ." };
function dissect(c, i) {
  return { stage: "تشريح الجملة", run: function (s) {
    var words = c["s" + i].split(" "), roles = c["r" + i].split("|").map(function (x) { return x.trim(); });
    var want = roles.filter(function (r) { return r && r !== "-"; });
    var chips = want.slice(), extra = mix(ROLES.filter(function (r) { return want.indexOf(r) < 0; }))[0]; extra && chips.push(extra);
    var sel = null, left = want.length;
    s.el.innerHTML = '<p class="g4tag">' + IM("1f50d") + " الدليل " + i + '</p><div class="g4row g4sent"></div><div class="g4row g4chips"></div>';
    var sent = s.el.querySelector(".g4sent"), tray = s.el.querySelector(".g4chips");
    words.forEach(function (w, j) {
      sent.appendChild(btn("g4word", "<span>" + esc(w) + "</span><small></small>", function (b) {
        if (s.done || b.classList.contains("win")) return;
        if (!sel) return s.note("اختر الوظيفة من الأسفل أولًا، ثم المس الكلمة");
        var role = sel.dataset.r;
        if (roles[j] === role) {
          b.classList.add("win"); b.querySelector("small").textContent = role; sel.disabled = true; sel.classList.remove("sel"); sel = null; left--;
          s.ok("صحيح: «" + w + "» " + role);
          if (!left) s.end("ظهر الدليل: " + c["c" + i], words.map(function (x, k) { return roles[k] !== "-" ? "«" + x + "» " + roles[k] + ": " + (ROLEWHY[roles[k]] || "") : ""; }).filter(Boolean).join(". ") + ".");
        } else { shake(b); s.bad("ليست «" + w + "» " + role + ". " + (ROLEWHY[role] || "")); }
      }));
    });
    mix(chips).forEach(function (r) {
      var b = btn("g4chip", esc(r), function () { if (s.done) return; tray.querySelectorAll(".g4chip").forEach(function (x) { x.classList.remove("sel"); }); b.classList.add("sel"); sel = b; s.note("الآن المس الكلمة التي وظيفتها " + r); });
      b.dataset.r = r; tray.appendChild(b);
    });
    s.ask("حلّل الجملة: اختر الوظيفة ثم المس الكلمة المناسبة");
    s.hint(function () {
      var j = roles.findIndex(function (r, k) { return r !== "-" && !sent.children[k].classList.contains("win"); });
      j >= 0 && s.note("ابدأ بكلمة «" + words[j] + "»: " + (ROLEWHY[roles[j]] || ""));
    });
  } };
}
function fingerprint(c) {
  return { stage: "بصمة الكتابة", run: function (s) {
    var cul = num(c.culprit), stage = 1;
    var kinds = [c.k1, c.k2, c.k3];
    s.el.innerHTML = '<div class="g4note">' + IM("1f4cb") + "<p>" + esc(c.note) + '</p><small>ورقة بلا توقيع</small></div><div class="g4list g4kinds"></div><div class="g4list g4sus" hidden></div>';
    var ks = s.el.querySelector(".g4kinds"), sus = s.el.querySelector(".g4sus");
    mix(kinds).forEach(function (k) {
      ks.appendChild(btn("g4opt", esc(k), function (b) {
        if (s.done || stage !== 1 || b.disabled) return;
        if (k !== c.kind) { b.disabled = true; b.classList.add("off"); shake(b); return s.bad("اقرأ الورقة كلمة كلمة وفتّش عن الخطأ"); }
        stage = 2; b.classList.add("win"); ks.querySelectorAll(".g4opt:not(.win)").forEach(function (x) { x.hidden = true; });
        sus.hidden = false; s.ok("هذه بصمة الكاتب!"); s.ask("ثلاثة كتبوا أمامك. من منهم يقع في الخطأ من النوع نفسه؟");
      }));
    });
    [1, 2, 3].forEach(function (j) {
      sus.appendChild(btn("g4opt g4suspect", IM("1f464") + "<span><b>" + esc(c["n" + j]) + "</b>" + esc(c["t" + j]) + "</span>", function (b) {
        if (s.done || b.disabled) return;
        if (j !== cul) { b.disabled = true; b.classList.add("off"); shake(b); return s.bad("خطأ " + c["n" + j] + " من نوع آخر: " + c["k" + j]); }
        b.classList.add("win");
        s.end("صاحب الورقة: " + c["n" + j], (KINDWHY[c.kind] || "") + " الخطأ في الورقة وفي كتابة " + c["n" + j] + " من النوع نفسه، أما البقية فأخطاؤهم مختلفة.");
      }));
    });
    s.ask("افحص الورقة المجهولة: ما نوع الخطأ الإملائي فيها؟");
    s.hint(function () { s.note(KINDWHY[c.kind] || "قارن كل كلمة بكتابتها الصحيحة"); });
  } };
}
function report(c) {
  return { stage: "تقرير المحقق", run: function (s) {
    var parts = segs(c.report), gaps = [];
    s.el.innerHTML = '<p class="g4tag">' + IM("270d") + ' اكتب تقريرك</p><p class="g4report"></p><div class="g4row g4ctl"></div>';
    var p = s.el.querySelector(".g4report");
    parts.forEach(function (x) {
      if (!Array.isArray(x)) return p.appendChild(document.createTextNode(x));
      var opts = mix(x), at = -1, g = { right: x[0] };
      g.b = btn("g4gap", "……", function () { if (s.done) return; at = (at + 1) % opts.length; g.val = opts[at]; g.b.textContent = g.val; g.b.classList.remove("no", "win"); });
      g.all = x; gaps.push(g); p.appendChild(g.b);
    });
    s.el.querySelector(".g4ctl").appendChild(btn("g4go", "سلّم التقرير", function () {
      if (s.done) return;
      if (gaps.some(function (g) { return !g.val; })) return s.note("أكمل كل الفراغات أولًا: المس الفراغ لتختار");
      var wrong = gaps.filter(function (g) { var ok = g.val === g.right; g.b.classList.toggle("win", ok); g.b.classList.toggle("no", !ok); return !ok; });
      if (wrong.length) return s.bad(wrong.length === 1 ? "بقي فراغ واحد يحتاج مراجعة" : "بقيت " + wrong.length + " فراغات تحتاج مراجعة");
      s.end("تقرير محكم!", "الصياغة الصحيحة: " + parts.map(function (x) { return Array.isArray(x) ? x[0] : x; }).join(""));
    }));
    s.ask("المس كل فراغ حتى تظهر الصياغة الصحيحة، ثم سلّم التقرير");
    s.hint(function () { s.note("انتبه لعلامة آخر الكلمة، وللمذكر والمؤنث، وللإملاء"); });
  } };
}
function gDetective(t) {
  var L = lv(), c = mix(DATA.g4n_detective["c" + L])[0];
  var sents = [1, 2, 3].slice(0, part(3));
  adventure(t, {
    title: c.title, row: c, icon: "1f50d", badge: "وسام المحقق اللغوي", intro: c.intro,
    outro: ["انكشف اللغز!", c.ending], msg: "حللت القضية يا محقق!",
    steps: sents.map(function (i) { return dissect(c, i); }).concat([fingerprint(c), report(c)])
  });
}

/* =============================== ٣) مختبر الابتكار =============================== */
var PART_AR = { battery: ["البطارية", "بطارية جديدة"], wire: ["السلك", "سلك جديد"], "switch": ["المفتاح", "مفتاح جديد"], bulb: ["المصباح", "مصباح جديد"] };
var ico = function (d) { return '<svg class="g4ico" viewBox="0 0 48 48" aria-hidden="true">' + d + "</svg>"; };
var PICON = {
  battery: ico('<rect x="6" y="14" width="32" height="20" rx="4"/><path d="M38 20h4v8h-4M14 24h8M18 20v8M28 24h6"/>'),
  wire: ico('<path d="M4 34c8 0 8-20 18-20s8 20 22 14"/><circle cx="5" cy="34" r="3"/><circle cx="43" cy="28" r="3"/>'),
  "switch": ico('<circle cx="10" cy="30" r="4"/><circle cx="38" cy="30" r="4"/><path d="M13 27L34 14M4 38h40"/>'),
  bulb: ico('<path d="M24 5a13 13 0 0 1 8 23c-2 2-3 4-3 7H19c0-3-1-5-3-7A13 13 0 0 1 24 5z"/><path d="M19 40h10M21 44h6"/>')
};
var SAFE = "تجاربنا على الشاشة ببطارية صغيرة. لا نلمس مقبس الكهرباء أبدًا.";
function faultStep(row) {
  return { stage: "طبيب الدوائر", row: row, run: function (s) {
    var chain = ["battery", "wire", "switch", "bulb", "wire2"], bad = row.fault, chosen = null, checked = 0;
    var kind = function (p) { return p === "wire2" ? "wire" : p; };
    s.el.innerHTML = '<div class="g4circuit" dir="ltr"></div><p class="g4mini">الفاحص: المس أي قطعة لتعرف هل هي سليمة</p><div class="g4row g4fix" hidden></div><p class="g4mini">' + SAFE + "</p>";
    var c = s.el.querySelector(".g4circuit"), fix = s.el.querySelector(".g4fix");
    chain.forEach(function (p) {
      c.appendChild(btn("g4part " + kind(p), PICON[kind(p)] + "<span>" + PART_AR[kind(p)][0] + "</span><small>؟</small>", function (b) {
        if (s.done) return;
        if (!b.classList.contains("seen")) checked++;
        b.classList.add("seen", p === bad ? "broken" : "fine");
        b.querySelector("small").textContent = p === bad ? "معطّلة" : "سليمة";
        if (p === bad) { chosen = b; fix.hidden = false; s.note("وجدت العطل. اختر القطعة المناسبة لإصلاحه", true); } else s.note("هذه سليمة، ابحث في غيرها");
      }));
    });
    mix(["battery", "wire", "switch", "bulb"]).forEach(function (p) {
      fix.appendChild(btn("g4opt inline", PART_AR[p][1], function (b) {
        if (s.done) return;
        if (p !== kind(bad)) { shake(b); return s.bad("العطل في " + PART_AR[kind(bad)][0] + "، وهذه لا تصلحه"); }
        c.classList.add("lit"); chosen.querySelector("small").textContent = "أُصلحت"; chosen.classList.replace("broken", "fine");
        s.end("أضاء المصباح!", "الدائرة طريق مغلق: يخرج التيار من البطارية ويمر في السلك والمفتاح والمصباح ثم يعود. تعطّل " + PART_AR[p][0] + " يقطع الطريق كله. فحصت " + checked + " من القطع حتى وجدت العطل.");
      }));
    });
    s.ask(row.story);
    s.hint(function () { s.note("تتبّع طريق التيار من البطارية، وافحص قطعة بعد قطعة"); });
  } };
}
function litSet(r) {
  var a = r.s1 === "on", b = r.s2 === "on", x = r.broken;
  if (r.type === "series") return a && x === "0" ? [1, 2] : [];
  var out = [];
  if (r.type === "parallel") { a && x !== "1" && out.push(1); b && x !== "2" && out.push(2); }
  else { a && x !== "1" && out.push(1); a && b && x !== "2" && out.push(2); }
  return out;
}
function schematic(r) {
  var sw = function (x, y, on, n) { return '<g><circle cx="' + x + '" cy="' + y + '" r="3"/><circle cx="' + (x + 30) + '" cy="' + y + '" r="3"/><path d="M' + x + " " + y + " l" + (on ? "30 0" : "24 -16") + '"/><text x="' + (x + 15) + '" y="' + (y - 20) + '">مفتاح ' + n + "</text></g>"; };
  var bulb = function (x, y, n, broken) { return '<g class="bulb b' + n + '"><circle class="glass" cx="' + x + '" cy="' + y + '" r="16"/>' + (broken ? '<path class="crack" d="M' + (x - 9) + " " + (y - 9) + "l18 18M" + (x + 9) + " " + (y - 9) + 'l-18 18"/>' : '<path d="M' + (x - 7) + " " + (y + 4) + 'q3 -12 7 0t7 0"/>') + '<text x="' + x + '" y="' + (y + 32) + '">مصباح ' + n + (broken ? " (محترق)" : "") + "</text></g>"; };
  var bat = '<g class="bat"><path d="M22 90v50M34 102v26"/><text x="28" y="160">بطارية</text></g>';
  var x = r.broken, body;
  if (r.type === "series") body = '<path d="M28 90V40H80M110 40H160M192 40H250M282 40H300V190H28V140"/>' + sw(80, 40, r.s1 === "on", 1) + bulb(176, 40, 1, x === "1") + bulb(266, 40, 2, x === "2");
  else {
    var mainSw = r.type === "main";
    body = '<path d="M28 90V40H' + (mainSw ? 46 : 100) + (mainSw ? "M76 40H100" : "") + 'M100 40V120M100 40H' + (mainSw ? 214 : 130) + (mainSw ? "" : "M160 40H214") + 'M246 40H300V190H28V140M100 120H130M160 120H214M246 120H300"/>' +
      (mainSw ? sw(46, 40, r.s1 === "on", 1) : sw(130, 40, r.s1 === "on", 1)) + sw(130, 120, r.s2 === "on", 2) + bulb(230, 40, 1, x === "1") + bulb(230, 120, 2, x === "2");
  }
  return '<svg class="g4svg" viewBox="0 0 320 205" direction="ltr" role="img" aria-label="رسم الدائرة">' + bat + body + "</svg>";
}
function predictStep(r) {
  return { stage: "توقّع ثم جرّب", row: r, run: function (s) {
    var lit = litSet(r), sel = {};
    s.el.innerHTML = schematic(r) + '<div class="g4row g4pred"></div><div class="g4row g4ctl"></div><p class="g4mini">' + SAFE + "</p>";
    var pred = s.el.querySelector(".g4pred"), svg = s.el.querySelector("svg");
    [[1, "مصباح 1"], [2, "مصباح 2"], [0, "لن يضيء أي مصباح"]].forEach(function (o) {
      pred.appendChild(btn("g4chip", o[1], function (b) {
        if (s.done) return;
        if (o[0] === 0) { sel = { 0: !sel[0] }; pred.querySelectorAll(".g4chip").forEach(function (x) { x.classList.remove("sel"); }); }
        else { sel[o[0]] = !sel[o[0]]; sel[0] = false; pred.lastChild.classList.remove("sel"); }
        b.classList.toggle("sel", !!sel[o[0]]);
      }));
    });
    s.el.querySelector(".g4ctl").appendChild(btn("g4go", "جرّب التجربة", function () {
      if (s.done) return;
      if (!sel[0] && !sel[1] && !sel[2]) return s.note("توقّع أولًا: ماذا سيضيء؟");
      [1, 2].forEach(function (n) { svg.querySelector(".b" + n).classList.toggle("on", lit.indexOf(n) >= 0); });
      var ok = lit.length ? !sel[0] && !!sel[1] === (lit.indexOf(1) >= 0) && !!sel[2] === (lit.indexOf(2) >= 0) : !!sel[0];
      var why = r.type === "series" ? "في التوصيل على التوالي طريق واحد للتيار: " + (r.s1 !== "on" ? "المفتاح مفتوح فينقطع الطريق كله." : r.broken !== "0" ? "المصباح المحترق يقطع الطريق على الآخر أيضًا." : "الطريق مغلق فيضيء المصباحان.") :
        "في التوصيل على التوازي لكل مصباح فرعه" + (r.type === "main" ? "، والمفتاح 1 على الطريق الرئيسي يتحكم في الجميع" : "، ولكل فرع مفتاحه") + ". " + (lit.length ? "المصباح المضيء هو الذي اكتمل طريقه: " + lit.join(" و") + "." : "لم يكتمل أي طريق.");
      if (ok) return s.end("توقّعك صحيح!", why);
      s.bad("النتيجة غير ما توقعت. انظر إلى المصابيح وفكّر: لماذا؟"); sel = {}; pred.querySelectorAll(".g4chip").forEach(function (x) { x.classList.remove("sel"); });
    }));
    s.ask("انظر إلى المفاتيح والمصابيح. توقّع: ماذا سيضيء؟ ثم جرّب.");
    s.hint(function () { s.note("تتبّع بإصبعك طريقًا من البطارية يعود إليها دون انقطاع"); });
  } };
}
function benchStep(row) {
  return { stage: "طاولة المواد", row: row, run: function (s) {
    var needs = needsOf(row), mats = mix(MATS), cur = null;
    s.el.innerHTML = '<p class="g4target">صمّم: <b>' + esc(row.job) + '</b></p><p class="g4mini">يجب أن: ' + needs.map(function (n) { return PROPS[n[0]][n[1] ? 0 : 1]; }).join("، و") + '</p><div class="g4grid g4mats"></div><p class="g4mini">اختبر المادة المختارة:</p><div class="g4row g4tests"></div><ul class="g4log"></ul><div class="g4row g4ctl"></div>';
    var grid = s.el.querySelector(".g4mats"), tests = s.el.querySelector(".g4tests"), log = s.el.querySelector(".g4log"), seen = {};
    var draw = function () { log.innerHTML = cur ? Object.keys(seen[cur[0]] || {}).map(function (k) { return "<li>" + esc(cur[0]) + ": " + PROPS[k][cur[2][k] ? 0 : 1] + "</li>"; }).join("") : ""; };
    mats.forEach(function (m) {
      grid.appendChild(btn("g4tile", IM(m[1]) + "<span>" + esc(m[0]) + "</span>", function (b) {
        if (s.done) return; cur = m; grid.querySelectorAll(".g4tile").forEach(function (x) { x.classList.remove("sel"); }); b.classList.add("sel"); draw(); s.note("اختبر " + m[0]);
      }));
    });
    Object.keys(PROPS).forEach(function (k) {
      tests.appendChild(btn("g4chip", IM(PROPS[k][2]) + PROPS[k][3], function () {
        if (s.done) return; if (!cur) return s.note("اختر مادة أولًا");
        (seen[cur[0]] = seen[cur[0]] || {})[k] = 1; draw();
      }));
    });
    s.el.querySelector(".g4ctl").appendChild(btn("g4go", "استعمل هذه المادة", function () {
      if (s.done) return; if (!cur) return s.note("اختر مادة أولًا");
      if (fits(cur, needs)) return s.end("اختيار موفق: " + cur[0], row.why);
      var miss = needs.filter(function (n) { return cur[2][n[0]] !== n[1]; })[0];
      s.bad(cur[0] + " " + PROPS[miss[0]][cur[2][miss[0]] ? 0 : 1] + "، وهذا لا يناسب المهمة");
    }));
    s.ask("اختبر المواد ثم اختر المادة المناسبة لـ: " + row.job);
    s.hint(function () { var m = MATS.filter(function (x) { return fits(x, needs); })[0]; s.note("اختبر هذه المادة: " + m[0]); });
  } };
}
function craneStep(rows) {
  return { stage: "الرافعة المغناطيسية", run: function (s) {
    var yes = mix(rows.filter(function (r) { return r.mag === "نعم"; })), no = mix(rows.filter(function (r) { return r.mag !== "نعم"; }));
    var items = mix(yes.slice(0, 3).concat(no.slice(0, 3))), sel = [];
    s.el.innerHTML = '<div class="g4crane" aria-hidden="true"><span class="arm"></span><span class="mag">U</span></div><div class="g4grid"></div><div class="g4row g4ctl"></div>';
    var grid = s.el.querySelector(".g4grid"), crane = s.el.querySelector(".g4crane");
    items.forEach(function (it, j) {
      grid.appendChild(btn("g4tile", IM(it.img) + "<span>" + esc(it.name) + "</span>", function (b) {
        if (s.done) return; sel[j] = !sel[j]; b.classList.remove("up", "stay"); b.classList.toggle("sel", sel[j]);
      }));
    });
    s.el.querySelector(".g4ctl").appendChild(btn("g4go", "شغّل الرافعة", function () {
      if (s.done) return;
      if (!sel.some(Boolean)) return s.note("توقّع أولًا: المس الأشياء التي سترفعها الرافعة");
      crane.classList.add("run"); var wrong = 0;
      items.forEach(function (it, j) { var b = grid.children[j], m = it.mag === "نعم"; b.classList.toggle("up", m); b.classList.toggle("stay", !m); if (!!sel[j] !== m) wrong++; });
      if (!wrong) return s.end("كل توقعاتك صحيحة!", "المغناطيس يجذب الحديد والفولاذ، ولا يجذب الخشب ولا البلاستيك ولا الورق، ولا بعض المعادن مثل الألمنيوم والنحاس. ارتفع: " + yes.slice(0, 3).map(function (x) { return x.name; }).join("، ") + ".");
      s.bad("انظر ما ارتفع وما بقي، ثم صحّح توقعك في " + wrong + " منها");
    }));
    s.ask("أي الأشياء سترفعها الرافعة المغناطيسية؟ اختر ثم شغّلها.");
    s.hint(function () { s.note("المغناطيس يجذب ما صُنع من الحديد، وليس كل معدن"); });
  } };
}
function poleStep(row) {
  return { stage: "عربة المغناطيس", row: row, run: function (s) {
    var n = num(row.count), mags = [{ push: true }];
    if (n > 1) mags.push({ push: false });
    /* facing = القطب المواجه للعربة. العربة: يسارها شمالي (ش) ويمينها جنوبي (ج)،
       فالمغناطيس الخلفي يدفع إذا واجهها بـ«ش»، والأمامي يسحب إذا واجهها بـ«ش» */
    mags.forEach(function (m) { m.facing = Math.random() < 0.5 ? "ش" : "ج"; });
    if (mags.every(function (m) { return m.facing === "ش"; })) mags[0].facing = "ج";
    var other = function (p) { return p === "ش" ? "ج" : "ش"; };
    s.el.innerHTML = '<div class="g4track" dir="ltr"></div><p class="g4mini">العربة: يسارها شمالي (ش) ويمينها جنوبي (ج). المس أي مغناطيس لتقلبه.</p><div class="g4row g4ctl"></div>';
    var track = s.el.querySelector(".g4track"), pole = function (p) { return '<b class="' + (p === "ش" ? "n" : "s") + '">' + p + "</b>"; };
    function magBtn(m) {
      var draw = function (b) { b.innerHTML = m.push ? pole(other(m.facing)) + pole(m.facing) : pole(m.facing) + pole(other(m.facing)); };
      var b = btn("g4mag", "", function () { if (s.done) return; m.facing = other(m.facing); draw(b); }); b.setAttribute("aria-label", m.push ? "مغناطيس خلف العربة" : "مغناطيس أمام العربة"); draw(b); return b;
    }
    mags.filter(function (m) { return m.push; }).forEach(function (m) { track.appendChild(magBtn(m)); });
    var cart = el("span", "g4cart", pole("ش") + pole("ج")); track.appendChild(cart);
    mags.filter(function (m) { return !m.push; }).forEach(function (m) { track.appendChild(magBtn(m)); });
    track.appendChild(el("span", "g4flag", IM("x_flag")));
    s.el.querySelector(".g4ctl").appendChild(btn("g4go", "أطلق العربة", function () {
      if (s.done) return;
      var wrong = mags.filter(function (m) { return m.facing !== "ش"; });
      if (!wrong.length) { cart.classList.add("go"); return s.end("وصلت العربة إلى المحطة!", "الأقطاب المتشابهة تتنافر: جعلنا القطب الشمالي للمغناطيس الخلفي مقابل شمالي العربة فدفعها." + (n > 1 ? " والأقطاب المختلفة تتجاذب: قابلنا جنوبي العربة بقطب شمالي أمامها فسحبها." : "")); }
      shake(cart); s.bad(wrong[0].push ? "المغناطيس الخلفي يسحب العربة إليه. اقلبه ليدفعها" : "المغناطيس الأمامي يدفع العربة إلى الخلف. اقلبه ليسحبها");
    }));
    s.ask(row.story);
    s.hint(function () { s.note("المتشابهان يتنافران، والمختلفان يتجاذبان"); });
  } };
}
var PERIOD = ["الصباح", "الظهيرة", "المساء"], STR = ["لا توجد", "ضعيفة", "قوية"];
function energyStep(row) {
  return { stage: "محطة الطاقة", row: row, run: function (s) {
    var need = num(row.need), w = [1, 2, 3].map(function (i) { return listNums(row["p" + i]); }), sel = [null, null, null];
    s.el.innerHTML = '<div class="g4periods"></div><div class="g4meter"><i></i><span>البطارية: 0 من ' + need + '</span></div><p class="g4light">' + IM("i_bulb") + '</p><div class="g4row g4ctl"></div>';
    var host = s.el.querySelector(".g4periods"), bar = s.el.querySelector(".g4meter i"), txt = s.el.querySelector(".g4meter span"), light = s.el.querySelector(".g4light");
    var meter = function (v) { bar.style.width = Math.min(100, v / need * 100) + "%"; txt.textContent = "البطارية: " + v + " من " + need; };
    w.forEach(function (p, j) {
      var box = el("div", "g4period", "<b>" + PERIOD[j] + "</b><small>الشمس: " + STR[p[0]] + " · الرياح: " + STR[p[1]] + "</small>"), row2 = el("div", "g4row");
      [["اللوح الشمسي", "2600"], ["مروحة الرياح", "x_wind"]].forEach(function (src_, k) {
        row2.appendChild(btn("g4chip", IM(src_[1]) + src_[0], function (b) {
          if (s.done) return; sel[j] = k; row2.querySelectorAll(".g4chip").forEach(function (x) { x.classList.remove("sel"); }); b.classList.add("sel"); light.classList.remove("on"); meter(0);
        }));
      });
      box.appendChild(row2); host.appendChild(box);
    });
    s.el.querySelector(".g4ctl").appendChild(btn("g4go", "شغّل المحاكاة", function () {
      if (s.done) return;
      if (sel.some(function (x) { return x === null; })) return s.note("اختر مصدرًا لكل وقت");
      var got = sel.map(function (k, j) { return w[j][k] * 2; }), total = got[0] + got[1] + got[2];
      meter(total);
      if (total >= need) { light.classList.add("on"); return s.end("أضاءت المنارة في الليل!", "جمعت: " + got.join(" + ") + " = " + total + " وحدات. اللوح الشمسي يحوّل ضوء الشمس إلى كهرباء، والمروحة تحوّل حركة الرياح إلى كهرباء، والبطارية تخزّنها لليل."); }
      s.bad("جمعت " + total + " فقط ونحتاج " + need + ". اختر المصدر الأقوى في كل وقت");
    }));
    s.ask(row.story + " اختر مصدر الشحن لكل وقت، وتوقّع هل ستكفي.");
    s.hint(function () { s.note("قوية تعطي 4 وحدات، وضعيفة تعطي 2، ولا توجد تعطي 0"); });
  } };
}
function gLab(t) {
  var L = lv(), D = DATA.g4n_lab, G = "g4n_lab";
  var steps = [faultStep(mix(D["a" + L])[0])].concat(pick(G, "s" + L, 2).map(predictStep), [benchStep(mix(D["t" + L])[0]), craneStep(D["g" + L]), poleStep(mix(D["p" + L])[0]), energyStep(mix(D["w" + L])[0])]);
  if (PART < 1) steps = steps.filter(function (x, i) { return i % (PART < 0.5 ? 3 : 2) === 0 || i === steps.length - 1; });
  adventure(t, {
    title: "مختبر الابتكار", icon: "1f52c", badge: "وسام المخترع",
    intro: "منارة زاد مطفأة! أصلح الدوائر، واختر المواد، وشغّل الرافعة والعربة، ثم ولّد الطاقة لتضيئها.",
    outro: ["أُضيئت منارة زاد!", "بفضل توقعاتك وتجاربك صار المختبر يعمل كله."], msg: "أنت مخترع رائع!",
    steps: steps
  });
}

/* =============================== ٤) مدير المدينة الذكية =============================== */
function cityStep(city, day, idx, days) {
  return { stage: "اليوم " + (idx + 1), row: day, run: function (s) {
    var need = { power: num(day.power), water: num(day.water), clean: num(day.clean), green: num(day.green) };
    var money = 0; for (var i = 0; i <= idx; i++) money += num(days[i].money);
    var sel = "solar", ran = false;
    s.el.innerHTML = '<p class="g4story">' + esc(day.story) + '</p><div class="g4meters"></div><p class="g4money" role="status"></p><div class="g4map" dir="ltr"></div><div class="g4shop"></div><div class="g4row g4ctl"></div><div class="g4event" hidden></div>';
    var meters = s.el.querySelector(".g4meters"), map = s.el.querySelector(".g4map"), shop = s.el.querySelector(".g4shop"), mon = s.el.querySelector(".g4money"), ev = s.el.querySelector(".g4event");
    var fac = function (id) { return FAC.filter(function (f) { return f[0] === id; })[0]; };
    var spent = function () { return city.map.reduce(function (a, c) { return a + (c && c !== "house" ? fac(c)[3] : 0); }, 0); };
    var supply = function (k) { return city.map.reduce(function (a, c) { var f = c && c !== "house" && fac(c); return a + (f && f[4] === k ? f[5] : 0); }, 0); };
    var sea = function (i) { return i % 5 === 4; };
    var nextToHouse = function (i) { var r = Math.floor(i / 5), c = i % 5; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].some(function (p) { return p[0] >= 0 && p[0] < 3 && p[1] >= 0 && p[1] < 5 && city.map[p[0] * 5 + p[1]] === "house"; }); };
    function draw() {
      meters.innerHTML = Object.keys(METER).filter(function (k) { return need[k] > 0; }).map(function (k) { var v = supply(k); return '<div class="g4meter' + (v >= need[k] ? " full" : "") + '"><i style="width:' + Math.min(100, v / need[k] * 100) + '%"></i><span>' + METER[k][0] + ": " + v + " من " + need[k] + "</span></div>"; }).join("");
      var left = money - spent();
      mon.innerHTML = IM("x_coin") + " في الخزينة: <b>" + left + "</b> ريال مدينة";
      map.innerHTML = "";
      city.map.forEach(function (c, i) {
        var f = c && c !== "house" && fac(c);
        var b = btn("g4cell" + (sea(i) ? " sea" : "") + (c ? " used" : ""), c === "house" ? IM("1f3e0") : f ? IM(f[2]) : "", function () { place(i); });
        b.setAttribute("aria-label", c === "house" ? "بيت" : f ? f[1] + "، المس لبيعه" : sea(i) ? "بحر فارغ" : "أرض فارغة");
        map.appendChild(b);
      });
      shop.querySelectorAll(".g4fac").forEach(function (b) { b.classList.toggle("sel", b.dataset.f === sel); b.classList.toggle("poor", fac(b.dataset.f)[3] > left); });
    }
    function place(i) {
      if (s.done || ran) return;
      if (city.map[i] === "house") return s.note("هذا بيت السكان، لا نبني فوقه");
      if (city.map[i]) { var old = fac(city.map[i]); city.map[i] = null; s.note("بعت " + old[1] + " واستعدت " + old[3]); return draw(); }
      var f = fac(sel);
      if (f[3] > money - spent()) return s.note("المال لا يكفي. بع مرفقًا بلمسه أو اختر أرخص");
      if (sea(i) && f[0] !== "desal") return s.note("البحر يصلح لمحطة التحلية فقط");
      if (!sea(i) && f[0] === "desal") return s.note("محطة التحلية تُبنى على البحر (العمود الأزرق)");
      if (lv() > 1 && f[0] === "wind" && nextToHouse(i)) return s.note("المروحة مزعجة قرب البيوت، ضعها أبعد");
      city.map[i] = sel; A.zfx && A.zfx("pop", 0.4); s.note("بنيت " + f[1], true); draw();
    }
    FAC.forEach(function (f) {
      var b = btn("g4fac", IM(f[2]) + "<b>" + f[1] + "</b><small>الثمن " + f[3] + " · " + METER[f[4]][0] + " +" + f[5] + "</small>", function () { if (s.done || ran) return; sel = f[0]; draw(); });
      b.dataset.f = f[0]; shop.appendChild(b);
    });
    var explain = function () { return Object.keys(METER).filter(function (k) { return need[k] > 0; }).map(function (k) { return METER[k][0] + ": " + (city.map.filter(function (c) { return c && c !== "house" && fac(c)[4] === k; }).map(function (c) { return fac(c)[5]; }).join(" + ") || "0") + " = " + supply(k) + " (المطلوب " + need[k] + ")"; }).join(". ") + ". دفعت " + spent() + " من " + money + "."; };
    s.el.querySelector(".g4ctl").appendChild(btn("g4go", "ابدأ اليوم", function (run) {
      if (s.done || ran) return;
      var lack = Object.keys(METER).filter(function (k) { return supply(k) < need[k]; });
      if (lack.length) return s.bad("سكان المدينة ينقصهم: " + lack.map(function (k) { return METER[k][0]; }).join("، "));
      ran = true; run.hidden = true; shop.hidden = true;
      var summary = explain();
      if (!day.q) return s.end("يوم ناجح في المدينة!", summary);
      s.ok("المرافق تكفي. بقي قرار من المدير"); ev.hidden = false;
      ev.innerHTML = "<p>" + esc(day.q) + '</p><div class="g4list"></div>';
      var list = ev.querySelector(".g4list");
      mix([day.a, day.b, day.c]).forEach(function (o) {
        list.appendChild(btn("g4opt", esc(o), function (b) {
          if (s.done || b.disabled) return;
          if (o !== day.a) { b.disabled = true; b.classList.add("off"); shake(b); return s.bad("فكّر في أثر هذا القرار على المدينة"); }
          b.classList.add("win"); s.end("قرار حكيم!", day.why + " " + summary);
        }));
      });
      say(day.q, A.db);
      setTimeout(function () { ev.isConnected && ev.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 80);
    }));
    s.ask(day.story);
    s.hint(function () {
      var k = Object.keys(METER).filter(function (z) { return supply(z) < need[z]; })[0];
      s.note(k ? "ينقصك " + (need[k] - supply(k)) + " من " + METER[k][0] + "، اختر مرفقًا يزيدها" : "مرافقك تكفي، اضغط «ابدأ اليوم»");
    });
    draw();
  } };
}
function gCity(t) {
  var L = lv(), all = DATA.g4n_city["d" + L], days = all.slice(0, part(all.length));
  var city = { map: [] }; for (var i = 0; i < 15; i++) city.map.push([0, 6, 11].indexOf(i) >= 0 ? "house" : null);
  adventure(t, {
    title: "مدير المدينة الذكية", icon: "1f3d9", badge: "مفتاح المدينة",
    intro: "أنت مدير المدينة. ابنِ المرافق على الخريطة، ووفّر الكهرباء والماء والنظافة والخضرة دون أن تنفد الخزينة.",
    outro: ["المدينة تحتفل بك!", "مدينتك نظيفة ومضيئة وخضراء، وسكانها سعداء."], msg: "أنت مدير مدينة ناجح!",
    steps: days.map(function (d, i) { return cityStep(city, d, i, days); })
  });
}

/* =============================== ٥) تحدي البيانات والأرقام =============================== */
function chart(d, values, opts) {
  opts = opts || {};
  var top_ = Math.max.apply(null, d.vals.concat(values)) + d.step, h = function (v) { return v / top_ * 100; };
  var box = el("div", "g4chart " + d.kind); box.dir = "rtl";
  box.innerHTML = d.kind === "line" ? '<svg class="g4poly" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + values.map(function (v, i) { return (100 - (i + 0.5) / values.length * 100) + "," + (100 - h(v)); }).join(" ") + '"/></svg>' : "";
  values.forEach(function (v, i) {
    var body = d.kind === "pict" ? '<span class="g4stack">' + new Array(v / d.step + 1).join("<i></i>") + "</span>" : d.kind === "line" ? '<span class="g4dot" style="bottom:' + h(v) + '%"></span>' : '<span class="g4bar" style="height:' + h(v) + '%"></span>';
    var col = btn("g4col", '<em>' + (opts.hide ? "" : v) + '</em><span class="g4plot">' + body + "</span><b>" + esc(d.labels[i]) + "</b>", opts.tap ? function (b) { opts.tap(i, b); } : null);
    col.setAttribute("aria-label", d.labels[i] + (opts.hide ? "" : ": " + v));
    opts.set && col.addEventListener("click", function (e) { var r = col.querySelector(".g4plot").getBoundingClientRect(); e.clientY && opts.set(i, Math.round(Math.max(0, Math.min(1, (r.bottom - e.clientY) / r.height)) * top_ / d.step) * d.step); });
    box.appendChild(col);
  });
  return box;
}
var table = function (d) { return '<table class="g4table"><caption>' + esc(d.title) + " (بيانات تدريبية)</caption><tr>" + d.labels.map(function (l) { return "<th>" + esc(l) + "</th>"; }).join("") + "</tr><tr>" + d.vals.map(function (v) { return "<td>" + v + "</td>"; }).join("") + "</tr></table>"; };
var key = function (d) { return d.kind === "pict" ? '<p class="g4mini">كل مربع ذهبي = ' + d.step + " " + esc(d.unit) + "</p>" : ""; };
function buildStep(d) {
  return { stage: "ارسم البيانات", run: function (s) {
    var cur = d.vals.map(function () { return 0; });
    s.el.innerHTML = table(d) + key(d) + '<div class="g4host"></div><div class="g4adj" dir="rtl"></div><div class="g4row g4ctl"></div>';
    var host = s.el.querySelector(".g4host"), adj = s.el.querySelector(".g4adj");
    var cap = Math.max.apply(null, d.vals) + d.step;
    var draw = function () { host.innerHTML = ""; host.appendChild(chart(d, cur, { set: function (i, v) { if (s.done) return; cur[i] = Math.min(cap, v); draw(); } })); };
    d.vals.forEach(function (_, i) {
      var c = el("div", "g4pm");
      [1, -1].forEach(function (k) { var b = btn("g4alt", k > 0 ? "+" : "−", function () { if (s.done) return; cur[i] = Math.max(0, Math.min(cap, cur[i] + k * d.step)); draw(); }); b.setAttribute("aria-label", (k > 0 ? "زد " : "أنقص ") + d.labels[i]); c.appendChild(b); });
      adj.appendChild(c);
    });
    s.el.querySelector(".g4ctl").appendChild(btn("g4go", "تحقق من رسمي", function () {
      if (s.done) return;
      var wrong = d.vals.map(function (v, i) { return cur[i] === v ? null : d.labels[i]; }).filter(Boolean);
      host.querySelectorAll(".g4col").forEach(function (c, i) { c.classList.toggle("no", cur[i] !== d.vals[i]); });
      if (!wrong.length) return s.end("رسمك مطابق للجدول!", "كل عمود يمثل عددًا في الجدول" + (d.kind === "pict" ? "، وكل مربع يساوي " + d.step + "." : "، وكل خطوة على المحور تساوي " + d.step + "."));
      s.bad("راجع: " + wrong.join("، "));
    }));
    s.ask("اقرأ الجدول ثم ارسمه: المس العمود عند الارتفاع المناسب، وعدّل بزرّي + و−");
    s.hint(function () { var i = d.vals.findIndex(function (v, j) { return cur[j] !== v; }); i >= 0 && s.note(d.labels[i] + " = " + d.vals[i] + "، أي " + (d.vals[i] / d.step) + " خطوات"); });
    draw();
  } };
}
function spotStep(d) {
  return { stage: "صائد الخطأ", run: function (s) {
    var bad = Math.floor(Math.random() * d.vals.length), shown = d.vals.slice();
    shown[bad] += shown[bad] > d.step && Math.random() < 0.5 ? -d.step : d.step;
    s.el.innerHTML = table(d) + key(d) + '<div class="g4host"></div>';
    var c = chart(d, shown, { tap: function (i, b) {
      if (s.done) return;
      if (i !== bad) { shake(b); return s.bad(d.labels[i] + " مرسوم صحيحًا، قارن غيره بالجدول"); }
      b.classList.add("win");
      s.end("وجدت الخطأ!", d.labels[bad] + " رُسم " + shown[bad] + " والصحيح في الجدول " + d.vals[bad] + "، والفرق " + Math.abs(shown[bad] - d.vals[bad]) + ".");
    } });
    s.el.querySelector(".g4host").appendChild(c);
    s.ask("رسم زميلك الجدول وأخطأ في واحد. المس العمود الخطأ.");
    s.hint(function () { s.note("قارن العدد فوق كل عمود بالعدد في الجدول"); });
  } };
}
function padStep(d, q) {
  return { stage: "حلّل البيانات", run: function (s) {
    var typed = "";
    s.el.innerHTML = key(d) + '<div class="g4host"></div><output class="g4out">؟</output><div class="g4pad" dir="ltr"></div>';
    s.el.querySelector(".g4host").appendChild(chart(d, d.vals, { hide: q.hide }));
    var pad = s.el.querySelector(".g4pad"), out = s.el.querySelector(".g4out");
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "مسح", "0", "✓"].forEach(function (k) {
      pad.appendChild(btn("g4key" + (k === "✓" ? " go" : ""), k, function () {
        if (s.done) return;
        if (k === "مسح") typed = "";
        else if (k === "✓") {
          if (!typed) return s.note("اكتب العدد أولًا");
          if (+typed === q.v) return s.end("صحيح: " + q.v + " " + d.unit, q.why);
          s.bad(+typed < q.v ? "العدد أكبر من ذلك" : "العدد أصغر من ذلك"); typed = "";
        } else if (typed.length < 4) typed += k;
        out.textContent = typed || "؟";
      }));
    });
    s.ask(q.q);
    s.hint(function () { s.note(q.hint); });
  } };
}
function questions(d) {
  var v = d.vals, lab = d.labels, mx = Math.max.apply(null, v), mn = Math.min.apply(null, v), sum = v.reduce(function (a, b) { return a + b; }, 0);
  var iMx = v.indexOf(mx), iMn = v.indexOf(mn), two = mix(v.map(function (_, i) { return i; })).slice(0, 2).sort(function (a, b) { return v[b] - v[a]; });
  var hide = d.kind === "pict";
  return mix([
    { q: "ما الفرق بين أعلى قيمة وأقل قيمة؟", v: mx - mn, hide: hide, hint: "الفرق = الأكبر − الأصغر", why: "الأعلى " + lab[iMx] + " = " + mx + "، والأقل " + lab[iMn] + " = " + mn + "، والفرق " + mx + " − " + mn + " = " + (mx - mn) + "." },
    { q: "ما المجموع كله؟", v: sum, hide: hide, hint: "اجمع القيم واحدة بعد واحدة", why: v.join(" + ") + " = " + sum + "." },
    { q: "كم مجموع " + lab[two[0]] + " و" + lab[two[1]] + " معًا؟", v: v[two[0]] + v[two[1]], hide: hide, hint: "اقرأ القيمتين ثم اجمعهما", why: v[two[0]] + " + " + v[two[1]] + " = " + (v[two[0]] + v[two[1]]) + "." },
    { q: "كم ينقص " + lab[iMn] + " حتى يساوي " + lab[iMx] + "؟", v: mx - mn, hide: hide, hint: "اطرح الأصغر من الأكبر", why: mx + " − " + mn + " = " + (mx - mn) + "." }
  ].filter(function (q, i, a) { return a.findIndex(function (z) { return z.v === q.v; }) === i; }));
}
function decideStep(d) {
  return { stage: "اتخذ القرار", run: function (s) {
    var mx = Math.max.apply(null, d.vals), best = d.vals.indexOf(mx);
    s.el.innerHTML = key(d) + '<div class="g4host"></div>';
    var c = chart(d, d.vals, { hide: true, tap: function (i, b) {
      if (s.done) return;
      if (i !== best) { shake(b); return s.bad("انظر إلى الرسم: يوجد ما هو أعلى من " + d.labels[i]); }
      b.classList.add("win"); b.querySelector("em").textContent = mx;
      s.end("قرارك مبني على البيانات: " + d.labels[best], d.labels[best] + " صاحب أعلى قيمة (" + mx + " " + d.unit + ")، لذلك هو الاختيار المناسب.");
    } });
    s.el.querySelector(".g4host").appendChild(c);
    s.ask(d.ask + " المس اختيارك على الرسم.");
    s.hint(function () { s.note(d.kind === "pict" ? "عُدّ المربعات: الأكثر هو الأعلى" : "الأعلى في الرسم هو الأكبر قيمة"); });
  } };
}
function gData(t) {
  var L = lv(), row = mix(DATA.g4n_data["s" + L])[0];
  var d = { title: row.title, unit: row.unit, kind: row.kind, step: num(row.step), labels: split(row.labels), vals: split(row.values).map(num), ask: row.ask };
  var steps = [buildStep(d), spotStep(d)].concat(questions(d).slice(0, part(3)).map(function (q) { return padStep(d, q); }), [decideStep(d)]);
  if (PART < 1) steps.splice(1, 1);
  adventure(t, {
    title: "محطة البيانات", row: row, icon: "i_chart", badge: "وسام محلل البيانات",
    intro: "مهرجان المدرسة غدًا ويحتاج تقريرًا: «" + d.title + "». ارسم البيانات، واكشف الخطأ، وأجب، ثم قرّر.",
    outro: ["التقرير جاهز!", "قدّمت تقريرًا دقيقًا واتخذت قرارًا مبنيًا على الأرقام."], msg: "أنت محلل بيانات ماهر!",
    steps: steps
  });
}

/* =============================== التسجيل: الصف الرابع فقط =============================== */
var G = [
  ["g4n_genius", "🧠", "تحدي العباقرة", "اصعد برج الأعداد والكسور", ["#8B5CF6", "#5B21B6"], gGenius, "zad/i_castle.webp", "أنهِ برج العباقرة"],
  ["g4n_detective", "🔍", "غرفة المحقق اللغوي", "حلّل الجمل واكشف اللغز", ["#6366F1", "#3730A3"], gDetective, "zad/1f50d.webp", "حلّ لغزًا لغويًا"],
  ["g4n_lab", "🔬", "مختبر الابتكار", "توقّع وجرّب لتضيء المنارة", ["#0EA5E9", "#0369A1"], gLab, "zad/1f52c.webp", "أضئ منارة المختبر"],
  ["g4n_city", "🏙️", "مدير المدينة الذكية", "خطّط لموارد مدينتك", ["#10B981", "#047857"], gCity, "zad/1f3d9.webp", "أدر مدينتك بنجاح"],
  ["g4n_data", "📊", "تحدي البيانات والأرقام", "ارسم وحلّل وقرّر", ["#F59E0B", "#B45309"], gData, "zad/i_chart.webp", "أنجز تقرير البيانات"]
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
  if (A.reg({ id: g[0], ic: g[1], t: g[2], s: g[3], c: "linear-gradient(135deg," + g[4][0] + "," + g[4][1] + ")", run: start }, "g4")) A.ZGI[g[0]] = g[6];
  else ids.splice(ids.indexOf(g[0]), 1);
});
var stage = st.find(function (x) { return x.id === "g4"; });
stage.games.unshift.apply(stage.games, ids.filter(function (i) { return stage.games.indexOf(i) < 0; }));
A.ZCAT.g4.cats.unshift(["g4new", "مغامرات الصف الرابع", "خمس ألعاب: عباقرة • محقق • مختبر • مدينة • بيانات", ["zad/1f989.webp"], ids.slice()]);
/* شارة لكل لعبة وشارة للخمس معًا */
var won = function (i) { return A.zget(i).some(function (v) { return v > 0; }); };
G.filter(function (g) { return ids.indexOf(g[0]) >= 0; }).forEach(function (g) { A._e.push([g[0].replace("g4n_", "g4n"), g[2], g[7], "star", function () { return won(g[0]); }]); });
A._e.push(["g4new", "بطل الصف الرابع", "أنهِ ألعاب الصف الرابع الخمس الجديدة", "trophy", function () { return ids.every(won); }]);
});
})();
