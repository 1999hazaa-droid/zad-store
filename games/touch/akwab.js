/* «أين اختبأ؟» أكواب زاد تتبدل أماكنها أمام الطفل. لا صوت جهاز: تسجيلات المنصة فقط. */
window.ZadAkwab = function (root, A) {
  "use strict";
  var LV = [{ n: 2, swaps: 2, ms: 900, t: "سهل", d: "كوبان" }, { n: 3, swaps: 3, ms: 750, t: "وسط", d: "٣ أكواب" }, { n: 3, swaps: 6, ms: 500, t: "أقوى", d: "٣ أكواب أسرع" }];
  var PETS = [["cat", "القطة"], ["dog", "الكلب"], ["rabbit", "الأرنب"], ["duck", "البطة"], ["frog", "الضفدع"], ["sheep", "الخروف"]];
  var COLORS = ["#5427D5", "#F59E0B", "#16A34A"];
  var run = 0, name = "", done = {};
  try { name = localStorage.getItem("zad_child_name") || ""; done = JSON.parse(localStorage.getItem("zad_akwab_done") || "{}"); } catch (e) {}
  function speed() { return window.ZAD_SPEED || 1; }
  function wait(ms) { var r = run; return new Promise(function (ok) { setTimeout(function () { if (r === run) ok(); }, ms * speed()); }); }
  var cur = null;
  function play(k) {
    if (cur) cur.pause();
    var a = new Audio(A[k]); cur = a;
    return new Promise(function (ok) { var t = setTimeout(ok, 3500 * speed()); a.onended = a.onerror = function () { clearTimeout(t); ok(); }; var p = a.play(); if (p) p.catch(function () { clearTimeout(t); ok(); }); });
  }
  function show(html) { run++; root.innerHTML = html; return root.firstChild; }
  function cup(c) { return '<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M20 8h60q6 0 7 7l9 82H4l9-82q1-7 7-7z" fill="' + c + '"/><path d="M26 14h10L27 90H17z" fill="#fff" opacity=".35"/><rect x="1" y="94" width="98" height="13" rx="6" fill="' + c + '"/><rect x="1" y="94" width="98" height="13" rx="6" fill="#000" opacity=".18"/></svg>'; }
  function confetti(s) {
    var c = ["#5427D5", "#FFC93C", "#FF7A59", "#22B45E", "#E0457B"];
    for (var i = 0; i < 40; i++) { var e = document.createElement("i"); e.className = "cf"; e.style.cssText = "left:" + Math.random() * 100 + "%;background:" + c[i % 5] + ";animation-duration:" + (1.4 + Math.random()) + "s"; s.appendChild(e); (function (x) { setTimeout(function () { x.remove(); }, 2600); })(e); }
  }
  function home() {
    var s = show('<section class="scr home center"><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><h1>أين اختبأ؟</h1><input id="nm" maxlength="20" placeholder="اسم الطفل" aria-label="اسم الطفل"><p class="hint">الاسم يبقى على هذا الجهاز فقط. اختر المستوى:</p><div class="lv">' +
      LV.map(function (l, i) { return '<button data-l="' + i + '"' + (done[i] ? ' class="done"' : "") + "><b>" + (i + 1) + "</b><span>" + l.t + "</span><small>" + l.d + "</small></button>"; }).join("") + "</div></section>");
    var inp = s.querySelector("#nm"); inp.value = name;
    inp.oninput = function () { name = inp.value.trim(); try { localStorage.setItem("zad_child_name", name); } catch (e) {} };
    [].forEach.call(s.querySelectorAll(".lv button"), function (b) { b.onclick = function () { level(+b.dataset.l); }; });
  }
  function level(li) {
    var L = LV[li], round = 0, stars = 0, pets = PETS.slice().sort(function () { return Math.random() - .5; });
    var s = show('<section class="scr play"><header><button class="ic back" aria-label="رجوع">➜</button><div class="who"><b>المستوى ' + (li + 1) + '</b><div class="stars"><span>★</span><span>★</span><span>★</span></div></div><img class="buddy" src="' + A.face + '" alt=""></header><p class="msg" role="status"></p><div class="table"></div><nav><button class="tool hear"><i>🔊</i>استمع</button><button class="tool again"><i>👀</i>أرني من جديد</button></nav></section>');
    var table = s.querySelector(".table"), msg = s.querySelector(".msg"), cups = [], slots = [], target, pet, open = false, last = "cup";
    function say(t, k) { msg.textContent = t; last = k || last; return k ? play(k) : Promise.resolve(); }
    s.querySelector(".back").onclick = function () { if (cur) cur.pause(); home(); };
    s.querySelector(".hear").onclick = function () { play(last); };
    s.querySelector(".again").onclick = function () { if (open) { run++; start(); } };
    function size() {
      var W = table.clientWidth, H = table.clientHeight, w = Math.min(W / L.n * .84, H * .5, 220);
      cups.forEach(function (c) { c.style.width = w + "px"; c.style.height = w * 1.1 + "px"; });
      place(0);
    }
    function x(slot) { var W = table.clientWidth, c = cups[0].offsetWidth; return W / L.n * slot + (W / L.n - c) / 2; }
    function place(ms) { slots.forEach(function (c, i) { c.style.transition = "transform " + ms + "ms ease-in-out"; c.style.transform = "translate(" + x(i) + "px,0)"; }); }
    function lift(c, up) { c.classList.toggle("up", up); }
    function ready(v) { open = v; table.classList.toggle("ready", v); s.querySelector(".again").disabled = !v; }
    async function start() {
      ready(false);
      cups.forEach(function (c) { lift(c, false); });
      pet = pets[round % pets.length];
      table.innerHTML = ""; cups = []; slots = [];
      for (var i = 0; i < L.n; i++) {
        var b = document.createElement("button"); b.className = "cup"; b.setAttribute("aria-label", "كوب");
        b.innerHTML = '<img class="pet" alt="" src="' + A["p" + pet[0]] + '"><span class="shell">' + cup(COLORS[i]) + "</span>";
        b.onclick = pick; table.appendChild(b); cups.push(b); slots.push(b);
      }
      target = cups[Math.floor(Math.random() * L.n)];
      cups.forEach(function (c) { if (c !== target) c.querySelector(".pet").remove(); });
      size();
      await wait(250); lift(target, true);
      await say("راقب " + pet[1] + " جيدًا", "cup"); await wait(700);
      lift(target, false); play("pop"); await wait(700);
      msg.textContent = "الأكواب تتحرك…";
      var prev = "";
      for (var k = 0; k < L.swaps; k++) {
        var a, c2;
        do { a = Math.floor(Math.random() * L.n); c2 = Math.floor(Math.random() * L.n); } while (a === c2 || (L.n > 2 && [a, c2].sort().join() === prev));
        /* أول تبديلين يحرّكان الكوب الذي تحته الصديق حتى يتغيّر مكانه */
        if (k === 0) { a = slots.indexOf(target); c2 = (a + 1 + Math.floor(Math.random() * (L.n - 1))) % L.n; }
        prev = [a, c2].sort().join();
        var A1 = slots[a], B1 = slots[c2]; slots[a] = B1; slots[c2] = A1;
        A1.classList.add("front"); B1.classList.add("behind");
        place(L.ms * speed()); await wait(L.ms + 120);
        A1.classList.remove("front"); B1.classList.remove("behind");
      }
      ready(true); say("أين اختبأ " + pet[1] + "؟", "cupf");
    }
    async function pick(e) {
      if (!open) return;
      var c = e.currentTarget; ready(false); lift(c, true);
      if (c === target) {
        stars++; s.querySelectorAll(".stars span")[stars - 1].className = "on"; s.classList.add("win"); confetti(s);
        msg.textContent = "أحسنت! وجدت " + pet[1];
        await play("s" + pet[0]); await play("good"); await wait(500);
        s.classList.remove("win");
        if (++round < 3) start(); else { done[li] = 1; try { localStorage.setItem("zad_akwab_done", JSON.stringify(done)); } catch (er) {} cert(li); }
      } else {
        msg.textContent = "ليس هنا. انظر أين كان";
        await play("boing"); await wait(300); lift(target, true);
        await play("retry"); await wait(900); start();
      }
    }
    window.ZAD_ANS = function () { return { target: cups.indexOf(target), slot: slots.indexOf(target), ready: open, round: round, order: slots.map(function (c) { return cups.indexOf(c); }) }; };
    window.onresize = function () { if (cups.length && table.isConnected) size(); };
    start();
  }
  function cert(li) {
    var s = show('<section class="scr cert"><div class="paper"><img src="' + A.success + '" alt="بومة زاد"><small>منصة زاد التعليمية</small><h1>شهادة أين اختبأ؟</h1><p>تُمنح إلى</p><h2></h2><p>تقديرًا للانتباه القوي في المستوى ' + (li + 1) + '</p><div class="stars"><span class="on">★★★</span></div><time></time></div><p class="hint">الشهادة والاسم يبقيان على هذا الجهاز. صوّر الشاشة للاحتفاظ بها.</p><div class="two"><button class="big next">' + (li < 2 ? "المستوى التالي" : "العب من جديد") + '</button><button class="big alt">المستويات</button></div></section>');
    s.querySelector("h2").textContent = name || "بطل زاد";
    try { s.querySelector("time").textContent = new Date().toLocaleDateString("ar-OM-u-nu-latn"); } catch (e) {}
    confetti(s);
    s.querySelector(".next").onclick = function () { level(li < 2 ? li + 1 : 0); };
    s.querySelector(".alt").onclick = home;
  }
  home();
};
