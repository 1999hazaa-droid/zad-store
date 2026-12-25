/* «المزرعة»: يلمس الطفل الحيوان فيتحرك ويصدر صوته. تسجيلات المنصة فقط، دون صوت جهاز. */
window.ZadFarm = function (root, A) {
  "use strict";
  var AN = { cow: "البقرة", sheep: "الخروف", horse: "الحصان", rooster: "الديك", hen: "الدجاجة", duck: "البطة", cat: "القطة", dog: "الكلب" };
  var KEYS = Object.keys(AN);
  var LV = [{ t: "سهل", d: "المس واسمع", n: 4, rounds: 2 }, { t: "وسط", d: "من صاحب الصوت؟", n: 4, rounds: 4 }, { t: "أقوى", d: "صوتان بالترتيب", n: 6, rounds: 3 }];
  var run = 0, name = "", done = {}, au = new Audio(), ended = null;
  try { name = localStorage.getItem("zad_child_name") || ""; done = JSON.parse(localStorage.getItem("zad_farm_done") || "{}"); } catch (e) {}
  function speed() { return window.ZAD_SPEED || 1; }
  function later(ms, f) { var r = run; setTimeout(function () { if (r === run) f(); }, ms * speed()); }
  /* مشغّل واحد حتى يسمح الآيفون بتشغيل الأصوات المتتالية بعد أول لمسة */
  function seq(list) {
    var r = run, i = 0, id = (au.zid = (au.zid || 0) + 1);
    function next() {
      if (r !== run || id !== au.zid || i >= list.length) return;
      var it = list[i++], moved = false;
      function go() { if (moved) return; moved = true; au.onended = null; later(160, next); }
      if (it.f) it.f();
      au.onended = go; au.src = A[it.k]; var p = au.play(); if (p) p.catch(function () {});
      later(2600, go);
    }
    next();
  }
  function quiet() { au.zid = (au.zid || 0) + 1; au.onended = null; au.pause(); }
  function show(html) { run++; quiet(); root.innerHTML = html; return root.firstChild; }
  function pick(a, n) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a.slice(0, n); }
  function confetti(s) {
    var c = ["#5427D5", "#FFC93C", "#FF7A59", "#22B45E", "#E0457B"];
    for (var i = 0; i < 40; i++) { var e = document.createElement("i"); e.className = "cf"; e.style.cssText = "left:" + Math.random() * 100 + "%;background:" + c[i % 5] + ";animation-duration:" + (1.4 + Math.random()) + "s"; s.appendChild(e); (function (x) { setTimeout(function () { x.remove(); }, 2600); })(e); }
  }
  function home() {
    var s = show('<section class="scr home center"><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><h1>المزرعة</h1><input id="nm" maxlength="20" placeholder="اسم الطفل" aria-label="اسم الطفل"><p class="hint">الاسم يبقى على هذا الجهاز فقط. اختر المستوى:</p><div class="lv">' +
      LV.map(function (l, i) { return '<button data-l="' + i + '"' + (done[i] ? ' class="done"' : "") + "><b>" + (i + 1) + "</b><span>" + l.t + "</span><small>" + l.d + "</small></button>"; }).join("") + "</div></section>");
    var inp = s.querySelector("#nm"); inp.value = name;
    inp.oninput = function () { name = inp.value.trim(); try { localStorage.setItem("zad_child_name", name); } catch (e) {} };
    [].forEach.call(s.querySelectorAll(".lv button"), function (b) { b.onclick = function () { level(+b.dataset.l); }; });
  }
  function level(li) {
    var L = LV[li], round = 0, stars = "";
    for (var k = 0; k < L.rounds; k++) stars += "<span>★</span>";
    var s = show('<section class="scr play"><header><button class="ic back" aria-label="رجوع">➜</button><div class="who"><b>المستوى ' + (li + 1) + '</b><div class="stars">' + stars + '</div></div><img class="buddy" src="' + A.face + '" alt=""></header><p class="msg" role="status"></p><div class="scene" style="--c:2;--r:' + L.n / 2 + ';--lc:' + L.n + ';--lr:1"></div>' + (li ? '<nav><button class="tool hear"><i>🔊</i>اسمع مرة أخرى</button></nav>' : "") + "</section>");
    var sc = s.querySelector(".scene"), msg = s.querySelector(".msg"), els = {}, ask = [], step = 0, wrong = 0, busy = false, heard = {}, last = null;
    s.querySelector(".back").onclick = home;
    function move(a) { var el = els[a]; if (!el) return; el.classList.remove("say"); void el.offsetWidth; el.classList.add("say"); }
    function voice(a) { return { k: "s_" + a, f: function () { move(a); } }; }
    /* في السؤال يُسمع الصوت دون أن يتحرك صاحبه */
    function playAsk(intro) { var list = ask.map(function (a) { return { k: "s_" + a }; }); if (intro) list.unshift({ k: "who" }); sc.dataset.ask = ask.join(","); seq(list); }
    function start() {
      var keys = pick(KEYS, L.n); step = 0; wrong = 0; busy = false; heard = {}; els = {};
      sc.innerHTML = "";
      keys.forEach(function (a, i) {
        var b = document.createElement("button"); b.className = "an m" + (i % 3); b.dataset.a = a; b.setAttribute("aria-label", AN[a]);
        b.innerHTML = '<img src="' + A["i_" + a] + '" alt="" draggable="false"><span class="nt">🎵</span>';
        b.onclick = function () { touch(a, b); }; sc.appendChild(b); els[a] = b;
      });
      if (li === 0) { msg.textContent = "المس كل حيوان واسمع صوته"; seq([{ k: "farm" }]); return; }
      var others = keys.filter(function (a) { return a !== last; });
      ask = pick(others, li === 1 ? 1 : 2); last = ask[0];
      msg.textContent = li === 1 ? "من صاحب هذا الصوت؟" : "اسمع الصوتين، ثم المسهما بالترتيب";
      playAsk(round === 0 && li === 1);
    }
    function win(text) {
      busy = true; msg.textContent = text; s.querySelectorAll(".stars span")[round].className = "on"; confetti(s);
      later(2100, function () { seq([{ k: "good" }]); });
      later(4000, function () { if (++round < L.rounds) start(); else { done[li] = 1; try { localStorage.setItem("zad_farm_done", JSON.stringify(done)); } catch (er) {} cert(li); } });
    }
    function touch(a, b) {
      if (busy) return;
      if (li === 0) {
        heard[a] = 1; b.classList.add("ok"); msg.textContent = AN[a]; seq([voice(a), { k: "nm_" + a }]);
        if (Object.keys(heard).length === L.n) win("أحسنت! تعرّفت على حيوانات المزرعة");
        return;
      }
      if (b.classList.contains("ok")) return;
      if (a === ask[step]) {
        wrong = 0; b.classList.remove("hint"); b.classList.add("ok"); step++; seq([voice(a), { k: "nm_" + a }]);
        if (step === ask.length) win("أحسنت! إنه " + (ask.length > 1 ? "الترتيب الصحيح" : AN[a])); else msg.textContent = "صحيح! والآن الثاني";
      } else {
        wrong++; b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); msg.textContent = "ليس هذا. اسمع وجرّب مرة أخرى";
        seq([{ k: "retry" }].concat(ask.slice(step).map(function (x) { return { k: "s_" + x }; })));
        if (wrong > 1) els[ask[step]].classList.add("hint");
        later(550, function () { b.classList.remove("no"); });
      }
    }
    var hear = s.querySelector(".hear"); if (hear) hear.onclick = function () { if (!busy) playAsk(false); };
    start();
  }
  function cert(li) {
    var s = show('<section class="scr cert"><div class="paper"><img src="' + A.success + '" alt="بومة زاد"><small>منصة زاد التعليمية</small><h1>شهادة المزرعة</h1><p>تُمنح إلى</p><h2></h2><p>تقديرًا لمعرفة أصوات الحيوانات في المستوى ' + (li + 1) + '</p><div class="stars"><span class="on">★★★</span></div><time></time></div><p class="hint">الشهادة والاسم يبقيان على هذا الجهاز. صوّر الشاشة للاحتفاظ بها.</p><div class="two"><button class="big next">' + (li < 2 ? "المستوى التالي" : "العب من جديد") + '</button><button class="big alt">المستويات</button></div></section>');
    s.querySelector("h2").textContent = name || "بطل زاد";
    try { s.querySelector("time").textContent = new Date().toLocaleDateString("ar-OM-u-nu-latn"); } catch (e) {}
    confetti(s);
    s.querySelector(".next").onclick = function () { level(li < 2 ? li + 1 : 0); };
    s.querySelector(".alt").onclick = home;
  }
  home();
};
