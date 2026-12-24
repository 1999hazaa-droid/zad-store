/* «حروفي مع زاد»: سبورة زاد وتتبّع الحروف لعبة واحدة. هذه النسخة: أعمار 1–2 (رسم حر)، 3 (خطوط)، 4 (أشكال)، 5 (الحروف المفردة). */
(function () {
"use strict";
var LETTERS = [
 {c:"ا",n:"الألف",body:["M50 18 L50 66"],dots:[]},
 {c:"ب",n:"الباء",body:["M82 40 C86 62 72 66 50 66 C28 66 14 62 18 40"],dots:[{x:50,y:80}]},
 {c:"ت",n:"التاء",body:["M82 40 C86 62 72 66 50 66 C28 66 14 62 18 40"],dots:[{x:43,y:50},{x:57,y:50}]},
 {c:"ث",n:"الثاء",body:["M82 40 C86 62 72 66 50 66 C28 66 14 62 18 40"],dots:[{x:43,y:52},{x:57,y:52},{x:50,y:40}]},
 {c:"ج",n:"الجيم",body:["M30 42 C40 34 54 44 74 44 C50 48 30 60 30 72 C30 88 58 92 76 82"],dots:[{x:52,y:66}]},
 {c:"ح",n:"الحاء",body:["M30 42 C40 34 54 44 74 44 C50 48 30 60 30 72 C30 88 58 92 76 82"],dots:[]},
 {c:"خ",n:"الخاء",body:["M30 42 C40 34 54 44 74 44 C50 48 30 60 30 72 C30 88 58 92 76 82"],dots:[{x:52,y:28}]},
 {c:"د",n:"الدال",body:["M38 42 C52 50 64 58 64 62 C64 68 48 67 32 65"],dots:[]},
 {c:"ذ",n:"الذال",body:["M38 42 C52 50 64 58 64 62 C64 68 48 67 32 65"],dots:[{x:46,y:30}]},
 {c:"ر",n:"الراء",body:["M60 50 C66 66 56 80 34 84"],dots:[]},
 {c:"ز",n:"الزاي",body:["M60 50 C66 66 56 80 34 84"],dots:[{x:60,y:36}]},
 {c:"س",n:"السين",body:["M86 52 C88 66 74 68 72 54 C72 68 56 68 56 56 C60 70 56 84 36 84 C18 84 10 70 16 54"],dots:[]},
 {c:"ش",n:"الشين",body:["M86 52 C88 66 74 68 72 54 C72 68 56 68 56 56 C60 70 56 84 36 84 C18 84 10 70 16 54"],dots:[{x:64,y:42},{x:78,y:42},{x:71,y:30}]},
 {c:"ص",n:"الصاد",body:["M52 64 C62 48 74 42 82 46 C92 52 86 66 70 66 L52 64 C48 58 46 56 46 52 C50 70 46 84 30 84 C16 84 8 72 14 54"],dots:[]},
 {c:"ض",n:"الضاد",body:["M52 64 C62 48 74 42 82 46 C92 52 86 66 70 66 L52 64 C48 58 46 56 46 52 C50 70 46 84 30 84 C16 84 8 72 14 54"],dots:[{x:70,y:30}]},
 {c:"ط",n:"الطاء",body:["M34 66 C46 50 62 42 74 48 C86 56 74 66 56 66 L24 66","M44 16 L44 60"],dots:[]},
 {c:"ظ",n:"الظاء",body:["M34 66 C46 50 62 42 74 48 C86 56 74 66 56 66 L24 66","M44 16 L44 60"],dots:[{x:62,y:30}]},
 {c:"ع",n:"العين",body:["M66 36 C52 26 36 38 42 46 C46 52 60 50 70 46 C46 54 30 62 32 74 C36 90 62 90 78 82"],dots:[]},
 {c:"غ",n:"الغين",body:["M66 36 C52 26 36 38 42 46 C46 52 60 50 70 46 C46 54 30 62 32 74 C36 90 62 90 78 82"],dots:[{x:54,y:18}]},
 {c:"ف",n:"الفاء",body:["M72 54 C62 54 60 38 72 38 C82 38 84 52 78 60 C74 68 60 66 46 66 C24 66 14 64 18 48"],dots:[{x:72,y:25}]},
 {c:"ق",n:"القاف",body:["M72 54 C62 54 60 38 72 38 C84 38 84 56 76 64 C78 84 62 90 46 90 C26 90 18 76 24 58"],dots:[{x:65,y:25},{x:79,y:25}]},
 {c:"ك",n:"الكاف",body:["M74 18 L74 62 C72 68 60 66 48 66 C28 66 16 64 20 48","M56 34 C42 34 42 44 52 45 C60 46 56 54 42 54"],dots:[]},
 {c:"ل",n:"اللام",body:["M70 16 L70 66 C70 88 24 88 26 60"],dots:[]},
 {c:"م",n:"الميم",body:["M60 66 C48 64 50 48 62 48 C74 48 74 66 60 66 L46 66 C40 66 38 70 38 74 L38 92"],dots:[]},
 {c:"ن",n:"النون",body:["M76 48 C84 72 68 84 50 84 C30 84 18 72 24 52"],dots:[{x:50,y:54}]},
 {c:"ه",n:"الهاء",body:["M50 40 C62 50 70 66 52 66 C34 66 38 50 50 40"],dots:[]},
 {c:"و",n:"الواو",body:["M64 58 C54 66 40 60 42 48 C46 34 66 36 66 56 C68 76 54 86 30 88"],dots:[]},
 {c:"ي",n:"الياء",body:["M76 46 C64 38 50 48 62 56 C78 66 74 82 50 82 C30 82 18 72 22 56"],dots:[{x:44,y:93},{x:58,y:93}]}
];
var LETTER, idx = 1;
/* المساعدة تقل: نقاط ← نقطة البداية ← كتابة حرة */
var STAGES = [
  { title:"اكتب على النقاط",        dots:true,  start:true,  tol:7, need:.85 },
  { title:"ابدأ من النقطة الخضراء", dots:false, start:true,  tol:8, need:.80 },
  { title:"الآن اكتب وحدك",         dots:false, start:false, tol:9, need:.70 }
];
/* كل طفل يرى مستويات عمره فقط */
function item(n, body, say) { return {n:n, body:[body], dots:[], say:say}; }
var AGES = {
  "2": {label:"1–2 سنة", free:true},
  "3": {label:"3 سنوات", pick:"اختر خطًّا:", all:"كل الخطوط", word:"الخط", did:"رسم", ease:3, items:[
    item("الخط المستقيم", "M84 53 L16 53"), item("الخط النازل", "M50 20 L50 86"), item("الخط المائل", "M80 24 L20 82"),
    item("الخط المتعرج", "M88 40 L73 66 L58 40 L43 66 L28 40 L13 66"),
    item("الخط المتموج", "M88 53 C80 30 68 30 60 53 C52 76 40 76 32 53 C26 38 18 38 12 50")]},
  "4": {label:"4 سنوات", pick:"اختر شكلًا:", all:"كل الأشكال", word:"الشكل", did:"رسم", ease:2, items:[
    item("الدائرة", "M50 22 C32 22 18 36 18 54 C18 72 32 86 50 86 C68 86 82 72 82 54 C82 36 68 22 50 22", "shcircle"),
    item("المربع", "M78 26 L22 26 L22 82 L78 82 L78 26", "shsquare"),
    item("المثلث", "M50 20 L18 80 L82 80 L50 20", "shtriangle"),
    item("المستطيل", "M86 34 L14 34 L14 74 L86 74 L86 34", "shrect"),
    item("القلب", "M50 38 C40 18 14 26 18 48 C22 66 40 74 50 86 C60 74 78 66 82 48 C86 26 60 18 50 38", "shheart"),
    item("النجمة", "M50 18 L59 42 L85 43 L65 60 L72 85 L50 71 L28 85 L35 60 L15 43 L41 42 L50 18", "shstar")]},
  "5": {label:"5 سنوات", pick:"اختر حرفًا:", all:"كل الحروف", word:"الحرف", did:"كتب", ease:0, items:LETTERS.map(function (l, i) { return {c:l.c, n:"حرف " + l.n, body:l.body, dots:l.dots, say:"lt" + i}; })}
};
var COLORS = [["red","#EF4444","pop"],["orange","#F97316","boing"],["yellow","#FACC15","sparkle"],["green","#22C55E","chime"],["blue","#3B82F6","pop"],["purple","#7C3AED","sparkle"]];
var NS = "http://www.w3.org/2000/svg";

window.DOTS = "({" + LETTERS.map(function (l) { return "\"" + l.n + "\":" + JSON.stringify(l.dots.map(function (d) { return [d.x, d.y]; })); }).join(",") + "})";

window.ZadHuroofi = function (root, A) {
  var age = "", name = "", stage = 0, stars = 0, timers = [], raf = 0;
  try { name = localStorage.getItem("zad_child_name") || ""; age = localStorage.getItem("zad_child_age") || ""; } catch (e) {}
  if (!AGES[age]) age = "";
  var G;
  function key(i) { return age === "5" ? i : age + "-" + i; }
  var player = new Audio();
  function say(k) { if (!A[k]) return; try { player.src = A[k]; var p = player.play(); p && p.catch(function () {}); } catch (e) {} }
  function later(f, ms) { timers.push(setTimeout(f, ms * (window.ZAD_SPEED || 1))); }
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

  var got = {};
  try { got = JSON.parse(localStorage.getItem("zad_huroofi_done") || "{}") || {}; } catch (e) {}
  function pickAge() {
    var s = show('<section class="scr home center"><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><h1>حروفي مع زاد</h1><p>كم عمر طفلك؟</p><div class="ages">' +
      ["2","3","4","5"].map(function (k) { return '<button data-a="' + k + '">' + AGES[k].label + '</button>'; }).join("") + '</div></section>');
    s.querySelectorAll(".ages button").forEach(function (b) { b.onclick = function () { age = b.dataset.a; try { localStorage.setItem("zad_child_age", age); } catch (e) {} home(); }; });
  }
  function icon(l) { return l.c || '<svg viewBox="6 12 88 82"><path d="' + l.body[0] + '"/></svg>'; }
  function home() {
    if (!age) return pickAge();
    G = AGES[age];
    var s = show('<section class="scr home' + (G.free ? " center" : "") + '"><div class="top-row"><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><div><h1>حروفي مع زاد</h1><button class="age">' + G.label + ' ✎</button></div></div>' +
      (G.free ? '<button class="big go2">ابدأ الرسم</button>' :
      '<input id="nm" maxlength="20" placeholder="اسم الطفل" autocomplete="off" aria-label="اسم الطفل"><p class="hint">الاسم يبقى على هذا الجهاز فقط. ' + G.pick + '</p><div class="grid g' + age + '">' +
      G.items.map(function (l, i) { return '<button data-i="' + i + '" class="' + (got[key(i)] ? "done" : "") + '" aria-label="' + l.n + '">' + icon(l) + '</button>'; }).join("") + '</div>') + '</section>');
    s.querySelector(".age").onclick = pickAge;
    if (G.free) { s.querySelector(".go2").onclick = free; return; }
    var inp = s.querySelector("#nm"); inp.value = name;
    inp.oninput = function () { name = inp.value.trim(); try { localStorage.setItem("zad_child_name", name); } catch (e) {} };
    s.querySelectorAll(".grid button").forEach(function (b) { b.onclick = function () { open(+b.dataset.i); }; });
  }
  function open(i) { idx = i; LETTER = G.items[i]; stage = 0; stars = 0; board(); }

  /* 1–2 سنة: رسم حر بالإصبع مع ألوان وأصوات */
  function free() {
    var color = COLORS[0];
    var s = show('<section class="scr play free"><header><button class="ic back" aria-label="رجوع">➜</button><div class="who"><b>ارسم كما تحب</b></div><img class="buddy" src="' + A.face + '" alt="بومة زاد"></header>' +
      '<div class="board"><svg aria-label="سبورة الرسم"></svg></div><nav class="colors">' +
      COLORS.map(function (c, i) { return '<button data-i="' + i + '" class="dot' + (i ? "" : " on") + '" style="background:' + c[1] + '" aria-label="لون"></button>'; }).join("") +
      '<button class="dot wipe" aria-label="امسح">🧽</button></nav></section>');
    var svg = s.querySelector("svg"), live = {};
    function xy(e) { var r = svg.getBoundingClientRect(); return (e.clientX - r.left).toFixed(0) + " " + (e.clientY - r.top).toFixed(0); }
    svg.addEventListener("pointerdown", function (e) {
      e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      var p = document.createElementNS(NS, "path"); p.setAttribute("class", "paint"); p.style.stroke = color[1]; p.setAttribute("d", "M" + xy(e) + " l.1 0"); svg.appendChild(p); live[e.pointerId] = p; say(color[2]);
    });
    svg.addEventListener("pointermove", function (e) { var p = live[e.pointerId]; if (p) p.setAttribute("d", p.getAttribute("d") + " L" + xy(e)); });
    function up(e) { delete live[e.pointerId]; }
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    s.querySelectorAll(".dot[data-i]").forEach(function (b) { b.onclick = function () { color = COLORS[+b.dataset.i]; s.querySelectorAll(".dot").forEach(function (d) { d.classList.remove("on"); }); b.classList.add("on"); say("col" + color[0]); }; });
    s.querySelector(".wipe").onclick = function () { svg.innerHTML = ""; live = {}; say("boing"); };
    s.querySelector(".back").onclick = home;
  }

  function board() {
    var S = Object.assign({}, STAGES[stage]); S.tol += G.ease; if (stage === 2 && G.ease) S.title = "الآن ارسم وحدك"; if (stage === 0 && G.ease) S.title = "ارسم على النقاط";
    var s = show('<section class="scr play"><header><button class="ic back" aria-label="رجوع">➜</button>' +
      '<div class="who"><b>' + LETTER.n + '</b><div class="stars">' + starRow() + '</div></div><img class="buddy" src="' + A.face + '" alt="بومة زاد"></header>' +
      '<p class="msg">' + S.title + '</p>' +
      '<div class="board"><svg viewBox="4 10 92 87" role="img" aria-label="سبورة ' + LETTER.n + '"></svg></div>' +
      '<nav><button class="tool wipe"><i>🧽</i>امسح</button><button class="tool again"><i>🔁</i>أعد</button>' + (LETTER.say ? '<button class="tool hear"><i>🔊</i>استمع</button>' : "") + '</nav></section>');
    var svg = s.querySelector("svg"), msg = s.querySelector(".msg"), buddy = s.querySelector(".buddy");
    function mk(tag, attr, parent) { var e = document.createElementNS(NS, tag); for (var k in attr) e.setAttribute(k, attr[k]); (parent || svg).appendChild(e); return e; }
    if (age === "5") { /* سطرا الدفتر */
      mk("line", {x1:-100, x2:200, y1:40, y2:40, "class":"top"});
      mk("line", {x1:-100, x2:200, y1:66, y2:66, "class":"base"});
    }
    var paths = LETTER.body.map(function (def) {
      var m = mk("path", {d:def, "class":"model"}), len = m.getTotalLength(), l = [];
      for (var i = 0, n = Math.ceil(len / 2); i <= n; i++) l.push(m.getPointAtLength(len * i / n));
      if (!S.dots) m.style.display = "none";
      return {el:m, len:len, pts:l};
    });
    var pts = [].concat.apply([], paths.map(function (p) { return p.pts; }));
    if (S.dots) {
      paths.forEach(function (p) { var step = p.len / Math.max(4, Math.round(p.len / 6)); for (var d = 0; d <= p.len + .1; d += step) { var q = p.el.getPointAtLength(Math.min(d, p.len)); mk("circle", {cx:q.x, cy:q.y, r:1.1, "class":"pt"}); } });
      LETTER.dots.forEach(function (d) { mk("circle", {cx:d.x, cy:d.y, r:4, "class":"ring"}); });
    }
    if (stage === 2) { /* نموذج صغير للتذكير */
      var g = mk("g", {transform:"translate(5 11) scale(.2)"});
      LETTER.body.forEach(function (def) { mk("path", {d:def, "class":"mini"}, g); });
      LETTER.dots.forEach(function (d) { mk("circle", {cx:d.x, cy:d.y, r:6, "class":"minidot"}, g); });
    }
    var inkg = mk("g", {});
    if (S.start) paths.forEach(function (p, i) {
      var k = Math.min(5, p.pts.length - 3), a = p.pts[k], b = p.pts[k + 2];
      mk("path", {d:"M-2.6 -3 L3.4 0 L-2.6 3 Z", "class":"arrow", transform:"translate(" + a.x + " " + a.y + ") rotate(" + Math.atan2(b.y-a.y, b.x-a.x)*180/Math.PI + ")"});
      if (!i) mk("circle", {cx:p.pts[0].x, cy:p.pts[0].y, r:5, "class":"pulse"});
      mk("circle", {cx:p.pts[0].x, cy:p.pts[0].y, r:3.6, "class":"go"});
      if (paths.length > 1) mk("text", {x:p.pts[0].x, y:p.pts[0].y + 1.6, "class":"num"}).textContent = i + 1;
    });
    var hand = mk("text", {"class":"hand"}); hand.textContent = "👆";
    var strokes = [], cur = null, pid = null, done = false;

    function demo() {
      cancelAnimationFrame(raf); var t0 = performance.now(); hand.style.display = "block";
      var steps = paths.map(function (p) { return {ms:500 + p.len * 12, pts:p.pts}; }).concat(LETTER.dots.map(function (d) { return {ms:500, pts:[d]}; }));
      (function f(t) {
        var el = Math.max(0, t - t0), i = 0;
        while (i < steps.length && el > steps[i].ms) el -= steps[i++].ms;
        if (i === steps.length) { hand.style.display = "none"; return; }
        var p = steps[i].pts[Math.round(el / steps[i].ms * (steps[i].pts.length - 1))];
        hand.setAttribute("x", p.x); hand.setAttribute("y", p.y + 8);
        raf = requestAnimationFrame(f);
      })(t0);
    }
    function noDemo() { cancelAnimationFrame(raf); hand.style.display = "none"; }
    function at(e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function dist(a, b) { return Math.hypot(a.x-b.x, a.y-b.y); }
    function near(p, list) { var m = 1e9; for (var i = 0; i < list.length; i++) m = Math.min(m, dist(p, list[i])); return m; }
    function box(l) { var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; l.forEach(function (p) { x0=Math.min(x0,p.x); y0=Math.min(y0,p.y); x1=Math.max(x1,p.x); y1=Math.max(y1,p.y); }); return {x:(x0+x1)/2, y:(y0+y1)/2, w:x1-x0, h:y1-y0}; }
    function judge() {
      /* النقطة ضربة صغيرة قرب موضعها، وكل نقطة تُحسب مرة واحدة؛ وما عداها هو جسم الحرف */
      var move = function (p) { return p; }, all = [].concat.apply([], strokes);
      var isDot = function (l) { var b = box(l); return b.w < 9 && b.h < 9; };
      if (stage === 2) { /* الكتابة الحرة: نقبل الحرف أينما كتبه على السبورة */
        var big = strokes.filter(function (l) { return !LETTER.dots.length || !isDot(l); });
        if (!big.length) return "more";
        var from = box([].concat.apply([], big)), to = box(pts), fs = Math.max(from.w, from.h), ts = Math.max(to.w, to.h);
        if (fs < ts * .35) return "small";
        var k = ts / fs; move = function (p) { return {x:to.x + (p.x-from.x)*k, y:to.y + (p.y-from.y)*k}; };
      }
      var free = LETTER.dots.slice(), body = [];
      strokes.forEach(function (l) {
        if (isDot(l)) {
          var c = move(box(l)), best = -1, m = S.tol * 1.5;
          free.forEach(function (d, i) { if (dist(c, d) <= m) { m = dist(c, d); best = i; } });
          if (best >= 0) { free.splice(best, 1); return; }
        }
        l.forEach(function (p) { body.push(move(p)); });
      });
      if (!body.length) return "more";
      var cov = pts.filter(function (p) { return near(p, body) <= S.tol; }).length / pts.length;
      var acc = body.filter(function (p) { return near(p, pts) <= S.tol * 1.3; }).length / body.length;
      if (cov < S.need) return "more";
      if (acc < .65) return "extra";
      if (free.length) return "dot";
      return "ok";
    }
    function result() {
      var r = judge();
      if (r === "more" || r === "small") { msg.textContent = "جميل! أكمل " + G.word; return; }
      if (r === "dot") { msg.textContent = LETTER.dots.length > 1 ? "رائع! أكمل نقاط الحرف" : "رائع! بقيت نقطة الحرف"; return; }
      if (r === "extra") { msg.textContent = "محاولة جميلة! امسح وجرّب مرة أخرى"; return; }
      done = true; stars++; s.querySelector(".stars").innerHTML = starRow();
      var first = strokes[0][0], wrongEnd = S.start && dist(first, paths[0].pts[paths[0].pts.length-1]) < dist(first, pts[0]) && dist(paths[0].pts[0], paths[0].pts[paths[0].pts.length-1]) > 12;
      msg.textContent = wrongEnd ? "أحسنت! المرة القادمة ابدأ من النقطة الخضراء" : "أحسنت! نجمة لك";
      s.classList.add("win"); buddy.src = A.success; confetti(s); say("good");
      later(function () { if (++stage < STAGES.length) board(); else { got[key(idx)] = 1; try { localStorage.setItem("zad_huroofi_done", JSON.stringify(got)); } catch (e) {} cert(); } }, 2400);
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
    if (LETTER.say) s.querySelector(".hear").onclick = function () { say(LETTER.say); };
    s.querySelector(".back").onclick = home;
    hand.style.display = "none";
    if (S.dots) later(demo, 500);
    later(function () { say(LETTER.say); }, 300);
  }

  function cert() {
    var s = show('<section class="scr cert"><div class="paper"><img src="' + A.success + '" alt="بومة زاد"><small>منصة زاد التعليمية</small><h1>شهادة حروفي مع زاد</h1><p>تُمنح إلى</p><h2></h2><p>لأنه ' + G.did + ' ' + LETTER.n + ' بإصبعه وحده</p><div class="stars"><span class="on">★★★</span></div><time></time></div><p class="hint">الشهادة والاسم يبقيان على هذا الجهاز. صوّر الشاشة للاحتفاظ بها.</p><div class="two"><button class="big next">التالي</button><button class="big alt">' + G.all + '</button></div></section>');
    s.querySelector("h2").textContent = name || "بطل زاد";
    try { s.querySelector("time").textContent = new Date().toLocaleDateString("ar-OM-u-nu-latn"); } catch (e) {}
    confetti(s); s.querySelector(".next").onclick = function () { open((idx + 1) % G.items.length); }; s.querySelector(".alt").onclick = home;
  }
  home();
};
})();
