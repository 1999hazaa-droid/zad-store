/* «مغامرات زاد – الطريق إلى المعرفة» — مهمة العد (بوابات وأسئلة ونجوم).
   يحفظ النجوم في تقدّم المنصة على الجهاز، ولا يرسل شيئًا. كل المجسمات مرسومة بالكود. للتشخيص: ?fps=1 */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  /* الإطار المشترك (?zlk=0 يطفئه) */
  if (!/[?&]zlk=0/.test(location.search)) document.body.classList.add("znl");
  var T = window.ZT3, canvas = $("view"), say = $("say"), owlImg = $("owl").querySelector("img");
  function speak(text, pose) { say.textContent = text; owlImg.src = "../../images/owl/sm/owl-" + pose + ".webp"; $("owl").hidden = false; }
  function sorry() { speak("هذا الجهاز لا يستطيع تشغيل اللعبة ثلاثية الأبعاد. جرّب لعبة أخرى.", "apology"); $("start").hidden = true; $("ctl").hidden = true; $("quiz").hidden = true; }
  var renderer;
  try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: (window.devicePixelRatio || 1) < 2, powerPreference: "low-power" }); }
  catch (e) { sorry(); return; }

  var LANE = 2.4, LEN = 96, NEAR = 12;
  var scene = new T.Scene();
  scene.background = new T.Color(0x8FD3FF);
  scene.fog = new T.Fog(0x8FD3FF, 38, 82);
  var camera = new T.PerspectiveCamera(52, 1, 0.5, 120);
  scene.add(new T.HemisphereLight(0xffffff, 0x6aa84f, 2.1));
  var sun = new T.DirectionalLight(0xffffff, 1.4); sun.position.set(-6, 12, 8); scene.add(sun);

  var mats = {};
  function mat(c) { return mats[c] || (mats[c] = new T.MeshLambertMaterial({ color: c })); }
  function mesh(g, c, x, y, z, parent) { var m = new T.Mesh(g, mat(c)); m.position.set(x || 0, y || 0, z || 0); (parent || scene).add(m); return m; }
  function flat(w, d, c, x, y) { var m = mesh(new T.PlaneGeometry(w, d), c, x, y, -LEN / 2 + NEAR); m.rotation.x = -Math.PI / 2; return m; }

  /* ---------- الأرض والطريق ---------- */
  flat(140, LEN + 30, 0x7CCB5B, 0, -0.02);
  flat(LANE * 3 + 0.8, LEN + 30, 0x5B5F7A, 0, 0);
  [-1, 1].forEach(function (s) { flat(0.22, LEN + 30, 0xFFC700, s * (LANE * 1.5 + 0.25), 0.012); });

  /* عناصر متكررة تتحرك نحو الكاميرا ثم تعود إلى آخر الطريق */
  var dummy = new T.Object3D(), movers = [];
  function repeat(geo, color, items) {
    var inst = new T.InstancedMesh(geo, mat(color), items.length);
    inst.frustumCulled = false; scene.add(inst); movers.push({ inst: inst, items: items });
    return inst;
  }
  function place(travel) {
    for (var i = 0; i < movers.length; i++) {
      var mv = movers[i];
      for (var k = 0; k < mv.items.length; k++) {
        var it = mv.items[k], z = ((it.z + travel) % LEN + LEN) % LEN - LEN + NEAR;
        dummy.position.set(it.x, it.y, z); dummy.scale.setScalar(it.s || 1); dummy.updateMatrix();
        mv.inst.setMatrixAt(k, dummy.matrix);
      }
      mv.inst.instanceMatrix.needsUpdate = true;
    }
  }
  var dashes = [], trunks = [], crowns = [], crowns2 = [], flowers = [], i, s;
  for (i = 0; i < 24; i++) [-1, 1].forEach(function (side) { dashes.push({ x: side * LANE / 2, y: 0.02, z: i * 4 }); });
  for (i = 0; i < 16; i++) [-1, 1].forEach(function (side) {
    var x = side * (6.2 + ((i * 7) % 5) * 0.9), z = i * 6 + (side > 0 ? 3 : 0);
    s = 0.85 + ((i * 3) % 4) * 0.15;
    trunks.push({ x: x, y: 0.6 * s, z: z, s: s });
    (i % 3 ? crowns : crowns2).push({ x: x, y: 1.9 * s, z: z, s: s });
    flowers.push({ x: side * (4.6 + (i % 3) * 0.3), y: 0.18, z: z + 2.5 });
  });
  var dashGeo = new T.PlaneGeometry(0.18, 1.7); dashGeo.rotateX(-Math.PI / 2);
  repeat(dashGeo, 0xffffff, dashes);
  repeat(new T.CylinderGeometry(0.18, 0.24, 1.2, 6), 0x8B5A2B, trunks);
  var trees = [repeat(new T.SphereGeometry(1, 9, 7), 0x2E9E57, crowns), repeat(new T.SphereGeometry(1, 9, 7), 0x57C26A, crowns2)];
  repeat(new T.SphereGeometry(0.18, 6, 5), 0xFFC700, flowers);
  var puff = new T.SphereGeometry(1, 8, 6), white = new T.MeshBasicMaterial({ color: 0xffffff, fog: false });
  [[-14, 10, -60], [9, 13, -66], [22, 9, -58], [-27, 14, -70]].forEach(function (p) {
    [[0, 0, 2.2], [1.9, -0.3, 1.5], [-2, -0.4, 1.4]].forEach(function (q) { var m = new T.Mesh(puff, white); m.position.set(p[0] + q[0], p[1] + q[1], p[2]); m.scale.setScalar(q[2]); scene.add(m); });
  });

  /* ---------- السيارة (تصميم أصلي بألوان زاد) ---------- */
  var car = new T.Group(); scene.add(car);
  var body = new T.Group(); car.add(body);
  function rounded(w, h, d, r, c, y, z) {
    var sh = new T.Shape(), x0 = -d / 2, x1 = d / 2, y0 = -h / 2, y1 = h / 2;
    sh.moveTo(x0 + r, y0); sh.lineTo(x1 - r, y0); sh.quadraticCurveTo(x1, y0, x1, y0 + r); sh.lineTo(x1, y1 - r); sh.quadraticCurveTo(x1, y1, x1 - r, y1);
    sh.lineTo(x0 + r, y1); sh.quadraticCurveTo(x0, y1, x0, y1 - r); sh.lineTo(x0, y0 + r); sh.quadraticCurveTo(x0, y0, x0 + r, y0);
    var bevel = 0.1, g = new T.ExtrudeGeometry(sh, { depth: w - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 5 });
    g.translate(0, 0, -(w - bevel * 2) / 2); g.rotateY(Math.PI / 2);
    return mesh(g, c, 0, y, z, body);
  }
  rounded(1.6, 0.6, 2.4, 0.26, 0x6A35C2, 0.66, 0);          /* الهيكل */
  rounded(1.36, 0.62, 1.3, 0.3, 0x4B1E91, 1.22, 0.15);      /* المقصورة */
  mesh(new T.BoxGeometry(1.06, 0.34, 0.06), 0xBFE9FF, 0, 1.27, 0.89, body);   /* الزجاج الخلفي */
  mesh(new T.BoxGeometry(1.06, 0.34, 0.06), 0xBFE9FF, 0, 1.27, -0.59, body);  /* الأمامي */
  [-1, 1].forEach(function (x) { mesh(new T.BoxGeometry(0.06, 0.3, 0.84), 0xBFE9FF, x * 0.69, 1.27, 0.15, body); });
  mesh(new T.BoxGeometry(1.64, 0.12, 2.1), 0xFFC700, 0, 0.62, 0, body);        /* شريط زاد */
  mesh(new T.BoxGeometry(1.2, 0.12, 0.32), 0xFFC700, 0, 1.06, 1.08, body);     /* جناح خلفي */
  mesh(new T.SphereGeometry(0.15, 10, 8), 0xFFC700, 0, 1.68, 0.15, body);      /* مصباح السقف */
  [-1, 1].forEach(function (x) {
    mesh(new T.SphereGeometry(0.15, 10, 8), 0xFF5A5F, x * 0.52, 0.74, 1.22, body);
    mesh(new T.SphereGeometry(0.16, 10, 8), 0xFFF3B0, x * 0.52, 0.72, -1.21, body);
  });
  mesh(new T.BoxGeometry(0.5, 0.18, 0.04), 0xffffff, 0, 0.56, 1.29, body);
  var wheels = [], tyre = new T.CylinderGeometry(0.38, 0.38, 0.3, 16), hub = new T.CylinderGeometry(0.16, 0.16, 0.33, 10);
  tyre.rotateZ(Math.PI / 2); hub.rotateZ(Math.PI / 2);
  [[-0.82, 0.8], [0.82, 0.8], [-0.82, -0.8], [0.82, -0.8]].forEach(function (p) {
    var w = new T.Group(); w.position.set(p[0], 0.38, p[1]); car.add(w); wheels.push(w);
    mesh(tyre, 0x23203A, 0, 0, 0, w); mesh(hub, 0xFFC700, 0, 0, 0, w);
    mesh(new T.BoxGeometry(0.34, 0.08, 0.26), 0xffffff, 0, 0, 0, w);
  });
  var shadow = new T.Mesh(new T.CircleGeometry(1.25, 20), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02; shadow.scale.set(0.85, 1.15, 1); car.add(shadow);

  /* ---------- الكاميرا والمقاس: المسارات الثلاثة ظاهرة طولًا وعرضًا ---------- */
  var maxDpr = Math.min(window.devicePixelRatio || 1, 1.5);
  function resize() {
    var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight, a = w / h;
    renderer.setPixelRatio(maxDpr); renderer.setSize(w, h, false);
    camera.aspect = a;
    var dist = a < 1 ? 9.6 : 8.2, half = a < 1 ? 4.6 : 4.4, need = 2 * Math.atan(half / dist / a) * 180 / Math.PI;
    camera.fov = Math.max(46, Math.min(82, need));
    camera.position.set(0, a < 1 ? 6.2 : 4.6, dist);
    /* في الطولي ننظر أبعد قليلًا لتبقى السيارة فوق أزرار التحكم */
    camera.lookAt(0, a < 1 ? 0.2 : 0.6, a < 1 ? -3.5 : -4);
    /* أفقيًا والسؤال ظاهر: نزيح المشهد يسارًا حتى لا تغطي لوحة السؤال السيارة ولا البوابات */
    var q = $("quiz");
    if (a > 1 && !q.hidden) camera.setViewOffset(w, h, Math.round((q.offsetWidth + 10) / 2), 0, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    if (state === "ask") markGates();
    draw();
  }
  function draw() { place(travel); renderer.render(scene, camera); }

  /* ---------- البوابات الثلاث ---------- */
  var STOP = -6.5, FAR = -34, state = "menu";
  var gates = new T.Group(); gates.visible = false; scene.add(gates);
  var boards = [-1, 0, 1].map(function (k) {
    var g = new T.Group(); g.position.x = k * LANE; gates.add(g);
    var post = new T.CylinderGeometry(0.09, 0.09, 2.5, 8);
    mesh(post, 0x4B1E91, -1.04, 1.25, 0, g); mesh(post, 0x4B1E91, 1.04, 1.25, 0, g);
    var cv = document.createElement("canvas"); cv.width = 256; cv.height = 160;
    var tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    var face = new T.Mesh(new T.PlaneGeometry(2.14, 1.34), new T.MeshBasicMaterial({ map: tex, fog: false }));
    face.position.set(0, 2.9, 0); g.add(face);
    return { cv: cv, tex: tex, n: 0 };
  });
  function paint(b, state) {
    var c = b.cv.getContext("2d");
    var bg = state === "ok" ? "#16A34A" : state === "no" ? "#C9C4D6" : state === "hint" ? "#FFC700" : "#FFFFFF";
    c.fillStyle = state === "hint" ? "#4B1E91" : "#FFC700"; c.fillRect(0, 0, 256, 160);
    c.fillStyle = bg; c.fillRect(12, 12, 232, 136);
    c.fillStyle = state === "ok" ? "#FFFFFF" : "#4B1E91";
    c.font = "700 112px Cairo, system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(b.n), 128, 86);
    b.tex.needsUpdate = true;
  }

  /* ---------- الصوت: نغمات قصيرة مولّدة، دون صوت جهاز ولا ملفات. يحترم كتم المنصة ---------- */
  var ac = null, muted = false;
  try { muted = localStorage.getItem("hg_mute") === "1"; } catch (e) { /* بلا تخزين */ }
  function tone(list) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      list.forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.12;
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.24);
      });
    } catch (e) { /* بلا صوت */ }
  }

  /* ---------- مهمة العد ---------- */
  var THINGS = [["1f34e", "تفاحة"], ["1f34c", "موزة"], ["1f34a", "برتقالة"], ["1f353", "فراولة"], ["1f41f", "سمكة"], ["1f338", "زهرة"]];
  var ROUNDS = 5, level = 3, round = 0, first = 0, misses = 0, answer = 0, right = 1, gateZ = FAR, shake = 0;
  var lane = 1, paused = false, travel = 0, speed = 0, raf = 0, last = 0;
  var CRUISE = 9, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm) CRUISE = 5;
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function setState(x) { state = x; document.body.dataset.state = x; $("choose").disabled = x !== "ask"; }
  var queue = [], things = [];
  function begin(max) {
    level = max; round = 0; first = 0; lane = 1; document.body.dataset.lane = lane;
    var all = []; for (var n = 1; n <= max; n++) all.push(n);
    shuffle(all); while (all.length < ROUNDS) all = all.concat(shuffle(all.slice(0, max)));
    queue = all.slice(0, ROUNDS); things = shuffle(THINGS.slice());
    $("start").hidden = true; $("end").hidden = true; $("ctl").hidden = false; $("pause").hidden = false; $("quiz").hidden = false;
    paused = false; pauseLabel();
    resize(); ask(); run(true);
  }
  function ask() {
    answer = queue[round]; misses = 0;
    var thing = things[round % things.length];
    var pool = []; for (var n = 1; n <= level; n++) if (n !== answer) pool.push(n);
    var opts = shuffle([answer].concat(shuffle(pool).slice(0, 2)));
    right = opts.indexOf(answer); document.body.dataset.right = right;
    boards.forEach(function (b, i) { b.n = opts[i]; paint(b); });
    gateZ = FAR; gates.visible = true;
    $("qtext").textContent = "كم " + thing[1] + "؟";
    $("qnum").textContent = (round + 1) + " / " + ROUNDS;
    var pics = $("pics"); pics.textContent = ""; pics.className = "pics" + (answer > 5 ? " many" : "");
    pics.setAttribute("aria-label", "صور للعد");
    for (var i = 0; i < answer; i++) {
      var f = document.createElement("span"), im = document.createElement("img"), num = document.createElement("i");
      im.src = "../../images/zad/" + thing[0] + ".webp"; im.alt = thing[1]; num.textContent = i + 1;
      f.appendChild(im); f.appendChild(num); pics.appendChild(f);
    }
    speak(round ? "عُدّ، ثم المس البوابة." : "عُدّ الصور، ثم المس البوابة الصحيحة.", "explaining");
    setState("come");
  }
  function choose(i) {
    if (state !== "ask" || paused) return;
    lane = i; document.body.dataset.lane = lane;
    if (i === right) {
      if (!misses) first++;
      paint(boards[i], "ok"); tone([660, 880, 1175]);
      speak("أحسنت! العدد " + answer + ".", "success");
      setState("pass");
    } else {
      misses++; shake = 0.5; paint(boards[i], "no"); tone([300, 240]);
      $("pics").classList.add("counted");
      if (misses > 1 || level === 3) paint(boards[right], "hint");
      speak("لا بأس. عُدّ مع الأرقام وحاول مرة أخرى.", "encouraging");
    }
  }
  function finish() {
    setState("end"); run(false); gates.visible = false;
    var stars = first >= 5 ? 3 : first >= 4 ? 2 : 1;      /* قاعدة نجوم المنصة: ٩٠٪ ثلاث، ٦٥٪ نجمتان */
    $("ctl").hidden = true; $("quiz").hidden = true; $("owl").hidden = true; $("pause").hidden = true;
    $("endText").textContent = "أحسنت! " + first + " من " + ROUNDS + " من أول محاولة";
    $("stars").textContent = "⭐⭐⭐".slice(0, stars) + "☆☆☆".slice(0, 3 - stars);
    $("stars").setAttribute("aria-label", stars + " من 3 نجوم");
    save(stars);
    $("end").hidden = false; tone([523, 659, 784, 1047]); resize();
  }

  /* النجوم والتقدّم بنظام المنصة نفسه (على الجهاز، ويزامنها حساب الألعاب إن وُجد). لا أسماء جديدة ولا إرسال */
  function save(stars) {
    try {
      var kid = localStorage.getItem("hg_cur") || "", l = level === 3 ? 1 : level === 5 ? 2 : 3;
      var get = function (k, d) { try { return JSON.parse(localStorage.getItem(k + ":" + kid)) || d; } catch (e) { return d; } };
      var put = function (k, v) { localStorage.setItem(k + ":" + kid, JSON.stringify(v)); };
      var now = new Date(), day = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
      var lv = get("hg_lv", {}), v = lv.zdrive || [0, 0, 0];
      v[l - 1] = Math.max(v[l - 1] || 0, stars); lv.zdrive = v; put("hg_lv", lv);
      var log = get("hg_log", []); log.push({ i: "zdrive", l: l, s: stars, d: day }); put("hg_log", log.slice(-300));
      var gs = get("hg_gs", {}); if (!gs.zdrive) { gs.zdrive = day; put("hg_gs", gs); }
    } catch (e) { /* بلا تخزين */ }
  }

  /* ---------- التحكم ---------- */
  function steer(d) {
    if (paused || (state !== "ask" && state !== "come")) return;
    lane = Math.max(0, Math.min(2, lane + d));
    document.body.dataset.lane = lane;
  }
  $("left").addEventListener("click", function () { steer(-1); });
  $("right").addEventListener("click", function () { steer(1); });
  $("choose").addEventListener("click", function () { choose(lane); });
  window.addEventListener("keydown", function (e) {
    if (state === "menu" || state === "end") return;
    if (e.key === "ArrowLeft") { e.preventDefault(); steer(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); steer(1); }
    else if (e.key === "ArrowUp" && !e.repeat) { e.preventDefault(); choose(lane); }
  });
  /* لمس البوابة (أو مسارها) يختارها، والسحب ينقل السيارة */
  var px = null, v3 = new T.Vector3();
  function screenX(x, y, z) { v3.set(x, y, z).project(camera); return { x: (v3.x + 1) / 2 * canvas.clientWidth, y: (1 - v3.y) / 2 * canvas.clientHeight }; }
  function markGates() {
    camera.updateMatrixWorld();
    document.body.dataset.gates = [0, 1, 2].map(function (i) { var p = screenX((i - 1) * LANE, 2.9, STOP); return Math.round(p.x) + "," + Math.round(p.y); }).join(";");
  }
  canvas.addEventListener("pointerdown", function (e) { px = e.clientX; });
  canvas.addEventListener("pointerup", function (e) {
    if (px === null) return;
    var dx = e.clientX - px; px = null;
    if (Math.abs(dx) > 30) { steer(Math.sign(dx)); return; }
    var best = 0, dist = Infinity;
    [0, 1, 2].forEach(function (i) { var d = Math.abs(screenX((i - 1) * LANE, 2.9, STOP).x - e.clientX); if (d < dist) { dist = d; best = i; } });
    choose(best);
  });
  canvas.addEventListener("pointercancel", function () { px = null; });

  /* ---------- الحلقة، وخفض الجودة تلقائيًا عند البطء ---------- */
  var showFps = /[?&]fps=1/.test(location.search), frames = 0, since = 0, slow = 0;
  if (showFps) $("fps").hidden = false;
  function step(dt) {
    /* الطريق يتحرك مع اقتراب البوابات وعبورها، ويقف وقت التفكير */
    var moving = state === "come" || state === "pass";
    speed += ((moving ? CRUISE : 0) - speed) * Math.min(1, dt * (moving ? 2.5 : 6));
    var move = speed * dt;
    if (state === "come") {
      move = Math.min(move < 0.01 ? 0.01 : move, STOP - gateZ); gateZ += move;
      if (gateZ >= STOP - 0.001) { gateZ = STOP; setState("ask"); markGates(); }
    } else if (state === "pass") {
      move = Math.max(move, 3 * dt); gateZ += move;
      if (gateZ > 8) { round++; if (round < ROUNDS) ask(); else { finish(); return; } }
    }
    travel += move; gates.position.z = gateZ;
    var tx = (lane - 1) * LANE, dx = tx - car.position.x;
    car.position.x += dx * Math.min(1, dt * 9);
    shake = Math.max(0, shake - dt);
    car.rotation.y = -dx * 0.09; car.rotation.z = dx * 0.03 + (calm ? 0 : Math.sin(shake * 38) * shake * 0.14);
    body.position.y = calm ? 0 : Math.sin(travel * 2.4) * 0.018;
    for (var k = 0; k < 4; k++) wheels[k].rotation.x -= move / 0.38;
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    var real = (now - last) / 1000 || 0, dt = Math.min(0.1, real); last = now;
    step(dt);
    if (state === "end") return;
    draw();
    frames++; since += real;
    if (since >= 1) {
      var fps = Math.round(frames / since);
      if (showFps) $("fps").textContent = fps + " fps · x" + maxDpr;
      slow = fps < 40 ? slow + 1 : 0;
      if (slow >= 3 && maxDpr > 1) { maxDpr = 1; slow = 0; resize(); }
      else if (slow >= 3) trees.forEach(function (t) { t.count = Math.ceil(t.count / 2); slow = 0; });
      frames = 0; since = 0;
    }
  }
  function run(on) {
    cancelAnimationFrame(raf); raf = 0; since = 0; frames = 0;
    if (on) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  function pauseLabel() {
    $("pause").setAttribute("aria-pressed", paused); $("pause").textContent = paused ? "▶" : "❚❚";
    $("pause").setAttribute("aria-label", paused ? "متابعة" : "إيقاف مؤقت");
  }
  var before = null;
  function setPause(p) {
    if (state === "menu" || state === "end" || p === paused) return;
    paused = p; run(!p); pauseLabel();
    $("quiz").hidden = p;
    if (p) { before = [say.textContent, owlImg.getAttribute("src")]; speak("استراحة قصيرة. المس ▶ للمتابعة.", "waiting"); }
    else if (before) { say.textContent = before[0]; owlImg.setAttribute("src", before[1]); }
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-level]"), function (b) {
    b.addEventListener("click", function () { tone([523]); begin(+b.dataset.level); });
  });
  $("again").addEventListener("click", function () { begin(level); });
  $("levels").addEventListener("click", function () { setState("menu"); $("end").hidden = true; $("start").hidden = false; speak("اختر المستوى.", "welcome"); });
  $("pause").addEventListener("click", function () { setPause(!paused); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) setPause(true); });
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); setPause(true); });
  canvas.addEventListener("webglcontextrestored", function () { resize(); });
  window.addEventListener("resize", resize);

  setState("menu");
  resize();
  Array.prototype.forEach.call(document.querySelectorAll("[data-level]"), function (b) { b.disabled = false; });
})();
