/* ===== ألعاب عمر ٦ سنوات الجديدة (خمس ألعاب). منشورة؛ ?z6=0 يخفيها في متصفح واحد.
   المحتوى كله في كائن DATA (قابل للتعديل)، والتسجيل في تطبيق الألعاب عبر خطّاف واحد ZAD6 من games.js ===== */
(function () {
"use strict";
var A_ON = true;
try {
  if (/[?&]z6=0/.test(location.search)) sessionStorage.setItem("z6", "0");
  if (/[?&]z6=1/.test(location.search)) sessionStorage.removeItem("z6");
  A_ON = sessionStorage.getItem("z6") !== "0";
} catch (e) { A_ON = !/[?&]z6=0/.test(location.search); }

/* ---------- المحتوى ---------- */
var DATA = {
sent: {
 1: [["الولد:1f9d2", "يلعب:1f3c3", "بالكرة:26bd"], ["القطة:1f431", "تشرب:1f4a7", "الحليب:1f95b"], ["الشمس:2600", "مشرقة:2b50"], ["العصفور:1f426", "فوق:2601", "الشجرة:1f333"], ["الأرنب:1f430", "يأكل:1f37d", "الجزرة:1f955"], ["السمكة:1f41f", "تسبح:1fae7"], ["أنا:1f9d2", "أحب:i_heart", "الكتاب:1f4d6"]],
 2: [["أقرأ:1f9d2", "قصة:1f4d6", "قبل:23f0", "النوم:x_bed"], ["يسقي:x_wcan", "الولد:1f9d2", "الزهرة:1f33c", "الصغيرة:1f337"], ["الجمل:1f42a", "يمشي:1f463", "في:2600", "الصحراء:1f334"], ["ينزل:2601", "المطر:1f327", "من:1f4a7", "السماء:1f308"], ["أغسل:x_water", "يدي:x_hand", "بالماء:1f4a7", "والصابون:1f9fc"], ["تذهب:1f6b6", "فاطمة:1f9d2", "إلى:1f9ed", "المدرسة:1f392"]],
 3: [["في:1f333", "الحديقة:1f337", "يلعب:26bd", "الأطفال:1f9d2", "معًا:1f60a"], ["يزرع:1f331", "الفلاح:x_farmer", "القمح:1f33e", "في:2600", "الحقل:x6_farm"], ["أرتّب:1f9d2", "سريري:x_bed", "كل:1f4c6", "صباح:x_sunrise"], ["يطير:1f426", "الطائر:1f426", "عاليًا:2601", "في:1f308", "السماء:2600"], ["نحافظ:1f4aa", "على:1f333", "نظافة:x_recbin", "حديقتنا:1f337"], ["يعالج:x_stetho", "الطبيب:x_doctor", "المريض:1f927", "بلطف:1f60a"]]
},
/* كلمات لا تنتمي للجملة (المستوى ٣) */
decoy: ["الثلاجة", "أزرق", "نامت", "قفز", "الطاولة", "ثلاثة"],
/* [السؤال, الإجابة الصحيحة, خيار, خيار] حسب أول كلمة في الجملة */
math: [10, 15, 20],
ask: {"الولد": ["من يلعب بالكرة؟", "1f9d2", "1f431", "1f426"], "القطة": ["ماذا تشرب القطة؟", "1f95b", "1f955", "26bd"], "العصفور": ["أين العصفور؟ فوق ماذا؟", "1f333", "1f697", "x_bed"], "الأرنب": ["ماذا يأكل الأرنب؟", "1f955", "1f95b", "1f4d6"], "أقرأ": ["ماذا أقرأ؟", "1f4d6", "26bd", "1f955"], "الجمل": ["أين يمشي الجمل؟", "1f334", "1fae7", "x_bed"], "ينزل": ["ماذا ينزل من السماء؟", "1f327", "1f34e", "1f4d6"], "أغسل": ["بماذا أغسل يدي مع الماء؟", "1f9fc", "1f955", "1f4d6"], "يزرع": ["ماذا يزرع الفلاح؟", "1f33e", "1f41f", "26bd"], "أرتّب": ["ماذا أرتّب كل صباح؟", "x_bed", "1f333", "1f41f"], "يعالج": ["من يعالج المريض؟", "x_doctor", "x_farmer", "x_chef"]},

/* المحقق العلمي: [الفئة, الإجابة "اسم:صورة", المشتبهون, الأدلة (من العام إلى الخاص), معلومة] */
det: {
 1: [
  ["الحيوانات", "الجمل:1f42a", ["الأرنب:1f430", "السمكة:1f41f", "العصفور:1f426"], ["أنا حيوان كبير.", "أعيش في الصحراء.", "لي سنام على ظهري."], "الجمل يتحمّل العطش أيامًا."],
  ["النباتات", "النخلة:1f334", ["الوردة:1f339", "الشتلة:1f331", "القمح:1f33e"], ["أنا نبات طويل.", "أعطيكم ثمرًا حلوًا.", "ثمري اسمه التمر."], "النخلة تعيش في الأماكن الحارة."],
  ["الطقس", "المطر:1f327", ["الشمس:2600", "الريح:x_wind", "الثلج:x_snowflake"], ["أنزل من السماء.", "أنا ماء.", "تحتاج إلى مظلة حين أنزل."], "المطر يسقي الزرع."],
  ["جسم الإنسان", "العين:x_eye", ["الأذن:x_ear", "الأنف:x_nose", "القدم:x_foot"], ["أنا في وجهك.", "عندك مني اثنتان.", "بي ترى الألوان."], "نحمي أعيننا بالابتعاد قليلًا عن الشاشة."],
  ["الحيوانات", "البقرة:1f404", ["القطة:1f431", "البطة:1f986", "الأسد:1f981"], ["أعيش في المزرعة.", "آكل العشب.", "تشربون حليبي."], "الحليب يقوّي العظام."],
  ["جسم الإنسان", "الأذن:x_ear", ["العين:x_eye", "الفم:x_mouth", "اليد:x_hand"], ["عندك مني اثنتان.", "أنا على جانب رأسك.", "بي تسمع الأصوات."], "لا ندخل شيئًا في الأذن."]
 ],
 2: [
  ["الحيوانات", "الضفدع:1f438", ["السلحفاة:1f422", "السمكة:1f41f", "البطة:1f986"], ["أحب الماء.", "كنت صغيرًا أشبه السمكة.", "أقفز وأقول: نقيق."], "صغير الضفدع اسمه أبو ذنيبة."],
  ["الحيوانات", "النحلة:1f41d", ["الفراشة:1f98b", "العصفور:1f426", "الدعسوقة:x_ladybug"], ["لي جناحان وأكثر.", "أزور الأزهار.", "أصنع العسل."], "النحل يساعد الأزهار على التكاثر."],
  ["النباتات", "البذرة:x_seed", ["الورقة:x_leaf", "الحجر:x_stone", "الزهرة:1f33c"], ["أنا صغيرة جدًا.", "أنام في التراب.", "إذا شربت الماء خرج مني نبات."], "النبات يحتاج ماءً وشمسًا وهواء."],
  ["الطقس", "قوس قزح:1f308", ["السحاب:2601", "الشمس:2600", "القمر:1f319"], ["ترونني في السماء.", "أظهر بعد المطر مع الشمس.", "لي ألوان كثيرة."], "ضوء الشمس يتفرق في قطرات الماء."],
  ["جسم الإنسان", "الأسنان:1f9b7", ["الأنف:x_nose", "اليد:x_hand", "القدم:x_foot"], ["أنا داخل الفم.", "لوني أبيض.", "أمضغ بي الطعام وأنظَّف بالفرشاة."], "ننظّف أسناننا صباحًا ومساءً."],
  ["الحيوانات", "السلحفاة:1f422", ["الأرنب:1f430", "الضفدع:1f438", "الفأر:1f42d"], ["أمشي على أربع.", "أنا بطيئة.", "أحمل بيتي على ظهري."], "قوقعة السلحفاة تحميها."]
 ],
 3: [
  ["الحيوانات", "الدلفين:1f42c", ["السمكة:1f41f", "الأخطبوط:1f419", "الحوت:1f40b", "البطريق:1f427", "السلحفاة:1f422"], ["أعيش في البحر.", "أتنفس الهواء فأصعد إلى السطح.", "أنا ذكي وأقفز فوق الموج وأصغر من الحوت."], "الدلفين من الثدييات وليس سمكة."],
  ["الحيوانات", "البطريق:1f427", ["البومة:1f989", "العصفور:1f426", "النحلة:1f41d", "الدلفين:1f42c", "البطة:1f986"], ["أنا طائر.", "لا أطير.", "أسبح وأعيش في أماكن باردة."], "البطريق طائر يسبح بجناحيه."],
  ["النباتات", "الجزر:1f955", ["النخلة:1f334", "الشجرة:1f333", "الزهرة:1f33c", "القمح:1f33e", "التفاح:1f34e"], ["أنا نبات نافع للأكل.", "أنمو تحت التراب.", "لوني برتقالي ويحبني الأرنب."], "الجزر جذر نأكله."],
  ["الطقس", "الثلج:x_snowflake", ["المطر:1f327", "الريح:x_wind", "السحاب:2601", "الشمس:2600", "البرق:26c8"], ["أنزل من الغيوم.", "أنا بارد وأبيض.", "يصنعون مني رجلًا في الشتاء."], "الثلج ماء متجمد."],
  ["جسم الإنسان", "القلب:i_heart", ["العين:x_eye", "الأذن:x_ear", "الأسنان:1f9b7", "اليد:x_hand", "المخ:1f9e0"], ["أنا داخل صدرك.", "أعمل وأنت نائم.", "أدق: دق دق، وأدفع الدم."], "الرياضة تقوّي القلب."],
  ["الحيوانات", "الفراشة:1f98b", ["النحلة:1f41d", "العصفور:1f426", "الدعسوقة:x_ladybug", "البومة:1f989", "العنكبوت:1f577"], ["لي أجنحة ملونة.", "كنت في شرنقة.", "قبل ذلك كنت يرقة تأكل الأوراق."], "تمر الفراشة بأربع مراحل."]
 ]
},

/* صانع الحلول: ["pick", الصورة, الموقف, [الحل الصحيح, خطأ, خطأ], لماذا, المجال] أو ["plan", الصورة, الموقف, [خطوات بالترتيب], لماذا] */
sol: {
 1: [
  ["pick", "x_peel", "انتهيت من أكل الموزة في الحديقة. ماذا تفعل بالقشرة؟", ["أرميها في سلة المهملات", "أتركها على الأرض", "أخفيها تحت المقعد"], "الحديقة النظيفة آمنة للجميع."],
  ["pick", "x_water", "وجدت صنبور الماء مفتوحًا ولا أحد يستخدمه.", ["أغلقه", "ألعب بالماء", "أتركه مفتوحًا"], "الماء نعمة نحافظ عليها."],
  ["pick", "x_bed", "حان وقت النوم وأنت تريد أن تكمل اللعب.", ["أرتّب لعبي وأنام، وأكمل غدًا", "أسهر حتى الصباح", "ألعب تحت الغطاء"], "النوم المبكر يعطيك نشاطًا."],
  ["pick", "1f622", "صديقك وقع وتألّم أثناء اللعب.", ["أسأله: هل أنت بخير؟ وأنادي الكبير", "أضحك عليه", "أكمل اللعب وأتركه"], "نساعد من يحتاج."],
  ["pick", "1f9f8", "تريد لعبة يلعب بها أخوك.", ["أطلبها بأدب وننتظر دورنا", "أسحبها من يده", "أبكي بصوت عالٍ"], "الدور والأدب يجعلان اللعب أجمل."],
  ["pick", "i_lamp", "رأيت سلكًا كهربائيًا مكشوفًا.", ["أبتعد وأخبر أبي أو أمي", "ألمسه لأعرف ما هو", "أسحبه"], "الكهرباء خطرة، ونخبر الكبار."]
 ],
 2: [
  ["pick", "1f6d2", "تهت عن أهلك في السوق.", ["أقف مكاني وأطلب المساعدة من موظف المحل", "أخرج إلى الشارع وحدي", "أذهب مع شخص غريب"], "الموظف يساعدك على إيجاد أهلك."],
  ["pick", "x_paper", "عندك ورق مستعمل من وجه واحد.", ["أرسم على الوجه الثاني", "أمزّقه وأرميه", "أرميه من النافذة"], "نستفيد من الورق ونحمي الأشجار."],
  ["plan", "x_sunrise", "رتّب صباحك قبل المدرسة.", ["أستيقظ من النوم", "أغسل وجهي وأسناني", "أتناول الفطور", "أحمل حقيبتي وأذهب"], "الترتيب يوفّر الوقت."],
  ["plan", "1f9fc", "رتّب خطوات غسل اليدين.", ["أبلّل يديّ بالماء", "أضع الصابون وأفرك", "أشطف الصابون", "أجفف يديّ"], "اليد النظيفة تحمي من المرض."],
  ["pick", "1f4da", "عندك واجب، وبرنامجك المفضّل سيبدأ.", ["أنجز الواجب أولًا ثم أشاهد", "أترك الواجب للغد", "أكتب بسرعة دون أن أقرأ"], "نبدأ بالأهم."],
  ["pick", "x_eye", "عيناك متعبتان من الجهاز اللوحي.", ["أريح عينيّ وأنظر بعيدًا", "أقرّب الشاشة أكثر", "أكمل في الظلام"], "عيناك تحتاجان راحة."]
 ],
 3: [
  ["plan", "1f331", "تريد أن تزرع بذرة.", ["أضع التراب في الأصيص", "أدفن البذرة في التراب", "أسقيها بالماء", "أضعها في ضوء الشمس وأنتظر"], "كل شيء يحتاج خطوات وصبرًا."],
  ["plan", "1f392", "جهّز حقيبتك للغد.", ["أنظر إلى جدول الغد", "أجمع الكتب التي أحتاجها", "أضعها في الحقيبة", "أضع الحقيبة قرب الباب"], "التجهيز من الليل يريح الصباح."],
  ["pick", "1f525", "شممت رائحة دخان في البيت.", ["أخبر الكبار فورًا وأخرج معهم", "أختبئ تحت السرير", "أذهب لأبحث عن النار وحدي"], "الخروج وإخبار الكبار هو الأسلم."],
  ["pick", "1f620", "أنت غاضب لأن أحدهم أفسد رسمتك.", ["آخذ نفسًا وأقول له إنني انزعجت", "أفسد رسمته", "أصرخ وأرمي ألواني"], "الكلام الهادئ يحل المشكلة."],
  ["pick", "x_recbin", "عندك علبة بلاستيكية فارغة.", ["أضعها في حاوية التدوير", "أرميها في البحر", "أتركها في الطريق"], "التدوير يحمي بيئتنا."],
  ["pick", "1f36c", "أعطاك شخص لا تعرفه حلوى.", ["أقول: لا شكرًا، وأخبر أهلي", "آخذها وأخبئها", "أذهب معه ليعطيني أكثر"], "لا نأخذ شيئًا من غريب."]
 ]
}
};

var sp = function (s) { var i = s.lastIndexOf(":"); return [s.slice(0, i), s.slice(i + 1)]; };

/* ---------- تعديلات لوحة التحكم على المحتوى (جدول game_content إن وُجد). كل نص يُنظَّف، والقائمة الناقصة تُهمل ---------- */
var SCHEMA = { k6_x_sent: [["s1", 5], ["s2", 5], ["s3", 5]], k6_x_key: [["math", 3]], k6_x_det: [["d1", 5], ["d2", 5], ["d3", 5]], k6_x_sol: [["o1", 5], ["o2", 5], ["o3", 5]] };
var clean = function (v) { return String(v == null ? "" : v).replace(/[<>"'&`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 90); };
var PIC = /^[A-Za-z0-9_-]{1,30}$/;
var pair = function (x) { var n = x && clean(x[0]).replace(/:/g, ""), p = x && x[1]; return n && PIC.test(p || "") ? n + ":" + p : null; };
var texts = function (a) { return (Array.isArray(a) ? a : []).map(clean).filter(Boolean); };
function convert(key, r) {
  if (!r) return null;
  if (key === "math") { var m = parseInt(r.n, 10); return m >= 5 && m <= 20 ? m : null; }
  if (key[0] === "s") { var w = (r.pairs || []).map(pair).filter(Boolean), ws = w.map(function (x) { return sp(x)[0]; }); return w.length >= 2 && w.length <= 5 && ws.every(function (x, j) { return ws.indexOf(x) === j; }) ? w : null; }
  if (key[0] === "d") {
    var ans = pair(r.answer), sus = (r.suspects || []).map(pair).filter(Boolean), cl = texts(r.clues);
    var names = [ans].concat(sus).map(function (x) { return x && sp(x)[0]; });
    return ans && sus.length >= 2 && sus.length <= 5 && cl.length >= 1 && names.every(function (x, j) { return names.indexOf(x) === j; }) ? [clean(r.cat) || "العلوم", ans, sus, cl, clean(r.fact)] : null;
  }
  var type = r.type === "plan" ? "plan" : "pick", opts = texts(r.opts), text = clean(r.text), pic = PIC.test(r.pic || "") ? r.pic : "";
  return text && pic && opts.length >= 2 && opts.length <= 4 && opts.every(function (x, j) { return opts.indexOf(x) === j; }) ? [type, pic, text, opts, clean(r.why)] : null;
}
function apply(id, content) {
  (SCHEMA[id] || []).forEach(function (k) {
    var key = k[0], rows = content && Array.isArray(content[key]) ? content[key].slice(0, 30).map(function (r) { return convert(key, r); }).filter(Boolean) : [];
    if (rows.length < k[1]) return;
    if (key === "math") DATA.math = rows.slice(0, 3);
    else DATA[{ s: "sent", d: "det", o: "sol" }[key[0]]][key[1]] = rows;
  });
}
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
window.ZAD6_ADM = { data: DATA, schema: SCHEMA, apply: apply, check: function (key, r) { return convert(key, r) != null; } };
if (!A_ON) return;

/* ---------- التسجيل ---------- */
window.ZAD6 = function (A) {
var st = A.st, K = A.K, zsay = A.zsay, zl = A.zl;
var IM = function (c, cls, alt) { return '<img class="z6i ' + (cls || "") + '" src="../images/zad/' + c + '.webp" alt="' + (alt || "") + '" draggable="false">'; };
var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
/* إعدادات لوحة التحكم (game_meta): الصعوبة ١–٣ تنزل أو ترفع المستوى خطوة، والمراحل ١–٣ تقصّر الجولة */
var DIFF = 2, PART = 1;
var lv = function () { return Math.max(1, Math.min(3, (zl.m ? 3 : zl.l || 1) + DIFF - 2)); };
var test = function () { return !!zl.m; };
var owl = function (pose) { return '<img class="z6owl" src="../images/owl/sm/owl-' + pose + '.webp" alt="بومة زاد" draggable="false">'; };

/* محرّك الجولات المشترك: mk(stage, i, done) — done(true إذا من أول محاولة) */
function run(t, n, msg, mk) {
  var i = 0, first = 0;
  n = Math.max(1, Math.ceil(n * PART));
  function next() {
    if (!t.isConnected) return;
    if (i >= n) return A.T(t, first, n, msg);
    A.X(n, i);
    t.innerHTML = '<div class="z6" dir="rtl"><div class="z6top">' + owl("explaining") + '<p class="z6q" aria-live="polite"></p><button type="button" class="z6say" aria-label="أعد السماع">🔊</button></div><div class="z6b"></div><p class="z6fb" role="status"></p></div>';
    var box = t.querySelector(".z6"), q = box.querySelector(".z6q"), fb = box.querySelector(".z6fb"), o = box.querySelector(".z6owl"), spoken = "";
    var st_ = {
      el: box.querySelector(".z6b"), miss: 0,
      ask: function (text, say) { q.textContent = text; spoken = say || text; setTimeout(function () { box.isConnected && zsay(spoken); }, 250); },
      pose: function (p) { o.src = "../images/owl/sm/owl-" + p + ".webp"; },
      good: function (text) { A.$.ok(); st_.pose("success"); fb.className = "z6fb ok"; fb.textContent = text || "أحسنت!"; },
      bad: function (text) { st_.miss++; A.$.bad(); st_.pose("encouraging"); fb.className = "z6fb no"; fb.textContent = text || "فكّر مرة أخرى"; zsay(fb.textContent); },
      end: function (text, wait) { if (!st_.miss) first++; st_.done = true; st_.good(text);
        /* المعاينة الثابتة: بعد آخر إجابة يمتلئ شريط التقدم */
        if (i === n - 1 && box.classList.contains("z6det")) { var bar = document.querySelector("#dots .hp i"); bar && (bar.style.width = "100%"); } if (text) zsay(text); setTimeout(function () { i++; next(); }, wait || 2600); },
      alive: function () { return box.isConnected; }
    };
    box.querySelector(".z6say").onclick = function () { zsay(spoken); };
    mk(st_, i);
  }
  next();
}
function btn(cls, html, label) { var b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html; if (label) b.setAttribute("aria-label", label); return b; }

/* ١) مغامرة تكوين الجمل: كل كلمة صحيحة تضيف جزءًا من الصورة */
function gSent(t) {
  var L = lv(), list = mix(DATA.sent[L]).slice(0, 5);
  run(t, list.length, "كوّنت جملًا رائعة!", function (s, i) {
    var words = list[i].map(sp), full = words.map(function (w) { return w[0]; }).join(" "), pos = 0, wrongHere = 0;
    s.el.innerHTML = '<div class="z6scene" aria-label="الصورة"></div><div class="z6line"></div><div class="z6bank"></div>';
    var scene = s.el.querySelector(".z6scene"), line = s.el.querySelector(".z6line"), bank = s.el.querySelector(".z6bank");
    s.ask("رتّب الكلمات لتبني الصورة", test() ? "رتّب الكلمات لتكوين جملة صحيحة" : "رتّب الكلمات لتكوين الجملة: " + full);
    var tiles = words.map(function (w) { return w[0]; });
    if (L === 3) tiles.push(mix(DATA.decoy)[0]);
    var order = mix(tiles);
    if (order.join(" ") === tiles.join(" ")) order.reverse();
    words.forEach(function () { line.appendChild(Object.assign(document.createElement("span"), { className: "z6slot" })); });
    order.forEach(function (w) {
      var b = btn("z6w", w);
      b.onclick = function () {
        if (b.disabled || pos >= words.length) return;
        if (w !== words[pos][0]) {
          wrongHere++; b.classList.add("shake"); setTimeout(function () { b.classList.remove("shake"); }, 450);
          s.bad(wrongHere >= 2 ? "الكلمة التالية هي: " + words[pos][0] : "ليست هذه الكلمة الآن");
          if (wrongHere >= 2) Array.prototype.some.call(bank.children, function (x) { if (!x.disabled && x.textContent === words[pos][0]) { x.classList.add("hint"); return true; } });
          return;
        }
        b.disabled = true; b.classList.remove("hint"); wrongHere = 0;
        line.children[pos].textContent = w; line.children[pos].classList.add("on");
        scene.insertAdjacentHTML("beforeend", '<span class="z6pop">' + IM(words[pos][1]) + "</span>");
        zsay(w); pos++;
        if (pos === words.length) {
          scene.classList.add("live");
          var a = DATA.ask[words[0][0]];
          if (L > 1 && a) setTimeout(function () { meaning(s, full, a); }, 1600);
          else s.end(full, 3600);
        }
      };
      bank.appendChild(b);
    });
  });
}
function meaning(s, full, a) {
  if (!s.alive()) return;
  s.ask(a[0]);
  var bank = s.el.querySelector(".z6bank"); bank.innerHTML = "";
  mix(a.slice(1)).forEach(function (c) {
    var b = btn("z6card", IM(c), "صورة");
    b.onclick = function () {
      if (s.done) return;
      if (c === a[1]) { b.classList.add("win"); s.end(full, 3400); }
      else { b.classList.add("off"); b.disabled = true; s.bad("اقرأ الجملة مرة أخرى: " + full); }
    };
    bank.appendChild(b);
  });
}

/* ٢) كنز الحساب: كل قفل يُفتح بجمع القطع أو طرحها أو بمقارنة كفّتي الميزان. ثلاثة مفاتيح تفتح الصندوق */
function mkMath(L, i) {
  var kind = ["add", "sub", "cmp"][i % 3], max = DATA.math[L - 1], a, b;
  if (kind === "cmp") { a = rnd(1, max); b = i % 6 === 5 ? a : rnd(1, max); return { k: "cmp", a: a, b: b }; }
  if (kind === "add") { a = rnd(1, max - 2); b = rnd(1, max - a); return { k: "add", a: a, b: b, r: a + b, missing: L === 3 }; }
  a = rnd(3, max); b = rnd(1, a - 1); return { k: "sub", a: a, b: b, r: a - b, missing: false };
}
function coins(n, gone) { var h = ""; for (var k = 0; k < n; k++) h += IM("x_coin", gone && k >= n - gone ? "gone" : ""); return '<span class="z6coins">' + h + "</span>"; }
function gKey(t) {
  var L = lv(), N = PART < 0.5 ? 3 : 6;
  run(t, N / PART, "فتحت صناديق الكنز كلها!", function (s, i) {
    var p = mkMath(L, i), keys = i % 3, chest = Math.floor(i / 3) + 1;
    var map = '<div class="z6map" aria-label="المفاتيح ' + keys + ' من 3">' + [0, 1, 2].map(function (k) { return '<span class="' + (k < keys ? "got" : "") + '">' + IM("1f511") + "</span>"; }).join("") + '<b>الصندوق ' + chest + " " + IM("1f9f0") + "</b></div>";
    function win(text) { var k = s.el.querySelectorAll(".z6map span")[keys]; k && k.classList.add("got"); if (keys === 2) { s.el.querySelector(".z6map").classList.add("open"); text += " — انفتح الصندوق!"; } s.end(text, 3000); }
    if (p.k === "cmp") {
      var say = "قارن: " + p.a + " و " + p.b + ". اختر العلامة الصحيحة";
      s.el.innerHTML = map + '<div class="z6scale"><div class="pan">' + (L < 3 ? coins(p.a) : "") + "<b>" + p.a + '</b></div><div class="pan">' + (L < 3 ? coins(p.b) : "") + "<b>" + p.b + '</b></div></div><div class="z6bank"></div>';
      s.ask("الرقم الأول: أكبر أم أصغر أم يساوي الثاني؟", say);
      var ans = p.a > p.b ? "أكبر" : p.a < p.b ? "أصغر" : "يساوي", bank = s.el.querySelector(".z6bank");
      ["أكبر", "يساوي", "أصغر"].forEach(function (w) {
        var b = btn("z6w", w);
        b.onclick = function () {
          if (s.done) return;
          if (w === ans) { s.el.querySelector(".z6scale").classList.add(p.a > p.b ? "r" : p.a < p.b ? "l" : "eq"); win(p.a + " " + ans + (ans === "يساوي" ? " " : " من ") + p.b); }
          else { b.disabled = true; s.bad(L < 3 ? "عُدّ القطع في الكفّتين" : "فكّر: أيّ العددين يأتي بعد الآخر في العدّ؟"); }
        };
        bank.appendChild(b);
      });
      return;
    }
    var target = p.missing ? p.b : p.r, count = 0, sign = p.k === "add" ? "+" : "−";
    var eq = p.missing ? p.a + " + ؟ = " + p.r : p.a + " " + sign + " " + p.b + " = ؟";
    var sayq = p.missing ? "معك " + p.a + ". كم تضيف لتصبح " + p.r + "؟ ضع العدد في كيس الكنز" : p.k === "add" ? "اجمع " + p.a + " و " + p.b + ". ضع الناتج في كيس الكنز" : "اطرح " + p.b + " من " + p.a + ". ضع الباقي في كيس الكنز";
    var pic = test() || L === 3 ? "" : '<div class="z6pics" dir="ltr">' + (p.k === "add" ? coins(p.a) + "<i>+</i>" + coins(p.b) : coins(p.a, p.b)) + "</div>";
    s.el.innerHTML = map + '<p class="z6eq" dir="ltr"><bdi>' + eq + "</bdi></p>" + pic + '<div class="z6bag" aria-live="polite"></div><div class="z6ctl"></div>';
    s.ask("ضع القطع في كيس الكنز", sayq);
    var bag = s.el.querySelector(".z6bag"), ctl = s.el.querySelector(".z6ctl");
    function draw() { bag.innerHTML = "<b>" + count + "</b>" + coins(count); }
    var minus = btn("z6step", "−", "أخرج قطعة"), plus = btn("z6step", "+", "ضع قطعة"), ten = btn("z6step five", "+5", "ضع خمس قطع"), ok = btn("z6go", "افتح القفل");
    plus.onclick = function () { if (s.done || count >= 20) return; count++; draw(); zsay(String(count)); };
    ten.onclick = function () { if (s.done) return; count = Math.min(20, count + 5); draw(); zsay(String(count)); };
    minus.onclick = function () { if (s.done || !count) return; count--; draw(); };
    ok.onclick = function () {
      if (s.done) return;
      if (count === target) return win("صحيح، " + (p.missing ? p.a + " + " + target + " = " + p.r : p.a + " " + sign + " " + p.b + " = " + p.r));
      if (s.miss >= 1) { count = target; draw(); s.bad("الإجابة الصحيحة " + target + ". اضغط افتح القفل"); }
      else s.bad(count > target ? "القطع أكثر من المطلوب" : "تحتاج قطعًا أكثر");
    };
    [minus, plus].concat(target > 7 ? [ten] : []).concat([ok]).forEach(function (b) { ctl.appendChild(b); });
    draw();
  });
}

/* ٣) المحقق العلمي: أدلة تظهر واحدًا بعد واحد، واستبعاد المشتبهين */
function gDet(t) {
  var L = lv(), list = mix(DATA.det[L]).slice(0, 5);
  run(t, list.length, "حللت كل القضايا العلمية!", function (s, i) {
    var c = list[i], ans = sp(c[1]), shown = 0, wrong = 0;
    if (document.documentElement.classList.contains("zst")) s.el.parentNode.classList.add("z6det");
    s.el.innerHTML = '<span class="z6tag">قضية من ' + c[0] + '</span><ol class="z6clues"></ol><button type="button" class="z6more">🔍 دليل آخر</button><div class="z6sus n' + (c[2].length + 1) + '"></div>';
    var clues = s.el.querySelector(".z6clues"), more = s.el.querySelector(".z6more"), sus = s.el.querySelector(".z6sus");
    function clue() {
      if (shown >= c[3].length) return;
      clues.insertAdjacentHTML("beforeend", "<li>" + c[3][shown] + "</li>");
      s.ask("من أنا؟", c[3][shown]); shown++;
      if (shown >= c[3].length) more.hidden = true;
    }
    more.onclick = clue; clue();
    mix([c[1]].concat(c[2])).forEach(function (x) {
      var o = sp(x), b = btn("z6card", IM(o[1]) + "<b>" + o[0] + "</b>");
      b.onclick = function () {
        if (s.done) return;
        if (o[0] === ans[0]) {
          b.classList.add("win"); more.hidden = true;
          s.end("إنه " + ans[0] + ". " + c[4], 4600);
        } else {
          b.classList.add("off"); b.disabled = true; wrong++;
          s.bad("ليس " + o[0] + ". اسمع الدليل التالي");
          if (wrong >= 2) { Array.prototype.forEach.call(sus.children, function (y) { if (y.textContent === ans[0]) y.classList.add("hint"); }); }
          setTimeout(function () { s.alive() && !s.done && clue(); }, 2200);
        }
      };
      sus.appendChild(b);
    });
  });
}

/* ٤) خريطة الاتجاهات: أمام = أعلى الخريطة، خلف = أسفلها */
var DIR = { "أمام": [0, -1, "⬆"], "خلف": [0, 1, "⬇"], "يمين": [1, 0, "➡"], "يسار": [-1, 0, "⬅"] };
var STEPS = ["", "خطوة واحدة", "خطوتين"];
function mkPath(N, segs) {
  for (var tries = 0; tries < 300; tries++) {
    var x = rnd(0, N - 1), y = rnd(0, N - 1), start = [x, y], seen = {}, plan = [], prev = null;
    seen[x + "," + y] = 1;
    for (var k = 0; k < segs; k++) {
      var opts = [];
      Object.keys(DIR).forEach(function (d) {
        if (prev && (DIR[d][0] === 0) === (DIR[prev][0] === 0)) return;
        for (var n = 1; n <= 2; n++) {
          var good = true;
          for (var m = 1; m <= n; m++) { var a = x + DIR[d][0] * m, b = y + DIR[d][1] * m; if (a < 0 || b < 0 || a >= N || b >= N || seen[a + "," + b]) good = false; }
          if (good) opts.push([d, n]);
        }
      });
      if (!opts.length) break;
      var p = mix(opts)[0];
      for (var m2 = 1; m2 <= p[1]; m2++) seen[(x + DIR[p[0]][0] * m2) + "," + (y + DIR[p[0]][1] * m2)] = 1;
      x += DIR[p[0]][0] * p[1]; y += DIR[p[0]][1] * p[1]; plan.push(p); prev = p[0];
    }
    if (plan.length === segs) return { start: start, end: [x, y], plan: plan, used: seen };
  }
  return { start: [0, 1], end: [1, 1], plan: [["يمين", 1]], used: { "0,1": 1, "1,1": 1 } };
}
var words = function (plan) { return plan.map(function (p) { return p[0] + " " + STEPS[p[1]]; }).join("، ثم "); };
function walk(start, plan, N, blocked) {
  var x = start[0], y = start[1], cells = [];
  for (var k = 0; k < plan.length; k++) for (var m = 0; m < plan[k][1]; m++) {
    x += DIR[plan[k][0]][0]; y += DIR[plan[k][0]][1];
    if (x < 0 || y < 0 || x >= N || y >= N || blocked[x + "," + y]) return { cells: cells, at: null };
    cells.push([x, y]);
  }
  return { cells: cells, at: [x, y] };
}
var GOALS = [["x6_park", "الحديقة"], ["1f3e0", "البيت"], ["1f392", "الحقيبة"], ["1f333", "الشجرة"], ["26bd", "الكرة"], ["1f4d6", "الكتاب"]];
function gDir(t) {
  var L = lv(), N = L === 1 ? 4 : 5;
  run(t, 5, "وصلت إلى كل الأماكن!", function (s, i) {
    var P = mkPath(N, L === 1 ? (i < 2 ? 1 : 2) : L === 2 ? (i < 2 ? 2 : 3) : 3), goal = mix(GOALS)[0], blocked = {}, free = [];
    for (var x = 0; x < N; x++) for (var y = 0; y < N; y++) if (!P.used[x + "," + y]) free.push(x + "," + y);
    mix(free).slice(0, L + 1).forEach(function (k) { blocked[k] = 1; });
    s.el.innerHTML = '<div class="z6grid" style="--n:' + N + '" dir="ltr"></div><div class="z6dock"></div>';
    var grid = s.el.querySelector(".z6grid"), dock = s.el.querySelector(".z6dock"), cells = {}, me = P.start.slice();
    for (var gy = 0; gy < N; gy++) for (var gx = 0; gx < N; gx++) { var c = document.createElement("i"); cells[gx + "," + gy] = c; grid.appendChild(c); if (blocked[gx + "," + gy]) c.innerHTML = IM("x_stone", "", "صخرة"); }
    cells[P.end.join(",")].innerHTML = IM(goal[0], "", goal[1]); cells[P.end.join(",")].classList.add("goal");
    var hero = document.createElement("span"); hero.className = "z6hero"; hero.innerHTML = owl("learning");
    var put = function (at) { cells[at.join(",")].appendChild(hero); };
    put(me);
    function show(cs, then) { var k = 0; (function step() { if (!s.alive()) return; if (k >= cs.length) return then && then(); put(cs[k]); cells[cs[k].join(",")].classList.add("trail"); k++; setTimeout(step, 320); })(); }
    function reset() { put(P.start); Object.keys(cells).forEach(function (k) { cells[k].classList.remove("trail"); }); }
    if (L === 3) {
      s.ask("أيّ طريق يوصلني إلى " + goal[1] + "؟", "اختر الطريق الذي يوصل البومة إلى " + goal[1] + " دون أن تصطدم بالصخور");
      var routes = [P.plan], tries = 0, seenR = {}; seenR[words(P.plan)] = 1;
      while (routes.length < 3 && tries++ < 200) {
        var r = P.plan.map(function (p) { return [p[0], p[1]]; }), j = rnd(0, r.length - 1);
        if (Math.random() < 0.5) r[j][1] = 3 - r[j][1]; else r[j][0] = mix(Object.keys(DIR))[0];
        var w = walk(P.start, r, N, blocked);
        if (!seenR[words(r)] && !(w.at && w.at.join() === P.end.join())) { seenR[words(r)] = 1; routes.push(r); }
      }
      mix(routes).forEach(function (r) {
        var b = btn("z6route", "<bdi>" + words(r) + "</bdi> <span aria-hidden='true'>" + r.map(function (p) { return Array(p[1] + 1).join(DIR[p[0]][2]); }).join(" ") + "</span>");
        b.onclick = function () {
          if (s.done || s.busy) return; s.busy = true; reset(); zsay(words(r));
          var w = walk(P.start, r, N, blocked);
          show(w.cells, function () {
            s.busy = false;
            if (w.at && w.at.join() === P.end.join()) { b.classList.add("win"); s.end("وصلنا إلى " + goal[1] + "!", 2600); }
            else { b.disabled = true; b.classList.add("off"); s.bad("هذا الطريق لا يصل، جرّب طريقًا آخر"); setTimeout(reset, 900); }
          });
        };
        dock.appendChild(b);
      });
      return;
    }
    var seg = 0, done = 0;
    var instr = function () { return L === 1 ? "تحرّك " + words([P.plan[seg]]) : "تحرّك " + words(P.plan); };
    s.ask("ساعد البومة لتصل إلى " + goal[1], "ساعد البومة لتصل إلى " + goal[1] + ". " + instr());
    var line = document.createElement("p"); line.className = "z6instr"; line.textContent = instr(); dock.appendChild(line);
    var pad = document.createElement("div"); pad.className = "z6pad"; pad.dir = "ltr"; dock.appendChild(pad);
    ["أمام", "يسار", "خلف", "يمين"].forEach(function (d) {
      var b = btn("z6arrow a" + DIR[d][2], "<span>" + DIR[d][2] + "</span>" + d, d);
      b.onclick = function () {
        if (s.done) return;
        var p = P.plan[seg];
        if (d !== p[0]) { s.bad("التعليمة تقول: " + words([p])); b.classList.add("shake"); setTimeout(function () { b.classList.remove("shake"); }, 450); if (s.miss >= 2) pad.querySelector(".a" + DIR[p[0]][2]).classList.add("hint"); return; }
        Array.prototype.forEach.call(pad.children, function (y) { y.classList.remove("hint"); });
        me = [me[0] + DIR[d][0], me[1] + DIR[d][1]]; put(me); cells[me.join(",")].classList.add("trail"); A.$.ok(); done++;
        if (done === p[1]) {
          done = 0; seg++;
          if (seg === P.plan.length) return s.end("وصلنا إلى " + goal[1] + "!", 2400);
          if (L === 1) { line.textContent = instr(); s.ask("أحسنت، التالي", instr()); }
        }
      };
      pad.appendChild(b);
    });
  });
}

/* ٥) صانع الحلول: نختار الحل ونرى نتيجته، أو نبني خطة بالترتيب */
function gSol(t) {
  var L = lv(), pool = mix(DATA.sol[L]), plans = pool.filter(function (x) { return x[0] === "plan"; }), picks = pool.filter(function (x) { return x[0] === "pick"; });
  var list = mix(plans.slice(0, 2).concat(picks.slice(0, 5 - Math.min(2, plans.length))));
  run(t, list.length, "أنت صانع حلول ماهر!", function (s, i) {
    var c = list[i];
    s.el.innerHTML = '<div class="z6sit">' + IM(c[1]) + '<p>' + c[2] + '</p></div><div class="z6plan"></div><div class="z6list"></div>';
    var plan = s.el.querySelector(".z6plan"), box = s.el.querySelector(".z6list");
    if (c[0] === "pick") {
      s.ask("ما الحل الأنسب؟", c[2] + " ما الحل الأنسب؟");
      mix(c[3]).forEach(function (x) {
        var b = btn("z6opt", x);
        b.onclick = function () {
          if (s.done) return;
          if (x === c[3][0]) { b.classList.add("win"); s.end(c[4], 4200); return; }
          b.classList.add("off"); b.disabled = true;
          s.bad(s.miss >= 1 ? "فكّر: " + c[4] : "ماذا سيحدث لو فعلنا هذا؟ جرّب حلًّا آخر");
          if (s.miss >= 2) Array.prototype.forEach.call(box.children, function (y) { if (y.textContent === c[3][0]) y.classList.add("hint"); });
        };
        box.appendChild(b);
      });
      return;
    }
    var pos = 0, wrong = 0;
    s.ask("ابنِ الخطة: ماذا أولًا؟", c[2] + " اختر الخطوة الأولى ثم التي بعدها");
    var order = mix(c[3]); if (order[0] === c[3][0]) order.push(order.shift());
    order.forEach(function (x) {
      var b = btn("z6opt", x);
      b.onclick = function () {
        if (s.done || b.disabled) return;
        if (x !== c[3][pos]) {
          wrong++; b.classList.add("shake"); setTimeout(function () { b.classList.remove("shake"); }, 450);
          s.bad(wrong >= 2 ? "الخطوة التالية: " + c[3][pos] : "هذه الخطوة تأتي لاحقًا");
          if (wrong >= 2) Array.prototype.forEach.call(box.children, function (y) { if (y.textContent === c[3][pos]) y.classList.add("hint"); });
          return;
        }
        b.disabled = true; b.hidden = true; wrong = 0; pos++; zsay(x);
        Array.prototype.forEach.call(box.children, function (y) { y.classList.remove("hint"); });
        plan.insertAdjacentHTML("beforeend", '<span class="z6pop"><i>' + pos + "</i>" + x + "</span>");
        if (pos === c[3].length) s.end(c[4], 4200);
      };
      box.appendChild(b);
    });
  });
}

/* ---------- التسجيل في المنصة: عمر ٦ فقط (لا تُربط بالصف الأول) ---------- */
var G = [
  ["k6_x_sent", "📝", "مغامرة تكوين الجمل", "رتّب الكلمات وابنِ الصورة", ["#8B5CF6", "#6D28D9"], gSent, "zad/1f4d6.webp"],
  ["k6_x_key", "🗝️", "كنز الحساب", "اجمع واطرح وقارن لتفتح الصندوق", ["#F59E0B", "#B45309"], gKey, "zad/1f511.webp"],
  ["k6_x_det", "🔍", "المحقق العلمي", "اجمع الأدلة وحلّ اللغز", ["#0EA5E9", "#0369A1"], gDet, "zad/1f50d.webp"],
  ["k6_x_dir", "🧭", "خريطة الاتجاهات", "أمام وخلف ويمين ويسار", ["#10B981", "#047857"], gDir, "zad/1f5fa.webp"],
  ["k6_x_sol", "💡", "صانع الحلول", "مواقف من يومك: ما الحل؟", ["#EC4899", "#BE185D"], gSol, "zad/1f4a1.webp"]
];
var ids = G.map(function (g) { return g[0]; });
G.forEach(function (g) {
  if (K.some(function (k) { return k.id === g[0]; })) return;
  var play = function (t) {
    var go = function () {
      if (!t.isConnected) return;
      var m = (A.meta && A.meta(g[0])) || {};
      DIFF = m.diff || 2; PART = (m.stages || 3) / 3; g[5](t);
    }, wait = load(g[0], A.db);
    wait ? wait.then(go) : go();
  };
  K.push({ id: g[0], ic: g[1], t: g[2], s: g[3], c: "linear-gradient(135deg," + g[4][0] + "," + g[4][1] + ")", run: play });
  A.ZGI[g[0]] = g[6]; A.ZNK.add(g[0]);
});
var a6 = st.find(function (x) { return x.id === "a6"; });
a6.games.unshift.apply(a6.games, ids.filter(function (i) { return a6.games.indexOf(i) < 0; }));
A.ZCAT.a6.cats.unshift(["adv6", "مغامرات المدرسة", "خمس مغامرات جديدة لعمر ٦", ["zad/1f5fa.webp"], ids]);
A.ZHA.a6.adv6 = "a6_puzzles";
A._e.push(["k6new", "مغامر السادسة", "أنهِ المغامرات الخمس الجديدة", "rocket", function () { return ids.every(function (i) { return A.zget(i).some(function (v) { return v > 0; }); }); }]);
};
window.ZAD6_DATA = DATA;
})();
