/* «حروفي مع زاد»: سبورة زاد وتتبّع الحروف لعبة واحدة. هذه التجربة: عمر 5 سنوات، حرف الباء. */
(function () {
"use strict";
var LETTER = { c:"ب", n:"الباء", say:"lt1", body:"M82 40 C86 62 72 66 50 66 C28 66 14 62 18 40", dot:{x:50, y:80} };
/* المساعدة تقل: نقاط ← نقطة البداية ← كتابة حرة */
var STAGES = [
  { title:"اكتب على النقاط",        dots:true,  start:true,  tol:7, need:.85 },
  { title:"ابدأ من النقطة الخضراء", dots:false, start:true,  tol:8, need:.80 },
  { title:"الآن اكتب وحدك",         dots:false, start:false, tol:9, need:.70 }
];
var NS = "http://www.w3.org/2000/svg";

window.ZadHuroofi = function (root, A) {
  var name = "", stage = 0, stars = 0, timers = [], raf = 0;
  try { name = localStorage.getItem("zad_child_name") || ""; } catch (e) {}
  var player = new Audio();
  function say(k) { if (!A[k]) return; try { player.src = A[k]; var p = player.play(); p && p.catch(function () {}); } catch (e) {} }
  function later(f, ms) { timers.push(setTimeout(f, ms)); }
  function show(html) {
    timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf);
    root.innerHTML = html; return root.firstElementChild;
  }
  function starRow() { return '<span class="on">' + "★".repeat(stars) + "</span>" + "★".repeat(3 - stars); }
  function confetti(box) {
    var C = ["#7C3AED","#FFC93C","#22B45E","#38BDF8","#FF7A59","#EC4899"];
    for (var i = 0; i < 30; i++) {
      var b = document.createElement("i"); b.className = "cf";
      b.style.cssText = "left:" + Math.random()*100 + "%;background:" + C[i%6] + ";animation-delay:" + Math.random()*.5 + "s;animation-duration:" + (1.4+Math.random()) + "s";
      box.appendChild(b);
    }
  }

  function home() {
    var s = show('<section class="scr home"><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><h1>حروفي مع زاد</h1><p class="age">عمر 5 سنوات</p>' +
      '<input id="nm" maxlength="20" placeholder="اسم الطفل" autocomplete="off" aria-label="اسم الطفل"><p class="hint">الاسم يبقى على هذا الجهاز فقط</p>' +
      '<button class="big">ابدأ بحرف الباء</button></section>');
    var inp = s.querySelector("#nm"); inp.value = name;
    inp.oninput = function () { name = inp.value.trim(); try { localStorage.setItem("zad_child_name", name); } catch (e) {} };
    s.querySelector(".big").onclick = function () { stage = 0; stars = 0; board(); };
  }

  function board() {
    var S = STAGES[stage];
    var s = show('<section class="scr play"><header><button class="ic back" aria-label="رجوع">➜</button>' +
      '<div class="who"><b>حرف ' + LETTER.n + '</b><div class="stars">' + starRow() + '</div></div><img class="buddy" src="' + A.face + '" alt="بومة زاد"></header>' +
      '<p class="msg">' + S.title + '</p>' +
      '<div class="board"><svg viewBox="4 22 92 70" role="img" aria-label="سبورة حرف ' + LETTER.n + '"></svg></div>' +
      '<nav><button class="tool wipe"><i>🧽</i>امسح</button><button class="tool again"><i>🔁</i>أعد</button><button class="tool hear"><i>🔊</i>استمع</button></nav></section>');
    var svg = s.querySelector("svg"), msg = s.querySelector(".msg"), buddy = s.querySelector(".buddy");
    function mk(tag, attr, parent) { var e = document.createElementNS(NS, tag); for (var k in attr) e.setAttribute(k, attr[k]); (parent || svg).appendChild(e); return e; }
    /* سطرا الدفتر */
    mk("line", {x1:-100, x2:200, y1:40, y2:40, "class":"top"});
    mk("line", {x1:-100, x2:200, y1:66, y2:66, "class":"base"});
    var model = mk("path", {d:LETTER.body, "class":"model"}), len = model.getTotalLength(), pts = [];
    for (var i = 0, n = Math.ceil(len / 2); i <= n; i++) pts.push(model.getPointAtLength(len * i / n));
    if (!S.dots) model.style.display = "none";
    if (S.dots) {
      for (var d = 0; d <= len + .1; d += len / 22) { var q = model.getPointAtLength(Math.min(d, len)); mk("circle", {cx:q.x, cy:q.y, r:1.1, "class":"pt"}); }
      mk("circle", {cx:LETTER.dot.x, cy:LETTER.dot.y, r:4, "class":"ring"});
    }
    if (stage === 2) { /* نموذج صغير للتذكير */
      var g = mk("g", {transform:"translate(8 25) scale(.16)"}); mk("path", {d:LETTER.body, "class":"mini"}, g); mk("circle", {cx:50, cy:82, r:7, "class":"minidot"}, g);
    }
    var inkg = mk("g", {});
    if (S.start) {
      var a = pts[6], b = pts[8];
      mk("path", {d:"M-2.6 -3 L3.4 0 L-2.6 3 Z", "class":"arrow", transform:"translate(" + a.x + " " + a.y + ") rotate(" + Math.atan2(b.y-a.y, b.x-a.x)*180/Math.PI + ")"});
      mk("circle", {cx:pts[0].x, cy:pts[0].y, r:5, "class":"pulse"});
      mk("circle", {cx:pts[0].x, cy:pts[0].y, r:3.6, "class":"go"});
    }
    var hand = mk("text", {"class":"hand"}); hand.textContent = "👆";
    var strokes = [], cur = null, pid = null, done = false;

    function demo() {
      cancelAnimationFrame(raf); var t0 = performance.now(); hand.style.display = "block";
      (function f(t) {
        var k = Math.max(0, (t - t0) / 1800), p = k < 1 ? pts[Math.round(k * (pts.length-1))] : LETTER.dot;
        hand.setAttribute("x", p.x); hand.setAttribute("y", p.y + 8);
        if (k < 1.4) raf = requestAnimationFrame(f); else hand.style.display = "none";
      })(t0);
    }
    function noDemo() { cancelAnimationFrame(raf); hand.style.display = "none"; }
    function at(e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function dist(a, b) { return Math.hypot(a.x-b.x, a.y-b.y); }
    function near(p, list) { var m = 1e9; for (var i = 0; i < list.length; i++) m = Math.min(m, dist(p, list[i])); return m; }
    function box(l) { var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; l.forEach(function (p) { x0=Math.min(x0,p.x); y0=Math.min(y0,p.y); x1=Math.max(x1,p.x); y1=Math.max(y1,p.y); }); return {x:(x0+x1)/2, y:(y0+y1)/2, w:x1-x0, h:y1-y0}; }
    function judge() {
      /* النقطة ضربة صغيرة مستقلة، وما عداها هو جسم الحرف */
      function small(l) { var b = box(l); return b.w < 12 && b.h < 12; }
      var body = [].concat.apply([], strokes.filter(function (l) { return !small(l); }));
      var dots = strokes.filter(small).map(box);
      if (!body.length) return "more";
      if (stage === 2) { /* الكتابة الحرة: نقبل الحرف أينما كتبه على السبورة */
        var from = box(body), to = box(pts);
        if (from.w < to.w * .35) return "small";
        var k = to.w / from.w, move = function (p) { return {x:to.x + (p.x-from.x)*k, y:to.y + (p.y-from.y)*k}; };
        body = body.map(move); dots = dots.map(move);
      }
      var cov = pts.filter(function (p) { return near(p, body) <= S.tol; }).length / pts.length;
      var acc = body.filter(function (p) { return near(p, pts) <= S.tol * 1.3; }).length / body.length;
      if (cov < S.need) return "more";
      if (acc < .65) return "extra";
      if (!dots.some(function (p) { return dist(p, LETTER.dot) <= S.tol * 1.5; })) return "dot";
      return "ok";
    }
    function result() {
      var r = judge();
      if (r === "more" || r === "small") { msg.textContent = "جميل! أكمل الحرف"; return; }
      if (r === "dot") { msg.textContent = "رائع! بقيت النقطة تحت الحرف"; return; }
      if (r === "extra") { msg.textContent = "محاولة جميلة! امسح وجرّب مرة أخرى"; return; }
      done = true; stars++; s.querySelector(".stars").innerHTML = starRow();
      var first = strokes[0][0], wrongEnd = S.start && dist(first, pts[pts.length-1]) < dist(first, pts[0]);
      msg.textContent = wrongEnd ? "أحسنت! المرة القادمة ابدأ من اليمين" : "أحسنت! نجمة لك";
      s.classList.add("win"); buddy.src = A.success; confetti(s); say("good");
      later(function () { if (++stage < STAGES.length) board(); else cert(); }, 2400);
    }
    function add(p) {
      var l = cur[cur.length-1];
      if (l && dist(l, p) < .6) return;
      cur.push({x:p.x, y:p.y});
      cur.el.setAttribute("d", "M" + cur.map(function (q) { return q.x.toFixed(1) + " " + q.y.toFixed(1); }).join(" L") + (cur.length === 1 ? " l.01 0" : ""));
    }
    svg.addEventListener("pointerdown", function (e) {
      if (done || pid !== null) return; e.preventDefault(); noDemo();
      pid = e.pointerId; try { svg.setPointerCapture(pid); } catch (x) {}
      cur = []; cur.el = mk("path", {"class":"ink"}, inkg); strokes.push(cur); add(at(e));
    });
    svg.addEventListener("pointermove", function (e) { if (e.pointerId === pid) { e.preventDefault(); add(at(e)); } });
    function up(e) { if (e.pointerId !== pid) return; pid = null; if (!done) result(); }
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    function wipe() { if (done) return; noDemo(); strokes = []; cur = null; pid = null; inkg.innerHTML = ""; msg.textContent = S.title; }
    s.querySelector(".wipe").onclick = wipe;
    s.querySelector(".again").onclick = function () { if (done) return; if (stage) { stage = 0; stars = 0; board(); } else { wipe(); demo(); } };
    s.querySelector(".hear").onclick = function () { say(LETTER.say); };
    s.querySelector(".back").onclick = home;
    hand.style.display = "none";
    if (S.dots) later(demo, 500);
    later(function () { say(LETTER.say); }, 300);
  }

  function cert() {
    var s = show('<section class="scr cert"><div class="paper"><img src="' + A.success + '" alt="بومة زاد"><small>منصة زاد التعليمية</small><h1>شهادة حروفي مع زاد</h1><p>تُمنح إلى</p><h2></h2><p>لأنه كتب حرف الباء بإصبعه وحده</p><div class="stars"><span class="on">★★★</span></div><time></time></div><p class="hint">الشهادة والاسم يبقيان على هذا الجهاز. صوّر الشاشة للاحتفاظ بها.</p><button class="big">العب من جديد</button></section>');
    s.querySelector("h2").textContent = name || "بطل زاد";
    try { s.querySelector("time").textContent = new Date().toLocaleDateString("ar-OM-u-nu-latn"); } catch (e) {}
    confetti(s); s.querySelector("button").onclick = home;
  }
  home();
};
})();
