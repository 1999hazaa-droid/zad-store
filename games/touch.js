/* ===== ألعاب اللمس والسحب: لعبة واحدة لكل صف (١–٤)، تطوير ألعاب موجودة بالمعرّف نفسه:
   build (رتّب الكلمة)، clock2 (ما الساعة؟ – الصف الثاني)، k6_g3money (النقود والشراء)، frac4 (الكسور – الصف الرابع).
   مخفية عن الزوار (LIVE=false): games/?ztd=1 تشغّلها في متصفح واحد، و ?ztd=0 تطفئها.
   الأسئلة من «قائمة المراجعة» التي وافق المالك على البناء بها. لا صوت جهاز، ولا توليد صوت مدفوع:
   زر 🔊 يظهر فقط إذا كان لمقطع «هلا» تسجيل مخزّن. ===== */
(function () {
"use strict";
var LIVE = false, on = LIVE;
try {
  var m = location.search.match(/[?&]ztd=([01])/);
  if (m) sessionStorage.setItem("ztd", m[1]);
  var v = sessionStorage.getItem("ztd");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]ztd=1/.test(location.search); }
if (!on) return;

/* ---------- المحتوى ---------- */
var WORD = [
  [["قلم", "270f"], ["جمل", "1f42a"], ["قمر", "1f319"], ["عنب", "1f347"], ["أسد", "1f981"], ["شجر", "1f333*3"]],
  [["باب", "1f6aa"], ["فيل", "1f418"], ["دار", "1f3e0"], ["كتاب", "1f4d6"], ["حصان", "1f434"], ["خروف", "1f411"]],
  [["مدرسة", "🏫"], ["سفينة", "1f6a2"], ["حقيبة", "1f392"], ["عصفور", "1f426"], ["تفاحة", "1f34e"], ["طائرة", "2708"]]
];
/* [الكلمات، الساعة، الدقيقة، الشرح] */
var CLOCK = [
  [["الثالثة تمامًا", 3, 0, "القصير على 3 والطويل على 12."], ["السابعة تمامًا", 7, 0, "القصير على 7 والطويل على 12."], ["التاسعة تمامًا", 9, 0, "القصير على 9 والطويل على 12."],
   ["الثانية والنصف", 2, 30, "الطويل على 6، والقصير بين 2 و3."], ["الثامنة والنصف", 8, 30, "الطويل على 6، والقصير بين 8 و9."], ["الحادية عشرة والنصف", 11, 30, "الطويل على 6، والقصير بين 11 و12."]],
  [["الرابعة والربع", 4, 15, "الربع: الطويل على 3."], ["العاشرة والربع", 10, 15, "الربع: الطويل على 3."], ["الثانية عشرة والربع", 12, 15, "الربع: الطويل على 3."],
   ["الثانية إلا ربعًا", 1, 45, "إلا ربعًا: الطويل على 9، والقصير قرب 2."], ["السابعة إلا ربعًا", 6, 45, "إلا ربعًا: الطويل على 9، والقصير قرب 7."], ["السادسة إلا ربعًا", 5, 45, "إلا ربعًا: الطويل على 9، والقصير قرب 6."]],
  [["الثالثة وخمس دقائق", 3, 5, "5 دقائق: الطويل على 1."], ["الثامنة وعشر دقائق", 8, 10, "10 دقائق: الطويل على 2."], ["الحادية عشرة وعشرين دقيقة", 11, 20, "20 دقيقة: الطويل على 4."],
   ["الثانية وخمس وثلاثين دقيقة", 2, 35, "35 دقيقة: الطويل على 7."], ["الثامنة إلا عشر دقائق", 7, 50, "50 دقيقة: الطويل على 10."], ["السادسة إلا خمس دقائق", 5, 55, "55 دقيقة: الطويل على 11."]]
];
/* [الشيء، الثمن بالبيسة، المدفوع (0 = ادفع الثمن)] */
var SHOP = [
  [["القلم", 150, 0], ["الدفتر", 300, 0], ["العصير", 200, 0], ["الممحاة", 75, 0], ["التفاحة", 125, 0], ["المسطرة", 260, 0]],
  [["القصة", 750, 0], ["علبة الألوان", 1250, 0], ["الحقيبة", 2500, 0], ["الكرة", 1600, 0], ["المقلمة", 1075, 0], ["اللعبة", 3200, 0]],
  [["الدفتر", 350, 500], ["العصير", 275, 500], ["الخبز", 600, 1000], ["اللعبة", 850, 1000], ["القصة", 1250, 2000], ["الحقيبة", 1625, 2000]]
];
/* [السؤال، عدد الشرائح المطلوب، عدد أجزاء البيتزا، الشرح] */
var mk = function (n, d) { return ["ضع " + n + "/" + d + " من البيتزا في الصحن", n, d, "المقام " + d + " عدد الأجزاء، والبسط " + n + " ما نأخذه."]; };
var eq = function (n, d, D) { var k = n * D / d; return ["البيتزا " + D + " أجزاء. ضع ما يساوي " + n + "/" + d + " منها", k, D, n + "/" + d + " = " + k + "/" + D]; };
var PIZZA = [
  [mk(1, 2), mk(1, 4), mk(3, 4), mk(1, 3), mk(2, 3), mk(5, 8)],
  [eq(1, 2, 8), eq(1, 4, 8), eq(1, 3, 6), eq(2, 3, 6), eq(3, 4, 12), eq(1, 2, 10)],
  [["اجمع 1/8 + 3/8 وضع الناتج", 4, 8, "المقام نفسه، فنجمع البسطين: 1 + 3 = 4."], ["اجمع 2/6 + 3/6 وضع الناتج", 5, 6, "المقام نفسه، فنجمع البسطين: 2 + 3 = 5."],
   ["عندك 7/8 من البيتزا، أكلت 2/8. ضع الباقي", 5, 8, "نطرح البسطين: 7 − 2 = 5."], ["بيتزا كاملة أكلنا منها 3/5. ضع الباقي", 2, 5, "الكاملة 5/5، و5 − 3 = 2."],
   ["أيهما أكبر: 2/3 أم 3/4؟ ضع الأكبر", 9, 12, "2/3 = 8/12 و3/4 = 9/12."], ["اجمع 1/2 + 1/4 وضع الناتج", 6, 8, "1/2 = 4/8 و1/4 = 2/8، فالمجموع 6/8."]]
];

var TXT = {
  build: ["اسحب الحروف إلى أماكنها لتكتب اسم الصورة.", "قل اسم الصورة ببطء، وابدأ من اليمين.", "كتبت الكلمات!"],
  clock2: ["اسحب العقرب القصير للساعة، والعقرب الطويل للدقائق.", "العقرب القصير يدل على الساعة، والطويل على الدقائق.", "ضبطت الساعة!"],
  k6_g3money: ["اسحب النقود إلى الصندوق حتى تصل إلى المبلغ المطلوب.", "الريال يساوي 1000 بيسة. ابدأ بالقطعة الأكبر.", "أنت بائع ماهر!"],
  frac4: ["اسحب شرائح البيتزا إلى الصحن لتكوّن الكسر المطلوب.", "عدّ الأجزاء كلها أولًا (المقام)، ثم خذ منها بقدر البسط.", "قسّمت البيتزا!"]
};

(window.ZEXT = window.ZEXT || []).push(function (A) {
var K = A.K, zl = A.zl;

var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (tag === "button") e.type = "button"; return e; }
/* الكسر يُكتب فوق بعضه، والعملية الحسابية من اليسار إلى اليمين */
var frac = function (n, d) { return '<span class="zfr"><b>' + n + "</b><b>" + d + "</b></span>"; };
var math = function (s) {
  return String(s).replace(/\d+(\/\d+)?( [+−=] \d+(\/\d+)?)+|\d+\/\d+/g, function (x) { return '<bdi dir="ltr">' + x.replace(/(\d+)\/(\d+)/g, function (_, n, d) { return frac(n, d); }) + "</bdi>"; });
};
var money = function (n) {
  var r = Math.floor(n / 1000), b = n % 1000, R = r === 1 ? "ريال" : r === 2 ? "ريالان" : r + " ريالات";
  return !r ? b + " بيسة" : b ? R + " و" + b + " بيسة" : R;
};

/* ---------- صوت «هلا» المخزّن فقط ---------- */
var player;
function hala(text, btn) {
  var db = A.db;
  if (!db || !db.url || !window.crypto || !crypto.subtle || text.length > 88) return;
  try { if (localStorage.getItem("hg_vmute") === "1" || localStorage.getItem("hg_mute") === "1") return; } catch (e) {}
  crypto.subtle.digest("SHA-256", new TextEncoder().encode("hala1|" + text)).then(function (buf) {
    var h = Array.prototype.slice.call(new Uint8Array(buf), 0, 12).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    var u = db.url + "/storage/v1/object/public/wiam/" + h + ".mp3";
    return fetch(u, { method: "HEAD" }).then(function (r) {
      if (!r.ok || !btn.isConnected) return;
      btn.hidden = false;
      btn.onclick = function () { player = player || new Audio(); player.src = u; var p = player.play(); p && p.catch && p.catch(function () {}); };
      btn.onclick();
    });
  }).catch(function () {});
}

/* ---------- السحب: نسخة تتبع الإصبع، واللمس بلا سحب يعمل أيضًا ---------- */
function drag(src, target, drop, tap) {
  src.style.touchAction = "none";
  src.addEventListener("pointerdown", function (e) {
    if (e.button > 0 || src.disabled) return;
    e.preventDefault();
    var x0 = e.clientX, y0 = e.clientY, ghost = null, r = src.getBoundingClientRect();
    function move(ev) {
      if (ev.pointerId !== e.pointerId) return;
      if (!ghost) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
        ghost = (src.zGhost ? src.zGhost() : src.cloneNode(true));
        ghost.classList.add("zt-ghost");
        ghost.style.width = (src.zGhost ? 0 : r.width) + "px"; ghost.style.height = (src.zGhost ? 0 : r.height) + "px";
        document.body.appendChild(ghost);
        src.classList.add("zt-lift");
      }
      ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
    }
    function up(ev) {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      src.classList.remove("zt-lift");
      if (!ghost) { if (ev.type === "pointerup") tap(); return; }
      ghost.remove();
      if (ev.type !== "pointerup") return;
      var hit = [].concat(target()).filter(function (t) {
        var b = t.getBoundingClientRect();
        return ev.clientX > b.left - 12 && ev.clientX < b.right + 12 && ev.clientY > b.top - 12 && ev.clientY < b.bottom + 12;
      })[0];
      hit && drop(hit);
    }
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  });
  src.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
}

/* ---------- محرّك الجولة: تلميح عند الخطأ الأول، وشرح عند الثاني، والنجوم من أول محاولة ---------- */
function play(t, id, lists, make) {
  /* __ztTest: مفتاح اختبار المقاسات (maint/touch_test.py) فقط */
  var test = !!zl.m, L = Math.max(1, Math.min(3, (window.__ztTest && window.__ztLevel) || zl.l || 1));
  var list = test ? mix([].concat.apply([], lists)).slice(0, 6) : mix(lists[L - 1]).slice(0, 5);
  var i = 0, first = 0, n = list.length;
  function next() {
    if (!t.isConnected) return;
    if (i >= n) return A.T(t, first, n, TXT[id][2]);
    A.X(n, i);
    t.innerHTML = '<div class="zt zt-' + id + '" dir="rtl"><div class="zt-head"><p class="zt-how">' + TXT[id][0] + '</p><button type="button" class="zt-say" aria-label="استمع للتعليمات" hidden>🔊</button><p class="zt-q" aria-live="polite"></p></div>' +
      '<div class="zt-board"></div><p class="zt-fb" aria-live="polite"></p><div class="zt-ctl"></div></div>';
    var box = t.querySelector(".zt"), fb = box.querySelector(".zt-fb"), ctl = box.querySelector(".zt-ctl"), miss = 0, done = false;
    var s = {
      board: box.querySelector(".zt-board"), ctl: ctl, level: L, test: test,
      done: function () { return done; },
      ask: function (html) { box.querySelector(".zt-q").innerHTML = html; },
      clear: function () { if (!done) { fb.className = "zt-fb"; fb.textContent = ""; } },
      right: function (why) {
        if (done) return; done = true; if (!miss) first++;
        A.snd.ok(); fb.className = "zt-fb ok"; fb.innerHTML = "<b>أحسنت!</b> " + math(why || "");
        ctl.innerHTML = "";
        var b = el("button", "zt-btn", i + 1 >= n ? "النهاية" : "التالي");
        b.onclick = function () { b.disabled = true; i++; next(); };
        ctl.appendChild(b);
      },
      wrong: function (why) {
        if (done) return; miss++; A.snd.bad();
        fb.className = "zt-fb no";
        fb.innerHTML = test ? "حاول مرة أخرى." : math(TXT[id][1]) + (miss > 1 ? ' <span class="zt-why">' + math(why) + "</span>" : "");
      },
      check: function (fn) { var b = el("button", "zt-btn", "تحقّق ✓"); b.onclick = function () { !done && fn(); }; ctl.appendChild(b); }
    };
    if (window.__ztTest) window.__ztRow = list[i];
    make(s, list[i]);
    hala(TXT[id][0], box.querySelector(".zt-say"));
    fit(box);
  }
  next();
}
/* اللعبة تملأ ما بقي من الشاشة، فلا يحتاج الطفل إلى التمرير */
function fit(box) {
  function set() {
    if (!box.isConnected) return window.removeEventListener("resize", set);
    var floor = window.innerHeight <= 500 ? 200 : 290;
    var top = box.getBoundingClientRect().top + (window.scrollY || 0);
    var h = Math.max(floor, window.innerHeight - top - 8);
    box.style.height = h + "px";
    /* ما تحت اللعبة من هوامش الصفحة يُطرح من ارتفاعها */
    var over = document.documentElement.scrollHeight - window.innerHeight;
    if (over > 0) box.style.height = Math.max(floor, h - over) + "px";
  }
  window.scrollTo(0, 0); set(); requestAnimationFrame(set); setTimeout(set, 350);
  window.addEventListener("resize", set);
}

/* ---------- ١) ركّب الكلمة ---------- */
var pic = function (c) {
  var m = c.match(/^([0-9a-f]+)(\*(\d))?$/);
  if (!m) return '<span class="zt-emo">' + c + "</span>";
  var img = '<img src="../images/zad/' + m[1] + '.webp" alt="" draggable="false">';
  return new Array((+m[3] || 1) + 1).join(img);
};
function word(s, row) {
  var letters = row[0].split(""), tiles = letters.slice();
  if (s.level === 3 || s.test) tiles.push(mix("بتدرسلمنكو".split("").filter(function (c) { return letters.indexOf(c) < 0; }))[0]);
  do { tiles = mix(tiles); } while (tiles.join("").indexOf(row[0]) === 0);
  s.ask("رتّب حروف اسم الصورة");
  s.board.innerHTML = '<div class="zt-pic' + (row[1].indexOf("*") > 0 ? " many" : "") + '">' + pic(row[1]) + '</div><div class="zt-slots"></div><div class="zt-tiles"></div>';
  var slots = s.board.querySelector(".zt-slots"), tray = s.board.querySelector(".zt-tiles");
  var spots = letters.map(function () { var x = el("button", "zt-slot"); x.setAttribute("aria-label", "خانة حرف"); slots.appendChild(x); return x; });
  function take(spot) { if (!spot.tile || s.done()) return; spot.tile.disabled = false; spot.tile.classList.remove("used"); spot.tile = null; spot.textContent = ""; s.clear(); }
  function put(tile, spot) {
    if (s.done() || !spot || tile.disabled) return;
    take(spot); spot.tile = tile; spot.textContent = tile.textContent; tile.disabled = true; tile.classList.add("used"); A.snd.pop && A.snd.pop();
    if (spots.every(function (x) { return x.tile; })) {
      if (spots.map(function (x) { return x.textContent; }).join("") === row[0]) s.right("الكلمة: " + row[0]);
      else s.wrong("أول حرف «" + letters[0] + "»، وآخر حرف «" + letters[letters.length - 1] + "».");
    }
  }
  spots.forEach(function (x) { x.onclick = function () { take(x); }; });
  tiles.forEach(function (c) {
    var b = el("button", "zt-tile", c);
    drag(b, function () { return spots; }, function (spot) { put(b, spot); }, function () { put(b, spots.filter(function (x) { return !x.tile; })[0]); });
    tray.appendChild(b);
  });
}

/* ---------- ٢) حرّك العقارب ---------- */
var NS = "http://www.w3.org/2000/svg";
function clock(s, row) {
  var h = row[1] === 12 ? 6 : 12, m = 0;
  s.ask("اضبط الساعة على <b>" + row[0] + "</b>");
  var nums = "", ticks = "";
  for (var k = 1; k <= 12; k++) { var a = k * Math.PI / 6; nums += '<text x="' + (60 + 45 * Math.sin(a)).toFixed(1) + '" y="' + (63.6 - 45 * Math.cos(a)).toFixed(1) + '">' + k + "</text>"; }
  for (var j = 0; j < 60; j += 5) ticks += '<line x1="60" y1="5" x2="60" y2="8" transform="rotate(' + j * 6 + ' 60 60)"/>';
  s.board.innerHTML = '<svg class="zt-clock" viewBox="0 0 120 120" role="img" aria-label="ساعة بعقارب تُسحب"><circle class="face" cx="60" cy="60" r="57"/><g class="ticks">' + ticks + '</g><g class="nums">' + nums + "</g>" +
    '<g class="mh" tabindex="0" role="slider" aria-label="عقرب الدقائق"><line x1="60" y1="60" x2="60" y2="24"/><circle cx="60" cy="24" r="7"/></g>' +
    '<g class="hh" tabindex="0" role="slider" aria-label="عقرب الساعات"><line x1="60" y1="60" x2="60" y2="37"/><circle cx="60" cy="37" r="7.5"/></g><circle class="pin" cx="60" cy="60" r="4"/></svg>';
  var svg = s.board.querySelector("svg"), mh = svg.querySelector(".mh"), hh = svg.querySelector(".hh");
  function draw() {
    mh.setAttribute("transform", "rotate(" + m * 6 + " 60 60)");
    hh.setAttribute("transform", "rotate(" + (h % 12 + m / 60) * 30 + " 60 60)");
    mh.setAttribute("aria-valuenow", m); hh.setAttribute("aria-valuenow", h);
  }
  var turn = function (deg) { return ((deg % 360) + 360) % 360; };
  var gap = function (a, b) { var d = Math.abs(turn(a) - turn(b)); return Math.min(d, 360 - d); };
  var held = null;
  function at(e) {
    var b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 120 - 60, y = (e.clientY - b.top) / b.height * 120 - 60;
    return { deg: turn(Math.atan2(x, -y) * 180 / Math.PI), r: Math.hypot(x, y) };
  }
  function move(p) {
    if (held === "m") m = (Math.round(p.deg / 30) % 12) * 5;
    else h = turn(Math.round((p.deg - m / 2) / 30) * 30) / 30 || 12;
    s.clear(); draw();
  }
  svg.style.touchAction = "none";
  svg.addEventListener("pointerdown", function (e) {
    if (s.done()) return;
    e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {}
    var p = at(e), dm = gap(p.deg, m * 6), dh = gap(p.deg, (h % 12 + m / 60) * 30);
    /* العقربان فوق بعض: القريب من المركز للساعات، والبعيد للدقائق */
    held = Math.abs(dm - dh) < 20 ? (p.r > 31 ? "m" : "h") : dm < dh ? "m" : "h";
    move(p);
  });
  svg.addEventListener("pointermove", function (e) { if (held && !s.done()) move(at(e)); });
  svg.addEventListener("pointerup", function () { held = null; });
  svg.addEventListener("pointercancel", function () { held = null; });
  [[mh, function (d) { m = (m + d * 5 + 60) % 60; }], [hh, function (d) { h = (h - 1 + d + 12) % 12 + 1; }]].forEach(function (x) {
    x[0].addEventListener("keydown", function (e) { if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && !s.done()) { e.preventDefault(); x[1](e.key === "ArrowRight" ? 1 : -1); draw(); } });
  });
  s.check(function () { h === row[1] && m === row[2] ? s.right(row[3]) : s.wrong(row[3]); });
  draw();
}

/* ---------- ٣) متجر البيسة والريال ---------- */
var COINS = [5, 10, 25, 50, 100, 500, 1000];
var coin = function (v) { return v >= 100 ? (v === 1000 ? "<b>1</b><small>ريال</small>" : "<b>" + v + "</b><small>بيسة</small>") : "<b>" + v + "</b><small>بيسة</small>"; };
function shop(s, row) {
  var item = row[0], price = row[1], paid = row[2], want = paid ? paid - price : price, got = [];
  s.ask(paid ? "ثمن " + item + " <b>" + money(price) + "</b>، ودفعت <b>" + money(paid) + "</b>. أعطِ الباقي" : "ثمن " + item + " <b>" + money(price) + "</b>. ادفع الثمن");
  s.board.innerHTML = '<div class="zt-wallet" dir="ltr"></div><div class="zt-drop"><div class="zt-in" dir="ltr"></div><p class="zt-sum"></p></div>';
  var wallet = s.board.querySelector(".zt-wallet"), drop = s.board.querySelector(".zt-drop"), inn = drop.querySelector(".zt-in"), sum = drop.querySelector(".zt-sum");
  var total = function () { return got.reduce(function (a, b) { return a + b; }, 0); };
  function draw() {
    inn.innerHTML = "";
    got.forEach(function (v, j) {
      var b = el("button", "zt-money m" + v, coin(v)); b.setAttribute("aria-label", "أزل " + money(v));
      b.onclick = function () { if (s.done()) return; got.splice(j, 1); s.clear(); draw(); };
      inn.appendChild(b);
    });
    sum.textContent = s.test ? (got.length ? "" : "ضع النقود هنا") : got.length ? "في الصندوق: " + money(total()) : "ضع النقود هنا";
  }
  function add(v) { if (s.done() || got.length >= 18) return; got.push(v); A.snd.pop && A.snd.pop(); s.clear(); draw(); }
  COINS.filter(function (v) { return v < 500 || price >= 500 || paid >= 1000; }).forEach(function (v) {
    var b = el("button", "zt-money m" + v, coin(v)); b.setAttribute("aria-label", money(v));
    drag(b, function () { return drop; }, function () { add(v); }, function () { add(v); });
    wallet.appendChild(b);
  });
  s.check(function () {
    var why = paid ? "الباقي = المدفوع ناقص الثمن = " + money(want) + "." : "نجمع القطع واحدة واحدة حتى " + money(want) + ".";
    total() === want ? s.right(paid ? "الباقي " + money(want) + "." : "دفعت " + money(want) + ".") : s.wrong(why);
  });
  draw();
}

/* ---------- ٤) قسّم البيتزا ---------- */
function wedge(j, d, on) {
  var a = j * 2 * Math.PI / d, b = (j + 1) * 2 * Math.PI / d, pt = function (r, x) { return (50 + r * Math.sin(x)).toFixed(2) + " " + (50 - r * Math.cos(x)).toFixed(2); };
  var arc = function (r) { return "M50 50L" + pt(r, a) + "A" + r + " " + r + " 0 0 1 " + pt(r, b) + "Z"; };
  var mid = (a + b) / 2;
  return '<g class="sl' + (on ? " on" : " off") + '" data-j="' + j + '"><path class="crust" d="' + arc(47) + '"/><path class="cheese" d="' + arc(40) + '"/><circle class="dot" cx="' + (50 + 27 * Math.sin(mid)).toFixed(1) + '" cy="' + (50 - 27 * Math.cos(mid)).toFixed(1) + '" r="' + (d > 8 ? 3 : 4.5) + '"/></g>';
}
function pizza(s, row) {
  var want = row[1], d = row[2], n = 0;
  s.ask(math(row[0]));
  s.board.innerHTML = '<div class="zt-pz"><button type="button" class="zt-pie src" aria-label="البيتزا: المس أو اسحب شريحة"></button><small>البيتزا (' + d + ' أجزاء)</small></div><div class="zt-pz"><button type="button" class="zt-pie plate" aria-label="الصحن: المس لإرجاع شريحة"></button><small class="zt-count"></small></div>';
  var src = s.board.querySelector(".src"), plate = s.board.querySelector(".plate"), count = s.board.querySelector(".zt-count");
  function svg(filled) { var h = '<svg viewBox="0 0 100 100"><circle class="pan" cx="50" cy="50" r="49"/>'; for (var j = 0; j < d; j++) h += wedge(j, d, filled(j)); return h + "</svg>"; }
  function draw() {
    src.innerHTML = svg(function (j) { return j >= n; });
    plate.innerHTML = svg(function (j) { return j < n; });
    count.textContent = s.test ? "الصحن" : "في الصحن: " + n + " من " + d;
  }
  function add() { if (s.done() || n >= d) return; n++; A.snd.pop && A.snd.pop(); s.clear(); draw(); }
  src.zGhost = function () { var g = el("div", "", '<svg viewBox="0 0 100 100">' + wedge(0, d, true) + "</svg>"); return g; };
  drag(src, function () { return plate; }, add, add);
  plate.onclick = function () { if (s.done() || !n) return; n--; s.clear(); draw(); };
  s.check(function () { n === want ? s.right(row[3]) : s.wrong(row[3]); });
  draw();
}

/* ---------- ربط كل لعبة بمعرّفها الموجود: المستويات والنجوم من نظام المنصة ---------- */
[["build", WORD, word, "اسحب الحروف وكوّن الكلمة"], ["clock2", CLOCK, clock, "حرّك العقارب"], ["k6_g3money", SHOP, shop, "متجر البيسة والريال"], ["frac4", PIZZA, pizza, "قسّم البيتزا"]].forEach(function (g) {
  var game = K.find(function (x) { return x.id === g[0]; });
  if (!game) return;
  game.s = g[3];
  var start = function (t) {
    if (!zl.done) return A.zpick(t, function () { start(t); });
    play(t, g[0], g[1], g[2]);
  };
  game.run = start;
});
});
})();
