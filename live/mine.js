/* «مسابقاتي»: مسابقات محفوظة (host.html?zm=1).
   الصلاحية بمفتاح سري على الجهاز = «رمز الاستعادة»، والخادم لا يحفظ إلا بصمته. */
(function () {
  "use strict";
  if (!/[?&]zm=1(&|$)/.test(location.search)) return;
  var app = document.getElementById("app"), C = window.ZC, sb = null;
  var KEY = "zc-lib-key", CACHE = "zc-lib", OWN = "zc-own", TAB = "zc-own-tab", DRAFT = "zc-draft";
  var ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  var LV = { "": "بدون تحديد", a2: "سنة إلى سنتين", a3: "٣ سنوات", a4: "٤ سنوات", a5: "٥ سنوات", a6: "٦ سنوات", g1: "الصف الأول", g2: "الصف الثاني", g3: "الصف الثالث", g4: "الصف الرابع" };
  var TIMES = [["0", "بلا مؤقت"], ["10", "10 ثوانٍ"], ["20", "20 ثانية"], ["30", "30 ثانية"], ["60", "60 ثانية"]];
  var ERR = { slow_down: "حُفظت مسابقات كثيرة، انتظر قليلاً ثم حاول", too_many: "وصلت إلى ٥٠ مسابقة، احذف بعضها", bad_image: "إحدى الصور غير مقبولة", bad_data: "المسابقة كبيرة جداً، قلّل الأسئلة", draft: "المسابقة مسودة: أكمل العنوان وكل سؤال", bad_video: "مقطع مرفوض أو محذوف: أزله من سؤاله", gone: "هذه المسابقة لم تعد موجودة", pending_images: "اختيار فيه صورة فقط لم تُعتمد بعد: اكتب له نصاً أو انتظر المراجعة", closed: "إنشاء المسابقات متوقف حالياً", bad_text: "في العنوان أو الأسئلة كلمة غير مناسبة، عدّلها ثم حاول" };
  /* رفع صور الجهاز (منشور؛ للإيقاف: UP = false) */
  var UP = true, pics = {}, asking = {};
  var UPERR = { slow_down: "رفعت صوراً كثيرة، انتظر ساعة", offline: "الرفع يحتاج اتصالاً", timeout: "الرفع تأخر، تأكد من الاتصال وأعد المحاولة", bad_image: "هذه الصورة غير مقبولة، جرّب صورة ثانية", bad_data: "هذه الصورة غير مقبولة، جرّب صورة ثانية", too_big: "الصورة كبيرة، جرّب صورة ثانية" };
  var STATE = { pending: "بانتظار المراجعة", rejected: "هذه الصورة غير مناسبة، جرّب صورة ثانية", approved: "" };
  function isMine(c) { return /^my_[0-9a-f]{32}$/.test(c || ""); }
  async function fnCall(body) {
    try {
      /* مهلة حتى لا يعلق «جارٍ الرفع» */
      var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 30000);
      try {
        var r = await fetch(window.ATHR_SUPABASE_URL + "/functions/v1/zc-img", { method: "POST", signal: ac.signal, headers: { "Content-Type": "application/json", apikey: window.ATHR_SUPABASE_PUBLISHABLE_KEY }, body: JSON.stringify(body) });
        return await r.json();
      } finally { clearTimeout(t); }
    } catch (e) { return { error: e && e.name === "AbortError" ? "timeout" : "offline" }; }
  }
  /* صورة صاحب المسابقة تُجلب بمفتاحه، حتى قبل اعتمادها */
  async function fetchPic(code) {
    if (pics[code] || asking[code]) return;
    asking[code] = true;
    var r = await fnCall({ action: "mine", key: key, id: code.slice(3) });
    if (!r.status) { asking[code] = false; return; }
    pics[code] = { status: r.status, src: r.data ? "data:image/jpeg;base64," + r.data : "../images/owl/owl-face.webp" };
    app.querySelectorAll('img[data-my="' + code + '"]').forEach(function (i) { i.src = pics[code].src; i.title = STATE[r.status]; });
    var n = $("#pn"); if (n && cur && sets[cur]) n.textContent = picNote(sets[cur]);
  }
  /* فيديو السؤال: يرفعه المنشئ (معاينة ?p4=1)، ولا يراه المشاركون قبل المراجعة */
  var vids = {}, VMAX = 8 * 1024 * 1024;
  var VSTATE = { pending: "بانتظار المراجعة", approved: "معتمد ✓", rejected: "مرفوض، أزله" };
  var VERR = { slow_down: "رفعت مقاطع كثيرة، انتظر ساعة", offline: "الرفع يحتاج اتصالاً", too_big: "المقطع أكبر من ٨ م.ب، قصّره", too_long: "المقطع أطول من ١٠ ثوانٍ، قصّره", codec: "صيغة المقطع غير مدعومة. في آيفون: الإعدادات ← الكاميرا ← التنسيقات ← «الأكثر توافقاً» ثم صوّر من جديد" };
  function vurl() { return window.ATHR_SUPABASE_URL + "/functions/v1/zc-vid"; }
  async function vidCall(body) {
    try {
      var r = await fetch(vurl(), { method: "POST", headers: { "Content-Type": "application/json", apikey: window.ATHR_SUPABASE_PUBLISHABLE_KEY }, body: JSON.stringify(body) });
      return await r.json();
    } catch (e) { return { error: "offline" }; }
  }
  async function fetchVid(code) {
    if (!vids[code]) {
      var r = await vidCall({ action: "mine", key: key, id: code.slice(3) });
      if (r.status) vids[code] = r;
    }
    var n = $("#vs"); if (n && n.dataset.vid === code && vids[code]) n.textContent = VSTATE[vids[code].status] || "";
    var p = $("#pn"); if (p && cur && sets[cur]) p.textContent = picNote(sets[cur]);
    return vids[code];
  }
  function vcodes(s) { return s.questions.map(function (q) { return q.vid; }).filter(Boolean); }
  function vidRow(e) {
    if (!C.P4 && !e.vid) return "";
    if (e.vid) fetchVid(e.vid);
    return "<div class='row'><span class='grow'>🎬 فيديو للسؤال" + (e.vid ? " <small id='vs' data-vid='" + C.esc(e.vid) + "'>" + (vids[e.vid] ? VSTATE[vids[e.vid].status] : "…") + "</small>" : " (اختياري)") + "</span>" +
      (e.vid ? "<button type='button' class='btn mini light2' id='vdel'>أزل المقطع</button>" : "<button type='button' class='btn mini' id='vadd'>أضف</button>") + "</div>";
  }
  /* مدة المقطع من الجهاز قبل الرفع (الخادم يتحقق أيضاً) */
  function duration(url) {
    return new Promise(function (ok) {
      var v = document.createElement("video"), t = setTimeout(function () { ok(0); }, 5000);
      v.preload = "metadata"; v.onloadedmetadata = function () { clearTimeout(t); ok(v.duration); }; v.onerror = function () { clearTimeout(t); ok(0); };
      v.src = url;
    });
  }
  function pickVideo() {
    var s = sets[cur], id = cur, q = s.questions[qi]; app.oninput = app.onchange = null;
    app.innerHTML = C.brand + "<div class='card panel'><h2>فيديو السؤال</h2><p><b>لا نقبل مقاطع فيها وجوه أطفال أو أصواتهم.</b></p><p><small>حتى ١٠ ثوانٍ و٨ م.ب. يُمسح الصوت وبيانات الموقع، ولا يراه المشاركون إلا بعد المراجعة.</small></p><div id='vp'></div><p class='err' id='e' role='alert'></p>" +
      "<label class='btn gold'>🎬 اختر مقطعاً<input type='file' id='vf' accept='video/mp4,video/quicktime' hidden></label> <button type='button' class='btn light2' id='back'>رجوع</button></div>";
    $("#back").onclick = function () { editor(); };
    var url = "";
    $("#vf").onchange = async function () {
      var f = this.files && this.files[0];
      this.value = "";
      if (!f) return;
      $("#vp").innerHTML = ""; msg("");
      if (f.size > VMAX) return msg(VERR.too_big);
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(f);
      var sec = await duration(url);
      if (sec > 10.5) return msg(VERR.too_long);
      $("#vp").innerHTML = "<video class='preview' src='" + url + "' muted playsinline controls preload='metadata'></video><button type='button' class='btn gold' id='vok'>ارفع المقطع</button>";
      $("#vok").onclick = async function () {
        var b = this; b.disabled = true; msg("جارٍ الرفع…");
        var r;
        try {
          var res = await fetch(vurl(), { method: "POST", headers: { "Content-Type": "video/mp4", "x-zc-key": key, apikey: window.ATHR_SUPABASE_PUBLISHABLE_KEY }, body: f });
          r = await res.json();
        } catch (e) { r = { error: "offline" }; }
        if (!r.code) { b.disabled = false; return msg(VERR[r.error] || "تعذّر قبول المقطع، جرّب مقطعاً آخر"); }
        vids[r.code] = { status: "pending" }; q.vid = r.code; URL.revokeObjectURL(url);
        if (cur !== id) return;
        touch(); editor();
      };
    };
  }
  function codes(s) {
    var a = [s.cover];
    s.questions.forEach(function (q) { a.push(q.img); q.c.concat(q.r || []).forEach(function (c) { a.push(c.i); }); });
    return a.filter(isMine);
  }
  function picNote(s) {
    var p = 0, x = 0;
    codes(s).forEach(function (c) { var v = pics[c]; if (v && v.status === "pending") p++; if (v && v.status === "rejected") x++; });
    var w = vcodes(s).filter(function (c) { return vids[c] && vids[c].status === "pending"; }).length;
    return (p ? "صور بانتظار المراجعة: " + p + ". تشوفها أنت، ولا تظهر للمشاركين حتى تُعتمد. " : "") + (x ? "صور غير مناسبة: " + x + "، بدّلها. " : "") + (w ? "مقاطع بانتظار المراجعة: " + w + ". لا تظهر للمشاركين حتى تُعتمد." : "");
  }
  function tag(code) {
    if (!isMine(code)) return '<img src="' + C.esc(icon(code)) + '" alt="">';
    fetchPic(code);
    return '<img data-my="' + code + '" src="' + C.esc(pics[code] ? pics[code].src : "../images/owl/owl-face.webp") + '" alt="">';
  }
  var ZDS = document.documentElement.hasAttribute("data-zds");
  if (ZDS) app.className = "zds zds-form zds-mine";
  var key = "", sets = {}, server = [], online = false, cur = null, qi = 0, view = "list", timer = 0, saving = {};

  function $(s) { return app.querySelector(s); }
  function all(s, f) { app.querySelectorAll(s).forEach(f); }
  function msg(t) { var e = $("#e"); if (e) e.textContent = t; }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function newKey() { return Array.from(crypto.getRandomValues(new Uint8Array(16)), function (b) { return ABC[b % 32]; }).join(""); }
  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    var h = Array.from(b, function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  function persist() { var all_ = {}; try { all_ = JSON.parse(get(CACHE)) || {}; } catch (e) { /* */ } all_[key] = sets; put(CACHE, JSON.stringify(all_)); }
  function restore() { try { sets = (JSON.parse(get(CACHE)) || {})[key] || {}; } catch (e) { sets = {}; } }
  function icon(c) { var x = document.createElement("div"); x.innerHTML = C.question({ q: "", img: c }); var i = x.querySelector("img"); return i ? i.getAttribute("src") : ""; }
  function picBtn(where, code, label) { return '<button type="button" class="pic" data-pic="' + where + '" aria-label="' + label + '">' + (code ? tag(code) : "🖼") + "</button>"; }
  function opt(list, v) { return list.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? " selected" : "") + ">" + x[1] + "</option>"; }).join(""); }
  function levels(v) { return opt(Object.keys(LV).map(function (k) { return [k, LV[k]]; }), v); }
  function day(t) { return t ? new Date(t).toLocaleDateString("ar-OM", { day: "numeric", month: "long" }) : ""; }
  function blankQ() { return { q: "", img: "", vid: "", c: [{ t: "" }, { t: "" }, { t: "" }, { t: "" }], answer: 0, why: "", sec: "", x2: false, kind: "", r: [] }; }
  function emptyQ(q) { return !q.q.trim() && !q.img && !q.vid && !q.why && !q.c.concat(q.r || []).some(function (c) { return (c.t || "").trim() || c.i; }); }
  function doneQ(q) { if (q.kind) return typeof window.ZT.built(q) === "object"; var a = q.c[q.answer]; return q.q.trim().length > 1 && q.c.filter(function (c) { return (c.t || "").trim() || c.i; }).length > 1 && !!a && !!((a.t || "").trim() || a.i); }
  function filled(s) { return s.questions.filter(function (q) { return !emptyQ(q); }); }
  function isReady(s) { var q = filled(s); return !!s.title.trim() && q.length > 0 && q.every(doneQ); }
  function worth(s) { return !!(s.base || s.title.trim() || filled(s).length); }

  async function rpc(name, args) {
    try {
      if (!sb) sb = await window.athrLoadSupabase();
      var r = await sb.rpc(name, args);
      if (r.error) return { offline: !r.error.code, error: r.error.message || "error" };
      if (r.data && r.data.error) return { error: r.data.error };
      return { data: r.data };
    } catch (e) { return { offline: true, error: "offline" }; }
  }
  /* الحفظ: على الجهاز فوراً، وعلى الخادم بعد لحظات، ويُعاد عند رجوع الاتصال */
  function state() {
    var e = $("#st"); if (!e || !cur) return;
    var s = sets[cur];
    e.textContent = !s || !worth(s) ? "تُحفظ تلقائياً" : !s.dirty ? "محفوظ ✓" : saving[cur] ? "جارٍ الحفظ…" : "محفوظ على جهازك، ينتظر الاتصال";
  }
  async function sync(id) {
    var s = sets[id];
    if (!s || !s.dirty || saving[id] || !worth(s)) return;
    saving[id] = true; state();
    var v = s.v;
    var r = await rpc("zc_set_save", { p_key: key, p_id: id, p_title: s.title, p_cover: s.cover || null, p_level: s.level, p_questions: filled(s), p_base: s.base || null });
    saving[id] = false;
    if (sets[id] !== s) return;
    if (r.data) {
      s.base = r.data.updated_at; s.dirty = s.v !== v; persist(); state();
      if (s.dirty) return sync(id);
      return;
    }
    if (r.error === "stale" || (r.error === "gone" && s.base)) {
      /* تغيّرت من جهاز آخر: لا نكتب فوقها، نحفظ ما عندك كنسخة */
      var nid = uuid(); s.base = null; s.title = ("نسخة: " + s.title).slice(0, 80); sets[nid] = s; delete sets[id];
      if (cur === id) cur = nid;
      persist(); if (cur === nid && view === "edit") editor("عُدّلت المسابقة من جهاز آخر، فحُفظ ما عندك كنسخة مستقلة");
      return sync(nid);
    }
    persist(); state();
    if (!r.offline && cur === id) msg(ERR[r.error] || "تعذّر الحفظ، حاول مرة أخرى");
  }
  function syncAll() { return Object.keys(sets).reduce(function (p, id) { return p.then(function () { return sync(id); }); }, Promise.resolve()); }
  function touch() {
    var s = sets[cur]; if (!s) return;
    s.dirty = true; s.v = (s.v || 0) + 1; s.updated_at = new Date().toISOString(); persist(); state();
    clearTimeout(timer); var id = cur; timer = setTimeout(function () { sync(id); }, 2000);
  }
  window.addEventListener("online", syncAll);
  window.addEventListener("online", function () { app.querySelectorAll("img[data-my]").forEach(function (i) { fetchPic(i.getAttribute("data-my")); }); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") syncAll(); });
  setInterval(function () { if (!document.hidden) syncAll(); }, 15000);

  /* ---------- قائمة مسابقاتي ---------- */
  async function list(note) {
    view = "list"; cur = null; app.oninput = app.onchange = null;
    await syncAll();
    var r = await rpc("zc_set_list", { p_key: key });
    online = !!r.data;
    if (online) {
      server = r.data;
      /* ما حُذف من جهاز آخر ولا تعديل معلّق عليه يُزال من الذاكرة المحلية */
      var ids = {}; server.forEach(function (x) { ids[x.id] = true; });
      Object.keys(sets).forEach(function (id) { if (!ids[id] && !sets[id].dirty) delete sets[id]; });
      persist();
    }
    draw(note || (online ? "" : "لا يوجد اتصال: تظهر المسابقات المحفوظة على هذا الجهاز"));
  }
  function cards() {
    var by = {};
    server.forEach(function (x) { by[x.id] = x; });
    Object.keys(sets).forEach(function (id) {
      var s = sets[id];
      if (!worth(s) || (!s.dirty && by[id])) return;
      var o = by[id] || {};
      by[id] = { id: id, title: s.title, cover: s.cover, level: s.level, count: filled(s).length, ready: isReady(s), created_at: o.created_at || s.created_at, updated_at: s.updated_at, rounds: o.rounds || 0, pending: s.dirty };
    });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return String(b.updated_at).localeCompare(String(a.updated_at)); });
  }
  function oldDraft() { try { var v = JSON.parse(get(DRAFT)); return v && Array.isArray(v.list) && v.list.length && get("zc-lib-imported") !== JSON.stringify(v.list) ? v : null; } catch (e) { return null; } }
  function draw(note) {
    var c = cards(), d = oldDraft();
    var newBtn = "<button type='button' class='btn gold" + (ZDS ? "" : " big") + "' id='new'>➕ مسابقة جديدة</button>";
    app.innerHTML = (ZDS ? "<header class='zds-head'><img src='../images/owl/owl-face.webp' alt=''><h1>مسابقاتي</h1>" + newBtn + "</header>" : C.brand + "<h1>مسابقاتي</h1>" + newBtn) +
      (d ? "<div class='card panel'><p>عندك مسودة على هذا الجهاز فيها " + d.list.length + " سؤال</p><button type='button' class='btn' id='imp'>أضفها إلى مسابقاتي</button></div>" : "") +
      "<p class='err' id='e' role='alert'>" + C.esc(note) + "</p>" +
      (c.length ? "<div class='sets'>" + c.map(function (s) {
        return "<article class='set' data-id='" + s.id + "'><div class='scover'>" + (s.cover ? tag(s.cover) : "<img src='../images/owl/owl-face.webp' alt=''>") + "</div>" +
          "<h3 dir='auto'>" + C.esc(s.title || "بدون عنوان") + "</h3><span class='badge " + (s.ready ? "ok" : "no") + "'>" + (s.ready ? "جاهزة" : "مسودة") + "</span>" +
          "<p>" + s.count + " سؤال · " + (s.level ? LV[s.level] : "بدون صف") + "</p><small>أُنشئت " + day(s.created_at) + " · عُدّلت " + day(s.updated_at) + "</small>" +
          (s.pending ? "<small class='pend'>محفوظة على جهازك، تنتظر الاتصال</small>" : "") +
          "<div class='acts'><button type='button' class='btn mini gold' data-run" + (s.ready && !s.pending ? "" : " disabled") + ">▶ تشغيل</button><button type='button' class='btn mini' data-edit>تعديل</button><button type='button' class='btn mini light2' data-copy>نسخ</button><button type='button' class='btn mini light2' data-del>حذف</button>" +
          (s.rounds ? "<button type='button' class='btn mini light2' data-his>السجل (" + s.rounds + ")</button>" : "") + "</div></article>";
      }).join("") + "</div>" : "<p>لا توجد مسابقات محفوظة بعد</p>") +
      "<details class='card panel'><summary>فتح مسابقاتي على جهاز ثاني</summary><p>هذا رمز الاستعادة. احتفظ به، ولا تعطه أحداً: من معه الرمز يعدّل مسابقاتك ويحذفها. إن ضاع الرمز ومُسحت بيانات المتصفح لا يمكن استرجاعها.</p><button type='button' class='btn' id='show'>أظهر الرمز</button><div class='rcode' id='rc' hidden dir='ltr'></div>" +
      "<label class='f'>عندي رمز من جهاز ثاني<input class='note' id='other' dir='ltr' autocomplete='off' autocapitalize='characters' maxlength='24' placeholder='XXXX-XXXX-XXXX-XXXX'></label><button type='button' class='btn light2' id='use'>استخدم الرمز</button></details>" +
      "<p><a class='btn light mini' href='host.html'>رجوع</a></p>";
    $("#new").onclick = function () { create(); };
    if ($("#imp")) $("#imp").onclick = function () {
      create({ title: d.title || "مسودتي", questions: d.list.map(function (q) {
        var x = blankQ(); x.q = q.q; x.img = q.img || ""; x.answer = q.answer; x.why = q.why || ""; x.sec = q.sec || "";
        q.choices.forEach(function (ch, k) { x.c[k] = { t: ch.t || "", i: ch.i }; }); return x;
      }) });
      put("zc-lib-imported", JSON.stringify(d.list));
      touch(); editor("أُضيفت المسودة إلى مسابقاتك");
    };
    $("#show").onclick = function () { var e = $("#rc"); e.textContent = key.replace(/(.{4})(?=.)/g, "$1-"); e.hidden = false; };
    $("#use").onclick = function () {
      var k = $("#other").value.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
      if (!/^[0-9A-HJKMNP-TV-Z]{16}$/.test(k)) return msg("الرمز ١٦ حرفاً ورقماً، تأكد منه");
      if (k === key) return msg("هذا هو رمز هذا الجهاز");
      var b = $("#use");
      if (b.textContent !== "تأكيد") { b.textContent = "تأكيد"; return msg("احتفظ برمزك الحالي أولاً إن كان عندك مسابقات، ثم اضغط «تأكيد»"); }
      key = k; put(KEY, key); server = []; restore(); list();
    };
    all(".set", function (card) {
      var id = card.dataset.id, q = function (s) { return card.querySelector(s); };
      q("[data-edit]").onclick = function () { open(id); };
      q("[data-run]").onclick = function () { runScreen(id); };
      q("[data-copy]").onclick = async function () {
        this.disabled = true;
        var r = await rpc("zc_set_copy", { p_key: key, p_id: id });
        if (!r.data) { this.disabled = false; return msg(ERR[r.error] || "النسخ يحتاج اتصالاً"); }
        list("أُنشئت نسخة مستقلة");
      };
      q("[data-del]").onclick = async function () {
        if (this.textContent !== "تأكيد الحذف") { this.textContent = "تأكيد الحذف"; return; }
        var s = sets[id];
        if (s && !s.base) { delete sets[id]; persist(); return list(); }
        this.disabled = true;
        var r = await rpc("zc_set_delete", { p_key: key, p_id: id });
        if (!r.data && r.error !== "gone") { this.disabled = false; return msg("الحذف يحتاج اتصالاً"); }
        delete sets[id]; server = server.filter(function (x) { return x.id !== id; }); persist(); fnCall({ action: "clean", key: key }); vidCall({ action: "clean", key: key }); list("حُذفت المسابقة");
      };
      if (q("[data-his]")) q("[data-his]").onclick = function () { history(id); };
    });
  }
  function create(from) {
    var now = new Date().toISOString();
    cur = uuid();
    sets[cur] = { title: "", cover: "", level: "", questions: [blankQ()], base: null, dirty: false, v: 0, created_at: now, updated_at: now };
    if (from) { sets[cur].title = String(from.title).slice(0, 80); sets[cur].questions = from.questions; }
    qi = 0; if (!from) editor();
  }
  async function open(id) {
    var s = sets[id];
    if (!s || !s.dirty) {
      var r = await rpc("zc_set_get", { p_key: key, p_id: id });
      if (r.data) {
        var d = r.data;
        s = sets[id] = { title: d.title, cover: d.cover || "", level: d.level, base: d.updated_at, dirty: false, v: 0, updated_at: d.updated_at, created_at: (server.filter(function (x) { return x.id === id; })[0] || {}).created_at,
          questions: d.questions.map(function (q) { var x = blankQ(); x.q = q.q; x.img = q.img; x.vid = q.vid || ""; x.answer = q.answer; x.why = q.why; x.sec = q.sec; x.x2 = !!q.x2; q.c.forEach(function (c, k) { x.c[k] = { t: c.t || "", i: c.i }; }); if (q.kind) { x.kind = q.kind; x.r = window.ZT.pad(q.r, 3); } return x; }) };
        persist();
      } else if (!s) return msg(ERR[r.error] || "فتح المسابقة يحتاج اتصالاً");
    }
    cur = id; qi = 0; if (!s.questions.length) s.questions.push(blankQ()); editor();
  }

  /* ---------- المرحلة ٣ (?b3=1) ---------- */
  var feats = null;
  function asked(q) {
    if (q.kind) { var b = window.ZT.built(q); if (typeof b === "object") { b.vid = q.vid; return b; } }
    var ch = [], ans = -1;
    q.c.forEach(function (c, k) { if (!(c.t || "").trim() && !c.i) return; if (k === q.answer) ans = ch.length; var x = {}; if ((c.t || "").trim()) x.t = c.t.trim(); if (c.i) x.i = c.i; ch.push(x); });
    return { q: q.q.trim(), img: q.img, vid: q.vid, choices: ch, answer: ans, why: q.why, sec: q.sec, x2: q.x2 };
  }
  function likeNote(s, k) {
    if (emptyQ(s.questions[k])) return "";
    var t = window.ZCB.twin(asked(s.questions[k]), s.questions.slice(0, k).map(asked));
    return t < 0 ? "" : " <small class='dup'>يشبه السؤال " + (t + 1) + "</small>";
  }
  function fromBank() {
    var s = sets[cur], id = cur; view = "bank";
    window.ZCB.pick({ app: app, sb: sb, ownPics: true, level: s.level, have: filled(s).map(asked), max: 30 - filled(s).length, back: function () { cur = id; editor(); },
      add: function (got) {
        cur = id;
        s.questions = filled(s).concat(got.map(function (q) {
          var x = blankQ(); x.q = q.q; x.img = q.img || ""; x.vid = q.vid || ""; x.answer = q.answer; x.why = q.why || ""; x.sec = q.sec || ""; x.x2 = !!q.x2;
          q.choices.forEach(function (c, k) { x.c[k] = { t: c.t || "", i: c.i }; }); if (q.kind) { x.kind = q.kind; x.r = window.ZT.pad(q.targets, 3); } return x;
        })).slice(0, 30);
        qi = 0; touch(); editor("أُضيفت الأسئلة من البنك");
      } });
  }

  /* ---------- المحرر ---------- */
  var types = null;
  function editor(note) {
    view = "edit";
    var s = sets[cur]; if (!s) return list();
    if (qi >= s.questions.length) qi = s.questions.length - 1;
    var e = s.questions[qi];
    if (C.B3 && !feats) {
      feats = { x2: false };
      (async function () { try { if (!sb) sb = await window.athrLoadSupabase(); feats = await window.ZCB.features(sb); if (feats.x2 && view === "edit" && cur) editor(note); } catch (er) { /* */ } })();
    }
    /* المرحلة ٤: نوعا «رتّب» و«وصّل»، ويظهران إن قبلتهما القاعدة (أو كان السؤال منهما) */
    if (C.T4 && types === null) {
      types = false;
      (async function () { try { if (!sb) sb = await window.athrLoadSupabase(); types = await window.ZT.supported(sb); if (types && view === "edit" && cur) editor(note); } catch (er) { /* */ } })();
    }
    var typedOn = !!e.kind || !!(C.T4 && types);
    app.innerHTML = C.brand + "<h1>تعديل المسابقة</h1><p class='chip' id='st' role='status'></p>" +
      "<div class='card panel'><label class='f'>عنوان المسابقة<input class='note' id='ti' maxlength='80' placeholder='مثلاً: مسابقة العائلة' value='" + C.esc(s.title) + "'></label>" +
      "<label class='f'>الصف أو العمر<select id='lv'>" + levels(s.level) + "</select></label>" +
      "<div class='row'><span class='grow'>صورة الغلاف (اختيارية)</span>" + picBtn("cover", s.cover, "صورة الغلاف") + "</div></div>" +
      "<div class='card'><p>الأسئلة: " + s.questions.length + "</p><ul class='list'>" + s.questions.map(function (q, k) {
        return "<li" + (k === qi ? " class='on'" : "") + "><span class='grow' dir='auto'>" + (k + 1) + ". " + C.esc(q.q || "(سؤال جديد)") + (emptyQ(q) || doneQ(q) ? "" : " <small>ناقص</small>") + (q.kind ? " <small>" + window.ZT.NAMES[q.kind] + "</small>" : "") + (C.B3 ? (q.x2 ? " <span class='x2'>×٢</span>" : "") + likeNote(s, k) : "") + "</span>" + (C.B3 ? window.ZCB.moves(k, s.questions.length) : "") + "<button type='button' class='btn mini' data-q='" + k + "'>تعديل</button><button type='button' class='btn mini light2' data-qdel='" + k + "'>حذف</button></li>";
      }).join("") + "</ul></div>" +
      "<div class='card panel qform'>" + (C.B3 ? "<button type='button' class='btn light bankbtn' id='bank'>🗂 اختر من بنك الأسئلة</button>" : "") + "<h2>السؤال " + (qi + 1) + "</h2>" + (typedOn ? window.ZT.kinds(e) : "") + "<label class='f'>السؤال<textarea class='note' id='qq' maxlength='200' rows='2'>" + C.esc(e.q) + "</textarea></label>" +
      "<div class='row'><span class='grow'>صورة للسؤال (اختيارية)</span>" + picBtn("q", e.img, "صورة السؤال") + "</div>" + vidRow(e) + 
      (e.kind ? window.ZT.fields(e, picBtn) + "<button type='button' class='btn light' id='try'>👁 جرّب السؤال</button>" :
      "<p><small>اضغط الدائرة بجانب الإجابة الصحيحة</small></p>" +
      e.c.map(function (c, k) {
        return "<div class='row'><input type='radio' name='ok' value='" + k + "'" + (e.answer === k ? " checked" : "") + " aria-label='الإجابة الصحيحة " + (k + 1) + "'><input class='note grow' data-c='" + k + "' maxlength='60' placeholder='اختيار " + (k + 1) + (k > 1 ? " (اختياري)" : "") + "' value='" + C.esc(c.t || "") + "'>" + picBtn(k, c.i, "صورة الاختيار " + (k + 1)) + "</div>";
      }).join("")) +
      "<details><summary>إضافات لهذا السؤال</summary><label class='f'>شرح يظهر بعد الإجابة<input class='note' id='qw' maxlength='200' value='" + C.esc(e.why) + "'></label><label class='f'>وقت هذا السؤال<select id='qt'>" + opt([["", "مثل وقت المسابقة"]].concat(TIMES), e.sec) + "</select></label>" + (C.B3 && feats && feats.x2 ? "<label class='f'>نقاط السؤال<select id='qp'>" + opt([["1", "عادية"], ["2", "مضاعفة ×٢"]], e.x2 ? "2" : "1") + "</select></label>" : "") + "</details>" +
      "<button type='button' class='btn' id='add'>➕ سؤال آخر</button></div>" +
      "<p class='pend' id='pn'>" + C.esc(picNote(s)) + "</p><p class='err' id='e' role='alert'>" + C.esc(note || "") + "</p><button type='button' class='btn gold' id='save'>حفظ</button> " + (C.B3 ? "<button type='button' class='btn light' id='pvw'>👁 معاينة</button> " : "") + "<button type='button' class='btn light' id='back'>رجوع إلى مسابقاتي</button>" +
      "<p><small>لا تكتب أسماء أطفال حقيقية في الأسئلة</small></p>";
    C.cols(app, ".card:not(.qform)", ".qform");
    state();
    app.oninput = app.onchange = function (ev) {
      var t = ev.target;
      if (t.id === "ti") s.title = t.value;
      else if (t.id === "lv") s.level = t.value;
      else if (t.id === "qq") { e.q = t.value; var on = $(".list li.on .grow"); if (on) on.textContent = (qi + 1) + ". " + (t.value || "(سؤال جديد)"); }
      else if (t.id === "qw") e.why = t.value;
      else if (t.id === "qt") e.sec = t.value;
      else if (t.id === "qp") e.x2 = t.value === "2";
      else if (t.name === "ok") e.answer = +t.value;
      else if (t.dataset.c != null) (e.c[+t.dataset.c] || (e.c[+t.dataset.c] = {})).t = t.value;
      else if (t.dataset.r != null && t.tagName === "INPUT") { e.r = window.ZT.pad(e.r, 3); e.r[+t.dataset.r].t = t.value; }
      else return;
      touch();
    };
    all("[data-kind]", function (b) {
      b.onclick = function () { e.kind = b.dataset.kind; if (e.kind) e.r = window.ZT.pad(e.r, 3); touch(); editor(); };
    });
    if ($("#try")) $("#try").onclick = function () {
      var b = window.ZT.built(e);
      if (typeof b === "string") return msg(b);
      window.ZT.tryIt(b);
      /* صور المنشئ الخاصة تُجلب بمفتاحه */
      document.querySelectorAll(".zt-over img.photo").forEach(function (i) {
        codes(s).forEach(function (c) { if (pics[c] && i.getAttribute("src") === icon(c)) i.src = pics[c].src; });
      });
    };
    if ($("#vadd")) $("#vadd").onclick = pickVideo;
    if ($("#bank")) $("#bank").onclick = fromBank;
    all("[data-mv]", function (b) {
      b.onclick = function () {
        var p = b.dataset.mv.split(":"), k = +p[0], to = k + +p[1], x = s.questions[k];
        s.questions[k] = s.questions[to]; s.questions[to] = x;
        if (qi === k) qi = to; else if (qi === to) qi = k;
        touch(); editor();
      };
    });
    if ($("#pvw")) $("#pvw").onclick = async function () {
      if (!isReady(s)) return msg("أكمل العنوان وكل سؤال ثم عاين");
      var id = cur; clearTimeout(timer); await sync(id);
      if (cur !== id) return;
      view = "preview";
      window.ZCB.preview({ app: app, title: s.title, secs: 20, questions: filled(s).map(asked), back: function () { cur = id; editor(); }, start: function () { cur = null; list().then(function () { runScreen(id); }); } });
    };
    if ($("#vdel")) $("#vdel").onclick = function () { e.vid = ""; touch(); editor(); };
    all("[data-pic]", function (b) { b.onclick = function () { pick(b.dataset.pic); }; });
    all("[data-q]", function (b) { b.onclick = function () { qi = +b.dataset.q; editor(); }; });
    all("[data-qdel]", function (b) {
      b.onclick = function () {
        if (b.textContent !== "تأكيد الحذف") { b.textContent = "تأكيد الحذف"; return; }
        var k = +b.dataset.qdel; s.questions.splice(k, 1);
        if (!s.questions.length) s.questions.push(blankQ());
        if (qi > k) qi--;
        touch(); editor();
      };
    });
    $("#add").onclick = function () {
      if (s.questions.length >= 30) return msg("الحد ٣٠ سؤالاً");
      if (emptyQ(e)) return msg("اكتب هذا السؤال أولاً");
      s.questions.push(blankQ()); qi = s.questions.length - 1; editor();
    };
    $("#save").onclick = async function () {
      if (!worth(s)) return msg("اكتب عنواناً أو سؤالاً أولاً");
      clearTimeout(timer); var id = cur;
      while (saving[id]) await new Promise(function (ok) { setTimeout(ok, 150); }); /* حفظ تلقائي جارٍ: ننتظره حتى تظهر رسالة «حُفظت» */
      s.dirty = true; await sync(id);
      if (cur && sets[cur] && !sets[cur].dirty) msg(isReady(sets[cur]) ? "حُفظت، وهي جاهزة للتشغيل" : "حُفظت كمسودة: تجهز بعد العنوان وإكمال كل سؤال");
    };
    $("#back").onclick = function () {
      clearTimeout(timer);
      if (!worth(s)) { delete sets[cur]; persist(); }
      list();
    };
  }
  /* صور زاد الجاهزة، أو صورة من الجهاز */
  function pick(where) {
    var s = sets[cur], id = cur; app.oninput = app.onchange = null;
    function use(c) {
      if (where === "cover") s.cover = c; else if (where === "q") s.questions[qi].img = c; else if (where.charAt(0) === "r") { var z = s.questions[qi]; z.r = window.ZT.pad(z.r, 3); z.r[+where.slice(1)].i = c || undefined; } else s.questions[qi].c[+where].i = c || undefined;
      cur = id; touch(); editor();
    }
    app.innerHTML = C.brand + "<div class='card panel'><h2>اختر صورة</h2>" + (UP ? "<label class='btn gold'>📷 أضف صورة من جهازك<input type='file' id='up' accept='image/*' hidden></label><p><small>لا ترفع صور أطفال أو وجوه أشخاص. الصورة تبقى خاصة بك، ولا يشوفها المشاركون إلا بعد المراجعة.</small></p><p class='err' id='e' role='alert'></p><p>أو من رسومات زاد:</p>" : "") + "<div class='pics'>" + window.ZCPICS.map(function (p) {
      return "<button type='button' class='pic' data-code='" + p + "'><img src='" + C.esc(icon(p)) + "' alt=''></button>";
    }).join("") + "</div><button type='button' class='btn light2' data-code=''>بلا صورة</button><button type='button' class='btn light2' id='back'>رجوع</button></div>";
    $("#back").onclick = function () { editor(); };
    all("[data-code]", function (b) { b.onclick = function () { use(b.dataset.code); }; });
    if ($("#up")) $("#up").onchange = async function () {
      var f = this.files && this.files[0];
      if (!f) return;
      var url;
      try { url = await shrink(f); } catch (e) { return msg("تعذّر قراءة الصورة، جرّب صورة ثانية"); }
      app.innerHTML = C.brand + "<div class='card panel'><h2>معاينة الصورة</h2><img class='preview' id='pv' alt='معاينة'><p class='err' id='e' role='alert'></p><button type='button' class='btn gold' id='ok'>اعتمد الصورة</button><button type='button' class='btn light2' id='again'>غيّرها</button><button type='button' class='btn light2' id='no'>إلغاء</button></div>";
      $("#pv").src = url;
      $("#again").onclick = function () { pick(where); };
      $("#no").onclick = function () { editor(); };
      $("#ok").onclick = async function () {
        var b = this; b.disabled = true; msg("جارٍ الرفع…");
        var r = await fnCall({ action: "upload", key: key, data: url.split(",")[1] });
        if (!b.isConnected) return; /* ألغى أو غيّر الصورة أثناء الرفع */
        if (!r.code) { b.disabled = false; return msg(UPERR[r.error] || "تعذّر الرفع، حاول مرة أخرى"); }
        pics[r.code] = { status: "pending", src: url }; use(r.code);
      };
    };
  }

  /* تصغير الصورة على الجهاز، وإعادة رسمها تحذف بيانات الموقع المخفية فيها */
  async function shrink(file) {
    if (!/^image\//.test(file.type) || file.size > 25e6) throw new Error("type");
    var url = URL.createObjectURL(file), img = new Image();
    try {
      await new Promise(function (ok, no) { img.onload = ok; img.onerror = no; img.src = url; });
      var side = 1024, out = "";
      while (side >= 400) {
        var k = Math.min(1, side / Math.max(img.width, img.height)), cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(img.width * k)); cv.height = Math.max(1, Math.round(img.height * k));
        var g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
        out = cv.toDataURL("image/jpeg", 0.85);
        if (out.length < 360000) return out;
        side -= 200;
      }
      throw new Error("big");
    } finally { URL.revokeObjectURL(url); }
  }

  /* ---------- التشغيل والسجل ---------- */
  function openRoom() { try { var v = JSON.parse(get(OWN)); return v && v.token && Date.now() - v.at < 216e5; } catch (e) { return false; } }
  function runScreen(id) {
    view = "run";
    var s = cards().filter(function (x) { return x.id === id; })[0];
    app.innerHTML = C.brand + "<div class='card panel'><h2 dir='auto'>" + C.esc(s.title) + "</h2><p>" + s.count + " سؤال</p><label class='f'>وقت كل سؤال<select id='s'>" + opt(TIMES, "20") + "</select></label><label class='f'>اللعب<select id='tm2'>" + opt([["0", "كل لاعب لنفسه"], ["2", "فريقان"], ["3", "٣ فرق"], ["4", "٤ فرق"]], "0") + "</select></label><label class='f'><input type='checkbox' id='sp' checked> نقاط إضافية للسرعة</label>" +
      (openRoom() ? "<p><small>عندك مسابقة مفتوحة على هذا الجهاز، وبدء مسابقة جديدة يترك التحكم فيها</small></p>" : "") +
      "<p class='err' id='e' role='alert'></p><button type='button' class='btn gold big' id='go'>ابدأ المسابقة</button><button type='button' class='btn light2' id='back'>رجوع</button></div>";
    $("#back").onclick = function () { list(); };
    async function launch(b, secs, teams, speed) {
      b.disabled = true;
      var r = await rpc("zc_set_run", { p_key: key, p_id: id, p_seconds: secs });
      if (!r.data) { b.disabled = false; return msg(ERR[r.error] || (r.offline ? "التشغيل يحتاج اتصالاً" : "تعذّر البدء، حاول مرة أخرى")); }
      var tok = r.data.token;
      if (teams) await rpc("zc_h", { p_token: tok, p_op: "zc_setup", p_args: { p_teams: teams } });
      if (!speed) await rpc("zc_h", { p_token: tok, p_op: "speed", p_args: { on: false } });
      put(OWN, JSON.stringify({ token: tok, at: Date.now() }));
      try { sessionStorage.setItem(TAB, "1"); } catch (e) { /* */ }
      location.href = "host.html";
    }
    $("#go").onclick = async function () {
      var b = this, secs = +$("#s").value, teams = +$("#tm2").value, speed = $("#sp").checked;
      if (!C.B3) return launch(b, secs, teams, speed);
      /* المعاينة قبل البدء */
      b.disabled = true;
      var r = await rpc("zc_set_get", { p_key: key, p_id: id });
      b.disabled = false;
      if (!r.data) return msg("المعاينة تحتاج اتصالاً");
      var qs = r.data.questions.map(function (q) { var x = blankQ(); x.q = q.q; x.img = q.img; x.vid = q.vid || ""; x.answer = q.answer; x.why = q.why; x.sec = q.sec; x.x2 = !!q.x2; q.c.forEach(function (c, n) { x.c[n] = { t: c.t || "", i: c.i }; }); return asked(x); });
      view = "preview";
      window.ZCB.preview({ app: app, title: r.data.title, secs: secs, questions: qs, back: function () { runScreen(id); }, start: function (go) { launch(go, secs, teams, speed); } });
    };
    hiddenNote(id);
  }
  async function hiddenNote(id) {
    var r = await rpc("zc_set_get", { p_key: key, p_id: id });
    if (!r.data) return;
    var a = [r.data.cover];
    r.data.questions.forEach(function (q) { a.push(q.img); q.c.concat(q.r || []).forEach(function (c) { a.push(c.i); }); });
    a = a.slice(1).filter(isMine);
    await Promise.all(a.map(fetchPic));
    var n = a.filter(function (c) { return !pics[c] || pics[c].status !== "approved"; }).length;
    var vc = r.data.questions.map(function (q) { return q.vid; }).filter(Boolean);
    await Promise.all(vc.map(fetchVid));
    var w = vc.filter(function (c) { return !vids[c] || vids[c].status !== "approved"; }).length;
    if ((n || w) && view === "run") msg((n ? "صور لم تُعتمد بعد ولن تظهر للمشاركين: " + n + ". " : "") + (w ? "مقاطع لم تُعتمد بعد ولن تظهر للمشاركين: " + w : ""));
  }
  async function history(id) {
    var r = await rpc("zc_set_history", { p_key: key, p_id: id });
    if (!r.data) return msg("السجل يحتاج اتصالاً");
    view = "history";
    app.innerHTML = C.brand + "<h1>سجل الجولات</h1>" + r.data.map(function (g) {
      return "<details class='card'><summary><b>" + day(g.ended_at) + "</b> · " + g.players.length + " لاعب</summary><ul class='list'>" + g.players.map(function (p) {
        return "<li>" + C.face(p) + "<span class='grow'>" + C.esc(C.name(p)) + "</span><span>✓ " + p.correct + " من " + g.played + "</span><b>" + p.score + "</b></li>";
      }).join("") + "</ul><h2>الأسئلة</h2><ul class='list'>" + g.questions.map(function (q) {
        return "<li><span class='grow' dir='auto'>" + C.esc(q.q) + "</span><b>" + q.correct + " / " + q.answered + " صحيحة</b></li>";
      }).join("") + "</ul></details>";
    }).join("") + "<button type='button' class='btn gold' id='back'>رجوع</button>";
    $("#back").onclick = function () { list(); };
  }

  key = get(KEY) || "";
  if (!/^[0-9A-HJKMNP-TV-Z]{16}$/.test(key)) { key = newKey(); if (!put(KEY, key)) { app.innerHTML = "<p>المتصفح يمنع الحفظ على هذا الجهاز (جرّب خارج التصفح الخاص)</p>"; return; } }
  restore(); list();
})();
