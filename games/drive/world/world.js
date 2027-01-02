/* «عالم مغامرات زاد»: محرك المهمات وخريطة المناطق. المشهد من ../proto/proto.js، وكل منطقة ملف في areas/ يُحمَّل عند دخولها فقط.
   لا يحفظ ولا يرسل شيئًا في هذه المعاينة. الصوت: تسجيلات «هلا» الموجودة ونغمات قصيرة، بلا صوت جهاز. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var HIT = -1.7, FAR = -24, LINE = -3.4;
  var SPEED = [0.42, 0.48, 0.56, 0.62, 0.68];
  var FAST = /[?&]fast=1/.test(location.search) ? 3 : 1;
  var GROUPS = { a1: ["عمر 1–2", 0], a3: ["عمر 3–4", 1], a5: ["عمر 5–6", 2], g1: ["الصف 1–2", 3], g3: ["الصف 3–4", 4] };
  /* أول مستوى تُفتح فيه كل منطقة (حسب العمر فقط، لا حسب تقدم محفوظ) */
  var AREAS = [
    { id: "city", name: "مدينة زاد", icon: "1f3d9", color: "#CFE3FF", from: 0 },
    { id: "garden", name: "حديقة المعرفة", icon: "1f333", color: "#D7F5C8", from: 0 },
    { id: "numbers", name: "جزيرة الأرقام", icon: "1f3dd", color: "#FFE9B0", from: 0 },
    { id: "letters", name: "وادي الحروف", icon: "u_letters", color: "#F0DDFF", from: 2 },
    { id: "science", name: "عالم العلوم", icon: "1f52c", color: "#C9F2F2", from: 0 }
  ];
  /* تسجيلات الموقع الموجودة فقط (games/hala/) */
  var NUMS = { 1: "599377677d5e856b9dc3b0dd", 2: "cc47475665369e66d9f329ba", 3: "c822a0dd4ac9d9b648517fd1", 4: "c05b5b617198ef9750366726",
    5: "0cecd2c9258ca551d1912513", 6: "d049dd29432fb11ad0c11ca5", 7: "184c6cbc9d766eff2e39fcb0", 9: "8e8544fd2d76bb1c6b8595a3" };

  var api, group = "a3", level = 1, locked = false, muted = false, voice = null, ac = null;
  var state = "map", area = null, missions = [], mi = 0, m = null, mistakes = 0, idx = 0, sum = 0, got = [];
  var tokens = [], waveZ = FAR, wave = null, waveDone = false, light = null, lightState = "", lightZ = FAR, wait = 0, images = {}, loaded = {}, done = {};
  try { muted = localStorage.getItem("hg_mute") === "1"; } catch (e) { /* بلا تخزين */ }

  /* ---------- أدوات المحتوى (تستعملها ملفات المناطق) ---------- */
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var ZW = window.ZW = {
    areas: {}, rnd: rnd, shuffle: shuffle, pick: function (a) { return a[rnd(a.length)]; },
    range: function (a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; },
    img: function (v, n) { return { k: "img", v: v, n: n || "" }; },
    num: function (v) { return { k: "num", v: v }; },
    text: function (v) { return { k: "text", v: v }; },
    color: function (v, n) { return { k: "color", v: v, n: n }; },
    shape: function (v, c, n) { return { k: "shape", v: v, c: c, n: n }; }
  };
  function same(a, b) { return a && b && a.k === b.k && a.v === b.v && a.c === b.c; }

  /* ---------- رسم العنصر على لوحة ---------- */
  function load(v, f) {
    if (!images[v]) { var im = new Image(); images[v] = im; im.src = "../../../images/zad/" + v + ".webp"; }
    if (images[v].complete) f(images[v]); else images[v].addEventListener("load", function () { f(images[v]); });
  }
  function item(c, it, x, y, s, f) {
    var r = s / 2, i;
    if (it.k === "img") { load(it.v, function (im) { c.drawImage(im, x - r, y - r, s, s); if (f) f(); }); return; }
    c.beginPath();
    if (it.k === "color") { c.fillStyle = it.v; c.arc(x, y, r, 0, 7); c.fill(); }
    else if (it.k === "shape") {
      c.fillStyle = it.c;
      if (it.v === "circle") c.arc(x, y, r, 0, 7);
      else if (it.v === "square") c.rect(x - r * 0.88, y - r * 0.88, s * 0.88, s * 0.88);
      else if (it.v === "triangle") { c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.85); c.lineTo(x - r, y + r * 0.85); }
      else if (it.v === "star") for (i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
      else { c.moveTo(x, y + r * 0.85); c.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.3, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.85); }
      c.closePath(); c.fill();
    } else {
      var t = String(it.v), px = s * 0.86;
      c.fillStyle = "#4B1E91"; c.textAlign = "center"; c.textBaseline = "middle"; c.direction = "rtl";
      do { c.font = "700 " + Math.round(px) + "px Cairo, system-ui, sans-serif"; px -= 4; } while (c.measureText(t).width > s * 1.5 && px > 16);
      c.fillText(t, x, y + s * 0.04);
    }
    if (f) f();
  }
  function canvasOf(it, size, cls) {
    var cv = document.createElement("canvas"); cv.width = cv.height = 128; if (cls) cv.className = cls;
    if (it) { cv.setAttribute("role", "img"); cv.setAttribute("aria-label", it.n || it.v); item(cv.getContext("2d"), it, 64, 64, size || 100); }
    return cv;
  }

  /* ---------- الصوت ---------- */
  function clip(h) {
    if (voice) voice.pause();
    if (muted || !h) return false;
    voice = new Audio("../../hala/" + h + ".mp3");
    var p = voice.play(); if (p && p.catch) p.catch(function () { /* لم يُسمح بالتشغيل */ });
    return true;
  }
  function tone(fs) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      fs.forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.12;
        o.frequency.value = f; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.24);
      });
    } catch (e) { /* بلا صوت */ }
  }
  function soundButton() {
    $("sound").textContent = muted ? "🔇" : "🔊"; $("sound").setAttribute("aria-pressed", !muted);
    $("sound").setAttribute("aria-label", muted ? "تشغيل الصوت" : "كتم الصوت");
  }
  function message(t, pose) { $("msg").textContent = t; $("face").src = "../../../images/owl/sm/owl-" + pose + ".webp"; }
  function setState(s) { state = s; document.body.dataset.state = s; }
  function cheer() {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var box = $("cheer"); box.textContent = "";
    for (var i = 0; i < 24; i++) {
      var s = document.createElement("i");
      s.style.left = Math.random() * 100 + "%"; s.style.background = ["#FFC700", "#6A35C2", "#fff", "#FF6F91", "#2E9E47"][i % 5];
      s.style.animationDelay = Math.random() * 0.25 + "s"; box.appendChild(s);
    }
    setTimeout(function () { box.textContent = ""; }, 1800);
  }

  /* ---------- لوحة المهمة ---------- */
  function slots() {
    var box = $("slots"), n; box.textContent = ""; box.className = "slots" + (m.ltr ? " ltr" : "");
    if (m.type === "collect") for (n = 0; n < m.need; n++) box.appendChild(canvasOf(got[n], 100, got[n] ? "full" : ""));
    else if (m.type === "order" && m.target) box.appendChild(canvasOf(m.seq[idx] && (m.show ? m.show[idx] : m.seq[idx]), 104, "big"));
    else if (m.type === "order") {
      if (m.picture) box.appendChild(canvasOf(m.picture, 112, "big"));
      (m.lead || []).forEach(function (it) { box.appendChild(canvasOf(it, 100, "full")); });
      m.seq.forEach(function (it, k) { box.appendChild(canvasOf(k < idx || (m.copy || (m.peek && mistakes > 1)) ? it : null, k < idx ? 100 : 60, k < idx ? "full" : "")); });
    } else if (m.type === "sum") {
      var b = document.createElement("b"); b.dir = "rtl"; b.textContent = "المجموع " + sum + " من " + m.total; box.appendChild(b);
    } else if (m.type === "lights") for (n = 0; n < m.need; n++) box.appendChild(canvasOf(n < idx ? ZW.img("i_ok") : null, 100, n < idx ? "full" : ""));
    else if (m.type === "explore") for (n = 0; n < m.things.length; n++) box.appendChild(canvasOf(got[n], 100, got[n] ? "full" : ""));
  }

  /* ---------- الأشياء على الطريق ---------- */
  function paintToken(t, it, bad) {
    var c = t.cv.getContext("2d"); c.clearRect(0, 0, 256, 256);
    c.beginPath(); c.arc(128, 128, 122, 0, 7); c.fillStyle = bad ? "#D6D2E0" : "#FFC700"; c.fill();
    c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fillStyle = "#fff"; c.fill();
    t.it = it; item(c, it, 128, 128, it.k === "num" || it.k === "text" ? 150 : 140, function () { if (t.it === it) t.tex.needsUpdate = true; });
    t.tex.needsUpdate = true;
  }
  function others(list, not, n) { return shuffle(list.filter(function (x) { return !same(x, not); })).slice(0, n); }
  /* موجة: ما يظهر في المسارات الثلاثة، وفيها دائمًا شيء صحيح واحد على الأقل */
  function makeWave() {
    var extra = level === 0 ? 1 : 2, right, rest;
    if (m.type === "collect") { right = ZW.pick(m.good); rest = others(m.bad, right, extra); }
    else if (m.type === "order") { right = m.seq[idx]; rest = others(m.extra, right, extra); }
    else if (m.type === "sum") {
      var left = m.total - sum, fit = m.values.filter(function (v) { return v <= left; });
      right = ZW.num(fit.indexOf(left) >= 0 && rnd(2) ? left : fit.length ? ZW.pick(fit) : left);
      rest = others(m.values.filter(function (v) { return v !== right.v; }).map(ZW.num), right, extra);
    } else if (m.type === "explore") { right = ZW.img("u_question"); rest = []; }
    var row = shuffle([right].concat(rest).concat([null, null]).slice(0, 3));
    return row;
  }
  function isGood(it) {
    if (m.type === "collect") return m.good.some(function (g) { return same(g, it); });
    if (m.type === "order") return same(it, m.seq[idx]);
    if (m.type === "sum") return it.v <= m.total - sum;
    return true;
  }
  function spawn() {
    wave = makeWave(); waveZ = FAR; waveDone = false;
    tokens.forEach(function (t, i) { t.mesh.visible = !!wave[i]; if (wave[i]) paintToken(t, wave[i]); t.mesh.scale.setScalar(1); t.mesh.position.y = 1.45; });
    mark();
  }
  /* للاختبار الآلي: أي مسار صحيح في الموجة الحالية */
  function mark() {
    var good = [], bad = [];
    (wave || []).forEach(function (it, i) { if (it) (isGood(it) ? good : bad).push(i); });
    document.body.dataset.good = good.join(","); document.body.dataset.bad = bad.join(",");
    document.body.dataset.mistakes = mistakes; document.body.dataset.progress = m.type === "sum" ? sum : m.type === "order" || m.type === "lights" ? idx : got.length;
  }
  function collide() {
    waveDone = true;
    var lane = api.lane(), it = wave[lane], t = tokens[lane];
    if (!it || Math.abs(api.car.position.x - (lane - 1) * api.LANE) > 1.2) return;
    if (m.type === "explore") { t.mesh.visible = false; return discover(); }
    if (!isGood(it)) {
      mistakes++; paintToken(t, it, true); tone([300, 240]); message(m.hint, "encouraging"); slots(); mark(); return;
    }
    t.mesh.visible = false; tone([660, 880]); message(ZW.pick(["أحسنت!", "رائع!", "ممتاز!"]), "success");
    if (m.type === "collect") { got.push(it); if (m.count) clip(NUMS[got.length]); }
    else if (m.type === "order") { idx++; if (it.k === "num") clip(NUMS[it.v]); }
    else { got.push(it); sum += it.v; }
    slots(); mark();
    if ((m.type === "collect" && got.length >= m.need) || (m.type === "order" && idx >= m.seq.length) || (m.type === "sum" && sum >= m.total)) complete();
  }

  /* ---------- الاستكشاف: اكتشاف ثم سؤال ---------- */
  function card(o) {
    $("cardImg").src = o.img; $("cardTitle").textContent = o.title; $("cardText").textContent = o.text || ""; $("stars").textContent = o.stars || "";
    $("picks").textContent = ""; $("next").textContent = o.next || ""; $("next").hidden = !o.next; $("toMap").hidden = !o.map;
    $("card").hidden = false; $("card").scrollTop = 0;
  }
  function discover() {
    var th = m.things[got.length]; got.push(ZW.img(th.v, th.n)); slots(); mark(); tone([660, 880]); setState("card");
    $("hud").hidden = true; $("ctl").hidden = true; $("pause").hidden = true;
    card({ img: "../../../images/zad/" + th.v + ".webp", title: "اكتشفت: " + th.n, text: level ? th.f : "", next: "أكمل" });
  }
  function question() {
    setState("card"); $("hud").hidden = true; $("ctl").hidden = true; $("pause").hidden = true;
    card({ img: "../../../images/owl/owl-explaining.webp", title: m.ask.q });
    shuffle(m.things).forEach(function (th) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", th.n); b.dataset.ok = th === m.ask.a ? 1 : 0;
      b.appendChild(canvasOf(ZW.img(th.v, th.n), 112));
      b.addEventListener("click", function () {
        if (state !== "card") return;
        if (th === m.ask.a) { b.className = "ok"; tone([660, 880, 1175]); cheer(); setState("pause"); setTimeout(function () { $("card").hidden = true; complete(); }, 900); }
        else { mistakes++; b.className = "no"; tone([300, 240]); $("cardText").textContent = "تذكّر ما قرأناه: " + m.ask.a.f; }
      });
      $("picks").appendChild(b);
    });
  }

  /* ---------- إشارة المرور ---------- */
  function lightColor(c) {
    light.red.material.color.set(c === "red" ? 0xE53935 : 0x5a2a2a);
    light.green.material.color.set(c === "green" ? 0x34D058 : 0x1f4d2c);
  }
  function brake() {
    var b = $("brake");
    b.hidden = !m || m.type !== "lights";
    if (b.hidden) return;
    var go = lightState === "stopped" || lightState === "ready";
    b.textContent = go ? "▲" : "✋"; b.className = go ? "gogo" : "stop"; b.disabled = lightState === "stopped"; b.style.opacity = b.disabled ? 0.45 : 1;
    b.setAttribute("aria-label", go ? "انطلق" : "قف");
  }
  function showLight() { lightState = "red"; lightZ = FAR; light.group.visible = true; lightColor("red"); message("الإشارة حمراء. اضغط ✋ لتقف.", "explaining"); brake(); document.body.dataset.light = lightState; }
  function stopCar(auto) {
    lightState = "stopped"; wait = 2.2 / FAST; if (auto) { mistakes++; tone([300, 240]); message("عند الأحمر نقف. وقفنا معًا.", "encouraging"); } else { tone([523]); message("أحسنت، ننتظر اللون الأخضر.", "success"); }
    brake(); document.body.dataset.light = lightState;
  }
  function press() {
    if (state !== "play" || api.paused() || !m || m.type !== "lights") return;
    if (lightState === "red") stopCar(false);
    else if (lightState === "ready") { lightState = "pass"; tone([660, 880]); message("انطلق!", "success"); brake(); document.body.dataset.light = lightState; }
  }

  /* ---------- سير المهمة ---------- */
  function startMission() {
    m = missions[mi]; idx = 0; sum = 0; got = []; wave = null; lightState = ""; light.group.visible = false;
    tokens.forEach(function (t) { t.mesh.visible = false; });
    $("card").hidden = true; $("hud").hidden = false; $("ctl").hidden = false; $("pause").hidden = false;
    $("task").textContent = m.title; $("step").textContent = (mi + 1) + " / " + missions.length;
    message(m.start, "explaining"); slots(); brake();
    document.body.dataset.mission = m.type; document.body.dataset.progress = 0; document.body.dataset.light = ""; document.body.dataset.good = ""; document.body.dataset.bad = "";
    setState("play"); api.start(); api.resize();
    if (m.type === "lights") wait = 1.5 / FAST; else spawn();
  }
  function complete() {
    setState("done"); tone([523, 659, 784]); cheer(); message("اكتملت المهمة!", "success");
    tokens.forEach(function (t) { t.mesh.visible = false; });
    setTimeout(function () {
      if (state !== "done") return;
      mi++;
      $("hud").hidden = true; $("ctl").hidden = true; $("pause").hidden = true; api.stop();
      if (mi < missions.length) { setState("card"); card({ img: "../../../images/owl/owl-success.webp", title: "أحسنت!", text: "المهمة التالية: " + missions[mi].title, next: "هيا" }); }
      else {
        var stars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1; done[area.id] = stars; setState("end");
        card({ img: "../../../images/owl/owl-success.webp", title: "أنهيت " + area.name + "!", stars: "⭐⭐⭐".slice(0, stars) + "☆☆☆".slice(0, 3 - stars), next: "العب مرة أخرى", map: true });
      }
    }, 1400 / FAST);
  }
  function startArea(a) {
    area = a; mi = 0; mistakes = 0; $("map").hidden = true; $("where").textContent = a.name; document.body.dataset.area = a.id;
    function go() {
      var def = ZW.areas[a.id];
      api.theme(def.theme(api.T, ZW)); missions = def.missions(level, ZW); startMission();
    }
    if (ZW.areas[a.id]) return go();
    setState("load");
    var s = document.createElement("script"); s.src = "areas/" + a.id + ".js?v=3";
    s.onload = go; s.onerror = function () { map(); $("mapTitle").textContent = "تعذّر فتح المنطقة. جرّب مرة أخرى."; };
    loaded[a.id] = true; document.head.appendChild(s);
  }

  /* ---------- الخريطة ---------- */
  function map() {
    setState("map"); m = null; wave = null; area = null;
    api.stop(); api.setLane(1); tokens.forEach(function (t) { t.mesh.visible = false; }); light.group.visible = false;
    $("card").hidden = true; $("hud").hidden = true; $("ctl").hidden = true; $("pause").hidden = true; $("rest").hidden = true; $("map").hidden = false;
    $("where").textContent = "عالم المغامرات"; $("mapTitle").textContent = "إلى أين نذهب؟"; document.body.dataset.area = "";
    $("groups").hidden = true; $("areas").hidden = false; $("other").hidden = locked;
    var box = $("areas"); box.textContent = "";
    AREAS.forEach(function (a) {
      var b = document.createElement("button"), im = document.createElement("img"), n = document.createElement("span"), s = document.createElement("small");
      b.type = "button"; b.dataset.area = a.id; b.style.background = a.color; b.disabled = level < a.from;
      im.src = "../../../images/zad/" + a.icon + ".webp"; im.alt = ""; n.textContent = a.name;
      s.textContent = b.disabled ? "🔒 حين تكبر" : done[a.id] ? "⭐⭐⭐".slice(0, done[a.id]) : "مفتوحة";
      b.appendChild(im); b.appendChild(n); b.appendChild(s);
      b.addEventListener("click", function () { tone([523]); startArea(a); });
      box.appendChild(b);
    });
  }
  function chooseGroup() {
    setState("map"); $("map").hidden = false; $("mapTitle").textContent = "اختر العمر أو الصف"; $("areas").hidden = true; $("other").hidden = true;
    var box = $("groups"); box.textContent = ""; box.hidden = false;
    Object.keys(GROUPS).forEach(function (id) {
      var b = document.createElement("button"); b.type = "button"; b.className = "zds-btn zds-btn--gold"; b.dataset.group = id; b.textContent = GROUPS[id][0];
      b.addEventListener("click", function () { group = id; level = GROUPS[id][1]; done = {}; document.body.dataset.group = id; tone([523]); map(); });
      box.appendChild(b);
    });
  }
  /* فئة الطفل من ملفه في الألعاب إن وُجد */
  function fromProfile() {
    try {
      var k = JSON.parse(localStorage.getItem("hg_kid:" + localStorage.getItem("hg_cur")));
      if (!k) return null;
      var g = k.grade >= 1 ? Math.min(4, k.grade) : k.age > 6 ? Math.min(4, k.age - 6) : 0;
      if (g) return g >= 3 ? "g3" : "g1";
      if (k.age) return k.age <= 2 ? "a1" : k.age <= 4 ? "a3" : "a5";
    } catch (e) { /* بلا ملف */ }
    return null;
  }

  /* ---------- الربط بالمشهد ---------- */
  window.ZDriveHooks = {
    ready: function (a) {
      api = a;
      var T = a.T, plane = new T.PlaneGeometry(2.25, 2.25);
      [-1, 0, 1].forEach(function (k) {
        var cv = document.createElement("canvas"); cv.width = cv.height = 256;
        var tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
        var mesh = new T.Mesh(plane, new T.MeshBasicMaterial({ map: tex, transparent: true, fog: false }));
        mesh.position.set(k * a.LANE, 1.45, FAR); mesh.visible = false; a.scene.add(mesh);
        tokens.push({ cv: cv, tex: tex, mesh: mesh, it: null });
      });
      /* إشارة المرور وخط الوقوف */
      var g = new T.Group(); g.visible = false; a.scene.add(g);
      function box(w, h, d, c, x, y) { var o = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshLambertMaterial({ color: c })); o.position.set(x, y, 0); g.add(o); return o; }
      box(a.LANE * 3 + 0.6, 0.04, 0.5, 0xffffff, 0, 0.03);
      var px = a.LANE * 1.5 + 0.9;
      box(0.18, 3, 0.18, 0x26233F, px, 1.5); box(0.8, 1.5, 0.4, 0x26233F, px, 3.5);
      function lamp(y) { var o = new T.Mesh(new T.SphereGeometry(0.27, 14, 10), new T.MeshBasicMaterial({ color: 0x333333, fog: false })); o.position.set(px, y, 0.22); g.add(o); return o; }
      light = { group: g, red: lamp(3.85), green: lamp(3.15) };
      $("brake").addEventListener("click", press);
      $("sound").addEventListener("click", function () { muted = !muted; if (muted && voice) voice.pause(); soundButton(); });
      $("replay").addEventListener("click", function () {
        if (!m) return; var el = $("hud"); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); message(m.start, "explaining"); tone([523, 659]);
      });
      $("next").addEventListener("click", function () {
        if (state === "end") return startArea(area);
        if (state !== "card") return;
        $("card").hidden = true;
        if (m.type === "explore" && mi < missions.length && missions[mi] === m) {
          if (got.length >= m.things.length) { if (m.ask) return question(); return complete(); }
          $("hud").hidden = false; $("ctl").hidden = false; $("pause").hidden = false; setState("play"); spawn(); return;
        }
        startMission();
      });
      $("toMap").addEventListener("click", map);
      $("back").addEventListener("click", function (e) { if (state !== "map") { e.preventDefault(); map(); } });
      $("other").addEventListener("click", chooseGroup);
      soundButton();
      var p = fromProfile(), free = /[?&]pick=1/.test(location.search);
      var start = function () {
        if (p && !free) { group = p; level = GROUPS[p][1]; locked = true; document.body.dataset.group = p; map(); }
        else chooseGroup();
      };
      if (document.fonts && document.fonts.load) document.fonts.load("700 60px Cairo").then(start, start); else start();
    },
    canSteer: function () { return state === "play"; },
    speed: function () { return state !== "play" && state !== "done" ? 0 : lightState === "stopped" || lightState === "ready" ? 0 : SPEED[level] * FAST; },
    step: function (dt, move) {
      var info = api.renderer.info.render; document.body.dataset.calls = info.calls; document.body.dataset.tris = info.triangles;
      if (state !== "play") return;
      if (m.type === "lights") {
        if (!lightState) { wait -= dt; if (wait <= 0) showLight(); }
        else if (lightState === "stopped") { wait -= dt; if (wait <= 0) { lightState = "ready"; lightColor("green"); message("أخضر! اضغط ▲ وانطلق.", "success"); tone([784]); brake(); document.body.dataset.light = lightState; } }
        else if (lightState !== "ready") {
          lightZ += move;
          if (lightState === "red" && lightZ >= LINE) { lightZ = LINE; stopCar(true); }
          if (lightState === "pass" && lightZ > 8) {
            idx++; light.group.visible = false; lightState = ""; wait = 1.5 / FAST; document.body.dataset.light = ""; document.body.dataset.progress = idx; document.body.dataset.mistakes = mistakes; slots(); brake();
            if (idx >= m.need) complete();
          }
        }
        light.group.position.z = lightZ;
        return;
      }
      if (!wave) return;
      waveZ += move;
      tokens.forEach(function (t) { t.mesh.position.z = waveZ; });
      if (!waveDone && waveZ >= HIT) collide();
      /* ما تجاوز السيارة يختفي حتى لا يكبر أمام الشاشة */
      if (waveZ > 1) tokens.forEach(function (t) { t.mesh.visible = false; });
      if (state === "play" && waveZ > 7) spawn();
    },
    key: function (e) {
      if ((e.code === "ArrowDown" || e.code === "Space" || e.code === "ArrowUp") && !e.repeat) {
        var want = e.code === "ArrowUp" ? "ready" : "red";
        if (m && m.type === "lights") { e.preventDefault(); if (lightState === want) press(); }
      }
    },
    tap: function () { return false; },
    view: function (camera, w, h) {
      var box = $("hud");
      if (w > h && !box.hidden) camera.setViewOffset(w, h, Math.round((box.offsetWidth + 10) / 2), 0, w, h);
      /* طوليًا: ننزل المشهد قليلًا حتى تظهر الأشياء البعيدة تحت اللوحة */
      else if (!box.hidden) camera.setViewOffset(w, h, 0, -Math.round(h * 0.04), w, h);
      else camera.clearViewOffset();
    },
    resized: function () { },
    pause: function (p) {
      if (state !== "play") return;
      $("hud").hidden = p; if (p && voice) voice.pause(); $("rest").hidden = !p;
    }
  };
})();
