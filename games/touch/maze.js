/* «المتاهة»: يسحب الطفل الكرة بإصبعه إلى النجمة. لا صوت جهاز: تسجيلات المنصة فقط. */
window.ZadMaze = function (root, A) {
  "use strict";
  var LV = [{ n: 3, t: "سهل", d: "متاهة صغيرة" }, { n: 4, t: "وسط", d: "طريق أطول" }, { n: 5, t: "أقوى", d: "متاهة كبيرة" }];
  var RN = 3, run = 0, name = "", done = {}, cur = null;
  try { name = localStorage.getItem("zad_child_name") || ""; done = JSON.parse(localStorage.getItem("zad_maze_done") || "{}"); } catch (e) {}
  function speed() { return window.ZAD_SPEED || 1; }
  function later(ms, f) { var r = run; setTimeout(function () { if (r === run) f(); }, ms * speed()); }
  function play(k) { if (cur) cur.pause(); var a = new Audio(A[k]); cur = a; var p = a.play(); if (p) p.catch(function () {}); }
  function show(html) { run++; root.innerHTML = html; return root.firstChild; }
  function gen(n) {
    var W = [], seen = { 0: 1 }, st = [0], D = [[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]];
    for (var i = 0; i < n * n; i++) W.push([1, 1, 1, 1]);
    while (st.length) {
      var c = st[st.length - 1], x = c % n, y = c / n | 0;
      var nb = D.map(function (d) { return [x + d[0], y + d[1], d[2], d[3]]; }).filter(function (q) { return q[0] >= 0 && q[1] >= 0 && q[0] < n && q[1] < n && !seen[q[1] * n + q[0]]; });
      if (!nb.length) { st.pop(); continue; }
      var q = nb[Math.random() * nb.length | 0], to = q[1] * n + q[0];
      W[c][q[2]] = 0; W[to][q[3]] = 0; seen[to] = 1; st.push(to);
    }
    return W;
  }
  function path(W, n, from, to) {
    var prev = {}, q = [from], step = [-n, 1, n, -1]; prev[from] = -1;
    while (q.length) {
      var a = q.shift(); if (a === to) break;
      for (var d = 0; d < 4; d++) { var b = a + step[d]; if (!W[a][d] && prev[b] === undefined) { prev[b] = a; q.push(b); } }
    }
    var out = []; for (var c = to; c !== from; c = prev[c]) out.unshift(c);
    return out;
  }
  function confetti(s) {
    var c = ["#5427D5", "#FFC93C", "#FF7A59", "#22B45E", "#E0457B"];
    for (var i = 0; i < 40; i++) { var e = document.createElement("i"); e.className = "cf"; e.style.cssText = "left:" + Math.random() * 100 + "%;background:" + c[i % 5] + ";animation-duration:" + (1.4 + Math.random()) + "s"; s.appendChild(e); (function (x) { setTimeout(function () { x.remove(); }, 2600); })(e); }
  }
  function home() {
    var s = show('<section class="scr home center"><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><h1>المتاهة</h1><input id="nm" maxlength="20" placeholder="اسم الطفل" aria-label="اسم الطفل"><p class="hint">الاسم يبقى على هذا الجهاز فقط. اختر المستوى:</p><div class="lv">' +
      LV.map(function (l, i) { return '<button data-l="' + i + '"' + (done[i] ? ' class="done"' : "") + "><b>" + (i + 1) + "</b><span>" + l.t + "</span><small>" + l.d + "</small></button>"; }).join("") + "</div></section>");
    var inp = s.querySelector("#nm"); inp.value = name;
    inp.oninput = function () { name = inp.value.trim(); try { localStorage.setItem("zad_child_name", name); } catch (e) {} };
    [].forEach.call(s.querySelectorAll(".lv button"), function (b) { b.onclick = function () { level(+b.dataset.l); }; });
  }
  function level(li) {
    var n = LV[li].n, round = 0;
    var s = show('<section class="scr play"><header><button class="ic back" aria-label="رجوع">➜</button><div class="who"><b>المستوى ' + (li + 1) + '</b><div class="stars"><span>★</span><span>★</span><span>★</span></div></div><img class="buddy" src="' + A.face + '" alt=""></header><p class="msg" role="status"></p><div class="board"><div class="mz"></div></div></section>');
    var board = s.querySelector(".board"), mz = s.querySelector(".mz"), msg = s.querySelector(".msg");
    var W, at, goal = n * n - 1, cells, ball, star, size, down = false, busy = false, bumps = 0, lastBump = -1;
    s.querySelector(".back").onclick = function () { if (cur) cur.pause(); home(); };
    function place(el, c) { el.style.transform = "translate(" + (c % n) * size + "px," + (c / n | 0) * size + "px)"; }
    function layout() {
      size = Math.floor(Math.min(board.clientWidth - 14, board.clientHeight - 18, 620) / n);
      mz.style.width = mz.style.height = size * n + "px";
      cells.forEach(function (el, c) { el.style.left = (c % n) * size + "px"; el.style.top = (c / n | 0) * size + "px"; el.style.width = el.style.height = size + "px"; });
      ball.style.width = ball.style.height = size + "px"; place(ball, at);
      star.style.width = star.style.height = size * .76 + "px"; star.style.left = (n - 1) * size + size * .12 + "px"; star.style.top = (n - 1) * size + size * .12 + "px";
    }
    function start() {
      W = gen(n); at = 0; bumps = 0; busy = false; down = false; lastBump = -1; mz.classList.remove("win");
      mz.innerHTML = ""; cells = W.map(function (w, c) {
        var el = document.createElement("div"); el.className = "cell" + (c ? "" : " vis"); el.dataset.w = w.join("");
        /* الجدار الخارجي هو إطار اللوحة، لذا تُرسم الجدران الداخلية فقط */
        el.style.borderWidth = [c >= n && w[0], c % n < n - 1 && w[1], c < n * (n - 1) && w[2], c % n > 0 && w[3]].map(function (v) { return v ? "3px" : "0"; }).join(" ");
        mz.appendChild(el); return el;
      });
      star = document.createElement("img"); star.className = "star"; star.src = A.star; star.alt = "النجمة"; star.draggable = false; mz.appendChild(star);
      ball = document.createElement("div"); ball.className = "ball"; ball.dataset.c = 0; ball.innerHTML = "<i></i>"; ball.style.transition = "none"; mz.appendChild(ball);
      msg.textContent = "اسحب الكرة إلى النجمة"; layout(); ball.offsetWidth; ball.style.transition = "";
    }
    function go(c) {
      at = c; ball.dataset.c = c; place(ball, c); cells[c].classList.add("vis");
      cells.forEach(function (el) { el.classList.remove("hint"); }); bumps = 0; lastBump = -1;
      if (c !== goal) return;
      busy = true; down = false; mz.classList.add("win"); msg.textContent = "أحسنت! وصلت إلى النجمة"; s.querySelectorAll(".stars span")[round].className = "on"; confetti(s);
      later(700, function () { play("good"); });
      later(2400, function () { if (++round < RN) start(); else { done[li] = 1; try { localStorage.setItem("zad_maze_done", JSON.stringify(done)); } catch (er) {} cert(li); } });
    }
    /* الكرة تتبع الإصبع في الممرات المفتوحة فقط، ولا تقفز فوق الجدران */
    function follow(e) {
      if (busy) return;
      var r = mz.getBoundingClientRect(), x = Math.floor((e.clientX - r.left - 5) / size), y = Math.floor((e.clientY - r.top - 5) / size);
      if (x < 0 || y < 0 || x >= n || y >= n) return;
      var c = y * n + x; if (c === at) { lastBump = -1; return; }
      var p = path(W, n, at, c);
      if (p.length <= 3) { p.forEach(function (q) { if (!busy) go(q); }); return; }
      var near = Math.abs(x - at % n) + Math.abs(y - (at / n | 0)) === 1;
      if (near && c !== lastBump) {
        lastBump = c; bumps++; ball.classList.remove("no"); void ball.offsetWidth; ball.classList.add("no"); play("retry"); msg.textContent = "هنا جدار. جرّب طريقًا آخر";
        if (bumps > 1) cells[path(W, n, at, goal)[0]].classList.add("hint");
      }
    }
    board.onpointerdown = function (e) { down = true; lastBump = -1; try { board.setPointerCapture(e.pointerId); } catch (er) {} follow(e); };
    board.onpointermove = function (e) { if (down) follow(e); };
    board.onpointerup = board.onpointercancel = function () { down = false; };
    window.onresize = function () { if (mz.isConnected) layout(); };
    start();
  }
  function cert(li) {
    var s = show('<section class="scr cert"><div class="paper"><img src="' + A.success + '" alt="بومة زاد"><small>منصة زاد التعليمية</small><h1>شهادة المتاهة</h1><p>تُمنح إلى</p><h2></h2><p>تقديرًا لإيجاد الطريق في المستوى ' + (li + 1) + '</p><div class="stars"><span class="on">★★★</span></div><time></time></div><p class="hint">الشهادة والاسم يبقيان على هذا الجهاز. صوّر الشاشة للاحتفاظ بها.</p><div class="two"><button class="big next">' + (li < 2 ? "المستوى التالي" : "العب من جديد") + '</button><button class="big alt">المستويات</button></div></section>');
    s.querySelector("h2").textContent = name || "بطل زاد";
    try { s.querySelector("time").textContent = new Date().toLocaleDateString("ar-OM-u-nu-latn"); } catch (e) {}
    confetti(s);
    s.querySelector(".next").onclick = function () { level(li < 2 ? li + 1 : 0); };
    s.querySelector(".alt").onclick = home;
  }
  home();
};
