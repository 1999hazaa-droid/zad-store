/* «اصطد السمك»: يصطاد الطفل السمك بترتيب الأرقام، باللمس أو بسحب الصنارة. لا صوت جهاز: تسجيلات المنصة فقط. */
window.ZadFish = function (root, A) {
  "use strict";
  /* كل مرحلة: ثلاثة مستويات. v = الأرقام بترتيب الصيد */
  function seq(from, n, step) { var a = []; for (var i = 0; i < n; i++) a.push(from + i * step); return a; }
  function pick(lo, hi, n, desc) { var a = []; while (a.length < n) { var x = lo + Math.floor(Math.random() * (hi - lo + 1)); if (a.indexOf(x) < 0) a.push(x); } return a.sort(function (p, q) { return desc ? q - p : p - q; }); }
  function L(t, d, v, sway, sec, hint, q) { return { t: t, d: d, v: v, sway: sway, sec: sec, hint: hint, q: q }; }
  var UP = "اصطد من الأصغر إلى الأكبر", DN = "اصطد من الأكبر إلى الأصغر";
  var ST = [
    ["a1", "عمر 1", [L("سهل", "سمكة واحدة", [1], 0, 3, true), L("وسط", "من 1 إلى 2", [1, 2], 0, 3, true), L("أقوى", "سمكتان تسبحان", [1, 2], .4, 3.4, true)]],
    ["a2", "عمر 2", [L("سهل", "من 1 إلى 2", [1, 2], 0, 3, true), L("وسط", "من 1 إلى 3", [1, 2, 3], 0, 3, true), L("أقوى", "سمك يسبح", [1, 2, 3], .5, 3, true)]],
    ["a3", "عمر 3", [L("سهل", "من 1 إلى 3", [1, 2, 3], 0, 3, true), L("وسط", "من 1 إلى 4", seq(1, 4, 1), .5, 3, true), L("أقوى", "من 1 إلى 5", seq(1, 5, 1), .7, 2.6, true)]],
    ["a4", "عمر 4", [L("سهل", "من 1 إلى 5", seq(1, 5, 1), 0, 3, true), L("وسط", "من 1 إلى 6", seq(1, 6, 1), .5, 3, true), L("أقوى", "سمك أسرع", seq(1, 6, 1), 1, 1.7, false)]],
    ["a5", "عمر 5", [L("سهل", "من 5 إلى 10", seq(5, 6, 1), .5, 3, true), L("وسط", "تنازلي من 6 إلى 1", seq(6, 6, -1), .5, 3, true), L("أقوى", "تنازلي من 10 إلى 5", seq(10, 6, -1), 1, 1.9, false, DN)]],
    ["a6", "عمر 6", [L("سهل", "من 11 إلى 16", seq(11, 6, 1), .5, 3, true), L("وسط", "العشرات إلى 60", seq(10, 6, 10), .5, 3, true), L("أقوى", "قفز باثنين", seq(2, 6, 2), 1, 1.9, false, "ابدأ بـ 2 واقفز 2")]],
    ["g1", "الصف 1", [L("سهل", "أعداد إلى 20", function () { return pick(1, 20, 5); }, .5, 3, false, UP), L("وسط", "تنازلي إلى 20", function () { return pick(1, 20, 6, true); }, .7, 2.6, false, DN), L("أقوى", "قفز بخمسة", seq(25, 6, 5), 1, 1.9, false, "ابدأ بـ 25 واقفز 5")]],
    ["g2", "الصف 2", [L("سهل", "أعداد إلى 100", function () { return pick(10, 99, 5); }, .5, 3, false, UP), L("وسط", "تنازلي إلى 100", function () { return pick(10, 99, 6, true); }, .7, 2.6, false, DN), L("أقوى", "أعداد من ثلاث منازل", function () { return pick(100, 999, 6); }, 1, 2, false, UP)]],
    ["g3", "الصف 3", [L("سهل", "مضاعفات 3", seq(3, 6, 3), .5, 3, false, "مضاعفات 3 بالترتيب"), L("وسط", "مضاعفات 4", seq(4, 6, 4), .7, 2.6, false, "مضاعفات 4 بالترتيب"), L("أقوى", "تنازلي إلى 9999", function () { return pick(1000, 9999, 6, true); }, 1, 2, false, DN)]],
    ["g4", "الصف 4", [L("سهل", "مضاعفات 6", seq(6, 6, 6), .5, 3, false, "مضاعفات 6 بالترتيب"), L("وسط", "مضاعفات 7", seq(7, 6, 7), .7, 2.6, false, "مضاعفات 7 بالترتيب"), L("أقوى", "أعداد إلى 99999", function () { return pick(10000, 99999, 6); }, 1, 2.2, false, UP)]]
  ];
  var stage = 3;
  var COLORS = ["#EF4444", "#F97316", "#FACC15", "#22C55E", "#8B5CF6", "#EC4899"];
  var run = 0, name = "", done = {}, cur = null;
  try { name = localStorage.getItem("zad_child_name") || ""; done = JSON.parse(localStorage.getItem("zad_stfish_done") || "{}"); var k = localStorage.getItem("zad_stfish_stage"); ST.forEach(function (x, i) { if (x[0] === k) stage = i; }); } catch (e) {}
  function speed() { return window.ZAD_SPEED || 1; }
  function later(ms, f) { var r = run; setTimeout(function () { if (r === run) f(); }, ms * speed()); }
  function play(k) { if (cur) cur.pause(); if (!A[k]) return; var a = new Audio(A[k]); cur = a; var p = a.play(); if (p) p.catch(function () {}); }
  function show(html) { run++; root.innerHTML = html; return root.firstChild; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fishSvg(c) { return '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M90 40 118 14v52z" fill="' + c + '"/><ellipse cx="52" cy="40" rx="46" ry="28" fill="' + c + '"/><path d="M38 15q16-16 32 0z" fill="' + c + '"/><ellipse cx="54" cy="48" rx="30" ry="13" fill="#fff" opacity=".28"/><circle cx="26" cy="33" r="7.5" fill="#fff"/><circle cx="24" cy="33" r="3.8" fill="#1b0753"/></svg>'; }
  function confetti(s) {
    var c = ["#5427D5", "#FFC93C", "#FF7A59", "#22B45E", "#E0457B"];
    for (var i = 0; i < 40; i++) { var e = document.createElement("i"); e.className = "cf"; e.style.cssText = "left:" + Math.random() * 100 + "%;background:" + c[i % 5] + ";animation-duration:" + (1.4 + Math.random()) + "s"; s.appendChild(e); (function (x) { setTimeout(function () { x.remove(); }, 2600); })(e); }
  }
  function home() {
    var s = show('<section class="scr home center"><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><h1>اصطد السمك</h1><input id="nm" maxlength="20" placeholder="اسم الطفل" aria-label="اسم الطفل"><p class="hint">اختر العمر أو الصف:</p><div class="sts">' + ST.map(function (x, i) { return '<button data-s="' + i + '"' + (i === stage ? ' class="on"' : "") + ">" + x[1] + "</button>"; }).join("") + '</div><div class="lv">' +
      ST[stage][2].map(function (l, i) { return '<button data-l="' + i + '"' + (done[ST[stage][0] + i] ? ' class="done"' : "") + "><b>" + (i + 1) + "</b><span>" + l.t + "</span><small>" + l.d + "</small></button>"; }).join("") + "</div></section>");
    var inp = s.querySelector("#nm"); inp.value = name;
    inp.oninput = function () { name = inp.value.trim(); try { localStorage.setItem("zad_child_name", name); } catch (e) {} };
    [].forEach.call(s.querySelectorAll(".sts button"), function (b) { b.onclick = function () { stage = +b.dataset.s; try { localStorage.setItem("zad_stfish_stage", ST[stage][0]); } catch (e) {} home(); }; });
    [].forEach.call(s.querySelectorAll(".lv button"), function (b) { b.onclick = function () { level(+b.dataset.l); }; });
  }
  function level(li) {
    var L = ST[stage][2][li], V = [], round = 0, next = 1, wrong = 0;
    var s = show('<section class="scr play"><header><button class="ic back" aria-label="رجوع">➜</button><div class="who"><b>' + ST[stage][1] + ' · المستوى ' + (li + 1) + '</b><div class="stars"><span>★</span><span>★</span></div></div><img class="buddy" src="' + A.face + '" alt=""></header><p class="msg" role="status"></p><div class="slots"></div><div class="pond"></div><nav><button class="tool hear">' + (L.q ? "<i>💡</i>ساعدني" : "<i>🔊</i>ما الرقم التالي؟") + '</button></nav></section>');
    var pond = s.querySelector(".pond"), msg = s.querySelector(".msg"), slots = s.querySelector(".slots"), fish = [], line, hook, down = false, busy = false;
    s.querySelector(".back").onclick = function () { if (cur) cur.pause(); home(); };
    s.querySelector(".hear").onclick = function () { if (next <= V.length) { if (L.q) wrong = Math.max(wrong, 2); play("n" + V[next - 1]); mark(); } };
    function mark() { fish.forEach(function (f) { f.classList.toggle("hint", +f.dataset.n === next && (L.hint || wrong > 1)); }); }
    function ask(sound) { msg.textContent = L.q ? L.q : V.length === 1 ? "المس السمكة" : next === 1 ? "اصطد بالترتيب. ابدأ بـ " + V[0] : "الآن اصطد " + V[next - 1]; if (sound) play("n" + V[next - 1]); mark(); }
    function layout() {
      var W = pond.clientWidth, H = pond.clientHeight, cols = W > H * 1.25 ? 3 : 2, count = V.length, rows = Math.ceil(count / cols);
      if (count <= 3 && cols === 2) { cols = 1; rows = count; } else if (count <= 2) { cols = count; rows = 1; }
      var cw = W / cols, ch = H / rows, w = Math.min(cw * (L.sway ? .72 : .85), ch * .85 * 1.5, 230), h = w / 1.5, dx = Math.max(0, (cw - w) / 2 - 6) * L.sway;
      fish.forEach(function (f) {
        var c = +f.dataset.cell;
        f.style.width = w + "px"; f.style.height = h + "px"; f.style.left = (c % cols) * cw + (cw - w) / 2 + "px"; f.style.top = Math.floor(c / cols) * ch + (ch - h) / 2 + "px";
        f.style.setProperty("--dx", dx + "px"); f.style.setProperty("--n", Math.max(13, Math.min(h * .34, w * .9 / Math.max(2, f.textContent.length + 1))) + "px");
      });
    }
    function start() {
      next = 1; wrong = 0; busy = false; V = typeof L.v === "function" ? L.v() : L.v;
      slots.innerHTML = ""; V.forEach(function (x) { slots.appendChild(document.createElement("span")).textContent = L.q ? "" : x; }); slots.classList.toggle("wide", Math.max.apply(null, V) > 99);
      pond.innerHTML = '<svg class="rod" aria-hidden="true"><line></line><path></path></svg>'; line = pond.querySelector("line"); hook = pond.querySelector("path");
      var cells = shuffle([0, 1, 2, 3, 4, 5].slice(0, V.length <= 4 ? V.length : 6)).slice(0, V.length), colors = shuffle(COLORS.slice());
      fish = [];
      for (var n = 1; n <= V.length; n++) {
        var b = document.createElement("button"); b.className = "fish" + (Math.random() < .5 ? " flip" : ""); b.dataset.n = n; b.dataset.cell = cells[n - 1];
        b.setAttribute("aria-label", "سمكة " + V[n - 1]); b.style.setProperty("--t", L.sec * (.85 + Math.random() * .3) + "s"); b.style.animationDelay = -Math.random() * 2 + "s";
        b.innerHTML = fishSvg(colors[n - 1]) + "<b>" + V[n - 1] + "</b>"; pond.appendChild(b); fish.push(b);
      }
      /* خلية بلا سمكة في 5 أسماك تبقى فارغة */
      layout(); rodTo(pond.clientWidth / 2, 26); ask(true);
    }
    function rodTo(x, y) { line.setAttribute("x1", pond.clientWidth / 2); line.setAttribute("y1", 0); line.setAttribute("x2", x); line.setAttribute("y2", y - 14); hook.setAttribute("d", "M" + x + " " + (y - 14) + "v18a10 10 0 0 1-20 0v-6"); }
    function at(e) { var r = pond.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    pond.onpointerdown = function (e) { if (busy) return; down = true; try { pond.setPointerCapture(e.pointerId); } catch (er) {} var p = at(e); rodTo(p[0], p[1]); };
    pond.onpointermove = function (e) { if (down) { var p = at(e); rodTo(p[0], p[1]); } };
    pond.onpointercancel = function () { down = false; };
    pond.onpointerup = function (e) {
      if (!down) return; down = false;
      var x = e.clientX, y = e.clientY, hit = null, best = 1e9;
      fish.forEach(function (f) { if (f.classList.contains("got")) return; var r = f.getBoundingClientRect(); if (x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 8 && y <= r.bottom + 8) { var d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2); if (d < best) { best = d; hit = f; } } });
      if (!hit || busy) return;
      if (+hit.dataset.n === next) {
        wrong = 0; hit.style.transform = getComputedStyle(hit).transform; hit.classList.remove("hint"); void hit.offsetWidth; hit.classList.add("got");
        slots.children[next - 1].className = "on"; slots.children[next - 1].textContent = V[next - 1]; play("n" + V[next - 1]); next++;
        if (next <= V.length) { ask(false); return; }
        busy = true; msg.textContent = "أحسنت! اصطدتها كلها بالترتيب"; s.querySelectorAll(".stars span")[round].className = "on"; confetti(s);
        later(1100, function () { play("good"); });
        later(3000, function () { if (++round < 2) start(); else { done[ST[stage][0] + li] = 1; try { localStorage.setItem("zad_stfish_done", JSON.stringify(done)); } catch (er) {} cert(li); } });
      } else {
        wrong++; hit.classList.remove("no"); void hit.offsetWidth; hit.classList.add("no"); play("retry"); msg.textContent = L.q ? "ليست هذه. " + L.q : "ليست هذه. ابحث عن " + V[next - 1];
        later(550, function () { hit.classList.remove("no"); }); mark();
      }
    };
    window.onresize = function () { if (pond.isConnected) layout(); };
    start();
  }
  function cert(li) {
    var s = show('<section class="scr cert"><div class="paper"><img src="' + A.success + '" alt="بومة زاد"><small>منصة زاد التعليمية</small><h1>شهادة اصطد السمك</h1><p>تُمنح إلى</p><h2></h2><p>تقديرًا لترتيب الأعداد، ' + ST[stage][1] + '، المستوى ' + (li + 1) + '</p><div class="stars"><span class="on">★★★</span></div><time></time></div><p class="hint">الشهادة والاسم يبقيان على هذا الجهاز. صوّر الشاشة للاحتفاظ بها.</p><div class="two"><button class="big next">' + (li < 2 ? "المستوى التالي" : "العب من جديد") + '</button><button class="big alt">المستويات</button></div></section>');
    s.querySelector("h2").textContent = name || "بطل زاد";
    try { s.querySelector("time").textContent = new Date().toLocaleDateString("ar-OM-u-nu-latn"); } catch (e) {}
    confetti(s);
    s.querySelector(".next").onclick = function () { level(li < 2 ? li + 1 : 0); };
    s.querySelector(".alt").onclick = home;
  }
  home();
};
