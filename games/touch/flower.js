/* «اسقِ الزهرة»: يضغط الطفل ويسحب الإبريق فوق الأصيص فتكبر الزهرة. لا صوت جهاز: تسجيلات المنصة فقط. */
window.ZadFlower = function (root, A) {
  "use strict";
  var LV = [{ n: 1, mode: "one", t: "سهل", d: "زهرة واحدة" }, { n: 3, mode: "thirsty", t: "وسط", d: "من العطشانة؟" }, { n: 3, mode: "color", t: "أقوى", d: "حسب اللون" }];
  var C = [["الأحمر", "#EF4444", "#B91C1C"], ["الأزرق", "#3B82F6", "#1D4ED8"], ["الأصفر", "#FACC15", "#CA8A04"]];
  var PETALS = ["#F472B6", "#A78BFA", "#FB923C"];
  var run = 0, name = "", done = {}, cur = null, raf = 0;
  try { name = localStorage.getItem("zad_child_name") || ""; done = JSON.parse(localStorage.getItem("zad_flower_done") || "{}"); } catch (e) {}
  function speed() { return window.ZAD_SPEED || 1; }
  function later(ms, f) { var r = run; setTimeout(function () { if (r === run) f(); }, ms * speed()); }
  function play(k) { if (cur) cur.pause(); var a = new Audio(A[k]); cur = a; var p = a.play(); if (p) p.catch(function () {}); }
  function show(html) { run++; cancelAnimationFrame(raf); root.innerHTML = html; return root.firstChild; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function potSvg(pot, rim, petal, eye) {
    var petals = "";
    for (var i = 0; i < 6; i++) petals += '<ellipse cx="0" cy="-19" rx="11" ry="17" fill="' + petal + '" transform="rotate(' + i * 60 + ')"/>';
    return '<svg viewBox="0 0 100 180" aria-hidden="true"><path class="stem" d="" stroke="#3F9E33" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<g class="leafL"><path d="M0 0q-24 4-30-14q22-8 30 14z" fill="#5CC24A"/></g><g class="leafR"><path d="M0 0q24 4 30-14q-22-8-30 14z" fill="#4CB43C"/></g>' +
      '<g class="head">' + petals + '<circle r="12" fill="' + (eye || "#FFC93C") + '"/><circle cx="-4" cy="-2" r="2" fill="#5B3A1E"/><circle cx="4" cy="-2" r="2" fill="#5B3A1E"/><path d="M-5 4q5 5 10 0" stroke="#5B3A1E" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>' +
      '<g class="bud"><path d="M0 4q-11-8 0-20q11 12 0 20z" fill="#5CC24A"/></g>' +
      '<path d="M22 128h56l-8 48H30z" fill="' + pot + '"/><rect x="16" y="120" width="68" height="14" rx="6" fill="' + rim + '"/><ellipse cx="50" cy="121" rx="29" ry="3.5" fill="#6B4423"/>' +
      '<g class="need"><path d="M84 66q14 18 0 26q-14-8 0-26z" fill="#2196F3" stroke="#fff" stroke-width="3"/></g></svg>';
  }
  function grow(p, g) {
    var h = 14 + 78 * g, top = 120 - h;
    p.querySelector(".stem").setAttribute("d", "M50 120Q" + (50 + 7 * g) + " " + (120 - h / 2) + " 50 " + top);
    var leaf = .35 + .65 * Math.min(1, g * 1.6), y = 120 - h * .45;
    p.querySelector(".leafL").setAttribute("transform", "translate(52 " + y + ") scale(" + leaf + ")");
    p.querySelector(".leafR").setAttribute("transform", "translate(52 " + (y - 6) + ") scale(" + leaf + ")");
    var bloom = Math.max(0, (g - .6) / .4);
    p.querySelector(".head").setAttribute("transform", "translate(50 " + top + ") scale(" + bloom + ")");
    p.querySelector(".bud").setAttribute("transform", "translate(50 " + top + ") scale(" + (g > .25 && g < .75 ? .5 + g : 0) + ")");
    p.dataset.g = g.toFixed(2);
  }
  function confetti(s) {
    var c = ["#5427D5", "#FFC93C", "#FF7A59", "#22B45E", "#E0457B"];
    for (var i = 0; i < 40; i++) { var e = document.createElement("i"); e.className = "cf"; e.style.cssText = "left:" + Math.random() * 100 + "%;background:" + c[i % 5] + ";animation-duration:" + (1.4 + Math.random()) + "s"; s.appendChild(e); (function (x) { setTimeout(function () { x.remove(); }, 2600); })(e); }
  }
  function home() {
    var s = show('<section class="scr home center"><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><h1>اسقِ الزهرة</h1><input id="nm" maxlength="20" placeholder="اسم الطفل" aria-label="اسم الطفل"><p class="hint">الاسم يبقى على هذا الجهاز فقط. اختر المستوى:</p><div class="lv">' +
      LV.map(function (l, i) { return '<button data-l="' + i + '"' + (done[i] ? ' class="done"' : "") + "><b>" + (i + 1) + "</b><span>" + l.t + "</span><small>" + l.d + "</small></button>"; }).join("") + "</div></section>");
    var inp = s.querySelector("#nm"); inp.value = name;
    inp.oninput = function () { name = inp.value.trim(); try { localStorage.setItem("zad_child_name", name); } catch (e) {} };
    [].forEach.call(s.querySelectorAll(".lv button"), function (b) { b.onclick = function () { level(+b.dataset.l); }; });
  }
  function level(li) {
    var L = LV[li], round = 0;
    var s = show('<section class="scr play"><header><button class="ic back" aria-label="رجوع">➜</button><div class="who"><b>المستوى ' + (li + 1) + '</b><div class="stars"><span>★</span><span>★</span></div></div><img class="buddy" src="' + A.face + '" alt=""></header><p class="msg" role="status"></p><div class="slots"></div><div class="garden"><div class="can"><img src="' + A.can + '" alt="إبريق"></div></div></section>');
    var G = s.querySelector(".garden"), can = s.querySelector(".can"), msg = s.querySelector(".msg"), slots = s.querySelector(".slots");
    var pots = [], order = [], step = 0, down = false, busy = false, pos = { x: 0, y: 0 }, cw = 0, size = 0, last = 0, dropAt = 0, badPot = null, badFor = 0, wrong = 0;
    s.querySelector(".back").onclick = function () { if (cur) cur.pause(); home(); };
    function target() { return pots[order[step]]; }
    function mark() { pots.forEach(function (p) { p.classList.toggle("ask", !busy && p === target() && (L.mode !== "color" || wrong > 1)); }); }
    function ask() {
      if (L.mode === "one") msg.textContent = "اسحب الإبريق واسقِ الزهرة";
      else if (L.mode === "thirsty") msg.textContent = "اسقِ الزهرة العطشانة";
      else { var c = C[+target().dataset.c]; msg.innerHTML = "<span>اسقِ الأصيص <span class=\"sw\" style=\"background:" + c[1] + "\"></span>" + c[0] + "</span>"; }
      mark();
    }
    function moveCan(x, y) {
      var W = G.clientWidth, H = G.clientHeight;
      pos.x = Math.max(size * .5, Math.min(W, x)); pos.y = Math.max(size * .5, Math.min(H - size * .4, y));
      can.style.transform = "translate(" + (pos.x - size / 2) + "px," + (pos.y - size / 2) + "px)";
    }
    function tip() { return { x: pos.x - size * .395, y: pos.y + size * .052 }; }
    function layout() {
      var W = G.clientWidth, H = G.clientHeight;
      size = Math.max(96, Math.min(W * .34, H * .3, 210)); can.style.width = can.style.height = size + "px";
      var area = L.n > 1 ? W - size * .45 : W; cw = area / L.n;
      var h = Math.min(H * .82, cw * 2.15, 440), w = h * 100 / 180;
      pots.forEach(function (p, i) { p.style.width = w + "px"; p.style.height = h + "px"; p.style.left = i * cw + (cw - w) / 2 + "px"; });
      moveCan(W - size * .6, size * .65);
    }
    /* الأصيص الذي يقع تحت فوهة الإبريق */
    function under() {
      var t = tip(), g = G.getBoundingClientRect();
      for (var i = 0; i < pots.length; i++) {
        var r = pots[i].getBoundingClientRect(), mid = r.left - g.left + r.width / 2, rim = r.top - g.top + r.height * .68;
        if (Math.abs(t.x - mid) <= Math.min(cw * .5, r.width * .62) && t.y < rim) return { p: pots[i], fall: rim - t.y };
      }
      return { p: null, fall: G.clientHeight * .95 - t.y };
    }
    function drop(fall) {
      var t = tip(), d = document.createElement("i"); d.className = "drop";
      d.style.cssText = "left:" + (t.x + Math.random() * 8 - 4) + "px;top:" + t.y + "px;--y:" + Math.max(10, fall) + "px;animation-duration:" + (.25 + fall / 900) + "s";
      G.appendChild(d); setTimeout(function () { d.remove(); }, 900);
    }
    function frame(now) {
      if (!G.isConnected) return;
      var dt = Math.min(80, now - last || 16); last = now;
      if (down && !busy) {
        var u = under(), p = u.p;
        if (now - dropAt > 70) { drop(u.fall); dropAt = now; }
        if (p && p === target()) {
          badPot = null; var g = Math.min(1, +p.dataset.g + dt / (1800 * speed())); grow(p, g); p.dataset.g = g;
          if (g >= 1) filled(p);
        } else if (p && +p.dataset.g < 1) {
          /* المرور العابر ليس خطأ: يُحتسب بعد بقاء الإبريق فوق الأصيص */
          if (p !== badPot) { badPot = p; badFor = 0; }
          var was = badFor; badFor += dt;
          if (was < 500 * speed() && badFor >= 500 * speed()) {
          wrong++; p.classList.remove("no"); void p.offsetWidth; p.classList.add("no"); play("retry");
          msg.textContent = L.mode === "color" ? "ليس هذا. ابحث عن " + C[+target().dataset.c][0] : "ليست هذه. ابحث عن العطشانة";
          var q = p; mark(); later(550, function () { q.classList.remove("no"); });
          }
        } else badPot = null;
      }
      raf = requestAnimationFrame(frame);
    }
    function filled(p) {
      wrong = 0; p.classList.remove("ask"); p.classList.add("full"); slots.children[step].className = "on"; step++;
      if (step < L.n) { ask(); return; }
      busy = true; down = false; can.classList.remove("pour"); mark(); msg.textContent = L.n > 1 ? "أحسنت! أزهرت كلها" : "أحسنت! كبرت الزهرة";
      s.querySelectorAll(".stars span")[round].className = "on"; confetti(s);
      later(900, function () { play("good"); });
      later(3000, function () { if (++round < 2) start(); else { done[li] = 1; try { localStorage.setItem("zad_flower_done", JSON.stringify(done)); } catch (er) {} cert(li); } });
    }
    function start() {
      step = 0; wrong = 0; busy = false; down = false; badPot = null;
      pots.forEach(function (p) { p.remove(); }); pots = []; slots.innerHTML = "";
      var colors = shuffle([0, 1, 2]), petals = shuffle(PETALS.slice());
      for (var i = 0; i < L.n; i++) {
        var p = document.createElement("div"), c = colors[i]; p.className = "pot"; p.dataset.c = c; p.dataset.i = i;
        p.innerHTML = L.mode === "color" ? potSvg(C[c][1], C[c][2], C[c][1], c === 2 ? "#F97316" : "#FFC93C") : potSvg("#D9713C", "#C45F2C", petals[i]);
        G.appendChild(p); pots.push(p); p.dataset.g = 0; grow(p, 0); slots.appendChild(document.createElement("span")).textContent = "✿";
      }
      order = shuffle(pots.map(function (p, i) { return i; }));
      layout(); ask();
    }
    function at(e) { var r = G.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function end() { down = false; badPot = null; can.classList.remove("pour"); }
    G.onpointerdown = function (e) { if (busy) return; down = true; try { G.setPointerCapture(e.pointerId); } catch (er) {} var p = at(e); moveCan(p[0], p[1]); can.classList.add("pour"); };
    G.onpointermove = function (e) { if (down) { var p = at(e); moveCan(p[0], p[1]); } };
    G.onpointerup = end; G.onpointercancel = end;
    window.onresize = function () { if (G.isConnected) layout(); };
    start(); raf = requestAnimationFrame(frame);
  }
  function cert(li) {
    var s = show('<section class="scr cert"><div class="paper"><img src="' + A.success + '" alt="بومة زاد"><small>منصة زاد التعليمية</small><h1>شهادة اسقِ الزهرة</h1><p>تُمنح إلى</p><h2></h2><p>تقديرًا للعناية بالزهور في المستوى ' + (li + 1) + '</p><div class="stars"><span class="on">★★★</span></div><time></time></div><p class="hint">الشهادة والاسم يبقيان على هذا الجهاز. صوّر الشاشة للاحتفاظ بها.</p><div class="two"><button class="big next">' + (li < 2 ? "المستوى التالي" : "العب من جديد") + '</button><button class="big alt">المستويات</button></div></section>');
    s.querySelector("h2").textContent = name || "بطل زاد";
    try { s.querySelector("time").textContent = new Date().toLocaleDateString("ar-OM-u-nu-latn"); } catch (e) {}
    confetti(s);
    s.querySelector(".next").onclick = function () { level(li < 2 ? li + 1 : 0); };
    s.querySelector(".alt").onclick = home;
  }
  home();
};
