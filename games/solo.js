/* معاينة «الطفل يلعب وحده»: games/?zsolo=1 — على لعبة «رحلة الأرقام» فقط.
   منشورة للزوار بموافقة المالك. ?zsolo=0 تعيد العرض القديم في المتصفح نفسه.
   الصوت: المقاطع المسجّلة إن وُجدت، وإلا صوت الجهاز العربي المجاني. لا توليد صوت مدفوع. */
(function () {
  "use strict";
  var LIVE = true, GAMES = { z3_numbers: 1 };
  var on = LIVE;
  try {
    var q = location.search.match(/[?&]zsolo=([01])/);
    if (q) sessionStorage.setItem("zsolo", q[1]);
    var v = sessionStorage.getItem("zsolo");
    if (v !== null) on = v === "1";
  } catch (e) { /* */ }
  if (!on) return;

  var active = false, synth = window.speechSynthesis, primed = false;
  var arVoice = function () {
    return synth.getVoices().filter(function (x) { return /^ar/i.test(x.lang); })[0];
  };
  /* آيفون وآيباد لا ينطقان إلا بعد أول لمسة */
  document.addEventListener("click", function () {
    if (primed || !synth) return;
    primed = true;
    try { var u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } catch (e) { /* */ }
  }, true);

  var relabel = function () {
    if (!active) return;
    var next = document.getElementById("nextg"), menu = document.getElementById("menu");
    var box = next && next.querySelector(".zngt");
    if (box && !box.dataset.solo) { box.dataset.solo = 1; box.innerHTML = "<b>لعبة أخرى</b>"; }
    if (menu) {
      if (next) menu.hidden = true;
      else if (!menu.dataset.solo) { menu.dataset.solo = 1; menu.textContent = "لعبة أخرى"; }
    }
  };
  new MutationObserver(relabel).observe(document.documentElement, { childList: true, subtree: true });

  /* منع التكبير بالإصبعين أو النقر المزدوج أثناء اللعب */
  document.addEventListener("gesturestart", function (e) { if (active) e.preventDefault(); }, { passive: false });

  window.zadSolo = {
    game: function (id) {
      active = !!GAMES[id];
      if (document.body) document.body.toggleAttribute("data-solo", active);
      if (!active && synth) synth.cancel();
    },
    on: function () { return active; },
    stop: function () { if (synth) synth.cancel(); },
    tts: function (text) {
      return new Promise(function (done) {
        if (!synth) return done();
        try {
          synth.cancel();
          var u = new SpeechSynthesisUtterance(text), a = arVoice();
          u.lang = a ? a.lang : "ar-SA";
          if (a) u.voice = a;
          u.rate = 0.85;
          u.onend = u.onerror = function () { done(); };
          synth.speak(u);
          setTimeout(done, 4000);
        } catch (e) { done(); }
      });
    }
  };

  var css = document.createElement("style");
  css.textContent =
    "body[data-solo], body[data-solo] *{touch-action:manipulation}" +
    "body[data-solo]{overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    "html body[data-solo] #stage{--z-snd:76px;--z-snd-ic:42px}" +
    "html body[data-solo] #stage .rep{background:#FFC93C!important;color:#35107A!important;border:3px solid #fff!important;box-shadow:0 5px 0 #D89E00!important}" +
    "body[data-solo] .gshare{display:none!important}" +
    "body[data-solo] .zstart ~ *, body[data-solo] .lvsk, body[data-solo] .lvhero small{display:none!important}" +
    "body[data-solo] .zwin .zwr, body[data-solo] .zwin .realcard, body[data-solo] .realcard, body[data-solo] .cta2{display:none!important}" +
    "body[data-solo] .zwin #again, body[data-solo] .zwin #nextg, body[data-solo] .zwin #menu:not([hidden]){min-height:76px;font-size:1.35rem;width:100%;justify-content:center}" +
    "body[data-solo] .zwin .row{flex-direction:column}";
  document.head.appendChild(css);
})();
