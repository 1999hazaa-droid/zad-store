/* ===== صفحة «إنجازاتي» الموحدة =====
   منشورة للزوار (games/#ach). لإطفائها في متصفح واحد: games/?zach=0 ، وإعادتها: ?zach=1
   لا تخترع أرقامًا: كل ما تعرضه من سجلات الطفل نفسه (hg_*) ومن أنظمة الأوسمة والرفاق الحالية.
   لا تكرر أنظمة: الأوسمة من badges.js، الرفاق من rifaq.js، وباقي أقسام «إنجازاتي» القديمة تبقى كما هي تحت «المزيد من رحلتي».
   المفتاح الوحيد الجديد لكل طفل: hg_goals (أختام الأهداف الأسبوعية). الإعدادات من جدول zad_ach_config إن وُجد. */
(function () {
  "use strict";
  var LIVE = true;
  var on = LIVE;
  try {
    var q = location.search.match(/[?&]zach=([01])/);
    if (q) sessionStorage.setItem("zach", q[1]);
    var v = sessionStorage.getItem("zach");
    if (v !== null) on = v === "1";
  } catch (e) { /* */ }

  /* التصميم المبسّط منشور للزوار. للتصميم السابق في متصفح واحد: games/?zach2=0 ، وإعادته: ?zach2=1 */
  var SLIM = true;
  var slim = SLIM;
  try {
    var q2 = location.search.match(/[?&]zach2=([01])/);
    if (q2) sessionStorage.setItem("zach2", q2[1]);
    var v2 = sessionStorage.getItem("zach2");
    if (v2 !== null) slim = v2 === "1";
  } catch (e) { /* */ }

  var BASE = (document.currentScript && document.currentScript.src || "").replace(/games\/ach\.js.*$/, "") || "../";
  var SECTIONS = [["summary", "ملخص إنجازاتي"], ["companion", "شخصيتي ورفاق زاد"], ["goals", "أهدافي الصغيرة"], ["badges", "رف الأوسمة"], ["progress", "تقدمي التعليمي"], ["log", "سجل الإنجازات"], ["more", "المزيد من رحلتي"]];
  /* المجالات: [المعرّف، الاسم، رموز منطقة اللعبة، الأيقونة] */
  var AREAS = [["ar", "اللغة العربية", ["ar", "lw", "wr"], "u_letters"], ["math", "الرياضيات", ["ma"], "u_nums"], ["sci", "العلوم", ["sc"], "i_microscope"], ["think", "التفكير والتركيز", ["th"], "i_brain"], ["gen", "المهارات العامة", ["li", "cr", "qr"], "i_sprout"]];
  var QZ = { ar: "ar", math: "math", sci: "sci", gen: "gen", life: "gen", isl: "gen", en: "gen" };
  var GOAL_TYPES = { days: "أيام لعب في الأسبوع", games: "ألعاب مختلفة هذا الأسبوع", newgames: "ألعاب جديدة هذا الأسبوع", area: "ألعاب من مجال واحد هذا الأسبوع", real: "أنشطة واقعية هذا الأسبوع" };
  var DEF_GOALS = [
    { id: "days3", title: "العب في 3 أيام هذا الأسبوع", type: "days", n: 3, on: true },
    { id: "new2", title: "جرّب لعبتين جديدتين", type: "newgames", n: 2, on: true },
    { id: "ar2", title: "لعبتان في اللغة العربية", type: "area", area: "ar", n: 2, on: true },
    { id: "math2", title: "لعبتان في الرياضيات", type: "area", area: "math", n: 2, on: true },
    { id: "sci1", title: "اكتشف لعبة علوم", type: "area", area: "sci", n: 1, on: true },
    { id: "real1", title: "نشاط واحد بعيدًا عن الشاشة", type: "real", n: 1, on: true }
  ];

  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var img = function (p, w, cls) { return '<img src="' + esc(/^https:/.test(p) ? p : BASE + "images/" + p) + '" alt="" width="' + w + '" height="' + w + '"' + (cls ? ' class="' + cls + '"' : "") + ' loading="lazy" decoding="async">'; };
  var zi = function (n, w) { return img("zad/" + n + ".webp", w || 28); };

  /* ===== الإعدادات ===== */
  function merge(raw) {
    raw = raw && typeof raw === "object" ? raw : {};
    var secs = [], seen = {};
    (Array.isArray(raw.sections) ? raw.sections : []).forEach(function (s) {
      if (s && !seen[s.id] && SECTIONS.some(function (x) { return x[0] === s.id; })) { seen[s.id] = 1; secs.push({ id: s.id, on: s.on !== false }); }
    });
    SECTIONS.forEach(function (x) { if (!seen[x[0]]) secs.push({ id: x[0], on: true }); });
    var lv = null;
    if (Array.isArray(raw.levels) && raw.levels.length >= 2 && raw.levels.length <= 20 &&
      raw.levels.every(function (l, i, a) { return Array.isArray(l) && typeof l[0] === "string" && l[0].trim() && !/[<>"&]/.test(l[0]) && Number.isInteger(l[1]) && (i ? l[1] > a[i - 1][1] : l[1] === 0); }))
      lv = raw.levels.map(function (l) { return [l[0].slice(0, 20), l[1]]; });
    var goals = Array.isArray(raw.goals) ? raw.goals.filter(function (g) {
      return g && /^[a-z0-9_]{2,24}$/.test(g.id) && typeof g.title === "string" && g.title.trim() && GOAL_TYPES[g.type] && g.n >= 1 && g.n <= 30 && (g.type !== "area" || AREAS.some(function (a) { return a[0] === g.area; }));
    }).slice(0, 20) : DEF_GOALS;
    return { sections: secs, levels: lv, goals: goals };
  }
  var raw = null;
  try { raw = JSON.parse(localStorage.getItem("zach_cfg") || "null"); } catch (e) { /* */ }
  var CFG = merge(raw);

  /* ===== الأسبوع والأهداف ===== */
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function weekStart(today) { var d = new Date(today + "T12:00:00"); d.setDate(d.getDate() - d.getDay()); return ymd(d); }
  /* أيام إكمال كل لعبة: من السجل (hg_log) والسجل اليومي (hg_hist) */
  function dates(c) {
    var days = {};
    var add = function (i, d) { if (i && i !== "rev" && i !== "adv" && /^\d{4}-\d\d-\d\d/.test(d)) (days[i] || (days[i] = {}))[String(d).slice(0, 10)] = 1; };
    (c.log || []).forEach(function (x) { if (x) add(x.i, x.d); });
    Object.keys(c.hist || {}).forEach(function (d) { Object.keys(c.hist[d] || {}).forEach(function (i) { if (c.hist[d][i] > 0) add(i, d); }); });
    return days;
  }
  function areaOf(c, id) { var a = c.area(id); var x = AREAS.filter(function (v) { return v[2].indexOf(a) >= 0; })[0]; return x ? x[0] : "gen"; }
  function measureGoals(c) {
    var ws = weekStart(c.today), D = dates(c), wk = [], nw = [], ad = {};
    Object.keys(D).forEach(function (i) {
      var ds = Object.keys(D[i]).sort(), inw = ds.filter(function (d) { return d >= ws; });
      if (!inw.length) return;
      wk.push(i); if (ds[0] >= ws) nw.push(i);
      inw.forEach(function (d) { ad[d] = 1; });
    });
    var real = Object.keys(c.real || {}).filter(function (k) { return String(c.real[k]).slice(0, 10) >= ws; }).length;
    return CFG.goals.filter(function (g) { return g.on !== false; }).map(function (g) {
      var n = g.type === "days" ? Object.keys(ad).length : g.type === "games" ? wk.length : g.type === "newgames" ? nw.length : g.type === "real" ? real :
        wk.filter(function (i) { return areaOf(c, i) === g.area; }).length;
      return { g: g, n: Math.min(n, g.n), of: g.n, done: n >= g.n };
    });
  }
  /* يختم الأهداف المتحققة مرة واحدة كل أسبوع؛ لا ينقص شيء ولا يعاقب على ما لم يكتمل */
  function check(c, quiet) {
    if (!on) return [];
    var G = measureGoals(c), all = Object.assign({}, c.get("hg_goals") || {}), ws = weekStart(c.today), w = Object.assign({}, all[ws] || {}), fresh = [];
    G.forEach(function (x) {
      if (w[x.g.id]) { x.done = true; x.n = x.of; }
      else if (x.done) { w[x.g.id] = { d: c.today, t: x.g.title }; fresh.push(x); }
    });
    if (fresh.length) {
      all[ws] = w;
      Object.keys(all).sort().slice(0, -26).forEach(function (k) { delete all[k]; });
      c.put("hg_goals", all);
      if (!quiet && c.pop) c.pop("🎯", "حققت هدفًا!", fresh[fresh.length - 1].g.title);
    }
    return G;
  }
  function stamps(c) { return Object.values(c.get("hg_goals") || {}).reduce(function (t, w) { return t + Object.keys(w || {}).length; }, 0); }

  /* ===== السجل ===== */
  function events(c) {
    var E = [], D = dates(c), name = function (i) { return c.title(i); };
    Object.keys(D).forEach(function (i) { if (name(i)) E.push({ d: Object.keys(D[i]).sort()[0], ic: "i_ok", t: "أكملت لعبة جديدة", s: name(i) }); });
    var seen = {};
    (c.log || []).forEach(function (x) {
      if (!x || seen[x.i] || !name(x.i)) return;
      if ((x.l === 2 && x.s >= 2) || (x.l >= 3 && x.s >= 1)) { seen[x.i] = 1; var sk = c.skill(x.i); E.push({ d: x.d, ic: "i_brain", t: "تقدمت في مهارة" + (sk ? ": " + sk : ""), s: name(x.i) }); }
    });
    if (c.badges) c.badges.list().forEach(function (x) { if (x.got && x.date) E.push({ d: x.date, ic: "i_trophy", t: "حصلت على وسام", s: x.d.title }); });
    Object.keys(c.advD || {}).forEach(function (i) { E.push({ d: c.advD[i], ic: "i_castle", t: "أنهيت مغامرة", s: c.advName(i) || "" }); });
    Object.keys(c.real || {}).forEach(function (i) { if (/^\d{4}-/.test(c.real[i])) E.push({ d: c.real[i], ic: "i_palette", t: "أنجزت نشاطًا بعيدًا عن الشاشة", s: "" }); });
    (c.quiz || []).forEach(function (a) { E.push({ d: a.d, ic: "i_target", t: "أكملت اختبارًا", s: (a.tt || "") + " · " + a.s + " من " + a.n }); });
    var G = c.get("hg_goals") || {};
    Object.keys(G).forEach(function (w) { Object.keys(G[w] || {}).forEach(function (k) { var g = G[w][k]; if (g && g.d) E.push({ d: g.d, ic: "i_star", t: "حققت هدفًا", s: g.t || "" }); }); });
    return E.filter(function (e) { return /^\d{4}-\d\d-\d\d/.test(e.d); }).sort(function (a, b) { return String(b.d).localeCompare(String(a.d)); }).slice(0, 40);
  }
  function when(d, today) {
    var n = Math.round((new Date(today + "T12:00:00") - new Date(String(d).slice(0, 10) + "T12:00:00")) / 864e5);
    return n <= 0 ? "اليوم" : n === 1 ? "أمس" : n === 2 ? "قبل يومين" : n <= 10 ? "قبل " + n + " أيام" : String(d).slice(8, 10) + "/" + String(d).slice(5, 7);
  }

  /* ===== الأقسام ===== */
  var tab = "", moreLog = false, moreOpen = false;
  var head = function (t, small) { return "<h2>" + t + (small != null && small !== "" ? " <small>" + small + "</small>" : "") + "</h2>"; };
  var starsWord = function (n) { return n === 1 ? "نجمة واحدة" : n === 2 ? "نجمتان" : n <= 10 ? n + " نجوم" : n + " نجمة"; };
  var bar = function (n, of) { return '<span class="za-bar" role="img" aria-label="' + n + " من " + of + '"><i style="width:' + Math.round(of ? n / of * 100 : 0) + '%"></i></span>'; };

  var R = {
    summary: function (c) {
      var L = c.levels, lv = 0;
      L.forEach(function (l, i) { if (c.stars >= l[1]) lv = i; });
      var nx = L[lv + 1], played = c.games.filter(c.played).length;
      var tile = function (ic, n, t) { return "<div>" + zi(ic, 38) + "<b>" + n + "</b><small>" + t + "</small></div>"; };
      return '<div class="za-sum">' + tile("i_star", c.stars, "نجومي") + tile("i_trophy", c.badges ? c.badges.counts().got : 0, "أوسمتي") + tile("i_blocks", played, "ألعاب أكملتها") + tile("i_castle", c.advn, "مغامرات أنهيتها") +
        '<div class="za-lv">' + zi("i_rocket", 38) + "<span><small>مستواي الآن</small><b>" + esc(L[lv][0]) + "</b>" + (nx ? bar(c.stars - L[lv][1], nx[1] - L[lv][1]) + "<small>باقي " + starsWord(nx[1] - c.stars) + " لتصبح «" + esc(nx[0]) + "»</small>" : "<small>وصلت أعلى مستوى، أحسنت!</small>") + "</span></div></div>";
    },
    companion: function () {
      var Z = window.ZRIF, s = Z && Z.on && Z.state && Z.state();
      if (!s) return "";
      var face = function (d, w) { return '<img src="' + esc(Z.src(d.img)) + '" alt="" width="' + w + '" height="' + w + '" loading="lazy">'; };
      var cur = s.sel ? '<div class="za-cur">' + face(s.sel, 88) + "<div><small>رفيقي الحالي</small><b>" + esc(s.sel.name) + "</b><p>" + esc(s.sel.descr) + "</p><p class=\"za-note\">يظهر معك داخل الألعاب ويحتفل بفوزك</p></div></div>"
        : '<div class="za-cur">' + img("owl/owl-encouraging.webp", 88) + "<div><b>" + (s.free ? "اختر رفيقك الأول هدية لك" : "اختر رفيقًا يلعب معك") + "</b><p>بومة زاد معك دائمًا، والرفيق يشارككما اللعب</p></div></div>";
      var mine = s.mine.length ? '<div class="za-strip" aria-label="رفاقي">' + s.mine.map(function (d) { var sel = s.sel && s.sel.id === d.id; return '<button type="button" class="za-fr' + (sel ? " on" : "") + '" data-fr="' + esc(d.id) + '" aria-pressed="' + !!sel + '">' + face(d, 48) + "<b>" + esc(d.name) + "</b></button>"; }).join("") + "</div>" : "";
      var next = s.locked.slice(0, 3).map(function (d) { return '<div class="za-lock">' + face(d, 44) + "<span><b>" + esc(d.name) + "</b><small>🔒 " + esc(d.cond) + "</small>" + bar(d.have, d.cond_n) + "</span></div>"; }).join("");
      return head("شخصيتي ورفاق زاد", s.mine.length || "") + cur + mine + (next ? "<h3>أفتحهم قريبًا</h3>" + next : "") + '<button type="button" class="za-link" data-nav="companions">' + (s.sel ? "كل رفاق زاد ‹" : "اختيار الرفيق ‹") + "</button>";
    },
    goals: function (c) {
      var G = check(c, true);
      if (!G.length) return "";
      var open = G.filter(function (x) { return !x.done; }).sort(function (a, b) { return b.n / b.of - a.n / a.of; }), done = G.filter(function (x) { return x.done; });
      var row = function (x) {
        return '<div class="za-goal' + (x.done ? " done" : "") + '"><span><b>' + esc(x.g.title) + "</b>" + bar(x.n, x.of) + "<small>" + (x.done ? "تحقق هذا الأسبوع" : x.n + " من " + x.of) + "</small></span>" +
          (x.done ? '<i class="za-stamp" aria-label="تحقق">★</i>' : '<button type="button" data-goal="' + esc(x.g.id) + '">ابدأ</button>') + "</div>";
      };
      return head("أهدافي هذا الأسبوع", done.length + " من " + G.length) + open.slice(0, 3).map(row).join("") + done.map(row).join("") +
        '<p class="za-note">أختام جمعتها: <b>' + stamps(c) + "</b> ★ · الأهداف تتجدد كل أحد، ولا يضيع منك شيء إن لم تكملها</p>";
    },
    badges: function (c) {
      if (!c.badges || !window.ZBADGE) return "";
      var B = window.ZBADGE, L = c.badges.list(), got = L.filter(function (x) { return x.got; });
      var groups = B.groups.filter(function (g) { return L.some(function (x) { return x.d.grp === g[0]; }); });
      if (!groups.length) return "";
      if (!groups.some(function (g) { return g[0] === tab; })) tab = (groups.filter(function (g) { return got.some(function (x) { return x.d.grp === g[0]; }); })[0] || groups[0])[0];
      var card = function (x) {
        return '<button type="button" class="zbc2' + (x.got ? " got" : "") + '" data-zb="' + esc(x.d.key) + '"><span class="zbm zbm-' + esc(x.d.level) + (x.got ? " got" : "") + '" style="--s:56px"><img src="' + B.art(x.d.art) + '" alt="" loading="lazy"></span><b>' + esc(x.d.title) + "</b>" +
          (x.got ? "" : '<span class="zbp"><i style="width:' + Math.round(x.n / x.of * 100) + '%"></i></span><small>' + (x.of > 1 ? x.n + " من " + x.of : "خطوة واحدة") + "</small>") + "</button>";
      };
      var chips = groups.map(function (g) {
        var n = got.filter(function (x) { return x.d.grp === g[0]; }).length;
        return '<button type="button" role="tab" aria-selected="' + (g[0] === tab) + '" data-tab="' + g[0] + '">' + esc(g[1].replace("التحديات والمغامرات", "إكمال التحديات").replace("أوسمة ", "")) + (n ? " <i>" + n + "</i>" : "") + "</button>";
      }).join("");
      var mine = got.filter(function (x) { return x.d.grp === tab; });
      /* بعد الدمج: كل أوسمة التصنيف ببطاقات صغيرة، المكتسب واضح والقادم باهت (الضغط يشرح المطلوب) */
      if (B.merge) {
        var rest = L.filter(function (x) { return !x.got && x.d.grp === tab; }).sort(function (a, b) { return b.n / b.of - a.n / a.of || a.d.sort - b.d.sort; });
        return head("رف الأوسمة", got.length || "") + '<div class="za-tabs" role="tablist">' + chips + "</div>" +
          (mine.length ? '<div class="z2-bg">' + mine.map(medalBtn).join("") + "</div>" : "") +
          (rest.length ? '<h3>القادمة · اضغط لتعرف المطلوب</h3><div class="z2-bg">' + rest.map(medalBtn).join("") + "</div>" : "");
      }
      var next = L.filter(function (x) { return !x.got && x.d.grp === tab; }).sort(function (a, b) { return b.n / b.of - a.n / a.of || a.d.sort - b.d.sort; }).slice(0, 3);
      return head("رف الأوسمة", got.length || "") + '<div class="za-tabs" role="tablist">' + chips + "</div>" +
        (mine.length ? '<div class="zbgrid za-shelf">' + mine.map(card).join("") + "</div>" : '<p class="za-note">لا وسام هنا بعد، أقرب وسام لك في الأسفل 👇</p>') +
        (next.length ? '<h3>التالي</h3><div class="zbgrid">' + next.map(card).join("") + "</div>" : "");
    },
    progress: function (c) {
      var rows = AREAS.map(function (a) {
        var G = c.stage.filter(function (i) { return areaOf(c, i) === a[0]; });
        var dn = G.filter(c.played).length, ms = G.filter(c.mastered).length, qs = 0, qn = 0;
        var other = c.games.filter(function (i) { return c.stage.indexOf(i) < 0 && c.played(i) && areaOf(c, i) === a[0]; }).length;
        (c.quiz || []).forEach(function (x) { if (QZ[x.sj] === a[0]) { qs += +x.s || 0; qn += +x.n || 0; } });
        if (!G.length && !qn) return "";
        return '<div class="za-dom">' + zi(a[3], 36) + "<span><b>" + a[1] + "</b>" + (G.length ? bar(dn, G.length) : "") + "<small>" + (G.length ? "أكملت " + dn + " من " + G.length + " لعبة" + (ms ? " · أتقنت " + ms : "") + (other ? " · و" + other + " من مراحل أخرى" : "") : "") + (qn ? (G.length ? " · " : "") + "الاختبارات: " + qs + " إجابة صحيحة من " + qn : "") + "</small></span></div>";
      }).join("");
      return rows ? head("تقدمي التعليمي") + rows + '<p class="za-note">الأرقام من ألعابك واختباراتك في زاد فقط</p>' : "";
    },
    log: function (c) {
      var E = events(c);
      return head("سجل الإنجازات") + (E.length ? E.slice(0, moreLog ? 30 : 5).map(function (e) {
        return '<div class="za-ev">' + zi(e.ic, 30) + "<span><b>" + esc(e.t) + "</b>" + (e.s ? "<small>" + esc(e.s) + "</small>" : "") + "</span><time>" + when(e.d, c.today) + "</time></div>";
      }).join("") + (E.length > 5 ? '<button type="button" class="za-link" data-log="1">' + (moreLog ? "عرض أقل" : "عرض المزيد ‹") + "</button>" : "") : '<p class="za-note">أكمل لعبة اليوم ليبدأ سجلك</p>');
    }
  };

  /* ===== التصميم المبسّط: نفس البيانات والأزرار في بطاقات صغيرة ===== */
  var open = {}, lockSel = "";
  var hd = function (t, small, more) { return '<div class="z2-h"><h2>' + t + (small !== "" && small != null ? " <small>" + small + "</small>" : "") + "</h2>" + (more || "") + "</div>"; };
  var toggle = function (key, label) { return '<button type="button" class="z2-more" data-more="' + key + '" aria-expanded="' + !!open[key] + '">' + (open[key] ? "عرض أقل" : label) + "</button>"; };
  var S = {
    summary: function (c) {
      var L = c.levels, lv = 0;
      L.forEach(function (l, i) { if (c.stars >= l[1]) lv = i; });
      var nx = L[lv + 1], played = c.games.filter(c.played).length;
      var tile = function (ic, n, t) { return "<div>" + zi(ic, 26) + "<b>" + n + "</b><small>" + t + "</small></div>"; };
      return '<div class="z2-sum">' + tile("i_star", c.stars, "النجوم") + tile("i_trophy", c.badges ? c.badges.counts().got : 0, "الأوسمة") + tile("i_blocks", played, "ألعاب مكتملة") + tile("i_castle", c.advn, "مغامرات منتهية") + "</div>" +
        '<div class="z2-lv">' + zi("i_rocket", 30) + "<div><p><b>المستوى " + (lv + 1) + " · " + esc(L[lv][0]) + "</b><small>" + (nx ? "باقي " + starsWord(nx[1] - c.stars) + " لمستوى «" + esc(nx[0]) + "»" : "وصلت أعلى مستوى، أحسنت!") + "</small></p>" + (nx ? bar(c.stars - L[lv][1], nx[1] - L[lv][1]) : bar(1, 1)) + "</div></div>";
    },
    companion: function () {
      var Z = window.ZRIF, s = Z && Z.on && Z.state && Z.state();
      if (!s) return "";
      var face = function (d, w) { return '<img src="' + esc(Z.src(d.img)) + '" alt="" width="' + w + '" height="' + w + '" loading="lazy">'; };
      var cur = '<button type="button" class="z2-cur" data-nav="companions" aria-label="' + (s.sel ? "رفيقي " + esc(s.sel.name) + "، تغيير الرفيق" : "اختيار الرفيق") + '">' + (s.sel ? face(s.sel, 48) + "<b>" + esc(s.sel.name) + "</b><small>رفيقي · غيّره</small>" : img("owl/owl-encouraging.webp", 48) + "<b>اختر رفيقك</b>" + (s.free ? "<small>هدية لك</small>" : "")) + "</button>";
      var mine = s.mine.filter(function (d) { return !s.sel || d.id !== s.sel.id; }).map(function (d) { return '<button type="button" class="za-fr" data-fr="' + esc(d.id) + '">' + face(d, 40) + "<b>" + esc(d.name) + "</b></button>"; }).join("");
      var lk = s.locked.slice(0, 3), sel = lk.filter(function (d) { return d.id === lockSel; })[0];
      var next = lk.map(function (d) { return '<button type="button" class="za-fr z2-off" data-lock="' + esc(d.id) + '" aria-expanded="' + (d === sel) + '" aria-label="' + esc(d.name) + "، مقفل: " + esc(d.cond) + '">' + face(d, 40) + "<b>" + esc(d.name) + "</b><small>🔒 " + d.have + "/" + d.cond_n + "</small></button>"; }).join("");
      return hd("شخصيتي ورفاق زاد", s.mine.length || "", '<button type="button" class="z2-more" data-nav="companions">كل الرفاق ‹</button>') +
        '<div class="z2-comp">' + cur + '<div class="za-strip" aria-label="رفاقي">' + mine + next + "</div></div>" +
        (sel ? '<p class="za-note">🔒 ' + esc(sel.name) + ": " + esc(sel.cond) + "</p>" : "");
    },
    goals: function (c) {
      var G = check(c, true);
      if (!G.length) return "";
      var todo = G.filter(function (x) { return !x.done; }).sort(function (a, b) { return b.n / b.of - a.n / a.of; }), done = G.filter(function (x) { return x.done; });
      var show = open.goals ? todo.concat(done) : todo.length ? todo.slice(0, 2) : done.slice(0, 1);
      return hd("أهدافي هذا الأسبوع", done.length + " من " + G.length, G.length > show.length || open.goals ? toggle("goals", "كل الأهداف") : "") + show.map(function (x) {
        return '<div class="z2-goal"><span><b>' + esc(x.g.title) + "</b>" + bar(x.n, x.of) + "</span><em>" + x.n + "/" + x.of + "</em>" +
          (x.done ? '<i class="za-stamp" aria-label="تحقق">★</i>' : '<button type="button" data-goal="' + esc(x.g.id) + '">ابدأ</button>') + "</div>";
      }).join("") + (open.goals ? '<p class="za-note">أختام جمعتها: <b>' + stamps(c) + "</b> ★ · الأهداف تتجدد كل أحد، ولا يضيع منك شيء إن لم تكملها</p>" : "");
    },
    badges: function (c) {
      if (!c.badges || !window.ZBADGE) return "";
      var B = window.ZBADGE, L = c.badges.list();
      var got = L.filter(function (x) { return x.got; }).sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
      if (B.merge) return merged(c, L, got);
      var head2 = hd("أوسمتي", got.length || "", toggle("badges", "عرض جميع الأوسمة"));
      if (open.badges) return head2 + R.badges(c).replace(/^<h2>.*?<\/h2>/, "");
      var near = L.filter(function (x) { return !x.got; }).sort(function (a, b) { return b.n / b.of - a.n / a.of || a.d.sort - b.d.sort; });
      var size = Math.min(8, Math.ceil(Math.max(got.length, 1) / 4) * 4);
      var cells = got.slice(0, 8);
      cells = cells.concat(near.slice(0, size - cells.length));
      if (!cells.length) return "";
      return head2 + '<div class="z2-bg">' + cells.map(function (x) {
        return '<button type="button" class="zbc2' + (x.got ? " got" : " z2-off") + '" data-zb="' + esc(x.d.key) + '"><span class="zbm zbm-' + esc(x.d.level) + (x.got ? " got" : "") + '" style="--s:40px"><img src="' + B.art(x.d.art) + '" alt="" loading="lazy"></span><b>' + esc(x.d.title) + "</b>" + (x.got ? "" : "<small>🔒 " + x.n + "/" + x.of + "</small>") + "</button>";
      }).join("") + "</div>";
    },
    progress: function (c) {
      var rows = AREAS.map(function (a) {
        var G = c.stage.filter(function (i) { return areaOf(c, i) === a[0]; });
        var dn = G.filter(c.played).length, ms = G.filter(c.mastered).length, qs = 0, qn = 0;
        var other = c.games.filter(function (i) { return c.stage.indexOf(i) < 0 && c.played(i) && areaOf(c, i) === a[0]; }).length;
        (c.quiz || []).forEach(function (x) { if (QZ[x.sj] === a[0]) { qs += +x.s || 0; qn += +x.n || 0; } });
        if (!G.length && !qn) return "";
        var pct = G.length ? (dn ? Math.max(1, Math.round(dn / G.length * 100)) : 0) : Math.round(qs / qn * 100);
        var det = (G.length ? "أكملت " + dn + " من " + G.length + " لعبة" + (ms ? " · أتقنت " + ms : "") + (other ? " · و" + other + " من مراحل أخرى" : "") : "") + (qn ? (G.length ? " · " : "") + "الاختبارات: " + qs + " إجابة صحيحة من " + qn : "");
        return '<div class="z2-dom">' + zi(a[3], 22) + "<b>" + a[1] + "</b>" + bar(pct, 100) + "<em>" + (G.length ? pct + "%" : qs + "/" + qn) + "</em></div>" + (open.progress ? '<p class="z2-det">' + det + "</p>" : "");
      }).join("");
      return rows ? hd("تقدمي التعليمي", "", toggle("progress", "عرض التفاصيل")) + rows + (open.progress ? '<p class="za-note">الأرقام من ألعابك واختباراتك في زاد فقط</p>' : "") : "";
    },
    log: function (c) {
      var E = events(c);
      return hd("سجل الإنجازات", "", E.length > 2 ? toggle("log", "عرض السجل الكامل") : "") + (E.length ? E.slice(0, open.log ? 30 : 2).map(function (e) {
        return '<div class="z2-ev">' + zi(e.ic, 22) + "<span><b>" + esc(e.t) + "</b>" + (e.s ? " · " + esc(e.s) : "") + "</span><time>" + when(e.d, c.today) + "</time></div>";
      }).join("") : '<p class="za-note">أكمل لعبة اليوم ليبدأ سجلك</p>');
    }
  };

  /* بعد دمج الشارات: عدد صغير، أحدث 4 أوسمة فقط، ورابط لكل الأوسمة بتصنيفاتها الأربعة */
  function medalBtn(x) {
    return '<button type="button" class="zbc2' + (x.got ? " got" : " z2-off") + '" data-zb="' + esc(x.d.key) + '"><span class="zbm zbm-' + esc(x.d.level) + (x.got ? " got" : "") + '" style="--s:40px"><img src="' + window.ZBADGE.art(x.d.art) + '" alt="" loading="lazy"></span><b>' + esc(x.d.title) + "</b>" + (x.got ? "" : "<small>🔒 " + (x.ext ? "" : x.n + "/" + x.of) + "</small>") + "</button>";
  }
  function merged(c, L, got) {
    var head2 = hd("أوسمتي", got.length ? (got.length === 1 ? "وسام واحد" : got.length === 2 ? "وسامان" : got.length <= 10 ? got.length + " أوسمة" : got.length + " وساماً") : "", toggle("badges", "عرض جميع الأوسمة"));
    if (open.badges) return head2 + R.badges(c).replace(/^<h2>.*?<\/h2>/, "");
    var near = L.filter(function (x) { return !x.got && !x.ext; }).sort(function (a, b) { return b.n / b.of - a.n / a.of || a.d.sort - b.d.sort; });
    if (!got.length) return head2 + '<p class="za-note">أكمل لعبتك الأولى ليظهر أول وسام لك</p><div class="z2-bg">' + near.slice(0, 4).map(medalBtn).join("") + "</div>";
    var nx = near[0];
    return head2 + '<div class="z2-bg">' + got.slice(0, 4).map(medalBtn).join("") + "</div>" +
      (nx ? '<button type="button" class="z2-next" data-zb="' + esc(nx.d.key) + '">القادم: ' + esc(nx.d.title) + " · " + nx.n + "/" + nx.of + "</button>" : "");
  }

  /* يعيد ترتيب صفحة «إنجازاتي» القديمة: الأقسام الجديدة أولًا، وما بقي منها (بأزراره) تحت «المزيد من رحلتي» */
  var ctx = null, root = null;
  function paint() {
    var box = root.querySelector(".za");
    CFG.sections.forEach(function (s) {
      var el = box.querySelector('[data-s="' + s.id + '"]');
      if (!el || s.id === "more") return;
      var h = "";
      if (s.on) { try { h = (slim ? S : R)[s.id](ctx); } catch (e) { console.error(e); } }
      el.innerHTML = h; el.hidden = !h;
      if (slim && s.id === "badges") el.classList.toggle("z2-wide", !!open.badges);
    });
  }
  function enhance(el, c) {
    if (!on) return;
    ctx = c; root = el;
    if (c.levelsRef && CFG.levels) c.levelsRef.splice.apply(c.levelsRef, [0, c.levelsRef.length].concat(CFG.levels));
    var keep = [];
    el.querySelectorAll(":scope > section").forEach(function (s) {
      var h = s.querySelector("h2"), t = h ? h.textContent : "";
      if (s.classList.contains("ach-hero") || s.classList.contains("zbsec") || /^آخر الإنجازات/.test(t)) s.remove(); else keep.push(s);
    });
    var st = el.querySelector(":scope > .ach-stats"); if (st) st.remove();
    var box = document.createElement("div");
    box.className = slim ? "za za2" : "za";
    box.innerHTML = '<header class="za-hero">' + img("owl/owl-success.webp", slim ? 58 : 92, "za-owl") + "<div><h1>إنجازاتي</h1><p>أحسنت يا " + esc(c.name) + (slim ? "! واصل إنجازاتك" : "! هذه رحلتك في عالم زاد") + "</p></div></header>" +
      CFG.sections.map(function (s) {
        return s.id === "more" ? (s.on ? '<details class="za-c za-more" data-s="more"' + (moreOpen ? " open" : "") + '><summary>المزيد من رحلتي</summary><div class="za-old"></div><p class="za-old-l"><a href="' + BASE + 'achievements/">أعمالي وشهاداتي ‹</a></p></details>' : "")
          : '<section class="za-c za-' + s.id + '" data-s="' + s.id + '"></section>';
      }).join("");
    el.appendChild(box);
    var old = box.querySelector(".za-old");
    keep.forEach(function (s) { if (old) old.appendChild(s); else s.hidden = true; });
    var more = box.querySelector(".za-more");
    if (more) more.addEventListener("toggle", function () { moreOpen = more.open; });
    paint();
    if (window.ZHERO && window.ZHERO.on) {
      var hs = document.createElement("section"); hs.className = "za-c za-heroes"; hs.hidden = true;
      var after = box.querySelector('[data-s="summary"]') || box.querySelector(".za-hero");
      after.insertAdjacentElement("afterend", hs); window.ZHERO.mount(hs);
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.more) { var k = b.dataset.more, was = b.getBoundingClientRect().top; open[k] = !open[k]; paint(); var nb = box.querySelector('[data-more="' + k + '"]'); if (nb) { window.scrollBy(0, nb.getBoundingClientRect().top - was); nb.focus({ preventScroll: true }); } }
      else if (b.dataset.lock) { lockSel = lockSel === b.dataset.lock ? "" : b.dataset.lock; var x = (box.querySelector(".z2-comp .za-strip") || {}).scrollLeft; paint(); var st2 = box.querySelector(".z2-comp .za-strip"); if (st2) st2.scrollLeft = x; }
      else if (b.dataset.tab) { tab = b.dataset.tab; paint(); }
      else if (b.dataset.log) { moreLog = !moreLog; paint(); }
      else if (b.dataset.fr) { if (window.ZRIF.choose(b.dataset.fr)) { ctx.cheer(b); paint(); } }
      else if (b.dataset.nav) ctx.nav(b.dataset.nav);
      else if (b.dataset.goal) {
        var g = CFG.goals.filter(function (x) { return x.id === b.dataset.goal; })[0];
        if (!g) return;
        if (g.type === "real") return ctx.nav("real");
        var D = dates(ctx), L = ctx.stage.filter(function (i) { return g.type !== "area" || areaOf(ctx, i) === g.area; });
        var ws = weekStart(ctx.today), pick = L.filter(function (i) { return !D[i]; })[0] || L.filter(function (i) { return !Object.keys(D[i]).some(function (d) { return d >= ws; }); })[0] || L[0];
        if (pick) ctx.open(pick);
      }
    });
    view();
  }
  /* عدّاد فتح الصفحة: تاريخ وعدد فقط، مرة في اليوم لكل متصفح، وبعد النشر فقط */
  function view() {
    if (!LIVE || !ctx || !ctx.db) return;
    try { if (localStorage.getItem("zad_ach_v") === ctx.today) return; localStorage.setItem("zad_ach_v", ctx.today); } catch (e) { return; }
    fetch(ctx.db.url + "/rest/v1/rpc/zad_ach_view", { method: "POST", headers: { apikey: ctx.db.key, Authorization: "Bearer " + ctx.db.key, "Content-Type": "application/json" }, body: "{}" }).catch(function () { /* */ });
  }
  function init(db, levelsRef) {
    if (!on) return;
    var apply = function () { if (CFG.levels && levelsRef) levelsRef.splice.apply(levelsRef, [0, levelsRef.length].concat(CFG.levels)); };
    apply();
    fetch(db.url + "/rest/v1/zad_ach_config?select=data&id=eq.1", { headers: { apikey: db.key, Authorization: "Bearer " + db.key } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        if (!rows || !rows[0]) return;
        CFG = merge(rows[0].data);
        try { localStorage.setItem("zach_cfg", JSON.stringify(rows[0].data)); } catch (e) { /* */ }
        apply();
      }).catch(function () { /* الجدول غير موجود بعد: تبقى القيم الافتراضية */ });
  }

  if (on && !/\/manage\//.test(location.pathname) && !document.querySelector('link[href*="ach.css"]')) {
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE + "games/ach.css?v=3"; document.head.appendChild(l);
  }
  window.ZACH = { get on() { return on; }, live: LIVE, init: init, enhance: enhance, check: check, merge: merge, SECTIONS: SECTIONS, AREAS: AREAS, GOAL_TYPES: GOAL_TYPES, DEF_GOALS: DEF_GOALS };
})();
