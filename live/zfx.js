/* احتفال الإجابة في تحدي زاد المباشر — نموذج تجربة، لا يعمل إلا بالرابط ?zfx=1 (أو ?zfx=demo).
   للطالب وحده، وبعد أن يرسل الخادم النتيجة (reveal). لا يغيّر النقاط ولا الترتيب ولا التزامن. */
(function () {
  "use strict";
  var LIVE = false, flag = "";
  try {
    var m = /[?&]zfx=(0|1|demo)(?![a-z0-9])/.exec(location.search);
    if (m) sessionStorage.setItem("zfx", m[1]);
    flag = sessionStorage.getItem("zfx") || "";
  } catch (e) { flag = (/[?&]zfx=(1|demo)/.exec(location.search) || [])[1] || ""; }
  if (!LIVE && flag !== "1" && flag !== "demo") return;

  var MUTE = "zc-mute", muted = false;
  try { muted = localStorage.getItem(MUTE) === "1"; } catch (e) { /* */ }
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* */ }

  /* ——— الأصوات: نغمات مولّدة في المتصفح + تسجيلات هالة الموجودة (لا صوت جهاز ولا توليد جديد) ——— */
  var AC = window.AudioContext || window.webkitAudioContext, ac = null, voice = new Audio(), opened = false, later = 0;
  var SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
  function unlock() {
    try { if (AC) { ac = ac || new AC(); if (ac.state !== "running") ac.resume(); } } catch (e) { /* */ }
    if (opened) return;
    try { voice.src = SILENT; var p = voice.play(); if (p) p.then(function () { opened = true; }, function () { /* */ }); } catch (e) { /* */ }
  }
  ["touchend", "pointerup", "click", "keydown"].forEach(function (n) { document.addEventListener(n, unlock, { capture: true, passive: true }); });
  var TUNES = [
    [[523, 0], [659, 0.09], [784, 0.18], [1047, 0.28]],
    [[784, 0], [784, 0.12], [1047, 0.24], [1319, 0.36]],
    [[659, 0], [880, 0.1], [1109, 0.2], [880, 0.3], [1319, 0.4]]
  ];
  function tune(notes) {
    if (muted || !ac || ac.state !== "running") return;
    notes.forEach(function (n) {
      var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n[1];
      o.type = "triangle"; o.frequency.value = n[0];
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.34);
    });
  }
  function hala(hash) {
    if (muted || !window.ATHR_SUPABASE_URL) return;
    try { voice.src = window.ATHR_SUPABASE_URL + "/storage/v1/object/public/wiam/" + hash + ".mp3"; var p = voice.play(); if (p) p.catch(function () { /* تبقى النغمة والعبارة */ }); } catch (e) { /* */ }
  }
  function quiet() { clearTimeout(later); try { voice.pause(); } catch (e) { /* */ } }

  /* العبارة المكتوبة، ومعها تسجيل هالة الأقرب لها */
  var GOOD = [
    ["أحسنت! إجابة رائعة!", "4ec602281b2adaa8d4fe0c3f"],
    ["ممتاز يا بطل!", "ef1317a354948f42fd17c91d"],
    ["رائع! واصل", "62907b689bd6ee0590d901dd"],
    ["برافو! إجابة صحيحة", "5a946ea2577a8ee8b3595f50"],
    ["جميل جداً!", "2bfc7b3d65f86ce27192083f"]
  ];
  var SOFT = [["لا بأس، أنت تتعلم!", "8bc94af55fdabd26ae70fd5e"], ["حاول مرة أخرى في السؤال القادم", "98ca38a0dcb7fe97840bcdfc"]];
  var seq = { g: Math.floor(Math.random() * 5), s: 0, t: 0 };

  var css = document.createElement("style");
  css.textContent =
    ".zfx-mute{min-width:48px;min-height:44px;border:2px solid #AA84E6;border-radius:14px;background:#fff;font-size:1.2rem;cursor:pointer;padding:0 8px}" +
    ".zfx-pop{position:fixed;inset:0;z-index:30;pointer-events:none;display:flex;align-items:center;justify-content:center;animation:zfx-out 2.3s ease forwards}" +
    ".zfx-card{position:relative;text-align:center;background:#fff;border:4px solid #FFC700;border-radius:28px;box-shadow:0 14px 40px #2A115755;padding:10px 18px 14px;max-width:min(86vw,360px);animation:zfx-in .45s cubic-bezier(.2,1.6,.4,1)}" +
    ".zfx-card img{display:block;margin:0 auto;width:clamp(120px,30vh,210px);height:auto;animation:zfx-jump .6s ease-in-out .25s 3}" +
    ".zfx-card b{display:block;font:900 clamp(1.2rem,5.4vw,1.6rem)/1.4 Cairo,system-ui,sans-serif;color:#4B1E91}" +
    ".zfx-star{position:absolute;left:50%;top:50%;width:22px;height:22px;pointer-events:none;background:#FFC700;clip-path:polygon(50% 0,62% 36%,100% 38%,70% 61%,81% 98%,50% 76%,19% 98%,30% 61%,0 38%,38% 36%);animation:zfx-fly 1.1s ease-out forwards}" +
    ".zfx-star.v{background:#AA84E6}.zfx-star.w{background:#fff;filter:drop-shadow(0 0 3px #FFC700)}" +
    ".opt.right.zfx-hit{overflow:visible;z-index:2;animation:zfx-glow .7s ease-in-out 3}" +
    ".owl.zfx-hop{animation:zfx-jump .6s ease-in-out 3}.owl.zfx-sway{animation:zfx-sway 1.2s ease-in-out 2}" +
    "@keyframes zfx-in{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}" +
    "@keyframes zfx-out{0%,80%{opacity:1}100%{opacity:0;visibility:hidden}}" +
    "@keyframes zfx-jump{40%{transform:translateY(-16px) rotate(-4deg)}70%{transform:translateY(0) scale(1.04,.96)}}" +
    "@keyframes zfx-sway{25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}" +
    "@keyframes zfx-glow{50%{box-shadow:0 0 0 7px #FFC700,0 0 26px 10px #FFC70099;transform:scale(1.05)}}" +
    "@keyframes zfx-fly{0%{transform:translate(-50%,-50%) scale(.3);opacity:1}100%{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(1.1) rotate(200deg);opacity:0}}" +
    "@media(orientation:landscape) and (max-height:500px){.zfx-card img{width:110px}}" +
    "@media(prefers-reduced-motion:reduce){.zfx-pop,.zfx-card,.zfx-card img,.owl.zfx-hop,.owl.zfx-sway,.opt.zfx-hit{animation:none}.zfx-star{display:none}}";
  document.head.appendChild(css);

  function stars(box, n, r) {
    for (var i = 0; i < n; i++) {
      var s = document.createElement("i"), a = Math.PI * 2 * i / n + Math.random() * 0.5, d = r * (0.7 + Math.random() * 0.5);
      s.className = "zfx-star" + (i % 3 === 1 ? " v" : i % 3 === 2 ? " w" : ""); s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--x", Math.cos(a) * d + "px"); s.style.setProperty("--y", Math.sin(a) * d + "px"); s.style.animationDelay = Math.random() * 0.25 + "s";
      box.appendChild(s);
    }
  }
  function clear() { var p = document.querySelector(".zfx-pop"); if (p) p.remove(); quiet(); }
  function good(text) {
    var pop = document.createElement("div"); pop.className = "zfx-pop"; pop.setAttribute("aria-hidden", "true");
    pop.innerHTML = '<div class="zfx-card"><img src="../images/owl/owl-success.webp" alt=""><b></b></div>';
    pop.querySelector("b").textContent = text;
    document.body.appendChild(pop); stars(pop.firstChild, 16, 190);
    setTimeout(function () { pop.remove(); }, 2400);
  }
  function muteButton(app) {
    var top = app.querySelector(".top") || app.querySelector(".brand");
    if (!top || app.querySelector(".zfx-mute")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "zfx-mute";
    function paint() { b.textContent = muted ? "🔇" : "🔊"; b.setAttribute("aria-label", muted ? "تشغيل الأصوات" : "كتم الأصوات"); b.setAttribute("aria-pressed", String(muted)); }
    b.onclick = function () { muted = !muted; try { localStorage.setItem(MUTE, muted ? "1" : "0"); } catch (e) { /* */ } if (muted) quiet(); paint(); };
    paint(); top.appendChild(b);
  }

  /* تُستدعى من play.js بعد رسم الشاشة. fresh: أول رسم لهذه المرحلة، فلا يتكرر الاحتفال */
  var shown = null;
  function render(app, s, fresh) {
    muteButton(app);
    if (s.status !== "reveal") { if (shown) { shown = null; clear(); } return; }
    if (s.my_choice == null) return;
    var ok = s.my_choice === s.answer, key = s.cur;
    if (fresh || !shown || shown.key !== key) {
      clear();
      var list = ok ? GOOD : SOFT, k = ok ? "g" : "s", pick = list[seq[k]++ % list.length];
      shown = { key: key, ok: ok, text: pick[0] };
      if (ok) { tune(TUNES[seq.t++ % TUNES.length]); good(pick[0]); later = setTimeout(function () { hala(pick[1]); }, 750); }
      else hala(pick[1]);
    }
    /* إعادة الرسم أثناء النتيجة تُبقي العبارة دون إعادة الصوت */
    var h = app.querySelector("h2"), owl = app.querySelector("img.owl"), right = app.querySelector(".opt.right");
    if (h) h.textContent = shown.text;
    if (owl) owl.classList.add(ok ? "zfx-hop" : "zfx-sway");
    if (ok && right) { right.classList.add("zfx-hit"); stars(right, 8, 74); }
  }

  /* تجربة على جهاز واحد (?zfx=demo): سؤال ثابت بلا غرفة ولا خادم */
  function demo(app, playView) {
    var C = window.ZC, n = 0;
    var q = { q: "ما لون الموزة؟", choices: [{ t: "أخضر" }, { t: "أصفر" }, { t: "أحمر" }, { t: "أزرق" }] };
    function head() { return C.brand + '<div class="top"><span class="chip">تجربة</span><span class="chip">⭐ ' + (n * 100) + "</span></div>"; }
    function ask() {
      playView(); clear(); shown = null;
      app.innerHTML = head() + '<div class="card qcard enter">' + C.question(q) + "</div>" + C.options(q, {}) + "<p><small>أصفر = إجابة صحيحة، وغيرها خاطئة</small></p>";
      muteButton(app);
      app.querySelectorAll(".opt").forEach(function (b) {
        b.onclick = function () {
          var mine = +b.dataset.k, ok = mine === 1; if (ok) n++;
          app.innerHTML = head() + '<img class="owl" src="../images/owl/owl-' + (ok ? "success" : "encouraging") + '.webp" alt="بومة زاد"><h2></h2>' +
            C.options(q, { answer: 1, mine: mine, off: true }) + '<button type="button" class="btn gold big" id="nx">مرة أخرى</button>';
          render(app, { status: "reveal", cur: Math.random(), my_choice: mine, answer: 1 }, true);
          app.querySelector("#nx").onclick = ask;
        };
      });
    }
    ask();
  }

  window.ZFX = { render: render, demo: flag === "demo" ? demo : null };
})();
