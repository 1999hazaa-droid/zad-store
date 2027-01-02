/* محتوى أسئلة «مغامرات زاد» فقط، منفصل عن حركة السيارة. لإضافة سؤال: أضف مولّدًا إلى مجموعته.
   السؤال: { type, q, show:[عناصر اللوحة], opts:[٣ عناصر للبوابات], a: رقم الصحيح, hint, count, say: نص له تسجيل «هلا» أو "" }
   العنصر: {k:"color",v,n} | {k:"shape",v,c,n} | {k:"text",v} | {k:"num",v} | {k:"img",v,n} */
(function () {
  "use strict";
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[rnd(a.length)]; }
  function range(lo, hi) { var r = []; for (var i = lo; i <= hi; i++) r.push(i); return r; }
  /* يخلط الصحيح مع اثنين غيره */
  function three(right, others) {
    var opts = shuffle([right].concat(shuffle(others.slice()).slice(0, 2)));
    return { opts: opts, a: opts.indexOf(right) };
  }
  function Q(o, right, others) { var t = three(right, others); o.opts = t.opts; o.a = t.a; o.show = o.show || []; o.say = o.say || ""; return o; }
  function text(v) { return { k: "text", v: String(v) }; }
  function num(v) { return { k: "num", v: v }; }
  function img(v, n) { return { k: "img", v: v, n: n || "" }; }
  function without(a, x) { return a.filter(function (y) { return y !== x; }); }
  /* أعداد قريبة من الصحيح، موجبة ومختلفة */
  function near(v, lo) { return shuffle([v - 2, v - 1, v + 1, v + 2, v + 3, v + 10].filter(function (x) { return x >= (lo || 0) && x !== v; })); }

  var COLORS = [["الأحمر", "#E53935"], ["الأزرق", "#1E6FE0"], ["الأخضر", "#2E9E47"], ["الأصفر", "#FFC700"], ["البنفسجي", "#6A35C2"], ["البرتقالي", "#F97316"]]
    .map(function (c) { return { k: "color", v: c[1], n: c[0] }; });
  var SHAPES = [["الدائرة", "circle", "#1E6FE0", 0], ["المربع", "square", "#E53935", 4], ["المثلث", "triangle", "#2E9E47", 3], ["النجمة", "star", "#F5A300", 10], ["المستطيل", "rect", "#6A35C2", 4], ["القلب", "heart", "#EC4899", 0]]
    .map(function (s) { return { k: "shape", v: s[1], c: s[2], n: s[0], sides: s[3] }; });
  var FRUIT = [img("1f34e", "تفاحة"), img("1f34c", "موزة"), img("1f34a", "برتقالة"), img("1f353", "فراولة"), img("1f347", "عنب")];
  var ANIMALS = [img("1f431", "قطة"), img("1f436", "كلب"), img("1f418", "فيل"), img("1f42a", "جمل"), img("1f434", "حصان"), img("1f414", "دجاجة"), img("1f41f", "سمكة")];
  var THINGS = [img("1f697", "سيارة"), img("1f680", "صاروخ"), img("1f333", "شجرة"), img("1f319", "قمر"), img("2600", "شمس")];
  /* جمل العدّ المسجّلة بصوت «هلا» (النص مطابق للتسجيل) */
  var COUNT = [["1f34e", "تفاحات"], ["1f34c", "موزات"], ["1f353", "حبات فراولة"]];

  function count(max) {
    var t = pick(COUNT), n = 1 + rnd(max), q = "عُدّ كم من " + t[1] + " تراها؟", show = [];
    for (var i = 0; i < n; i++) show.push(img(t[0], t[1]));
    return Q({ type: "count", q: q, say: q, show: show, count: true, hint: "المس كل صورة مرة واحدة وعُدّ." }, num(n), without(range(1, Math.max(3, max)), n).map(num));
  }
  function same(list, type, q, hint) { var x = pick(list); return Q({ type: type, q: q, show: [x], hint: hint }, x, without(list, x)); }
  function named(list, type, lead, hint) { var x = pick(list); return Q({ type: type, q: lead + x.n + "؟", show: [], hint: hint }, x, without(list, x)); }
  function category(list, others, q, hint) { return Q({ type: "sort", q: q, hint: hint }, pick(list), others); }
  function findNumber(lo, hi) { var n = lo + rnd(hi - lo + 1); return Q({ type: "number", q: "أين العدد " + n + "؟", hint: "انظر إلى شكل العدد جيدًا." }, text(n), without(range(lo, hi), n).map(text)); }
  function biggest(max) {
    var s = shuffle(range(1, max)).slice(0, 3), big = Math.max.apply(null, s);
    return Q({ type: "number", q: "أيّ عدد أكبر؟", hint: "العدد الأكبر يأتي بعد الآخرين عند العدّ." }, text(big), without(s, big).map(text));
  }
  var LETTERS = [["1f34e", "تفاحة", "ت"], ["1f34c", "موزة", "م"], ["1f34a", "برتقالة", "ب"], ["1f431", "قطة", "ق"], ["1f436", "كلب", "ك"], ["1f418", "فيل", "ف"], ["1f42a", "جمل", "ج"], ["1f41f", "سمكة", "س"], ["1f434", "حصان", "ح"], ["1f414", "دجاجة", "د"], ["2600", "شمس", "ش"]];
  function letter() {
    var x = pick(LETTERS);
    return Q({ type: "letter", q: "بأيّ حرف تبدأ " + x[1] + "؟", show: [img(x[0], x[1])], hint: "انطق الكلمة ببطء، واسمع أولها." }, text(x[2]),
      without(LETTERS.map(function (y) { return y[2]; }), x[2]).map(text));
  }
  function pattern() {
    var s = shuffle(SHAPES.slice()).slice(0, 3), a = s[0], b = s[1];
    return Q({ type: "pattern", q: "ماذا يأتي بعد ذلك؟", show: [a, b, a, b, a, text("؟")], hint: "انظر: شكلان يتكرران بالدور." }, b, [a, s[2]]);
  }
  function reading() {
    var all = ANIMALS.concat(FRUIT), x = pick(all);
    return Q({ type: "reading", q: "ما اسم الصورة؟", show: [x], hint: "اقرأ أول حرف في كل كلمة." }, text(x.n), without(all, x).map(function (y) { return text(y.n); }));
  }
  function sum(max) {
    var a = 1 + rnd(max - 1), b = 1 + rnd(max - a), r = a + b;
    return Q({ type: "math", q: a + " + " + b + " = ؟", value: r, hint: "ابدأ من " + Math.max(a, b) + " وعُدّ " + Math.min(a, b) + "." }, text(r), near(r).map(text));
  }
  function diff(max) {
    var a = 2 + rnd(max - 1), b = 1 + rnd(a - 1), r = a - b;
    return Q({ type: "math", q: a + " − " + b + " = ؟", value: r, hint: "ابدأ من " + a + " وارجع " + b + " خطوات." }, text(r), near(r).map(text));
  }
  function sides() {
    var s = pick(SHAPES.filter(function (x) { return x.sides === 3 || x.sides === 4; }));
    return Q({ type: "shape", q: "كم ضلعًا لهذا الشكل؟", show: [s], hint: "مرّ بعينك على كل خط وعُدّه." }, text(s.sides), without([3, 4, 5, 6], s.sides).map(text));
  }
  function times(m) {
    var a = 2 + rnd(m - 1), b = 2 + rnd(m - 1), r = a * b;
    return Q({ type: "math", q: a + " × " + b + " = ؟", value: r, hint: "اجمع " + a + " عدد " + b + " من المرات." }, text(r), shuffle([r + a, r - a, r + b, r - 1, r + 1].filter(function (x) { return x > 0 && x !== r; }).filter(function (x, i, l) { return l.indexOf(x) === i; })).map(text));
  }
  function divide(m) {
    var b = 2 + rnd(m - 1), r = 2 + rnd(m - 1);
    return Q({ type: "math", q: b * r + " ÷ " + b + " = ؟", value: r, hint: "كم مرة نأخذ " + b + " حتى نصل إلى " + b * r + "؟" }, text(r), near(r, 1).map(text));
  }
  function sequence() {
    var step = 2 + rnd(5), a = 1 + rnd(10), r = a + 4 * step;
    return Q({ type: "logic", q: "ما العدد التالي؟", value: r, show: [0, 1, 2, 3].map(function (i) { return text(a + i * step); }).concat([text("؟")]), hint: "كم يزيد كل عدد عن الذي قبله؟" }, text(r), [text(r + 1), text(r - 1), text(r + step)]);
  }
  var SCIENCE = [
    ["من أين تأخذ النبتة طاقتها؟", "الشمس", ["القمر", "الصخر"], "شيء يضيء في النهار."],
    ["الماء إذا تجمّد يصبح…", "ثلجًا", ["بخارًا", "ترابًا"], "فكّر في شيء بارد وصلب."],
    ["بأيّ عضو نسمع؟", "الأذن", ["العين", "الأنف"], "لدينا منه اثنان على جانبي الرأس."],
    ["على أيّ كوكب نعيش؟", "الأرض", ["المريخ", "الزهرة"], "فيه البحار والجبال التي تعرفها."],
    ["أيّ عضو يضخ الدم؟", "القلب", ["المعدة", "الرئة"], "ضع يدك على صدرك."],
    ["أيّ حيوان يضع البيض؟", "الدجاجة", ["القطة", "الحصان"], "له ريش ومنقار."]
  ];
  function science() {
    var s = pick(SCIENCE);
    return Q({ type: "science", q: s[0], hint: s[3] }, text(s[1]), s[2].map(text));
  }
  var GROUPS = {
    a1: { name: "عمر 1–2", make: [
      function () { return same(COLORS, "color", "أين هذا اللون؟", "انظر إلى اللون في اللوحة."); },
      function () { return same(SHAPES.slice(0, 4), "shape", "أين هذا الشكل؟", "انظر إلى الشكل في اللوحة."); },
      function () { return same(ANIMALS, "match", "أين هذه الصورة؟", "انظر إلى الصورة في اللوحة."); },
      function () { return count(3); }] },
    a3: { name: "عمر 3–4", make: [
      function () { return named(COLORS, "color", "أين اللون ", "تذكّر أشياء بهذا اللون."); },
      function () { return named(SHAPES, "shape", "أين ", "انظر إلى أطراف كل شكل."); },
      function () { return category(FRUIT, ANIMALS.concat(THINGS), "أيّها فاكهة؟", "الفاكهة نأكلها."); },
      function () { return category(ANIMALS, FRUIT.concat(THINGS), "أيّها حيوان؟", "الحيوان يتحرك ويأكل."); },
      function () { return count(5); }] },
    a5: { name: "عمر 5–6", make: [letter, pattern, function () { return count(10); }, function () { return findNumber(1, 20); }, function () { return biggest(20); }] },
    g1: { name: "الصف 1–2", make: [reading, sides, function (g) { return sum(g === 2 ? 100 : 20); }, function (g) { return diff(g === 2 ? 100 : 20); }, function (g) { return biggest(g === 2 ? 1000 : 100); }] },
    g3: { name: "الصف 3–4", make: [function (g) { return times(g === 4 ? 12 : 10); }, function (g) { return divide(g === 4 ? 12 : 10); }, science, sequence, function (g) { return biggest(g === 4 ? 10000 : 1000); }] }
  };
  function key(q) { return q.q + "|" + q.show.map(function (x) { return x.k + x.v; }).join() + "|" + q.opts[q.a].v; }
  window.ZQ = {
    groups: GROUPS,
    /* جولة من n أسئلة من فئة الطفل فقط، بأنواع متنوعة ودون تكرار */
    round: function (id, grade, n) {
      var makers = shuffle(GROUPS[id].make.slice()), out = [], seen = {}, i = 0, guard = 0;
      while (out.length < n && guard++ < 200) {
        var q = makers[i % makers.length](grade);
        if (!seen[key(q)]) { seen[key(q)] = 1; out.push(q); i++; }
      }
      return out;
    }
  };
})();
