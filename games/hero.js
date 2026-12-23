/* ===== لوحة «أبطال زاد» (داخل «إنجازاتي») =====
   خلف معاينة: games/?zh=1#ach (إيقافها: ?zh=0). للزوار لا يتغير شيء ما دام LIVE=false.
   الترتيب والنقاط من الخادم فقط (maint/sql/2026-12-23_zad_heroes.sql). المتصفح يطلب الاحتساب ولا يرسل نقاطًا.
   لا يُرسل اسم الطفل: بصمة داخل حساب ولي الأمر فقط، والاسم المستعار من قائمتين ثابتتين. */
(function () {
  "use strict";
  var LIVE = false, on = LIVE;
  try {
    var q = location.search.match(/[?&]zh=([01])/);
    if (q) sessionStorage.setItem("zh", q[1]);
    var v = sessionStorage.getItem("zh");
    if (v !== null) on = v === "1";
  } catch (e) { /* */ }

  var SB = "https://zcnwzpevehudhnsuljdy.supabase.co";
  var KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjbnd6cGV2ZWh1ZGhuc3VsamR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIwNDc4MDIsImV4cCI6MjEwNzYyMzgwMn0.WNr3b4xybHT7bb7Z0lnDHJq3QimA5-Ds9x-Pwic5840";
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/games\/hero\.js.*$/, "") || "../";
  var W1 = ["نجم", "صقر", "شهاب", "قمر", "غيمة", "لؤلؤة", "زهرة", "موجة", "نسر", "وردة"];
  var W2 = ["العلم", "زاد", "الحروف", "الأرقام", "الفضاء", "البحر", "الصحراء", "الإبداع", "الهمّة", "النور"];
  var AV = ["games/chars/boy-160.png", "games/chars/girl1-160.png", "games/chars/girl2-160.png", "images/zad/1f981.webp", "images/zad/1f43c.webp", "images/zad/1f430.webp", "images/zad/1f42c.webp", "images/zad/1f427.webp", "images/zad/1f431.webp", "images/zad/1f428.webp"];
  var PER = { week: "هذا الأسبوع", month: "هذا الشهر", all: "الإجمالي" };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var name = function (r) { return (W1[r.w1] || "بطل") + " " + (W2[r.w2] || "زاد") + " " + (+r.num || ""); };
  var av = function (r, w) { return '<img src="' + BASE + (AV[r.avatar] || AV[3]) + '" alt="" width="' + w + '" height="' + w + '" loading="lazy" decoding="async">'; };

  /* ===== الحساب ===== */
  function sess() { try { return JSON.parse(localStorage.getItem("zad-sess")); } catch (e) { return null; } }
  async function token() {
    if (typeof window.ztok === "function") return window.ztok();
    var s = sess(); if (!s) return null;
    if (s.exp - 60000 >= Date.now()) return s.at;
    var r = await fetch(SB + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: s.rt }) });
    if (!r.ok) return null;
    var j = await r.json();
    localStorage.setItem("zad-sess", JSON.stringify({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, email: s.email, uid: s.uid }));
    return j.access_token;
  }
  async function rpc(fn, body) {
    var t = await token(); if (!t) throw Object.assign(new Error("signin"), { status: 401 });
    var r = await fetch(SB + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
    var j = null; try { j = await r.json(); } catch (e) { /* */ }
    if (!r.ok) throw Object.assign(new Error((j && j.message) || "خطأ " + r.status), { status: r.status });
    return j;
  }
  async function kidHash(player) {
    var s = sess(); if (!s || !player) return null;
    var b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("zh|" + s.uid + "|" + player));
    return Array.from(new Uint8Array(b)).slice(0, 8).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
  }
  var player = function () { try { return localStorage.getItem("hg_cur") || ""; } catch (e) { return ""; } };
  var sid = function () { try { return localStorage.getItem("hg_sid") || ""; } catch (e) { return ""; } };

  /* ===== طلب الاحتساب ===== */
  var QK = "zad_hero_q";
  var queue = function () { try { return JSON.parse(localStorage.getItem(QK)) || []; } catch (e) { return []; } };
  var saveQ = function (a) { try { localStorage.setItem(QK, JSON.stringify(a.slice(-30))); } catch (e) { /* */ } };
  function extras(name_) {
    var get = function (k) { try { return JSON.parse(localStorage.getItem(k + ":" + name_)) || {}; } catch (e) { return {}; } };
    var d = new Date(); d.setDate(d.getDate() - d.getDay());
    var ws = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    return { advs: Object.keys(get("hg_advd")).slice(0, 20), goals: Object.keys(get("hg_goals")[ws] || {}).slice(0, 20) };
  }
  var busy = null;
  function sync() {
    if (!on || busy) return busy || Promise.resolve();
    busy = (async function () {
      var p = player(), kid = await kidHash(p); if (!kid || !sid()) return;
      var cut = Date.now() - 47 * 3600e3, all = queue().filter(function (x) { return x.t > cut; });
      var mine = all.filter(function (x) { return x.p === p; }), x = extras(p);
      if (!mine.length && !x.advs.length && !x.goals.length) return;
      var r = await rpc("hero_claim", { p_kid: kid, p_sid: sid(), p_games: mine.map(function (m) { return m.g; }), p_advs: x.advs, p_goals: x.goals });
      var done = (r && r.done) || [];
      /* يبقى في الانتظار ما لم يصل سجله للخادم بعد (مثلًا بلا إنترنت) */
      saveQ(queue().filter(function (m) { return m.t > cut && !(m.p === p && done.indexOf(m.g) >= 0); }));
    })().catch(function () { /* يُعاد لاحقًا */ }).finally(function () { busy = null; });
    return busy;
  }
  if (on) document.addEventListener("zlife", function (e) {
    var d = e.detail || {};
    if (d.ev !== "srv_finish" || !d.game || !sess()) return;
    var p = player(); if (!p) return;
    var a = queue(); a.push({ p: p, g: d.game, t: Date.now() }); saveQ(a);
    setTimeout(sync, 4000);
  });

  /* ===== العرض ===== */
  var per = "";
  var head = '<div class="zh-h"><h2><img src="' + BASE + 'images/zad/i_trophy.webp" alt="" width="28" height="28"> أبطال زاد</h2></div>';
  var parentLink = function (t) { return '<a class="zh-link" href="' + BASE + "parent/" + (LIVE ? "" : "?zh=1") + '#heroes">' + t + "</a>"; };
  function view(b, mine) {
    var rows = b.rows || [], top = rows.slice(0, 3), rest = rows.slice(3);
    var tabs = (b.periods || []).length > 1 ? '<div class="zh-tabs" role="tablist">' + ["week", "month", "all"].filter(function (k) { return b.periods.indexOf(k) >= 0; }).map(function (k) { return '<button type="button" role="tab" data-per="' + k + '" aria-selected="' + (k === b.period) + '">' + PER[k] + "</button>"; }).join("") + "</div>" : "";
    var pod = [1, 0, 2].map(function (i) {
      var r = top[i]; if (!r) return '<li class="zh-p zh-p' + (i + 1) + ' zh-empty"><i>' + (i + 1) + "</i><small>ينتظر بطلًا</small></li>";
      return '<li class="zh-p zh-p' + (i + 1) + (r.me ? " me" : "") + '">' + (i === 0 ? '<span class="zh-crown" aria-hidden="true">👑</span>' : "") + '<span class="zh-av">' + av(r, i === 0 ? 64 : 50) + "<i>" + r.rank + "</i></span><b>" + esc(name(r)) + "</b><small>" + r.pts + " نقطة</small></li>";
    }).join("");
    var list = rest.map(function (r) { return '<li class="' + (r.me ? "me" : "") + '"><i>' + r.rank + "</i>" + av(r, 28) + "<b>" + esc(name(r)) + "</b><em>" + r.pts + "</em></li>"; }).join("");
    var me = "";
    if (mine && mine.blocked) me = "<p>مشاركتك متوقفة حاليًا، اسأل ولي أمرك.</p>";
    else if (mine && !mine.visible) me = "<p>أنت مخفي من اللوحة، ونقاطك محفوظة.</p>";
    else if (mine && b.me) me = "<p><b>أنت في المركز " + b.me.rank + "</b> برصيد " + b.me.pts + " نقطة، " + (b.me.rank === 1 ? "حافظ على تقدمك!" : "وواصل التعلم لتتقدم أكثر") + "</p>";
    else if (mine) me = "<p>أكمل لعبة لتجمع أول نقاطك وتظهر في الترتيب 🌱</p>";
    else me = "<p>لتشارك في الترتيب، اطلب من ولي أمرك تشغيل مشاركتك.</p>" + parentLink("لولي الأمر ‹");
    return head + tabs + (rows.length ? '<ol class="zh-pod">' + pod + "</ol>" + (list ? '<ol class="zh-list">' + list + "</ol>" : "") : '<p class="zh-note">لا أبطال بعد في هذه الفترة، كن أول بطل!</p>') +
      '<div class="zh-me">' + me + "</div>" +
      '<p class="zh-note">لعبة جديدة 10 · إتقانها 5 · مغامرة 30 · هدف أسبوعي 15 · يوم تعلّم 5</p>';
  }
  async function mount(el) {
    if (!on || !el) return;
    var show = function (h) { el.innerHTML = h; el.hidden = !h; };
    if (!sess()) return show(head + '<p class="zh-note">تظهر لوحة الأبطال للطلاب المسجلين بحساب الأسرة.</p>' + parentLink("لولي الأمر: التسجيل ‹"));
    try {
      await sync();
      var kid = await kidHash(player());
      var b = await rpc("hero_board", { p_period: per || null, p_kid: kid });
      if (!b || !b.on) return show("");
      var mine = (await rpc("hero_mine")).filter(function (x) { return x.kid === kid; })[0];
      per = b.period;
      show(view(b, mine));
      el.onclick = function (e) { var t = e.target.closest("[data-per]"); if (t) { per = t.dataset.per; mount(el); } };
    } catch (e) {
      if (e.status === 401) return show(head + parentLink("سجّل الدخول من جديد ‹"));
      show(LIVE ? "" : head + '<p class="zh-note">معاينة: اللوحة تنتظر تجهيز قاعدة البيانات.</p>');
    }
  }
  async function leave(player_) { if (!sess()) return; try { await rpc("hero_leave", { p_kid: await kidHash(player_) }); } catch (e) { /* */ } }

  if (on && !/\/manage\//.test(location.pathname)) {
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE + "games/hero.css?v=1"; document.head.appendChild(l);
  }
  window.ZHERO = { on: on, live: LIVE, mount: mount, sync: sync, leave: leave, rpc: rpc, kidHash: kidHash, name: name, av: av, W1: W1, W2: W2, AV: AV, PER: PER, base: BASE };
})();
