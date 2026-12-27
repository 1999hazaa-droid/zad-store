/* بومة زاد — فهم أذكى (المرحلة ٤، 2026-12-27): الكلام الدارج وأخطاء الكتابة الشائعة وأسئلة المتابعة.
   قواعد مكتوبة تعمل على جهاز الزائر؛ لا ذكاء اصطناعي ولا إرسال ولا حفظ. الذاكرة تخص هذه المحادثة فقط وتُمسح معها.
   يُحمَّل من js/zassist.js حين يكون مفتاح المرحلة ٤ مفعّلًا. */
(function () {
  "use strict";
  if (window.ZSMART) return;

  function norm(s) {
    return String(s || "").toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }

  /* ---------- كلمات دارجة ← ما تفهمه البومة ---------- */
  var SAY = {
    "شلون": "كيف", "اشلون": "كيف", "كيفاش": "كيف", "ازاي": "كيف", "وين": "اين", "فين": "اين", "وينه": "اين", "وينها": "اين",
    "ليش": "لماذا", "ليه": "لماذا", "ابغي": "اريد", "ابغا": "اريد", "ابا": "اريد", "ابي": "اريد", "عايز": "اريد", "عاوز": "اريد", "بغيت": "اريد", "ودي": "اريد",
    "وش": "ما", "ايش": "ما", "شو": "ما", "ماشي": "ما", "مب": "ما", "مو": "ما"
  };
  /* كلمات مهمة نصحّح خطأً واحدًا فيها (خمسة أحرف فأكثر فقط، حتى لا نخطف كلمة صحيحة) */
  var FIX = ["مسابقه", "مسابقات", "انجازاتي", "الانجازات", "رياضيات", "انجليزي", "الحروف", "الارقام", "الالوان", "الحيوانات", "المسارات", "المكتبه"];
  /* كلمات صحيحة قريبة لا تُغيَّر */
  var KEEP = { "مسابقتي": 1, "انجازاته": 1, "المكتب": 1, "الحرف": 1 };

  function near(a, b) { /* فرق حرف واحد: زيادة أو نقص أو تبديل أو قلب حرفين متجاورين */
    if (a === b || Math.abs(a.length - b.length) > 1) return false;
    var i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
    if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  function word(w) {
    var m = /^([^\p{L}]*)([\p{L}\u064B-\u0652\u0640]+)([^\p{L}]*)$/u.exec(w);
    if (!m) return w;
    var core = m[2].replace(/(\p{L})\1{2,}/gu, "$1"), k = norm(core);
    var lead = /^و/.test(k) && SAY[k.slice(1)] ? "و" : "";
    if (lead) k = k.slice(1);
    if (SAY.hasOwnProperty(k)) core = lead + SAY[k];
    else if (k.length >= 5 && !KEEP[k] && FIX.indexOf(k) < 0) {
      var hit = FIX.filter(function (f) { return near(k, f); });
      if (hit.length === 1) core = hit[0];
    }
    return m[1] + core + m[3];
  }
  /* أسئلة «ما معنى…» تبقى كما كتبها الطفل */
  function rewrite(text) {
    if (/معني|معنى|يعني/.test(text)) return text;
    return String(text).split(/\s+/).map(word).join(" ");
  }

  /* ---------- ذاكرة المحادثة ---------- */
  var M = null;
  var DOM = [[/رياضيات|حساب/, "رياضيات", "math"], [/عربي|العربيه/, "عربي", "arabic"], [/انجليزي|انجليزيه/, "انجليزي", "english"], [/علوم/, "علوم", "science"]];
  var LV = /(?:(?:لل|ال|ل)?صف\s*(?:ال)?(?:اول|ثاني|ثالث|رابع|[1-4])|(?:عمر\s*)?[1-6]\s*(?:سنوات|سنه|سنين))/;
  function domOf(n) { for (var i = 0; i < DOM.length; i++) if (DOM[i][0].test(n)) return DOM[i]; return null; }
  function lvOf(n) { var m = LV.exec(n); return m ? m[0] : ""; }

  function remember(r, q) {
    if (!r) return;
    var n = norm(q), games = r.cards && r.cards.some(function (c) { return c.kd === "game"; });
    var d = domOf(n), lv = lvOf(n), prev = M && M.games ? M : null;
    M = { key: r.key || "", r: r, games: !!games, dom: d || (games && prev ? prev.dom : null), lv: lv || (games && prev ? prev.lv : "") };
  }
  function forget() { M = null; }

  var FILL = /^(?:و|في|وفي|طيب|زين|بس|حق|اريد|العاب|لعبه|الصف|صف|للصف|لل|ال|عمر|سنوات|سنه|سنين|اول|الاول|ثاني|الثاني|ثالث|الثالث|رابع|الرابع|[1-6]|رياضيات|الرياضيات|وللرياضيات|حساب|الحساب|عربي|العربي|وعربي|انجليزي|الانجليزي|وانجليزي|علوم|العلوم|وعلوم|ورياضيات|وللصف|ماده|للرياضيات)$/;

  /* متابعة لما قبلها؟ ترجع {q: سؤال كامل} أو {more: ألعاب غيرها} أو {r: رد جاهز} أو null */
  function follow(text) {
    if (!M) return null;
    var n = norm(text), w = n.split(" ");
    if (!n || w.length > 5) return null;

    if (M.games) {
      if (/^(?:و)?(?:اريد )?(?:غيرها|غيرهم|غير هذي|غير هذه|وحده ثانيه|لعبه ثانيه|العاب ثانيه|العاب اخري|المزيد|زيدني|بعد)$/.test(n))
        return { more: { dom: M.dom ? M.dom[2] : null, lv: M.lv, q: ["العاب", M.dom ? M.dom[1] : "", M.lv].join(" ") } };
      var d = domOf(n), lv = lvOf(n);
      if ((d || lv) && w.every(function (x) { return FILL.test(x) || FILL.test(x.replace(/^و/, "").replace(/^(?:ال|لل)/, "")); }))
        return { q: ["العاب", (d || M.dom || [0, ""])[1], lv || M.lv].join(" ").replace(/\s+/g, " ").trim() };
    }

    var link = M.r.xlinks && M.r.xlinks.length;
    if (link && /^(?:و)?(?:اين|اين الرابط|الرابط|هات الرابط|وديني|ودني|افتحها|افتحه|كيف اروح لها|كيف ادخلها|كيف اوصلها|كيف افتحها)$/.test(n))
      return { r: { mood: "explaining", text: "تفضّل:", xlinks: M.r.xlinks, src: "site" } };

    if (/^live_/.test(M.key)) {
      if (/^(?:و)?(?:طيب )?(?:و)?كيف (?:انشي|اسوي|اعمل)(?: (?:وحده|واحده|مثلها))?$/.test(n)) return { q: "كيف أنشئ مسابقة" };
      if (/^(?:و)?(?:طيب )?(?:و)?كيف (?:اشارك|ادخل|انضم)(?: فيها| لها)?$/.test(n)) return { q: "كيف أشارك في تحدي زاد" };
    }

    if (/^(?:و)?(?:ما فهمت|مافهمت|اشرح اكثر|اشرح لي اكثر|وضح|وضح اكثر|تفاصيل|تفاصيل اكثر|اريد تفاصيل|اريد تفاصيل اكثر)$/.test(n)) {
      if (M.key && M.r.more) return { r: M.r.more };
      if (M.r.text) {
        var again = {}; Object.keys(M.r).forEach(function (k) { again[k] = M.r[k]; });
        again.title = M.r.title || ""; again.note = "هذا ما أعرفه عنه. إذا ما وضح، اطلب من ولي أمرك أو معلمك يقرأه معك."; again.quiz = null;
        return { r: again };
      }
    }
    return null;
  }

  /* أزرار «السؤال التالي» تحت ردود المنصة */
  var NEXT = {
    live_join: ["كيف أنشئ مسابقة؟"], live_create: ["كيف أشارك في تحدي زاد؟"], whats_new: ["كيف أنشئ مسابقة؟"],
    achievements: ["لماذا لا تظهر إنجازاتي؟"], achievements_missing: ["كيف أحفظ التقدم في حساب؟"], account: ["كيف أجمع النقاط؟"]
  };
  function suggest(r) {
    if (!r || !r.key || !NEXT[r.key]) return r;
    var o = {}; Object.keys(r).forEach(function (k) { o[k] = r[k]; });
    o.chips = (r.chips || []).concat(NEXT[r.key].map(function (q) { return { l: q, a: "ask", v: q }; }));
    if (r.more) o.chips.push({ l: "تفاصيل أكثر", a: "ask", v: "تفاصيل أكثر" });
    return o;
  }

  window.ZSMART = { rewrite: rewrite, follow: follow, remember: remember, forget: forget, suggest: suggest };
})();
