/* مساعد زاد — مرشد داخل الموقع يبحث في محتوى زاد التعليمية المنشور فعلًا.
   ما هو: محرك بحث وإرشاد يعمل على جهاز الزائر ويعتمد على بيانات الموقع الحالية (ملفات، ألعاب، قصص، أنشطة، اختبارات، مسارات، الأسئلة الشائعة).
   ما ليس هو: ليس نموذج ذكاء اصطناعي توليديًا، ولا يتصل بأي خدمة ذكاء اصطناعي. لا يُرسَل نص المحادثة إلى أي خادم، ولا يُحفظ.
   لا يكتب في قاعدة البيانات ولا يغيّر شيئًا، ولا يخترع محتوى: كل رابط يخرج من بيانات موجودة أو من صفحات الموقع المعروفة. */
/* معاينة بومة زاد الجديدة: ?zas3=1 يفعّلها في هذا الجهاز، ?zas3=0 يلغيها */
(function () { try { var q = location.search; if (/[?&]zas3=1/.test(q)) localStorage.setItem("zad-zas3", "1"); if (/[?&]zas3=0/.test(q)) localStorage.removeItem("zad-zas3"); if (localStorage.getItem("zad-zas3") === "1" && !window.__zasSkip) { window.__zasSkip = 1; var s = document.createElement("script"); s.src = document.currentScript.src.replace(/zassist\.js(\?.*)?$/, "zassist-next.js?v=" + Date.now()); document.head.appendChild(s); } } catch (e) { /* */ } })();
(function () {
  "use strict";
  if (window.ZASSIST || window.__zasSkip) return;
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

  /* ---------- الواجهة (تصميم 2026-12-18: هوية زاد، بلا مساحات فارغة، اختصارات تعمل فعلًا) ---------- */
  var UI = { btn: null, panel: null, log: null, inp: null, send: null, open: false, min: false, started: false, talked: false, ready: "idle", menuOpen: false };
  /* صور المساعد كلها من هنا فقط: لتبديل شخصية البومة يكفي تغيير هذه المسارات */
  var ASSET = {
    fab: BASE + "images/owl/owl-face.webp",     /* زر فتح المساعد العائم */
    hello: BASE + "images/owl/owl-welcome.webp",   /* شاشة الترحيب */
    avatar: BASE + "images/owl/owl-face.webp",  /* بجانب ردود المساعد */
    logo: BASE + "images/logo-zad-s.png"  /* رأس النافذة: شعار زاد الرسمي */
  };
  var LEVELS = [
    ["سنة إلى سنتين", "سنتين"], ["3 سنوات", "3 سنوات"], ["4 سنوات", "4 سنوات"], ["5 سنوات", "5 سنوات"], ["6 سنوات", "6 سنوات"],
    ["الصف الأول", "للصف الأول"], ["الصف الثاني", "للصف الثاني"], ["الصف الثالث", "للصف الثالث"], ["الصف الرابع", "للصف الرابع"]
  ];
  var SUBJECTS = [["اللغة العربية", "عربي"], ["الرياضيات", "رياضيات"], ["اللغة الإنجليزية", "انجليزي"], ["العلوم", "علوم"]];
  /* كل اختصار يفتح سؤالًا قصيرًا، والاختيار يُرسل سؤالًا حقيقيًا إلى محرك البحث نفسه (answer) */
  var SHORT = {
    game: { label: "أريد لعبة مناسبة", ask: "لأي عمر أو صف تريد اللعبة؟", opts: LEVELS, q: function (v) { return "أريد لعبة مناسبة " + v; }, more: [{ href: BASE + "games/", label: "كل الألعاب" }] },
    file: { label: "أريد ملفًا تعليميًا", ask: "لأي عمر أو صف تريد الملف؟", opts: LEVELS, q: function (v) { return "ملفات " + v; }, more: [{ href: BASE + NAV.files.href, label: NAV.files.ar }] },
    learn: { label: "ساعدني في التعلّم", ask: "أنا لا أشرح الدرس بنفسي، لكن أوصلك إلى دروس المادة ومساراتها وأنشطتها المنشورة في زاد. اختر المادة:", opts: SUBJECTS, q: function (v) { return "أنشطة " + v; }, more: [{ href: BASE + NAV.paths.href, label: NAV.paths.ar }] },
    act: { label: "اقترح نشاطًا لطفلي", ask: "كم عمر طفلك أو في أي صف؟", opts: LEVELS, q: function (v) { return "أنشطة مناسبة " + v; }, more: [{ href: BASE + "recommend/#activities", label: "أنشطة مقترحة حسب تقدّم طفلك" }] }
  };
  var ICO = {
    game: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7h10a5 5 0 0 1 4.9 6l-.6 3a2.5 2.5 0 0 1-4.3 1.2L15 15H9l-2 2.2A2.5 2.5 0 0 1 2.7 16l-.6-3A5 5 0 0 1 7 7z"/><path d="M8 10v4M6 12h4"/><circle cx="16" cy="11" r=".6"/><circle cx="18" cy="13" r=".6"/></svg>',
    file: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    learn: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6.5C5.5 5 9 5 12 7c3-2 6.5-2 9-.5V19c-2.5-1.5-6-1.5-9 .5-3-2-6.5-2-9-.5z"/><path d="M12 7v12.5"/></svg>',
    act: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 12L4 4l3 8-3 8z"/><path d="M7 12h7"/></svg>',
    min: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 12h12"/></svg>',
    max: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 14l5-5 5 5"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="5.5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="18.5" r="1.6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>'
  };
  function css() {
    if (D.getElementById("zas-css")) return;
    var z = D.createElement("style"); z.id = "zas-css";
    var P = "#5B2FCC", PD = "#351078", Y = "#FFD34D", F = "Cairo,system-ui,sans-serif";
    z.textContent =
      /* زر الفتح العائم */
      "html #zas-btn{position:fixed;bottom:calc(var(--zas-b,12px) + env(safe-area-inset-bottom,0px));inset-inline-end:12px;z-index:9996;width:50px!important;height:50px!important;border-radius:50%;border:2px solid " + P + ";background:#fff;padding:4px!important;cursor:pointer;box-shadow:0 4px 14px rgba(53,16,120,.28)!important;-webkit-tap-highlight-color:transparent;transition:transform .18s ease,box-shadow .18s ease}" +
      "html #zas-btn:hover{transform:translateY(-2px);box-shadow:0 6px 18px rgba(53,16,120,.34)!important}html #zas-btn img{width:100%;height:100%;display:block;pointer-events:none}" +
      "html #zas-btn .zas-dot{position:absolute;top:-2px;inset-inline-end:-2px;width:14px;height:14px;border-radius:50%;background:" + Y + ";border:2px solid #fff;display:none}html #zas-btn.has-chat .zas-dot{display:block}" +
      "html #zas-btn[aria-expanded=true]{display:none}html:has(body[data-gm=\"1\"]) #zas-btn,html:has(body[data-gm=\"1\"]) #zas-p{display:none}" +
      /* النافذة */
      "#zas-p{position:fixed;inset-inline-end:12px;bottom:calc(var(--zas-b,12px) + env(safe-area-inset-bottom,0px));z-index:9998;width:min(380px,calc(100vw - 24px));max-height:min(600px,calc(var(--zas-vh,100vh) - var(--zas-b,12px) - 84px));display:flex;flex-direction:column;background:#fff;color:#1b1038;border-radius:22px;box-shadow:0 18px 48px rgba(53,16,120,.28),0 2px 6px rgba(53,16,120,.12);overflow:hidden;font:500 15px/1.65 " + F + ";direction:rtl;text-align:right;opacity:1;transform:none;transition:opacity .18s ease,transform .18s ease}" +
      "#zas-p[hidden]{display:none}#zas-p.zas-in{opacity:0;transform:translateY(12px) scale(.98)}" +
      "#zas-p *{box-sizing:border-box}#zas-p button{font-family:" + F + "}" +
      "#zas-p svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
      /* الرأس */
      "#zas-h{position:relative;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 8px;padding-inline-start:12px;background:linear-gradient(135deg," + P + "," + PD + ");color:#fff;flex:none}" +
      "#zas-h .zas-logo{width:40px;height:40px;flex:none;background:#fff;border-radius:12px;display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.15)}#zas-h .zas-logo img{width:30px;height:30px;display:block}" +
      "#zas-h .zas-tt{flex:1;min-width:0}#zas-h h2{margin:0;font:800 17px/1.3 " + F + ";color:#fff}#zas-h .zas-sub{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font:600 12.5px/1.5 " + F + ";color:#EFE8FF}" +
      "#zas-st{display:inline-flex;align-items:center;gap:4px;padding:0 8px;border-radius:999px;background:rgba(255,255,255,.16);font-size:11.5px;color:#fff}#zas-st[hidden]{display:none}#zas-st i{width:7px;height:7px;border-radius:50%;background:" + Y + "}#zas-st.err i{background:#FF8A80}#zas-st.wait i{background:#D7CCF5}" +
      "#zas-h .zas-hb{width:40px;height:40px;flex:none;display:grid;place-items:center;border:0;border-radius:12px;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;padding:0}#zas-h .zas-hb:hover{background:rgba(255,255,255,.26)}" +
      "#zas-h .zas-hb:focus-visible{outline:3px solid " + Y + "!important;outline-offset:1px!important;box-shadow:none!important}" +
      /* قائمة الخيارات */
      "#zas-menu{position:absolute;top:58px;inset-inline-end:96px;z-index:3;min-width:170px;background:#fff;color:#1b1038;border-radius:14px;box-shadow:0 10px 28px rgba(53,16,120,.25);padding:6px;border:1px solid #E6DCFF}#zas-menu[hidden]{display:none}" +
      "#zas-menu button{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:0 12px;border:0;border-radius:10px;background:#fff;color:#1b1038;font:700 14px " + F + ";cursor:pointer;text-align:start}#zas-menu button:hover,#zas-menu button:focus-visible{background:#F3EEFF}#zas-menu button[aria-disabled=true]{color:#9a90b8;cursor:not-allowed}" +
      /* المحادثة */
      "#zas-log{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px 12px 10px;display:flex;flex-direction:column;gap:10px;background:#FAF7FF}" +
      ".zas-m{max-width:88%;padding:9px 13px;border-radius:16px;overflow-wrap:anywhere;font-size:14.5px}.zas-m.u{align-self:flex-end;background:" + P + ";color:#fff;border-end-end-radius:4px}.zas-m.a{background:#fff;color:#1b1038;border:1px solid #E6DCFF;border-end-start-radius:4px;box-shadow:0 1px 2px rgba(53,16,120,.06)}" +
      ".zas-row{display:flex;align-items:flex-end;gap:8px;align-self:flex-start;max-width:94%}.zas-row .zas-m{max-width:none;flex:1;min-width:0}.zas-row .zas-av{width:30px;height:30px;flex:none;border-radius:50%;background:#fff;border:1px solid #E6DCFF;padding:2px}" +
      ".zas-m b.q{display:block;color:#4a22a8;margin-bottom:2px}.zas-src{display:block;margin-top:6px;font-size:11.5px;color:#5d527c}" +
      ".zas-g{margin:8px 0 2px;font-weight:800;font-size:12.5px;color:#4a22a8}.zas-c{display:block;margin:5px 0;padding:8px 10px;border:1px solid #E0D4FB;border-radius:12px;text-decoration:none;color:#1b1038;background:#F7F3FF;min-height:44px}.zas-c:hover{background:#EEE6FF}.zas-c b{display:block;color:#3b1a8f;font-size:13.5px;line-height:1.45}.zas-c span{font-size:11.5px;color:#5d527c}" +
      ".zas-l{display:inline-flex;align-items:center;margin:6px 0 0 4px;padding:0 12px;min-height:36px;border-radius:999px;border:1.5px solid " + P + ";color:" + P + ";background:#fff;text-decoration:none;font-weight:700;font-size:12.5px}.zas-l:hover{background:#F3EEFF}" +
      /* شاشة البداية */
      ".zas-hi{display:flex;align-items:center;gap:10px;padding:4px 2px 0}.zas-hi img{width:52px;height:52px;flex:none}.zas-hi p{margin:0;padding:10px 13px;background:#fff;border:1px solid #E6DCFF;border-radius:16px;border-end-start-radius:4px;font:700 14.5px/1.6 " + F + ";color:#1b1038}" +
      ".zas-sc{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0}.zas-sc button{display:flex;align-items:center;gap:8px;min-height:52px;padding:8px 10px;border:1px solid #E0D4FB;border-radius:14px;background:#fff;color:#2a1260;font:700 13px/1.35 " + F + ";cursor:pointer;text-align:start;box-shadow:0 1px 2px rgba(53,16,120,.06);transition:background .15s,border-color .15s}" +
      ".zas-sc button:hover{background:#F6F1FF;border-color:" + P + "}.zas-sc .zi{width:32px;height:32px;flex:none;display:grid;place-items:center;border-radius:10px;background:#F1EBFF;color:" + P + "}.zas-sc .zi svg{width:18px;height:18px}.zas-sc button:nth-child(2) .zi,.zas-sc button:nth-child(4) .zi{background:#FFF6D6;color:#9A6A00}" +
      /* اختيارات سريعة داخل الرد */
      ".zas-q{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.zas-q button{min-height:36px;padding:0 12px;border-radius:999px;border:1.5px solid " + P + ";background:#fff;color:#4a22a8;font:700 12.5px " + F + ";cursor:pointer}.zas-q button:hover{background:#F3EEFF}.zas-q button[disabled]{opacity:.55;cursor:default}" +
      /* مؤشر الكتابة */
      ".zas-ty{display:inline-flex;gap:4px;align-items:center;height:18px}.zas-ty i{width:7px;height:7px;border-radius:50%;background:#9B84E0;animation:zasb 1s infinite ease-in-out}.zas-ty i:nth-child(2){animation-delay:.15s}.zas-ty i:nth-child(3){animation-delay:.3s}@keyframes zasb{0%,80%,100%{opacity:.35;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}" +
      /* شريط الاختصارات بعد بدء المحادثة */
      "#zas-ch{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:8px 12px 0;background:#fff;flex:none}#zas-ch::-webkit-scrollbar{display:none}#zas-ch[hidden]{display:none}#zas-ch button{flex:none;display:inline-flex;align-items:center;gap:5px;min-height:34px;padding:0 10px;border-radius:999px;border:1px solid #E0D4FB;background:#F7F3FF;color:#4a22a8;font:700 12px " + F + ";cursor:pointer;white-space:nowrap}#zas-ch button svg{width:15px;height:15px}#zas-ch button:hover{border-color:" + P + "}" +
      /* مربع الكتابة */
      "#zas-f{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#fff;flex:none;border-top:1px solid #F0EAFF}#zas-f input{flex:1;min-width:0;height:46px;border:1.5px solid #D9CCF7;border-radius:14px;padding:0 14px;font:500 16px " + F + ";color:#1b1038;background:#FBF9FF;outline:none}#zas-f input:focus{border-color:" + P + ";background:#fff;box-shadow:0 0 0 3px rgba(91,47,204,.15)}" +
      "#zas-f input::placeholder{color:#7d72a0}#zas-f button{width:46px;height:46px;flex:none;display:grid;place-items:center;border-radius:14px;border:0;background:" + P + ";color:#fff;cursor:pointer;padding:0}#zas-f button svg{width:20px;height:20px;transform:scaleX(-1)}#zas-f button[aria-disabled=true]{background:#CFC3EE;cursor:default}" +
      "#zas-note{font-size:11px;line-height:1.5;color:#5d527c;padding:0 14px 8px;background:#fff;flex:none}" +
      /* تأكيد المسح */
      "#zas-cf{position:absolute;inset:0;z-index:4;display:grid;place-items:center;background:rgba(27,16,56,.42);padding:16px}#zas-cf[hidden]{display:none}#zas-cf .bx{width:100%;max-width:300px;background:#fff;border-radius:18px;padding:16px;text-align:center;box-shadow:0 12px 32px rgba(0,0,0,.25)}#zas-cf h3{margin:0 0 4px;font:800 16px " + F + ";color:" + PD + "}#zas-cf p{margin:0 0 12px;font-size:13px;color:#4a3f6b}" +
      "#zas-cf .bt{display:flex;gap:8px}#zas-cf .bt button{flex:1;min-height:44px;border-radius:12px;font:700 14px " + F + ";cursor:pointer}#zas-cf .ok{background:" + P + ";color:#fff;border:0}#zas-cf .no{background:#fff;color:" + P + ";border:1.5px solid " + P + "}" +
      /* التصغير: يبقى الرأس فقط، والمحادثة محفوظة */
      "#zas-p.zas-min{max-height:none;width:min(280px,calc(100vw - 24px))}#zas-p.zas-min [data-a=menu],#zas-p.zas-min .zas-sub>span:first-child,#zas-p.zas-min #zas-menu{display:none}#zas-p.zas-min #zas-log,#zas-p.zas-min #zas-ch,#zas-p.zas-min #zas-f,#zas-p.zas-min #zas-note,#zas-p.zas-min .zas-more{display:none}#zas-p.zas-min #zas-h{cursor:pointer}" +
      ".zas-vh{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;padding:0}" +
      /* الجوال: النافذة بعرض الشاشة تقريبًا وفوق الشريط السفلي؛ ومع لوحة المفاتيح ترتفع فوقها */
      "@media(max-width:560px){#zas-p:not(.zas-min){inset-inline:8px;width:auto;border-radius:20px;max-height:calc(var(--zas-vh,100vh) - var(--zas-b,12px) - 72px)}#zas-menu{inset-inline-end:92px}}" +
      "html.zas-kb #zas-p:not(.zas-min){bottom:calc(var(--zas-kb,0px) + 8px);max-height:calc(var(--zas-vh,100vh) - 16px)}" +
      "@media(prefers-reduced-motion:reduce){#zas-p,html #zas-btn{transition:none}.zas-ty i{animation:none}}@media print{#zas-btn,#zas-p{display:none!important}}";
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
  function msg(cls, html) {
    var d = D.createElement("div"); d.className = "zas-m " + cls; d.innerHTML = html;
    if (cls === "a") { var row = D.createElement("div"); row.className = "zas-row"; row.innerHTML = '<img class="zas-av" src="' + esc(ASSET.avatar) + '" alt="">'; row.appendChild(d); UI.log.appendChild(row); }
    else UI.log.appendChild(d);
    scrollEnd(); return d;
  }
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
    return loadAll().then(function () { status(S.loadErr || !Z ? "err" : "ok"); });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function typing() { return msg("a", '<span class="zas-ty" aria-label="يكتب…"><i></i><i></i><i></i></span>'); }
  function begin() {
    if (UI.talked) return;
    UI.talked = true;
    var sc = UI.log.querySelector(".zas-sc"); if (sc) sc.remove();
    UI.panel.querySelector("#zas-ch").hidden = false;
    UI.btn.classList.add("has-chat");
  }
  async function ask(text, shown) {
    text = String(text || "").trim(); if (!text) return;
    if (!UI.started) open();
    if (text.length > 200) text = text.slice(0, 200);
    begin();
    msg("u", esc(PERSONAL.test(text) ? t("(تم إخفاء رسالتك لأنها قد تحتوي بيانات شخصية)", "(message hidden: it may contain personal data)") : (shown || text)));
    var w = typing(), t0 = Date.now();
    await startLoad();
    var r;
    if (S.loadErr || !Z) r = { text: t("تعذّر الوصول إلى بيانات الموقع الآن، فلا أستطيع الإجابة بدقة. تأكد من الاتصال بالإنترنت ثم حدّث الصفحة، أو استخدم صفحة البحث.", "I can't reach the site's data right now. Check your connection and refresh, or use the search page."), links: ["find"], src: "none" };
    else { try { r = answer(text); } catch (e) { r = notFound(); } }
    var dt = Date.now() - t0; if (dt < 350) await wait(350 - dt);
    w.innerHTML = render(r);
    w.setAttribute("role", "status");
    /* نُظهر بداية الرد (لا نهايته) كي يقرأ الطفل الجواب من أوله */
    var row = w.parentNode; UI.log.scrollTop = Math.max(0, row.offsetTop - UI.log.offsetTop - 60);
    return r;
  }
  /* اختصار: سؤال قصير بخيارات، وكل خيار يرسل سؤالًا حقيقيًا */
  function shortcut(k) {
    var s = SHORT[k]; if (!s) return;
    begin();
    msg("u", esc(s.label));
    var h = esc(s.ask) + '<div class="zas-q" role="group" aria-label="' + esc(s.ask) + '">' + s.opts.map(function (o) { return '<button type="button" data-k="' + k + '" data-v="' + esc(o[1]) + '">' + esc(o[0]) + "</button>"; }).join("") + "</div>";
    h += "<div>" + s.more.map(function (x) { return '<a class="zas-l" href="' + esc(x.href) + '">' + esc(x.label) + "</a>"; }).join("") + "</div>";
    var d = msg("a", h);
    startLoad();
    var f = d.querySelector(".zas-q button"); if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }, 30);
  }
  function chosen(b) {
    var k = b.getAttribute("data-k"), v = b.getAttribute("data-v"), s = SHORT[k]; if (!s) return;
    var g = b.parentNode; [].forEach.call(g.querySelectorAll("button"), function (x) { x.disabled = true; });
    ask(s.q(v), b.textContent).then(function () { if (!matchMedia("(pointer:coarse)").matches && UI.inp) UI.inp.focus(); });
  }
  function paint() {
    if (!UI.btn) return;
    UI.btn.setAttribute("aria-label", "افتح مساعد زاد"); UI.btn.title = "مساعد زاد";
  }
  function build() {
    if (UI.btn || !D.body) return;
    css();
    var b = D.createElement("button"); b.type = "button"; b.id = "zas-btn"; b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "zas-p"); b.setAttribute("data-zl-skip", ""); b.setAttribute("data-za-skip", "");
    b.innerHTML = '<img src="' + esc(ASSET.fab) + '" alt="" width="40" height="40"><span class="zas-dot" aria-hidden="true"></span>';
    var p = D.createElement("section"); p.id = "zas-p"; p.hidden = true; p.setAttribute("role", "dialog"); p.setAttribute("aria-labelledby", "zas-t"); p.setAttribute("lang", "ar"); p.setAttribute("dir", "rtl"); p.setAttribute("data-zl-skip", ""); p.setAttribute("data-za-skip", "");
    UI.btn = b; UI.panel = p;
    H.appendChild(b); H.appendChild(p);
    b.addEventListener("click", function () { open(); });
    D.addEventListener("keydown", function (e) {
      if (!UI.open) return;
      if (e.key === "Escape") {
        e.preventDefault();
        if (!p.querySelector("#zas-cf").hidden) return confirmClear(false);
        if (UI.menuOpen) return menu(false, true);
        return close(true);
      }
      if (e.key === "Tab" && p.contains(D.activeElement)) {
        var scope = !p.querySelector("#zas-cf").hidden ? p.querySelector("#zas-cf") : p;
        var f = [].filter.call(scope.querySelectorAll("button:not([disabled]),a[href],input"), function (x) { return x.offsetParent !== null; }); if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    D.addEventListener("pointerdown", function (e) { if (UI.menuOpen && !e.target.closest("#zas-menu,[data-a=menu]")) menu(false); });
    paint();
    bottomOffset(); addEventListener("resize", function () { bottomOffset(); vv(); }); try { new MutationObserver(function () { clearTimeout(UI.bt); UI.bt = setTimeout(bottomOffset, 120); }).observe(D.body, { childList: true }); } catch (e) { /* */ } setTimeout(bottomOffset, 800); setTimeout(bottomOffset, 2500);
    if (window.visualViewport) { visualViewport.addEventListener("resize", vv); visualViewport.addEventListener("scroll", vv); }
    vv();
  }
  function build2() {
    var p = UI.panel;
    p.innerHTML =
      '<div id="zas-h"><span class="zas-logo"><img src="' + esc(ASSET.logo) + '" alt="شعار زاد" width="30" height="30"></span>' +
      '<div class="zas-tt"><h2 id="zas-t">مساعد زاد</h2><div class="zas-sub"><span>رفيقك في رحلة التعلّم</span><span id="zas-st" role="status" hidden></span></div></div>' +
      '<button type="button" class="zas-hb" data-a="menu" aria-haspopup="menu" aria-expanded="false" aria-controls="zas-menu" aria-label="خيارات" title="خيارات">' + ICO.more + "</button>" +
      '<button type="button" class="zas-hb" data-a="min" aria-label="تصغير المساعد" title="تصغير">' + ICO.min + "</button>" +
      '<button type="button" class="zas-hb" data-a="close" aria-label="إغلاق المساعد" title="إغلاق">' + ICO.x + "</button>" +
      '<div id="zas-menu" role="menu" hidden><button type="button" role="menuitem" data-a="clear">' + ICO.trash + "مسح المحادثة</button></div></div>" +
      '<div id="zas-log" role="log" aria-live="polite" aria-label="المحادثة">' +
      '<div class="zas-hi"><img src="' + esc(ASSET.hello) + '" alt="" width="52" height="52"><p>أهلًا بك! أنا مساعد زاد، كيف أساعدك اليوم؟</p></div>' + shortcutsGrid() + "</div>" +
      '<div id="zas-ch" role="group" aria-label="اختصارات" hidden>' + Object.keys(SHORT).map(function (k) { return '<button type="button" data-s="' + k + '">' + ICO[k] + esc(SHORT[k].label) + "</button>"; }).join("") + "</div>" +
      '<form id="zas-f" autocomplete="off" novalidate><label class="zas-vh" for="zas-i">اكتب سؤالك</label><input id="zas-i" type="text" maxlength="200" inputmode="text" enterkeyhint="send" placeholder="اكتب سؤالك هنا…"><button type="submit" aria-label="إرسال" title="إرسال" aria-disabled="true">' + ICO.send + "</button></form>" +
      '<div id="zas-note">لا تكتب اسمك أو رقمك أو عنوانك. المحادثة لا تُحفظ ولا تُرسل لأي جهة.</div>' +
      '<div id="zas-cf" role="alertdialog" aria-modal="true" aria-labelledby="zas-cft" aria-describedby="zas-cfd" hidden><div class="bx"><h3 id="zas-cft">مسح المحادثة؟</h3><p id="zas-cfd">ستُحذف كل الرسائل من هذه النافذة.</p><div class="bt"><button type="button" class="ok" data-a="clear-ok">مسح</button><button type="button" class="no" data-a="clear-no">إلغاء</button></div></div></div>';
    UI.log = p.querySelector("#zas-log"); UI.inp = p.querySelector("#zas-i"); UI.send = p.querySelector("#zas-f button");
    var sync = function () { UI.send.setAttribute("aria-disabled", UI.inp.value.trim() ? "false" : "true"); };
    UI.inp.addEventListener("input", sync);
    UI.inp.addEventListener("focus", function () { setTimeout(function () { vv(); scrollEnd(); }, 300); });
    p.querySelector("#zas-f").addEventListener("submit", function (e) { e.preventDefault(); var v = UI.inp.value.trim(); if (!v) { UI.inp.focus(); return; } UI.inp.value = ""; sync(); ask(v); });
    p.addEventListener("click", function (e) {
      var c = e.target.closest && e.target.closest("button");
      if (!c) { if (UI.min && e.target.closest("#zas-h")) restore(); return; }
      var a = c.getAttribute("data-a");
      if (c.hasAttribute("data-s")) return shortcut(c.getAttribute("data-s"));
      if (c.hasAttribute("data-k")) return chosen(c);
      if (a === "close") return close(true);
      if (a === "min") return UI.min ? restore() : minimize();
      if (a === "menu") return menu(!UI.menuOpen, true);
      if (a === "clear") { if (c.getAttribute("aria-disabled") === "true") return; menu(false); return confirmClear(true); }
      if (a === "clear-ok") return clearChat();
      if (a === "clear-no") return confirmClear(false);
    });
  }
  function shortcutsGrid() { return '<div class="zas-sc" role="group" aria-label="اختصارات">' + Object.keys(SHORT).map(function (k) { return '<button type="button" data-s="' + k + '"><span class="zi">' + ICO[k] + "</span>" + esc(SHORT[k].label) + "</button>"; }).join("") + "</div>"; }
  function menu(on, focus) {
    var m = UI.panel.querySelector("#zas-menu"), mb = UI.panel.querySelector("[data-a=menu]"), cb = m.querySelector("[data-a=clear]");
    UI.menuOpen = !!on; m.hidden = !on; mb.setAttribute("aria-expanded", on ? "true" : "false");
    cb.setAttribute("aria-disabled", UI.talked ? "false" : "true");
    if (on && focus) cb.focus(); else if (!on && focus) mb.focus();
  }
  function confirmClear(on) {
    var cf = UI.panel.querySelector("#zas-cf"); cf.hidden = !on;
    if (on) cf.querySelector(".no").focus(); else { var mb = UI.panel.querySelector("[data-a=menu]"); if (mb) mb.focus(); }
  }
  function clearChat() {
    UI.panel.querySelector("#zas-cf").hidden = true;
    UI.talked = false; UI.btn.classList.remove("has-chat");
    UI.log.innerHTML = '<div class="zas-hi"><img src="' + esc(ASSET.hello) + '" alt="" width="52" height="52"><p>تم مسح المحادثة. كيف أساعدك؟</p></div>' + shortcutsGrid();
    UI.panel.querySelector("#zas-ch").hidden = true;
    UI.log.scrollTop = 0;
    if (UI.inp) UI.inp.focus();
  }
  function show() {
    var p = UI.panel;
    p.hidden = false; p.classList.add("zas-in");
    requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.remove("zas-in"); }); });
  }
  function open() {
    if (!UI.btn) build();
    UI.last = D.activeElement && D.activeElement !== D.body ? D.activeElement : UI.btn;
    bottomOffset(); vv();
    if (!UI.started) { UI.started = true; build2(); startLoad(); }
    if (UI.min) { restore(); return; }
    UI.open = true; show(); UI.btn.setAttribute("aria-expanded", "true");
    setTimeout(function () { var f = !UI.talked && matchMedia("(pointer:coarse)").matches ? UI.panel.querySelector(".zas-sc button") : UI.inp; if (f) f.focus(); scrollEnd(); }, 40);
  }
  function minimize() {
    UI.min = true; menu(false); UI.panel.classList.add("zas-min");
    var mb = UI.panel.querySelector("[data-a=min]"); mb.innerHTML = ICO.max; mb.setAttribute("aria-label", "تكبير المساعد"); mb.title = "تكبير"; mb.focus();
    H.classList.remove("zas-kb");
  }
  function restore() {
    UI.min = false; UI.open = true; UI.panel.classList.remove("zas-min"); UI.panel.hidden = false; UI.btn.setAttribute("aria-expanded", "true");
    var mb = UI.panel.querySelector("[data-a=min]"); mb.innerHTML = ICO.min; mb.setAttribute("aria-label", "تصغير المساعد"); mb.title = "تصغير";
    scrollEnd(); setTimeout(function () { if (UI.inp) UI.inp.focus(); }, 40);
  }
  function close(ret) {
    if (!UI.panel) return;
    UI.open = false; UI.min = false; UI.menuOpen = false;
    UI.panel.classList.remove("zas-min"); UI.panel.hidden = true; UI.btn.setAttribute("aria-expanded", "false"); H.classList.remove("zas-kb");
    var m = UI.panel.querySelector("#zas-menu"); if (m) m.hidden = true;
    var mb = UI.panel.querySelector("[data-a=min]"); if (mb) { mb.innerHTML = ICO.min; mb.setAttribute("aria-label", "تصغير المساعد"); mb.title = "تصغير"; }
    if (ret) UI.btn.focus();
  }

  window.ZASSIST = { ask: function (q) { return ask(q); }, answer: function (q) { return loadAll().then(function () { return answer(q); }); }, open: open, close: close, minimize: function () { if (UI.open) minimize(); }, shortcut: function (k) { if (!UI.open) open(); shortcut(k); } };
  var idle = window.requestIdleCallback ? function (f) { window.requestIdleCallback(f, { timeout: 1500 }); } : function (f) { setTimeout(f, 300); };
  function later() { idle(build); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", later); else later();
})();
