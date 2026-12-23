/* أوسمة زاد (الإصدار الثاني). منشورة للزوار. لإطفائها في متصفح واحد: games/?zb=0 ، وإعادتها: ?zb=1
   التعريفات الافتراضية هنا، وجدول game_badges (إن وُجد) يعدّلها. لا يُحذف أي وسام سابق:
   أول تشغيل على الجهاز يثبّت كل ما كان مكتسباً بالشروط القديمة، ثم تسري الشروط الجديدة فقط. */
(function () {
  "use strict";
  var GROUPS = [["learn", "أوسمة التعلم"], ["excel", "أوسمة التميز"], ["explore", "أوسمة الاستكشاف"], ["streak", "أوسمة الاستمرارية"], ["quest", "التحديات والمغامرات"]];
  var LEVELS = { easy: "سهل", medium: "متدرّج", rare: "نادر" };
  /* [المعرّف، الاسم، الوصف، المجموعة، المستوى، الرسمة، الشرط، الأوسمة القديمة المدمجة] */
  var RAW = [
    ["first", "البداية", "أكمل لعبتك الأولى", "learn", "easy", "1f331", { t: "games", n: 1 }, ["first"]],
    ["letters", "صديق الحروف", "أكمل 3 ألعاب حروف وكلمات", "learn", "easy", "u_letters", { t: "games", n: 3, path: "let" }, ["sbl", "k5abc", "k5wrd"]],
    ["numbers", "صديق الأرقام", "أكمل 3 ألعاب أرقام وحساب", "learn", "easy", "i_numbers", { t: "games", n: 3, path: "num" }, ["sbn", "k5num", "k5calc", "k6math"]],
    ["memory", "ذاكرة قوية", "أكمل 3 ألعاب ذاكرة", "learn", "medium", "1f9e0", { t: "games", n: 3, re: "(^|_)(mem\\d?|gone|cup|where\\d?|pmatch|simon|sndmem)$", cats: ["a5:memory", "a6:memory"] }, ["sbm", "k6mem"]],
    ["think", "حلّال الألغاز", "أكمل 4 ألعاب تفكير وألغاز وتركيز", "learn", "medium", "1f9e9", { t: "games", n: 4, re: "(^|_)(peek|hidden|diff|simon|watch)$", cats: ["a5:think", "a6:puzzles"] }, ["sbf", "k5thk", "k6puz"]],
    ["science", "العالِم الصغير", "أكمل 3 ألعاب علوم", "learn", "medium", "1f52c", { t: "games", n: 3, cats: ["a5:science", "a6:science"] }, ["k5sci", "k6sci"]],
    ["shapes", "مكتشف الأشكال", "أكمل لعبتي أشكال", "learn", "easy", "1f4cf", { t: "games", n: 2, re: "shp|shape|shreal|^k6_(build|sort|tap)$" }, ["sbs"]],
    ["life", "صديق الأخلاق", "أكمل 3 ألعاب سلوك ونظافة وحياة يومية", "learn", "medium", "1f468-1f469-1f467", { t: "games", n: 3, ids: ["k6_g1beh", "k6_g1coop", "k6_g1wash"], cats: ["a5:life"] }, ["k5life", "g1life"]],
    ["nature", "صديق البيئة والحيوان", "أكمل 4 ألعاب عن البيئة والحيوانات", "learn", "medium", "1f333", { t: "games", n: 4, cats: ["a5:env", "a5:animals", "a6:animals"] }, ["k5env", "k6ani"]],
    ["art", "فنان زاد", "أكمل 3 ألعاب تلوين وإبداع", "learn", "medium", "1f3a8", { t: "games", n: 3, cats: ["a5:art", "a6:art"] }, ["k5art"]],

    ["tri", "ثلاث نجوم", "احصل على 3 نجوم في لعبة", "excel", "easy", "i_star", { t: "tri" }, ["tri"]],
    ["improve", "أتحسّن", "أعد لعبة وحقّق نجوماً أكثر من قبل", "excel", "easy", "1f4aa", { t: "improve" }, []],
    ["persist", "لا أستسلم", "تدرّب على اللعبة نفسها 3 مرات", "excel", "easy", "1f43e", { t: "replay", n: 3 }, []],
    ["stars", "جامع النجوم", "اجمع 30 نجمة", "excel", "medium", "1f308", { t: "stars", n: 30 }, ["s30", "s100"]],
    ["levels", "مستوى كامل", "أكمل تعلّم وتدريب وتحدّي في لعبة واحدة", "excel", "medium", "i_blocks", { t: "levels" }, ["lvl"]],
    ["chal3", "بطل التحدّي", "احصل على 3 نجوم في مستوى «تحدّي»", "excel", "rare", "1f3c6", { t: "levelstars", l: 3, s: 3 }, ["k5ch"]],
    ["mastery", "بطل الإتقان", "اجتز مستوى «إتقان» بنجمتين", "excel", "rare", "1f451", { t: "levelstars", l: 4, s: 2 }, ["g1mast"]],
    ["section", "متقن القسم", "احصل على 3 نجوم في كل ألعاب قسم", "excel", "rare", "i_books", { t: "section" }, ["cat"]],

    ["active", "لاعب نشيط", "أكمل 5 ألعاب مختلفة", "explore", "easy", "1f3ae", { t: "games", n: 5 }, ["p5", "p10", "goal", "t5", "t15"]],
    ["explorer", "المستكشف الصغير", "جرّب 4 أنواع مختلفة من الألعاب", "explore", "medium", "1f50d", { t: "types", n: 4 }, ["sbx"]],
    ["zone", "مستكشف العالم", "أكمل كل ألعاب منطقة في العالم", "explore", "rare", "1f5fa", { t: "zone" }, ["zone"]],
    ["real", "مستكشف الواقع", "أنجز نشاطاً خارج الشاشة", "explore", "easy", "1f9ed", { t: "real", n: 1 }, ["real"]],
    ["move", "بطل الحركة", "أكمل 3 ألعاب حركة", "explore", "medium", "1f3c3", { t: "games", n: 3, cats: ["a6:move"] }, ["k6move"], "stopped"],

    ["streak3", "ثلاثة أيام", (function(){try{return /[?&]zret=1/.test(location.search)||(sessionStorage.getItem("zret")==="1"&&!/[?&]zret=0/.test(location.search))}catch(e){return false}})()?"العب في 3 أيام مختلفة":"العب 3 أيام متتالية", "streak", "medium", "1f525", { t: "streak", n: 3 }, ["st3"]],
    ["days5", "متعلّم مواظب", "تعلّم في 5 أيام مختلفة", "streak", "easy", "1f4c5", { t: "days", n: 5 }, ["sba"]],
    ["week", "نجم الأسبوع", "أنجز تحدّي الأسبوع", "streak", "medium", "1f5d3", { t: "week", n: 1 }, ["wk"]],

    ["daily", "التحدي اليومي", "أنجز التحدي اليومي", "quest", "easy", "1f3af", { t: "daily", n: 1 }, ["day"]],
    ["weekly", "متحدٍّ صغير", "أكمل كل تحدّيات أسبوع (للصفوف)", "quest", "medium", "1f3c5", { t: "weekly" }, ["sbc"]],
    ["adventure", "مغامر زاد", "أنهِ مغامرة تعليمية", "quest", "medium", "i_castle", { t: "adventure", n: 1 }, ["adv"]],
    ["path", "أكملت مساراً", "أكمل كل ألعاب مسار تعليمي", "quest", "rare", "1f511", { t: "path" }, ["sbp"]],
    ["newsets", "فاتح المغامرات", "أكمل مجموعة المغامرات الخمس لمرحلتك", "quest", "rare", "1f680", { t: "old", n: 1, keys: ["k6new", "g1new", "g2new", "g4new"] }, ["k6new", "g1new", "g2new", "g4new"]],
    ["genius", "تاج العباقرة", "أنجز 3 من تحدّيات الصف الرابع الكبرى", "quest", "rare", "1f4a1", { t: "old", n: 3, keys: ["g4ngenius", "g4ndetective", "g4nlab", "g4ncity", "g4ndata"] }, ["g4ngenius", "g4ndetective", "g4nlab", "g4ncity", "g4ndata"]],
    ["halfway", "نصف الطريق", "أكمل نصف ألعاب مرحلتك", "quest", "medium", "i_target", { t: "stage", f: 0.5 }, ["half"]],
    ["champion", "بطل المرحلة", "أكمل كل ألعاب مرحلتك", "quest", "rare", "1f981", { t: "stage", f: 1 }, ["all"]]
  ];
  var DEFS = RAW.map(function (r, i) { return { key: r[0], title: r[1], descr: r[2], grp: r[3], level: r[4], art: r[5], rule: r[6], legacy: r[7], status: r[8] || "active", sort: (i + 1) * 10 }; });

  var on = true;
  try {
    var q = location.search;
    if (/[?&]zb=1/.test(q)) sessionStorage.removeItem("zb");
    if (/[?&]zb=0/.test(q)) sessionStorage.setItem("zb", "0");
    on = sessionStorage.getItem("zb") !== "0";
  } catch (e) { /* */ }

  /* دمج «شارات الأقسام» و«شارات الأنشطة» في «أوسمتي». منشور للزوار. للعرض السابق في متصفح واحد: games/?zm=0 ، وإعادته: ?zm=1 */
  var MERGE = true;
  var merge = MERGE;
  try {
    var qm = location.search.match(/[?&]zm=([01])/);
    if (qm) sessionStorage.setItem("zm", qm[1]);
    var vm = sessionStorage.getItem("zm");
    if (vm !== null) merge = vm === "1";
  } catch (e) { /* */ }
  merge = merge && on;

  /* أوسمة التحديات تتوزع على المجموعات الأربع (بلا تغيير في قاعدة البيانات) */
  var REMAP = { daily: "streak", weekly: "streak", adventure: "explore", newsets: "explore", path: "excel", genius: "excel", halfway: "excel", champion: "excel" };
  /* وسام واحد لكل اسم قسم مهما تعددت المراحل: [المعرّف، الاسم، المجموعة، الرسمة، أقسام "مرحلة:قسم"] */
  var SECS = [
    ["letters", "بطل الحروف والكلمات", "learn", "i_book", "a3:letters a4:letters a5:letters a6:letters"],
    ["nums", "بطل الأعداد", "learn", "u_nums", "a3:nums a4:nums a5:nums a6:math g1:math g2:math g3:math g4:math"],
    ["arabic", "بطل اللغة العربية", "learn", "u_abc", "g1:arabic g2:arabic g3:arabic g4:arabic"],
    ["read", "بطل القراءة", "learn", "1f4d6", "a6:read"],
    ["write", "بطل الكتابة", "learn", "270f", "a6:write"],
    ["science", "بطل العلوم", "learn", "i_microscope", "a5:science a6:science g1:science g2:science g3:science g4:science"],
    ["colors", "بطل الألوان", "learn", "1f58c", "a2:colors a3:colors a4:colors"],
    ["shapes", "بطل الأشكال", "learn", "i_ruler", "a2:shapes a3:shapes a4:shapes a5:shapes a6:shapes g1:shapes g2:shapes g3:shapes g4:shapes"],
    ["compare", "بطل المقارنة", "learn", "2696", "a4:compare"],
    ["animals", "بطل الحيوانات", "learn", "1f98a", "a2:farm a2:sounds a3:animals a4:animals a5:animals a6:animals g1:animals g2:animals g3:animals g4:animals"],
    ["fruits", "بطل الفواكه والخضروات", "learn", "1f34e", "a2:fruits a3:fruits a4:fruits"],
    ["nature", "بطل البيئة", "learn", "1f33f", "a4:nature a5:env a6:env g1:env g2:env g3:env g4:env"],
    ["weather", "بطل الطقس والفصول", "learn", "26c8", "a3:weather a4:weather a5:weather a6:weather g1:weather g2:weather g3:weather g4:weather"],
    ["trans", "بطل وسائل النقل", "learn", "1f68c", "a3:trans a4:trans"],
    ["home", "بطل الأشياء من حولي", "learn", "i_home", "a2:home a3:home a4:home a4:clothes"],
    ["body", "بطل جسمي وحواسي", "learn", "1f590", "a3:body a4:body"],
    ["jobs", "بطل المهن", "learn", "1f9f0", "a4:jobs a5:jobs a6:jobs"],
    ["life", "بطل مهارات الحياة", "learn", "1f9fc", "a5:life a6:life g1:life g2:life g3:life g4:life"],
    ["time", "بطل الوقت", "learn", "23f0", "g1:time g2:time g3:time g4:time"],
    ["memory", "بطل الذاكرة", "excel", "i_puzzle", "a3:memory a4:memory a5:memory a6:memory g1:memory g2:memory g3:memory g4:memory"],
    ["think", "بطل التفكير", "excel", "i_bulb", "a5:think a6:puzzles g1:think g2:think g3:think g4:think"],
    ["order", "بطل الترتيب والمطابقة", "excel", "1f9fa", "a2:size a2:match a3:match a3:odd a3:order a4:class a4:order a6:match"],
    ["art", "بطل الإبداع", "explore", "i_palette", "a4:art a5:art a6:art g1:art g2:art g3:art g4:art"],
    ["maze", "بطل المتاهات", "explore", "i_map", "a4:maze a5:maze a6:maze g1:maze g2:maze g3:maze g4:maze"],
    ["ready", "مستعد للمدرسة", "explore", "1f392", "a6:ready"],
    ["fun", "بطل ألعاب الصغار", "explore", "1f388", "a2:balloons a2:bubbles a2:stack a2:light a2:puzzle a2:hide"],
    ["newgames", "بطل الألعاب الجديدة", "explore", "i_sparkle", "a2:zadnew a3:z3new a4:zadnew a5:z5 a6:adv6 g1:zg1c g3:g3new g4:g4new"]
  ];
  /* شارات «ملف الإنجاز» (تُمنح هناك من أنشطة زاد الفعلية، وتظهر هنا بتاريخها): [المعرّف، الاسم، الوصف، المجموعة] */
  var PF = [
    ["explorer", "وسام المستكشف", "أكمل نشاطاً استكشافياً", "explore"],
    ["reader", "وسام القارئ", "أكمل قصة أو نشاط قراءة", "learn"],
    ["creator", "وسام المبدع", "أكمل نشاطاً إبداعياً أو فنياً", "learn"],
    ["numbers", "وسام عالم الأرقام", "أكمل نشاطاً في الرياضيات أو الحساب", "learn"],
    ["languages", "وسام اللغات", "أكمل نشاطاً لغوياً أو إنجليزياً", "learn"],
    ["persevere", "وسام المثابر", "أكمل مساراً تعليمياً كاملاً", "streak"],
    ["achiever", "وسام الإنجاز", "أكمل عشرة أنشطة مختلفة", "excel"]
  ];
  if (merge) {
    GROUPS = GROUPS.slice(0, 4);
    SECS.forEach(function (s) { RAW.push(["sec_" + s[0], s[1], "أكمل كل ألعاب قسم واحد من أقسامه في مرحلتك", s[2], "medium", s[3], { t: "sec", refs: s[4].split(" ") }, []]); });
    PF.forEach(function (p) { RAW.push(["pf_" + p[0], p[1], p[2], p[3], "easy", "pf:" + p[0], { t: "pf", slug: p[0] }, []]); });
    DEFS = RAW.map(function (r, i) { return { key: r[0], title: r[1], descr: r[2], grp: r[3] === "quest" ? REMAP[r[0]] || "streak" : r[3], level: r[4], art: r[5], rule: r[6], legacy: r[7], status: r[8] || "active", sort: (i + 1) * 10 }; });
  }

  var BASE = (document.currentScript && document.currentScript.src || "").replace(/games\/badges\.js.*$/, "") || "../";
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function artUrl(a) { var m = /^pf:([a-z0-9_-]+)$/.exec(a || ""); if (m) return BASE + "images/badges/" + m[1] + ".svg"; a = /^[a-z0-9_-]+$/i.test(a || "") ? a : "i_star"; return BASE + "images/zad/" + a + ".webp"; }
  function medal(d, got, size) { return '<span class="zbm zbm-' + esc(d.level) + (got ? " got" : "") + '" style="--s:' + (size || 64) + 'px"><img src="' + artUrl(d.art) + '" alt="" loading="lazy" decoding="async"></span>'; }

  var api = null, defs = DEFS, remote = false, pending = [];

  /* ===== حساب التقدّم ===== */
  function ids() { return api.K.map(function (g) { return g.id; }).filter(function (i) { return i !== "rev" && i !== "adv"; }); }
  function catIds(list) {
    var out = {};
    (list || []).forEach(function (ref) {
      var p = ref.split(":"), z = api.ZCAT[p[0]];
      if (!z) return;
      z.cats.concat(z.legacy || []).forEach(function (c) { if (c[0] === p[1]) c[4].forEach(function (i) { out[i] = 1; }); });
    });
    return out;
  }
  function gamesFor(r) {
    var cats = catIds(r.cats), re = null, any = !r.path && !r.re && !r.cats && !r.ids;
    try { if (r.re) re = new RegExp(r.re); } catch (e) { /* */ }
    return ids().filter(function (i) {
      return (any || cats[i] || (r.ids && r.ids.indexOf(i) >= 0) || (re && re.test(i)) || (r.path && api.pathOf(i) === r.path)) && api.played(i);
    });
  }
  var part = function (n, of) { return { n: Math.max(0, Math.min(n, of)), of: of }; };
  var yes = function (b) { return part(b ? 1 : 0, 1); };
  function measure(r) {
    var n = r.n || 1, log, m;
    switch (r.t) {
      case "sec": m = secNow(r)[0]; return m ? part(m.n, m.of) : part(0, 1);
      case "games": return part(gamesFor(r).length, n);
      case "stars": return part(api.stars(), n);
      case "tri": return yes(api.best().some(function (s) { return s >= 3; }) || api.levelsMap().some(function (v) { return v.some(function (s) { return s >= 3; }); }));
      case "improve":
        log = api.log(); m = {};
        return yes(log.some(function (x) { var k = x.i + "|" + x.l, p = m[k]; if (x.l > 0) m[k] = Math.max(p || 0, x.s || 0); return x.l > 0 && p !== undefined && x.s > p; }));
      case "replay": return part(Math.max.apply(null, [0].concat(Object.values(api.plays()))), n);
      case "levels": return part(Math.max.apply(null, [0].concat(api.levelsMap().map(function (v) { return v.slice(0, 3).filter(function (s) { return s > 0; }).length; }))), 3);
      case "levelstars": return yes(api.levelsMap().some(function (v) { return (v[(r.l || 3) - 1] || 0) >= (r.s || 3); }));
      case "section": return api.sectionProgress();
      case "types": return part(api.types(), n);
      case "zone": return api.zoneProgress();
      case "real": return part(api.real(), n);
      case "streak": return part(api.streak(), n);
      case "days": return part(new Set(api.log().filter(function (x) { return x && x.d; }).map(function (x) { return x.d; })).size, n);
      case "week": return part(api.week(), n);
      case "daily": return part(api.daily(), n);
      case "weekly": return yes(api.weekly());
      case "adventure": return part(api.adventure(), n);
      case "path": return api.pathProgress();
      case "old": return part((r.keys || []).filter(api.old).length, n);
      case "stage": m = api.stageGames(); return m.length ? part(m.filter(api.played).length, Math.ceil(m.length * (r.f || 1))) : part(0, 1);
      default: return part(0, 1);
    }
  }
  function safe(r) { try { return measure(r); } catch (e) { return part(0, 1); } }

  /* ===== السجل (داخل hg_awd القديم بمفاتيح bd2: فيبقى القديم كما هو ويُزامَن مع حساب الأسرة) ===== */
  function store() { return api.get("hg_awd") || {}; }
  function markerKey() { return "zbm:" + api.kid(); }
  /* أقسام مرحلة الطفل الحالية التي يغطيها وسام القسم */
  function secNow(r) {
    var sid = api.stage ? api.stage() : "", L = api.sections ? api.sections(sid) : [];
    return L.filter(function (c) { return (r.refs || []).indexOf(sid + ":" + c[0]) >= 0; }).map(function (c) { return { title: c[1], n: c[2].filter(api.played).length, of: c[2].length }; })
      .sort(function (a, b) { return b.n / b.of - a.n / a.of || a.of - b.of; });
  }
  /* ينقل شارة القسم المكتسبة سابقاً (cb:) إلى وسامها بأقدم تاريخ معروف، بلا إشعار وبلا حذف القديم */
  function oldSec(a, r) {
    var v = null;
    (r.refs || []).forEach(function (ref) { var x = a["cb:" + ref]; if (x && (!v || (typeof x === "string" && (typeof v !== "string" || x < v)))) v = x; });
    return v;
  }
  /* شارات ملف الإنجاز لهذا الطفل (قراءة فقط) */
  function pfAwards() {
    try {
      var D = JSON.parse(localStorage.getItem("zad-learn-v3") || "null"), name = String(api.kid() || "");
      if (!D || !D.kids) return {};
      var ks = Object.keys(D.kids).map(function (k) { return D.kids[k]; }), prof = JSON.parse(localStorage.getItem("hg_profiles") || "[]");
      var k = ks.filter(function (x) { return x.pf && x.pf.gp === name && name; })[0] || ks.filter(function (x) { return name && x.pf && x.pf.gp !== "-" && !x.pf.gp && (x.pf.nick === name || x.name === name); })[0];
      if (!k && ks.length === 1 && prof.length <= 1 && !(ks[0].pf && ks[0].pf.gp === "-")) k = ks[0];
      return (k && k.pf && k.pf.badges) || {};
    } catch (e) { return {}; }
  }
  var ymd = function (t) { var d = new Date(t); return t && !isNaN(d) ? d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") : ""; };
  /* مرة واحدة على الجهاز: ثبّت كل ما كان مكتسباً بالنظام السابق */
  function snapshot(a) {
    var done = false;
    try { done = !!localStorage.getItem(markerKey()); } catch (e) { /* */ }
    var had = {};
    Object.keys(a).forEach(function (k) { var p = k.split(":"); if (p[0] === "bd") had[p[1]] = a[k]; if (p[0] === "tr") had[p[2]] = a[k]; });
    var ch = false;
    defs.forEach(function (d) {
      if (d.rule.t !== "sec" || a["bd2:" + d.key]) return;
      var v = oldSec(a, d.rule);
      if (v) { a["bd2:" + d.key] = v; ch = true; }
    });
    DEFS.forEach(function (d) {
      if (a["bd2:" + d.key]) return;
      var v = null;
      d.legacy.forEach(function (o) { if (had[o]) v = had[o]; else if (!done && api.old(o)) v = 1; });
      if (v) { a["bd2:" + d.key] = v; ch = true; }
    });
    try { localStorage.setItem(markerKey(), "1"); } catch (e) { /* */ }
    return { ch: ch, first: !done };
  }
  /* يسجّل المكتسب ويعيد الجديد فقط (بلا إشعارات في أول تشغيل) */
  function record() {
    var a = Object.assign({}, store()), s = snapshot(a), fresh = [];
    defs.forEach(function (d) {
      if (d.status !== "active" || a["bd2:" + d.key] || d.rule.t === "pf") return;
      var p = safe(d.rule);
      if (p.n >= p.of) { a["bd2:" + d.key] = api.today(); s.ch = true; fresh.push(d); }
    });
    if (s.ch) api.put("hg_awd", a);
    if (s.ch) claim();
    if (!s.first) pending = pending.concat(fresh.map(function (d) { var c = d.rule.t === "sec" && secNow(d.rule)[0]; return { ty: "bd2", k: "bd2:" + d.key, t: d.title, d: c ? "أكملت كل ألعاب قسم «" + c.title + "»" : d.descr, def: d }; }));
  }
  /* للإشعار: يعيد ما استجدّ ولم يُعرض بعد (عرض الصفحات لا يستهلكه) */
  function earn() { record(); var f = pending; pending = []; return f; }
  function list() {
    record();
    var a = store(), P = merge ? pfAwards() : {};
    return defs.map(function (d) {
      if (d.rule.t === "pf") {
        var g = P[d.rule.slug];
        return { d: d, got: !!g, date: g ? ymd(g.t) : "", n: g ? 1 : 0, of: 1, ext: true };
      }
      var date = a["bd2:" + d.key], p = date ? null : safe(d.rule), def = d, hide = false;
      if (!date && d.rule.t === "sec") {
        var s = secNow(d.rule)[0];
        if (s) def = Object.assign({}, d, { descr: "أكمل كل ألعاب قسم «" + s.title + "»" }); else hide = true;
      }
      return { d: def, got: !!date, date: typeof date === "string" ? date : "", n: date ? 1 : p.n, of: date ? 1 : p.of, hide: hide };
    }).filter(function (x) { return x.got || (x.d.status === "active" && !x.hide); });
  }

  /* ===== قاعدة البيانات (إن طُبّق سكربتها) ===== */
  function rest(path, opt) {
    var db = api.db;
    return fetch(db.url + "/rest/v1/" + path, Object.assign({ headers: { apikey: db.key, Authorization: "Bearer " + db.key, "Content-Type": "application/json" } }, opt)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function load() {
    rest("game_badges?select=key,title,descr,grp,level,art,rule,legacy,status,sort&order=sort.asc").then(function (rows) {
      if (!rows || !rows.length) return;
      remote = true;
      var by = {};
      DEFS.forEach(function (d) { by[d.key] = d; });
      rows.forEach(function (r) {
        if (!r || !r.key || !r.rule || (!merge && (r.rule.t === "sec" || r.rule.t === "pf"))) return;
        var d = Object.assign({}, by[r.key], r, { legacy: r.legacy || [] });
        if (merge && d.grp === "quest") d.grp = REMAP[d.key] || "streak";
        by[r.key] = d;
      });
      defs = Object.values(by).sort(function (x, y) { return x.sort - y.sort; });
      claim();
    }).catch(function () { /* الجدول غير موجود بعد: تبقى التعريفات الافتراضية */ });
  }
  var claimT = 0;
  function claim() {
    if (!remote || !api.sid) return;
    clearTimeout(claimT);
    claimT = setTimeout(function () {
      var kid = String(api.kid() || "");
      crypto.subtle.digest("SHA-256", new TextEncoder().encode("zb|" + api.sid + "|" + kid)).then(function (b) {
        var h = Array.from(new Uint8Array(b)).slice(0, 8).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
        var a = store(), keys = Object.keys(a).filter(function (k) { return k.indexOf("bd2:") === 0; }).map(function (k) { return k.slice(4); });
        if (!keys.length) return null;
        return rest("rpc/badge_claim", { method: "POST", body: JSON.stringify({ p_sid: api.sid, p_kid: h, p_keys: keys.slice(0, 60) }) });
      }).catch(function () { /* يُعاد لاحقاً */ });
    }, 2500);
  }

  /* ===== العرض ===== */
  function card(x) {
    return '<button type="button" class="zbc2' + (x.got ? " got" : "") + '" data-zb="' + esc(x.d.key) + '">' + medal(x.d, x.got) + "<b>" + esc(x.d.title) + "</b>" +
      (x.got ? "" : x.ext ? "<small>من أنشطة زاد</small>" : '<span class="zbp"><i style="width:' + Math.round(x.n / x.of * 100) + '%"></i></span><small>' + (x.of > 1 ? x.n + " من " + x.of : "خطوة واحدة") + "</small>") + "</button>";
  }
  /* القادم: أقرب وسام في كل مجموعة، دون قائمة أقفال */
  function upcoming(L) {
    var rank = { easy: 0, medium: 1, rare: 2 };
    return GROUPS.map(function (g) {
      return L.filter(function (x) { return !x.got && x.d.grp === g[0]; }).sort(function (a, b) { return b.n / b.of - a.n / a.of || rank[a.d.level] - rank[b.d.level] || a.d.sort - b.d.sort; })[0];
    }).filter(Boolean).sort(function (a, b) { return b.n / b.of - a.n / a.of || rank[a.d.level] - rank[b.d.level]; }).slice(0, 4);
  }
  function section() {
    var L = list(), got = L.filter(function (x) { return x.got; }), up = upcoming(L);
    var shelves = GROUPS.map(function (g) {
      var s = got.filter(function (x) { return x.d.grp === g[0]; });
      return s.length ? '<div class="zbsh"><h3>' + g[1] + '</h3><div class="zbgrid">' + s.map(card).join("") + "</div></div>" : "";
    }).join("");
    return '<section class="zbsec"><h2>رفّ أوسمتي' + (got.length ? " <small>" + got.length + "</small>" : "") + "</h2>" +
      (shelves || '<p class="zbempty">أكمل لعبتك الأولى ليظهر أول وسام على رفّك 🌱</p>') + "</section>" +
      (up.length ? '<section class="zbsec"><h2>أوسمة قريبة منك</h2><div class="zbgrid">' + up.map(card).join("") + "</div></section>" : "");
  }
  function detail(key) {
    var x = list().filter(function (v) { return v.d.key === key; })[0];
    if (!x) return;
    var g = GROUPS.filter(function (v) { return v[0] === x.d.grp; })[0], o = document.createElement("div");
    o.className = "zbdlg";
    o.innerHTML = '<div class="zbbox" role="dialog" aria-modal="true" aria-label="' + esc(x.d.title) + '">' + medal(x.d, x.got, 120) + "<h2>" + esc(x.d.title) + "</h2><p class=\"zbtag\">" + (g ? g[1] : "") + " · " + (LEVELS[x.d.level] || "") + "</p><p>" +
      (x.got ? "حصلت عليه لأنك حقّقت: <b>" + esc(x.d.descr) + "</b></p><p class=\"zbwhen\">" + (x.date ? "يوم " + esc(x.date) : "من إنجازاتك السابقة") + " · أحسنت! 🎉"
        : "طريقك إليه: <b>" + esc(x.d.descr) + '</b></p><span class="zbp big"><i style="width:' + Math.round(x.n / x.of * 100) + '%"></i></span><p class="zbwhen">' + (x.ext ? "يُمنح من صفحة «أعمالي وشهاداتي» بعد إكمال النشاط" : x.of > 1 ? "أنجزت " + x.n + " من " + x.of + "، باقي " + (x.of - x.n) : "باقي خطوة واحدة، جرّب متى شئت")) +
      '</p><button type="button" class="zbx">إغلاق</button></div>';
    o.onclick = function (e) { if (e.target === o || e.target.className === "zbx") o.remove(); };
    document.body.appendChild(o);
    o.querySelector(".zbx").focus();
  }

  function init(a) {
    api = a;
    var css = document.createElement("link");
    css.rel = "stylesheet"; css.href = BASE + "games/badges.css?v=1";
    if (!document.querySelector('link[href*="badges.css"]')) document.head.appendChild(css);
    document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-zb]"); if (b) detail(b.getAttribute("data-zb")); });
    load();
    if (merge) rest("pf_badges?select=slug,title,descr,status").then(function (rows) {
      (rows || []).forEach(function (r) {
        defs.forEach(function (d) { if (d.key === "pf_" + r.slug) { d.title = String(r.title).replace(/^شارة/, "وسام"); d.descr = r.descr; d.status = r.status === "active" ? "active" : "stopped"; } });
      });
    }).catch(function () { /* */ });
    /* واجهة ثابتة لبقية المنصة (رفاق زاد): قراءة فقط */
    window.ZBADGES = {
      list: function () { return list().map(function (x) { return { key: x.d.key, title: x.d.title, grp: x.d.grp, level: x.d.level, earned: x.got, date: x.date, n: x.n, of: x.of }; }); },
      earned: function () { return this.list().filter(function (x) { return x.earned; }); },
      has: function (k) { return !!store()["bd2:" + k]; }
    };
    return { merge: merge, earn: earn, list: list, section: section, medal: function (x) { return medal(x.def, true, 44); }, counts: function () { var L = list(); return { got: L.filter(function (x) { return x.got; }).length, up: upcoming(L) }; } };
  }

  window.ZBADGE = { on: on, merge: merge, live: MERGE, remap: function (k) { return REMAP[k] || "streak"; }, init: init, defs: DEFS, groups: GROUPS, levels: LEVELS, art: artUrl };
})();
