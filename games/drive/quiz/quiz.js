/* منطق التحدي: البوابات واختيار المسار والتحقق عند وصول السيارة. المشهد من ../proto/proto.js والأسئلة من questions.js.
   لا يحفظ ولا يرسل شيئًا في هذه المعاينة. الصوت: تسجيلات «هلا» الموجودة ونغمات قصيرة، بلا صوت جهاز. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ROUNDS = 5, STOP = -6.5, HIT = -1.7, FAR = -34;
  /* تسجيلات الموقع الموجودة فقط (games/hala/) */
  var CLIPS = {
    "عُدّ كم من تفاحات تراها؟": "e4fef4d62d5367f9fba89e26", "عُدّ كم من موزات تراها؟": "6039f396a8f0430264df5fe3",
    "عُدّ كم من حبات فراولة تراها؟": "6912d0bd75e6b6e0479e9e3f",
    "صحيح، اثنان": "7ec56022db7298b896383c31", "صحيح، ثلاثة": "1748c707720e668b48790903", "صحيح، أربعة": "eb94a60f1a1f7830bcb27387"
  };
  var api, state = "menu", list = [], at = 0, q = null, first = 0, misses = 0, chosen = 1, gateZ = FAR, group = "a3", grade = 1, locked = false;
  var gates, boards = [], images = {}, muted = false, voice = null, ac = null;
  try { muted = localStorage.getItem("hg_mute") === "1"; } catch (e) { /* بلا تخزين */ }

  /* فئة الطفل من ملفه في الألعاب إن وُجد */
  function fromProfile() {
    try {
      var k = JSON.parse(localStorage.getItem("hg_kid:" + localStorage.getItem("hg_cur")));
      if (!k) return null;
      var g = k.grade >= 1 ? Math.min(4, k.grade) : k.age > 6 ? Math.min(4, k.age - 6) : 0;
      if (g) return { id: g >= 3 ? "g3" : "g1", grade: g };
      if (k.age) return { id: k.age <= 2 ? "a1" : k.age <= 4 ? "a3" : "a5", grade: 1 };
    } catch (e) { /* بلا ملف */ }
    return null;
  }
  function setState(s) { state = s; document.body.dataset.state = s; $("choose").disabled = s !== "ask"; }

  /* ---------- الرسم المشترك بين البوابات ولوحة السؤال ---------- */
  function load(v, done) {
    if (!images[v]) { var im = new Image(); images[v] = im; im.src = "../../../images/zad/" + v + ".webp"; }
    if (images[v].complete) done(images[v]); else images[v].addEventListener("load", function () { done(images[v]); });
  }
  function item(c, it, x, y, s, done) {
    var r = s / 2;
    if (it.k === "img") { load(it.v, function (im) { c.drawImage(im, x - r, y - r, s, s); if (done) done(); }); return; }
    c.beginPath();
    if (it.k === "color") { c.fillStyle = it.v; c.arc(x, y, r, 0, 7); c.fill(); }
    else if (it.k === "shape") {
      c.fillStyle = it.c;
      if (it.v === "circle") c.arc(x, y, r, 0, 7);
      else if (it.v === "square") c.rect(x - r * 0.88, y - r * 0.88, s * 0.88, s * 0.88);
      else if (it.v === "rect") c.rect(x - r, y - r * 0.6, s, s * 0.6);
      else if (it.v === "triangle") { c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.85); c.lineTo(x - r, y + r * 0.85); }
      else if (it.v === "star") for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
      else { c.moveTo(x, y + r * 0.85); c.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.3, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.85); }
      c.closePath(); c.fill();
    } else {
      var t = String(it.v), px = s * (it.k === "num" ? 0.78 : 0.92);
      c.fillStyle = "#4B1E91"; c.textAlign = "center"; c.textBaseline = "middle"; c.direction = "rtl";
      do { c.font = "700 " + Math.round(px) + "px Cairo, system-ui, sans-serif"; px -= 4; } while (c.measureText(t).width > s * 1.75 && px > 18);
      c.fillText(t, x, it.k === "num" ? y - s * 0.12 : y + s * 0.04);
      if (it.k === "num") for (var k = 0; k < it.v; k++) { c.beginPath(); c.arc(x + (k - (it.v - 1) / 2) * s * Math.min(0.2, 1.6 / it.v), y + s * 0.42, s * Math.min(0.065, 0.55 / it.v), 0, 7); c.fill(); }
    }
    if (done) done();
  }
  function paint(b, mode) {
    var c = b.cv.getContext("2d");
    b.mode = mode || "";
    c.fillStyle = mode === "hint" ? "#4B1E91" : "#FFC700"; c.fillRect(0, 0, 256, 192);
    c.fillStyle = mode === "ok" ? "#BBF7D0" : mode === "no" ? "#D6D2E0" : mode === "hint" ? "#FFF1B0" : "#FFFFFF"; c.fillRect(12, 12, 232, 168);
    item(c, b.it, 128, 96, 132, function () { b.tex.needsUpdate = true; if (state !== "menu") api.draw(); });
  }

  /* ---------- الصوت ---------- */
  function say(text) {
    if (voice) voice.pause();
    if (muted || !CLIPS[text]) return false;
    voice = new Audio("../../hala/" + CLIPS[text] + ".mp3");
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

  /* ---------- الجولة ---------- */
  function message(t, pose) { $("msg").textContent = t; $("face").src = "../../../images/owl/sm/owl-" + pose + ".webp"; }
  function showItems() {
    var box = $("show"); box.textContent = ""; box.hidden = !q.show.length;
    box.className = "show" + (q.count ? (q.show.length > 5 ? " many" : q.show.length === 1 ? " one" : "") : q.show.length > 3 ? " seq" : q.show.length === 1 ? " one" : "");
    q.show.forEach(function (it, i) {
      var s = document.createElement("span"), cv = document.createElement("canvas"), n = document.createElement("i");
      cv.width = cv.height = 128; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", it.n || it.v);
      n.textContent = i + 1; s.appendChild(cv); if (q.count) s.appendChild(n); box.appendChild(s);
      item(cv.getContext("2d"), it, 64, 64, it.k === "text" || it.k === "num" ? 100 : 118);
    });
  }
  function ask() {
    q = list[at]; misses = 0;
    document.body.dataset.right = q.a; document.body.dataset.type = q.type;
    $("qtext").textContent = q.q; $("qtext").dir = q.type === "math" ? "ltr" : "rtl"; $("qnum").textContent = (at + 1) + " / " + ROUNDS; $("quiz").classList.remove("counted");
    showItems();
    boards.forEach(function (b, i) { b.it = q.opts[i]; paint(b); });
    gateZ = FAR; gates.visible = true;
    message("اختر المسار ثم اضغط ▲", "explaining");
    setState("come"); api.resize(); say(q.say);
  }
  function choose(i) {
    if (state !== "ask" || api.paused()) return;
    chosen = i; api.setLane(i); boards.forEach(function (b) { if (b.mode !== "hint") paint(b); });
    message("هيا إلى البوابة…", "waiting"); setState("go"); tone([523]);
  }
  /* لا تُحسب الإجابة إلا والسيارة عند بوابة المسار المختار */
  function arrive() {
    if (chosen === q.a) {
      if (!misses) first++;
      paint(boards[chosen], "ok"); message("أحسنت!", "success"); tone([660, 880, 1175]); cheer();
      if (q.count) say(["", "", "صحيح، اثنان", "صحيح، ثلاثة", "صحيح، أربعة"][q.show.length] || "");
      document.body.dataset.score = first; setState("pass");
    } else {
      misses++; paint(boards[chosen], "no"); if (misses > 1) paint(boards[q.a], "hint");
      message("لا بأس. " + q.hint, "encouraging"); tone([300, 240]);
      if (q.count) $("quiz").classList.add("counted");
      setState("back");
    }
  }
  function again() {
    if (state !== "ask") return;
    var el = $("quiz"); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
    message(q.hint, "explaining"); if (!say(q.say)) tone([523, 659]);
  }
  function cheer() {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var box = $("cheer"); box.textContent = "";
    for (var i = 0; i < 28; i++) {
      var s = document.createElement("i");
      s.style.left = Math.random() * 100 + "%"; s.style.background = ["#FFC700", "#6A35C2", "#fff", "#FF6F91", "#2E9E47"][i % 5];
      s.style.animationDelay = Math.random() * 0.25 + "s"; box.appendChild(s);
    }
    setTimeout(function () { box.textContent = ""; }, 1800);
  }
  function finish() {
    setState("end"); gates.visible = false;
    var stars = first >= 5 ? 3 : first >= 4 ? 2 : 1;
    $("quiz").hidden = true; $("ctl").hidden = true; $("pause").hidden = true;
    $("endText").textContent = "أحسنت! " + first + " من " + ROUNDS + " من أول محاولة";
    $("stars").textContent = "⭐⭐⭐".slice(0, stars) + "☆☆☆".slice(0, 3 - stars);
    $("other").hidden = locked; $("end").hidden = false; tone([523, 659, 784, 1047]); api.stop(); api.resize();
  }
  function begin() {
    list = window.ZQ.round(group, grade, ROUNDS); at = 0; first = 0; document.body.dataset.score = 0; document.body.dataset.group = group;
    $("start").hidden = true; $("end").hidden = true; $("quiz").hidden = false; $("ctl").hidden = false; $("pause").hidden = false;
    api.setLane(1); api.start(); ask();
  }
  function menu() {
    setState("menu"); $("end").hidden = true; $("start").hidden = false;
    var box = $("groups"); box.textContent = "";
    Object.keys(window.ZQ.groups).forEach(function (id) {
      if (locked && id !== group) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "zds-btn zds-btn--gold"; b.dataset.group = id;
      b.textContent = locked ? "انطلق 🚗 " + window.ZQ.groups[id].name : window.ZQ.groups[id].name;
      b.addEventListener("click", function () { group = id; if (!locked) grade = id === "g3" ? 3 : 1; tone([523]); begin(); });
      box.appendChild(b);
    });
    $("pickText").textContent = locked ? "هيا نتعلّم ونقود" : "اختر العمر أو الصف";
  }

  /* ---------- الربط بالمشهد ---------- */
  function screen(x, y, z) {
    var v = new api.T.Vector3(x, y, z).project(api.camera);
    return { x: (v.x + 1) / 2 * api.canvas.clientWidth, y: (1 - v.y) / 2 * api.canvas.clientHeight };
  }
  function mark() {
    api.camera.updateMatrixWorld();
    document.body.dataset.gates = [0, 1, 2].map(function (i) { var p = screen((i - 1) * api.LANE, 2.9, STOP); return Math.round(p.x) + "," + Math.round(p.y); }).join(";");
  }
  window.ZDriveHooks = {
    ready: function (a) {
      api = a;
      var T = a.T;
      gates = new T.Group(); gates.visible = false; a.scene.add(gates);
      [-1, 0, 1].forEach(function (k) {
        var g = new T.Group(); g.position.x = k * a.LANE; gates.add(g);
        var post = new T.CylinderGeometry(0.09, 0.09, 2.6, 8);
        [-1.06, 1.06].forEach(function (x) { var m = new T.Mesh(post, new T.MeshLambertMaterial({ color: 0x4B1E91 })); m.position.set(x, 1.3, 0); g.add(m); });
        var cv = document.createElement("canvas"); cv.width = 256; cv.height = 192;
        var tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
        var face = new T.Mesh(new T.PlaneGeometry(2.18, 1.64), new T.MeshBasicMaterial({ map: tex, fog: false }));
        face.position.set(0, 3.08, 0); g.add(face);
        boards.push({ cv: cv, tex: tex, it: null, mode: "" });
      });
      $("choose").addEventListener("click", function () { choose(a.lane()); });
      $("replay").addEventListener("click", again);
      $("sound").addEventListener("click", function () { muted = !muted; if (muted && voice) voice.pause(); soundButton(); });
      $("again").addEventListener("click", begin);
      $("other").addEventListener("click", function () { menu(); });
      soundButton();
      var p = fromProfile(), free = /[?&]pick=1/.test(location.search);
      if (p && !free) { group = p.id; grade = p.grade; locked = true; }
      var go = function () { menu(); };
      if (document.fonts && document.fonts.load) document.fonts.load("700 60px Cairo").then(go, go); else go();
    },
    canSteer: function () { return state === "come" || state === "ask"; },
    speed: function () { return state === "come" || state === "go" || state === "pass" ? 1 : 0; },
    step: function (dt, move) {
      if (state === "come") {
        gateZ = Math.min(STOP, gateZ + Math.max(move, 0.6 * dt));
        if (gateZ >= STOP) { setState("ask"); mark(); }
      } else if (state === "go") {
        gateZ = Math.min(HIT, gateZ + Math.max(move, 2 * dt));
        if (gateZ >= HIT && Math.abs(api.car.position.x - (chosen - 1) * api.LANE) < 0.15) arrive();
      } else if (state === "back") {
        gateZ = Math.max(STOP, gateZ - 9 * dt);
        if (gateZ <= STOP) setState("ask");
      } else if (state === "pass") {
        gateZ += Math.max(move, 3 * dt);
        if (gateZ > 8) { at++; if (at < ROUNDS) ask(); else finish(); }
      }
      gates.position.z = gateZ;
    },
    key: function (e) {
      if ((e.code === "ArrowUp" || e.code === "KeyW") && !e.repeat) { e.preventDefault(); choose(api.lane()); }
    },
    /* لمس البوابة يختار مسارها */
    tap: function (e) {
      if (state !== "ask") return false;
      var best = 0, dist = Infinity;
      [0, 1, 2].forEach(function (i) { var d = Math.abs(screen((i - 1) * api.LANE, 3, STOP).x - e.clientX); if (d < dist) { dist = d; best = i; } });
      choose(best); return true;
    },
    view: function (camera, w, h) {
      var box = $("quiz");
      if (w > h && !box.hidden) camera.setViewOffset(w, h, Math.round((box.offsetWidth + 10) / 2), 0, w, h);
      /* طوليًا: نرفع المشهد قليلًا لتظهر السيارة فوق اللوحة */
      else if (!box.hidden) camera.setViewOffset(w, h, 0, Math.round(h * 0.08), w, h);
      else camera.clearViewOffset();
    },
    resized: function () { if (state === "ask") mark(); },
    pause: function (p) {
      $("quiz").hidden = p; if (p) { if (voice) voice.pause(); message("استراحة قصيرة.", "waiting"); }
      $("rest").hidden = !p;
    }
  };
})();
