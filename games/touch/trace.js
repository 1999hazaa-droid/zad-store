/* تتبّع الحروف — منصة زاد. لعبة مستقلة: ZadTrace(root, assets) */
(function () {
"use strict";
/* كل حرف: اسمه، رقم تسجيله (audio/v/lt.N)، وخطوطه بترتيب الكتابة في مربع 100×100 */
var L = {
 alef:{c:"ا",n:"ألف",a:0, s:["M50 14 L50 84"]},
 baa: {c:"ب",n:"باء",a:1, s:["M82 42 C86 62 72 66 50 66 C28 66 14 62 18 42",[50,82]]},
 dal: {c:"د",n:"دال",a:7, s:["M40 22 C54 36 66 50 66 60 C66 70 52 70 32 68"]},
 raa: {c:"ر",n:"راء",a:9, s:["M62 28 C68 52 62 74 30 84"]},
 taa: {c:"ت",n:"تاء",a:2, s:["M82 46 C86 66 72 70 50 70 C28 70 14 66 18 46",[60,34],[40,34]]},
 noon:{c:"ن",n:"نون",a:24,s:["M76 40 C84 72 68 84 50 84 C30 84 18 70 24 44",[50,42]]},
 laam:{c:"ل",n:"لام",a:22,s:["M70 10 L70 60 C70 90 26 90 26 56"]},
 haa: {c:"ح",n:"حاء",a:5, s:["M28 30 C40 20 56 30 74 32 C48 36 28 52 28 68 C28 88 60 90 78 78"]},
 waw: {c:"و",n:"واو",a:26,s:["M64 48 C54 56 40 50 42 38 C46 24 66 26 66 46 C68 66 54 80 28 82"]},
 meem:{c:"م",n:"ميم",a:23,s:["M60 46 C62 28 84 32 80 46 C76 58 66 52 60 46 C52 38 36 40 36 56 L36 90"]},
 seen:{c:"س",n:"سين",a:11,s:["M88 36 C92 56 72 60 68 44 C70 60 50 62 48 46 C52 80 40 86 28 86 C12 86 8 66 14 50"]},
 ayn: {c:"ع",n:"عين",a:17,s:["M66 24 C50 12 34 26 38 38 C42 48 58 46 70 42 C46 48 26 60 28 74 C32 92 62 92 78 80"]}
};
var LEVELS = [
 {name:"سهل",   letters:["alef","baa","dal","raa"],  tol:14, demo:true},
 {name:"متوسط", letters:["taa","noon","laam","haa"], tol:11, demo:true},
 {name:"بطل",   letters:["waw","meem","seen","ayn"], tol:9,  demo:false}
];
var NS = "http://www.w3.org/2000/svg";

window.ZadTrace = function (root, A) {
  var name = "", lv = 0, li = 0, stars = 0;
  try { name = localStorage.getItem("zad_child_name") || ""; } catch (e) {}
  var player = new Audio();
  function say(k) { var u = A[k]; if (!u) return; try { player.src = u; var p = player.play(); p && p.catch(function () {}); } catch (e) {} }
  function el(h) { var d = document.createElement("div"); d.innerHTML = h; return d.firstElementChild; }
  function show(h) { stop(); root.innerHTML = ""; var s = el(h); root.appendChild(s); return s; }
  var raf = 0, timers = [];
  function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; }
  function later(f, ms) { timers.push(setTimeout(f, ms)); }
  function confetti(box) {
    var C = ["#7C3AED","#FFC93C","#22B45E","#38BDF8","#FF7A59","#EC4899"];
    for (var i = 0; i < 36; i++) {
      var b = document.createElement("i"); b.className = "cf";
      b.style.cssText = "left:" + Math.random()*100 + "%;background:" + C[i%6] + ";animation-delay:" + Math.random()*.5 + "s;animation-duration:" + (1.4+Math.random()) + "s";
      box.appendChild(b);
    }
  }

  function home() {
    var s = show('<section class="scr home"><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><h1>تتبّع الحروف</h1>' +
      '<input id="nm" maxlength="20" placeholder="اسم الطفل" autocomplete="off" aria-label="اسم الطفل">' +
      '<p class="hint">الاسم يبقى على هذا الجهاز فقط</p><div class="lvs">' +
      LEVELS.map(function (l, i) { return '<button class="lvb l' + i + '" data-i="' + i + '"><b>' + "★".repeat(i+1) + '</b><span>' + l.name + '</span><small>' + l.letters.map(function (k) { return L[k].c; }).join(" ") + '</small></button>'; }).join("") +
      '</div></section>');
    var inp = s.querySelector("#nm"); inp.value = name;
    inp.oninput = function () { name = inp.value.trim(); try { localStorage.setItem("zad_child_name", name); } catch (e) {} };
    s.querySelectorAll(".lvb").forEach(function (b) { b.onclick = function () { lv = +b.dataset.i; li = 0; stars = 0; play(); }; });
  }

  function play() {
    var level = LEVELS[lv], d = L[level.letters[li]], tol = level.tol;
    var s = show('<section class="scr play"><header><button class="ic back" aria-label="رجوع">➜</button>' +
      '<div class="dots">' + level.letters.map(function (k, i) { return '<i class="' + (i < li ? "on" : i === li ? "now" : "") + '">' + L[k].c + '</i>'; }).join("") + '</div>' +
      '<button class="ic help" aria-label="أرني الطريقة">☝️</button></header>' +
      '<p class="msg">حرف ' + d.n + ': ابدأ من النقطة الخضراء</p>' +
      '<div class="board"><svg viewBox="0 0 100 100" role="img" aria-label="حرف ' + d.n + '"></svg></div>' +
      '<img class="buddy" src="' + A.face + '" alt=""></section>');
    var svg = s.querySelector("svg"), msg = s.querySelector(".msg"), buddy = s.querySelector(".buddy");
    function mk(tag, attr, parent) { var e = document.createElementNS(NS, tag); for (var k in attr) e.setAttribute(k, attr[k]); (parent || svg).appendChild(e); return e; }
    var strokes = d.s.map(function (def) {
      if (typeof def !== "string") {
        var g = mk("circle", {cx:def[0], cy:def[1], r:6, "class":"dotg"});
        return {dot:true, pts:[{x:def[0], y:def[1]}], g:g};
      }
      mk("path", {d:def, "class":"band"});
      return {dot:false, def:def};
    });
    strokes.forEach(function (st) {
      if (st.dot) return;
      mk("path", {d:st.def, "class":"guide"});
      var p = mk("path", {d:st.def, "class":"ink"}); var len = p.getTotalLength(), n = Math.ceil(len / 1.5);
      st.path = p; st.len = len; st.pts = [];
      for (var i = 0; i <= n; i++) st.pts.push(p.getPointAtLength(len * i / n));
      p.style.strokeDasharray = len + " " + len; p.style.strokeDashoffset = len; p.style.opacity = 0;
    });
    var arrow = mk("path", {d:"M-3 -3.5 L4 0 L-3 3.5 Z", "class":"arrow"});
    var start = mk("g", {"class":"start"});
    mk("circle", {r:6.2, "class":"pulse"}, start); mk("circle", {r:4.6, "class":"go"}, start);
    var num = mk("text", {y:1.9, "class":"num"}, start);
    var hand = mk("text", {"class":"hand"}); hand.textContent = "👆";
    var cur = 0, pi = 0, pid = null, last = null, done = false;

    function ink(st) { st.path.style.opacity = pi > 0 ? 1 : 0; st.path.style.strokeDashoffset = st.len * (1 - pi / (st.pts.length - 1)); }
    function marker() {
      var st = strokes[cur], p = st.pts[pi];
      start.setAttribute("transform", "translate(" + p.x + " " + p.y + ")");
      num.textContent = cur + 1;
      if (!st.dot && pi < st.pts.length - 6) {
        var a = st.pts[pi + 5], b = st.pts[pi + 6];
        arrow.setAttribute("transform", "translate(" + a.x + " " + a.y + ") rotate(" + Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + ")");
        arrow.style.display = "";
      } else arrow.style.display = "none";
    }
    function demo() {
      var st = strokes[cur]; cancelAnimationFrame(raf); var t0 = performance.now(), dur = st.dot ? 900 : 700 + st.len * 14;
      hand.style.display = "block";
      (function f(t) {
        var k = Math.min(1, (t - t0) / dur), p = st.pts[Math.round(k * (st.pts.length - 1))];
        hand.setAttribute("x", p.x); hand.setAttribute("y", p.y + 9 + (st.dot ? Math.sin(k * Math.PI * 4) * 3 : 0));
        if (k < 1) raf = requestAnimationFrame(f); else hand.style.display = "none";
      })(t0);
    }
    function noDemo() { cancelAnimationFrame(raf); hand.style.display = "none"; }
    function at(e) { var m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m); }
    function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
    function retry() {
      pid = null; pi = 0; var st = strokes[cur]; ink(st); marker();
      msg.textContent = "لا بأس، جرّب من النقطة الخضراء"; buddy.src = A.encourage; s.classList.add("oops"); say("retry");
      later(function () { s.classList.remove("oops"); }, 500);
    }
    function nextStroke() {
      var st = strokes[cur];
      if (st.dot) st.g.classList.add("full"); else st.path.style.strokeDashoffset = 0;
      cur++; pi = 0; pid = null;
      if (cur < strokes.length) { marker(); msg.textContent = strokes[cur].dot ? "المس النقطة" : "أحسنت، أكمل"; buddy.src = A.face; return; }
      done = true; stars++; start.style.display = arrow.style.display = "none"; noDemo();
      s.classList.add("win"); msg.textContent = "أحسنت! هذا حرف " + d.n; buddy.src = A.success; confetti(s);
      say("lt" + d.a); later(function () { say("good"); }, 1100);
      later(function () { li++; if (li < level.letters.length) play(); else levelEnd(); }, 2600);
    }
    /* يتقدم فقط على طول الخط: نافذة صغيرة أمام الإصبع */
    function move(p) {
      var st = strokes[cur], best = -1;
      for (var j = pi; j <= Math.min(st.pts.length - 1, pi + 7); j++) if (dist(p, st.pts[j]) <= tol) best = j;
      if (best > pi) { pi = best; ink(st); marker(); }
      if (pi >= st.pts.length - 2) { nextStroke(); return false; }
      var near = 1e9;
      for (var k = Math.max(0, pi - 8); k <= Math.min(st.pts.length - 1, pi + 9); k++) near = Math.min(near, dist(p, st.pts[k]));
      if (near > tol * 1.9) { retry(); return false; }
      return true;
    }
    svg.addEventListener("pointerdown", function (e) {
      if (done || pid !== null) return; e.preventDefault(); noDemo();
      var st = strokes[cur], p = at(e);
      if (dist(p, st.pts[pi]) > tol * 1.2) { start.classList.remove("here"); void start.getBBox(); start.classList.add("here"); return; }
      if (st.dot) { nextStroke(); return; }
      pid = e.pointerId; last = p; try { svg.setPointerCapture(pid); } catch (x) {}
    });
    svg.addEventListener("pointermove", function (e) {
      if (done || e.pointerId !== pid) return; e.preventDefault();
      var p = at(e), n = Math.max(1, Math.ceil(dist(last, p) / 2));
      for (var i = 1; i <= n; i++) if (!move({x:last.x + (p.x - last.x) * i / n, y:last.y + (p.y - last.y) * i / n})) return;
      last = p;
    });
    function up(e) { if (e.pointerId === pid) pid = null; }
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    s.querySelector(".back").onclick = home;
    s.querySelector(".help").onclick = function () { if (!done) demo(); };
    marker(); hand.style.display = "none";
    if (level.demo) later(demo, 500);
    later(function () { say("lt" + d.a); }, 250);
  }

  function levelEnd() {
    var lastLv = lv === LEVELS.length - 1;
    var s = show('<section class="scr end"><img class="owl" src="' + A.success + '" alt="بومة زاد"><h1>أكملت المستوى ' + (lv+1) + '</h1><div class="stars">' + "★".repeat(stars) + '</div>' +
      '<button class="big go">' + (lastLv ? "شهادتي" : "المستوى التالي") + '</button><button class="big alt">القائمة</button></section>');
    confetti(s); say("good");
    s.querySelector(".go").onclick = function () { if (lastLv) cert(); else { lv++; li = 0; stars = 0; play(); } };
    s.querySelector(".alt").onclick = home;
  }

  function cert() {
    var s = show('<section class="scr cert"><div class="paper"><img src="' + A.success + '" alt="بومة زاد"><small>منصة زاد التعليمية</small><h1>شهادة بطل الحروف</h1><p>تُمنح إلى</p><h2></h2><p>لأنه تتبّع الحروف بإصبعه وأكمل المستوى الثالث</p><div class="stars">★★★</div><time></time></div><p class="hint">لا تُرسل الشهادة ولا الاسم إلى أي مكان. صوّر الشاشة للاحتفاظ بها.</p><button class="big">العب من جديد</button></section>');
    s.querySelector("h2").textContent = name || "بطل زاد";
    try { s.querySelector("time").textContent = new Date().toLocaleDateString("ar-OM-u-nu-latn"); } catch (e) {}
    confetti(s); s.querySelector("button").onclick = home;
  }
  home();
};
})();
