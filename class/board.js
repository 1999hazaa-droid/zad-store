/* فصلي مع زاد — السبورة التفاعلية (المرحلة الثانية).
   كل شيء يعمل داخل الجهاز: لا حسابات ولا قاعدة بيانات ولا رفع ملفات.
   العناصر لا تُعدَّل في مكانها (كل تغيير عنصر جديد)، فالتراجع نسخة من القائمة فقط. */
(function () {
  "use strict";
  var D = document, W = window;
  var AUTO = "zad_class_wb_auto", SLOTS = "zad_class_wb_slots";
  var COLORS = [["#1b1b1b", "أسود"], ["#4B1E91", "بنفسجي"], ["#1565C0", "أزرق"], ["#C8102E", "أحمر"], ["#00853E", "أخضر"], ["#F57C00", "برتقالي"], ["#FFC700", "أصفر"]];
  var SIZES = [[3, "رفيع"], [6, "متوسط"], [11, "عريض"], [20, "عريض جدًا"]];
  var TOOLS = [["pen", "قلم"], ["erase", "ممحاة"], ["shape", "أشكال"], ["text", "نص"], ["cards", "بطاقات"], ["pics", "صور"], ["select", "تحديد"]];
  var SHAPES = [["line", "خط"], ["arrow", "سهم"], ["rect", "مستطيل"], ["ellipse", "دائرة"], ["tri", "مثلث"], ["star", "نجمة"]];
  var PICS = [["1f34e", "تفاحة"], ["1f34f", "تفاحة خضراء"], ["1f34c", "موزة"], ["1f34a", "برتقالة"], ["1f347", "عنب"], ["1f353", "فراولة"], ["1f955", "جزرة"], ["1f35e", "خبز"], ["1f95b", "حليب"],
    ["1f42a", "جمل"], ["1f981", "أسد"], ["1f418", "فيل"], ["1f404", "بقرة"], ["1f411", "خروف"], ["1f414", "دجاجة"], ["1f426", "عصفور"], ["1f41f", "سمكة"], ["1f98b", "فراشة"], ["1f41d", "نحلة"],
    ["1f334", "نخلة"], ["1f338", "زهرة"], ["2600", "شمس"], ["1f319", "قمر"], ["2b50", "نجمة"], ["2601", "سحابة"],
    ["1f3e0", "بيت"], ["1f697", "سيارة"], ["1f68c", "حافلة"], ["2708", "طائرة"], ["1f6a2", "سفينة"], ["1f4da", "كتب"], ["270f", "قلم"], ["26bd", "كرة"], ["1f388", "بالون"], ["23f0", "منبّه"], ["1f441", "عين"], ["1f463", "قدمان"]];
  var LEVELS = [["a", "١–٣ سنوات"], ["b", "٤–٦ سنوات"], ["c", "الصف ١–٢"], ["d", "الصف ٣–٤"]];
  var WORDS = {
    a: ["أم", "أب", "بط", "قط", "يد", "فم"],
    b: ["بيت", "قمر", "شمس", "باب", "جمل", "سمك", "ولد", "بنت"],
    c: ["مدرسة", "كتاب", "معلّم", "نخلة", "حديقة", "صديق", "مسجد", "عُمان"],
    d: ["مكتبة", "طبيعة", "تعاون", "نظافة", "مزرعة", "سلطنة", "احترام", "مجتهد"]
  };
  var LETTERS = "أ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي".split(" ");

  var items = [], undo = [], redo = [], doc = { w: 0, h: 0 };
  var CFG = W.ZadCfg ? W.ZadCfg.get().board : null;   // بداية القلم والأدوات الظاهرة من إعدادات صاحب المنصة
  var tool = "pen", color = CFG ? CFG.color : "#1b1b1b", size = CFG ? CFG.size : 6, shape = "rect", sel = -1;
  var open = false, cv, cx, base, bx, view = { s: 1, x: 0, y: 0 }, dirty = true, frameId = 0;
  var act = null, unsaved = false, live = null, stash = null, lesson = null, penSeen = 0, level = "b", western = false, images = {}, ui, saveTimer;

  function h(tag, attrs, kids) {
    var e = D.createElement(tag);
    for (var k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else if (k === "html") e.innerHTML = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }
  function btn(cls, label, fn, html) {
    var b = h("button", { type: "button", "class": cls, "aria-label": label });
    b.innerHTML = html || ""; if (!html) b.textContent = label;
    b.addEventListener("click", fn); return b;
  }
  var ICON = {
    pen: "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4", erase: "M4 15l9-10 7 7-7 8H9zM9 10l7 7M11 20h9",
    shape: "M4 4h9v9H4zM16 10a6 6 0 1 1-6 6", text: "M5 6V4h14v2M12 4v16M9 20h6", cards: "M4 5h16v14H4zM9 16l3-9 3 9M10 13h4",
    pics: "M4 5h16v14H4zM4 17l5-5 4 4 3-3 4 4M15 9h.01", select: "M6 3l12 10-5 .5 3 6-3 1.5-3-6-4 4z",
    undo: "M9 7L4 12l5 5M4 12h10a6 6 0 0 1 6 6", redo: "M15 7l5 5-5 5M20 12H10a6 6 0 0 0-6 6", more: "M5 12h.01M12 12h.01M19 12h.01",
    back: "M9 6l6 6-6 6", line: "M5 19L19 5", arrow: "M5 19L19 5M10 5h9v9", rect: "M4 6h16v12H4z", ellipse: "M12 4a8 8 0 1 0 .1 0",
    tri: "M12 4l9 16H3z", star: "M12 3l2.6 5.8 6.4.7-4.8 4.3 1.3 6.2-5.5-3.2L6.500 20l1.3-6.2L3 9.500l6.4-.7z"
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICON[n] + '"/></svg>'; }

  /* ───── الهندسة ───── */
  function shapePts(it) {           // الشكل كخطوط متصلة (للرسم بالممحاة واللمس)
    var x1 = it.x1, y1 = it.y1, x2 = it.x2, y2 = it.y2, cxm = (x1 + x2) / 2, cym = (y1 + y2) / 2, i, a, r, out = [];
    if (it.k === "line") return [[[x1, y1], [x2, y2]]];
    if (it.k === "arrow") {
      a = Math.atan2(y2 - y1, x2 - x1); r = Math.max(12, it.w * 3);
      return [[[x1, y1], [x2, y2]], [[x2 - r * Math.cos(a - 0.5), y2 - r * Math.sin(a - 0.5)], [x2, y2], [x2 - r * Math.cos(a + 0.5), y2 - r * Math.sin(a + 0.5)]]];
    }
    if (it.k === "rect") return [[[x1, y1], [x2, y1], [x2, y2], [x1, y2], [x1, y1]]];
    if (it.k === "tri") return [[[cxm, y1], [x2, y2], [x1, y2], [cxm, y1]]];
    if (it.k === "ellipse") { for (i = 0; i <= 64; i++) { a = i / 64 * Math.PI * 2; out.push([cxm + Math.abs(x2 - x1) / 2 * Math.cos(a), cym + Math.abs(y2 - y1) / 2 * Math.sin(a)]); } return [out]; }
    for (i = 0; i <= 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; r = i % 2 ? 0.42 : 1; out.push([cxm + (x2 - x1) / 2 * r * Math.cos(a), cym + (y2 - y1) / 2 * r * Math.sin(a)]); }
    return [out];
  }
  function lines(it) {              // مصفوفة خطوط، كل نقطة [x,y,سماكة]
    if (it.t === "path") return [it.p];
    return shapePts(it).map(function (l) { return l.map(function (q) { return [q[0], q[1], it.w]; }); });
  }
  function segDist(px, py, ax, ay, bx2, by2) {
    var dx = bx2 - ax, dy = by2 - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
  var meas = D.createElement("canvas").getContext("2d");
  function textBox(it) {
    meas.font = "700 " + it.s + "px Cairo, system-ui, sans-serif";
    var ls = it.str.split("\n"), w = 0; ls.forEach(function (l) { w = Math.max(w, meas.measureText(l).width); });
    return [w + it.s * 0.2, ls.length * it.s * 1.5];
  }
  function bbox(it) {
    if (it.t === "text") { var b = textBox(it); return [it.x - b[0] / 2, it.y - b[1] / 2, it.x + b[0] / 2, it.y + b[1] / 2]; }
    if (it.t === "img") return [it.x - it.s / 2, it.y - it.s * it.r / 2, it.x + it.s / 2, it.y + it.s * it.r / 2];
    var r = [1e9, 1e9, -1e9, -1e9];
    lines(it).forEach(function (l) { l.forEach(function (q) { var m = q[2] / 2; r[0] = Math.min(r[0], q[0] - m); r[1] = Math.min(r[1], q[1] - m); r[2] = Math.max(r[2], q[0] + m); r[3] = Math.max(r[3], q[1] + m); }); });
    return r;
  }
  function hit(x, y) {
    var pad = 14 / view.s;
    for (var i = items.length - 1; i >= 0; i--) {
      var it = items[i], b = bbox(it);
      if (x < b[0] - pad || x > b[2] + pad || y < b[1] - pad || y > b[3] + pad) continue;
      if (it.t === "path" || it.k === "line" || it.k === "arrow") {
        var near = lines(it).some(function (l) { return l.some(function (q, j) { var n = l[j + 1] || q; return segDist(x, y, q[0], q[1], n[0], n[1]) <= q[2] / 2 + pad; }); });
        if (!near) continue;
      }
      return i;
    }
    return -1;
  }
  function moved(it, ax, ay, fx, fy, dx, dy) {   // تحجيم حول (ax,ay) ثم إزاحة
    function X(x) { return ax + (x - ax) * fx + dx; } function Y(y) { return ay + (y - ay) * fy + dy; }
    var n = {}; for (var k in it) n[k] = it[k];
    if (it.t === "path") n.p = it.p.map(function (q) { return [X(q[0]), Y(q[1]), q[2]]; });
    else if (it.t === "shape") { n.x1 = X(it.x1); n.x2 = X(it.x2); n.y1 = Y(it.y1); n.y2 = Y(it.y2); }
    else { n.x = X(it.x); n.y = Y(it.y); n.s = Math.max(14, it.s * Math.max(fx, fy)); }
    return n;
  }
  /* الممحاة: تقطع الخطوط والأشكال عند موضع المسح فقط. النصوص والصور تُحذف من «تحديد». */
  function eraseAt(x0, y0, x1, y1, r) {
    var out = [], changed = false;
    items.forEach(function (it) {
      if (it.t !== "path" && it.t !== "shape") return out.push(it);
      var b = bbox(it);
      if (Math.max(x0, x1) + r < b[0] || Math.min(x0, x1) - r > b[2] || Math.max(y0, y1) + r < b[1] || Math.min(y0, y1) - r > b[3]) return out.push(it);
      var runs = [], cut = false, step = Math.max(1.5, r / 4);
      lines(it).forEach(function (l) {
        var run = [];
        function push(q) {
          if (segDist(q[0], q[1], x0, y0, x1, y1) <= r) { cut = true; if (run.length) runs.push(run); run = []; }
          else run.push(q);
        }
        l.forEach(function (q, j) {
          var p = l[j - 1];
          if (p) { var n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step); for (var i = 1; i < n; i++) push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n]); }
          push(q);
        });
        if (run.length) runs.push(run);
      });
      if (!cut) return out.push(it);
      changed = true;
      runs.forEach(function (p) { if (p.length > 1) out.push({ t: "path", c: it.c, p: p, z: it.z }); });
    });
    if (changed) { items = out; dirty = true; }
    return changed;
  }

  /* ───── الرسم ───── */
  function picture(src) {
    var im = images[src];
    if (!im) { im = images[src] = new Image(); im.onload = function () { dirty = true; paint(); preview(); }; im.src = src; }
    return im.complete && im.naturalWidth ? im : null;
  }
  function drawItem(g, it) {
    g.lineCap = g.lineJoin = "round";
    if (it.t === "text") {
      g.fillStyle = it.c; g.font = "700 " + it.s + "px Cairo, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.direction = /[\u0621-\u064A]/.test(it.str) || !/[0-9]/.test(it.str) ? "rtl" : "ltr";
      var ls = it.str.split("\n"); ls.forEach(function (l, i) { g.fillText(l, it.x, it.y + (i - (ls.length - 1) / 2) * it.s * 1.5); });
      return;
    }
    if (it.t === "img") { var im = picture(it.src); if (im) g.drawImage(im, it.x - it.s / 2, it.y - it.s * it.r / 2, it.s, it.s * it.r); return; }
    g.strokeStyle = g.fillStyle = it.c;
    lines(it).forEach(function (l) {
      if (l.length === 1) { g.beginPath(); g.arc(l[0][0], l[0][1], l[0][2] / 2, 0, 7); g.fill(); return; }
      var same = l.every(function (q) { return q[2] === l[0][2]; });
      g.beginPath(); g.moveTo(l[0][0], l[0][1]);
      for (var i = 1; i < l.length; i++) {
        if (same) g.lineTo(l[i][0], l[i][1]);
        else { g.beginPath(); g.moveTo(l[i - 1][0], l[i - 1][1]); g.lineTo(l[i][0], l[i][1]); g.lineWidth = (l[i][2] + l[i - 1][2]) / 2; g.stroke(); }
      }
      if (same) { g.lineWidth = l[0][2]; g.stroke(); }
    });
  }
  function bounds() {               // مساحة السبورة الأصلية مع كل ما رُسم خارجها
    var r = [0, 0, doc.w || 1, doc.h || 1];
    items.forEach(function (it) { var b = bbox(it); r = [Math.min(r[0], b[0]), Math.min(r[1], b[1]), Math.max(r[2], b[2]), Math.max(r[3], b[3])]; });
    return r;
  }
  function fit(w, h2, r) {
    var s = Math.min(w / (r[2] - r[0]), h2 / (r[3] - r[1]), 2.5);
    return { s: s, x: (w - (r[2] + r[0]) * s) / 2, y: (h2 - (r[3] + r[1]) * s) / 2 };
  }
  function resize() {
    if (!open) return;
    var box = ui.stage.getBoundingClientRect(), d = Math.min(W.devicePixelRatio || 1, 2), w = Math.round(box.width), ht = Math.round(box.height);
    if (!w || !ht) return;
    cv.width = base.width = w * d; cv.height = base.height = ht * d;
    if (!items.length && (!live || live.host)) { doc.w = w; doc.h = ht; notify(); }
    else if (!doc.w) { doc.w = w; doc.h = ht; }
    view = fit(w, ht, bounds()); view.d = d; dirty = true; paint();
  }
  function paint() { if (open && !frameId) frameId = W.requestAnimationFrame(render); }
  function render() {
    frameId = 0;
    var d = view.d || 1, s = view.s * d, live = act && act.item;
    if (dirty) {
      bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, base.width, base.height);
      bx.setTransform(s, 0, 0, s, view.x * d, view.y * d);
      items.forEach(function (it) { drawItem(bx, it); });
      dirty = false;
    }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.drawImage(base, 0, 0);
    cx.setTransform(s, 0, 0, s, view.x * d, view.y * d);
    if (live) drawItem(cx, live);
    if (tool === "erase" && act && act.last) { cx.beginPath(); cx.arc(act.last[0], act.last[1], act.r, 0, 7); cx.lineWidth = 2 / view.s; cx.strokeStyle = "#4B1E91"; cx.stroke(); }
    if (tool === "select" && items[sel]) {
      var b = bbox(items[sel]), hs = 11 / view.s;
      cx.setLineDash([6 / view.s, 5 / view.s]); cx.lineWidth = 2 / view.s; cx.strokeStyle = "#4B1E91"; cx.strokeRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); cx.setLineDash([]);
      cx.beginPath(); cx.arc(b[2], b[3], hs, 0, 7); cx.fillStyle = "#FFC700"; cx.fill(); cx.stroke();
    }
  }
  function preview() {              // محتوى السبورة كما يظهر داخل الفصل
    if (live) return;
    var b = D.getElementById("board"); if (!b) return;
    var old = b.querySelector("canvas"), span = b.querySelector("span");
    if (span) span.style.display = items.length ? "none" : "";
    if (!items.length) { if (old) old.remove(); return; }
    var c = old || b.appendChild(h("canvas", { "class": "cl-preview", "aria-hidden": "true" }));
    var w = b.clientWidth, ht = b.clientHeight, d = Math.min(W.devicePixelRatio || 1, 2), g = c.getContext("2d");
    c.width = w * d; c.height = ht * d;
    var v = fit(w, ht, bounds()); g.setTransform(v.s * d, 0, 0, v.s * d, v.x * d, v.y * d);
    items.forEach(function (it) { drawItem(g, it); });
  }

  /* ───── السجل والحفظ ───── */
  function commit(before) { undo.push(before); if (undo.length > 80) undo.shift(); redo = []; unsaved = true; changed(); }
  function changed() {
    dirty = true; paint(); sync();
    if (live) return notify();
    clearTimeout(saveTimer); saveTimer = setTimeout(autosave, 400);
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  var zlast = 0; function znext() { zlast = Math.max(Date.now(), zlast + 1); return zlast; }
  function stamp(it) { if (live) { if (!it.id) it.id = uid(); if (!it.z) it.z = znext(); } return it; }
  function notify() { if (live) { items.forEach(stamp); live.onchange(items, doc); } }
  function snapshot() { return { w: doc.w, h: doc.h, items: items, unsaved: unsaved }; }
  function autosave() {
    if (live || lesson) return;      // سبورة الفصل الجماعي أو الدرس الجاهز لا تمسّ سبورتك المحفوظة
    try { localStorage.setItem(AUTO, JSON.stringify(snapshot())); }
    catch (e) { toast("تعذّر الحفظ التلقائي: مساحة الجهاز ممتلئة"); }
  }
  function read(key, empty) { try { return JSON.parse(localStorage.getItem(key)) || empty; } catch (e) { return empty; } }
  function writeSlots(list) { try { localStorage.setItem(SLOTS, JSON.stringify(list)); return true; } catch (e) { toast("لم يُحفظ: مساحة الجهاز لا تكفي"); return false; } }
  function step(from, to) { if (!from.length) return; var empty = !items.length; to.push(items); items = from.pop(); sel = -1; unsaved = true; changed(); if (empty) resize(); }
  function add(it) { var before = items; items = items.concat([it]); commit(before); }
  function place(it) {              // عنصر جديد في أقرب مكان فارغ من الوسط، محدَّدًا ليُسحب
    var w = cv.width / view.d, ht = cv.height / view.d, cxp = (w / 2 - view.x) / view.s, cyp = (ht / 2 - view.y) / view.s;
    var boxes = items.map(bbox), best = null, least = 1e18;
    [0, -1, 1].forEach(function (row) {
      [0, -1, 1].forEach(function (col) {
        it.x = cxp + col * w * 0.3 / view.s; it.y = cyp + row * ht * 0.28 / view.s;
        var q = bbox(it), over = 0;
        boxes.forEach(function (o) { over += Math.max(0, Math.min(q[2], o[2]) - Math.max(q[0], o[0])) * Math.max(0, Math.min(q[3], o[3]) - Math.max(q[1], o[1])); });
        if (over < least) { least = over; best = [it.x, it.y]; }
      });
    });
    it.x = best[0]; it.y = best[1];
    add(it); setTool("select"); sel = items.length - 1; sync(); paint();
  }

  /* ───── اللمس والقلم ───── */
  function point(e) {
    var r = cv.getBoundingClientRect();
    return [(e.clientX - r.left - view.x) / view.s, (e.clientY - r.top - view.y) / view.s];
  }
  function width(e) {
    var w = size / view.s;
    if (e.pointerType === "pen" && e.pressure) w *= 0.4 + e.pressure * 1.2;
    return Math.round(w * 10) / 10;
  }
  function down(e) {
    if (e.button > 0) return;
    if (e.pointerType === "pen") { penSeen = Date.now(); if (act && act.type === "touch") { if (live && act.item) live.oncancel(act.item.id); items = act.before; act = null; dirty = true; } }
    else if (e.pointerType === "touch" && Date.now() - penSeen < 1200) return;   // راحة اليد أثناء الكتابة بالقلم
    if (act) return;
    e.preventDefault(); closeSheet();
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    var p = point(e);
    act = { id: e.pointerId, type: e.pointerType, before: items, start: p, last: p };
    if (tool === "pen") act.item = { t: "path", c: color, p: [[p[0], p[1], width(e)]] };
    else if (tool === "shape") act.item = { t: "shape", k: shape, c: color, w: size / view.s, x1: p[0], y1: p[1], x2: p[0], y2: p[1] };
    if (act.item) stamp(act.item);
    else if (tool === "erase") { act.r = size * 2.2 / view.s + 6 / view.s; eraseAt(p[0], p[1], p[0], p[1], act.r); }
    else if (tool === "select") {
      var it = items[sel];
      if (it) { var b = bbox(it); if (Math.hypot(p[0] - b[2], p[1] - b[3]) < 26 / view.s) { act.scale = { i: sel, it: it, b: b }; return; } }
      sel = hit(p[0], p[1]); if (sel >= 0) act.drag = { i: sel, it: items[sel] }; sync();
    }
    paint();
  }
  function move(e) {
    if (!act || e.pointerId !== act.id) return;
    e.preventDefault();
    if (e.pointerType === "pen") penSeen = Date.now();
    var list = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!list.length) list = [e];
    list.forEach(function (ev) {
      var p = point(ev), l = act.last;
      if (tool === "pen" && act.item) { if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 1 / view.s) return; act.item.p.push([p[0], p[1], width(ev)]); }
      else if (tool === "erase") eraseAt(l[0], l[1], p[0], p[1], act.r);
      act.last = p;
    });
    var q = act.last, s = act.start;
    if (live && tool === "pen" && act.item && Date.now() - (act.sent || 0) > 300) { act.sent = Date.now(); live.onprogress(act.item); }
    if (tool === "shape" && act.item) { act.item.x2 = q[0]; act.item.y2 = q[1]; }
    if (act.drag) { var a = items.slice(); a[act.drag.i] = moved(act.drag.it, 0, 0, 1, 1, q[0] - s[0], q[1] - s[1]); items = a; dirty = true; }
    if (act.scale) {
      var o = act.scale, b = o.b, fx = Math.max(0.15, (q[0] - b[0]) / Math.max(8, b[2] - b[0])), fy = Math.max(0.15, (q[1] - b[1]) / Math.max(8, b[3] - b[1]));
      if (o.it.t !== "shape") fx = fy = Math.max(fx, fy);
      var c = items.slice(), n = moved(o.it, b[0], b[1], fx, fy, 0, 0);
      if (n.t === "img" || n.t === "text") { var nb = bbox(n); n.x += b[0] - nb[0]; n.y += b[1] - nb[1]; }
      c[o.i] = n; items = c; dirty = true;
    }
    paint();
  }
  function up(e) {
    if (!act || e.pointerId !== act.id) return;
    if (e.pointerType === "pen") penSeen = Date.now();
    var a = act; act = null;
    if (a.item) {
      if (a.item.t === "path" || Math.hypot(a.item.x2 - a.item.x1, a.item.y2 - a.item.y1) * view.s > 8) add(a.item);
    } else if (items !== a.before) commit(a.before);
    paint();
  }

  /* ───── الواجهة ───── */
  function setTool(t) {
    tool = t; if (t !== "select") sel = -1;
    closeSheet(); sync(); paint();
    if (t === "cards") cards(); else if (t === "pics") pics();
  }
  function sync() {
    if (!ui) return;
    TOOLS.forEach(function (t) { ui.tools[t[0]].setAttribute("aria-pressed", tool === t[0]); });
    ui.undo.disabled = !undo.length; ui.redo.disabled = !redo.length;
    var o = ui.opts; o.textContent = "";
    function group(cls, list) { o.appendChild(h("div", { "class": "wb-group " + cls }, list)); }
    function swatches() {
      group("wb-colors", COLORS.map(function (c) {
        var b = btn("wb-color", "لون " + c[1], function () {
          color = c[0];
          if (tool === "select" && items[sel] && items[sel].t !== "img") { var a = items.slice(), n = {}; for (var k in a[sel]) n[k] = a[sel][k]; n.c = color; var before = items; a[sel] = n; items = a; commit(before); }
          else sync();
        }, "<i></i>");
        b.firstChild.style.background = c[0]; b.setAttribute("aria-pressed", color === c[0]); return b;
      }));
    }
    function sizes() {
      group("wb-sizes", SIZES.map(function (z) {
        var b = btn("wb-size", "سماكة " + z[1], function () { size = z[0]; sync(); }, "<i></i>");
        b.firstChild.style.width = b.firstChild.style.height = Math.min(26, z[0] + 4) + "px"; b.setAttribute("aria-pressed", size === z[0]); return b;
      }));
    }
    if (tool === "pen") { swatches(); sizes(); }
    else if (tool === "erase") { sizes(); o.appendChild(h("span", { "class": "wb-hint", text: "تمسح الرسم والأشكال" })); }
    else if (tool === "shape") {
      group("wb-shapes", SHAPES.map(function (s) { var b = btn("wb-shape", s[1], function () { shape = s[0]; sync(); }, svg(s[0])); b.setAttribute("aria-pressed", shape === s[0]); return b; }));
      swatches();
    } else if (tool === "text") { o.appendChild(h("span", { "class": "wb-hint", text: "المس السبورة لتكتب" })); swatches(); }
    else if (tool === "select") {
      var it = items[sel];
      if (!it) { o.appendChild(h("span", { "class": "wb-hint", text: "المس عنصرًا لتحريكه أو تكبيره" })); return; }
      var acts = [btn("wb-act", "حذف", function () { var before = items; items = items.filter(function (x, i) { return i !== sel; }); sel = -1; commit(before); }),
        btn("wb-act", "أكبر", function () { grow(1.2); }), btn("wb-act", "أصغر", function () { grow(1 / 1.2); })];
      if (it.t === "text") acts.push(btn("wb-act", "تعديل", function () { textDialog(null, sel); }));
      group("wb-acts", acts);
      if (it.t !== "img") swatches();
    } else o.appendChild(h("span", { "class": "wb-hint", text: "اختر من القائمة" }));
  }
  function grow(f) {
    var it = items[sel]; if (!it) return;
    var b = bbox(it), a = items.slice(), before = items;
    a[sel] = moved(it, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, f, f, 0, 0); items = a; commit(before);
  }
  function closeSheet() { if (ui) { ui.sheet.hidden = true; ui.sheet.textContent = ""; } }
  function sheet(title) {
    var s = ui.sheet; s.textContent = ""; s.hidden = false;
    s.appendChild(h("div", { "class": "wb-sheet-top" }, [h("b", { text: title }), btn("wb-act", "إغلاق", closeSheet)]));
    var body = h("div", { "class": "wb-sheet-body" }); s.appendChild(body); return body;
  }
  function chips(list, on, pick) {
    return h("div", { "class": "wb-chips" }, list.map(function (x) { var b = btn("wb-chip", x[1], function () { pick(x[0]); }); b.setAttribute("aria-pressed", on === x[0]); return b; }));
  }
  function addText(str, s) { place({ t: "text", str: str, s: s / view.s, c: color }); }
  var cardTab = "letters";
  function digits(n) { return western ? String(n) : String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function sum(op) {
    var a, b, max = level === "b" ? 10 : level === "c" ? 20 : 1000;
    if (op === "+") { a = rnd(1, max - 1); b = rnd(1, max - a); }
    else if (op === "−") { a = rnd(2, max); b = rnd(1, a - 1); }
    else if (op === "×") { a = rnd(2, 10); b = rnd(2, 10); }
    else { b = rnd(2, 10); a = b * rnd(2, 10); }
    return digits(a) + " " + op + " " + digits(b) + " = ";
  }
  function cards() {
    var body = sheet("بطاقات تعليمية");
    body.appendChild(chips([["letters", "حروف"], ["numbers", "أرقام"], ["words", "كلمات"], ["ops", "عمليات"]], cardTab, function (v) { cardTab = v; cards(); }));
    if (cardTab === "words" || cardTab === "ops") body.appendChild(chips(LEVELS, level, function (v) { level = v; cards(); }));
    if (cardTab === "numbers" || cardTab === "ops") body.appendChild(chips([[false, "١٢٣"], [true, "123"]], western, function (v) { western = v; cards(); }));
    var grid = h("div", { "class": "wb-grid" }); body.appendChild(grid);
    function card(label, fn, cls) { grid.appendChild(btn("wb-card " + (cls || ""), label, fn)); }
    var i;
    if (cardTab === "letters") LETTERS.forEach(function (l) { card(l, function () { addText(l, 110); }); });
    if (cardTab === "numbers") {
      for (i = 0; i <= 20; i++) (function (n) { card(digits(n), function () { addText(digits(n), 110); }); })(i);
      ["+", "−", "×", "÷", "=", "<", ">"].forEach(function (o) { card(o, function () { addText(o, 90); }); });
    }
    if (cardTab === "words") WORDS[level].forEach(function (w2) { card(w2, function () { addText(w2, 72); }, "wide"); });
    if (cardTab === "ops") {
      if (level === "a") {
        for (i = 1; i <= 3; i++) (function (n) { card("عُدّ " + digits(n), function () { count(n); }, "wide"); })(i);
      } else (level === "d" ? [["+", "جمع"], ["−", "طرح"], ["×", "ضرب"], ["÷", "قسمة"]] : [["+", "جمع"], ["−", "طرح"]]).forEach(function (o) {
        card("مسألة " + o[1], function () { addText(sum(o[0]), 56); }, "wide");
      });
    }
  }
  function picItem(src, ratio, px) { return { t: "img", src: src, r: ratio || 1, s: px / view.s }; }
  function count(n) {                // للأصغر سنًا: صور متشابهة للعدّ
    var src = "../images/zad/" + ["1f34e", "2b50", "1f41f", "1f388"][rnd(0, 3)] + ".webp";
    var w = cv.width / view.d, ht = cv.height / view.d, px = Math.min(90, w / (n + 1)), before = items, list = [];
    for (var i = 0; i < n; i++) { var it = picItem(src, 1, px); it.x = (w / 2 + (i - (n - 1) / 2) * px * 1.15 - view.x) / view.s; it.y = (ht / 2 - view.y) / view.s; list.push(it); }
    items = items.concat(list); commit(before); closeSheet(); setTool("select");
  }
  function pics() {
    var body = sheet("صور تعليمية");
    var file = h("input", { type: "file", accept: "image/*", hidden: "" });
    file.addEventListener("change", function () { if (file.files[0]) fromDevice(file.files[0]); });
    if (!live) body.appendChild(h("div", { "class": "wb-chips" }, [btn("wb-chip", "صورة من جهازي", function () { file.click(); }), file]));
    if (!live) body.appendChild(h("p", { "class": "wb-note", text: "صورتك تبقى على هذا الجهاز ولا تُرسل إلى أي مكان. لا تضف صور الأطفال." }));
    var grid = h("div", { "class": "wb-grid" }); body.appendChild(grid);
    PICS.forEach(function (p) {
      var src = "../images/zad/" + p[0] + ".webp";
      var b = btn("wb-card pic", p[1], function () { place(picItem(src, 1, 130)); }, '<img src="' + src + '" alt="" loading="lazy"><small>' + p[1] + "</small>");
      grid.appendChild(b);
    });
  }
  function fromDevice(f) {
    var url = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 800 / Math.max(im.naturalWidth, im.naturalHeight)), c = h("canvas"), g = c.getContext("2d");
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      place(picItem(c.toDataURL("image/jpeg", 0.82), c.height / c.width, 200));
    };
    im.onerror = function () { URL.revokeObjectURL(url); toast("تعذّرت قراءة الصورة"); };
    im.src = url;
  }
  function dialog(children) {
    var box = h("div", { "class": "wb-dialog", role: "dialog", "aria-modal": "true" }, children);
    var wrap = h("div", { "class": "wb-shade" }, [box]); ui.root.appendChild(wrap);
    return function () { wrap.remove(); };
  }
  function textDialog(at, index) {
    var old = index >= 0 ? items[index] : null;
    var area = h("textarea", { dir: "rtl", lang: "ar", rows: "3", "aria-label": "النص", placeholder: "اكتب هنا" });
    area.value = old ? old.str : "";
    var px = 48, close;
    var sizes = h("div");
    function draw() { sizes.textContent = ""; sizes.appendChild(chips([[32, "صغير"], [48, "وسط"], [80, "كبير"]], px, function (v) { px = v; draw(); })); }
    if (!old) draw();
    close = dialog([area, sizes, h("div", { "class": "wb-chips" }, [
      btn("wb-act primary", old ? "حفظ" : "إضافة", function () {
        var str = area.value.replace(/\s+$/, ""); if (!str.trim()) return close();
        var before = items;
        if (old) { var a = items.slice(), n = {}; for (var k in old) n[k] = old[k]; n.str = str; a[index] = n; items = a; commit(before); }
        else {
          var it = { t: "text", str: str, s: px / view.s, c: color, x: at[0], y: at[1] }, wide = textBox(it)[0] * view.s, room = cv.width / view.d - 16;
          if (wide > room) it.s *= room / wide;
          var half = textBox(it)[0] / 2, lo = (8 - view.x) / view.s + half, hi = (cv.width / view.d - 8 - view.x) / view.s - half;
          it.x = Math.max(lo, Math.min(hi, it.x));
          add(it);
        }
        close();
      }),
      btn("wb-act", "إلغاء", function () { close(); })])]);
    area.focus();
  }
  function confirmBox(msg, yes, fn) {
    var close = dialog([h("p", { text: msg }), h("div", { "class": "wb-chips" }, [
      btn("wb-act danger", yes, function () { close(); fn(); }), btn("wb-act", "إلغاء", function () { close(); })])]);
  }
  function toast(msg) {
    if (!ui) return;
    ui.toast.textContent = msg; ui.toast.hidden = false;
    clearTimeout(ui.toastTimer); ui.toastTimer = setTimeout(function () { ui.toast.hidden = true; }, 2600);
  }
  function menu() {
    var body = sheet("خيارات");
    body.appendChild(h("div", { "class": "wb-chips" }, [
      btn("wb-act primary", "حفظ السبورة", save), btn("wb-act", "أعمالي المحفوظة", function () { saved(); }),
      btn("wb-act danger", "مسح السبورة", function () {
        if (!items.length) return toast("السبورة فارغة");
        closeSheet(); confirmBox("تمسح كل ما على السبورة؟", "امسح الكل", function () { var before = items; items = []; sel = -1; workId = ""; commit(before); resize(); });
      })]));
    body.appendChild(h("p", { "class": "wb-note", text: "الحفظ على هذا الجهاز فقط، ولا يوجد حفظ سحابي. قد يضيع إذا مسحت بيانات المتصفح." }));
  }
  /* أعمالي المحفوظة على هذا الجهاز: اسم، وتاريخ آخر تعديل، ونسخ دون الكتابة فوق الأصل */
  var MAX = 30, workId = "";
  function works() {
    var l = read(SLOTS, []); if (!Array.isArray(l)) return [];
    l.forEach(function (w, i) { if (!w.id) w.id = "w" + (w.at || i); if (!w.name) w.name = "لوحة " + when(w.at); });   // لوحات المرحلة الثانية
    return l;
  }
  function when(t) { return new Date(t).toLocaleString("ar-OM", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }); }
  /* يحفظ عملًا جديدًا (id فارغ) أو يستبدل المحفوظ؛ لا يقول «حُفظت» إلا إذا كُتبت فعلًا */
  function keepWork(id, name) {
    var list = works(), old = list.filter(function (w) { return w.id === id; })[0];
    if (!old && list.length >= MAX) { toast("وصلت إلى " + MAX + " عملًا. احذف عملًا أولًا."); return false; }
    var snap = snapshot(), now = Date.now();
    snap.id = old ? old.id : uid(); snap.name = (name || "").trim().slice(0, 40) || (old ? old.name : "لوحة " + when(now));
    snap.at = old ? old.at : now; snap.updated = now; delete snap.unsaved;
    if (old) list.splice(list.indexOf(old), 1);
    list.unshift(snap);
    if (!writeSlots(list)) return false;
    workId = snap.id; unsaved = false; autosave(); closeSheet(); toast("حُفظت «" + snap.name + "» على هذا الجهاز"); return true;
  }
  function nameBox(title, value, buttons) {
    var input = h("input", { "class": "wb-name", maxlength: "40", "aria-label": "اسم العمل", placeholder: "اسم العمل" }); input.value = value;
    var close = dialog([h("p", { text: title }), input, h("div", { "class": "wb-chips" }, buttons.map(function (x) {
      return btn("wb-act " + (x[2] || ""), x[0], function () { close(); if (x[1]) x[1](input.value); });
    }).concat([btn("wb-act", "إلغاء", function () { close(); })]))]);
  }
  function save() {
    if (!items.length) return toast("السبورة فارغة");
    var cur = works().filter(function (w) { return w.id === workId; })[0];
    if (!cur) return nameBox("احفظ العمل باسم", "لوحة " + when(Date.now()), [["احفظ", function (n) { keepWork("", n); }, "primary"]]);
    nameBox("هذا العمل محفوظ من قبل", cur.name, [
      ["احفظ التعديلات", function (n) { confirmBox("تستبدل «" + cur.name + "» المحفوظة بما على السبورة الآن؟", "استبدل", function () { keepWork(cur.id, n); }); }, "primary"],
      ["احفظ نسخة جديدة", function (n) { keepWork("", n === cur.name ? n + " (نسخة)" : n); }]]);
  }
  function openWork(snap) {
    function go() {
      var before = items; doc.w = snap.w; doc.h = snap.h; items = snap.items.slice(); sel = -1; commit(before); workId = snap.id; unsaved = false; autosave(); closeSheet(); resize(); toast("فُتحت «" + snap.name + "»");
    }
    if (unsaved && items.length) return confirmBox("على السبورة عمل لم يُحفظ. تفتح «" + snap.name + "» مكانه؟ (يمكنك التراجع)", "افتح", go);
    go();
  }
  function saved(find) {
    var body = sheet("أعمالي المحفوظة"), list = works();
    var q = h("input", { type: "search", "class": "wb-name", placeholder: "ابحث في أعمالك", "aria-label": "ابحث في أعمالك" }); q.value = typeof find === "string" ? find : "";
    var rows = h("div", { "class": "wb-rows" }); body.appendChild(q); body.appendChild(rows);
    function draw() {
      rows.textContent = "";
      var show = list.filter(function (w) { return w.name.indexOf(q.value.trim()) >= 0; });
      if (!show.length) rows.appendChild(h("p", { "class": "wb-note", text: list.length ? "لا يوجد عمل بهذا الاسم." : "لا توجد أعمال محفوظة." }));
      show.forEach(function (snap) {
        function change(fn) { fn(); if (writeSlots(list)) saved(q.value); else list = works(); }
        rows.appendChild(h("div", { "class": "wb-slot" }, [h("span", {}, [h("b", { text: snap.name }), h("small", { text: "آخر تعديل: " + when(snap.updated || snap.at) })]),
          btn("wb-act primary", "فتح", function () { openWork(snap); }),
          btn("wb-act", "نسخة", function () {
            if (list.length >= MAX) return toast("وصلت إلى " + MAX + " عملًا. احذف عملًا أولًا.");
            change(function () { var c = JSON.parse(JSON.stringify(snap)); c.id = uid(); c.name = (snap.name + " (نسخة)").slice(0, 40); c.at = c.updated = Date.now(); list.unshift(c); });
          }),
          btn("wb-act", "الاسم", function () { nameBox("اسم جديد", snap.name, [["غيّر الاسم", function (n) { if (n.trim()) change(function () { snap.name = n.trim().slice(0, 40); snap.updated = Date.now(); }); }, "primary"]]); }),
          btn("wb-act danger", "حذف", function () { confirmBox("تحذف «" + snap.name + "» من هذا الجهاز؟", "احذف", function () { change(function () { list.splice(list.indexOf(snap), 1); }); if (workId === snap.id) workId = ""; }); })]));
      });
    }
    q.addEventListener("input", draw); draw();
  }

  function buildUI() {
    var root = h("section", { id: "wb", "aria-label": "السبورة", hidden: "" });
    var stage = h("div", { "class": "wb-stage" });
    cv = h("canvas", { id: "wbc", "aria-label": "مساحة الكتابة" }); base = D.createElement("canvas");
    stage.appendChild(cv);
    var sh = h("div", { "class": "wb-sheet", hidden: "" }), tst = h("div", { "class": "wb-toast", role: "status", hidden: "" });
    stage.appendChild(sh); stage.appendChild(tst);
    var back = btn("wb-top-btn back", "رجوع للفصل", function () { history.back(); }, svg("back") + "<span>الفصل</span>");
    var un = btn("wb-top-btn", "تراجع", function () { step(undo, redo); }, svg("undo") + "<span>تراجع</span>");
    var re = btn("wb-top-btn", "إعادة", function () { step(redo, undo); }, svg("redo") + "<span>إعادة</span>");
    var more = btn("wb-top-btn", "خيارات الحفظ والمسح", menu, svg("more") + "<span>خيارات</span>");
    var tools = {}, bar = h("nav", { "class": "wb-tools", "aria-label": "أدوات السبورة" });
    TOOLS.forEach(function (t) { tools[t[0]] = bar.appendChild(btn("wb-tool", t[1], function () { setTool(t[0]); }, svg(t[0]) + "<span>" + t[1] + "</span>")); tools[t[0]].dataset.tool = t[0]; if (CFG && CFG.tools[t[0]] === false) tools[t[0]].hidden = true; });
    var opts = h("div", { "class": "wb-opts" });
    root.appendChild(h("header", { "class": "wb-top" }, [back, h("b", { text: "السبورة" }), un, re, more]));
    root.appendChild(stage); root.appendChild(opts); root.appendChild(bar);
    D.body.appendChild(root);
    ui = { root: root, back: back, stage: stage, sheet: sh, toast: tst, tools: tools, undo: un, redo: re, opts: opts };
    cx = cv.getContext("2d"); bx = base.getContext("2d");
    cv.addEventListener("pointerdown", function (e) {
      if (tool === "text") { if (e.button > 0) return; e.preventDefault(); closeSheet(); var p = point(e), i = hit(p[0], p[1]); setTimeout(function () { textDialog(p, items[i] && items[i].t === "text" ? i : -1); }, 60); return; }
      down(e);
    });
    cv.addEventListener("pointermove", move); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    // منع تكبير الصفحة وتمريرها أثناء الرسم على آيفون
    ["touchstart", "touchmove"].forEach(function (n) { cv.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
    if (W.ResizeObserver) new ResizeObserver(resize).observe(stage);
    else W.addEventListener("resize", resize);
  }
  function show(on) {
    if (live) on = true;
    open = on; ui.root.hidden = !on;
    D.documentElement.classList.toggle("wb-open", on);
    act = null;
    if (on) { resize(); sync(); } else { closeSheet(); autosave(); preview(); }
  }
  function openBoard() { if (open) return; history.pushState({ wb: 1 }, "", location.href); show(true); }

  var last = read(AUTO, null);
  if (last && last.items) { items = last.items; doc.w = last.w; doc.h = last.h; unsaved = !!last.unsaved; }
  buildUI();
  if (history.state && history.state.wb) history.replaceState(null, "", location.href);
  W.addEventListener("popstate", function () { show(!!(history.state && history.state.wb)); });
  W.addEventListener("pagehide", autosave);
  D.getElementById("openboard").addEventListener("click", openBoard);
  D.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#board")) openBoard(); });
  D.addEventListener("keydown", function (e) {
    if (!open || /TEXTAREA|INPUT/.test(e.target.tagName)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) step(redo, undo); else step(undo, redo); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); step(redo, undo); }
    else if ((e.key === "Delete" || e.key === "Backspace") && items[sel]) { var before = items; items = items.filter(function (x, i) { return i !== sel; }); sel = -1; commit(before); }
  });
  var timer; new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(preview, 50); }).observe(D.getElementById("world"), { childList: true });
  /* ما تستعمله جلسة «الفصل الفردي» */
  W.ZadBoard = {
    letters: LETTERS, pics: PICS,
    /* الفصل الجماعي: سبورة مستقلة تُزامَن، وسبورتك الشخصية تعود كما كانت عند الخروج */
    liveStart: function (cfg) {
      autosave(); stash = { items: items, undo: undo, redo: redo, w: doc.w, h: doc.h, unsaved: unsaved };
      live = cfg; items = []; undo = []; redo = []; doc.w = doc.h = 0; sel = -1; tool = "pen"; act = null;
      ui.root.insertBefore(cfg.bar, ui.root.firstChild); ui.root.insertBefore(cfg.panel, ui.stage.nextSibling);
      ui.root.classList.add("wb-live"); show(true); resize(); sync();
    },
    liveRole: function (role) {      // host | view | draw
      ui.root.setAttribute("data-role", role);
      if (role !== "host") { if (act && role === "view") { act = null; dirty = true; } if (tool !== "shape") tool = "pen"; closeSheet(); sync(); paint(); }
    },
    remote: function (list, w, h2) {
      var size = w && h2 && (w !== doc.w || h2 !== doc.h); if (size && !(live && live.host && items.length)) { doc.w = w; doc.h = h2; }
      function merge(arr, past) {
        var a = arr.slice(), map = {}; a.forEach(function (x, i) { map[x.id] = i; });
        list.forEach(function (r) {
          var i = map[r.id];
          if (!r.d) { if (i !== undefined) a[i] = null; }
          else if (i !== undefined) a[i] = r.d;
          else if (r.isNew && !(past && r.mine)) { map[r.id] = a.length; a.push(r.d); }   // ما رسمته أنت لا يُضاف إلى تاريخك
        });
        return a.filter(Boolean).sort(function (x, y) { return (x.z || 0) - (y.z || 0); });
      }
      if (list.length) {
        var keep = items[sel] && items[sel].id;
        items = merge(items);
        // التراجع لا يمسّ ما أرسله الآخرون: نحدّث اللقطات القديمة بالتعديلات نفسها
        var old = function (arr) { return merge(arr, true); }; undo = undo.map(old); redo = redo.map(old); if (act && act.before) act.before = old(act.before);
        sel = -1; items.forEach(function (x, i) { if (x.id === keep) sel = i; });
      }
      if (size) { var box = ui.stage.getBoundingClientRect(); view = fit(box.width, box.height, bounds()); view.d = Math.min(W.devicePixelRatio || 1, 2); }
      if (list.length || size) { dirty = true; paint(); sync(); }
    },
    /* الدروس الجاهزة: صفحة لكل خطوة، وعملك السابق يعود كما كان عند إنهاء الدرس */
    lessonStart: function () {
      if (lesson) return;
      autosave(); lesson = { items: items, undo: undo, redo: redo, w: doc.w, h: doc.h, unsaved: unsaved, closed: !open };
      openBoard(); items = []; undo = []; redo = []; sel = -1; tool = "pen"; act = null; changed(); resize();
    },
    lessonPage: function () { return items; },
    lessonShow: function (page, specs) {
      undo = []; redo = []; sel = -1; tool = "pen"; act = null;
      items = []; resize();
      if (page) items = page;
      else {
        var w = cv.width / view.d, ht = cv.height / view.d, unit = Math.min(w, ht);
        items = (specs || []).map(function (o) {
          var x = (o.fx * w - view.x) / view.s, y = (o.fy * ht - view.y) / view.s, px = o.fs * unit / view.s;
          if (o.img) return { t: "img", src: "../images/zad/" + o.img + ".webp", r: 1, s: px, x: x, y: y };
          var it = { t: "text", str: o.str, s: px, c: o.c || "#2A1157", x: x, y: y }, wide = textBox(it)[0] * view.s, room = w * (o.fw || 0.94);
          if (wide > room) it.s *= room / wide;
          return it;
        });
      }
      unsaved = false; changed();
    },
    lessonEnd: function () {
      if (!lesson) return false;
      var l = lesson; lesson = null;
      items = l.items; undo = l.undo; redo = l.redo; unsaved = l.unsaved; sel = -1; tool = "pen"; act = null;
      if (!live) { doc.w = l.w; doc.h = l.h; }
      changed(); resize(); preview(); return l.closed;
    },
    ui: function () { return ui; },
    liveRole_: function () { return live ? (live.host ? "host" : "student") : ""; },
    relayout: function () { resize(); },
    activeId: function () { return act && act.item && act.item.id; },
    liveEnd: function () {
      if (!live) return;
      lesson = null;
      live.bar.remove(); live.panel.remove(); live = null; ui.root.classList.remove("wb-live"); ui.root.removeAttribute("data-role");
      items = stash.items; undo = stash.undo; redo = stash.redo; doc.w = stash.w; doc.h = stash.h; unsaved = stash.unsaved; stash = null; sel = -1; tool = "pen"; act = null; dirty = true;
      show(!!(history.state && history.state.wb)); preview();
    },
    open: openBoard,
    empty: function () { return !items.length; },
    unsaved: function () { return unsaved && !!items.length; },
    save: function () { return !!items.length && keepWork("", ""); },
    works: works, openWork: function (id) { var w = works().filter(function (x) { return x.id === id; })[0]; if (w) { openBoard(); openWork(w); } },
    copyItems: function () { return { w: doc.w, h: doc.h, items: items }; },
    render: function (canvas, snap) {            // عرض محتوى محفوظ للقراءة فقط
      var w = canvas.clientWidth, ht = canvas.clientHeight, d = Math.min(W.devicePixelRatio || 1, 2), g = canvas.getContext("2d"), r = [0, 0, snap.w || 1, snap.h || 1];
      (snap.items || []).forEach(function (it) { var b = bbox(it); r = [Math.min(r[0], b[0]), Math.min(r[1], b[1]), Math.max(r[2], b[2]), Math.max(r[3], b[3])]; });
      var v = fit(w, ht, r); canvas.width = w * d; canvas.height = ht * d; g.setTransform(v.s * d, 0, 0, v.s * d, v.x * d, v.y * d);
      (snap.items || []).forEach(function (it) { drawItem(g, it); });
    },
    clear: function () { if (items.length) { var before = items; items = []; sel = -1; commit(before); } },
    text: function (str) { openBoard(); place({ t: "text", str: str, s: 90 / view.s, c: color }); },
    picture: function (code) { openBoard(); place(picItem("../images/zad/" + code + ".webp", 1, 130)); },
    backLabel: function (t, label) { ui.back.querySelector("span").textContent = t; ui.back.setAttribute("aria-label", label); }
  };
  preview();
  if (D.fonts) D.fonts.ready.then(function () { dirty = true; paint(); preview(); });
})();
