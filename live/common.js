/* تحدي زاد المباشر — مشترك (تجربة مخفية) */
window.ZC = (function () {
  "use strict";
  var W1 = ["النجم", "القمر", "الصقر", "الأسد", "النمر", "الدلفين", "البطل", "الفارس", "العالِم", "المستكشف"];
  var W2 = ["السريع", "الذكي", "الشجاع", "اللامع", "المبدع", "الهادئ", "النشيط", "المجتهد", "المرح", "الماهر"];
  var AV = ["boy", "girl1", "girl2"];
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var icon = function (c) { c = String(c).replace(/[^A-Za-z0-9_-]/g, ""); if (/^my_[0-9a-f]{32}$/.test(c)) return fn() + "?id=" + c.slice(3); return /^up_[0-9a-f]{32}$/.test(c) ? String(window.ATHR_SUPABASE_URL || "").replace(/["<>]/g, "") + "/storage/v1/object/public/quiz-media/zc/" + c.slice(3) + ".jpg" : c.indexOf("dg_") === 0 ? "../images/dig/" + c + ".svg" : c.indexOf("rd_") === 0 ? "../images/ready/" + c + ".svg" : "../images/zad/" + c + ".webp"; };
  /* صور الزوار: من دالة الخادم فقط، ولا تظهر إلا المعتمدة */
  function fn() { return String(window.ATHR_SUPABASE_URL || "").replace(/["<>]/g, "") + "/functions/v1/zc-img"; }
  /* فيديو السؤال: المعتمد فقط، من دالة الخادم */
  function vfn() { return String(window.ATHR_SUPABASE_URL || "").replace(/["<>]/g, "") + "/functions/v1/zc-vid"; }
  var isVid = function (c) { return /^vd_[0-9a-f]{32}$/.test(c || ""); };
  /* إعادة رسم الشاشة لا تعيد المقطع من أوله */
  function keep(app, h) {
    var old = app.querySelector("video.qvid"); app.innerHTML = h;
    var now = app.querySelector("video.qvid"); if (old && now && old.getAttribute("src") === now.getAttribute("src")) now.replaceWith(old);
  }
  function mine(q) { return [q.img].concat((q.choices || []).concat(q.targets || []).map(function (c) { return c.i; })).filter(function (c) { return /^my_[0-9a-f]{32}$/.test(c); }).map(function (c) { return c.slice(3); }); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-rep]"); if (!b) return;
    var was = b.textContent; b.disabled = true; b.textContent = "وصل بلاغك، شكراً";
    b.getAttribute("data-rep").split(",").forEach(function (id) {
      var v = id.indexOf("vd_") === 0;
      fetch(v ? vfn() : fn(), { method: "POST", headers: { "Content-Type": "application/json", apikey: window.ATHR_SUPABASE_PUBLISHABLE_KEY }, body: JSON.stringify({ action: "report", id: v ? id.slice(3) : id }) }).catch(function () { b.disabled = false; b.textContent = was; });
    });
  });
  var img = function (c, cls) { return '<img class="' + (cls || "") + (/^(my|up)_/.test(c) ? " photo" : "") + '" src="' + icon(c) + '" alt="">'; };
  /* صورة أُخفيت أو تعذّر تحميلها: لا نترك مربعاً مكسوراً */
  document.addEventListener("error", function (e) {
    var i = e.target; if (!i.matches || !i.matches("img.photo") || i.hidden) return;
    i.hidden = true;
    var o = i.closest(".opt");
    if (o && !o.querySelector("span")) { var s = document.createElement("span"); s.textContent = "الصورة غير متاحة"; o.appendChild(s); }
  }, true);
  var avatar = function (i) { return "../games/chars/" + AV[(i | 0) % AV.length] + "-160.png"; };
  /* الاسم الذي كتبه المشارك؛ ومن دخل من الصفحة القديمة يظهر باسمه القديم */
  var name = function (p) { return p.nick || W1[p.w1] + " " + W2[p.w2] + " " + p.num; };
  var face = function (p, cls) { return p.nick ? "" : '<img' + (cls ? ' class="' + cls + '"' : "") + ' src="' + avatar(p.avatar) + '" alt="">'; };
  /* اسم يكتبه المشارك ونتائج حسب الدور، وغرف جماعية للأعمار ١–٣ (منشورة). للتراجع: false */
  var NEW = true;
  /* المكتبة من «أنشئ مسابقة»، وطريقة النقاط والوقت حسب العمر (منشورة). للتراجع: false */
  var P2 = true;
  /* التحدي الذاتي بموعد نهائي (منشور). للتراجع: false */
  var P3 = true;
  /* فيديو في السؤال، يرفعه المنشئ من «مسابقاتي» (منشور). للتراجع: false */
  var P4 = true;
  /* المرحلة ٣: بنك الأسئلة والمعاينة والترتيب. معاينة فقط (?b3=1 في هذا اللسان، و?b3=0 يوقفها). النشر: true */
  var B3 = false;
  try {
    if (/[?&]b3=1(&|$)/.test(location.search)) sessionStorage.setItem("zc-b3", "1");
    if (/[?&]b3=0(&|$)/.test(location.search)) sessionStorage.removeItem("zc-b3");
    B3 = B3 || sessionStorage.getItem("zc-b3") === "1";
  } catch (e) { B3 = B3 || /[?&]b3=1(&|$)/.test(location.search); }
  /* المرحلة ٤: «رتّب» و«وصّل». إنشاؤهما معاينة فقط (?t4=1، و?t4=0 يوقفها). النشر: true */
  var T4 = false;
  try {
    if (/[?&]t4=1(&|$)/.test(location.search)) sessionStorage.setItem("zc-t4", "1");
    if (/[?&]t4=0(&|$)/.test(location.search)) sessionStorage.removeItem("zc-t4");
    T4 = T4 || sessionStorage.getItem("zc-t4") === "1";
  } catch (e) { T4 = T4 || /[?&]t4=1(&|$)/.test(location.search); }
  function question(q) {
    var h = q.ps ? '<p dir="auto">' + esc(q.ps) + "</p>" : "";
    h += '<div class="q' + (q.q.length > 150 ? " long" : "") + '" dir="auto">' + esc(q.q) + "</div>";
    if (q.img) h += '<div class="vis">' + img(q.img, "one") + "</div>";
    if (isVid(q.vid)) h += '<div class="vis"><video class="qvid" src="' + vfn() + "?id=" + q.vid.slice(3) + '#t=0.001" muted playsinline controls preload="metadata" controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback aria-label="مقطع السؤال"></video></div>';
    if (q.cnt) { h += '<div class="vis">'; for (var i = 0; i < Math.min(q.cnt[1], 30); i++) h += img(q.cnt[0]); h += "</div>"; }
    if (q.seq) h += '<div class="vis">' + q.seq.map(function (x) { return img(x); }).join("") + "<b>؟</b></div>";
    var rep = mine(q), what = rep.length ? "صورة" : "المقطع";
    if (isVid(q.vid)) rep.push(q.vid);
    if (rep.length) h += '<button type="button" class="btn mini light" data-rep="' + rep.join(",") + '">🚩 إبلاغ عن ' + what + "</button>";
    return h;
  }
  function options(q, o) {
    o = o || {};
    if (window.ZT && window.ZT.typed(q)) return window.ZT.html(q, o);
    return '<div class="opts n' + q.choices.length + '">' + q.choices.map(function (c, k) {
      var cls = "opt s" + k + (o.mine === k ? " mine" : "") + (o.answer != null ? (o.answer === k ? " right" : " dim") : "");
      return '<button type="button" class="' + cls + '" data-k="' + k + '"' + (o.off ? " disabled" : "") + '><i class="shp" aria-hidden="true">' + ["▲", "●", "■", "★"][k % 4] + "</i>" + (o.answer === k ? '<i class="tick" aria-hidden="true">✓</i>' : "") + (c.i ? img(c.i) : "") + (c.t != null ? '<span dir="auto">' + esc(c.t) + "</span>" : "") + (c.nm ? "<span>" + esc(c.nm) + "</span>" : "") + "</button>";
    }).join("") + "</div>";
  }
  function board(list, max) {
    return '<ol class="list">' + list.slice(0, max || 5).map(function (p, i) {
      return "<li><b>" + (["🥇", "🥈", "🥉"][i] || i + 1) + '</b>' + face(p) + '<span class="grow">' + esc(name(p)) + "</span><b>" + p.score + "</b></li>";
    }).join("") + "</ol>";
  }
  function podium(list) {
    var top = list.slice(0, 3), order = [1, 0, 2].filter(function (i) { return top[i]; });
    return '<div class="podium">' + order.map(function (i) {
      var p = top[i];
      return '<div class="step p' + (i + 1) + '">' + face(p) + '<span class="pn">' + esc(name(p)) + '</span><div class="block"><b>' + ["🥇", "🥈", "🥉"][i] + "</b><span>" + p.score + "</span></div></div>";
    }).join("") + "</div>";
  }
  function dots(cur, total) {
    var h = '<div class="dots" aria-hidden="true">';
    for (var i = 0; i < total; i++) h += '<i class="' + (i < cur ? "done" : i === cur ? "now" : "") + '"></i>';
    return h + "</div>";
  }
  /* قصاصات احتفال: CSS فقط، وتُلغى مع «تقليل الحركة» */
  function confetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var box = document.createElement("div"), col = ["#FFC700", "#c93655", "#1f6bbf", "#35c46f", "#AA84E6", "#ff9f43"];
    box.className = "confetti"; box.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 70; i++) {
      var p = document.createElement("i");
      p.style.cssText = "left:" + Math.random() * 100 + "%;background:" + col[i % col.length] + ";animation-delay:" + Math.random() * 0.7 + "s;animation-duration:" + (2.2 + Math.random() * 1.6) + "s";
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 4800);
  }
  /* العدّ التنازلي قبل السؤال: الخادم يؤخّر بدء الوقت ثلاث ثوانٍ */
  function countdown(ms) {
    var box = document.getElementById("cd");
    if (!(ms > 80)) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement("div"); box.id = "cd"; box.className = "cd"; box.setAttribute("aria-live", "assertive"); box.innerHTML = '<img src="../images/owl/owl-welcome.webp" alt=""><p>استعد!</p><b></b>'; document.body.appendChild(box); }
    var b = box.querySelector("b"), n = String(Math.min(3, Math.ceil(ms / 1000)));
    if (b.textContent !== n) b.textContent = n;
  }
  var TEAMS = ["الأحمر", "الأزرق", "الأخضر", "الأصفر"];
  /* نموذج الفريقين (معاينة ?tm=1): اسم يكتبه المضيف، وإلا لون الفريق */
  var TM = (function () { try { if (/[?&]tm=1(&|$)/.test(location.search)) sessionStorage.setItem("zc-tm", "1"); return sessionStorage.getItem("zc-tm") === "1"; } catch (e) { return false; } })();
  function teamName(k, names) { return (names && names[k - 1]) ? esc(names[k - 1]) : "الفريق " + TEAMS[k - 1]; }
  function team(k, names) { return k ? '<span class="tm t' + k + '" dir="auto">' + teamName(k, names) + "</span>" : ""; }
  function teamBoard(list, names) {
    return '<ol class="teams">' + list.map(function (t, i) {
      return '<li class="t' + t.team + '"><b>' + (["🥇", "🥈", "🥉"][i] || i + 1) + '</b><span class="grow" dir="auto">' + teamName(t.team, names) + "</span><b>" + t.score + "</b></li>";
    }).join("") + "</ol>";
  }
  var brand = '<div class="brand"><img src="../images/owl/owl-face.webp" alt=""><b>تحدي زاد المباشر</b></div>';
  /* معيار زاد: عمودان من 600px (البطاقات المحددة تنتقل إلى عمودها، وأحداثها تبقى) */
  function cols(root, a, b) {
    if (!document.documentElement.hasAttribute("data-zds")) return;
    var first = root.querySelector(a), second = root.querySelector(b); if (!first || !second) return;
    var box = document.createElement("div"); box.className = "zds-2";
    first.parentNode.insertBefore(box, first);
    [a, b].forEach(function (sel) { var col = document.createElement("div"); root.querySelectorAll(sel).forEach(function (n) { col.appendChild(n); }); box.appendChild(col); });
  }
  return { cols: cols, countdown: countdown, team: team, teamBoard: teamBoard, teamName: teamName, TM: TM, TEAMS: TEAMS, podium: podium, dots: dots, confetti: confetti, brand: brand, W1: W1, W2: W2, AV: AV, esc: esc, avatar: avatar, face: face, NEW: NEW, P2: P2, P3: P3, P4: P4, B3: B3, T4: T4, img: img, icon: icon, keep: keep, name: name, question: question, options: options, board: board };
})();
