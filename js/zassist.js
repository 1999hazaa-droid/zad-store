/* مساعد زاد — مرشد داخل الموقع يبحث في محتوى زاد التعليمية المنشور فعلًا.
   ما هو: محرك بحث وإرشاد يعمل على جهاز الزائر ويعتمد على بيانات الموقع الحالية (ملفات، ألعاب، قصص، أنشطة، اختبارات، مسارات، الأسئلة الشائعة).
   ما ليس هو: ليس نموذج ذكاء اصطناعي توليديًا، ولا يتصل بأي خدمة ذكاء اصطناعي. لا يُرسَل نص المحادثة إلى أي خادم، ولا يُحفظ.
   لا يكتب في قاعدة البيانات ولا يغيّر شيئًا، ولا يخترع محتوى: كل رابط يخرج من بيانات موجودة أو من صفحات الموقع المعروفة. */
(function () {
  "use strict";
  /* معاينة التصميم الجديد (2026-12-18): ?zas2=1 تفعّلها في هذا المتصفح فقط، و?zas2=0 تلغيها */
  try { var zpv = /[?&]zas2=([01])\b/.exec(location.search); if (zpv) localStorage.setItem("zad-zas2", zpv[1]); if (localStorage.getItem("zad-zas2") === "1") { var zns = document.createElement("script"); zns.src = document.currentScript.src.replace(/zassist\.js(\?.*)?$/, "zassist-next.js?v=1"); document.head.appendChild(zns); return; } } catch (e) { /* */ }
  if (window.ZASSIST) return;
  var D = document, H = D.documentElement;
  var BASE = "/zad-store/";
  try { BASE = new URL(D.currentScript.src).pathname.replace(/js\/zassist\.js$/, ""); } catch (e) { /* */ }
  var SBURL = "https://zcnwzpevehudhnsuljdy.supabase.co";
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
    help: { ar: "المساعدة والإبلاغ", en: "Help and reporting", href: "help/" }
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
    return { title: it.title, href: BASE + it.url, type: Z.KDTAG[kd] + (Z.CT[it.ct] && Z.CT[it.ct] !== Z.KDTAG[kd] ? " • " + Z.CT[it.ct] : ""), lv: lv.slice(0, 3).join("، ") + (lv.length > 3 ? "…" : ""), kd: kd };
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
    return { text: t("لم أجد إجابة مؤكدة لهذا السؤال في بيانات الموقع. جرّب كتابة اسم اللعبة أو الملف أو الصف أو المادة، أو استخدم صفحة البحث.", "I couldn't find a confirmed answer in the site's data. Try the game, file, grade or subject name, or use the search page."), links: ["find", "help"], src: "none", extra: extra };
  }
  function answer(raw) {
    var n = Z.norm(raw);
    if (!n) return notFound();
    if (PERSONAL.test(raw) || PERSONAL.test(n)) return { text: t("من فضلك لا تكتب أسماءً أو أرقام هواتف أو عناوين أو أي بيانات شخصية هنا. اسألني فقط عن الألعاب والملفات والمواد، وأنا لا أحفظ المحادثة.", "Please don't type names, phone numbers, addresses or any personal details here. Just ask about games, files and subjects. I don't save the conversation."), links: [], src: "safety" };
    if (BAD.test(n)) return { text: t("أنا هنا للمساعدة التعليمية واستخدام الموقع فقط. اسألني عن الألعاب أو الملفات أو الصفوف.", "I'm here only for learning help and using the site. Ask me about games, files or grades."), links: [], src: "safety" };
    if (/^(?:مرحبا|اهلا|السلام عليكم|هلا|صباح الخير|مساء الخير|hi|hello)(?=\s|$)/.test(n) && n.split(" ").length <= 3) return { text: t("أهلًا! أنا مساعد زاد. اسألني عن ملف أو لعبة أو نشاط، أو اضغط على أحد الاقتراحات.", "Hello! I'm Zad Assistant. Ask about a file, game or activity, or tap a suggestion."), links: [], src: "none" };
    if (/^(?:شكرا|شكرا لك|ممتاز|تسلم)(?=\s|$)/.test(n)) return { text: t("عفوًا! أنا جاهز لأي سؤال آخر.", "You're welcome! Ask me anything else."), links: [], src: "none" };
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

  /* ---------- الواجهة ---------- */
  var UI = { btn: null, panel: null, log: null, inp: null, open: false, started: false };
  var CHIPS = [
    ["أين أجد الملفات التعليمية؟", "Where do I find the learning files?"],
    ["أريد لعبة مناسبة للصف الأول", "I want a game for Grade 1"],
    ["أريد أنشطة مناسبة للصف الثاني في الرياضيات", "Activities for Grade 2 math"],
    ["أين أجد أنشطة اللغة العربية؟", "Where are the Arabic activities?"],
    ["ما المسارات التعليمية المتاحة؟", "What learning paths are available?"],
    ["كيف أستخدم المكتبة التعليمية؟", "How do I use the learning library?"],
    ["كيف أفتح ملف PDF؟", "How do I open a PDF file?"]
  ];
  var OWL = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><linearGradient id="zas-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8B5CF6"/><stop offset="1" stop-color="#5B2FC9"/></linearGradient></defs><path d="M14 20 10 6l14 8zM50 20l4-14-14 8z" fill="#5B2FC9"/><ellipse cx="32" cy="38" rx="22" ry="21" fill="url(#zas-g)"/><ellipse cx="32" cy="44" rx="12" ry="11" fill="#E9DEFF"/><circle cx="23" cy="31" r="8" fill="#fff"/><circle cx="41" cy="31" r="8" fill="#fff"/><circle cx="24" cy="32" r="4" fill="#2B1B4F"/><circle cx="40" cy="32" r="4" fill="#2B1B4F"/><circle cx="25.5" cy="30.5" r="1.3" fill="#fff"/><circle cx="41.5" cy="30.5" r="1.3" fill="#fff"/><path d="M29 38l3 4 3-4z" fill="#F5A524"/><path d="M26 49q6 4 12 0" fill="none" stroke="#5B2FC9" stroke-width="2" stroke-linecap="round"/><path d="M12 4h40l-6 9H18z" fill="#2B1B4F" transform="translate(0 -1) scale(1 .7) translate(0 3)"/></svg>';
  function css() {
    if (D.getElementById("zas-css")) return;
    var z = D.createElement("style"); z.id = "zas-css";
    z.textContent =
      "#zas-btn{position:fixed;bottom:calc(var(--zas-b,12px) + env(safe-area-inset-bottom,0px));inset-inline-end:12px;z-index:9996;width:56px;height:56px;border-radius:50%;border:2px solid #fff;background:#fff;padding:3px;cursor:pointer;box-shadow:0 4px 16px rgba(36,10,94,.38);-webkit-tap-highlight-color:transparent}#zas-btn svg{width:100%;height:100%;display:block}" +
      "html:has(body[data-gm=\"1\"]) #zas-btn{display:none}" +
      "#zas-p{position:fixed;inset-inline-end:12px;bottom:calc(var(--zas-b,12px) + 66px + env(safe-area-inset-bottom,0px));z-index:9998;width:min(400px,calc(100vw - 24px));height:min(560px,calc(100vh - var(--zas-b,12px) - 90px));display:flex;flex-direction:column;background:#fff;color:#1b1038;border:2px solid #5B2FC9;border-radius:20px;box-shadow:0 14px 40px rgba(36,10,94,.35);overflow:hidden;font:500 15px/1.65 Cairo,system-ui,sans-serif}#zas-p[hidden]{display:none}" +
      "#zas-h{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#5B2FC9;color:#fff}#zas-h .av{width:42px;height:42px;flex:none;background:#fff;border-radius:50%;padding:2px}#zas-h .av svg{width:100%;height:100%}#zas-h h2{margin:0;font-size:17px;flex:1;line-height:1.3}#zas-h small{display:block;font-weight:500;font-size:12px;opacity:.95}" +
      "#zas-h button{min-width:44px;min-height:44px;border-radius:12px;border:2px solid #fff;background:transparent;color:#fff;font:700 16px Cairo,system-ui,sans-serif;cursor:pointer;padding:0 8px}#zas-h button:hover{background:#ffffff26}" +
      "#zas-log{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px;background:#faf7ff}" +
      ".zas-m{max-width:94%;padding:9px 12px;border-radius:14px;word-wrap:break-word;overflow-wrap:anywhere}.zas-m.u{align-self:flex-end;background:#5B2FC9;color:#fff;border-end-end-radius:4px}.zas-m.a{align-self:flex-start;background:#fff;border:1px solid #d9ccf5;border-end-start-radius:4px}" +
      ".zas-m b.q{display:block;color:#4a22a8;margin-bottom:2px}.zas-src{display:block;margin-top:6px;font-size:12px;color:#4a3f6b}" +
      ".zas-g{margin:8px 0 2px;font-weight:800;font-size:13px;color:#4a22a8}.zas-c{display:block;margin:5px 0;padding:8px 10px;border:1px solid #cdbdf2;border-radius:12px;text-decoration:none;color:#1b1038;background:#f6f1ff;min-height:44px}.zas-c:hover{background:#ece2ff}.zas-c b{display:block;color:#3b1a8f;font-size:14px;line-height:1.45}.zas-c span{font-size:12px;color:#4a3f6b}" +
      ".zas-l{display:inline-block;margin:4px 4px 0 0;padding:8px 12px;border-radius:999px;border:2px solid #5B2FC9;color:#5B2FC9;background:#fff;text-decoration:none;font-weight:700;font-size:13px;min-height:44px;line-height:26px}.zas-l:hover{background:#ece2ff}" +
      "#zas-ch{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;border-top:1px solid #e3d9fa;background:#fff;flex:none}#zas-ch button{flex:none;min-height:44px;padding:0 12px;border-radius:999px;border:1px solid #5B2FC9;background:#fff;color:#4a22a8;font:600 13px Cairo,system-ui,sans-serif;cursor:pointer;white-space:nowrap}#zas-ch button:hover{background:#ece2ff}" +
      "#zas-f{display:flex;gap:6px;padding:8px 12px 10px;border-top:1px solid #e3d9fa;background:#fff;flex:none}#zas-f input{flex:1;min-width:0;min-height:48px;border:2px solid #5B2FC9;border-radius:12px;padding:0 12px;font:500 16px Cairo,system-ui,sans-serif;color:#1b1038;background:#fff}#zas-f button{min-height:48px;min-width:64px;border-radius:12px;border:0;background:#5B2FC9;color:#fff;font:700 15px Cairo,system-ui,sans-serif;cursor:pointer}" +
      "#zas-note{font-size:11.5px;color:#4a3f6b;padding:0 14px 8px;background:#fff;flex:none}" +
      ".zas-vh{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;padding:0}" +
      "@media(max-width:480px){#zas-p{inset-inline:8px;width:auto;border-radius:18px}}@media print{#zas-btn,#zas-p{display:none!important}}";
    (D.head || H).appendChild(z);
  }
  /* لا نغطي الشريط السفلي أو شريط الشراء: نقيس أي عنصر ثابت ملاصق للأسفل */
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
  function msg(cls, html) { var d = D.createElement("div"); d.className = "zas-m " + cls; d.innerHTML = html; UI.log.appendChild(d); UI.log.scrollTop = UI.log.scrollHeight; return d; }
  function render(r) {
    var h = "";
    if (r.title) h += '<b class="q">' + esc(r.title) + "</b>";
    h += esc(r.text);
    if (r.cards && r.cards.length) {
      var last = null;
      r.cards.forEach(function (c) {
        if (c.group && c.group !== last) { h += '<div class="zas-g">' + esc(c.group) + "</div>"; last = c.group; }
        h += '<a class="zas-c" href="' + esc(c.href) + '"><b>' + esc(c.title) + "</b><span>" + esc(c.type) + (c.lv ? " • " + esc(c.lv) : "") + "</span></a>";
      });
    }
    var ls = [];
    (r.xlinks || []).forEach(function (x) { ls.push('<a class="zas-l" href="' + esc(x.href) + '">' + esc(x.label) + "</a>"); });
    (r.links || []).forEach(function (k) {
      if (k === "find" && r.findQ) ls.push('<a class="zas-l" href="' + esc(BASE + "find/?q=" + encodeURIComponent(r.findQ)) + '">' + esc(t("كل النتائج في البحث", "All results in search")) + "</a>");
      else if (NAV[k]) ls.push('<a class="zas-l" href="' + esc(BASE + NAV[k].href) + '">' + esc(NAV[k][EN() ? "en" : "ar"]) + "</a>");
    });
    if (ls.length) h += "<div>" + ls.join("") + "</div>";
    var sm = { site: t("المصدر: بيانات الموقع", "Source: site data"), general: t("إرشاد عام وليس من بيانات الموقع", "General guidance, not from site data") }[r.src];
    if (sm) h += '<span class="zas-src">' + esc(sm) + "</span>";
    return h;
  }
  async function ask(text) {
    text = String(text || "").trim(); if (!text) return;
    if (text.length > 200) text = text.slice(0, 200);
    var personal = false;
    msg("u", esc(PERSONAL.test(text) ? t("(تم إخفاء رسالتك لأنها قد تحتوي بيانات شخصية)", "(message hidden: it may contain personal data)") : text));
    var wait = msg("a", esc(t("جارٍ البحث في محتوى الموقع…", "Searching the site's content…")));
    await loadAll();
    var r;
    if (S.loadErr || !Z) r = { text: t("تعذّر الوصول إلى بيانات الموقع الآن، فلا أستطيع الإجابة بدقة. حدّث الصفحة أو جرّب لاحقًا.", "I can't reach the site's data right now, so I can't answer accurately. Refresh the page or try later."), links: ["find"], src: "none" };
    else { try { r = answer(text); } catch (e) { r = notFound(); } }
    wait.innerHTML = render(r);
    wait.setAttribute("role", "status");
    UI.log.scrollTop = UI.log.scrollHeight;
    return r;
  }
  function paint() {
    if (!UI.panel) return;
    UI.btn.setAttribute("aria-label", t("افتح مساعد زاد", "Open Zad Assistant")); UI.btn.title = t("مساعد زاد", "Zad Assistant");
    UI.panel.setAttribute("dir", EN() ? "ltr" : "rtl"); UI.panel.setAttribute("lang", EN() ? "en" : "ar");
  }
  function build() {
    if (UI.btn || !D.body) return;
    css();
    var b = D.createElement("button"); b.type = "button"; b.id = "zas-btn"; b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "zas-p"); b.setAttribute("data-zl-skip", ""); b.setAttribute("data-za-skip", ""); b.innerHTML = OWL;
    var p = D.createElement("section"); p.id = "zas-p"; p.hidden = true; p.setAttribute("role", "dialog"); p.setAttribute("aria-labelledby", "zas-t"); p.setAttribute("data-zl-skip", ""); p.setAttribute("data-za-skip", "");
    UI.btn = b; UI.panel = p;
    H.appendChild(b); H.appendChild(p);
    b.addEventListener("click", function () { UI.open ? close(true) : open(); });
    D.addEventListener("keydown", function (e) {
      if (!UI.open) return;
      if (e.key === "Escape") { e.preventDefault(); close(true); return; }
      if (e.key === "Tab") {
        var f = [].filter.call(p.querySelectorAll("button,a[href],input"), function (x) { return x.offsetParent !== null; }); if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    paint();
    D.addEventListener("zlang", function () { paint(); if (UI.started) build2(true); });
    try { new MutationObserver(function () { paint(); }).observe(H, { attributes: true, attributeFilter: ["lang"] }); } catch (e) { /* */ }
    bottomOffset(); addEventListener("resize", bottomOffset); try { new MutationObserver(function () { clearTimeout(UI.bt); UI.bt = setTimeout(bottomOffset, 120); }).observe(D.body, { childList: true }); } catch (e) { /* */ } setTimeout(bottomOffset, 800); setTimeout(bottomOffset, 2500);
  }
  function build2(relang) {
    var p = UI.panel;
    p.innerHTML = '<div id="zas-h"><span class="av">' + OWL.replace("zas-g", "zas-g2") + '</span><h2 id="zas-t">' + esc(t("مساعد زاد", "Zad Assistant")) + "<small>" + esc(t("يبحث في محتوى الموقع المنشور", "Searches the site's published content")) + '</small></h2><button type="button" data-a="clear" aria-label="' + esc(t("مسح المحادثة", "Clear chat")) + '">' + esc(t("مسح", "Clear")) + '</button><button type="button" data-a="close" aria-label="' + esc(t("إغلاق المساعد", "Close assistant")) + '">✕</button></div>' +
      '<div id="zas-log" role="log" aria-live="polite" aria-label="' + esc(t("المحادثة", "Conversation")) + '"></div>' +
      '<div id="zas-ch" role="group" aria-label="' + esc(t("أسئلة مقترحة", "Suggested questions")) + '">' + CHIPS.map(function (c) { return '<button type="button" data-q="' + esc(c[0]) + '">' + esc(c[EN() ? 1 : 0]) + "</button>"; }).join("") + "</div>" +
      '<form id="zas-f" autocomplete="off"><label class="zas-vh" for="zas-i">' + esc(t("اكتب سؤالك", "Type your question")) + '</label><input id="zas-i" type="text" maxlength="200" inputmode="text" enterkeyhint="send" placeholder="' + esc(t("اكتب سؤالك هنا…", "Type your question…")) + '"><button type="submit">' + esc(t("إرسال", "Send")) + "</button></form>" +
      '<div id="zas-note">' + esc(t("هذا مساعد بحث وإرشاد آلي، وليس ذكاءً اصطناعيًا توليديًا. لا تكتب بيانات شخصية. لا تُحفظ المحادثة ولا تُرسل لأي جهة.", "This is an automated search-and-guide helper, not a generative AI. Don't type personal data. The chat is not saved or sent anywhere.")) + "</div>";
    UI.log = p.querySelector("#zas-log"); UI.inp = p.querySelector("#zas-i");
    if (!relang) msg("a", esc(t("أهلًا! أنا مساعد زاد 🦉. أساعدك في استخدام الموقع والوصول إلى الملفات والألعاب والقصص والمسارات. اسألني أو اختر سؤالًا من الأسفل.", "Hi! I'm Zad Assistant. I help you use the site and find files, games, stories and paths. Ask me or pick a question below.")));
    p.querySelector("#zas-f").addEventListener("submit", function (e) { e.preventDefault(); var v = UI.inp.value; UI.inp.value = ""; ask(v); });
    p.addEventListener("click", function (e) {
      var c = e.target.closest && e.target.closest("button[data-q],button[data-a]"); if (!c) return;
      if (c.dataset.q) ask(c.dataset.q); else if (c.dataset.a === "close") close(true); else if (c.dataset.a === "clear") { UI.log.innerHTML = ""; msg("a", esc(t("تم مسح المحادثة.", "Chat cleared."))); }
    });
  }
  function open() {
    UI.open = true; UI.last = D.activeElement; bottomOffset();
    if (!UI.started) { UI.started = true; build2(false); loadAll(); }
    UI.panel.hidden = false; UI.btn.setAttribute("aria-expanded", "true"); setTimeout(function () { if (UI.inp) UI.inp.focus(); }, 30);
  }
  function close(ret) { UI.open = false; UI.panel.hidden = true; UI.btn.setAttribute("aria-expanded", "false"); if (ret) UI.btn.focus(); }

  window.ZASSIST = { ask: ask, answer: function (q) { return loadAll().then(function () { return answer(q); }); }, open: open, close: close };
  var idle = window.requestIdleCallback ? function (f) { window.requestIdleCallback(f, { timeout: 1500 }); } : function (f) { setTimeout(f, 300); };
  function later() { idle(build); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", later); else later();
})();
