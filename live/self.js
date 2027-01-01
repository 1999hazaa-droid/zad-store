/* التحدي الذاتي بموعد نهائي: كل طالب يحل في وقته. النقاط والإجابات من الخادم فقط. */
window.ZCSELF = (function () {
  "use strict";
  var C = window.ZC, HOST = "zc-self-host", KID = "zc-self-kid", KEEP = 864e5, timer = 0;
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };
  var when = function (t) { return new Date(t).toLocaleString("ar-OM", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }); };
  /* التذاكر تبقى على الجهاز حتى يوم بعد الموعد النهائي (مثل الأسماء على الخادم) */
  function list(key) {
    try { return (JSON.parse(localStorage.getItem(key)) || []).filter(function (x) { return x.token && Date.parse(x.deadline) + KEEP > Date.now(); }); } catch (e) { return []; }
  }
  function save(key, v) {
    var l = list(key).filter(function (x) { return x.token !== v.token && (key === HOST || x.code !== v.code); });
    l.unshift(v);
    try { localStorage.setItem(key, JSON.stringify(l.slice(0, 20))); } catch (e) { /* */ }
  }
  function links() {
    var l = list(KID);
    return l.length ? '<div class="card"><p>تحدياتي</p>' + l.map(function (x) { return '<p><a class="btn light mini" href="./?code=' + encodeURIComponent(x.code) + '">📅 ' + C.esc(x.title || "تحدٍّ") + "</a></p>"; }).join("") + "</div>" : "";
  }
  function kid(code) { return list(KID).filter(function (x) { return x.code === code; })[0] || null; }

  /* ——— الطالب ——— */
  function play(o) {
    var app = o.app, sb = o.sb, token = o.token;
    var $ = function (s) { return app.querySelector(s); };
    function view(h) {
      app.className = document.documentElement.hasAttribute("data-zds3") ? "zds zds-play" : "";
      app.innerHTML = C.brand + h; window.scrollTo(0, 0);
    }
    function owl(n) { return '<img class="owl" src="../images/owl/owl-' + n + '.webp" alt="بومة زاد">'; }
    var home = '<p><a class="btn light mini" href="./">خروج</a></p>';
    function top(s, score) { return '<div class="top"><span class="chip">' + C.esc(C.name(s.me)) + '</span><span class="chip">⭐ ' + score + "</span></div>"; }
    async function next() {
      var r = await sb.rpc("zc_self_state", { p_token: token });
      if (r.error) { view(owl("waiting") + '<p class="err">تعذّر الاتصال</p><button class="btn gold" id="again">حاول مرة أخرى</button>'); $("#again").onclick = next; return; }
      var s = r.data;
      if (s.error) return view(owl("encouraging") + "<h2>هذا التحدي لم يعد متاحاً</h2>" + home);
      save(KID, { code: s.code, token: token, deadline: s.deadline, title: s.title });
      if (s.status === "ended") {
        view(owl("success") + "<h1>" + (s.rank === 1 ? "أنت البطل!" : "أحسنتم جميعًا!") + "</h1>" + C.podium(s.top) + '<div class="card">' + C.board(s.top, 40) + "</div>" +
          '<p class="rank">' + C.esc(C.name(s.me)) + " : ⭐ " + s.me.score + "، مركزك " + s.rank + "</p>" + home);
        C.confetti(); return;
      }
      if (s.status === "done") {
        view(owl("success") + "<h1>أنهيت التحدي 🎉</h1><div class='card panel'><p>إجاباتك الصحيحة: " + AR(s.correct) + " من " + AR(s.total) + "</p><p class='name'>⭐ " + s.me.score + "</p></div>" +
          "<p>تظهر لوحة النتائج بعد الموعد النهائي:<br><b>" + C.esc(when(s.deadline)) + "</b></p>" + home);
        C.confetti(); return;
      }
      var head = top(s, s.me.score) + C.dots(s.done, s.total) + '<p class="count">سؤال ' + (s.done + 1) + " من " + s.total + "</p>";
      view(head + '<div class="card qcard enter">' + C.question(s.question) + "</div>" + C.options(s.question, {}) + "<p class='err' id='e' role='alert'></p><p><small>ينتهي: " + C.esc(when(s.deadline)) + "</small></p>");
      async function submit(k, undo) {
          var a = await sb.rpc("zc_self_answer", { p_token: token, p_idx: s.idx, p_choice: k });
          if (a.error) { undo(); $("#e").textContent = "لم تصل الإجابة، اضغط مرة أخرى"; return; }
          var d = a.data;
          if (d.error) return next();
          view(top(s, d.score) + owl(d.correct ? "success" : "encouraging") + "<h2>" + (d.correct ? "أحسنت!" : "حاول في السؤال القادم") + "</h2>" +
            '<div class="pts pop">+' + d.points + '</div><p class="rank">مجموع نقاطك ⭐ ' + d.score + "</p>" + C.options(s.question, { answer: d.answer, mine: k, off: true }) +
            (d.why ? '<p class="card why">' + C.esc(d.why) + "</p>" : "") + '<button class="btn gold big" id="nx">التالي</button>');
          if (d.correct) C.confetti();
          $("#nx").onclick = next;
      }
      if (window.ZT.typed(s.question)) window.ZT.bind(app, s.question, s.idx, submit);
      else app.querySelectorAll(".opt").forEach(function (b) {
        b.onclick = function () {
          app.querySelectorAll(".opt").forEach(function (x) { x.disabled = true; });
          b.classList.add("mine");
          submit(+b.dataset.k, function () { app.querySelectorAll(".opt").forEach(function (x) { x.disabled = false; x.classList.remove("mine"); }); });
        };
      });
    }
    next();
  }

  /* ——— منشئ المسابقة ——— */
  function host(o) {
    var app = o.app, sb = o.sb, token = o.token, mine = ++timer;
    var $ = function (s) { return app.querySelector(s); };
    async function load() {
      var r = await sb.rpc("zc_self_host", { p_token: token });
      if (mine !== timer) return;
      app.className = document.documentElement.hasAttribute("data-zds") ? "zds zds-play" : "";
      if (r.error || r.data.error) {
        app.innerHTML = C.brand + "<p>تعذّر تحميل التحدي</p><button class='btn gold' id='again'>حاول مرة أخرى</button> <button class='btn light' id='back'>رجوع</button>";
        $("#again").onclick = load; $("#back").onclick = leave; return;
      }
      var s = r.data, url = location.href.replace(/host\.html.*$/, "");
      var done = s.players.filter(function (p) { return p.done >= s.total; }).length;
      var y = window.scrollY;
      app.innerHTML = C.brand + "<h2 dir='auto'>" + C.esc(s.title || "تحدٍّ ذاتي") + "</h2>" +
        (s.ended ? "<p><b>انتهى التحدي</b></p>" : "<p>رمز التحدي</p><div class='bigcode'>" + C.esc(s.code) + "</div><p><button type='button' class='btn gold' id='share'>📤 شارك رابط التحدي</button></p><p>ينتهي: <b>" + C.esc(when(s.deadline)) + "</b></p>") +
        "<p>أنهى " + AR(done) + " من " + AR(s.players.length) + "</p>" + (s.ended && s.players.length ? C.podium(s.players) : "") +
        (s.players.length ? '<div class="card"><ol class="list">' + s.players.map(function (p, i) {
          var marks = s.questions.map(function (q, k) { var m = p.marks[k]; return m === true ? "✅" : m === false ? "❌" : "▫️"; }).join("");
          return "<li><b>" + (i + 1) + '</b><span class="grow" dir="auto">' + C.esc(C.name(p)) + "<br><small>" + marks + "</small></span><small>" + AR(p.correct) + " من " + AR(s.total) + "</small><b>" + p.score + "</b></li>";
        }).join("") + "</ol></div>" : '<p class="pulse">بانتظار المشاركين…</p>') +
        "<p><small>تبقى الأسماء والنتائج حتى يوم بعد الموعد</small></p><p class='err' id='e' role='alert'></p><button type='button' class='btn light' id='ref'>↻ تحديث</button> <button type='button' class='btn light' id='back'>مسابقة جديدة</button>";
      window.scrollTo(0, y);
      $("#ref").onclick = load; $("#back").onclick = leave;
      if ($("#share")) $("#share").onclick = async function () {
        var link = url + "?code=" + s.code, text = "تحدي زاد: ادخل بالرمز " + s.code + " قبل " + when(s.deadline);
        try { if (navigator.share) await navigator.share({ text: text, url: link }); else { await navigator.clipboard.writeText(text + "\n" + link); $("#e").textContent = "نُسخ الرابط والرمز"; } }
        catch (e) { if (e.name !== "AbortError") $("#e").textContent = "تعذّرت المشاركة، اقرأ الرمز للمشاركين"; }
      };
      if (!s.ended) setTimeout(function () { if (mine === timer && !document.hidden && $("#ref")) load(); }, 20000);
    }
    function leave() { timer++; o.back(); }
    load();
  }

  return { play: play, host: host, links: links, kid: kid, mine: function () { return list(HOST); }, saveHost: function (t, d, title) { save(HOST, { token: t, deadline: d, title: title }); }, when: when };
})();
