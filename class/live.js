/* فصلي مع زاد — «الفصل الجماعي» (المرحلة الرابعة).
   الخادم (دوال zcl_*) هو من يتحقق من صلاحيات المعلم والطالب؛ هذه الواجهة تعرض فقط.
   لا صوت ولا كاميرا. الاسم مؤقت للجلسة ولا يغيّر أي حساب. */
(function () {
  "use strict";
  var D = document, W = window, B = W.ZadBoard, L = W.ZadLesson, KEY = "zad_class_live";
  var ERR = { not_found: "الرمز غير صحيح. تأكد منه مع المعلم.", ended: "انتهى هذا الفصل.", locked: "أغلق المعلم الدخول إلى هذا الفصل.", full: "الفصل ممتلئ (٤٠ طالبًا).",
    name: "اكتب اسمك الأول.", busy: "المحاولات كثيرة الآن. انتظر دقيقة ثم حاول.", gone: "لم يعد هذا الفصل متاحًا.", kicked: "أخرجك المعلم من الفصل.", off: "الفصل الجماعي غير مفعّل بعد.", net: "لا يوجد اتصال. تحقق من الإنترنت ثم حاول." };
  var sb = null, S = null, ch = null, timer = null, root, bar, panel;

  function h(tag, attrs, kids) {
    var e = D.createElement(tag);
    for (var k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function btn(cls, label, fn, kids) {
    var b = h("button", { type: "button", "class": cls }, kids);
    if (!kids) b.textContent = label; else b.setAttribute("aria-label", label);
    b.addEventListener("click", fn); return b;
  }
  function img(code, alt) { return h("img", { src: "../images/zad/" + code + ".webp", alt: alt || "" }); }
  var d = L.digits;
  function saved() { try { var x = JSON.parse(localStorage.getItem(KEY)); return x && x.until > Date.now() ? x : null; } catch (e) { return null; } }
  function keep(x) { try { if (x) localStorage.setItem(KEY, JSON.stringify(x)); else localStorage.removeItem(KEY); } catch (e) { /* */ } }

  /* ───── الاتصال ───── */
  function script(src) {
    return new Promise(function (ok, no) { var s = h("script", { src: src }); s.onload = ok; s.onerror = function () { s.remove(); no(); }; D.head.appendChild(s); });
  }
  function client() {
    if (sb) return Promise.resolve(sb);
    return script("../js/supabase-config.js").then(function () { return script("../js/vendor/supabase.js"); }).then(function () {
      /* global ATHR_SUPABASE_URL, ATHR_SUPABASE_PUBLISHABLE_KEY */
      sb = W.supabase.createClient(ATHR_SUPABASE_URL, ATHR_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false, storageKey: "zcl" } });
      return sb;
    });
  }
  function rpc(name, args) {
    return client().then(function (c) { return c.rpc(name, args || {}); }).then(function (r) {
      if (r.error) return { error: /PGRST202|schema cache|does not exist/.test(r.error.code + " " + r.error.message) ? "off" : "net" };
      return r.data;
    }, function () { return { error: "net" }; });
  }

  /* ───── شاشات الدخول ───── */
  /* زر الرجوع في الهاتف: يغلق شاشة الدخول، ولا يخرج من الفصل الجاري */
  function guard() { if (!(history.state && history.state.lv)) history.pushState({ lv: 1 }, "", location.href); }
  function view(card) { guard(); root.textContent = ""; root.appendChild(h("div", { "class": "ls-card" }, card)); root.hidden = false; D.documentElement.classList.add("lv-open"); }
  function hideEntry() { root.hidden = true; D.documentElement.classList.remove("lv-open"); }
  function closeEntry() { hideEntry(); if (!S && history.state && history.state.lv) history.back(); }
  function home(msg) {
    var x = saved();
    view([h("img", { src: "../images/owl/owl-explaining.webp", alt: "بومة زاد", "class": "ls-owl" }), h("h2", { text: "الفصل الجماعي" }),
      msg ? h("p", { "class": "lv-err", role: "alert", text: msg }) : null,
      x ? btn("ls-go", x.role === "host" ? "ارجع إلى فصلك" : "ارجع إلى الفصل", function () { begin(x); }) : null,
      btn("ls-go", "أنا المعلم: أنشئ فصلًا", create), btn("ls-go lv-alt", "أنا طالب: انضم برمز", function () { join(); }),
      btn("ls-link", "رجوع للفصل", function () { closeEntry(); })]);
  }
  function create() {
    view([h("p", { text: "جارٍ إنشاء الفصل…" })]);
    rpc("zcl_create").then(function (r) {
      if (r.error) return home(ERR[r.error] || ERR.net);
      begin({ role: "host", token: r.token, topic: r.topic, code: r.code, until: Date.now() + 3 * 3600e3 });
    });
  }
  function join(msg, code) {
    var kid = ""; try { kid = (localStorage.getItem("hg_cur") || "").slice(0, 20); } catch (e) { /* */ }
    var c = h("input", { id: "lv-code", inputmode: "numeric", maxlength: "6", autocomplete: "off", "aria-label": "رمز الفصل", placeholder: "رمز الفصل" });
    var n = h("input", { id: "lv-name", maxlength: "20", autocomplete: "off", "aria-label": "اسمك الأول", placeholder: "اسمك الأول" });
    c.value = code || ""; n.value = kid;
    var go = btn("ls-go", "ادخل", function () {
      var cv = c.value.replace(/[٠-٩]/g, function (x) { return "٠١٢٣٤٥٦٧٨٩".indexOf(x); }).replace(/\D/g, "");
      if (cv.length !== 6) return join("الرمز ٦ أرقام.", cv);
      if (!n.value.trim()) return join(ERR.name, cv);
      go.disabled = true;
      rpc("zcl_join", { p_code: cv, p_name: n.value }).then(function (r) {
        if (r.error) return join(ERR[r.error] || ERR.net, cv);
        begin({ role: "student", token: r.token, topic: r.topic, name: r.name, until: Date.now() + 3 * 3600e3 });
      });
    });
    view([h("h2", { text: "انضم إلى الفصل" }), msg ? h("p", { "class": "lv-err", role: "alert", text: msg }) : null, c, n,
      h("p", { "class": "ls-note", text: "اكتب اسمك الأول فقط. يظهر للمعلم أثناء الدرس ويُحذف عند انتهائه." }), go, btn("ls-link", "رجوع", function () { home(); })]);
  }

  /* ───── داخل الفصل ───── */
  function begin(x) {
    keep(x); guard(); hideEntry();
    S = { x: x, host: x.role === "host", since: 0, known: {}, out: {}, flying: false, last: Date.now(), ok: true, data: null, askKind: "letters", level: "b", key: "" };
    bar = h("div", { "class": "lv-bar" }); panel = h("div", { "class": "lv-panel", hidden: "" });
    B.liveStart({ host: S.host, bar: bar, panel: panel, onchange: changed, onprogress: progress, oncancel: function (id) { if (S) { S.out[id] = null; flush(); } } });
    B.liveRole(S.host ? "host" : "view");
    draw();
    var me = S;
    client().then(function (c) {
      if (S !== me) return;
      ch = c.channel("zcl:" + x.topic).on("broadcast", { event: "ping" }, function () { poll(); }).subscribe();
      poll();
    }, function () { poll(); });
    timer = setInterval(function () { flush(); poll(); }, 2000);
  }
  function stop() {
    if (W.ZadLibrary) W.ZadLibrary.abort();
    clearInterval(timer); if (ch && sb) sb.removeChannel(ch); ch = null; S = null;
    var s = D.querySelector(".lv-shade"); if (s) s.remove();
    B.liveEnd();
  }
  function over(msg) { if (S && S.host && W.ZadSessions) W.ZadSessions.groupEnd(S.x.token); keep(null); stop(); view([h("h2", { text: "الفصل منتهٍ" }), h("p", { text: msg }), btn("ls-go", "حسنًا", closeEntry)]); }
  var polling = false;
  function poll() {
    var me = S; if (!me || polling) return;
    polling = true;
    var slow = setTimeout(function () { if (S === me) { me.ok = false; draw(); } }, 5000);
    rpc("zcl_state", { p_token: me.x.token, p_since: me.since }).then(function (r) {
      polling = false; clearTimeout(slow); if (S !== me) return;
      if (r.error === "net") { me.ok = false; return draw(); }
      if (r.error) return over(ERR[r.error] || ERR.gone);
      if (r.status === "ended") return over(me.host ? "أنهيت الفصل، وحُذفت أسماء الطلاب وإجاباتهم." : "أنهى المعلم الدرس. شكرًا لك ⭐");
      me.ok = true; me.data = r;
      var list = [];
      r.items.forEach(function (i) {
        if (i.id in me.out || i.id === B.activeId()) return;   // تعديل محلي لم يُرسل بعد، أو خط يُرسم الآن
        var it = i.d; if (it) { it.id = i.id; }
        list.push({ id: i.id, d: it, isNew: !!it, mine: i.mine }); if (it) me.known[i.id] = it; else delete me.known[i.id];
      });
      me.since = r.seq;
      if (me.host && W.ZadSessions) W.ZadSessions.group(me.x, r, B.copyItems());
      if (!me.host) { var role = r.me.allowed ? "draw" : "view"; if (role !== me.role) { me.role = role; B.liveRole(role); } }
      B.remote(list, r.w, r.h);
      draw();
    });
  }
  /* صندوق إرسال: آخر نسخة من كل عنصر، يُعاد إرسالها حتى تصل (لا تكرار لأن لكل عنصر معرّفًا) */
  function changed(items, doc) {
    var me = S; if (!me) return;
    var seen = {};
    items.forEach(function (it) { seen[it.id] = 1; if (me.known[it.id] !== it) { me.known[it.id] = it; me.out[it.id] = it; } });
    Object.keys(me.known).forEach(function (id) { if (!seen[id]) { delete me.known[id]; me.out[id] = null; } });
    if (me.host && doc.w && me.data) me.doc = { w: Math.round(doc.w), h: Math.round(doc.h) };
    flush();
  }
  function progress(it) { if (S) { S.out[it.id] = it; flush(); } }
  function slim(it) {
    if (!it) return null;
    return JSON.parse(JSON.stringify(it, function (k, v) { return typeof v === "number" && k !== "z" ? Math.round(v * 10) / 10 : k === "id" ? undefined : v; }));
  }
  function flush() {
    var me = S; if (!me || me.flying) return;
    var ids = Object.keys(me.out), dc = me.host && me.doc && JSON.stringify(me.doc) !== me.docSent;
    if (!ids.length && !dc) return;
    var ops = [], sent = {}, bytes = 0;
    for (var i = 0; i < ids.length && ops.length < 50 && bytes < 300000; i++) {
      var raw = me.out[ids[i]], op = { id: ids[i], d: slim(raw) }; bytes += JSON.stringify(op).length; ops.push(op); sent[ids[i]] = [raw, raw && raw.p ? raw.p.length : 0];
    }
    me.flying = true;
    rpc("zcl_ops", { p_token: me.x.token, p_ops: ops, p_w: me.doc ? me.doc.w : null, p_h: me.doc ? me.doc.h : null }).then(function (r) {
      me.flying = false; if (S !== me) return;
      if (r.error === "net") { me.ok = false; return draw(); }        // يبقى في الصندوق
      if (r.error === "forbidden") {                                // أوقف المعلم الرسم: نزيل ما لم يصل
        var drop = Object.keys(me.out); me.out = {}; drop.forEach(function (id) { delete me.known[id]; }); me.since = 0;
        return B.remote(drop.map(function (id) { return { id: id, d: null }; }));
      }
      Object.keys(sent).forEach(function (id) { var now = me.out[id]; if (now === sent[id][0] && (!now || !now.p || now.p.length === sent[id][1])) delete me.out[id]; });
      if (me.doc) me.docSent = JSON.stringify(me.doc);
      if (r.skipped || r.error === "too_big") toast("بعض العناصر كبيرة أو غير مسموحة ولم تُرسل للطلاب");
      if (Object.keys(me.out).length) flush();
    });
  }
  function host(action, player, data) {
    if (!S) return Promise.resolve({});
    return rpc("zcl_host", { p_token: S.x.token, p_action: action, p_player: player || null, p_data: data || null }).then(function (r) {
      if (r.error) toast(r.error === "bad" ? "السؤال غير مقبول. راجع نصه." : ERR[r.error] || ERR.net); else poll();
      return r;
    });
  }

  /* ───── الشريط واللوحة ───── */
  function toast(msg) { var t = h("div", { "class": "lv-toast", role: "status", text: msg }); D.body.appendChild(t); setTimeout(function () { t.remove(); }, 2800); }
  function status() {
    var r = S.data;
    if (!S.ok) return ["bad", "الاتصال ضعيف"];
    if (!r) return ["", "جارٍ الاتصال…"];
    if (r.status === "lesson") return ["on", "الدرس جارٍ"];
    if (S.host) return r.players.length ? ["", "الطلاب ينضمون"] : ["", "الفصل جاهز"];
    return ["", "بانتظار المعلم"];
  }
  function draw() {
    if (!S) return;
    var r = S.data, st = status(), pending = Object.keys(S.out).length;
    var hands = r && S.host ? r.players.filter(function (p) { return p.hand; }).length : 0;
    var key = JSON.stringify([st, r && r.players && r.players.map(function (p) { return [p.id, p.hand, p.allowed, p.online, p.choice]; }), r && r.me, r && r.act_id, r && r.act_open, r && r.revealed, r && !!r.act, r && r.locked, S.ok ? 0 : pending]);
    if (key === S.key) return; S.key = key;
    bar.textContent = "";
    var chip = h("span", { "class": "lv-status " + st[0], role: "status", text: st[1] + (!S.ok && pending ? " (لم يُرسل: " + d(pending) + ")" : "") });
    if (S.host) {
      if (W.ZadSessions) W.ZadSessions.group(S.x, r || {}, null);
      bar.appendChild(h("div", { "class": "lv-row" }, [chip, h("span", { "class": "lv-code" }, [h("small", { text: "رمز الدخول " }), h("b", { dir: "ltr", text: S.x.code })])]));
      bar.appendChild(h("div", { "class": "lv-row" }, [
        r && r.status === "ready" ? btn("lv-btn go", "ابدأ الدرس", function () { host("start"); }) : null,
        btn("lv-btn" + (hands ? " hot" : ""), "الطلاب " + d(r ? r.players.length : 0) + (hands ? " ✋" + d(hands) : ""), people),
        btn("lv-btn", "سؤال", askSheet),
        W.ZadLibrary ? btn("lv-btn", "الدروس", function () { W.ZadLibrary.open(); }) : null,
        btn("lv-btn danger", "إنهاء", function () { confirmBox("تنهي الفصل للجميع؟ تُحذف أسماء الطلاب وإجاباتهم وسبورة الفصل.", "أنهِ الفصل", function () { if (W.ZadSessions) W.ZadSessions.group(S.x, S.data || {}, B.copyItems()); host("end"); }); })]));
    } else {
      var up = r && r.me.hand;
      bar.appendChild(h("div", { "class": "lv-row" }, [chip, h("span", { "class": "lv-code" }, [h("b", { text: S.x.name })])]));
      var hb = btn("lv-btn" + (up ? " hot" : ""), up ? "✋ يدك مرفوعة" : "✋ ارفع يدك", function () { rpc("zcl_hand", { p_token: S.x.token, p_up: !up }).then(function (a) { if (a.error) toast(ERR[a.error] || ERR.net); poll(); }); });
      hb.setAttribute("aria-pressed", !!up);
      bar.appendChild(h("div", { "class": "lv-row" }, [hb, r && r.me.allowed ? h("span", { "class": "lv-allow", text: "يمكنك الرسم الآن" }) : null,
        btn("lv-btn danger", "خروج", function () { confirmBox("تخرج من الفصل؟", "اخرج", function () { keep(null); stop(); }); })]));
    }
    activity();
    var sheet = D.querySelector(".lv-shade[data-people]"); if (sheet) people(true);
  }
  function body(a) {
    var s = a.show || {}, kids = [];
    if (s.img) for (var i = 0; i < (s.n || 1); i++) kids.push(img(s.img));
    (s.seq || []).forEach(function (c) { kids.push(img(c)); });
    if (s.seq) kids.push(h("b", { text: "؟" }));
    if (s.text) kids.push(h("b", { text: s.text }));
    return h("div", { "class": "lv-show" + (s.n > 5 || s.seq ? " many" : "") }, kids);
  }
  function face(c) {
    if (c.img) { if (!c.n) return img(c.img, c.t); var g = []; for (var i = 0; i < c.n; i++) g.push(img(c.img)); return h("span", { "class": "lv-many", "aria-label": c.t }, g); }
    return c.color ? h("span", { "class": "lv-swatch", "aria-label": c.t, style: "background:" + c.color }) : h("span", { text: c.t });
  }
  function activity() {
    var r = S.data, a = r && r.act, was = panel.hidden;
    panel.textContent = ""; panel.hidden = !a;
    if (a) {
      panel.appendChild(h("h3", { text: a.q })); panel.appendChild(body(a));
      var counts = a.choices.map(function () { return []; });
      if (S.host) r.players.forEach(function (p) { if (p.choice !== null && counts[p.choice]) counts[p.choice].push(p.name); });
      panel.appendChild(h("div", { "class": "lv-choices" }, a.choices.map(function (c, i) {
        var mine = !S.host && r.me.choice === i, right = r.revealed && a.answer === i;
        var b = btn("lv-choice" + (mine ? " mine" : "") + (right ? " yes" : ""), c.t, function () {
          if (S.host || r.me.choice !== null || !r.act_open) return;
          b.disabled = true;
          rpc("zcl_answer", { p_token: S.x.token, p_act: r.act_id, p_choice: i }).then(function (x) { if (x.error) { toast(x.error === "closed" ? "انتهى وقت السؤال" : ERR[x.error] || ERR.net); b.disabled = false; } poll(); });
        }, [face(c), S.host ? h("em", { text: d(counts[i].length) }) : null]);
        b.setAttribute("data-i", i);
        if (S.host) b.title = counts[i].join("، ");
        else b.disabled = r.me.choice !== null || !r.act_open;
        return b;
      })));
      if (S.host) {
        var answered = counts.reduce(function (n, c) { return n + c.length; }, 0);
        panel.appendChild(h("div", { "class": "lv-row" }, [h("span", { text: "أجاب " + d(answered) + " من " + d(r.players.length) }),
          r.revealed ? null : btn("lv-btn go", a.answer >= 0 ? "اكشف الإجابة" : "أوقف الإجابات", function () { host("reveal"); }),
          btn("lv-btn", "الأسماء", function () { dialog("من اختار ماذا", a.choices.map(function (c, i) { return h("p", { text: (c.t || "") + ": " + (counts[i].join("، ") || "لا أحد") }); })); }),
          btn("lv-btn", "أغلق السؤال", function () { host("close"); })]));
      } else {
        panel.appendChild(h("p", { "class": "lv-note", role: "status", text: r.revealed ? (a.answer < 0 ? "انتهت الإجابات" : r.me.choice === a.answer ? "أحسنت ⭐" : "الإجابة الصحيحة بالأخضر") : r.me.choice !== null ? "وصلت إجابتك" : r.act_open ? "اختر إجابة واحدة" : "" }));
      }
    }
    if (was !== panel.hidden || a) B.relayout();
  }
  function dialog(title, kids, mark) {
    var box = h("div", { "class": "ls-dialog lv-sheet", role: "dialog", "aria-modal": "true", "aria-label": title }, [h("p", { text: title })].concat(kids));
    var shade = h("div", { "class": "ls-shade lv-shade" }, [box]); if (mark) shade.setAttribute(mark, "");
    box.appendChild(btn("ls-chip lv-close", "إغلاق", function () { shade.remove(); }));
    var old = D.querySelector(".lv-shade"); if (old) old.remove();
    D.body.appendChild(shade); return shade;
  }
  function confirmBox(msg, yes, fn) { var s = dialog(msg, [btn("ls-chip danger", yes, function () { s.remove(); fn(); })]); }
  function people() {
    var r = S.data; if (!r) return;
    var list = r.players.slice().sort(function (a, b) { return (a.hand || 1e12) - (b.hand || 1e12) || a.num - b.num; });
    var rows = list.map(function (p) {
      return h("div", { "class": "lv-person", "data-name": p.name }, [
        h("span", {}, [h("i", { "class": p.online ? "on" : "", title: p.online ? "متصل" : "غير متصل" }), h("b", { text: (p.hand ? "✋ " : "") + p.name }), h("small", { text: p.online ? "" : "غير متصل" })]),
        h("span", {}, [btn("ls-chip", p.allowed ? "أوقف الرسم" : "اسمح بالرسم", function () { host(p.allowed ? "disallow" : "allow", p.id); }),
          p.hand ? btn("ls-chip", "أنزل اليد", function () { host("lower", p.id); }) : null,
          btn("ls-chip danger", "أخرج", function () { confirmBox("تخرج «" + p.name + "» من الفصل؟", "أخرج", function () { host("kick", p.id); }); })])]);
    });
    if (!rows.length) rows = [h("p", { "class": "ls-note", text: "لم ينضم أحد بعد. شارك الرمز " + S.x.code })];
    dialog("الطلاب (" + d(list.length) + ")", rows.concat([btn("ls-chip", r.locked ? "افتح الدخول" : "اقفل الدخول", function () { host(r.locked ? "unlock" : "lock"); })]), "data-people");
  }
  /* أسئلة جاهزة من صور زاد، أو سؤال يكتبه المعلم */
  function make(kind, level) {
    var P = L.P, q, opts, right;
    if (kind === "letters") {
      right = L.some(P, 1)[0]; opts = [right].concat(L.some(P.filter(function (p) { return p[1][0] !== right[1][0]; }), 2));
      q = { q: "أي صورة تبدأ بالحرف؟", show: { text: right[1][0] === "ا" ? "أ" : right[1][0] } };
      return finish(q, opts.map(function (p) { return { t: p[1], img: p[0] }; }));
    }
    if (kind === "words") {
      right = L.some(P, 1)[0]; opts = [right].concat(L.some(P.filter(function (p) { return p !== right; }), 2));
      return finish({ q: "اختر الكلمة المناسبة", show: { img: right[0] } }, opts.map(function (p) { return { t: p[1] }; }));
    }
    var n, set;
    if (kind === "count") { n = L.rnd(1, level === "a" ? 3 : 10); q = { q: "كم العدد؟", show: { img: L.some(P, 1)[0][0], n: n } }; }
    else {
      var max = level === "c" ? 20 : level === "d" ? 100 : 10, x = L.rnd(1, max - 1), y = L.rnd(1, max - x);
      if (level === "d") { x = L.rnd(2, 10); y = L.rnd(2, 10); n = x * y; q = { q: "احسب", show: { text: d(x) + " × " + d(y) + " = ؟" } }; }
      else { n = x + y; q = { q: "احسب", show: { text: d(x) + " + " + d(y) + " = ؟" } }; }
    }
    set = [n]; while (set.length < 3) { var v = L.rnd(Math.max(1, n - 3), n + 3); if (set.indexOf(v) < 0) set.push(v); }
    return finish(q, set.map(function (v) { return { t: d(v) }; }));
  }
  function finish(q, choices) { var first = choices[0]; q.choices = L.shuffle(choices); q.answer = q.choices.indexOf(first); return q; }
  function askSheet() {
    var kind = S.askKind, level = S.level, q = kind === "own" ? null : make(kind, level);
    function chips(list, on, pick) { return h("div", { "class": "ls-chips" }, list.map(function (x) { var b = btn("ls-chip", x[1], function () { pick(x[0]); askSheet(); }); b.setAttribute("aria-pressed", x[0] === on); return b; })); }
    var kids = [chips([["letters", "حروف"], ["words", "كلمات"], ["count", "عدّ"], ["math", "حساب"], ["own", "سؤالي"]], kind, function (v) { S.askKind = v; })];
    var sheet;
    function send(a) { host("ask", null, a).then(function (r) { if (!r.error) sheet.remove(); }); }
    if (q) {
      kids.push(chips(L.levels, level, function (v) { S.level = v; }));
      kids.push(h("div", { "class": "lv-preview" }, [h("h3", { text: q.q }), body(q), h("div", { "class": "lv-choices" }, q.choices.map(function (c, i) { return h("span", { "class": "lv-choice" + (i === q.answer ? " yes" : "") }, [face(c)]); }))]));
      kids.push(h("div", { "class": "ls-chips" }, [btn("ls-chip lv-go", "أرسل للطلاب", function () { send(q); }), btn("ls-chip", "سؤال آخر", askSheet)]));
    } else {
      var text = h("input", { maxlength: "120", placeholder: "اكتب سؤالك", "aria-label": "السؤال" });
      var opts = [0, 1, 2, 3].map(function (i) { return h("input", { maxlength: "40", placeholder: "الاختيار " + d(i + 1) + (i > 1 ? " (اختياري)" : ""), "aria-label": "الاختيار " + (i + 1) }); });
      var ans = h("select", { "aria-label": "الإجابة الصحيحة" }, [["-1", "دون إجابة صحيحة (رأي)"], ["0", "الصحيح: الاختيار ١"], ["1", "الصحيح: الاختيار ٢"], ["2", "الصحيح: الاختيار ٣"], ["3", "الصحيح: الاختيار ٤"]].map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
      kids = kids.concat([text]).concat(opts).concat([ans, btn("ls-chip lv-go", "أرسل للطلاب", function () {
        var choices = [], right = -1;
        opts.forEach(function (o, i) { if (o.value.trim()) { if (+ans.value === i) right = choices.length; choices.push({ t: o.value.trim() }); } });
        if (!text.value.trim() || choices.length < 2) return toast("اكتب السؤال واختيارين على الأقل");
        send({ q: text.value.trim(), choices: choices, answer: right });
      })]);
    }
    sheet = dialog("سؤال للطلاب", kids);
  }

  /* ما تستعمله الدروس الجاهزة: المعلم فقط يرسل السؤال أو يغلقه، والخادم يتحقق من ذلك */
  W.ZadLive = {
    hosting: function () { return !!(S && S.host); },
    ask: function (a) { return host("ask", null, a); },
    close: function () { if (S && S.data && S.data.act) return host("close"); return Promise.resolve({}); }
  };

  root = h("section", { id: "lv", "aria-label": "الفصل الجماعي", hidden: "" });
  D.body.appendChild(root);
  D.getElementById("group").addEventListener("click", function () { home(); });
  if (history.state && history.state.lv) history.replaceState(null, "", location.href);
  W.addEventListener("popstate", function () {
    var st = history.state || {};
    if (st.lv || st.lb || st.wb || st.zs) return;
    if (S) guard(); else if (!root.hidden) hideEntry();
  });
  W.addEventListener("online", function () { flush(); poll(); });
})();
