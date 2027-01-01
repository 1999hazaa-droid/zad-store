/* احتفال الإجابة في تحدي زاد المباشر (منشور للزوار، وتجربة الجهاز الواحد ?zfx=demo). للتراجع: LIVE = false.
   للطالب وحده، وبعد أن يرسل الخادم النتيجة (reveal). لا يغيّر النقاط ولا الترتيب ولا التزامن. */
(function () {
  "use strict";
  var LIVE = true, flag = "";
  try {
    var m = /[?&]zfx=(0|1|demo)(?![a-z0-9])/.exec(location.search);
    if (m) sessionStorage.setItem("zfx", m[1]);
    flag = sessionStorage.getItem("zfx") || "";
  } catch (e) { flag = (/[?&]zfx=(1|demo)/.exec(location.search) || [])[1] || ""; }
  if (!LIVE && flag !== "1" && flag !== "demo") return;

  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* */ } }
  function sget(k) { try { return sessionStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* */ } }
  var sound = get("zc-mute", "0") !== "1", visual = get("zc-still", "0") !== "1", volume = Math.max(0, Math.min(100, +get("zc-vol", "70") || 0));
  var HOST = /host\.html/.test(location.pathname);
  /* شاشة الطالب: «ambient» تجعل الأصوات تحترم وضع الصامت في الآيفون. شاشة المضيف تبقى كما هي لأن صوت السؤال فيها */
  try { if (!HOST && navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) { /* */ }

  /* ——— الأصوات كلها عبر Web Audio: نغمات مولّدة + تسجيلات هالة الموجودة (لا صوت جهاز ولا توليد جديد).
     مسار واحد يعني: مستوى صوت يعمل على الآيفون، ولا صوتان فوق بعض ——— */
  var AC = window.AudioContext || window.webkitAudioContext, ac = null, master = null, live = [], turn = 0, buffers = {};
  function unlock() {
    try {
      if (!AC) return;
      if (!ac) { ac = new AC(); master = ac.createGain(); master.gain.value = volume / 100; master.connect(ac.destination); }
      if (ac.state !== "running") ac.resume();
    } catch (e) { /* */ }
  }
  ["touchend", "pointerup", "click", "keydown"].forEach(function (n) { document.addEventListener(n, unlock, { capture: true, passive: true }); });
  function quiet() { turn++; live.forEach(function (n) { try { n.stop(); } catch (e) { /* */ } }); live = []; }
  function clip(hash) {
    if (!buffers[hash]) buffers[hash] = fetch(window.ATHR_SUPABASE_URL + "/storage/v1/object/public/wiam/" + hash + ".mp3")
      .then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (ok, no) { var p = ac.decodeAudioData(b, ok, no); if (p) p.catch(no); }); })
      .catch(function () { delete buffers[hash]; return null; }); /* تبقى النغمة والعبارة */
    return buffers[hash];
  }
  /* notes: [[تردد, بداية, طول, قوة]] ثم تسجيل هالة إن وُجد بعد آخر نغمة */
  function play(notes, hash, wave) {
    quiet();
    if (!sound || !ac || ac.state === "closed") return;
    var mine = turn, end = 0;
    notes.forEach(function (n) {
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n[1], len = n[2] || 0.3;
      o.type = wave || "triangle"; o.frequency.value = n[0];
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(n[3] || 0.22, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.02); live.push(o);
      end = Math.max(end, n[1] + len);
    });
    if (!hash || !window.ATHR_SUPABASE_URL) return;
    var at = ac.currentTime + end;
    clip(hash).then(function (buf) {
      if (!buf || mine !== turn || !sound) return;
      var src = ac.createBufferSource(); src.buffer = buf; src.connect(master); src.start(Math.max(at, ac.currentTime)); live.push(src);
    });
  }
  var TUNES = [
    [[523, 0], [659, 0.09], [784, 0.18], [1047, 0.28]],
    [[784, 0], [784, 0.12], [1047, 0.24], [1319, 0.36]],
    [[659, 0], [880, 0.1], [1109, 0.2], [880, 0.3], [1319, 0.4]]
  ];
  var SOFTLY = [[523, 0, 0.3, 0.12], [440, 0.18, 0.4, 0.1]];      /* إجابة خاطئة: هادئ، بلا صفارة */
  var START = [[659, 0, 0.14, 0.14], [988, 0.13, 0.24, 0.14]];     /* بدء السؤال */
  var TIMEUP = [[784, 0, 0.2, 0.14], [659, 0.2, 0.2, 0.14], [523, 0.4, 0.4, 0.14]];
  var FANFARE = [[523, 0, 0.18], [523, 0.16, 0.14], [523, 0.3, 0.14], [698, 0.44, 0.4], [880, 0.84, 0.3], [1047, 1.12, 0.7]];

  /* العبارة المكتوبة، ومعها تسجيل هالة إن كان يناسبها */
  var GOOD = [
    ["أحسنت يا بطل!", "efcac63a98bf1e032cbd7148"],
    ["رائع جدًا!", "62907b689bd6ee0590d901dd"],
    ["زاد فخورة بك!", "5a946ea2577a8ee8b3595f50"],
    ["إجابة عبقرية!", "2bfc7b3d65f86ce27192083f"],
    ["ممتاز، واصل التقدم!", "ef1317a354948f42fd17c91d"]
  ];
  var SOFT = [["لا بأس، حاول مرة أخرى!", "e03312d924c283714e0dcf1b"], ["أنت تتعلم، استمر!", ""], ["اقتربت من الإجابة الصحيحة!", ""]];
  var MOVES = ["jump", "fly", "dance"];

  var css = document.createElement("style");
  css.textContent =
    ".zfx-set{min-width:48px;min-height:44px;border:2px solid #FFC700;border-radius:14px;background:#fff;font-size:1.2rem;cursor:pointer;padding:0 8px}" +
    ".zfx-panel{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;background:#fff;border:3px solid #FFC700;border-radius:18px;padding:8px;margin:8px auto;max-width:420px}" +
    ".zfx-panel button{min-height:44px;border:2px solid #AA84E6;border-radius:12px;background:#fff;color:#2A1157;font:700 1rem Cairo,system-ui,sans-serif;padding:0 12px;cursor:pointer}" +
    ".zfx-panel button[aria-pressed=true]{background:#FFC700;border-color:#FFC700}" +
    ".zfx-panel label{display:flex;gap:8px;align-items:center;min-height:44px;font-weight:700;color:#4B1E91;width:100%;justify-content:center}.zfx-panel input{width:55%;min-height:44px;accent-color:#FFC700}" +
    ".zfx-wrap{position:relative;width:max-content;max-width:100%;margin:0 auto}.zfx-wrap img{display:block}" +
    ".zfx-streak{display:table;margin:4px auto!important;padding:4px 16px;border-radius:999px;background:#FFC700;color:#2A1157;font-weight:900}" +
    ".zfx-grow{animation:zfx-grow .7s ease-out}" +
    "@keyframes zfx-grow{0%{transform:scale(.6)}60%{transform:scale(1.12)}100%{transform:none}}" +
    ".zfx-jump{animation:zfx-jump .6s ease-in-out .2s 3}.zfx-fly{animation:zfx-up 1.6s ease-in-out .2s}.zfx-dance{animation:zfx-sway .6s ease-in-out .2s 3}" +
    ".owl.zfx-sway{animation:zfx-sway 1.2s ease-in-out 2}" +
    ".zfx-star{position:absolute;left:50%;top:50%;width:22px;height:22px;pointer-events:none;background:#FFC700;clip-path:polygon(50% 0,62% 36%,100% 38%,70% 61%,81% 98%,50% 76%,19% 98%,30% 61%,0 38%,38% 36%);animation:zfx-burst 1.1s ease-out forwards}" +
    ".zfx-star.v{background:#AA84E6}.zfx-star.w{background:#fff;filter:drop-shadow(0 0 3px #FFC700)}" +
    ".opt.right.zfx-hit{overflow:visible;z-index:2;animation:zfx-glow .7s ease-in-out 3}" +
    "html.zfx-still .confetti{display:none}" +
    "html,body{overflow-x:hidden}@supports(overflow:clip){html,body{overflow-x:clip}}" +
    "@keyframes zfx-jump{40%{transform:translateY(-16px) rotate(-4deg)}70%{transform:translateY(0) scale(1.04,.96)}}" +
    "@keyframes zfx-up{30%{transform:translate(-40px,-30px) rotate(-9deg)}60%{transform:translate(40px,-38px) rotate(9deg)}}" +
    "@keyframes zfx-sway{25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}" +
    "@keyframes zfx-glow{50%{box-shadow:0 0 0 7px #FFC700,0 0 26px 10px #FFC70099;transform:scale(1.05)}}" +
    "@keyframes zfx-burst{0%{transform:translate(-50%,-50%) scale(.3);opacity:1}100%{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(1.1) rotate(200deg);opacity:0}}" +
    "@media(prefers-reduced-motion:reduce){.owl,.opt.zfx-hit,.zfx-grow{animation:none!important}.zfx-star{display:none}}";
  document.head.appendChild(css);
  function still() { document.documentElement.classList.toggle("zfx-still", !visual); }
  still();

  function stars(box, n, r) {
    for (var i = 0; i < n; i++) {
      var s = document.createElement("i"), a = Math.PI * 2 * i / n + Math.random() * 0.5, d = r * (0.7 + Math.random() * 0.5);
      s.className = "zfx-star" + (i % 3 === 1 ? " v" : i % 3 === 2 ? " w" : ""); s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--x", Math.cos(a) * d + "px"); s.style.setProperty("--y", Math.sin(a) * d + "px"); s.style.animationDelay = Math.random() * 0.25 + "s";
      box.appendChild(s);
      /* تُزال بعد انتهاء حركتها: بقاؤها يوسّع الزر أو الصفحة */
      setTimeout(s.remove.bind(s), 1600);
    }
  }
  /* لا بطاقة ولا نافذة فوق الشاشة (طلب المالك): البومة التي في الصفحة هي التي تحتفل، والنجوم حولها */
  function cheer(owl, move, burst) {
    if (!owl || !visual) return;
    var box = owl.parentNode;
    if (box.className !== "zfx-wrap") { box = document.createElement("div"); box.className = "zfx-wrap"; owl.parentNode.insertBefore(box, owl); box.appendChild(owl); }
    owl.classList.add("zfx-" + move);
    if (burst) { stars(box, 16, 120); if (window.scrollTo) window.scrollTo(0, 0); }
  }
  function line(after, text, isNew) {
    if (!after || !text) return;
    var el = document.createElement("p"); el.className = "zfx-streak" + (isNew && visual ? " zfx-grow" : ""); el.textContent = text; after.parentNode.insertBefore(el, after.nextSibling);
  }

  /* زر واحد يفتح ثلاثة إعدادات: الأصوات، الحركات، مستوى الصوت. تُحفظ على الجهاز */
  var open = false;
  function settings(app) {
    var top = app.querySelector(".top") || app.querySelector(".brand");
    if (!top || app.querySelector(".zfx-set")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "zfx-set";
    var box = document.createElement("div"); box.className = "zfx-panel";
    box.innerHTML = '<button type="button" data-z="s">🔊 الأصوات</button><button type="button" data-z="v">✨ الحركات</button><label>مستوى الصوت<input type="range" min="10" max="100" step="10"></label>';
    function paint() {
      b.textContent = sound ? "🔊" : "🔇"; b.setAttribute("aria-label", "إعدادات الأصوات والحركات"); b.setAttribute("aria-expanded", String(open));
      box.hidden = !open; box.style.display = open ? "" : "none";
      box.querySelector("[data-z=s]").setAttribute("aria-pressed", String(sound));
      box.querySelector("[data-z=v]").setAttribute("aria-pressed", String(visual));
      box.querySelector("input").value = volume;
    }
    b.onclick = function () { open = !open; paint(); };
    box.querySelector("[data-z=s]").onclick = function () { sound = !sound; set("zc-mute", sound ? "0" : "1"); if (!sound) quiet(); paint(); };
    box.querySelector("[data-z=v]").onclick = function () { visual = !visual; set("zc-still", visual ? "0" : "1"); still(); if (!visual) { app.querySelectorAll(".zfx-star").forEach(function (x) { x.remove(); }); } paint(); };
    box.querySelector("input").onchange = function () { volume = +this.value; set("zc-vol", String(volume)); if (master) master.gain.value = volume / 100; play([[880, 0, 0.25]]); };
    paint(); top.appendChild(b); top.parentNode.insertBefore(box, top.nextSibling);
  }

  function token() {
    try { return String((JSON.parse(HOST ? localStorage.getItem("zc-own") : sessionStorage.getItem("zc-play")) || {}).token || ""); } catch (e) { return ""; }
  }
  /* هل هذه المرحلة جديدة؟ تُحفظ في اللسان حتى لا يتكرر الاحتفال بعد انقطاع أو تحديث */
  var last = "";
  function enter(s) {
    var key = token().slice(0, 8) + "|" + s.status + "|" + s.cur;
    if (key === last) return false;
    last = key; quiet();
    if (sget("zfx-done") === key) return false;
    sset("zfx-done", key); return true;
  }
  /* سلسلة الإجابات الصحيحة: على جهاز الطالب وحده، للعرض فقط ولا تدخل في النقاط. تعود إلى الصفر
     عند الخطأ أو انتهاء الوقت، أو إذا فات الجهاز سؤال (انقطاع) فلا نعرف نتيجته */
  function streak(s, ok, isNew) {
    var t = token().slice(0, 8), v = {};
    try { v = JSON.parse(sget("zfx-streak")) || {}; } catch (e) { /* */ }
    if (v.t !== t) v = { t: t, n: 0, cur: -1 };
    if (isNew) { v.n = !ok ? 0 : s.cur === v.cur + 1 ? v.n + 1 : 1; v.cur = s.cur; sset("zfx-streak", JSON.stringify(v)); }
    return v.n;
  }
  function count(n) {
    var d = String(n).replace(/\d/g, function (c) { return "٠١٢٣٤٥٦٧٨٩"[c]; });
    return n === 2 ? "إجابتان صحيحتان متتاليتان" : d + (n <= 10 ? " إجابات صحيحة متتالية" : " إجابة صحيحة متتالية");
  }
  function seed() { var t = token(); return t ? t.charCodeAt(t.length - 1) : 0; }

  /* شاشة الطالب: تُستدعى من play.js بعد رسمها. لا ترسل شيئًا للخادم */
  function render(app, s) {
    settings(app);
    var isNew = enter(s), h = app.querySelector("h2"), owl = app.querySelector("img.owl");
    if (s.status === "question") { if (isNew && s.approved && s.my_choice == null) play(START); return; }
    if (s.status === "ended") {
      cheer(owl, "fly", isNew);
      if (isNew) play(FANFARE);
      return;
    }
    if (s.status !== "reveal" || !s.approved) return;
    if (s.my_choice == null) {
      if (h) h.textContent = "انتهى الوقت";
      if (owl) { owl.src = "../images/owl/owl-waiting.webp"; if (visual) owl.classList.add("zfx-sway"); }
      streak(s, false, isNew);
      if (isNew) play(TIMEUP);
      return;
    }
    var ok = s.my_choice === s.answer, n = streak(s, ok, isNew), i = seed() + Math.max(0, s.cur | 0);
    var list = ok ? GOOD : SOFT, pick = list[i % list.length], right = app.querySelector(".opt.right"), move = MOVES[i % MOVES.length];
    if (h) h.textContent = pick[0];
    if (ok) {
      if (n >= 3 && owl) owl.src = "../images/owl/owl-welcome.webp";
      if (n >= 2) line(h, "🔥 " + count(n), isNew);
      cheer(owl, move, isNew);
    } else if (owl && visual) owl.classList.add("zfx-sway");
    if (ok && right && visual) { right.classList.add("zfx-hit"); stars(right, 8, 74); }
    if (!isNew) return;
    if (ok) {
      play(TUNES[i % TUNES.length], pick[1]);
    } else play(SOFTLY, pick[1], "sine");
  }

  /* شاشة المضيف: صوت انتهاء السؤال، واحتفال بالفائزين في النهاية. صوت السؤال لا يُمس */
  function host(app, s) {
    settings(app);
    var isNew = enter(s);
    if (s.status === "ended" && s.players && s.players.length) cheer(app.querySelector("img.owl"), "fly", isNew);
    if (!isNew) return;
    if (s.status === "reveal") play(TIMEUP);
    if (s.status === "ended" && s.players && s.players.length) play(FANFARE);
  }

  /* تجربة على جهاز واحد (?zfx=demo): سؤال ثابت بلا غرفة ولا خادم */
  function demo(app, playView) {
    var C = window.ZC, n = 0, tries = 0;
    var q = { q: "ما لون الموزة؟", choices: [{ t: "أخضر" }, { t: "أصفر" }, { t: "أحمر" }, { t: "أزرق" }] };
    function head() { return C.brand + '<div class="top"><span class="chip">تجربة</span><span class="chip">⭐ ' + (n * 100) + "</span></div>"; }
    function ask() {
      playView(); quiet(); last = ""; open = false;
      app.innerHTML = head() + '<div class="card qcard enter">' + C.question(q) + "</div>" + C.options(q, {}) + "<p><small>أصفر = إجابة صحيحة، وغيرها خاطئة</small></p>";
      settings(app);
      app.querySelectorAll(".opt").forEach(function (b) {
        b.onclick = function () {
          var mine = +b.dataset.k, ok = mine === 1; if (ok) n++;
          app.innerHTML = head() + '<img class="owl" src="../images/owl/owl-' + (ok ? "success" : "encouraging") + '.webp" alt="بومة زاد"><h2></h2>' +
            C.options(q, { answer: 1, mine: mine, off: true }) + '<button type="button" class="btn gold big" id="nx">مرة أخرى</button>';
          sset("zfx-done", ""); render(app, { status: "reveal", approved: true, cur: tries++, my_choice: mine, answer: 1 });
          app.querySelector("#nx").onclick = ask;
        };
      });
    }
    ask();
  }

  window.ZFX = { render: render, host: host, demo: flag === "demo" ? demo : null };
})();
