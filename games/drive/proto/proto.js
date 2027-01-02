/* «مغامرات زاد – الطريق إلى المعرفة» — نموذج القيادة (المرحلة الثانية): قيادة فقط.
   بلا أسئلة ولا بوابات ولا نجوم ولا صوت ولا حفظ ولا إرسال. كل المجسمات مرسومة بالكود. للتشخيص: ?fps=1 */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  /* تحدي الأسئلة (../quiz/) يربط نفسه من هنا؛ دونه يبقى النموذج قيادةً فقط */
  var H = window.ZDriveHooks || null;
  var T = window.ZT3, canvas = $("view"), owlImg = $("owl").querySelector("img");
  function speak(t, pose) { $("say").textContent = t; owlImg.src = "../../../images/owl/sm/owl-" + pose + ".webp"; $("owl").hidden = false; }
  var renderer;
  try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: (window.devicePixelRatio || 1) < 2, powerPreference: "low-power" }); }
  catch (e) { speak("هذا الجهاز لا يستطيع تشغيل اللعبة ثلاثية الأبعاد.", "apology"); $("start").hidden = true; return; }

  /* الأجهزة الضعيفة: دقة أقل وتفاصيل أقل من البداية */
  var weak = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2;
  var LANE = 2.4, LEN = 96, NEAR = 12, Q = weak ? 0.5 : 1;
  var scene = new T.Scene();
  scene.background = new T.Color(0x9FDCFF);
  scene.fog = new T.Fog(0x9FDCFF, 40, 88);
  var camera = new T.PerspectiveCamera(52, 1, 0.5, 130);
  scene.add(new T.HemisphereLight(0xffffff, 0x7bb661, 2.0));
  var sunLight = new T.DirectionalLight(0xfff2d0, 1.5); sunLight.position.set(-6, 12, 8); scene.add(sunLight);

  var mats = {};
  function mat(c) { return mats[c] || (mats[c] = new T.MeshLambertMaterial({ color: c })); }
  function add(g, c, x, y, z, parent) { var m = new T.Mesh(g, mat(c)); m.position.set(x || 0, y || 0, z || 0); (parent || scene).add(m); return m; }
  function flat(w, d, c, x, y) { var m = add(new T.PlaneGeometry(w, d), c, x, y, -LEN / 2 + NEAR); m.rotation.x = -Math.PI / 2; return m; }
  function ball(r, s) { return new T.SphereGeometry(r, s || 12, Math.max(6, (s || 12) - 3)); }

  /* ---------- الأرض والطريق ---------- */
  var ground = flat(160, LEN + 40, 0x86D35F, 0, -0.02);
  var shoulder = flat(LANE * 3 + 1.9, LEN + 40, 0xEFE3C2, 0, -0.01);          /* كتف الطريق */
  flat(LANE * 3 + 0.6, LEN + 40, 0x565A78, 0, 0);
  /* تمييز مسار السيارة الحالي بلون هادئ ليفهم الطفل المسارات */
  var glow = new T.Mesh(new T.PlaneGeometry(LANE - 0.3, 26), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.set(0, 0.008, -8); scene.add(glow);

  /* ---------- عناصر متكررة تتحرك نحو الكاميرا ---------- */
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
        dummy.position.set(it.x, it.y, z); dummy.scale.set(it.s || 1, it.s || 1, it.s || 1); dummy.updateMatrix();
        mv.inst.setMatrixAt(k, dummy.matrix);
      }
      mv.inst.instanceMatrix.needsUpdate = true;
    }
  }
  var dashes = [], curbY = [], curbP = [], arrows = [], posts = [], rails = [], i;
  for (i = 0; i < 24; i++) [-1, 1].forEach(function (s) { dashes.push({ x: s * LANE / 2, y: 0.02, z: i * 4 }); });
  for (i = 0; i < 64; i++) [-1, 1].forEach(function (s) { (i % 2 ? curbY : curbP).push({ x: s * (LANE * 1.5 + 0.48), y: 0.07, z: i * 1.5 }); });
  for (i = 0; i < 6; i++) [-1, 0, 1].forEach(function (k) { arrows.push({ x: k * LANE, y: 0.015, z: i * 16 + 6 }); });
  for (i = 0; i < 32; i++) [-1, 1].forEach(function (s) { posts.push({ x: s * 5.35, y: 0.35, z: i * 3 }); rails.push({ x: s * 5.35, y: 0.5, z: i * 3 + 1.5 }); });
  var dg = new T.PlaneGeometry(0.2, 1.8); dg.rotateX(-Math.PI / 2); repeat(dg, 0xffffff, dashes);
  var cg = new T.BoxGeometry(0.34, 0.14, 1.5);
  repeat(cg, 0xFFC700, curbY); repeat(cg, 0x6A35C2, curbP);
  var as = new T.Shape(); /* سهم أرضي يشير إلى الأمام */
  as.moveTo(-0.14, -0.9); as.lineTo(0.14, -0.9); as.lineTo(0.14, 0.15); as.lineTo(0.45, 0.15); as.lineTo(0, 0.9); as.lineTo(-0.45, 0.15); as.lineTo(-0.14, 0.15);
  var ag = new T.ExtrudeGeometry(as, { depth: 0.01, bevelEnabled: false }); ag.rotateX(-Math.PI / 2); repeat(ag, 0xC9CBE0, arrows);
  repeat(new T.CylinderGeometry(0.08, 0.09, 0.7, 7), 0xffffff, posts);
  repeat(new T.BoxGeometry(0.06, 0.1, 3), 0xffffff, rails);

  /* ---------- الطبيعة: أشجار وشجيرات وزهور وصخور ---------- */
  var natureFrom = movers.length, trunk = [], leafA = [], leafB = [], pineT = [], pine1 = [], pine2 = [], bush = [], rock = [], fl = [[], [], []];
  var N = Math.round(16 * Q);
  for (i = 0; i < N; i++) [-1, 1].forEach(function (side) {
    var z = i * (LEN / N) + (side > 0 ? 3 : 0), x = side * (7 + ((i * 7) % 5) * 0.9), s = 0.85 + ((i * 3) % 4) * 0.14;
    if ((i + (side > 0 ? 1 : 0)) % 3 === 0) {
      pineT.push({ x: x, y: 0.4 * s, z: z, s: s }); pine1.push({ x: x, y: 1.35 * s, z: z, s: s }); pine2.push({ x: x, y: 2.2 * s, z: z, s: s * 0.75 });
    } else {
      trunk.push({ x: x, y: 0.6 * s, z: z, s: s });
      (i % 2 ? leafA : leafB).push({ x: x, y: 1.85 * s, z: z, s: s }, { x: x - 0.55 * s, y: 1.55 * s, z: z + 0.2, s: s * 0.66 }, { x: x + 0.55 * s, y: 1.6 * s, z: z - 0.15, s: s * 0.7 });
    }
    bush.push({ x: side * (6.1 + (i % 2) * 0.4), y: 0.22, z: z + 2.4, s: 0.8 + (i % 3) * 0.2 });
    if (i % 3 === 1) rock.push({ x: side * (10.5 + (i % 2)), y: 0.2, z: z + 1, s: 0.9 });
    for (var f = 0; f < 3; f++) fl[(i + f) % 3].push({ x: side * (4.75 + (f % 2) * 0.28), y: 0.14, z: z + 1 + f * 0.7 });
  });
  var tg = new T.CylinderGeometry(0.16, 0.24, 1.2, 7);
  repeat(tg, 0x9A6233, trunk.concat(pineT));
  repeat(ball(0.85, 11), 0x36A853, leafA); repeat(ball(0.85, 11), 0x6CC95B, leafB);
  var cone = new T.ConeGeometry(1, 1.5, 10); repeat(cone, 0x23875A, pine1); repeat(cone, 0x2FA06B, pine2);
  var bg = ball(0.42, 9); bg.scale(1.2, 0.75, 1); repeat(bg, 0x4CB648, bush);
  var rg = ball(0.4, 6); rg.scale(1.3, 0.7, 1); repeat(rg, 0xB9B6C9, rock);
  var fg = ball(0.13, 7); [0xFFC700, 0xff6f91, 0xffffff].forEach(function (c, k) { repeat(fg, c, fl[k]); });
  var natureTo = movers.length, hills = [], decor = [];

  /* تلال بعيدة وغيوم وشمس (ثابتة) */
  var hill = ball(1, 18);
  [[-38, -74, 22, 9, 0x67C05A], [-16, -82, 20, 7, 0x7FCE6A], [10, -84, 24, 8, 0x5DB562], [34, -76, 22, 10, 0x74C861], [-56, -60, 20, 11, 0x5DB562], [55, -62, 20, 12, 0x67C05A]].forEach(function (h) {
    var m = add(hill, h[4], h[0], -1.2, h[1]); m.scale.set(h[2], h[3], 8); m.material = new T.MeshLambertMaterial({ color: h[4], fog: false }); hills.push(m);
  });
  var puff = ball(1, 10), white = new T.MeshBasicMaterial({ color: 0xffffff, fog: false });
  [[-17, 15, -70], [8, 18, -76], [27, 14, -68], [-34, 19, -80]].forEach(function (p) {
    [[0, 0, 2.2], [1.9, -0.3, 1.5], [-2, -0.4, 1.4]].forEach(function (q) { var m = new T.Mesh(puff, white); m.position.set(p[0] + q[0], p[1] + q[1], p[2]); m.scale.setScalar(q[2]); scene.add(m); });
  });
  var sun = new T.Mesh(ball(3, 20), new T.MeshBasicMaterial({ color: 0xFFDD55, fog: false })); sun.position.set(-26, 22, -85); scene.add(sun);

  /* ---------- تبديل بيئة المنطقة (عالم المغامرات ../world/) دون إعادة بناء المشهد ---------- */
  function theme(o) {
    decor.forEach(function (m) { scene.remove(m.inst); m.inst.geometry.dispose(); movers.splice(movers.indexOf(m), 1); });
    decor = [];
    scene.background.set(o.sky || 0x9FDCFF); scene.fog.color.set(o.sky || 0x9FDCFF);
    ground.material = mat(o.ground || 0x86D35F); shoulder.material = mat(o.shoulder || 0xEFE3C2);
    for (var i = natureFrom; i < natureTo; i++) movers[i].inst.visible = o.nature !== false;
    hills.forEach(function (h, k) { h.visible = o.hills !== false; if (h.userData.c === undefined) h.userData.c = h.material.color.getHex(); h.material.color.set(o.hills && o.hills[k % o.hills.length] || h.userData.c); });
    (o.decor || []).forEach(function (d) {
      var items = weak ? d.items.filter(function (x, k) { return k % 2 === 0; }) : d.items;
      repeat(d.geo, d.color, items); decor.push(movers[movers.length - 1]);
    });
    draw();
  }

  /* ---------- السيارة: كرتونية مستديرة بألوان زاد (تصميم أصلي) ---------- */
  var car = new T.Group(); scene.add(car);
  function prism(shape, width, bevel, color) {
    var g = new T.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 10 });
    g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(Math.PI / 2);
    return add(g, color, 0, 0, 0, car);
  }
  /* المقطع الجانبي: x من المقدمة (سالب z) إلى المؤخرة */
  var hull = new T.Shape();
  hull.moveTo(-1.2, 0.45); hull.quadraticCurveTo(-1.38, 0.5, -1.34, 0.72); hull.quadraticCurveTo(-1.28, 0.98, -0.8, 1.0);
  hull.lineTo(0.95, 1.06); hull.quadraticCurveTo(1.34, 1.04, 1.32, 0.72); hull.quadraticCurveTo(1.32, 0.45, 1.1, 0.45); hull.lineTo(-1.2, 0.45);
  var cab = new T.Shape();
  cab.moveTo(-0.62, 0.98); cab.quadraticCurveTo(-0.42, 1.72, 0.1, 1.76); cab.quadraticCurveTo(0.8, 1.78, 0.92, 1.04); cab.lineTo(-0.62, 0.98);
  /* rotateY(90°) يجعل +x في المقطع نحو -z: نعكس ليكون الخلف نحو الكاميرا */
  prism(hull, 1.7, 0.16, 0x6A35C2).scale.z = -1;
  prism(cab, 1.36, 0.14, 0x7E4BD6).scale.z = -1;
  var glass = 0xCDEFFF;
  var rear = add(new T.BoxGeometry(1.0, 0.44, 0.05), glass, 0, 1.38, 0.97, car); rear.rotation.x = -0.36;
  var front = add(new T.BoxGeometry(1.0, 0.44, 0.05), glass, 0, 1.38, -0.68, car); front.rotation.x = 0.5;
  [-1, 1].forEach(function (s) {
    add(new T.BoxGeometry(0.04, 0.32, 0.34), glass, s * 0.69, 1.4, -0.14, car);
    add(new T.BoxGeometry(0.04, 0.32, 0.34), glass, s * 0.69, 1.4, 0.3, car);
    add(ball(0.11, 10), 0xFFC700, s * 0.86, 1.16, -0.52, car);                      /* المرآة */
    add(new T.BoxGeometry(0.05, 0.09, 1.9), 0xFFC700, s * 0.87, 0.74, 0, car);      /* الشريط */
    add(ball(0.17, 12), 0xFF5A5F, s * 0.55, 0.86, 1.48, car).scale.z = 0.55;        /* مصباح خلفي */
    add(ball(0.19, 12), 0xFFF3B0, s * 0.55, 0.8, -1.5, car).scale.z = 0.55;         /* مصباح أمامي */
  });
  var bump = new T.CylinderGeometry(0.11, 0.11, 1.62, 12); bump.rotateZ(Math.PI / 2);
  add(bump, 0xffffff, 0, 0.5, 1.48, car); add(bump, 0xffffff, 0, 0.5, -1.5, car);
  add(new T.BoxGeometry(0.5, 0.2, 0.06), 0xFFC700, 0, 0.76, 1.49, car);
  var star = new T.Shape();
  for (i = 0; i < 10; i++) { var a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.12 : 0.27; if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r); else star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  add(new T.ExtrudeGeometry(star, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), 0xFFC700, 0, 2.08, 0.1, car);
  add(new T.CylinderGeometry(0.03, 0.03, 0.14, 6), 0xffffff, 0, 1.82, 0.14, car);
  var wheels = [], tyre = new T.CylinderGeometry(0.4, 0.4, 0.34, 20), rim = new T.CylinderGeometry(0.22, 0.22, 0.36, 18), hub = ball(0.09, 8);
  tyre.rotateZ(Math.PI / 2); rim.rotateZ(Math.PI / 2);
  var arch = new T.CylinderGeometry(0.5, 0.5, 0.36, 18, 1, false, 0, Math.PI); arch.rotateZ(Math.PI / 2);
  [[-0.86, 0.82], [0.86, 0.82], [-0.86, -0.82], [0.86, -0.82]].forEach(function (p) {
    var ar = add(arch, 0x4B1E91, p[0] * 0.98, 0.44, p[1], car); ar.scale.x = 0.9;
    var w = new T.Group(); w.position.set(p[0] * 1.04, 0.4, p[1]); car.add(w); wheels.push(w);
    add(tyre, 0x26233F, 0, 0, 0, w); add(rim, 0xffffff, 0, 0, 0, w);
    var out = p[0] > 0 ? 0.2 : -0.2;
    add(hub, 0xFFC700, out, 0, 0, w); add(hub, 0x6A35C2, out, 0.14, 0, w); add(hub, 0x6A35C2, out, -0.14, 0, w);
  });
  var shadow = new T.Mesh(new T.CircleGeometry(1.3, 24), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03; shadow.scale.set(0.9, 1.2, 1); car.add(shadow);

  /* ---------- الكاميرا تتبع السيارة بسلاسة ---------- */
  var maxDpr = weak ? 1 : Math.min(window.devicePixelRatio || 1, 1.5), portrait = false, camX = 0, camY = 5, camZ = 9;
  function aim() {
    camera.position.set(camX, camY, camZ);
    camera.lookAt(camX * 0.7, portrait ? 0.2 : 0.6, portrait ? -3.5 : -4);
  }
  function resize() {
    var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight, a = w / h;
    renderer.setPixelRatio(maxDpr); renderer.setSize(w, h, false);
    portrait = a < 1; camera.aspect = a;
    camZ = portrait ? 9.6 : 8.4; camY = portrait ? 6.2 : 4.7;
    var half = portrait ? 4.6 : 4.4;
    camera.fov = Math.max(46, Math.min(82, 2 * Math.atan(half / camZ / a) * 180 / Math.PI));
    if (H) H.view(camera, w, h);
    camera.updateProjectionMatrix(); aim(); draw();
    if (H) H.resized();
  }
  var travel = 0, v3 = new T.Vector3();
  function draw() {
    place(travel); renderer.render(scene, camera);
    v3.set(car.position.x, 1, 0).project(camera);
    document.body.dataset.carx = Math.round((v3.x + 1) / 2 * canvas.clientWidth);
  }

  /* ---------- الحركة والتحكم: ثلاثة مسارات فقط ---------- */
  var lane = 1, running = false, paused = false, speed = 0, raf = 0, last = 0, owlTimer = 0;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, CRUISE = calm ? 5 : 9;
  document.body.dataset.lane = lane;
  function steer(d) {
    if (!running || paused || (H && !H.canSteer())) return;
    lane = Math.max(0, Math.min(2, lane + d)); document.body.dataset.lane = lane;
  }
  $("left").addEventListener("click", function () { steer(-1); });
  $("right").addEventListener("click", function () { steer(1); });
  window.addEventListener("keydown", function (e) {
    var k = e.code;
    if (k === "ArrowLeft" || k === "KeyA") { e.preventDefault(); if (!e.repeat) steer(-1); }
    else if (k === "ArrowRight" || k === "KeyD") { e.preventDefault(); if (!e.repeat) steer(1); }
    else if (H && running && !paused) H.key(e);
  });
  var px = null;
  canvas.addEventListener("pointerdown", function (e) { px = e.clientX; });
  canvas.addEventListener("pointerup", function (e) {
    if (px === null) return; var dx = e.clientX - px; px = null;
    if (H && Math.abs(dx) <= 30 && !paused && H.tap(e)) return;
    steer(Math.abs(dx) > 30 ? Math.sign(dx) : (e.clientX > canvas.clientWidth / 2 ? 1 : -1));
  });
  canvas.addEventListener("pointercancel", function () { px = null; });

  var showFps = /[?&]fps=1/.test(location.search), frames = 0, since = 0, slow = 0;
  if (showFps) $("fps").hidden = false;
  function step(dt) {
    speed += (CRUISE * (H ? H.speed() : 1) - speed) * Math.min(1, dt * (H ? 7 : 1.4)); travel += speed * dt;
    var tx = (lane - 1) * LANE, ease = 1 - Math.exp(-dt * 7);
    var dx = tx - car.position.x;
    car.position.x += dx * ease;
    car.rotation.y = -dx * 0.07;
    glow.position.x += (tx - glow.position.x) * ease;
    camX += (car.position.x * 0.5 - camX) * (1 - Math.exp(-dt * 3.5)); aim();
    for (var k = 0; k < 4; k++) wheels[k].rotation.x -= speed * dt / 0.4;
    if (H) H.step(dt, speed * dt);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    var real = (now - last) / 1000 || 0, dt = Math.min(0.1, real); last = now;
    step(dt); draw();
    frames++; since += real;
    if (since >= 1) {
      var fps = Math.round(frames / since);
      if (showFps) $("fps").textContent = fps + " fps · x" + maxDpr;
      slow = fps < 40 ? slow + 1 : 0;
      if (slow >= 3) {
        slow = 0;
        if (maxDpr > 1) { maxDpr = 1; resize(); }
        else movers.forEach(function (m) { if (m.items.length > 40) return; m.inst.count = Math.ceil(m.inst.count / 2); });
      }
      frames = 0; since = 0;
    }
  }
  function run(on) { cancelAnimationFrame(raf); raf = 0; frames = 0; since = 0; if (on) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function setPause(p) {
    if (!running || p === paused) return;
    paused = p; run(!p); clearTimeout(owlTimer);
    $("pause").setAttribute("aria-pressed", p); $("pause").textContent = p ? "▶" : "❚❚"; $("pause").setAttribute("aria-label", p ? "متابعة" : "إيقاف مؤقت");
    if (H) H.pause(p);
    else if (p) speak("استراحة قصيرة. المس ▶ للمتابعة.", "waiting"); else $("owl").hidden = true;
  }
  if (!H) $("go").addEventListener("click", function () {
    running = true; $("start").hidden = true; $("ctl").hidden = false;
    speak("المس السهمين لتغيّر المسار.", "explaining");
    owlTimer = setTimeout(function () { $("owl").hidden = true; }, 5000);
    run(true);
  });
  $("pause").addEventListener("click", function () { setPause(!paused); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) setPause(true); });
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); setPause(true); });
  canvas.addEventListener("webglcontextrestored", resize);
  window.addEventListener("resize", resize);
  resize();
  if (!H) $("go").disabled = false;
  else H.ready({
    T: T, scene: scene, camera: camera, canvas: canvas, car: car, LANE: LANE, draw: draw, resize: resize,
    theme: theme, renderer: renderer, weak: weak,
    lane: function () { return lane; }, paused: function () { return paused; },
    setLane: function (i) { lane = i; document.body.dataset.lane = i; },
    start: function () { running = true; paused = false; $("pause").textContent = "❚❚"; $("pause").setAttribute("aria-pressed", false); run(true); },
    stop: function () { running = false; run(false); draw(); }
  });
})();
