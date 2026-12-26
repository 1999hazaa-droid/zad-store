/* ===== «اكتشف وطابق مع زاد» — اللعبة السادسة: «الحروف والصور». تستعمل محرّك zmatch.js نفسه.
   منشورة للجميع. ?zdz=0 تخفيها في متصفح واحد و?zdz=1 تعيدها؛ للتراجع الكامل: LIVE=false.
   رسومات زاد ثلاثية الأبعاد فقط، بلا صوت جهاز ولا تسجيل ولا توليد صوت. ===== */
(function () {
"use strict";
var LIVE = true, on = LIVE;
try {
  var m = location.search.match(/[?&]zdz=([01])/);
  if (m) sessionStorage.setItem("zdz", m[1]);
  var v = sessionStorage.getItem("zdz");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]zdz=1/.test(location.search); }

/* الكلمة: [صورتها، الكلمة، جملة ينقصها اسمها (للصفين ٣ و٤)] */
var W = [
  ["1f430", "أرنب", "يقفز الـ… بأذنيه الطويلتين."], ["1f986", "بطة", "تسبح الـ… وتقول: واك واك."],
  ["1f34e", "تفاحة", "قطفت ليلى من الشجرة … حمراء."], ["1f98a", "ثعلب", "الـ… حيوان مكّار ذيله كثيف."],
  ["1f42a", "جمل", "يصبر الـ… على العطش في الصحراء."], ["1f434", "حصان", "يركض الـ… سريعًا في السباق."],
  ["1f411", "خروف", "نأخذ الصوف من الـ…"], ["1f43b", "دب", "ينام الـ… في الشتاء الطويل."],
  ["1f43a", "ذئب", "عوى الـ… في الليل."], ["x_astro", "رائد", "سافر … الفضاء في صاروخ."],
  ["1f992", "زرافة", "تأكل الـ… أوراق الأشجار العالية."], ["1f41f", "سمكة", "تتنفّس الـ… بخياشيمها تحت الماء."],
  ["2600", "شمس", "تشرق الـ… كل صباح."], ["1f680", "صاروخ", "انطلق الـ… إلى الفضاء."],
  ["1f438", "ضفدع", "ينقّ الـ… قرب البركة."], ["2708", "طائرة", "حلّقت الـ… فوق الغيوم."],
  ["2709", "ظرف", "وضع سالم الرسالة في …"], ["1f347", "عنب", "قطف المزارع عنقود الـ…"],
  ["2601", "غيمة", "ساقت الرياح الـ… الممطرة."], ["1f418", "فيل", "يرش الـ… الماء بخرطومه."],
  ["270f", "قلم", "أكتب واجبي بالـ…"], ["1f4d6", "كتاب", "قرأت مريم قصة في الـ…"],
  ["1f34b", "ليمون", "طعم الـ… حامض."], ["1f34c", "موز", "يحب القرد أكل الـ…"],
  ["1f41d", "نحلة", "تصنع الـ… العسل."], ["1f319", "هلال", "نصوم حين نرى … رمضان."],
  ["1f339", "وردة", "في الحديقة … لها رائحة طيبة."], ["x_hand", "يد", "في كل … خمسة أصابع."],
  ["1f6aa", "باب", "طرق الضيف الـ…"], ["1f451", "تاج", "لبس الملك … من ذهب."],
  ["1f955", "جزر", "يحب الأرنب أكل الـ…"], ["1f511", "مفتاح", "فتحت القفل بالـ…"],
  ["1f6a2", "سفينة", "تبحر الـ… في البحر."], ["1f68c", "حافلة", "أذهب إلى المدرسة بالـ…"],
  ["26bd", "كرة", "ركل ناصر الـ… في المرمى."], ["23f0", "ساعة", "رنّت الـ… فاستيقظت."],
  ["1f333", "شجرة", "جلسنا تحت ظل الـ…"], ["1f9fc", "صابون", "أغسل يدي بالماء والـ…"]
];
var BY = {}; W.forEach(function (w) { BY[w[1]] = w; });
var EASY = ["أرنب", "بطة", "تفاحة", "جمل", "سمكة", "شمس", "فيل", "موز", "دب", "قلم"];
var ABC = W.slice(0, 28).map(function (w) { return w[1]; });
var ALL = W.map(function (w) { return w[1]; });
var SIM = ["بتثني", "جحخ", "دذ", "رزو", "سش", "صض", "طظ", "عغ", "فق"];
var LETTERS = "أبتثجحخدذرزسشصضطظعغفقكلمنهوي".split("");

/* k: find | pair، n: البطاقات، x: الزائد، q: first أول حرف | last آخر حرف | word الكلمة | miss الحرف الناقص | sent الجملة */
var L = function (k, n, q, pool, x, glow) { return { k: k, n: n, q: q, pool: pool, x: x || 0, glow: glow, i: "word" }; };
var LV = {
  a1: [L("find", 2, "first", "easy"), L("find", 2, "first", "easy"), L("find", 3, "first", "easy")],
  a2: [L("find", 3, "first", "easy"), L("pair", 2, "first", "easy", 0, 1), L("pair", 2, "first", "easy")],
  a3: [L("pair", 2, "first", "easy"), L("pair", 3, "first", "easy"), L("pair", 3, "first", "abc")],
  a4: [L("pair", 3, "first", "abc"), L("pair", 3, "first", "abc"), L("pair", 4, "first", "abc")],
  a5: [L("pair", 4, "first", "abc"), L("pair", 4, "first", "abc", 1), L("pair", 4, "first", "abc", 2)],
  a6: [L("pair", 4, "first", "abc", 2), L("pair", 3, "word", "all"), L("pair", 3, "miss", "all")],
  g1: [L("pair", 4, "first", "abc", 2), L("pair", 3, "last", "all", 1), L("pair", 4, "word", "all")],
  g2: [L("pair", 4, "word", "all", 1), L("pair", 3, "miss", "all", 1), L("pair", 4, "miss", "all", 1)],
  g3: [L("pair", 4, "miss", "all", 2), L("pair", 3, "sent", "all"), L("pair", 4, "sent", "all")],
  g4: [L("pair", 3, "sent", "all", 1), L("pair", 4, "sent", "all", 1), L("pair", 4, "sent", "all", 2)]
};

var rnd = function (n) { return Math.floor(Math.random() * n); };
var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
/* جواب الكلمة وموضع الحرف الناقص */
function answer(q, w) {
  if (q === "first") return [w.charAt(0), 0];
  if (q === "last") return [w.charAt(w.length - 1), w.length - 1];
  if (q === "miss") { var i = w.length > 2 ? 1 + rnd(w.length - 2) : 0; return [w.charAt(i), i]; }
  return [w, 0];
}
function deal(lv) {
  var pool = mix(lv.pool === "easy" ? EASY : lv.pool === "abc" ? ABC : ALL), rows = [], used = {}, names = {};
  pool.forEach(function (w) {
    if (rows.length >= lv.n || lv.q === "last" && /[ةى]$/.test(w)) return;
    var a = answer(lv.q, w);
    if (used[a[0]] || LETTERS.indexOf(a[0]) < 0 && lv.q !== "word" && lv.q !== "sent") return;
    used[a[0]] = 1; names[w] = 1; rows.push([w + "|" + a[1], [a[0]]]);
  });
  var extra = [];
  if (lv.q === "word" || lv.q === "sent") pool.forEach(function (w) { if (extra.length < lv.x && !names[w]) extra.push(w); });
  else {
    /* أولًا الحروف المتشابهة في الشكل مع الأجوبة */
    var near = [];
    Object.keys(used).forEach(function (c) { SIM.forEach(function (g) { if (g.indexOf(c) >= 0) near = near.concat(g.split("")); }); });
    mix(near).concat(mix(LETTERS)).forEach(function (c) { if (extra.length < lv.x && !used[c] && LETTERS.indexOf(c) >= 0) { used[c] = 1; extra.push(c); } });
  }
  return { rows: rows, extra: extra };
}

var BASE = "../images/zad/";
var src = function (b, c) { return typeof b === "function" ? b(c) : b + c + ".webp"; };
var HOW = { first: "ضع على الصورة الحرف الذي تبدأ به", last: "ضع على الصورة الحرف الذي تنتهي به", word: "ضع كل كلمة على صورتها", miss: "أكمل الكلمة بالحرف الناقص", sent: "أكمل كل جملة بالكلمة المناسبة" };
var PACK = {
  cls: "abc", levels: LV, deal: deal, base: BASE,
  how: function (lv) { return lv.k === "find" ? "المس الحرف لتكتشف صورته" : HOW[lv.q]; },
  sentence: function (lv) { return lv.q === "sent"; },
  card: function (key, lv) {
    var p = key.split("|"), w = BY[p[0]], i = +p[1];
    if (lv.k === "find") return { pic: "", text: "", label: "الحرف " + w[1].charAt(0), html: '<span class="zm-who"><b class="zm-big">' + w[1].charAt(0) + "</b></span>" };
    if (lv.q === "sent") return { pic: "", label: w[2], text: w[2] };
    if (lv.q === "miss") return { pic: "", text: "", label: "كلمة ينقصها حرف", html: '<span class="zm-who"><img src="' + src(PACK.base, w[0]) + '" alt="" draggable="false"></span><b class="zm-spell">' +
      w[1].split("").map(function (c, j) { return j === i ? '<u>؟</u>' : "<span>" + c + "</span>"; }).join("") + "</b>" };
    return { pic: w[0], text: "", label: w[1] };
  },
  piece: function (id, lv) {
    if (lv.k === "find") { var f = W.filter(function (w) { return w[1].charAt(0) === id; })[0]; return { pic: f[0], word: id + ": " + f[1] }; }
    return { pic: "", word: id, slot: '<b class="' + (id.length > 1 ? "zm-wd" : "zm-num") + '">' + id + "</b>" };
  }
};

window.ZAbc = { pack: PACK, words: W };
if (window.document && window.ZMatch) {
  var st = document.createElement("style");
  st.textContent = ".zm.abc .zm-piece.word b{font-size:clamp(22px,6.4vw,36px);color:#4c1d95}.zm.abc .zm-piece.word{min-width:var(--p)}" +
    ".zm.abc .zm-wd{font-weight:800;font-size:clamp(15px,4.2vw,26px);color:#4c1d95}" +
    ".zm.abc .zm-big{font-weight:800;font-size:clamp(48px,15vw,104px);line-height:1;color:#5b21b6}" +
    ".zm.abc .zm-spell{display:flex;gap:6px;align-items:center;justify-content:center;font-size:clamp(17px,4.6vw,30px);color:#4c1d95;line-height:1.3}" +
    ".zm.abc.find .zm-who{display:flex;align-items:center;justify-content:center}.zm.abc.sent .zm-text{font-size:clamp(15px,4.2vw,24px)}" +
    ".zm.abc .zm-spell u{text-decoration:none;min-width:1.2em;border-bottom:3px solid #7c3aed;color:#a78bfa;text-align:center}";
  document.head.appendChild(st);
}
if (!on || !window.ZMatch || window.ZMATCH_DEMO) return;

var ID = "zm_abc";
(window.ZEXT = window.ZEXT || []).push(function (A) {
  var game = A.D(ID, "🔤", "الحروف والصور", "طابق الحرف أو الكلمة مع الصورة", ["#059669", "#047857"], null);
  game.run = function start(t) {
    if (!A.zl.done) return A.zpick(t, function () { start(t); });
    window.ZMatch.mount(t, {
      pack: PACK, plat: true, stage: window.ZMatch.stage(), level: Math.max(1, Math.min(3, A.zl.l || 1)), base: BASE, owl: "../images/owl/",
      snd: { ok: A.snd.ok, pop: A.snd.pop },
      progress: function (q, n) { A.X(n, q); },
      end: function (f, n) { A.T(t, f, n, "عرفت الحروف وصورها!"); }
    });
  };
  A.K.push(game);
  A.ZGI[ID] = "zad/1f430.webp"; A.ZA1.add(ID); A.ZST.add(ID);
  ["a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"].forEach(function (s) {
    var Z = A.ZCAT[s];
    if (!Z) return;
    var c = Z.cats.filter(function (x) { return x[0] === "zmatch"; })[0];
    if (c) c[4].push(ID);
    else Z.cats.unshift(["zmatch", "اكتشف وطابق مع زاد", "طابق بالسحب أو اللمس", ["zad/1f430.webp"], [ID]]);
  });
});
})();
