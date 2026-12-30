/* زاد — خمس ألعاب لعمر ٣ سنوات فقط: قطار الألوان، آثار الحيوانات، أكمل النمط، حديقة زاد، رحلة الأرقام.
   ملف مستقل يسجّل نفسه عبر window.ZEXT (يستدعيه games.js قبل الإقلاع).
   منشورة للزوار (LIVE=true)؛ ?z3=0 يطفئها في متصفح واحد.
   المراحل (١–٣) والصعوبة (١–٣) تضبطها لوحة التحكم من جدول game_meta إن وُجد. */
(function () {
"use strict";
var LIVE = true;
var on = (function () {
  try {
    var q = new URLSearchParams(location.search).get("z3");
    if (q !== null) sessionStorage.setItem("z3", q);
    var v = sessionStorage.getItem("z3");
    return LIVE ? v !== "0" : v === "1";
  } catch (e) { return LIVE; }
})();
if (!on) return;

(window.ZEXT = window.ZEXT || []).push(function (A) {
  var K = A.K, w = A.w, G = A.G, tgim = A.tgim;
  var img = function (k, cls) { return '<img class="' + (cls || "tgi") + '" src="../images/zad/' + k + '.webp" alt="" draggable="false" decoding="async">'; };
  var owl = function (n, cls) { return '<img class="z3-owl ' + (cls || "") + '" src="../images/owl/' + (cls === "big" ? "" : "sm/") + 'owl-' + n + '.webp" alt="" draggable="false">'; };
  var say = function (t) { return A.zsay(t); };
  var clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };
  var cfg = function (id) {
    var m = A.meta(id) || {};
    return { stages: clamp(m.stages || 3, 1, 3), diff: clamp(m.diff || 2, 1, 3) };
  };

  /* ===== محرّك الجولات المشترك: نقاط تقدّم، تعليمات صوتية، تشجيع بلا عقاب، حفظ موضع الطفل ===== */
  function play(t, id, rounds, msg) {
    var key = A.vt("hg_z3_" + id), n = rounds.length, i = 0;
    try { var s = JSON.parse(localStorage.getItem(key) || "0"); if (s > 0 && s < n) i = s; } catch (e) { /* */ }
    var keep = function (v) { try { v ? localStorage.setItem(key, JSON.stringify(v)) : localStorage.removeItem(key); } catch (e) { /* */ } };
    function show() {
      if (!t.isConnected) return;
      if (i >= n) { keep(0); return A.tgend(t, n, msg, 700, n); }
      A.X(n, i);
      var tries = 0, done = false, r = rounds[i];
      var solo = function () { return window.zadSolo && window.zadSolo.on(); };
      var speak = function () { return A.tgs(function () { return say(api.line); }); };
      var api = {
        line: "",
        ask: function (line) { api.line = line; A.O(speak); setTimeout(function () { t.isConnected && !done && speak(); }, 300); },
        wrong: function (b, hintEl) {
          tries++; A.tgno(b); A.snd.bad();
          if (tries >= 2 && hintEl) hintEl.classList.add("hint");
          setTimeout(function () {
            if (!t.isConnected || done) return;
            solo() ? A.tgs(function () { return say("حاول مرة أخرى"); }, function () { return say(api.line); }) : speak();
          }, 700);
        },
        right: function (b, after, wait) {
          if (done) return; done = true;
          if (b) { b.classList.remove("hint"); b.classList.add("ok"); A.tgok(t, b); A.tgboom(b); }
          A.zfx("chime"); A.snd.ok();
          var cheer = solo() ? [function () { return say(["أحسنت", "رائع", "ممتاز", "برافو"][i % 4]); }] : [];
          var q = A.tgs.apply(null, [function () { return G(200); }].concat(after || [], cheer));
          Promise.all([q, G(wait || 900)]).then(function () { if (t.isConnected) { i++; keep(i < n ? i : 0); show(); } });
        }
      };
      t.innerHTML = A.R + '<div class="tg z3 z3g-' + id.slice(3) + '"></div>';
      r(t.querySelector(".z3"), api);
    }
    show();
  }
  var opts = function (list, cls) {
    return '<div class="tg-ch n' + list.length + " " + (cls || "") + '">' + list.map(function (o, j) {
      return '<button type="button" class="tgb tg-opt ' + (o.cls || "") + '" data-j="' + j + '" aria-label="' + (o.al || "اختيار") + '">' + o.h + "</button>";
    }).join("") + "</div>";
  };
  var wire = function (root, list, api, onRight) {
    var btns = root.querySelectorAll(".tg-opt"), good = null;
    list.forEach(function (o, j) { if (o.ok) good = btns[j]; });
    btns.forEach(function (b) {
      b.onclick = function () {
        A.Ft();
        var o = list[+b.dataset.j];
        o.ok ? onRight(b, o) : api.wrong(b, good);
      };
    });
  };

  /* ===== ١) قطار الألوان: اربط العربة المطلوبة خلف القاطرة ثم أطلق القطار ===== */
  var COL = {
    red: ["#FF6B6B", "#D62839", "اربط العربة الحمراء"],
    blue: ["#5EA8FF", "#1D63D6", "اربط العربة الزرقاء"],
    yellow: ["#FFDD66", "#FFC700", "اربط العربة الصفراء"],
    green: ["#6FE08A", "#15944A", "اربط العربة الخضراء"]
  };
  function wagon(c) {
    var a = COL[c][0], b = COL[c][1], g = "z3w" + c;
    return '<svg class="z3-wg" viewBox="0 0 120 92" aria-hidden="true"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>' +
      '<rect x="0" y="58" width="120" height="7" rx="3" fill="#6A5F7E"/><rect x="6" y="18" width="108" height="48" rx="12" fill="url(#' + g + ')"/>' +
      '<rect x="2" y="9" width="116" height="14" rx="7" fill="' + b + '"/><rect x="14" y="12" width="92" height="4" rx="2" fill="#fff" opacity=".45"/>' +
      '<rect x="20" y="30" width="28" height="22" rx="7" fill="#EAF6FF"/><rect x="72" y="30" width="28" height="22" rx="7" fill="#EAF6FF"/>' +
      '<g fill="#2A1157"><circle cx="30" cy="74" r="14"/><circle cx="90" cy="74" r="14"/></g><g fill="#FFC700"><circle cx="30" cy="74" r="5.5"/><circle cx="90" cy="74" r="5.5"/></g></svg>';
  }
  function train(t) {
    var c = cfg("z3_train"), names = Object.keys(COL), rounds = [], cars = [];
    var stage = function (s) { /* متغيّرات مستقلة لكل مرحلة */
      var seq = w(names).slice(0, 3), n = clamp(2 + s + (c.diff - 2), 2, 4);
      seq.forEach(function (color, k) {
        rounds.push(function (root, api) {
          if (k === 0) cars = [];
          else while (cars.length < k) cars.push(seq[cars.length]);
          var o = w([color].concat(w(names.filter(function (x) { return x !== color; })).slice(0, n - 1))).map(function (x) { return { h: wagon(x), ok: x === color, al: "عربة", cls: "z3-car" }; });
          root.innerHTML = '<div class="z3-sky">' + owl("explaining", "tr") + '<div class="z3-rail"><div class="z3-train">' + img("1f682", "z3-loco") + cars.map(wagon).join("") + '<span class="z3-slot" style="--c:' + COL[color][1] + '"></span></div></div></div>' + opts(o, "z3-yard");
          api.ask(COL[color][2]);
          wire(root, o, api, function (b) {
            cars.push(color);
            var slot = root.querySelector(".z3-slot");
            slot.outerHTML = '<span class="z3-in">' + wagon(color) + "</span>";
            b.style.visibility = "hidden"; A.zfx("pop", 0.5);
            if (k < seq.length - 1) return api.right(null, [], 1000);
            var yard = root.querySelector(".z3-yard");
            yard.className = "z3-yard"; yard.innerHTML = '<button type="button" class="z3-go" aria-label="انطلق">' + img("1f682", "") + "</button>";
            api.ask("القطار جاهز، المس الزر لينطلق");
            var go = yard.querySelector(".z3-go");
            go.onclick = function () {
              go.onclick = null; A.Ft(); A.zfx("train", 0.8);
              root.querySelector(".z3-train").classList.add("drive");
              api.right(null, [], 2200);
            };
          });
        });
      });
    };
    for (var s = 0; s < c.stages; s++) stage(s);
    play(t, "z3_train", rounds, "انطلق قطارك الملوّن!");
  }

  /* ===== ٢) آثار الحيوانات ===== */
  var toe = function (x, y, rx, ry, r) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + (r || 0) + " " + x + " " + y + ')"/>'; };
  var PRINT = {
    duck: '<path d="M50 90 C44 78 24 56 12 30 C24 40 34 40 40 36 C42 26 46 16 50 10 C54 16 58 26 60 36 C66 40 76 40 88 30 C76 56 56 78 50 90Z"/>',
    hen: '<path d="M50 92 L50 55 M50 58 L18 30 M50 55 L50 10 M50 58 L82 30" fill="none" stroke-width="9" stroke-linecap="round" class="ln"/>',
    dog: '<path d="M50 48 C66 48 82 70 74 82 C66 92 58 78 50 78 C42 78 34 92 26 82 C18 70 34 48 50 48Z"/>' + toe(18, 46, 9, 12, -24) + toe(38, 28, 9, 13, -6) + toe(62, 28, 9, 13, 6) + toe(82, 46, 9, 12, 24),
    horse: '<path d="M22 86 C4 52 16 12 50 12 C84 12 96 52 78 86 L62 82 C74 58 72 32 50 32 C28 32 26 58 38 82Z"/>',
    elephant: '<ellipse cx="50" cy="60" rx="34" ry="30"/>' + toe(22, 26, 9, 10, -30) + toe(40, 17, 10, 11, -8) + toe(60, 17, 10, 11, 8) + toe(78, 26, 9, 10, 30)
  };
  var ANI = {
    duck: ["1f986", "البطة تسبح بقدميها في الماء"],
    hen: ["1f414", "الدجاجة تنبش الأرض بقدميها"],
    dog: ["1f436", "الكلب يجري على أربع أقدام"],
    horse: ["1f434", "الحصان يجري على حوافره القوية"],
    elephant: ["1f418", "الفيل كبير، وقدمه مستديرة"]
  };
  var print = function (k) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + PRINT[k] + "</svg>"; };
  function tracks(t) {
    var c = cfg("z3_tracks"), rounds = [];
    var plan = [["dog", "duck"], ["elephant", "horse"], ["hen", "duck", "dog", "horse"]];
    for (var s = 0; s < c.stages; s++) {
      w(plan[s]).slice(0, 2).forEach(function (k) {
        var n = clamp(2 + (s > 0 ? 1 : 0) + (c.diff - 2), 2, 4);
        rounds.push(function (root, api) {
          var o = w([k].concat(w(Object.keys(ANI).filter(function (x) { return x !== k; })).slice(0, n - 1))).map(function (x) { return { h: img(ANI[x][0]), ok: x === k, al: "حيوان" }; });
          root.innerHTML = '<div class="z3-sand">' + [0, 1, 2, 3].map(function (j) { return '<span class="z3-step s' + j + '">' + print(k) + "</span>"; }).join("") + '<span class="z3-who" hidden>' + img(ANI[k][0]) + "</span></div>" + opts(o);
          api.ask("لمن هذه الآثار؟");
          wire(root, o, api, function (b) {
            root.querySelector(".z3-who").hidden = false;
            api.right(b, [function () { A.Vt(k); return G(1200); }, function () { return say(ANI[k][1]); }], 1600);
          });
        });
      });
    }
    play(t, "z3_tracks", rounds, "عرفت أصحاب الآثار!");
  }

  /* ===== ٣) أكمل النمط: البومة تعبر النهر على أوراق الزنبق ===== */
  var PAT = ["1f33c", "1f34e", "2b50", "1f388", "1f353", "1f339"];
  function pattern(t) {
    var c = cfg("z3_pattern"), rounds = [];
    var shapes = [[[0, 1], [0, 1]], [[0, 0, 1], [0, 1, 1]], [[0, 1, 2], [0, 1, 2]]];
    for (var s = 0; s < c.stages; s++) {
      shapes[s].forEach(function (unit, k) {
        rounds.push(function (root, api) {
          var items = w(PAT), len = unit.length === 2 ? 5 : 6;
          var seq = [];
          for (var j = 0; j < len; j++) seq.push(items[unit[j % unit.length]]);
          var ans = seq[len - 1], used = seq.filter(function (x, j) { return seq.indexOf(x) === j; });
          var extra = items.filter(function (x) { return used.indexOf(x) < 0; });
          var n = clamp(used.length + (c.diff - 2) + (s === 0 && c.diff > 1 ? 1 : 0), 2, 4);
          var pool = [ans].concat(used.filter(function (x) { return x !== ans; }), extra).slice(0, n);
          var o = w(pool).map(function (x) { return { h: img(x), ok: x === ans, al: "عنصر" }; });
          root.innerHTML = '<div class="z3-river"><div class="z3-pads n' + len + '">' + seq.map(function (x, j) { return '<span class="z3-pad' + (j === len - 1 ? " q" : "") + '">' + (j === len - 1 ? "<b>؟</b>" : img(x)) + "</span>"; }).join("") + "</div>" + owl("waiting", "hop") + "</div>" + opts(o);
          api.ask(s === 0 && k === 0 ? "ساعد بومة زاد لتعبر النهر" : "ماذا يأتي بعد؟");
          wire(root, o, api, function (b) {
            var q = root.querySelector(".z3-pad.q");
            if (!q) return; /* لمسة ثانية سريعة بعد الإجابة الصحيحة */
            q.classList.remove("q"); q.innerHTML = img(ans);
            var pads = root.querySelectorAll(".z3-pad"), ow = root.querySelector(".z3-owl.hop");
            pads.forEach(function (p, j) {
              setTimeout(function () {
                if (!p.isConnected) return;
                ow.style.left = p.offsetLeft + p.offsetWidth / 2 - ow.offsetWidth / 2 + "px";
                ow.style.top = p.offsetTop - ow.offsetHeight * 0.75 + "px";
                A.zfx("pop", 0.35);
              }, 250 + j * 300);
            });
            api.right(b, [], 700 + len * 300);
          });
        });
      });
    }
    play(t, "z3_pattern", rounds, "عبرت البومة النهر!");
  }

  /* ===== ٤) حديقة زاد: الحديقة تمتلئ مع كل اختيار ===== */
  function garden(t) {
    var c = cfg("z3_garden"), have = {}, rounds = [];
    var plant = function () {
      if (have.sun) return img("1f33b", "z3-plant grown");
      if (have.water) return img("1f331", "z3-plant");
      if (have.seed) return img("x_seed", "z3-seed");
      return "";
    };
    var scene = function () {
      return '<div class="z3-yardbg">' + (have.sun ? img("2600", "z3-sun") : "") +
        '<button type="button" class="z3-spot tree" data-s="tree" aria-label="الشجرة" tabindex="-1">' + img("1f333", "z3-base") + (have.bird ? img("1f426", "z3-on bird") : "") + (have.fly ? img("1f98b", "z3-on fly") : "") + "</button>" +
        '<button type="button" class="z3-spot soil" data-s="soil" aria-label="التراب" tabindex="-1">' + '<span class="z3-base z3-mound"></span>' + plant() + (have.bee ? img("1f41d", "z3-on bee") : "") + (have.rose ? img("1f339", "z3-on rose") : "") + "</button>" +
        '<button type="button" class="z3-spot pond" data-s="pond" aria-label="البركة" tabindex="-1"><span class="z3-water"></span>' + (have.frog ? img("1f438", "z3-on frog") : "") + (have.duck ? img("1f986", "z3-on duck") : "") + "</button>" +
        owl("encouraging", "gd") + "</div>";
    };
    var choose = function (line, good, bad, key, after) {
      return function (root, api) {
        var n = clamp(c.diff + 1, 2, 3);
        var o = w([{ h: img(good), ok: true }].concat(w(bad).slice(0, n - 1).map(function (x) { return { h: img(x) }; })));
        root.innerHTML = scene() + opts(o);
        api.ask(line);
        wire(root, o, api, function (b) {
          have[key] = 1;
          root.querySelector(".z3-yardbg").outerHTML = scene();
          A.zfx("sparkle", 0.6);
          api.right(b, after ? [function () { return say(after); }] : [], 1400);
        });
      };
    };
    var place = function (line, item, spot, key) {
      return function (root, api) {
        root.innerHTML = scene() + '<div class="z3-hold">' + img(item) + "</div>";
        var bg = root.querySelector(".z3-yardbg"), spots = bg.querySelectorAll(".z3-spot"), good = bg.querySelector('[data-s="' + spot + '"]');
        bg.classList.add("pick");
        api.ask(line);
        spots.forEach(function (b) {
          b.tabIndex = 0;
          b.onclick = function () {
            A.Ft();
            if (b !== good) return api.wrong(b, good);
            have[key] = 1;
            root.querySelector(".z3-hold").style.visibility = "hidden";
            bg.outerHTML = scene();
            A.zfx("sparkle", 0.6);
            api.right(null, [], 1400);
          };
        });
      };
    };
    var stages = [
      [choose("ماذا نزرع في التراب؟", "x_seed", ["26bd", "1f697", "1f511"], "seed"),
       choose("البذرة عطشانة، ماذا تحتاج؟", "x_wcan", ["1f36c", "1f4d6", "26bd"], "water"),
       choose("ماذا يعطي النبتة الضوء والدفء؟", "2600", ["1f319", "1f9f8", "1f455"], "sun", "انظر، كبرت الزهرة")],
      [choose("من يعيش في البركة؟", "1f438", ["1f431", "1f414", "1f42a"], "frog"),
       choose("من يسكن فوق الشجرة؟", "1f426", ["1f41f", "1f404", "1f422"], "bird"),
       choose("من يحب رحيق الزهرة؟", "1f41d", ["1f436", "1f418", "1f41f"], "bee")],
      [place("أين تسبح البطة؟", "1f986", "pond", "duck"),
       place("أين تقف الفراشة؟", "1f98b", "tree", "fly"),
       place("أين نزرع الوردة؟", "1f339", "soil", "rose")]
    ];
    /* عند المتابعة من منتصف اللعبة: نعيد رسم ما أُنجز في الحديقة */
    var keys = ["seed", "water", "sun", "frog", "bird", "bee", "duck", "fly", "rose"];
    stages.slice(0, c.stages).forEach(function (st) {
      st.forEach(function (r) {
        var i = rounds.length;
        rounds.push(function (root, api) { keys.slice(0, i).forEach(function (k) { have[k] = 1; }); keys.slice(i).forEach(function (k) { delete have[k]; }); r(root, api); });
      });
    });
    play(t, "z3_garden", rounds, "حديقتك جميلة جدا");
  }

  /* ===== ٥) رحلة الأرقام: محطات على الطريق — المس وعُدّ ثم اختر الرقم ===== */
  var NITEM = ["1f34e", "1f353", "1f388", "2b50", "1f98b", "1f425"];
  function numbers(t) {
    var c = cfg("z3_numbers"), rounds = [], total = c.stages * 2;
    var ranges = [[1, 2, 3], [2, 3, 4], [3, 4, 5]];
    for (var s = 0; s < c.stages; s++) {
      var max = 3 + s;
      var pick = w(ranges[s]).slice(0, 2);
      if (window.zadSolo && window.zadSolo.on()) pick.sort();
      pick.forEach(function (num) {
        var at = rounds.length, top = max;
        rounds.push(function (root, api) {
          var item = w(NITEM)[0], count = 0, n = clamp(c.diff + 1, 2, 4);
          var others = w(Array.from({ length: top }, function (_, j) { return j + 1; }).filter(function (x) { return x !== num; })).slice(0, n - 1);
          var o = [num].concat(others).sort(function (a, b) { return a - b; }).map(function (x) { return { h: img("i_n" + x), ok: x === num, al: "الرقم " + x }; });
          root.innerHTML = '<div class="z3-road">' + Array.from({ length: total }, function (_, j) { return '<span class="z3-stn' + (j < at ? " done" : j === at ? " now" : "") + '">' + (j === at ? owl("learning", "st") : "") + "</span>"; }).join("") + "</div>" +
            '<div class="z3-meadow">' + Array.from({ length: num }, function () { return '<button type="button" class="z3-it" aria-label="عنصر">' + img(item) + "<b></b></button>"; }).join("") + "</div>" + opts(o, "z3-signs wait");
          api.ask("المس الأشياء وعدها");
          var signs = root.querySelector(".z3-signs");
          root.querySelectorAll(".z3-it").forEach(function (b) {
            b.onclick = function () {
              if (b.classList.contains("cnt")) return;
              A.Ft(); b.classList.add("cnt"); count++;
              b.querySelector("b").textContent = "٠١٢٣٤٥"[count];
              A.zfx("pop", 0.6);
              var v = count;
              A.tgs(function () { return A.S("n." + v); }).then(function () {
                if (v === num && signs.isConnected) { signs.classList.remove("wait"); api.ask("كم عددها؟ اختر الرقم"); }
              });
              /* لا تعتمد البطاقات على اكتمال الصوت */
              if (v === num) setTimeout(function () { if (signs.isConnected && signs.classList.contains("wait")) signs.classList.remove("wait"); }, 1800);
            };
          });
          wire(root, o, api, function (b) { api.right(b, [function () { return A.S("n." + num); }], 1200); });
        });
      });
    }
    play(t, "z3_numbers", rounds, "وصلت إلى نهاية رحلة الأرقام!");
  }

  var D = A.D;
  var games = [
    D("z3_train", "🚂", "قطار الألوان", "اربط العربات وانطلق", ["#4B1E91", "#4B1E91"], train),
    D("z3_tracks", "🐾", "آثار الحيوانات", "لمن هذه الآثار؟", ["#FFC700", "#B45309"], tracks),
    D("z3_pattern", "🌸", "أكمل النمط", "اعبر النهر مع البومة", ["#0EA5E9", "#0369A1"], pattern),
    D("z3_garden", "🌻", "حديقة زاد", "جهّز حديقة جميلة", ["#22C55E", "#15803D"], garden),
    D("z3_numbers", "🔢", "رحلة الأرقام", "عُدّ في كل محطة", ["#EC4899", "#9D174D"], numbers)
  ];
  var pics = { z3_train: "zad/1f682.webp", z3_tracks: "zad/1f43e.webp", z3_pattern: "zad/1f338.webp", z3_garden: "zad/1f33b.webp", z3_numbers: "zad/i_numbers.webp" };
  var ids = [];
  games.forEach(function (g) {
    if (!A.reg(g, "a3")) return;
    ids.push(g.id); A.ZGI[g.id] = pics[g.id]; A.ZST.add(g.id);
  });
  var st = A.st.find(function (s) { return s.id === "a3"; });
  st.games = ids.concat(st.games);
  A.ZCAT.a3.cats.unshift(["z3new", "مغامرات جديدة", "خمس مغامرات مع بومة زاد", ["zad/1f682.webp"], ids.slice()]);
});
})();
