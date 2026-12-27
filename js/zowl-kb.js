/* بومة زاد — معرفة المنصة (المرحلة ٢، 2026-12-27).
   إجابات مكتوبة عن تحدي زاد والإنجازات والحساب، وإخفاء الأقسام المغلقة (js/zsections.js) من ردود البومة.
   كل معلومة هنا من صفحات المنصة المنشورة؛ لا ميزات ولا مواعيد غير مؤكدة. يعمل على جهاز الزائر ولا يرسل شيئًا.
   يُحمَّل من js/zassist.js فقط حين يكون مفتاح المرحلة ٢ مفعّلًا. */
(function () {
  "use strict";
  if (window.ZKB) return;
  var BASE = "/zad-store/";
  try { BASE = new URL(document.currentScript.src).pathname.replace(/js\/zowl-kb\.js$/, ""); } catch (e) { /* */ }

  var GAMES = null;
  function load() {
    return fetch(BASE + "games/catalog.json").then(function (r) { return r.ok ? r.json() : []; })
      .then(function (j) { GAMES = Array.isArray(j) ? j : []; }, function () { GAMES = []; });
  }
  var ready = load();

  /* ---------- الأقسام المغلقة ---------- */
  function closed(href) {
    try {
      var u = new URL(href, location.origin + BASE);
      /* «تعلّم والعب» مغلق للزوار دائمًا (zsections.js) */
      if (/\/learn\/(index\.html)?$/.test(u.pathname)) return true;
      return !!(window.ZOFF && window.ZOFF.url(u.href));
    } catch (e) { return false; }
  }
  var SEC = {
    files: { name: "الملفات التعليمية", href: "learning-files/" },
    library: { name: "المكتبة التعليمية", href: "library/" },
    tests: { name: "الاختبارات والتقييمات", href: "tests/" },
    learn: { name: "تعلّم والعب مع بومة زاد", href: "learn/" }
  };
  var NAVHREF = { library: "library/", files: "learning-files/", games: "free/", paths: "paths/", grades: "grades/", help: "help/", dict: "dict/", learn: "learn/", tests: "tests/" };

  function link(href, label) { return { href: BASE + href, label: label }; }
  var GAMESLINK = function () { return link("games/", "كل الألعاب"); };
  var playChip = { l: "🎮 لعبة", a: "s", v: "game" };

  function closedReply(key) {
    return { mood: "apology", title: SEC[key].name, text: "هذا القسم مغلق حاليًا. تقدر تلعب الألعاب المجانية الآن.", xlinks: [GAMESLINK()], chips: [playChip], src: "site" };
  }

  /* ---------- أسئلة المنصة (النص مطبّع: ا بدل أ، ه بدل ة، ي بدل ى) ---------- */
  function has(n, re) { return re.test(n); }
  var CHANGE = /(?:^|\s)(?:احذف|امسح|غير|عدل|اضف|ضيف|استرجاع|استرداد)(?=\s|$)/;
  var HOW = /(?:كيف|وين|اين|طريقه|ابي|ابغي|اريد|هل|ليش|لماذا|ما |وش|شو|ايش)/;

  function live(n) {
    var create = has(n, /(?:انشي|انشيء|انشاء|اسوي|اعمل|اصنع|اضيف)/) && has(n, /(?:تحدي|مسابقه)/);
    if (create) return { key: "live_create", mood: "explaining", title: "أنشئ مسابقة (متاحة الآن)", text: "أي زائر يقدر ينشئ مسابقة ويصير هو المضيف:", steps: ["افتح «تحدي زاد المباشر» واضغط «أنشئ مسابقة».", "اكتب عنوان المسابقة، واختر: أسئلتك أنت أو أسئلة جاهزة من زاد.", "شارك رمز الغرفة مع المشاركين، ووافق على دخولهم."], xlinks: [link("live/", "افتح تحدي زاد")], src: "site" };
    if (has(n, /(?:تحدي|مسابقه)/) && has(n, /(?:زاد|مباشر|رمز|اشارك|ادخل|انضم|العب|مسابقه|كيف|ما هو|وش)/))
      return { key: "live_join", mood: "explaining", title: "تحدي زاد المباشر (متاح الآن)", text: "للمشاركة تحتاج رمز الغرفة من صاحب المسابقة:", steps: ["افتح «تحدي زاد المباشر» واختر «انضم إلى مسابقة».", "اكتب رمز الغرفة (ستة أرقام).", "اختر شخصيتك واسمك في المسابقة، ولا تكتب اسمك الحقيقي.", "انتظر موافقة صاحب المسابقة ثم أجب عن الأسئلة واجمع النقاط."], xlinks: [link("live/", "افتح تحدي زاد")], note: "وتقدر تنشئ مسابقتك من نفس الصفحة.", src: "site" };
    return null;
  }

  /* ---------- المرحلة ٣: قاعدة المعرفة (جدول owl_kb) ---------- */
  var ROWS = null;
  function useTable(url, key) {
    var ctl = window.AbortController ? new AbortController() : null;
    if (ctl) setTimeout(function () { ctl.abort(); }, 4000);
    var p = fetch(url + "/rest/v1/rpc/owl_kb_public", { method: "POST", headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" }, body: "{}", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { ROWS = Array.isArray(j) ? j : null; }, function () { ROWS = null; /* تبقى الردود المدمجة */ });
    window.ZKB.ready = Promise.all([window.ZKB.ready, p]);
    return window.ZKB.ready;
  }
  var ST = { building: "قيد التطوير", planned: "مخطط لها", stopped: "متوقفة حاليًا" };
  function fromRow(row, n, base) {
    var body = row.teacher && /(?:معلم|معلمه|مدرس|ولي امر|بالتفصيل|تفصيلي)/.test(n) ? row.teacher : row.child;
    var lines = String(body).split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
    var r = { mood: "explaining", title: row.title, text: lines[0] || "", src: "site" };
    if (lines.length > 1) r.steps = lines.slice(1);
    if (ST[row.status]) r.title = row.title.replace(/\s*\(متاح[^)]*\)/, "") + " (" + ST[row.status] + ")";
    if (row.link && row.status !== "planned" && row.status !== "stopped" && !/(^\/|\/\/|:|\.\.)/.test(row.link)) {
      var same = base && base.xlinks && base.xlinks[0] && base.xlinks[0].href === BASE + row.link;
      r.xlinks = same ? base.xlinks : [link(row.link, "افتح الصفحة")];
    }
    if (base) { if (base.note) r.note = base.note; if (base.chips) r.chips = base.chips; }
    r.key = row.key;
    if (row.teacher && body !== row.teacher) r.more = fromRow(row, "بالتفصيل", base);
    return r;
  }
  /* عبارة كتبها المالك: تطابق كلمات كاملة، والأطول تفوز */
  function phraseRow(n) {
    var norm = window.ZFIND && window.ZFIND.norm, best = null, len = 0;
    if (!ROWS || !norm) return null;
    ROWS.forEach(function (row) {
      String(row.keywords || "").split(/[\n,،]+/).forEach(function (k) {
        var t = norm(k).trim();
        if (t.length >= 3 && t.length > len && (" " + n + " ").indexOf(" " + t + " ") >= 0) { best = row; len = t.length; }
      });
    });
    return best;
  }
  function byKey(k) { return ROWS && ROWS.filter(function (x) { return x.key === k; })[0]; }

  function answer(raw, n) {
    if (!n || CHANGE.test(n)) return null;
    var own = phraseRow(n);
    if (own) return fromRow(own, n, null);
    var r = builtin(n);
    var row = r && r.key && byKey(r.key);
    return row ? fromRow(row, n, r) : r;
  }

  function builtin(n) {
    var r;
    if ((r = live(n))) return r;

    var ach = has(n, /(?:انجاز|اوسمه|وسام|نجوم|نجومي|نقاط|نقاطي|رفيق|رفاق)/);
    if (ach && has(n, /(?:لم تظهر|ما تظهر|ما ظهرت|لا تظهر|اختفت|اختفي|ضاعت|ضاع|راحت|انمسحت|ما طلعت|ما تطلع|وين راحت)/))
      return { key: "achievements_missing", mood: "explaining", title: "لماذا لا تظهر إنجازاتي؟", text: "الإنجازات تُحفظ على الجهاز والمتصفح الذي لعبت فيه. جرّب:", steps: ["افتح زاد من نفس الجهاز ونفس المتصفح.", "إذا عندك أكثر من لاعب، تأكد أنك اخترت ملفك.", "إذا مسحت بيانات المتصفح أو كنت في التصفح الخاص، فالتقدم غير المحفوظ في حساب لا يرجع.", "للمزامنة بين الأجهزة: سجّل دخول ولي الأمر من «حفظ التقدّم في حسابي»."], xlinks: [link("games/#ach", "إنجازاتي"), link("games/#more", "حفظ التقدّم")], src: "site" };
    if (ach && has(n, HOW) && !has(n, /(?:تحدي|مسابقه)/))
      return { key: "achievements", mood: "explaining", title: "الإنجازات والنقاط (متاحة الآن)", text: "العب الألعاب لتجمع النجوم والأوسمة، وتشوفها كلها في صفحة «إنجازاتي»، ومعها رفاق زاد وأهدافك الأسبوعية.", xlinks: [link("games/#ach", "إنجازاتي"), GAMESLINK()], src: "site" };

    if (has(n, /(?:تسجيل الدخول|اسجل|سجل دخول|حساب|حفظ التقدم|احفظ تقدم|كلمه المرور|كلمه السر)/))
      return { key: "account", mood: "explaining", title: "الحساب (متاح الآن)", text: "اللعب لا يحتاج حساب. الحساب لولي الأمر فقط إذا أراد أن يظهر تقدم الطفل على كل أجهزته:", steps: ["افتح صفحة الألعاب ثم «حفظ التقدّم في حسابي».", "يكتب ولي الأمر بريده وكلمة المرور هناك."], note: "لا تكتب بريدك أو كلمة المرور هنا في المحادثة.", xlinks: [link("games/#more", "حفظ التقدّم")], src: "site" };

    if (has(n, /(?:جديد|الجديده|اخر التحديثات)/) && has(n, /(?:ميزه|مميزات|المميزات|زاد|المنصه|في)/))
      return { key: "whats_new", mood: "explaining", title: "الجديد في زاد", text: "من المتاح الآن:", steps: ["«أنشئ مسابقة» في تحدي زاد المباشر.", "صفحة «إنجازاتي» للنجوم والأوسمة والأهداف."], xlinks: [link("live/", "تحدي زاد"), link("games/#ach", "إنجازاتي")], src: "site" };
    if (has(n, /(?:قادم|القادمه|مستقبل|تضيفون|متي ينزل|متي يفتح|متي تفتح|قريبا)/))
      return { key: "future", mood: "explaining", text: "ما عندي قائمة معتمدة أو مواعيد للمميزات القادمة، وما أحب أخمّن. أقدر أساعدك في المتاح الآن.", chips: [playChip], src: "site" };

    if (has(n, /(?:صوت)/) && has(n, /(?:ما|لا|مافي|مشكله|ليش|لماذا|ماشي)/))
      return { key: "sound", mood: "explaining", title: "ما أسمع الصوت", text: "جرّب:", steps: ["تأكد أن زر «الصوت» أعلى صفحة الألعاب مفعّل.", "ارفع صوت الجهاز وتأكد أنه غير صامت.", "بعض الأسئلة بلا تسجيل صوتي، فاقرأها مع ولي الأمر."], links: ["help"], src: "general" };
    if (has(n, /(?:ما تفتح|لا تفتح|ما يفتح|ما تشتغل|لا تعمل|ما تعمل|معلقه|علقت|صفحه بيضا)/) && !has(n, /(?:ملف|pdf)/))
      return { key: "game_not_open", mood: "explaining", title: "اللعبة لا تفتح", text: "جرّب:", steps: ["تأكد من الإنترنت.", "حدّث الصفحة مرة.", "إذا استمرت المشكلة أرسل ملاحظة من صفحة المساعدة."], links: ["help"], src: "general" };

    /* الأقسام المغلقة */
    var key = null;
    if (has(n, /(?:تعلم والعب)/)) key = "learn";
    else if (has(n, /(?:مكتبه)/) && !has(n, /(?:معني|يعني)/)) key = "library";
    else if (has(n, /(?:ملفات|ملف تعليمي|عن ملف|اوراق عمل|ورقه عمل|pdf|للطباعه)/) && !has(n, /(?:معني|يعني|الملف الشخصي|ملف الانجاز|ملف انجاز)/)) key = "files";
    else if (has(n, /(?:اختبار|اختبارات)/) && !has(n, /(?:معني|يعني)/)) key = "tests";
    if (key && closed(SEC[key].href)) return closedReply(key);

    /* لعبة بالاسم: «كيف ألعب …؟» */
    /* لا تخطف «اشرح لي الجمع»: لا بد أن يكون السؤال عن اللعب نفسه */
    if (GAMES && has(n, /(?:كيف العب|كيف نلعب|كيف تلعب|طريقه لعب|طريقه اللعب|شرح لعبه|لعبه )/)) {
      var best = null, len = 0;
      var norm = window.ZFIND && window.ZFIND.norm;
      if (norm) GAMES.forEach(function (g) {
        var t = norm(g.t || "");
        if (t.length >= 4 && t.length > len && (" " + n + " ").indexOf(" " + t + " ") >= 0) { best = g; len = t.length; }
      });
      if (best) return { mood: "explaining", title: best.t, text: (best.s ? best.s + ". " : "") + "اضغط «العب الآن» واتبع التعليمات على الشاشة.", note: [best.subj, best.skill, best.age].filter(Boolean).join(" • "), xlinks: [link("games/#g=" + encodeURIComponent(best.id), "▶ العب الآن")], src: "site" };
    }
    return null;
  }

  /* ---------- تنقية أي رد من الأقسام المغلقة ---------- */
  function chipClosed(c) {
    if (!closed(SEC.files.href)) return false;
    return c.a === "fsub" || c.a === "fmore" || (c.a === "s" && c.v === "file");
  }
  function filter(r) {
    if (!r) return r;
    var o = {}; Object.keys(r).forEach(function (k) { o[k] = r[k]; });
    if (o.cards) {
      var had = o.cards.length;
      o.cards = o.cards.filter(function (c) { return !closed(c.href); });
      if (had && !o.cards.length) { o.text = "المحتوى الذي وجدته في قسم مغلق حاليًا. جرّب الألعاب المجانية."; o.chips = [playChip]; o.note = ""; o.findQ = ""; o.total = 0; }
    }
    if (o.xlinks) o.xlinks = o.xlinks.filter(function (x) { return !closed(x.href); });
    if (o.links) o.links = o.links.filter(function (k) { return !NAVHREF[k] || !closed(NAVHREF[k]); });
    if (o.chips) o.chips = o.chips.filter(function (c) { return !chipClosed(c); });
    return o;
  }

  /* إن صار عدد الاختصارات فرديًا بعد إخفاء المغلق، يأخذ الأخير السطر كاملًا */
  var st = document.createElement("style");
  st.textContent = ".zas-sc button:last-child:nth-child(odd){grid-column:1/-1;justify-content:center}";
  document.head.appendChild(st);

  window.ZKB = {
    ready: ready, useTable: useTable, answer: answer, filter: filter, closedReply: closedReply,
    filesClosed: function () { return closed(SEC.files.href); },
    hideShortcut: function (s) { return (s.action === "file" && closed(SEC.files.href)) || (s.action === "link" && !!NAVHREF[s.link] && closed(NAVHREF[s.link])); }
  };
})();
