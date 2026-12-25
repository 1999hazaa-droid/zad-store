/* «اصطد السمك»: يصطاد الطفل السمك بترتيب الأرقام، باللمس أو بسحب الصنارة. لا صوت جهاز: تسجيلات المنصة فقط. */
window.ZadFish = function (root, A) {
  "use strict";
  var LV = [{ n: 3, sway: 0, sec: 3, hint: true, t: "سهل", d: "من 1 إلى 3" }, { n: 5, sway: .5, sec: 3, hint: true, t: "وسط", d: "من 1 إلى 5" }, { n: 5, sway: 1, sec: 1.7, hint: false, t: "أقوى", d: "سمك أسرع" }];
  var COLORS = ["#EF4444", "#F97316", "#FACC15", "#22C55E", "#8B5CF6", "#EC4899"];
  var run = 0, name = "", done = {}, cur = null;
  try { name = localStorage.getItem("zad_child_name") || ""; done = JSON.parse(localStorage.getItem("zad_fish_done") || "{}"); } catch (e) {}
  function speed() { return window.ZAD_SPEED || 1; }
  function later(ms, f) { var r = run; setTimeout(function () { if (r === run) f(); }, ms * speed()); }
  function play(k) { if (cur) cur.pause(); var a = new Audio(A[k]); cur = a; var p = a.play(); if (p) p.catch(function () {}); }
  function show(html) { run++; root.innerHTML = html; return root.firstChild; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fishSvg(c) { return '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M90 40 118 14v52z" fill="' + c + '"/><ellipse cx="52" cy="40" rx="46" ry="28" fill="' + c + '"/><path d="M38 15q16-16 32 0z" fill="' + c + '"/><ellipse cx="54" cy="48" rx="30" ry="13" fill="#fff" opacity=".28"/><circle cx="26" cy="33" r="7.5" fill="#fff"/><circle cx="24" cy="33" r="3.8" fill="#1b0753"/></svg>'; }
  function confetti(s) {
    var c = ["#5427D5", "#FFC93C", "#FF7A59", "#22B45E", "#E0457B"];
    for (var i = 0; i < 40; i++) { var e = document.createElement("i"); e.className = "cf"; e.style.cssText = "left:" + Math.random() * 100 + "%;background:" + c[i % 5] + ";animation-duration:" + (1.4 + Math.random()) + "s"; s.appendChild(e); (function (x) { setTimeout(function () { x.remove(); }, 2600); })(e); }
  }
  function home() {
    var s = show('<section class="scr home center"><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><h1>اصطد السمك</h1><input id="nm" maxlength="20" placeholder="اسم الطفل" aria-label="اسم الطفل"><p class="hint">الاسم يبقى على هذا الجهاز فقط. اختر المستوى:</p><div class="lv">' +
      LV.map(function (l, i) { return '<button data-l="' + i + '"' + (done[i] ? ' class="done"' : "") + "><b>" + (i + 1) + "</b><span>" + l.t + "</span><small>" + l.d + "</small></button>"; }).join("") + "</div></section>");
    var inp = s.querySelector("#nm"); inp.value = name;
    inp.oninput = function () { name = inp.value.trim(); try { localStorage.setItem("zad_child_name", name); } catch (e) {} };
    [].forEach.call(s.querySelectorAll(".lv button"), function (b) { b.onclick = function () { level(+b.dataset.l); }; });
  }
  function level(li) {
    var L = LV[li], round = 0, next = 1, wrong = 0;
    var s = show('<section class="scr play"><header><button class="ic back" aria-label="رجوع">➜</button><div class="who"><b>المستوى ' + (li + 1) + '</b><div class="stars"><span>★</span><span>★</span></div></div><img class="buddy" src="' + A.face + '" alt=""></header><p class="msg" role="status"></p><div class="slots"></div><div class="pond"></div><nav><button class="tool hear"><i>🔊</i>ما الرقم التالي؟</button></nav></section>');
    var pond = s.querySelector(".pond"), msg = s.querySelector(".msg"), slots = s.querySelector(".slots"), fish = [], line, hook, down = false, busy = false;
    s.querySelector(".back").onclick = function () { if (cur) cur.pause(); home(); };
    s.querySelector(".hear").onclick = function () { if (next <= L.n) { play("n" + next); mark(); } };
    function mark() { fish.forEach(function (f) { f.classList.toggle("hint", +f.dataset.n === next && (L.hint || wrong > 1)); }); }
    function ask(sound) { msg.textContent = next === 1 ? "اصطد السمك بالترتيب. ابدأ بـ 1" : "الآن اصطد " + next; if (sound) play("n" + next); mark(); }
    function layout() {
      var W = pond.clientWidth, H = pond.clientHeight, cols = W > H * 1.25 ? 3 : 2, count = L.n, rows = Math.ceil(count / cols);
      if (count === 3 && cols === 2) { cols = 1; rows = 3; }
      var cw = W / cols, ch = H / rows, w = Math.min(cw * (L.sway ? .72 : .85), ch * .85 * 1.5, 230), h = w / 1.5, dx = Math.max(0, (cw - w) / 2 - 6) * L.sway;
      fish.forEach(function (f) {
        var c = +f.dataset.cell;
        f.style.width = w + "px"; f.style.height = h + "px"; f.style.left = (c % cols) * cw + (cw - w) / 2 + "px"; f.style.top = Math.floor(c / cols) * ch + (ch - h) / 2 + "px";
        f.style.setProperty("--dx", dx + "px"); f.style.setProperty("--n", Math.max(20, h * .34) + "px");
      });
    }
    function start() {
      next = 1; wrong = 0; busy = false;
      slots.innerHTML = ""; for (var i = 1; i <= L.n; i++) slots.appendChild(document.createElement("span")).textContent = i;
      pond.innerHTML = '<svg class="rod" aria-hidden="true"><line></line><path></path></svg>'; line = pond.querySelector("line"); hook = pond.querySelector("path");
      var cells = shuffle([0, 1, 2, 3, 4, 5].slice(0, L.n === 3 ? 3 : 6)).slice(0, L.n), colors = shuffle(COLORS.slice());
      fish = [];
      for (var n = 1; n <= L.n; n++) {
        var b = document.createElement("button"); b.className = "fish" + (Math.random() < .5 ? " flip" : ""); b.dataset.n = n; b.dataset.cell = cells[n - 1];
        b.setAttribute("aria-label", "سمكة " + n); b.style.setProperty("--t", L.sec * (.85 + Math.random() * .3) + "s"); b.style.animationDelay = -Math.random() * 2 + "s";
        b.innerHTML = fishSvg(colors[n - 1]) + "<b>" + n + "</b>"; pond.appendChild(b); fish.push(b);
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
        slots.children[next - 1].className = "on"; play("n" + next); next++;
        if (next <= L.n) { ask(false); return; }
        busy = true; msg.textContent = "أحسنت! اصطدتها كلها بالترتيب"; s.querySelectorAll(".stars span")[round].className = "on"; confetti(s);
        later(1100, function () { play("good"); });
        later(3000, function () { if (++round < 2) start(); else { done[li] = 1; try { localStorage.setItem("zad_fish_done", JSON.stringify(done)); } catch (er) {} cert(li); } });
      } else {
        wrong++; hit.classList.remove("no"); void hit.offsetWidth; hit.classList.add("no"); play("retry"); msg.textContent = "ليست هذه. ابحث عن " + next;
        later(550, function () { hit.classList.remove("no"); }); mark();
      }
    };
    window.onresize = function () { if (pond.isConnected) layout(); };
    start();
  }
  function cert(li) {
    var s = show('<section class="scr cert"><div class="paper"><img src="' + A.success + '" alt="بومة زاد"><small>منصة زاد التعليمية</small><h1>شهادة اصطد السمك</h1><p>تُمنح إلى</p><h2></h2><p>تقديرًا لترتيب الأرقام في المستوى ' + (li + 1) + '</p><div class="stars"><span class="on">★★★</span></div><time></time></div><p class="hint">الشهادة والاسم يبقيان على هذا الجهاز. صوّر الشاشة للاحتفاظ بها.</p><div class="two"><button class="big next">' + (li < 2 ? "المستوى التالي" : "العب من جديد") + '</button><button class="big alt">المستويات</button></div></section>');
    s.querySelector("h2").textContent = name || "بطل زاد";
    try { s.querySelector("time").textContent = new Date().toLocaleDateString("ar-OM-u-nu-latn"); } catch (e) {}
    confetti(s);
    s.querySelector(".next").onclick = function () { level(li < 2 ? li + 1 : 0); };
    s.querySelector(".alt").onclick = home;
  }
  home();
};
