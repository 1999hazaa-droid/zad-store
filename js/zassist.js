/* بومة زاد — المساعد التعليمي داخل موقع زاد (2026-12-18).
   يبحث في محتوى زاد المنشور فعلًا، ويشرح مفاهيم مبسّطة مكتوبة مسبقًا (js/zowl-tutor.js)، ويتدرّب مع الطفل بتلميحات متدرّجة،
   ويغيّر تعبير البومة حسب الموقف (images/owl). كل ذلك على جهاز الزائر.
   الأصل: مساعد زاد — مرشد داخل الموقع يبحث في محتوى زاد التعليمية المنشور فعلًا.
   ما هو: محرك بحث وإرشاد يعمل على جهاز الزائر ويعتمد على بيانات الموقع الحالية (ملفات، ألعاب، قصص، أنشطة، اختبارات، مسارات، الأسئلة الشائعة).
   ما ليس هو: ليس نموذج ذكاء اصطناعي توليديًا، ولا يتصل بأي خدمة ذكاء اصطناعي. لا يُرسَل نص المحادثة إلى أي خادم، ولا يُحفظ.
   لا يكتب في قاعدة البيانات ولا يغيّر شيئًا، ولا يخترع محتوى: كل رابط يخرج من بيانات موجودة أو من صفحات الموقع المعروفة. */
(function () {
  "use strict";
  if (window.ZASSIST) return;
  var D = document, H = D.documentElement;
  var BASE = "/zad-store/";
  try { BASE = new URL(D.currentScript.src).pathname.replace(/js\/zassist(?:-next)?\.js$/, ""); } catch (e) { /* */ }
  var SBURL = "https://zcnwzpevehudhnsuljdy.supabase.co";
  /* المرحلة ٢ (معرفة المنصة وإخفاء المغلق، js/zowl-kb.js): منشورة. ?zo2=0 يطفئها في هذا اللسان. للتراجع: ZO2_LIVE = false */
  var ZO2_LIVE = true, ZO2 = ZO2_LIVE;
  try {
    var q2 = location.search.match(/[?&]zo2=([01])/);
    if (q2) sessionStorage.setItem("zad-zo2", q2[1]);
    var v2 = sessionStorage.getItem("zad-zo2");
    if (v2 !== null) ZO2 = v2 === "1";
  } catch (e) { /* */ }
  /* المرحلة ٣ (ردود من جدول المعرفة owl_kb): منشورة. ?zo3=0 تطفئها في هذا اللسان. للتراجع: ZO3_LIVE = false */
  var ZO3_LIVE = true, ZO3 = ZO3_LIVE;
  try {
    var q3 = location.search.match(/[?&]zo3=([01])/);
    if (q3) sessionStorage.setItem("zad-zo3", q3[1]);
    var v3 = sessionStorage.getItem("zad-zo3");
    if (v3 !== null) ZO3 = v3 === "1";
  } catch (e) { /* */ }
  if (v3 === "1") ZO2 = true;
  if (!ZO2) ZO3 = false;
  function KB() { return ZO2 ? window.ZKB : null; }
  /* المرحلة ٤ (الكلام الدارج وأسئلة المتابعة، js/zowl-smart.js): منشورة. ?zo4=0 تطفئها في هذا اللسان. للتراجع: ZO4_LIVE = false */
  var ZO4_LIVE = true, ZO4 = ZO4_LIVE;
  try {
    var q4 = location.search.match(/[?&]zo4=([01])/);
    if (q4) sessionStorage.setItem("zad-zo4", q4[1]);
    var v4 = sessionStorage.getItem("zad-zo4");
    if (v4 !== null) ZO4 = v4 === "1";
  } catch (e) { /* */ }
  function SM() { return ZO4 ? window.ZSMART : null; }
  var KEY = (window.ATHR_SUPABASE_PUBLISHABLE_KEY) || "sb_publishable_BX7sdXrDSCMBBJVPGscMMg_jKbSmmam";
  var EN = function () { return H.lang === "en"; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var t = function (ar, en) { return EN() ? en : ar; };

  /* ---------- صفحات الموقع المعروفة (روابط ثابتة موجودة فعلًا؛ يتحقق الاختبار من وجودها) ---------- */
  var NAV = {
    library: { ar: "المكتبة التعليمية", en: "Learning library", href: "library/" },
    files: { ar: "الملفات التعليمية", en: "Learning files", href: "learning-files/" },
    games: { ar: "الألعاب المجانية", en: "Free games", href: "free/" },
    find: { ar: "ابحث في المكتبة", en: "Search the library", href: "find/" },
    paths: { ar: "المسارات التعليمية", en: "Learning paths", href: "paths/" },
    grades: { ar: "الصفوف الدراسية", en: "Grades", href: "grades/" },
    help: { ar: "المساعدة والإبلاغ", en: "Help and reporting", href: "help/" },
    dict: { ar: "المعجم المصوّر", en: "Picture dictionary", href: "dict/" },
    learn: { ar: "تعلّم والعب", en: "Learn and play", href: "learn/" },
    tests: { ar: "الاختبارات", en: "Tests", href: "tests/" }
  };
  var SUBJ = { arabic: ["subject/ar/", "اللغة العربية"], math: ["subject/math/", "الرياضيات"], english: ["subject/en/", "اللغة الإنجليزية"], science: ["subject/sci/", "العلوم"], arts: ["subject/art/", "الفنون والإبداع"], life: ["subject/life/", "المهارات الحياتية"] };

  /* ---------- أدوات النص ---------- */
  var Z = null;      // ZFIND
  /* \b لا يعمل مع العربية في JavaScript، فنستعمل حدودًا صريحة */
  var L0 = "(?:^|\\s)", L1 = "(?=\\s|$)";
  function R(src, flags) { return new RegExp(L0 + "(?:" + src + ")" + L1, flags || ""); }
  function norm(s) { return Z ? Z.norm(s) : String(s || "").toLowerCase(); }
  var GN = { "اول": 1, "ثاني": 2, "ثالث": 3, "رابع": 4, "1": 1, "2": 2, "3": 3, "4": 4 };
  function parseLevels(n) {
    var lv = [], out = false, m;
    var re = /(?:^|\s)(?:ال|لل|ل)?صف\s*(?:ال)?(اول|ثاني|ثالث|رابع|خامس|سادس|سابع|ثامن|تاسع|عاشر|\d)(?=\s|$)/g;
    while ((m = re.exec(n))) { if (GN[m[1]]) lv.push("g" + GN[m[1]]); else out = true; }
    re = /(اول|ثاني|ثالث|رابع)\s+ابتدائي/g;
    while ((m = re.exec(n))) lv.push("g" + GN[m[1]]);
    re = /(\d)\s*(?:الي|الى|-|و)\s*(\d)\s*(?:سنوات|سنه|سنين)/;
    if ((m = re.exec(n))) { for (var k = +m[1]; k <= +m[2]; k++) lv.push(k <= 2 ? "a2" : k <= 6 ? "a" + k : ""); }
    else if ((m = /(\d+)\s*(?:سنوات|سنه|سنين)/.exec(n))) { var a = +m[1]; if (a >= 1 && a <= 2) lv.push("a2"); else if (a >= 3 && a <= 6) lv.push("a" + a); else out = true; }
    else if (R("سنتين|سنه|رضيع").test(n)) lv.push("a2");
    lv = lv.filter(function (x, i) { return x && lv.indexOf(x) === i; });
    return { lv: lv, out: out };
  }
  var DOMS = [
    ["math", /رياضيات|حساب|جمع وطرح/], ["arabic", /لغه عربيه|اللغه العربيه|(?:^|\s)عربي(?:ه)?(?=\s|$)/], ["english", /انجليزي|انجليزيه|english/],
    ["science", /علوم/], ["thinking", /تفكير/], ["life", /مهارات حياتيه|حياتيه/], ["values", /قيم|سلوك/], ["arts", /فنون|رسم|تلوين|ابداع/]
  ];
  var TYPES = [
    ["game", R("لعبه|العاب|لعب")], ["file", R("ملف|ملفات|ورقه عمل|اوراق عمل|ورقه|اوراق|pdf|للطباعه|طباعه")], ["quiz", R("اختبار|اختبارات")],
    ["story", R("قصه|قصص")], ["video", R("فيديو|فيديوهات|دروس مرئيه")], ["cards", R("بطاقه|بطاقات")]
  ];
  var NOISE = R("ارييد|اريد|ابحث|ابغى|ابي|اين|وين|اجد|اجدها|كيف|هل|يوجد|عندكم|مناسب|مناسبه|مناسبين|للصف|الصف|صف|لطفلي|لطفلتي|ابني|ابنتي|لابني|لبنتي|اقترح|اقتراح|رشح|ممكن|لو|سمحت|من|في|على|عن|الى|الي|مع|ما|هي|هو|ذلك|هذا|هذه|انشطه|نشاط|محتوي|موارد|مورد|ماده|سنوات|سنه|سنين", "g");

  var BAD = /(?:جنس|عاري|عاريه|اباحي|مخدرات|سلاح|قتل|انتحار|كراهيه)/;
  var PERSONAL = /(?:\d[\d\s-]{6,}\d|@|https?:|www\.|اسمي|(?:ابني|ابنتي|طفلي|طفلتي|بنتي|ولدي|اخي|اختي)\s+(?:اسمه|اسمها|اسم)|اسم ابني|اسم ابنتي|اسم طفلي|اسم طفلتي|عنواني|موقعي|رقمي|رقم هاتفي|بريدي|صورتي|صورة ابني|صوره ابني)/;
  var ADMIN = /(?:احذف|امسح|غير|عدل|اضف|ضيف|احذفوا|لوحه الاداره|كلمه السر|كلمه المرور|طلبي|طلباتي|حسابي|استرجاع|استرداد|دفع|ادفع)/;
  var PRICE = /(?:سعر|اسعار|بكم|كم يكلف|تكلفه|خصم|كوبون)/;

  /* ---------- تحميل البيانات (قراءة عامة فقط) ---------- */
  var S = { loading: null, faq: null, paths: null, loadErr: false };
  function loadScript(src) { return new Promise(function (res, rej) { if (window.ZFIND) return res(); var s = D.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; D.head.appendChild(s); }); }
  function loadAll() {
    if (S.loading) return S.loading;
    S.loading = (async function () {
      try {
        await loadScript(BASE + "find/zfind.js");
        Z = window.ZFIND; await Z.load();
        try {
          var r = await fetch(BASE + "help/index.html"), txt = await r.text(), doc = new DOMParser().parseFromString(txt, "text/html");
          S.faq = [].map.call(doc.querySelectorAll(".hp-q"), function (d) { var q = d.querySelector("summary"), a = d.querySelector("p"); return q && a ? { q: q.textContent.trim(), a: a.textContent.trim() } : null; }).filter(Boolean);
        } catch (e) { S.faq = []; }
        try {
          var pr = await fetch(SBURL + "/rest/v1/rpc/paths_public", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: "{}" });
          S.paths = pr.ok ? ((await pr.json()).paths || []) : [];
        } catch (e) { S.paths = []; }
      } catch (e) { S.loadErr = true; }
    })();
    return S.loading;
  }

  /* ---------- الأسئلة الشائعة ---------- */
  function stemsOf(s) { return Z.qstems(s).map(function (g) { return typeof g === "string" ? g : (g.s || (g.alts && g.alts[0] && g.alts[0].s) || ""); }).filter(Boolean); }
  function faqMatch(n) {
    if (!S.faq || !S.faq.length) return null;
    var qs = Z.norm(n).split(" ").filter(function (w) { return w.length > 1; });
    var qst = qs.map(function (w) { return Z.stem(w); });
    var best = null, bs = 0;
    S.faq.forEach(function (f) {
      var ft = Z.norm(f.q).split(" ").filter(function (w) { return w.length > 1; }).map(function (w) { return Z.stem(w); });
      var hit = 0; ft.forEach(function (w) { if (qst.indexOf(w) >= 0) hit++; });
      var sc = hit / Math.max(ft.length, 1);
      if (hit >= 2 && sc > bs) { bs = sc; best = f; }
    });
    return bs >= 0.5 ? best : null;
  }
  function navLinksIn(text) {
    var out = [];
    [["المكتبه التعليميه", "library"], ["الملفات التعليميه", "files"], ["الالعاب المجانيه", "games"], ["ابحث في المكتبه", "find"]].forEach(function (p) { if (Z.norm(text).indexOf(p[0]) >= 0) out.push(p[1]); });
    if (/الملفات|ملف/.test(text) && out.indexOf("files") < 0) out.push("files");
    return out;
  }

  /* ---------- بناء الإجابة ---------- */
  var KDN = { file: ["ملفات تعليمية", "Learning files"], game: ["ألعاب مجانية", "Free games"], res: ["موارد المكتبة", "Library resources"], quiz: ["اختبارات", "Quizzes"] };
  function card(it) {
    var kd = Z.kdOf(it), lv = it.lv.map(function (l) { return Z.LVN[l]; }).filter(Boolean);
    return { title: it.title, href: BASE + it.url, type: Z.KDTAG[kd] + (Z.CT[it.ct] && Z.CT[it.ct] !== Z.KDTAG[kd] ? " • " + Z.CT[it.ct] : ""), lv: lv.slice(0, 3).join("، ") + (lv.length > 3 ? "…" : ""), subj: it.subject && String(it.subject).length < 30 ? it.subject : "", kd: kd };
  }
  function pathCards(F, qs) {
    if (!S.paths || !S.paths.length) return [];
    var GL = { a2: "a2", a3: "a3", a4: "a4", a5: "a5", a6: "a6", g1: "g1", g2: "g2", g3: "g3", g4: "g4" };
    var q = qs.length ? qs : null;
    return S.paths.filter(function (p) {
      if (F.lv && F.lv.size && !(p.levels || []).some(function (l) { return F.lv.has(GL[l] || l); })) return false;
      if (F.dom && F.dom.size && !F.dom.has(p.domain)) return false;
      if (q) { var nn = Z.norm([p.name, p.descr, p.skillName, p.goalName].join(" ")); return q.every(function (w) { return nn.indexOf(w) >= 0; }); }
      return true;
    }).slice(0, 3).map(function (p) { return { title: p.name, href: BASE + "paths/#p=" + encodeURIComponent(p.slug), type: t("مسار تعليمي", "Learning path"), lv: (p.levels || []).map(function (l) { return Z.LVN[l]; }).filter(Boolean).slice(0, 3).join("، "), kd: "path" }; });
  }
  function notFound(extra) {
    return { mood: "apology", text: "عذرًا، لم أجد جوابًا مؤكدًا لهذا في زاد، ولا أريد أن أخمّن. جرّب أن تكتب اسم اللعبة أو الملف أو الدرس، أو اختر من هنا:", chips: [{ l: "🎮 لعبة", a: "s", v: "game" }, { l: "📄 ملف", a: "s", v: "file" }, { l: "💡 اشرح لي", a: "s", v: "learn" }, { l: "📖 معنى كلمة", a: "s", v: "word" }], links: ["find"], src: "none", extra: extra };
  }
  function answer(raw) {
    var n = Z.norm(raw);
    if (!n) return notFound();
    if (PERSONAL.test(raw) || PERSONAL.test(n)) return { text: t("من فضلك لا تكتب أسماءً أو أرقام هواتف أو عناوين أو أي بيانات شخصية هنا. اسألني فقط عن الألعاب والملفات والمواد، وأنا لا أحفظ المحادثة.", "Please don't type names, phone numbers, addresses or any personal details here. Just ask about games, files and subjects. I don't save the conversation."), links: [], src: "safety" };
    if (BAD.test(n)) return { text: t("أنا هنا للمساعدة التعليمية واستخدام الموقع فقط. اسألني عن الألعاب أو الملفات أو الصفوف.", "I'm here only for learning help and using the site. Ask me about games, files or grades."), links: [], src: "safety" };
    if (/^(?:مرحبا|اهلا|السلام عليكم|هلا|صباح الخير|مساء الخير|hi|hello)(?=\s|$)/.test(n) && n.split(" ").length <= 3) return { mood: "welcome", text: "أهلًا وسهلًا! 🦉 أنا بومة زاد. ماذا تحب أن نفعل اليوم؟", chips: [{ l: "🎮 لعبة", a: "s", v: "game" }, { l: "📄 ملف", a: "s", v: "file" }, { l: "💡 اشرح لي", a: "s", v: "learn" }, { l: "✏️ تدرّب معي", a: "s", v: "prac" }] };
    if (/^(?:شكرا|شكرا لك|ممتاز|تسلم)(?=\s|$)/.test(n)) return { mood: "success", text: "العفو! 🌟 يسعدني أني ساعدتك. اسألني متى أحببت." };
    if (ADMIN.test(n) && !/ابحث|اين|كيف اجد/.test(n)) return { text: t("لا أستطيع تغيير بيانات الموقع أو حذف محتوى أو الاطلاع على الطلبات والحسابات. للاستفسارات الخاصة تواصل مع المنصة من صفحة المساعدة (يُفضَّل أن يقوم ولي الأمر بذلك).", "I can't change site data, delete content or see orders and accounts. For private enquiries, contact us through the help page (a parent should do this)."), links: ["help"], src: "safety" };
    if (PRICE.test(n)) return { text: t("لا أستطيع تأكيد الأسعار من هنا. السعر وحالة التوفر تظهر في صفحة كل ملف، وبعض الملفات والألعاب مجانية. ابحث عن الملف وافتح صفحته.", "I can't confirm prices here. Price and availability are shown on each file's page; some files and games are free. Search for the file and open its page."), links: ["find"], src: "site" };

    var lvp = parseLevels(n);
    if (lvp.out && !lvp.lv.length) return { text: t("منصة زاد تخدم الأطفال من سنة إلى 6 سنوات والصفوف من الأول إلى الرابع فقط. جرّب أحد هذه الصفوف أو الأعمار.", "Zad covers ages 1–6 and grades 1–4 only. Try one of those grades or ages."), links: ["grades"], src: "site" };
    /* مسارات */
    var wantPath = /مسار|مسارات/.test(n);
    var F = {}; if (lvp.lv.length) F.lv = new Set(lvp.lv);
    DOMS.forEach(function (d) { if (d[1].test(n)) { F.dom = F.dom || new Set(); F.dom.add(d[0]); } });
    var kd = null, ct = null;
    TYPES.forEach(function (ty) { if (ty[1].test(n)) { if (ty[0] === "game" || ty[0] === "file" || ty[0] === "quiz") kd = ty[0]; else ct = ty[0]; } });
    var rest = n;
    function strip(x, re) { var p; do { p = x; x = x.replace(re, " "); } while (x !== p); return x; }
    rest = " " + rest + " ";
    DOMS.forEach(function (d) { rest = rest.replace(d[1], " "); });
    TYPES.forEach(function (ty) { rest = strip(rest, new RegExp(ty[1].source, "g")); });
    rest = rest.replace(/(?:^|\s)(?:ال|لل|ل)?صف\s*(?:ال)?(?:اول|ثاني|ثالث|رابع|\d)(?=\s|$)/g, " ").replace(/(?:اول|ثاني|ثالث|رابع)\s+ابتدائي/g, " ").replace(/\d+\s*(?:الي|الى|-|و)?\s*\d*\s*(?:سنوات|سنه|سنين)/g, " ");
    rest = strip(rest, NOISE); rest = strip(rest, R("سنتين|مسار|مسارا|مسارات|المسارات|التعليميه|المتاحه|المتوفره|اللغه|مناسبه|مناسب", "g"));
    rest = rest.trim();
    var qwords = rest.split(" ").filter(function (w) { return w.length > 1; });

    /* أسئلة الاستخدام أولًا (إذا لا صف ولا مجال ولا نوع محدد) */
    var how = /(?:كيف|اين|وين|طريقه|شرح|ماذا|ما هي|ما هو|هل)/.test(n);
    var hasFilter = lvp.lv.length || F.dom || kd || ct;
    if (/pdf|بي دي اف/.test(n) && /(?:افتح|فتح|اشغل|تشغيل|قراءه|اقرا)/.test(n)) return { text: t("إرشاد عام (ليس من بيانات الموقع): بعد تنزيل الملف افتحه من مجلد التنزيلات في جهازك بأي قارئ PDF، أو من المتصفح. وفي صفحة الملف على الموقع تظهر المعاينة إن كانت متوفرة قبل التنزيل. وإن لم يفتح، اقرأ إجابة «ماذا أفعل إذا لم يفتح ملف تعليمي؟» في صفحة المساعدة.", "General guidance (not from the site's data): after downloading, open the file from your device's downloads folder with any PDF reader or your browser. A preview appears on the file's page when available. If it won't open, see the help page."), links: ["files", "help"], src: "general" };
    if (how && !hasFilter) {
      var f = faqMatch(n);
      if (f) return { text: f.a, title: f.q, links: navLinksIn(f.a), src: "site" };
    }
    if (wantPath && !qwords.length || wantPath) {
      var pc = pathCards(F, qwords); if (!pc.length && hasFilter && qwords.length) pc = pathCards(F, []);
      if (pc.length) return { text: t("هذه مسارات تعليمية منشورة في الموقع", "These learning paths are published on the site") + (lvp.lv.length ? t(" ومناسبة للمستوى المطلوب", " for the requested level") : "") + ":", cards: pc, links: ["paths"], src: "site" };
      if (wantPath && !hasFilter) return { text: t("تجد المسارات التعليمية في صفحة المسارات، وتختار المجال ثم المسار المناسب لعمر طفلك.", "You'll find the learning paths on the Paths page: choose a field, then the path that fits your child's age."), links: ["paths"], src: "site" };
      if (wantPath) return { text: t("لم أجد مسارًا منشورًا بهذه الاختيارات.", "I found no published path for these choices."), links: ["paths"], src: "site" };
    }
    /* بحث في المحتوى */
    var res = [];
    /* حارس إضافي: لا نعرض مادة إنجليزية ضمن العربية ولا العكس إن كانت المادة مسجَّلة صراحةً */
    function subjOk(it) { var sj = Z.norm(it.subject || ""); if (!sj || !F.dom) return true; if (F.dom.has("arabic") && !F.dom.has("english") && sj.indexOf("انجليز") >= 0) return false; if (F.dom.has("english") && !F.dom.has("arabic") && /عربي/.test(sj)) return false; return true; }
    if (hasFilter || qwords.length) {
      var q = qwords.join(" ");
      var F2 = {}; if (F.lv) F2.lv = F.lv; if (F.dom) F2.dom = F.dom; if (ct) F2.ct = new Set([ct]); if (kd) F2.kd = new Set([kd]);
      res = Z.search(q, F2, "rel").map(function (r) { return r.it; });
      res = res.filter(subjOk);
      if (!res.length && q && (F2.dom || F2.ct)) { /* خفّف: أسقط كلمات البحث وأبقِ الفلاتر */ var F3 = Object.assign({}, F2); res = Z.search("", F3, "rel").map(function (r) { return r.it; }).filter(subjOk); if (res.length && lvp.lv.length === 0 && !F3.dom) res = []; }
    }
    if (res.length) {
      var groups = { file: [], game: [], res: [], quiz: [] };
      res.forEach(function (it) { var k = Z.kdOf(it); if (groups[k].length < 3) groups[k].push(it); });
      var cards = [];
      ["file", "game", "res", "quiz"].forEach(function (k) { groups[k].forEach(function (it) { var c = card(it); c.group = KDN[k][EN() ? 1 : 0]; cards.push(c); }); });
      var pcs = (hasFilter && !kd && !ct) ? pathCards(F, qwords) : [];
      pcs.forEach(function (c) { c.group = t("المسارات التعليمية", "Learning paths"); cards.push(c); });
      var links = [];
      if (F.dom) F.dom.forEach(function (d) { if (SUBJ[d]) links.push({ href: BASE + SUBJ[d][0], label: SUBJ[d][1] }); });
      if (lvp.lv.length) lvp.lv.filter(function (l) { return /^g/.test(l); }).forEach(function (l) { links.push({ href: BASE + "grade/" + l[1] + "/", label: Z.LVN[l] }); });
      return { text: t("وجدت هذا في محتوى الموقع المنشور", "I found this in the site's published content") + (lvp.lv.length ? t(" (مصنَّف للمستوى المطلوب)", " (classified for the requested level)") : "") + ":", cards: cards, xlinks: links, links: ["find"], findQ: qwords.join(" "), src: "site", total: res.length };
    }
    if (hasFilter || qwords.length) {
      if (!hasFilter) return notFound();
      return { text: t("لم أجد محتوى منشورًا ومصنَّفًا بهذه الاختيارات. لا أعرض محتوى غير مصنَّف على أنه مناسب لصف أو عمر. جرّب تغيير الصف أو المادة أو استخدم صفحة البحث.", "I found no published, classified content for these choices. I don't show unclassified content as suitable for a grade or age. Try changing the grade or subject, or use the search page."), links: ["find", "grades"], src: "site" };
    }
    var f2 = faqMatch(n);
    if (f2) return { text: f2.a, title: f2.q, links: navLinksIn(f2.a), src: "site" };
    return notFound();
  }

  /* ======================================================================
     بومة زاد — الشخصية والتعليم (2026-12-18)
     ====================================================================== */
  var O = null; /* ZOWL: الشروح والتدريب، يُحمَّل عند فتح المساعد */
  var DICT = { list: null, loading: null };
  function loadDict() {
    if (DICT.loading) return DICT.loading;
    DICT.loading = fetch(SBURL + "/rest/v1/dict_words?status=eq.published&select=slug,ar,meaning,example,pl,syn,opp&order=sort_order.asc", { headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
      .then(function (r) { if (!r.ok) throw new Error("dict"); return r.json(); })
      .then(function (j) { DICT.list = Array.isArray(j) ? j : []; }, function () { DICT.list = null; });
    return DICT.loading;
  }
  var OUT = /(?:طقس|الجو اليوم|مباراه|كوره|كره القدم|دوري|يوتيوب|تيك ?توك|سناب|انستقرام|فورتنايت|ماينكرافت|روبلوكس|ببجي|فري فاير|فلم|افلام|مسلسل|كرتون|انمي|اغنيه|اغاني|نكته|سياسه|اخبار|حرب|ايفون|بلايستيشن|سوني|برمجه|بيتكوين|عمله|بورصه)/;
  var WHO = /(?:من انت|منو انت|شو انت|ايش انت|وش انت|هل انت انسان|انت انسان|انت روبوت|انت ذكاء|كم عمرك|اسمك|من صنعك|من سواك)/;
  var EXPLAIN = /(?:اشرح|شرح|فهمني|علمني|ما هو|ما هي|ماهو|ماهي|وش هو|وش هي|ايش هو|ايش هي|ماذا يعني|ماذا تعني|يعني ايش|كيف|عرف|تعريف|درس)/;
  var MEANING = /(?:^|\s)(?:ما\s+|وش\s+|ايش\s+|شو\s+)?(?:معني|معنا|يعني)\s+(?:كلمه\s+)?(.+)$/;
  var LVA = { a2: "سنة إلى سنتين", a3: "3 سنوات", a4: "4 سنوات", a5: "5 سنوات", a6: "6 سنوات", g1: "الصف الأول", g2: "الصف الثاني", g3: "الصف الثالث", g4: "الصف الرابع" };
  var PRAISE = ["أحسنت! 🎉", "رائع! إجابة صحيحة 🌟", "ممتاز! أنت تفكّر جيدًا 👏", "صحيح! 🎉 استمر هكذا"];
  var CHEER = ["محاولة جميلة! لنفكّر معًا مرة أخرى.", "قريب! الخطأ يساعدنا نتعلّم. جرّب ثانية.", "لا بأس، كلنا نتعلّم. هذه مساعدة صغيرة:"];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* حدود الاستخدام: تمنع الإرسال المتكرر السريع والاستهلاك غير المقصود */
  var RATE = { last: 0, times: [] };
  function rateOk() {
    var now = Date.now();
    RATE.times = RATE.times.filter(function (x) { return now - x < 10 * 60 * 1000; });
    if (now - RATE.last < 900 || RATE.times.length >= (CFG.rate || 60)) return false;
    RATE.last = now; RATE.times.push(now); return true;
  }

  /* مستوى الطفل: نستعمل نفس الاختيار المحفوظ في الموقع (zad-rec-lv) — ليس بيانات شخصية */
  function getLv() { if (UI.lv) return UI.lv; try { var g = localStorage.getItem("zad-rec-lv"); if (LVA[g]) UI.lv = g; } catch (e) { /* */ } return UI.lv || null; }
  function setLv(l) { if (!LVA[l]) return; UI.lv = l; try { localStorage.setItem("zad-rec-lv", l); } catch (e) { /* */ } paintLv(); }
  function young() { var l = getLv(); return !!l && /^a/.test(l); }

  /* ---------- إجابات المعلّم (قبل البحث العام) ---------- */
  function tutorAnswer(raw) {
    var n = Z.norm(raw);
    if (!n) return null;
    if (WHO.test(n)) return { mood: "explaining", text: "أنا بومة زاد 🦉، مساعد داخل موقع زاد. لست إنسانًا؛ أنا برنامج صغير يساعدك تجد الألعاب والملفات، ويشرح دروسًا بسيطة، ويتدرّب معك. لا أعرف عنك شيئًا ولا أحفظ المحادثة.", chips: homeChips() };
    if (OUT.test(n)) return { mood: "apology", text: "هذا خارج ما أعرفه في زاد. أنا أساعد في التعلّم فقط: الألعاب، والملفات، والشرح، والتدريب. ماذا تحب أن نفعل؟", chips: homeChips() };
    /* تدريب جارٍ: الطفل يكتب جوابه */
    if (UI.prac && UI.prac.open) { var v = O.readNum(raw); if (v != null) return practiceCheck(String(v)); }
    if (UI.cq && UI.cq.open) { var pick1 = cqMatch(raw); if (pick1) return conceptCheck(pick1); }
    /* عملية حسابية مكتوبة */
    var mp = O.mathParse(raw);
    if (mp) {
      if (mp.zero) return { mood: "explaining", text: "لا نستطيع القسمة على صفر. جرّب عددًا آخر بعد إشارة ÷." };
      if (mp.op === "÷" && !mp.exact) return { mood: "explaining", text: mp.a + " لا ينقسم على " + mp.b + " بالتساوي. " + O.explainAnswer(mp), steps: O.hints(mp).slice(0, 1) };
      if (mp.ans < 0) return { mood: "explaining", text: "في الصفوف الأولى نطرح العدد الأصغر من الأكبر. هل تقصد " + mp.b + " − " + mp.a + "؟" };
      return startPractice(mp, "لنحلّها معًا! لن أعطيك الجواب مباشرة، فأنت تقدر 💪");
    }
    /* مسألة كلامية */
    var wp = O.wordProblem(raw, n);
    if (wp) {
      var st = ["اقرأ المسألة مرة أخرى ببطء.", "ما الأرقام المهمة؟ " + wp.nums.join(" و") + ".", "ماذا يطلب السؤال؟ ابحث عن كلمة «كم»."];
      if (wp.op) st.push("تلميح: جرّب " + wp.op[0] + "، " + wp.op[1]);
      return { mood: "explaining", text: "مسألة جميلة! لنفكّر فيها خطوة خطوة:", steps: st, note: "اكتب العملية التي اخترتها، مثل " + wp.nums[0] + " + " + wp.nums[1] + "، وسأساعدك نتأكد منها." };
    }
    /* معنى كلمة */
    var hasType = TYPES.some(function (ty) { return ty[1].test(n); });
    var c = O.findConcept(n, Z.norm);
    var mm = MEANING.exec(n);
    if (/^(?:معني|معنا|معني كلمه)$/.test(n)) return { meaning: "" };
    if (mm && !hasType) return { meaning: mm[1].trim(), concept: c ? c.id : null };
    /* شرح مفهوم */
    if (c && !hasType && (EXPLAIN.test(n) || n.split(" ").length <= 3)) return conceptReply(c);
    if (EXPLAIN.test(n) && /^(?:اشرح|اشرح لي|شرح|علمني|فهمني)$/.test(n)) return learnMenu();
    return null;
  }
  function homeChips() { return [{ l: "🎮 لعبة", a: "s", v: "game" }, { l: "📄 ملف", a: "s", v: "file" }, { l: "💡 اشرح لي", a: "s", v: "learn" }, { l: "✏️ تدرّب معي", a: "s", v: "prac" }]; }

  /* معنى كلمة من معجم زاد المصوّر فقط */
  async function meaningReply(word, cid) {
    if (!word) return { mood: "explaining", text: "اكتب الكلمة التي تريد معناها، مثل: ما معنى قمر؟" };
    await loadDict();
    if (!DICT.list) return { mood: "apology", text: "تعذّر فتح معجم زاد الآن. تأكد من الإنترنت ثم جرّب مرة أخرى.", links: ["dict"] };
    var w = Z.norm(word).replace(/^(?:كلمه\s+)/, "").split(" ")[0], w2 = w.replace(/^ال/, "");
    var hit = null;
    DICT.list.some(function (x) { var a = Z.norm(x.ar), a2 = a.replace(/^ال/, ""); if (a === w || a2 === w2 || (x.pl && Z.norm(x.pl).replace(/^ال/, "") === w2)) { hit = x; return true; } return false; });
    if (!hit && cid && O.byId(cid)) return conceptReply(O.byId(cid));
    if (!hit) return { mood: "apology", text: "لم أجد كلمة «" + word + "» في معجم زاد المصوّر بعد، ولا أريد أن أخمّن معناها. اسأل معلمك أو أحد والديك، أو تصفّح المعجم.", links: ["dict"] };
    var st = [];
    if (hit.example) st.push("مثال: " + hit.example);
    if (hit.pl) st.push("الجمع: " + hit.pl);
    if (hit.syn) st.push("كلمة قريبة في المعنى: " + hit.syn);
    if (hit.opp) st.push("عكسها: " + hit.opp);
    return { mood: "explaining", title: hit.ar, text: hit.meaning, steps: st, xlinks: [{ href: BASE + "dict/word/?w=" + encodeURIComponent(hit.slug), label: "افتح الكلمة في المعجم" }], src: "site" };
  }

  /* شرح مفهوم + سؤال صغير */
  function conceptReply(c) {
    var lv = getLv(), body = c.body.slice();
    var pre = "";
    if (lv && O.lvIdx(lv) < O.lvIdx(c.lv[0]) - 1) pre = "هذا درس للأكبر قليلًا، وهذه فكرة مبسّطة: ";
    if (young()) body = body.slice(0, 1);
    UI.cq = { open: true, c: c, tries: 0 };
    return { mood: "explaining", title: c.t, text: pre + body[0], steps: body.slice(1), ex: c.ex, tip: c.tip,
      quiz: { q: c.q.s, o: O.shuf(c.q.o) }, src: "zowl", findQ: c.find };
  }
  function cqMatch(raw) {
    var n = Z.norm(raw), c = UI.cq.c, hit = null;
    c.q.o.forEach(function (o) { if (Z.norm(o) === n) hit = o; });
    return hit;
  }
  function conceptCheck(choice) {
    var q = UI.cq, c = q.c;
    if (choice === c.q.a) {
      q.open = false;
      return { mood: "success", text: pick(PRAISE) + " " + (c.q.a.length < 12 ? "الجواب: " + c.q.a + "." : ""), chips: [{ l: "📚 محتوى عن " + c.t, a: "find", v: c.find }, { l: "💡 درس آخر", a: "s", v: "learn" }, { l: "✏️ تدرّب معي", a: "s", v: "prac" }] };
    }
    q.tries++;
    if (q.tries >= 2) { q.open = false; return { mood: "encouraging", text: "لا بأس 🌱 الجواب الصحيح: " + c.q.a + ". " + c.q.h, chips: [{ l: "🔁 اقرأ الشرح مرة أخرى", a: "con", v: c.id }, { l: "💡 درس آخر", a: "s", v: "learn" }] }; }
    return { mood: "encouraging", text: pick(CHEER), tip: c.q.h, quiz: { q: c.q.s, o: O.shuf(c.q.o) } };
  }
  function learnMenu() {
    var lv = getLv(), list = O.forLevel(lv || "g2");
    var bySub = { math: "🔢 رياضيات", arabic: "📖 لغة عربية", science: "🔬 علوم", english: "🔤 إنجليزي" };
    var chips = O.shuf(list).slice(0, 6).map(function (c) { return { l: c.t, a: "con", v: c.id }; });
    return { mood: "explaining", text: "ماذا تحب أن أشرح لك؟ اختر درسًا، أو اكتب سؤالك مثل: «اشرح الكسور» أو «ما معنى قمر؟»", chips: chips, chips2: Object.keys(bySub).map(function (k) { return { l: bySub[k], a: "lsub", v: k }; }) };
  }
  function learnSub(dom) {
    var list = O.forLevel(getLv() || "g2", dom);
    if (!list.length) list = O.C.filter(function (c) { return c.dom === dom; });
    return { mood: "explaining", text: "اختر الدرس:", chips: list.slice(0, 8).map(function (c) { return { l: c.t, a: "con", v: c.id }; }) };
  }

  /* تدريب بتلميحات متدرّجة */
  function startPractice(p, lead) {
    UI.prac = { open: true, p: p, tries: 0, typed: !lead ? false : true };
    var r = { mood: "waiting", text: (lead ? lead + " " : "") + p.q, opts: lead ? null : p.opts };
    r.note = lead ? "اكتب جوابك بالأرقام." : "اختر الجواب أو اكتبه.";
    r.chips = [{ l: "💡 تلميح", a: "hint", v: "" }];
    return r;
  }
  function practiceCheck(v) {
    var P = UI.prac, p = P.p;
    if (+v === p.ans) {
      P.open = false; UI.score = (UI.score || 0) + 1;
      return { mood: "success", text: pick(PRAISE) + " " + O.explainAnswer(p) + (UI.score > 1 ? " (أجبت " + UI.score + " صحيحًا في هذه المحادثة)" : ""), chips: [{ l: "➕ سؤال آخر", a: "pnew", v: "" }, { l: "🎮 العب لعبة", a: "s", v: "game" }, { l: "انتهيت", a: "pend", v: "" }] };
    }
    P.tries++;
    var H2 = O.hints(p);
    if (P.tries >= 3) { P.open = false; return { mood: "encouraging", text: "لا بأس 🌱 الأخطاء تساعدنا نتعلّم. الحل: " + O.explainAnswer(p), chips: [{ l: "➕ سؤال آخر", a: "pnew", v: "" }, { l: "انتهيت", a: "pend", v: "" }] }; }
    return { mood: "encouraging", text: pick(CHEER), tip: H2[Math.min(P.tries - 1, H2.length - 1)], again: p.q, opts: P.typed ? null : p.opts, chips: P.tries >= 2 ? [{ l: "أظهر الحل", a: "reveal", v: "" }] : [] };
  }

  /* ---------- الألعاب والملفات والأنشطة حسب المستوى ---------- */
  function contentFor(kd, lv, dom, n, ct) {
    var F = {}; if (lv) F.lv = new Set([lv]); if (dom) F.dom = new Set([dom]); if (kd) F.kd = new Set([kd]); if (ct) F.ct = new Set([ct]);
    var res = Z.search("", F, "rel").map(function (r) { return r.it; });
    return O.shuf(res.slice(0, 24)).slice(0, n || 3);
  }
  var SUBDOM = { arabic: "عربي", math: "رياضيات", english: "إنجليزي", science: "علوم" };
  var SUBFULL = { arabic: "اللغة العربية", math: "الرياضيات", english: "اللغة الإنجليزية", science: "العلوم" };
  function forLv(l) { return /^g/.test(l) ? "ل" + LVA[l].replace(/^ال/, "لل").replace(/^لل/, "ل") : "لعمر " + LVA[l]; }
  function gamesReply(lv, dom) {
    var items = contentFor("game", lv, dom, 3);
    if (!items.length) return { mood: "apology", text: "لم أجد لعبة منشورة لهذا الاختيار. جرّب مادة أخرى أو افتح صفحة الألعاب.", xlinks: [{ href: BASE + "games/", label: "كل الألعاب" }] };
    return { mood: "explaining", text: "هذه ألعاب مناسبة " + forLv(lv) + (dom ? " في " + SUBFULL[dom] : "") + ". اضغط «العب الآن» 🎮", cards: items.map(function (it) { var c = card(it); c.play = true; return c; }),
      chips: [{ l: "🔀 ألعاب أخرى", a: "gmore", v: dom || "" }].concat(Object.keys(SUBDOM).filter(function (k) { return k !== dom; }).map(function (k) { return { l: "ألعاب " + SUBDOM[k], a: "gsub", v: k }; })),
      xlinks: [{ href: BASE + "games/", label: "كل الألعاب" }], src: "site" };
  }
  function filesReply(lv, dom) {
    var items = contentFor("file", lv, dom, 3);
    if (!items.length) return { mood: "apology", text: "لم أجد ملفًا منشورًا ومصنّفًا لهذا الاختيار. جرّب مادة أخرى أو اكتب اسم الملف.", links: ["files", "find"] };
    return { mood: "learning", text: "هذه ملفات تعليمية " + forLv(lv) + (dom ? " في " + SUBFULL[dom] : "") + ". تجد في كل بطاقة الصف ونوع الملف:", cards: items.map(card),
      chips: Object.keys(SUBDOM).filter(function (k) { return k !== dom; }).map(function (k) { return { l: "ملفات " + SUBDOM[k], a: "fsub", v: k }; }).concat([{ l: "🔀 غيرها", a: "fmore", v: dom || "" }]),
      note: "أو اكتب ما تبحث عنه، مثل: أوراق عمل الجمع.", links: ["files"], src: "site" };
  }
  function actReply(lv) {
    var items = contentFor("res", lv, null, 2);
    if (!items.length) return { mood: "apology", text: "لم أجد نشاطًا منشورًا لهذا المستوى الآن.", xlinks: [{ href: BASE + "recommend/#activities", label: "أنشطة مقترحة" }] };
    return { mood: "explaining", text: "نشاط اليوم " + forLv(lv) + " ⭐ جرّب واحدًا منها:", cards: items.map(card), chips: [{ l: "🔀 نشاط آخر", a: "act", v: "" }], src: "site" };
  }
  /* يحتاج المستوى؟ نسأل مرة واحدة ثم نكمل */
  function needLv(next, why) {
    var lv = getLv(); if (lv) return null;
    UI.pending = next;
    return { mood: "explaining", text: why || "اختر العمر أو الصف، حتى أختار لك ما يناسب:", lvpick: true };
  }

  /* ---------- الواجهة ---------- */
  var UI = { btn: null, panel: null, log: null, inp: null, send: null, open: false, min: false, started: false, talked: false, ready: "idle", menuOpen: false, lv: null, prac: null, cq: null, pending: null, mood: "welcome" };
  var OWL = BASE + "images/owl/";
  /* صور البومة كلها من هنا فقط. لكل حالة قائمة بدائل: إن لم توجد الصورة الأولى نستعمل التالية */
  var MOOD = {
    welcome: ["sm/owl-welcome.webp", "owl-welcome.webp"],
    thinking: ["sm/owl-thinking.webp", "owl-thinking.webp"],
    explaining: ["sm/owl-explaining.webp", "owl-explaining.webp"],
    learning: ["sm/owl-learning.webp", "owl-learning.webp", "owl-explaining.webp"],
    encouraging: ["sm/owl-encouraging.webp", "owl-encouraging.webp"],
    success: ["sm/owl-success.webp", "owl-success.webp", "owl-celebrating.webp"],
    waiting: ["sm/owl-waiting.webp", "owl-waiting.webp"],
    apology: ["sm/owl-apology.webp", "owl-apology.webp", "owl-face.webp"]
  };
  var ASSET = { fab: OWL + "owl-face.webp", avatar: OWL + "owl-face.webp" };
  var MOODNAME = { welcome: "ترحيب", thinking: "تفكير", explaining: "شرح", learning: "بحث", encouraging: "تشجيع", success: "نجاح", waiting: "انتظار", apology: "اعتذار" };
  var LEVELS = [["سنة إلى سنتين", "a2"], ["3 سنوات", "a3"], ["4 سنوات", "a4"], ["5 سنوات", "a5"], ["6 سنوات", "a6"], ["الصف الأول", "g1"], ["الصف الثاني", "g2"], ["الصف الثالث", "g3"], ["الصف الرابع", "g4"]];
  /* الاختصارات تأتي من إعدادات لوحة التحكم (CFG.shortcuts). كل اختصار مربوط بوظيفة حقيقية: game/file/learn/word/prac/act أو سؤال جاهز (ask) أو فتح قسم (link) */
  var BUILTIN = { game: "ابحث عن لعبة", file: "ابحث عن ملف", learn: "اشرح لي", word: "معنى كلمة", prac: "تدرّب معي", act: "نشاط اليوم" };
  function scAll() { return CFG.shortcuts; }
  function scShown() { return CFG.shortcuts.filter(function (s) { return s.on !== false && !(KB() && KB().hideShortcut(s)); }).slice(0, CFG.sc_max); }
  function scById(id) { var r = null; CFG.shortcuts.some(function (s) { if (s.id === id) { r = s; return true; } return false; }); return r; }
  function runShortcut(sc) {
    if (!sc) return;
    if (sc.action === "link") { var n = NAV[sc.link]; if (n) location.href = BASE + n.href; return; }
    if (sc.action === "ask") return ask(sc.q);
    return act("s", sc.action, sc.label);
  }
  var ICO = {
    game: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7h10a5 5 0 0 1 4.9 6l-.6 3a2.5 2.5 0 0 1-4.3 1.2L15 15H9l-2 2.2A2.5 2.5 0 0 1 2.7 16l-.6-3A5 5 0 0 1 7 7z"/><path d="M8 10v4M6 12h4"/><circle cx="16" cy="11" r=".6"/><circle cx="18" cy="13" r=".6"/></svg>',
    file: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    learn: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
    prac: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20l4-1 10-10-3-3L5 16z"/><path d="M13 7l3 3"/></svg>',
    word: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6.5C5.5 5 9 5 12 7c3-2 6.5-2 9-.5V19c-2.5-1.5-6-1.5-9 .5-3-2-6.5-2-9-.5z"/><path d="M12 7v12.5"/></svg>',
    act: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 12L4 4l3 8-3 8z"/><path d="M7 12h7"/></svg>',
    min: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 12h12"/></svg>',
    max: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 14l5-5 5 5"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="5.5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="18.5" r="1.6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z"/></svg>',
    puzzle: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 4h3a2 2 0 1 1 4 0h3v5a2 2 0 1 0 0 4v6h-5a2 2 0 1 0-4 0H5v-5a2 2 0 1 1 0-4V4z"/></svg>',
    music: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5l11 7-11 7z"/></svg>'
  };
  function css() {
    if (D.getElementById("zas-css")) return;
    var z = D.createElement("style"); z.id = "zas-css";
    var P = "#5B2FCC", PD = "#351078", Y = "#FFD34D", F = "Cairo,system-ui,sans-serif";
    z.textContent =
      /* زر الفتح العائم: وجه البومة. الموضع (يسار/يمين) والحجم من إعدادات لوحة التحكم */
      "html #zas-btn{position:fixed;bottom:calc(var(--zas-b,12px) + env(safe-area-inset-bottom,0px));left:12px;right:auto;z-index:9996;width:var(--zas-fab,52px)!important;height:var(--zas-fab,52px)!important;border-radius:50%;border:2px solid " + P + ";background:#fff;padding:3px!important;cursor:pointer;box-shadow:0 4px 12px rgba(53,16,120,.24)!important;-webkit-tap-highlight-color:transparent;transition:transform .18s ease,box-shadow .18s ease}" +
      "html.zas-r #zas-btn{left:auto;right:12px}html.zas-nofab:not(.zas-has) #zas-btn{display:none}" +
      "html #zas-btn:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(53,16,120,.3)!important}html #zas-btn img{width:100%;height:100%;display:block;pointer-events:none;object-fit:contain;border-radius:50%}" +
      "html #zas-btn .zas-dot{position:absolute;top:-1px;right:-1px;width:13px;height:13px;border-radius:50%;background:" + Y + ";border:2px solid #fff;display:none}html #zas-btn.has-chat .zas-dot{display:block}" +
      "html #zas-btn[aria-expanded=true]{display:none}html:has(body[data-gm=\"1\"]) #zas-btn,html:has(body[data-gm=\"1\"]) #zas-p{display:none}" +
      "html #zas-btn:focus-visible{outline:3px solid " + Y + "!important;outline-offset:2px!important}" +
      /* النافذة: صغيرة في زاوية الشاشة على الحاسوب، وعلى الجوال بعرض ~92% وارتفاع أقصى ~68%. ارتفاعها يتبع المحتوى فلا تبقى مساحة فارغة كبيرة */
      "#zas-p{position:fixed;left:12px;right:auto;bottom:calc(var(--zas-b,12px) + env(safe-area-inset-bottom,0px));z-index:9998;width:min(var(--zas-dw,360px),calc(100vw - 24px));max-height:min(var(--zas-dh,520px),calc(var(--zas-vh,100vh) - var(--zas-b,12px) - 24px));display:flex;flex-direction:column;background:#fff;color:#1b1038;border-radius:18px;box-shadow:0 12px 32px rgba(53,16,120,.22),0 1px 4px rgba(53,16,120,.1);overflow:hidden;font:500 14px/1.6 " + F + ";direction:rtl;text-align:right;opacity:1;transform:none;transition:opacity .16s ease,transform .16s ease}" +
      "html.zas-r #zas-p{left:auto;right:12px}" +
      "#zas-p[hidden]{display:none}#zas-p.zas-in{opacity:0;transform:translateY(10px) scale(.98)}" +
      "#zas-p *{box-sizing:border-box}#zas-p button{font-family:" + F + "}" +
      "#zas-p svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
      /* الرأس: صورة صغيرة + الاسم + تصغير وإغلاق فقط */
      "#zas-h{display:flex;align-items:center;gap:8px;padding:7px 8px 7px 10px;background:linear-gradient(135deg," + P + "," + PD + ");color:#fff;flex:none}" +
      "#zas-h .zas-owl{width:var(--zas-owl,40px);height:var(--zas-owl,40px);flex:none;background:#fff;border-radius:50%;display:grid;place-items:center;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.16)}#zas-h .zas-owl img{width:92%;height:92%;display:block;object-fit:contain;transition:opacity .15s ease}" +
      "#zas-h .zas-owl img.zas-fade{opacity:.35}" +
      "#zas-h .zas-tt{flex:1;min-width:0}#zas-h h2{margin:0;font:800 15px/1.3 " + F + ";color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#zas-h .zas-sub{font:600 11px/1.4 " + F + ";color:#EFE8FF;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#zas-h .zas-sub:empty{display:none}" +
      "#zas-st{display:inline-flex;align-items:center;gap:4px;margin-top:2px;padding:0 7px;border-radius:999px;background:rgba(255,255,255,.18);font:600 10.5px/1.6 " + F + ";color:#fff}#zas-st[hidden],#zas-st.ok,#zas-st:not(.err){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}#zas-st i{width:6px;height:6px;border-radius:50%;background:#FF8A80}" +
      "#zas-h .zas-hbs{display:flex;gap:4px;flex:none}#zas-h .zas-hb{width:32px;height:32px;flex:none;display:grid;place-items:center;border:0;border-radius:10px;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;padding:0}#zas-h .zas-hb:hover{background:rgba(255,255,255,.26)}" +
      "#zas-h .zas-hb:focus-visible{outline:3px solid " + Y + "!important;outline-offset:1px!important;box-shadow:none!important}" +
      /* شريط المستوى (يظهر فقط بعد اختيار العمر أو الصف) */
      "#zas-lvb{display:flex;align-items:center;gap:6px;padding:3px 10px;background:#F3EEFF;border-bottom:1px solid #EDE5FF;font:700 11.5px/1.5 " + F + ";color:#3b1a8f;flex:none}#zas-lvb[hidden]{display:none}#zas-lvb button{margin-inline-start:auto;min-height:26px;padding:0 9px;border-radius:999px;border:1px solid #CDBDF5;background:#fff;color:#4a22a8;font:700 11px " + F + ";cursor:pointer}" +
      /* المحادثة: التمرير هنا فقط */
      "#zas-log{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:10px 10px 8px;display:flex;flex-direction:column;gap:8px;background:#FAF7FF}" +
      ".zas-m{max-width:88%;padding:7px 11px;border-radius:14px;overflow-wrap:anywhere;font-size:14px}.zas-m.u{align-self:flex-end;background:" + P + ";color:#fff;border-end-end-radius:4px}.zas-m.a{background:#fff;color:#1b1038;border:1px solid #EDE5FF;border-end-start-radius:4px;box-shadow:0 1px 2px rgba(53,16,120,.05)}" +
      ".zas-row{display:flex;align-items:flex-end;gap:6px;align-self:flex-start;max-width:96%}.zas-row .zas-m{max-width:none;flex:1;min-width:0}.zas-row .zas-av{width:26px;height:26px;flex:none;border-radius:50%;background:#fff;border:1px solid #EDE5FF;padding:2px;object-fit:contain}" +
      ".zas-m b.q{display:block;color:#4a22a8;margin-bottom:2px;font-size:14.5px}.zas-src{display:block;margin-top:5px;font-size:10.5px;color:#5d527c}" +
      ".zas-m p{margin:0}.zm{direction:ltr!important;unicode-bidi:isolate!important;display:inline-block;white-space:nowrap;font-weight:800}.zas-st2{margin:5px 0 0;padding-inline-start:18px}.zas-st2 li{margin:2px 0}" +
      ".zas-ex{margin-top:6px;padding:6px 9px;border-radius:10px;background:#F3EEFF;color:#2a1260;font-weight:700}.zas-tip{margin-top:6px;padding:6px 9px;border-radius:10px;background:#FFF6D6;color:#5b4300}.zas-tip:before{content:\"💡 \"}" +
      ".zas-ask{margin-top:6px;font-weight:800;color:#3b1a8f}.zas-nt{display:block;margin-top:5px;font-size:11.5px;color:#5d527c}" +
      ".zas-g{margin:6px 0 2px;font-weight:800;font-size:12px;color:#4a22a8}.zas-c{display:flex;align-items:center;gap:8px;margin:4px 0;padding:6px 9px;border:1px solid #E6DCFF;border-radius:11px;text-decoration:none;color:#1b1038;background:#F8F5FF;min-height:44px}.zas-c:hover{background:#EEE6FF}.zas-c .ct{flex:1;min-width:0}.zas-c b{display:block;color:#3b1a8f;font-size:13px;line-height:1.4}.zas-c span{font-size:11px;color:#5d527c}" +
      ".zas-c .pl{flex:none;display:inline-flex;align-items:center;gap:4px;min-height:30px;padding:0 9px;border-radius:999px;background:" + P + ";color:#fff;font:800 11.5px " + F + "}.zas-c .pl svg{width:13px;height:13px;fill:#fff;stroke:none}" +
      ".zas-l{display:inline-flex;align-items:center;margin:5px 0 0 4px;padding:0 11px;min-height:32px;border-radius:999px;border:1.5px solid " + P + ";color:" + P + ";background:#fff;text-decoration:none;font-weight:700;font-size:12px}.zas-l:hover{background:#F3EEFF}" +
      /* الترحيب والاختصارات: مختصرة */
      ".zas-hi p{margin:0;padding:8px 11px;background:#fff;border:1px solid #EDE5FF;border-radius:14px;font:700 14px/1.55 " + F + ";color:#1b1038}" +
      ".zas-sc{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0}.zas-sc button{display:flex;align-items:center;gap:7px;min-height:42px;padding:5px 8px;border:1px solid #E6DCFF;border-radius:12px;background:#fff;color:#2a1260;font:700 13px/1.3 " + F + ";cursor:pointer;text-align:start;transition:background .15s,border-color .15s}" +
      ".zas-sc button:hover{background:#F6F1FF;border-color:" + P + "}.zas-sc .zi{width:28px;height:28px;flex:none;display:grid;place-items:center;border-radius:9px;background:#F1EBFF;color:" + P + "}.zas-sc .zi svg{width:16px;height:16px}.zas-sc button:nth-child(4n+2) .zi,.zas-sc button:nth-child(4n+3) .zi{background:#FFF6D6;color:#9A6A00}" +
      ".zas-sc.one{grid-template-columns:1fr}" +
      ".zas-q{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}.zas-q button{min-height:34px;padding:0 11px;border-radius:999px;border:1.5px solid " + P + ";background:#fff;color:#4a22a8;font:700 12.5px " + F + ";cursor:pointer}.zas-q button:hover{background:#F3EEFF}.zas-q button[disabled]{opacity:.5;cursor:default}" +
      ".zas-q.ans button{min-width:52px;font-size:15px;font-weight:800}.zas-q.sec button{border-color:#D9CCF7;background:#FAF7FF;font-size:12px;min-height:32px}.zas-q.sug{margin-top:2px}.zas-q.sug button{border:1px solid #E6DCFF;background:#fff;font-weight:600}" +
      ".zas-ty{display:inline-flex;gap:4px;align-items:center;height:16px}.zas-ty i{width:6px;height:6px;border-radius:50%;background:#9B84E0;animation:zasb 1s infinite ease-in-out}.zas-ty i:nth-child(2){animation-delay:.15s}.zas-ty i:nth-child(3){animation-delay:.3s}@keyframes zasb{0%,80%,100%{opacity:.35;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}" +
      /* شريط الاختصارات بعد بدء المحادثة (سطر واحد قابل للتمرير) */
      "#zas-ch{display:flex;gap:5px;overflow-x:auto;scrollbar-width:none;padding:6px 10px 0;background:#fff;flex:none}#zas-ch::-webkit-scrollbar{display:none}#zas-ch[hidden]{display:none}#zas-ch button{flex:none;display:inline-flex;align-items:center;gap:4px;min-height:30px;padding:0 9px;border-radius:999px;border:1px solid #E6DCFF;background:#F8F5FF;color:#4a22a8;font:700 11.5px " + F + ";cursor:pointer;white-space:nowrap}#zas-ch button svg{width:14px;height:14px}#zas-ch button:hover{border-color:" + P + "}#zas-ch button.clr{color:#6b5f8c;background:#fff}" +
      /* مربع الكتابة */
      "#zas-f{display:flex;align-items:center;gap:6px;padding:7px 10px 4px;background:#fff;flex:none;border-top:1px solid #F2ECFF}#zas-f input{flex:1;min-width:0;height:40px;border:1.5px solid #DCD0F8;border-radius:12px;padding:0 12px;font:500 16px " + F + ";color:#1b1038;background:#FBF9FF;outline:none}#zas-f input:focus{border-color:" + P + ";background:#fff;box-shadow:0 0 0 3px rgba(91,47,204,.13)}" +
      "#zas-f input::placeholder{color:#7d72a0}#zas-f button{width:40px;height:40px;flex:none;display:grid;place-items:center;border-radius:12px;border:0;background:" + P + ";color:#fff;cursor:pointer;padding:0}#zas-f button svg{width:18px;height:18px;transform:scaleX(-1)}#zas-f button[aria-disabled=true]{background:#CFC3EE;cursor:default}" +
      "#zas-note{font-size:10.5px;line-height:1.45;color:#6b6189;padding:0 12px 7px;background:#fff;flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      /* تأكيد مسح المحادثة */
      "#zas-cf{position:absolute;inset:0;z-index:4;display:grid;place-items:center;background:rgba(27,16,56,.42);padding:16px}#zas-cf[hidden]{display:none}#zas-cf .bx{width:100%;max-width:280px;background:#fff;border-radius:16px;padding:14px;text-align:center;box-shadow:0 10px 28px rgba(0,0,0,.22)}#zas-cf h3{margin:0 0 4px;font:800 15px " + F + ";color:" + PD + "}#zas-cf p{margin:0 0 10px;font-size:12.5px;color:#4a3f6b}" +
      "#zas-cf .bt{display:flex;gap:8px}#zas-cf .bt button{flex:1;min-height:40px;border-radius:11px;font:700 13.5px " + F + ";cursor:pointer}#zas-cf .ok{background:" + P + ";color:#fff;border:0}#zas-cf .no{background:#fff;color:" + P + ";border:1.5px solid " + P + "}" +
      ".zas-vh{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;padding:0}" +
      /* الجوال: عرض نسبي في الوسط، وارتفاع أقصى نسبي، فوق شريط التنقل السفلي */
      "@media(max-width:560px){#zas-p,html.zas-r #zas-p{left:calc((100vw - var(--zas-mw,92vw)) / 2);right:auto;width:var(--zas-mw,92vw);max-height:min(calc(var(--zas-vh,100vh) * var(--zas-mh,.68)),calc(var(--zas-vh,100vh) - var(--zas-b,12px) - 16px))}}" +
      "html.zas-kb #zas-p{bottom:calc(var(--zas-kb,0px) + 6px);max-height:calc(var(--zas-vh,100vh) - 12px)}html.zas-kb #zas-ch,html.zas-kb #zas-lvb{display:none}" +
      "@media(prefers-reduced-motion:reduce){#zas-p,html #zas-btn,#zas-h .zas-owl img{transition:none}.zas-ty i{animation:none}}@media print{#zas-btn,#zas-p{display:none!important}}";
    (D.head || H).appendChild(z);
  }
  function bottomOffset() {
    var m = 0;
    try {
      var scan = function (e) {
        if (!e || e.id === "zas-btn" || e.id === "zas-p") return;
        var cs = getComputedStyle(e);
        if (cs.position !== "fixed" || cs.display === "none" || cs.visibility === "hidden") return;
        var r = e.getBoundingClientRect();
        if (r.height > 0 && r.height < 200 && r.bottom >= innerHeight - 24 && r.top > innerHeight * 0.5 && r.right > 0 && r.left < innerWidth) m = Math.max(m, innerHeight - r.top);
      };
      [].forEach.call(D.body.children, scan);
      [].forEach.call(D.querySelectorAll(".ztab,#buybar,.buybar,.zbuy"), scan);
    } catch (e) { /* */ }
    H.style.setProperty("--zas-b", (m + 12) + "px");
  }
  /* لوحة المفاتيح في الجوال: نقيس المساحة الظاهرة فعلًا كي يبقى مربع الكتابة فوق اللوحة */
  function vv() {
    var v = window.visualViewport;
    if (!v) { H.style.setProperty("--zas-vh", innerHeight + "px"); return; }
    var kb = Math.max(0, Math.round(innerHeight - v.height - v.offsetTop));
    H.style.setProperty("--zas-vh", Math.round(v.height) + "px");
    H.style.setProperty("--zas-kb", kb + "px");
    H.classList.toggle("zas-kb", kb > 80 && UI.open);
  }
  function scrollEnd() { if (UI.log) UI.log.scrollTop = UI.log.scrollHeight; }
  /* تعبير البومة: صورة واحدة في الرأس تتغير حسب الموقف، مع بدائل إن لم توجد صورة */
  function setMood(m) {
    if (!MOOD[m]) m = "explaining";
    UI.mood = m;
    var img = UI.panel && UI.panel.querySelector(".zas-owl img"); if (!img) return;
    img.setAttribute("data-mood", m); img.setAttribute("data-i", "0");
    img.title = "بومة زاد: " + MOODNAME[m];
    var src = OWL + MOOD[m][0];
    if (img.getAttribute("src") !== src) { img.classList.add("zas-fade"); img.src = src; }
  }
  function moodFallback(img) {
    var m = img.getAttribute("data-mood"), i = +img.getAttribute("data-i") + 1, list = MOOD[m] || [];
    if (i < list.length) { img.setAttribute("data-i", String(i)); img.src = OWL + list[i]; }
    else if (img.src.indexOf("owl-face.webp") < 0) img.src = ASSET.avatar;
  }
  var PRE = {};
  function preload() { Object.keys(MOOD).forEach(function (m) { if (PRE[m]) return; PRE[m] = 1; var i = new Image(); i.decoding = "async"; i.src = OWL + MOOD[m][0]; i.onerror = function () { if (MOOD[m][1]) { var j = new Image(); j.src = OWL + MOOD[m][1]; } }; }); }
  function msg(cls, html) {
    var d = D.createElement("div"); d.className = "zas-m " + cls; d.innerHTML = html;
    if (cls === "a") { var row = D.createElement("div"); row.className = "zas-row"; row.innerHTML = '<img class="zas-av" src="' + esc(ASSET.avatar) + '" alt="" width="30" height="30">'; row.appendChild(d); UI.log.appendChild(row); }
    else UI.log.appendChild(d);
    scrollEnd(); return d;
  }
  /* العمليات الحسابية تُعرض من اليسار لليمين ولا تنكسر بين سطرين */
  function mx(s) { return esc(s).replace(/\d[\d ]*(?:[+\-−×÷=<>\/] *\d[\d ]*)+/g, function (m) { return '<span class="zm" dir="ltr">\u2066' + m.trim() + "\u2069</span>" + (/ $/.test(m) ? " " : ""); }); }
  function chipsHtml(list, cls) {
    if (!list || !list.length) return "";
    return '<div class="zas-q' + (cls ? " " + cls : "") + '" role="group">' + list.map(function (c) { return '<button type="button" data-x="' + esc(c.a) + '" data-v="' + esc(c.v) + '">' + esc(c.l) + "</button>"; }).join("") + "</div>";
  }
  function render(r) {
    var h = "";
    if (r.title) h += '<b class="q">' + esc(r.title) + "</b>";
    if (r.text) h += "<p>" + mx(r.text) + "</p>";
    if (r.steps && r.steps.length) h += '<ul class="zas-st2">' + r.steps.map(function (s) { return "<li>" + mx(s) + "</li>"; }).join("") + "</ul>";
    if (r.ex) h += '<div class="zas-ex">' + mx(r.ex) + "</div>";
    if (r.tip) h += '<div class="zas-tip">' + mx(r.tip) + "</div>";
    if (r.again) h += '<div class="zas-ask">' + mx(r.again) + "</div>";
    if (r.quiz) h += '<div class="zas-ask">سؤال صغير: ' + mx(r.quiz.q) + "</div>" + chipsHtml(r.quiz.o.map(function (o) { return { l: o, a: "cq", v: o }; }), "ans");
    if (r.opts) h += chipsHtml(r.opts.map(function (o) { return { l: o, a: "pg", v: o }; }), "ans");
    if (r.lvpick) h += chipsHtml(LEVELS.map(function (l) { return { l: l[0], a: "lv", v: l[1] }; }));
    if (r.cards && r.cards.length) {
      var last = null;
      r.cards.forEach(function (c) {
        if (c.group && c.group !== last) { h += '<div class="zas-g">' + esc(c.group) + "</div>"; last = c.group; }
        h += '<a class="zas-c" href="' + esc(c.href) + '"><span class="ct"><b>' + esc(c.title) + "</b><span>" + esc(c.type) + (c.lv ? " • " + esc(c.lv) : "") + (c.subj ? " • " + esc(c.subj) : "") + "</span></span>" + (c.play ? '<span class="pl">' + ICO.play + "العب الآن</span>" : "") + "</a>";
      });
    }
    if (r.note) h += '<span class="zas-nt">' + mx(r.note) + "</span>";
    h += chipsHtml(r.chips);
    h += chipsHtml(r.chips2, "sec");
    var ls = [];
    (r.xlinks || []).forEach(function (x) { ls.push('<a class="zas-l" href="' + esc(x.href) + '">' + esc(x.label) + "</a>"); });
    (r.links || []).forEach(function (k) {
      if (k === "find" && r.findQ) ls.push('<a class="zas-l" href="' + esc(BASE + "find/?q=" + encodeURIComponent(r.findQ)) + '">' + esc("كل النتائج في البحث") + "</a>");
      else if (NAV[k]) ls.push('<a class="zas-l" href="' + esc(BASE + NAV[k].href) + '">' + esc(NAV[k].ar) + "</a>");
    });
    if (r.src === "zowl" && r.findQ) ls.push('<a class="zas-l" href="' + esc(BASE + "find/?q=" + encodeURIComponent(r.findQ)) + '">محتوى زاد عن الدرس</a>');
    if (ls.length) h += "<div>" + ls.join("") + "</div>";
    var sm = { site: "المصدر: محتوى موقع زاد", general: "إرشاد عام وليس من بيانات الموقع", zowl: "شرح مبسّط من بومة زاد" }[r.src];
    if (sm) h += '<span class="zas-src">' + esc(sm) + "</span>";
    return h;
  }
  /* حالة الجاهزية تُعرض فقط بعد أن نعرفها فعلًا (تحميل بيانات الموقع) */
  function status(s) {
    UI.ready = s;
    var el = UI.panel && UI.panel.querySelector("#zas-st"); if (!el) return;
    var lab = { wait: "يتجهّز…", ok: "جاهز", err: "غير متاح الآن" }[s];
    el.hidden = !lab; el.className = s === "ok" ? "" : s; el.innerHTML = lab ? "<i></i>" + esc(lab) : "";
  }
  function startLoad() {
    if (UI.ready === "ok" || UI.ready === "err") return S.loading;
    if (!S.loading) status("wait");
    var tut = window.ZOWL ? Promise.resolve() : loadScript2(BASE + "js/zowl-tutor.js?v=2");
    return Promise.all([loadAll(), tut.catch(function () { /* */ })]).then(function () { O = window.ZOWL || null; status(S.loadErr || !Z || !O ? "err" : "ok"); });
  }
  function loadScript2(src) { return new Promise(function (res, rej) { var s = D.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; D.head.appendChild(s); }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function typing() { return msg("a", '<span class="zas-ty" aria-label="بومة زاد تفكّر…"><i></i><i></i><i></i></span>'); }
  function begin() {
    if (UI.talked) return;
    UI.talked = true;
    var sc = UI.log.querySelector(".zas-sc"); if (sc) sc.remove();
    var sg = UI.log.querySelector(".zas-q.sug"); if (sg) sg.remove();
    UI.panel.querySelector("#zas-ch").hidden = false;
    UI.btn.classList.add("has-chat");
  }
  /* عرض رد مع مؤشر تفكير قصير وتعبير مناسب */
  async function reply(fn) {
    var w = typing(), t0 = Date.now();
    setMood("thinking");
    await startLoad();
    var r;
    if (!CFG.svc_on || S.loadErr || !Z || !O || UI.sim) r = offline();
    else { try { r = await fn(); } catch (e) { r = { mood: "apology", text: "عذرًا، حدث خطأ صغير عندي. جرّب مرة أخرى أو اختر أحد الاختصارات.", chips: homeChips() }; } }
    var dt = Date.now() - t0; if (dt < 450) await wait(450 - dt);
    if (!r) r = notFound();
    if (KB()) r = KB().filter(r);
    if (!r.mood) r.mood = r.src === "site" ? (r.cards && r.cards.some(function (c) { return c.kd === "file"; }) ? "learning" : "explaining") : (r.src === "none" ? "apology" : "explaining");
    w.innerHTML = render(r);
    w.setAttribute("role", "status");
    setMood(r.mood);
    var row = w.parentNode; UI.log.scrollTop = Math.max(0, row.offsetTop - UI.log.offsetTop - 60);
    var f = w.querySelector(".zas-q.ans button,[data-x=lv]"); if (f && !matchMedia("(pointer:coarse)").matches) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) { /* */ } }, 30);
    return r;
  }
  function offline() {
    return { mood: "apology", text: CFG.fallback, links: ["find"], src: "none" };
  }
  async function ask(text, shown) {
    text = String(text || "").trim(); if (!text) return;
    if (!UI.started) open();
    if (text.length > 200) text = text.slice(0, 200);
    begin();
    if (!rateOk()) { msg("u", mx(shown || text)); var d = msg("a", render({ text: "لنأخذ نفَسًا قصيرًا 🌿 اكتب رسالتك التالية بعد لحظات." })); setMood("waiting"); return; }
    var mathOnly = /^[\s\d٠-٩۰-۹+\-−–×xX*÷\/=؟?كم]+$/.test(text) && /[+\-−–×xX*÷\/]/.test(text);
    var priv = !mathOnly && PERSONAL.test(text);
    msg("u", mx(priv ? "(أخفيت رسالتك لأنها قد تحتوي بيانات شخصية)" : (shown || text)));
    if (SM() && !priv && !mathOnly && !(UI.prac && UI.prac.open) && !(UI.cq && UI.cq.open)) {
      var fw = SM().follow(SM().rewrite(text));
      if (fw && fw.more) return reply(function () {
        var m = gamesReply((fw.more.lv && parseLevels(Z.norm(fw.more.lv)).lv[0]) || getLv() || "g1", fw.more.dom);
        SM().remember(m, fw.more.q); return m;
      });
      if (fw && fw.r) return reply(function () { return fw.r; });
      text = fw ? fw.q : SM().rewrite(text);
    }
    return reply(async function () {
      if (priv) return answer(text);
      var r = await route(text);
      if (SM()) { SM().remember(r, text); r = SM().suggest(r); }
      return r;
    });
  }
  async function route(text) {
      if (KB()) { await KB().ready; var k = KB().answer(text, norm(text)); if (k) { UI.prac && (UI.prac.open = false); UI.cq && (UI.cq.open = false); return k; } }
      var tr = tutorAnswer(text);
      if (tr && tr.meaning != null) return meaningReply(tr.meaning, tr.concept);
      if (tr) return tr;
      UI.prac && (UI.prac.open = false); UI.cq && (UI.cq.open = false);
      var r = answer(text);
      if (r && r.cards) r.cards.forEach(function (c) { if (c.kd === "game") c.play = true; });
      return r;
  }
  /* الاختصارات والأزرار داخل الردود */
  function act(a, v, label) {
    if (a === "ask") return ask(v, label);
    begin();
    if (label) msg("u", esc(label));
    if (!rateOk()) { msg("a", render({ text: "لحظة صغيرة 🌿 ثم اختر مرة أخرى." })); setMood("waiting"); return; }
    return reply(function () {
      var r0 = pressed(a, v);
      if (SM() && r0 && !r0.then) SM().remember(r0, label || "");
      return r0;
    });
    function pressed(a, v) {
      var lv = getLv(), r;
      if (KB() && KB().filesClosed() && (a === "fsub" || a === "fmore" || (a === "s" && v === "file"))) return KB().closedReply("files");
      switch (a) {
        case "s":
          if (v === "game") return needLv({ a: "s", v: "game" }) || gamesReply(lv, null);
          if (v === "file") return needLv({ a: "s", v: "file" }) || filesReply(lv, null);
          if (v === "learn") return learnMenu();
          if (v === "prac") { r = needLv({ a: "s", v: "prac" }); if (r) return r; return startPractice(O.problem(lv), null); }
          if (v === "word") { UI.wordMode = true; setTimeout(function () { if (UI.inp) { UI.inp.placeholder = "اكتب الكلمة هنا…"; UI.inp.focus(); } }, 60); return { mood: "explaining", text: "اكتب الكلمة التي تريد معناها، مثل: قمر. أبحث عنها في معجم زاد المصوّر 📖" }; }
          if (v === "act") return needLv({ a: "s", v: "act" }) || actReply(lv);
          return null;
        case "lv": setLv(v); var nx = UI.pending; UI.pending = null; if (nx) { return Promise.resolve(act2(nx)); } return { mood: "explaining", text: "تمام! اخترت " + LVA[v] + ". ماذا تحب أن نفعل؟", chips: homeChips() };
        case "gsub": return gamesReply(lv || "g1", v);
        case "gmore": return gamesReply(lv || "g1", v || null);
        case "fsub": return filesReply(lv || "g1", v);
        case "fmore": return filesReply(lv || "g1", v || null);
        case "act": return actReply(lv || "g1");
        case "pg": return UI.prac && UI.prac.open ? practiceCheck(v) : { mood: "explaining", text: "انتهى هذا السؤال. نجرّب سؤالًا جديدًا؟", chips: [{ l: "➕ سؤال آخر", a: "pnew", v: "" }] };
        case "pnew": return startPractice(O.problem(lv || "g1"), null);
        case "pend": UI.prac = null; return { mood: "success", text: "أحسنت على التدريب اليوم! 🌟 ماذا تحب أن نفعل الآن؟", chips: homeChips() };
        case "hint":
          if (!UI.prac || !UI.prac.open) return { mood: "explaining", text: "لا يوجد سؤال مفتوح الآن.", chips: [{ l: "➕ سؤال تدريب", a: "pnew", v: "" }] };
          var hs = O.hints(UI.prac.p), k = Math.min(UI.prac.hint || 0, hs.length - 1); UI.prac.hint = k + 1;
          return { mood: "explaining", tip: hs[k], again: UI.prac.p.q, opts: UI.prac.typed ? null : UI.prac.p.opts, chips: k + 1 < hs.length ? [{ l: "💡 تلميح آخر", a: "hint", v: "" }] : [{ l: "أظهر الحل", a: "reveal", v: "" }] };
        case "reveal":
          if (!UI.prac) return null;
          UI.prac.open = false;
          return { mood: "explaining", text: "هذا هو الحل: " + O.explainAnswer(UI.prac.p) + " جرّب سؤالًا مشابهًا وحدك 💪", chips: [{ l: "➕ سؤال آخر", a: "pnew", v: "" }, { l: "انتهيت", a: "pend", v: "" }] };
        case "cq": return UI.cq && UI.cq.open ? conceptCheck(v) : { mood: "explaining", text: "انتهى هذا السؤال.", chips: [{ l: "💡 درس آخر", a: "s", v: "learn" }] };
        case "con": var c = O.byId(v); return c ? conceptReply(c) : learnMenu();
        case "lsub": return learnSub(v);
        case "find": return answer(v + (lv ? " " + LVA[lv] : ""));
      }
      return null;
    }
  }
  function act2(nx) { var lv = getLv(); if (nx.v === "game") return gamesReply(lv, null); if (nx.v === "file") return filesReply(lv, null); if (nx.v === "act") return actReply(lv); if (nx.v === "prac") return startPractice(O.problem(lv), null); return null; }
  function paintLv() {
    var b = UI.panel && UI.panel.querySelector("#zas-lvb"); if (!b) return;
    var lv = getLv(); b.hidden = !lv;
    if (lv) b.querySelector("span").textContent = "أختار لك ما يناسب: " + LVA[lv];
  }
  function applyLook() {
    /* المقاسات والموضع من الإعدادات (القيم محدودة في الخادم وهنا أيضًا) */
    var z = CFG.size;
    H.style.setProperty("--zas-dw", z.dw + "px"); H.style.setProperty("--zas-dh", z.dh + "px");
    H.style.setProperty("--zas-mw", z.mw + "vw"); H.style.setProperty("--zas-mh", String(z.mh / 100));
    H.style.setProperty("--zas-owl", CFG.owl_px + "px"); H.style.setProperty("--zas-fab", CFG.fab_px + "px");
    H.classList.toggle("zas-r", CFG.pos === "right");
    H.classList.toggle("zas-nofab", !CFG.fab);
  }
  function build() {
    if (UI.btn || !D.body) return;
    css(); applyLook();
    var b = D.createElement("button"); b.type = "button"; b.id = "zas-btn"; b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "zas-p"); b.setAttribute("data-zl-skip", ""); b.setAttribute("data-za-skip", "");
    b.innerHTML = '<img src="' + esc(ASSET.fab) + '" alt="" width="48" height="48" decoding="async"><span class="zas-dot" aria-hidden="true"></span>';
    b.setAttribute("aria-label", "افتح " + CFG.name + "، مساعدك في التعلّم"); b.title = CFG.name;
    var p = D.createElement("section"); p.id = "zas-p"; p.hidden = true; p.setAttribute("role", "dialog"); p.setAttribute("aria-labelledby", "zas-t"); p.setAttribute("lang", "ar"); p.setAttribute("dir", "rtl"); p.setAttribute("data-zl-skip", ""); p.setAttribute("data-za-skip", "");
    UI.btn = b; UI.panel = p;
    var M = window.ZAS_MOUNT === "body" ? D.body : H; /* صفحة الاختبار تضعه داخل body كي تراه أدوات الفحص */
    M.appendChild(b); M.appendChild(p);
    b.addEventListener("click", function () { open(); });
    if (UI.wired) return;
    UI.wired = true;
    D.addEventListener("keydown", function (e) {
      if (!UI.open || !UI.panel) return;
      var p = UI.panel;
      if (e.key === "Escape") {
        e.preventDefault();
        if (!p.querySelector("#zas-cf").hidden) return confirmBox(null);
        return close(true);
      }
      if (e.key === "Tab" && p.contains(D.activeElement)) {
        var scope = !p.querySelector("#zas-cf").hidden ? p.querySelector("#zas-cf") : p;
        var f = [].filter.call(scope.querySelectorAll("button:not([disabled]),a[href],input"), function (x) { return x.offsetParent !== null; }); if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    /* روابط داخل الصفحات تفتح المساعد: data-zas-open أو href="#owl" (مفيدة إذا أُخفيت الأيقونة العائمة) */
    D.addEventListener("click", function (e) {
      var l = e.target.closest && e.target.closest("[data-zas-open],a[href='#owl']"); if (!l) return;
      e.preventDefault(); open();
    });
    bottomOffset(); addEventListener("resize", function () { bottomOffset(); vv(); }); try { new MutationObserver(function () { clearTimeout(UI.bt); UI.bt = setTimeout(bottomOffset, 120); }).observe(D.body, { childList: true }); } catch (e) { /* */ } setTimeout(bottomOffset, 800); setTimeout(bottomOffset, 2500);
    if (window.visualViewport) { visualViewport.addEventListener("resize", vv); visualViewport.addEventListener("scroll", vv); }
    vv();
    if (location.hash === "#owl") setTimeout(open, 300);
  }
  function welcomeText() {
    var w = CFG.welcomes;
    if (UI.wmsg == null) UI.wmsg = CFG.wrand && w.length > 1 ? w[Math.floor(Math.random() * w.length)] : w[0];
    return UI.wmsg;
  }
  function welcomeHtml(again) {
    var hi = again || welcomeText();
    var qs = CFG.qs && CFG.qs.length ? '<div class="zas-q sug" role="group" aria-label="أسئلة مقترحة">' + CFG.qs.map(function (q) { return '<button type="button" data-q="' + esc(q) + '">' + esc(q) + "</button>"; }).join("") + "</div>" : "";
    return '<div class="zas-hi"><p>' + esc(hi) + "</p></div>" + shortcutsGrid() + qs;
  }
  function build2() {
    var p = UI.panel;
    p.innerHTML =
      '<div id="zas-h"><span class="zas-owl"><img src="' + esc(OWL + MOOD.welcome[0]) + '" data-mood="welcome" data-i="0" alt="" width="40" height="40" decoding="async"></span>' +
      '<div class="zas-tt"><h2 id="zas-t">' + esc(CFG.name) + '</h2><div class="zas-sub">' + esc(CFG.tagline || "") + '</div><span id="zas-st" role="status" hidden></span></div>' +
      '<div class="zas-hbs"><button type="button" class="zas-hb" data-a="min" aria-label="تصغير المساعد" title="تصغير">' + ICO.min + "</button>" +
      '<button type="button" class="zas-hb" data-a="close" aria-label="إغلاق المساعد" title="إغلاق">' + ICO.x + "</button></div></div>" +
      '<div id="zas-lvb" hidden><span></span><button type="button" data-a="lvc">تغيير</button></div>' +
      '<div id="zas-log" role="log" aria-live="polite" aria-label="المحادثة">' + welcomeHtml(false) + "</div>" +
      '<div id="zas-ch" role="group" aria-label="اختصارات" hidden>' + (CFG.suggest ? scShown().map(function (s) { return '<button type="button" data-s="' + esc(s.id) + '">' + (ICO[s.icon] || ICO.chat) + esc(s.label) + "</button>"; }).join("") : "") + '<button type="button" class="clr" data-a="clear">' + ICO.trash + "مسح المحادثة</button></div>" +
      '<form id="zas-f" autocomplete="off" novalidate><label class="zas-vh" for="zas-i">اكتب سؤالك لـ' + esc(CFG.name) + '</label><input id="zas-i" type="text" maxlength="200" inputmode="text" enterkeyhint="send" placeholder="' + esc(CFG.placeholder) + '"><button type="submit" aria-label="إرسال" title="إرسال" aria-disabled="true">' + ICO.send + "</button></form>" +
      '<div id="zas-note" title="' + esc(CFG.privacy) + '">' + esc(CFG.privacy) + "</div>" +
      '<div id="zas-cf" role="alertdialog" aria-modal="true" aria-labelledby="zas-cft" aria-describedby="zas-cfd" hidden><div class="bx"><h3 id="zas-cft"></h3><p id="zas-cfd"></p><div class="bt"><button type="button" class="ok" data-a="cf-ok"></button><button type="button" class="no" data-a="cf-no">إلغاء</button></div></div></div>';
    UI.log = p.querySelector("#zas-log"); UI.inp = p.querySelector("#zas-i"); UI.send = p.querySelector("#zas-f button");
    var oimg = p.querySelector(".zas-owl img");
    oimg.addEventListener("error", function () { moodFallback(oimg); });
    oimg.addEventListener("load", function () { oimg.classList.remove("zas-fade"); });
    var sync = function () { UI.send.setAttribute("aria-disabled", UI.inp.value.trim() ? "false" : "true"); };
    UI.inp.addEventListener("input", sync);
    UI.inp.addEventListener("focus", function () { setTimeout(function () { vv(); scrollEnd(); }, 300); });
    p.querySelector("#zas-f").addEventListener("submit", function (e) {
      e.preventDefault(); var v = UI.inp.value.trim(); if (!v) { UI.inp.focus(); return; }
      UI.inp.value = ""; sync();
      if (UI.wordMode) { UI.wordMode = false; UI.inp.placeholder = CFG.placeholder; if (!/معن|يعني/.test(v) && v.split(/\s+/).length <= 3) { ask("ما معنى " + v, v); return; } }
      ask(v);
    });
    p.addEventListener("click", function (e) {
      var c = e.target.closest && e.target.closest("button");
      if (!c) return;
      var a = c.getAttribute("data-a");
      if (c.hasAttribute("data-s")) return runShortcut(scById(c.getAttribute("data-s")));
      if (c.hasAttribute("data-q")) return ask(c.getAttribute("data-q"));
      if (c.hasAttribute("data-x")) {
        var g = c.parentNode; if (/^(?:pg|cq|lv)$/.test(c.getAttribute("data-x"))) [].forEach.call(g.querySelectorAll("button"), function (x) { x.disabled = true; });
        return act(c.getAttribute("data-x"), c.getAttribute("data-v"), c.textContent);
      }
      if (a === "close") return close(true);
      if (a === "min") return minimize();
      if (a === "lvc") { begin(); msg("u", "تغيير العمر أو الصف"); msg("a", render({ text: "اختر العمر أو الصف:", lvpick: true })); setMood("explaining"); return; }
      if (a === "clear") return UI.talked ? confirmBox("clear") : null;
      if (a === "cf-ok") { confirmBox(null); return clearChat(); }
      if (a === "cf-no") return confirmBox(null);
    });
    paintLv();
  }
  function shortcutsGrid() {
    var l = scShown();
    return '<div class="zas-sc' + (l.length === 1 ? " one" : "") + '" role="group" aria-label="اختصارات">' + l.map(function (s) { return '<button type="button" data-s="' + esc(s.id) + '"><span class="zi">' + (ICO[s.icon] || ICO.chat) + "</span>" + esc(s.label) + "</button>"; }).join("") + "</div>";
  }
  function menu() { /* لم تعد هناك قائمة خيارات في الرأس؛ المسح صار في شريط الاختصارات */ }
  var CF = { clear: ["مسح المحادثة؟", "ستُحذف كل الرسائل من هذه النافذة.", "مسح"] };
  function confirmBox(k) {
    var cf = UI.panel.querySelector("#zas-cf"); UI.cfk = k; cf.hidden = !k;
    if (k) { cf.querySelector("h3").textContent = CF[k][0]; cf.querySelector("p").textContent = CF[k][1]; cf.querySelector(".ok").textContent = CF[k][2]; cf.querySelector(".no").focus(); }
    else if (UI.inp) UI.inp.focus();
  }
  function reset(again) {
    if (SM()) SM().forget();
    UI.talked = false; UI.btn.classList.remove("has-chat"); H.classList.remove("zas-has"); UI.prac = null; UI.cq = null; UI.pending = null; UI.score = 0; UI.wordMode = false;
    UI.log.innerHTML = welcomeHtml(again);
    UI.panel.querySelector("#zas-ch").hidden = true;
    UI.log.scrollTop = 0; setMood("welcome");
  }
  function clearChat() { reset("تم مسح المحادثة 🧹 كيف أساعدك؟"); if (UI.inp && !matchMedia("(pointer:coarse)").matches) UI.inp.focus(); }
  function show() {
    var p = UI.panel;
    p.hidden = false; p.classList.add("zas-in");
    requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.remove("zas-in"); }); });
  }
  function open() {
    if (UI.off) return;
    if (!UI.btn) build();
    UI.last = D.activeElement && D.activeElement !== D.body ? D.activeElement : UI.btn;
    bottomOffset(); vv();
    if (!UI.started) { UI.started = true; build2(); startLoad(); setTimeout(preload, 600); }
    UI.open = true; UI.min = false; show(); UI.btn.setAttribute("aria-expanded", "true");
    if (!UI.talked) setMood("welcome");
    setTimeout(function () { var f = !UI.talked && matchMedia("(pointer:coarse)").matches ? UI.panel.querySelector(".zas-sc button") : UI.inp; if (f) f.focus(); if (UI.talked) scrollEnd(); }, 40);
  }
  /* التصغير: تختفي النافذة وتبقى أيقونة البومة (حتى لو كانت مخفية في الإعدادات) والمحادثة كما هي */
  function minimize() {
    if (!UI.panel) return;
    UI.min = true; UI.open = false; UI.panel.hidden = true; H.classList.remove("zas-kb");
    H.classList.add("zas-has"); UI.btn.classList.add("has-chat"); UI.btn.setAttribute("aria-expanded", "false");
    UI.btn.focus();
  }
  function restore() { open(); }
  /* الإغلاق: تختفي النافذة ولا تُفقد المحادثة؛ تعود كما هي عند فتحها من الأيقونة */
  function close(ret) {
    if (!UI.panel) return;
    UI.open = false; UI.min = false;
    UI.panel.hidden = true; UI.btn.setAttribute("aria-expanded", "false"); H.classList.remove("zas-kb");
    if (UI.talked) H.classList.add("zas-has");
    if (ret && UI.btn.offsetParent !== null) UI.btn.focus();
  }

  window.ZASSIST = {
    ask: function (q) { return ask(q); }, open: open, close: close,
    answer: function (q) { return startLoad().then(function () { var f = function (r) { return KB() ? KB().filter(r) : r; }; var k = KB() && KB().answer(q, norm(q)); if (k) return f(k); var r = tutorAnswer(q); if (r && r.meaning != null) return meaningReply(r.meaning, r.concept).then(f); return f(r || answer(q)); }); },
    minimize: function () { if (UI.open) minimize(); },
    shortcut: function (k) { if (!UI.open) open(); var s = scById(k); if (!s) CFG.shortcuts.some(function (x) { if (x.action === k) { s = x; return true; } return false; }); runShortcut(s); },
    shortcuts: function () { return scShown().map(function (s) { return s.label; }); },
    mood: function () { return UI.mood; },
    cfg: function () { return JSON.parse(JSON.stringify(CFG)); },
    /* للاختبار فقط: محاكاة انقطاع بيانات الموقع في هذه الصفحة */
    simulateOffline: function (on) { UI.sim = on !== false; },
    /* للمعاينة في لوحة التحكم فقط: يطبّق إعدادات غير محفوظة ويعيد بناء النافذة */
    preview: function (c) {
      if (!window.ZAS_PREVIEW) return;
      CFG = norm2(c); applyMoods();
      if (UI.btn) { UI.btn.remove(); UI.panel.remove(); }
      UI.btn = UI.panel = UI.log = UI.inp = null; UI.started = false; UI.talked = false; UI.open = false; UI.min = false; UI.wmsg = null; UI.off = false;
      H.classList.remove("zas-has");
      build(); if (c && c.__open !== false) open();
    }
  };
  var idle = window.requestIdleCallback ? function (f) { window.requestIdleCallback(f, { timeout: 1500 }); } : function (f) { setTimeout(f, 300); };
  /* ---------- إعدادات المساعد من لوحة التحكم (assist_settings_public) ----------
     الحفظ للمالك فقط ويتحقق منه الخادم (assist_settings_save). هنا نقرأ فقط ونطبّق حدودًا آمنة مرة ثانية.
     إن تعذّر الجلب يعمل المساعد بالإعدادات الافتراضية. */
  var IMGS = ["welcome", "thinking", "explaining", "learning", "encouraging", "success", "waiting", "apology", "face"];
  var ICONS = ["game", "file", "learn", "word", "prac", "act", "search", "book", "star", "puzzle", "music", "chat"];
  var PAGES = ["home", "games", "free", "library", "learning-files", "tests", "quizzes", "stories", "adventures", "grades", "grade", "subject", "learn", "paths", "dict", "find", "recommend", "about", "my"];
  var DEF = {
    enabled: true, fab: true, pos: "left", pmode: "all", pages: [],
    size: { dw: 360, dh: 520, mw: 92, mh: 68 }, owl: "face", owl_px: 40, fab_px: 52,
    name: "بومة زاد", tagline: "", welcomes: ["أهلًا بك! كيف أساعدك اليوم؟"], wrand: false, moods: {},
    shortcuts: [
      { id: "game", label: "ابحث عن لعبة", icon: "game", action: "game", on: true },
      { id: "file", label: "ابحث عن ملف", icon: "file", action: "file", on: true },
      { id: "learn", label: "اشرح لي", icon: "learn", action: "learn", on: true },
      { id: "word", label: "معنى كلمة", icon: "word", action: "word", on: true },
      { id: "prac", label: "تدرّب معي", icon: "prac", action: "prac", on: false },
      { id: "act", label: "نشاط اليوم", icon: "act", action: "act", on: false }
    ],
    sc_max: 4, placeholder: "اكتب سؤالك…", privacy: "لا تكتب اسمك أو رقمك. المحادثة لا تُحفظ ولا تُرسل لأي جهة.",
    suggest: true, qs: [], svc_on: true, rate: 60, fallback: "عذرًا، المساعد غير متاح الآن. جرّب بعد قليل، أو ابحث في المكتبة."
  };
  function cl(v, lo, hi, d) { v = +v; return isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d; }
  function tx(v, mx, d) { return typeof v === "string" && v.trim() ? v.replace(/[<>]/g, "").trim().slice(0, mx) : d; }
  function norm2(c) {
    var o = JSON.parse(JSON.stringify(DEF));
    if (!c || typeof c !== "object") return o;
    o.enabled = c.enabled !== false;
    if (c.v === 2) {
      o.fab = c.fab !== false; o.pos = c.pos === "right" ? "right" : "left";
      o.pmode = /^(all|except|only)$/.test(c.pmode) ? c.pmode : "all";
      o.pages = Array.isArray(c.pages) ? c.pages.filter(function (k) { return PAGES.indexOf(k) >= 0; }) : [];
      var z = c.size || {}; o.size = { dw: cl(z.dw, 300, 420, 360), dh: cl(z.dh, 400, 600, 520), mw: cl(z.mw, 85, 96, 92), mh: cl(z.mh, 55, 75, 68) };
      o.owl = IMGS.indexOf(c.owl) >= 0 ? c.owl : "face"; o.owl_px = cl(c.owl_px, 28, 48, 40); o.fab_px = cl(c.fab_px, 44, 64, 52);
      o.name = tx(c.name, 30, DEF.name); o.tagline = tx(c.tagline, 60, "");
      var ws = (Array.isArray(c.welcomes) ? c.welcomes : [c.welcome]).map(function (w) { return tx(w, 220, ""); }).filter(Boolean).slice(0, 5);
      if (ws.length) o.welcomes = ws; o.wrand = !!c.wrand;
      o.moods = {}; if (c.moods && typeof c.moods === "object") Object.keys(c.moods).forEach(function (k) { if (/^(welcome|thinking|waiting|success|error)$/.test(k) && IMGS.indexOf(c.moods[k]) >= 0) o.moods[k] = c.moods[k]; });
      if (Array.isArray(c.shortcuts)) {
        var sc = c.shortcuts.filter(function (s) { return s && /^(game|file|learn|word|prac|act|ask|link)$/.test(s.action) && (s.action !== "ask" || s.q) && (s.action !== "link" || NAV[s.link]); }).slice(0, 8).map(function (s, i) {
          return { id: String(s.id || s.action + "-" + i).replace(/[^a-z0-9-]/gi, "").slice(0, 20) || "s" + i, label: tx(s.label, 24, BUILTIN[s.action] || "اختصار"), icon: ICONS.indexOf(s.icon) >= 0 ? s.icon : "chat", action: s.action, q: s.q ? tx(s.q, 80, "") : undefined, link: s.link, on: s.on !== false };
        });
        if (sc.some(function (s) { return s.on; })) o.shortcuts = sc;
      }
      o.sc_max = cl(c.sc_max, 2, 6, 4);
      o.placeholder = tx(c.placeholder, 40, DEF.placeholder); o.privacy = tx(c.privacy, 140, DEF.privacy);
      o.suggest = c.suggest !== false; o.qs = Array.isArray(c.qs) ? c.qs.map(function (q) { return tx(q, 60, ""); }).filter(Boolean).slice(0, 4) : [];
      o.svc_on = c.svc_on !== false; o.rate = cl(c.rate, 10, 120, 60); o.fallback = tx(c.fallback, 200, DEF.fallback);
    } else {
      /* الإصدار 1: نأخذ الإظهار والصفحات المخفية فقط، ويبقى الشكل الجديد الافتراضي */
      if (Array.isArray(c.hide) && c.hide.length) { o.pmode = "except"; o.pages = c.hide.filter(function (k) { return PAGES.indexOf(k) >= 0; }); }
    }
    return o;
  }
  var CFG = norm2(null);
  function imgList(k) { return k === "face" ? ["owl-face.webp"] : ["sm/owl-" + k + ".webp", "owl-" + k + ".webp", "owl-face.webp"]; }
  var MOOD0 = JSON.parse(JSON.stringify(MOOD));
  function applyMoods() {
    Object.keys(MOOD0).forEach(function (k) { MOOD[k] = MOOD0[k].slice(); });
    var map = { welcome: "welcome", thinking: "thinking", waiting: "waiting", success: "success", error: "apology" };
    Object.keys(CFG.moods).forEach(function (k) { MOOD[map[k]] = imgList(CFG.moods[k]); });
    ASSET.fab = ASSET.avatar = OWL + (CFG.owl === "face" ? "owl-face.webp" : "sm/owl-" + CFG.owl + ".webp");
  }
  function hiddenHere() {
    if (CFG.pmode === "all") return false;
    var rel = location.pathname; if (rel.indexOf(BASE) === 0) rel = rel.slice(BASE.length);
    rel = rel.replace(/^\/+/, "");
    var hit = CFG.pages.some(function (k) { return k === "home" ? (rel === "" || rel === "index.html") : (rel === k + "/" || rel.indexOf(k + "/") === 0); });
    return CFG.pmode === "except" ? hit : !hit;
  }
  function getCfg() {
    var CK = "zas_cfg_v2";
    try { var c = JSON.parse(sessionStorage.getItem(CK) || "null"); if (c && Date.now() - c.t < 300000) return Promise.resolve(c.v); } catch (e) { /* */ }
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 3000);
    return fetch(SBURL + "/rest/v1/rpc/assist_settings_public", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: "{}", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (v) { clearTimeout(tm); if (v) { try { sessionStorage.setItem(CK, JSON.stringify({ t: Date.now(), v: v })); } catch (e) { /* */ } } return v; })
      .catch(function () { clearTimeout(tm); return null; });
  }
  function later() {
    if (window.ZAS_PREVIEW) { CFG = norm2(window.ZAS_PREVIEW_CFG || null); applyMoods(); idle(build); return; }
    getCfg().then(function (c) { CFG = norm2(c); applyMoods(); if (!CFG.enabled || hiddenHere()) { UI.off = true; return; } if (ZO4) loadScript2(BASE + "js/zowl-smart.js?v=1").then(null, function () { /* تبقى البومة بدونها */ }); if (ZO2) loadScript2(BASE + "js/zowl-kb.js?v=3").then(function () { if (ZO3 && window.ZKB) window.ZKB.useTable(SBURL, KEY); idle(build); }, function () { idle(build); }); else idle(build); });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", later); else later();
})();
