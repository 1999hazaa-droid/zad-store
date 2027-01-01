/* «مغامرات زاد – الطريق إلى المعرفة» — المرحلة الأولى: السيارة والطريق والتحكم فقط (رابط تجربة، غير مرتبط من أي صفحة).
   لا يحفظ شيئًا ولا يرسل شيئًا. كل المجسمات مرسومة بالكود. للتشخيص: ?fps=1 */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  /* الإطار المشترك (?zlk=0 يطفئه) */
  if (!/[?&]zlk=0/.test(location.search)) document.body.classList.add("znl");
  var T = window.ZT3, canvas = $("view"), go = $("go"), say = $("say"), owlImg = $("owl").querySelector("img");
  function speak(text, pose) { say.textContent = text; owlImg.src = "../../images/owl/sm/owl-" + pose + ".webp"; $("owl").hidden = false; }
  function sorry() { speak("هذا الجهاز لا يستطيع تشغيل اللعبة ثلاثية الأبعاد. جرّب لعبة أخرى.", "apology"); $("start").hidden = true; $("ctl").hidden = true; }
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
    camera.updateProjectionMatrix();
    draw();
  }
  function draw() { place(travel); renderer.render(scene, camera); }

  /* ---------- التحكم ---------- */
  var lane = 1, running = false, paused = false, travel = 0, speed = 0, raf = 0, last = 0;
  var CRUISE = 9, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm) CRUISE = 5;
  function steer(d) {
    if (!running || paused) return;
    lane = Math.max(0, Math.min(2, lane + d));
    document.body.dataset.lane = lane;
  }
  $("left").addEventListener("click", function () { steer(-1); });
  $("right").addEventListener("click", function () { steer(1); });
  window.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); steer(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); steer(1); }
  });
  /* سحب أو لمسة على الطريق: يمين الشاشة ينقل يمينًا ويسارها يسارًا */
  var px = null;
  canvas.addEventListener("pointerdown", function (e) { px = e.clientX; });
  canvas.addEventListener("pointerup", function (e) {
    if (px === null) return;
    var dx = e.clientX - px; px = null;
    steer(Math.abs(dx) > 30 ? Math.sign(dx) : (e.clientX > canvas.clientWidth / 2 ? 1 : -1));
  });
  canvas.addEventListener("pointercancel", function () { px = null; });

  /* ---------- الحلقة، وخفض الجودة تلقائيًا عند البطء ---------- */
  var showFps = /[?&]fps=1/.test(location.search), frames = 0, since = 0, slow = 0, owlTimer = 0;
  if (showFps) $("fps").hidden = false;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    speed += (CRUISE - speed) * Math.min(1, dt * 1.5);
    travel += speed * dt;
    var tx = (lane - 1) * LANE, dx = tx - car.position.x;
    car.position.x += dx * Math.min(1, dt * 9);
    car.rotation.y = -dx * 0.09; car.rotation.z = dx * 0.03;
    body.position.y = calm ? 0 : Math.sin(travel * 2.4) * 0.018;
    for (var k = 0; k < 4; k++) wheels[k].rotation.x -= speed * dt / 0.38;
    draw();
    frames++; since += dt;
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
  function setPause(p) {
    if (!running) return;
    paused = p; run(!p);
    $("pause").setAttribute("aria-pressed", p); $("pause").textContent = p ? "▶" : "❚❚";
    $("pause").setAttribute("aria-label", p ? "متابعة" : "إيقاف مؤقت");
    clearTimeout(owlTimer);
    if (p) speak("استراحة قصيرة. المس ▶ للمتابعة.", "waiting"); else $("owl").hidden = true;
  }
  go.addEventListener("click", function () {
    running = true; document.body.dataset.lane = lane;
    $("start").hidden = true; $("ctl").hidden = false; $("pause").hidden = false;
    speak("انطلقنا! المس السهمين أو اسحب.", "encouraging");
    owlTimer = setTimeout(function () { $("owl").hidden = true; }, 4000);
    run(true);
  });
  $("pause").addEventListener("click", function () { setPause(!paused); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) setPause(true); });
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); setPause(true); });
  canvas.addEventListener("webglcontextrestored", function () { resize(); });
  window.addEventListener("resize", resize);

  resize();
  go.disabled = false;
})();
