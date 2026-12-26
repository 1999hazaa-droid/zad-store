/* ===== «صنّف واكتشف مع زاد» — اللعبة الأولى: الساخن والبارد =====
   لكل عمر (١–٦) وكل صف (١–٤) مفهوم مختلف وثلاثة مستويات. اسحب البطاقة إلى مجموعتها،
   أو المسها ثم المس المجموعة. الرسوم من مكتبة زاد ثلاثية الأبعاد، والأصوات تسجيلات الموقع
   (لا صوت جهاز ولا توليد صوت مدفوع). لا تُجمع أسماء ولا صور ولا أصوات للأطفال.
   ZSORT.play(حاوية، خيارات) هو المحرّك، وآخر الملف يربطه بمنصة الألعاب (النجوم والتقدّم من نظامها). */
(function () {
"use strict";

/* ---------- المحتوى ---------- */
/* البطاقة: [رقم المجموعة، صورة، نص، تسجيل] */
var P = function (bin, img, say) { return [bin, img, "", say || ""]; };
var W = function (bin, text, img) { return [bin, img || "", text, ""]; };
var HOT = { n: "حارّ", ic: "1f525", c: "hot" }, COLD = { n: "بارد", ic: "x_snowflake", c: "cold" };

var sun = P(0, "2600"), fire = P(0, "1f525"), soup = P(0, "x_soup"), pizza = P(0, "1f355"),
    ice = P(1, "x_ice"), cream = P(1, "x_icecream"), snowman = P(1, "x_snowman"), flake = P(1, "x_snowflake");

/* ملابس الطقس */
var sunhat = P(0, "x_sunhat", "cl.sunhat"), glasses = P(0, "x_sunglasses", "cl.sunglasses"),
    mitts = P(1, "x_mittens", "cl.mittens"), wool = P(1, "x_woolhat", "cl.woolhat"),
    scarf = P(1, "x_scarf", "cl.scarf"), jacket = P(1, "x_jacket", "cl.jacket");

var WEATHER = [
  { n: "يوم حارّ", ic: "2600", c: "hot" }, { n: "يوم بارد", ic: "x_snowman", c: "cold" }, { n: "يوم ممطر", ic: "x_umbrella", c: "rain" }
];
/* ثلاث مجموعات للعمر ٦: طعام ساخن، طعام بارد، ما يدفئنا */
var SIX = [{ n: "طعام ساخن", ic: "x_pot", c: "hot" }, { n: "طعام بارد", ic: "x_icecream", c: "cold" }, { n: "يدفّئنا", ic: "x_jacket", c: "warm" }];
var at = function (bin, c) { return [bin, c[1], c[2], c[3]]; };
var melon = P(1, "1f349", "fr.watermelon");

var TEMP2 = [{ n: "بارد: أقل من 20°", ic: "x_snowflake", c: "cold" }, { n: "حارّ: 30° فأكثر", ic: "1f525", c: "hot" }];
var TEMP3 = [{ n: "بارد: أقل من 15°", ic: "x_snowflake", c: "cold" }, { n: "معتدل: من 15° إلى 29°", ic: "x_springtree", c: "mild" }, { n: "حارّ: 30° فأكثر", ic: "1f525", c: "hot" }];
var deg = function (bin, v) { return W(bin, v + "°"); };
var sum = function (bin, a, op, b) { return W(bin, a + "° " + op + " " + b + "°"); };

var HEAT2 = [{ n: "بالتسخين", ic: "1f525", c: "hot" }, { n: "بالتبريد", ic: "x_snowflake", c: "cold" }];
var HEAT4 = [{ n: "انصهار", ic: "x_ice", c: "warm" }, { n: "تجمّد", ic: "x_snowflake", c: "cold" }, { n: "تبخّر", ic: "x_pot", c: "hot" }, { n: "تكاثف", ic: "1f4a7", c: "rain" }];
var CONDUCT = [{ n: "موصل للحرارة", ic: "x_pot", c: "hot" }, { n: "عازل للحرارة", ic: "x_mittens", c: "mild" }];

/* المرحلة: ثلاثة مستويات {g: المجموعات، items، pick: عدد البطاقات، one: بطاقة واحدة في كل مرة، q: السؤال، why} */
var lv = function (g, items, pick, q, why) { return { g: g, items: items, pick: pick, q: q || "", why: why || null }; };
var TWO = [HOT, COLD];
var STAGES = {
  a1: { name: "عمر سنة", read: false, one: true, lv: [
    lv(TWO, [sun, ice], 2), lv(TWO, [sun, fire, ice, cream], 4), lv(TWO, [fire, soup, cream, snowman], 4)] },
  a2: { name: "عمر سنتين", read: false, one: true, lv: [
    lv(TWO, [sun, fire, ice, cream], 4), lv(TWO, [sun, soup, snowman, cream], 4), lv(TWO, [sun, fire, soup, ice, cream, snowman], 6)] },
  a3: { name: "عمر ٣", read: false, lv: [
    lv(TWO, [sun, fire, ice, cream], 4), lv(TWO, [sun, fire, soup, ice, cream, snowman], 6), lv(TWO, [fire, soup, pizza, cream, snowman, flake], 6)] },
  a4: { name: "عمر ٤", read: false, lv: [
    lv(TWO, [sun, fire, soup, ice, cream, snowman], 6), lv(TWO, [sun, soup, pizza, snowman, flake, ice], 6), lv(TWO, [sun, fire, soup, pizza, ice, cream, snowman, flake], 8)] },
  a5: { name: "عمر ٥", read: true, lv: [
    lv([WEATHER[0], WEATHER[1]], [sunhat, glasses, mitts, wool], 4, "ماذا يناسب كل يوم؟"),
    lv([WEATHER[0], WEATHER[1]], [sunhat, glasses, at(0, cream), mitts, wool, scarf, jacket, at(1, soup)], 8, "ماذا يناسب كل يوم؟"),
    lv(WEATHER, [sunhat, glasses, at(0, cream), wool, scarf, jacket, P(2, "1f4a7"), P(2, "1f327"), P(2, "26c8")], 9, "ثلاثة أيام: إلى أيها ينتمي؟")] },
  a6: { name: "عمر ٦", read: true, lv: [
    lv([SIX[0], SIX[1]], [at(0, soup), at(0, pizza), P(0, "1f35e"), at(1, cream), melon, at(1, ice)], 6, "ساخن أم بارد؟"),
    lv(SIX, [at(0, soup), at(0, pizza), P(0, "1f35e"), at(1, cream), melon, P(2, "x_jacket", "cl.jacket"), P(2, "x_scarf", "cl.scarf"), P(2, "x_mittens", "cl.mittens")], 8, "انتبه: نأكله أم نلبسه؟"),
    lv(SIX.concat([{ n: "يعطينا حرارة", ic: "1f525", c: "mild" }]), [at(0, soup), at(0, pizza), at(1, cream), melon, P(2, "x_scarf", "cl.scarf"), P(2, "x_woolhat", "cl.woolhat"), P(3, "2600"), P(3, "1f525")], 8, "أربع مجموعات: فكّر قبل أن تضع")] },
  g1: { name: "الصف الأول", read: true, lv: [
    lv(TWO, [W(0, "شَمْس", "2600"), W(0, "نار", "1f525"), W(0, "حَساء", "x_soup"), W(1, "ثَلْج", "x_ice"), W(1, "مُثَلَّجات", "x_icecream"), W(1, "بَطْريق", "1f427")], 6, "اقرأ الكلمة وصنّفها"),
    lv(TWO, [W(0, "شَمْس"), W(0, "نار"), W(0, "صَيْف"), W(0, "فُرْن"), W(1, "ثَلْج"), W(1, "شِتاء"), W(1, "مُثَلَّجات"), W(1, "جَليد")], 8, "اقرأ الكلمة دون صورة"),
    lv([WEATHER[0], WEATHER[1]], [W(0, "أَلْبَسُ نَظّارَةَ الشَّمْس"), W(0, "أَشْرَبُ ماءً مُثَلَّجًا"), W(0, "أُشَغِّلُ المُكَيِّف"), W(1, "أَلْبَسُ القُفّاز"), W(1, "أَشْرَبُ حَليبًا دافِئًا"), W(1, "أَلْبَسُ مِعْطَفًا")], 6, "متى أفعل ذلك؟")] },
  g2: { name: "الصف الثاني", read: true, lv: [
    lv(TEMP2, [deg(0, 2), deg(0, 8), deg(0, 17), deg(1, 31), deg(1, 40), deg(1, 48)], 6, "قارن العدد ثم صنّف"),
    lv(TEMP3, [deg(0, 5), deg(0, 11), deg(1, 18), deg(1, 25), deg(2, 33), deg(2, 45)], 6, "ثلاث درجات: بارد ومعتدل وحارّ"),
    lv(TEMP3, [deg(0, 14), deg(0, 9), deg(1, 15), deg(1, 29), deg(1, 20), deg(2, 30), deg(2, 39), deg(0, 0)], 8, "انتبه للأعداد القريبة من الحدود")] },
  g3: { name: "الصف الثالث", read: true, lv: [
    lv(HEAT2, [W(0, "الثلج يصير ماءً", "x_ice"), W(0, "الماء يصير بخارًا", "x_pot"), W(1, "الماء يصير ثلجًا", "x_water"), W(1, "البخار يصير قطرات", "1f4a7")], 4, "كيف يحدث التغيّر؟"),
    lv(HEAT2, [W(0, "المثلجات تذوب", "x_icecream"), W(0, "رجل الثلج يذوب", "x_snowman"), W(0, "ماء القِدر يغلي", "x_pot"), W(1, "العصير يتجمّد", "x_ice"), W(1, "قطرات على كأس بارد", "x_water"), W(1, "المطر يتكوّن في السحاب", "1f327")], 6, "كيف يحدث التغيّر؟"),
    lv(HEAT4, [W(0, "الثلج يصير ماءً", "x_ice"), W(0, "المثلجات تذوب", "x_icecream"), W(1, "الماء يصير ثلجًا", "x_water"), W(1, "العصير يصير مثلّجًا صلبًا", "x_icecream"), W(2, "الماء يغلي ويصير بخارًا", "x_pot"), W(2, "البِركة تجفّ في الشمس", "2600"), W(3, "البخار يصير قطرات", "1f4a7"), W(3, "الغيوم تتكوّن", "2601")], 8, "سمِّ التغيّر")] },
  g4: { name: "الصف الرابع", read: true, lv: [
    lv(CONDUCT, [W(0, "علبة معدنية", "x_can"), W(0, "مفتاح", "1f511"), W(0, "قِدر معدني", "x_pot"), W(1, "ملعقة خشبية", "x_spoon"), W(1, "قفاز صوف", "x_mittens"), W(1, "صندوق ورق مقوّى", "x_box")], 6, "أيها ينقل الحرارة؟", ["المعادن توصل الحرارة.", "الخشب والصوف والورق تعزل الحرارة."]),
    lv(TEMP2.map(function (b, i) { return { n: i ? "30° أو أكثر" : "أقل من 30°", ic: b.ic, c: b.c }; }), [sum(0, 18, "+", 7), sum(0, 44, "−", 19), sum(0, 36, "−", 8), sum(1, 24, "+", 8), sum(1, 17, "+", 15), sum(1, 41, "−", 9)], 6, "احسب درجة الحرارة ثم صنّف"),
    lv(TEMP3, [sum(0, 23, "−", 11), sum(0, 6, "+", 7), sum(1, 9, "+", 6), sum(1, 42, "−", 13), sum(1, 33, "−", 14), sum(2, 16, "+", 14), sum(2, 52, "−", 17), sum(0, 30, "−", 18)], 8, "احسب ثم قارن بالحدود")] }
};

var CSS = "" +
".zso{box-sizing:border-box;display:flex;flex-direction:column;gap:8px;width:100%;max-width:980px;margin:0 auto;padding:6px;border-radius:22px;color:#2b1b5e;text-align:center;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;background:linear-gradient(180deg,#e0f2fe 0%,#f3e8ff 55%,#fff7ed 100%);position:relative;overflow:hidden}" +
".zso *{box-sizing:border-box}.zso button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;margin:0}" +
".zso-head{flex:none;display:flex;align-items:center;justify-content:center;gap:8px;min-height:64px}" +
".zso-owl{width:64px;height:64px;object-fit:contain;flex:none}" +
".zso-txt{display:flex;flex-direction:column;gap:2px;min-width:0}" +
".zso-q{font-weight:800;font-size:clamp(16px,4.4vw,24px);line-height:1.4}.zso-q:empty{display:none}" +
".zso-fb{font-weight:700;font-size:clamp(13px,3.6vw,17px);color:#7c2d12;line-height:1.4}.zso-fb:empty{display:none}.zso-fb.ok{color:#166534}" +
".zso-dots{display:flex;gap:4px;justify-content:center;flex-wrap:wrap}.zso-dots i{width:12px;height:12px;border-radius:50%;background:#ddd6fe}.zso-dots i.on{background:#f59e0b}" +
".zso-bins{flex:1.3 1 0;min-height:0;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:8px}" +
".zso .zso-bin{display:flex;flex-direction:column;align-items:stretch;gap:4px;min-width:0;min-height:0;padding:6px;border:4px solid var(--c);border-radius:26px;background:var(--b);color:#2b1b5e;box-shadow:0 6px 0 rgba(43,27,94,.12)}" +
".zso-bin.hot{--c:#f87171;--b:#fff1f2}.zso-bin.cold{--c:#60a5fa;--b:#eff6ff}.zso-bin.warm{--c:#fb923c;--b:#fff7ed}.zso-bin.mild{--c:#4ade80;--b:#f0fdf4}.zso-bin.rain{--c:#a78bfa;--b:#f5f3ff}" +
".zso-lab{flex:none;display:flex;flex-direction:column;align-items:center;gap:2px;height:38%;min-height:0}.zso-lab img{flex:1;min-height:0;width:100%;object-fit:contain}" +
".zso-lab b{flex:none;font-size:clamp(12px,3.6vw,19px);line-height:1.3}" +
".zso-bins[data-n='4'] .zso-lab{flex-direction:row;justify-content:center;height:auto;gap:6px}.zso-bins[data-n='4'] .zso-lab img{flex:none;width:40px;height:40px}" +
".zso-in{flex:1;min-height:0;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:4px;overflow:hidden}" +
".zso-got{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;border-radius:12px;padding:2px 2px 6px;overflow:hidden;animation:zsoPop .45s ease-out}" +
".zso-got.tiny{padding:2px}.zso-got.tiny img+b{display:none}" +
".zso-got img{flex:1;min-height:0;width:100%;object-fit:contain}.zso-got b{line-height:1.2;max-width:100%}" +
".zso-tray{flex:1 1 0;min-height:0;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:8px}" +
".zso .zso-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 4px 7px;border:3px solid #ddd6fe;border-radius:20px;background:#fff;color:#2b1b5e;box-shadow:0 5px 0 rgba(43,27,94,.14);overflow:hidden;touch-action:none}" +
".zso-card b.sum,.zso-got b.sum{direction:ltr;unicode-bidi:isolate;white-space:nowrap}" +
".zso-card img{flex:1;min-height:0;width:100%;object-fit:contain;pointer-events:none}.zso-card b{line-height:1.3;max-width:100%}.zso-card b.num{font-size:1.5em;direction:ltr;unicode-bidi:isolate}" +
".zso .zso-card.sel{border-color:#7c3aed;background:#f5f3ff;transform:translateY(-4px) scale(1.04)}" +
".zso .zso-card.done{visibility:hidden}.zso .zso-card.lift{opacity:.35}.zso .zso-card.no{animation:zsoNo .5s}" +
".zso-bin.over{transform:scale(1.03)}.zso-bin.hint{animation:zsoHint 1s ease-in-out infinite}" +
".zso-ghost{position:fixed!important;z-index:9999;pointer-events:none;transform:translate(-50%,-50%) scale(1.08);margin:0!important;visibility:visible!important}" +
".zso-ghost.fly{transition:left .4s ease-in,top .4s ease-in,transform .4s ease-in;transform:translate(-50%,-50%) scale(.45)}" +
".zso-star{position:fixed;z-index:9999;pointer-events:none;width:28px;height:28px;animation:zsoStar .8s ease-out forwards}" +
".zso-win{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:0}.zso-win img{width:min(56vw,230px);max-height:40vh;object-fit:contain;animation:zsoPop .5s}" +
".zso-stars{display:flex;gap:8px;direction:ltr}.zso-stars img{width:56px;height:56px}.zso-stars img.off{filter:grayscale(1);opacity:.35}" +
".zso .zso-btn{min-width:200px;min-height:52px;border:0;border-radius:18px;background:linear-gradient(135deg,#7c3aed,#5b21b6);color:#fff;font-size:19px;font-weight:800}.zso .zso-btn.alt{background:#fff;color:#5b21b6;border:3px solid #ddd6fe}" +
"@keyframes zsoPop{0%{transform:scale(.3)}70%{transform:scale(1.15)}100%{transform:scale(1)}}" +
"@keyframes zsoNo{20%,60%{transform:translateX(-10px)}40%,80%{transform:translateX(10px)}}" +
"@keyframes zsoHint{50%{box-shadow:0 0 0 8px #fde047,0 6px 0 rgba(43,27,94,.12)}}" +
"@keyframes zsoStar{to{transform:translate(var(--x),var(--y)) scale(.2) rotate(220deg);opacity:0}}" +
"@media (orientation:portrait) and (max-width:599px){.zso-bins[data-n='4']{--n:2!important}}" +
"@media (orientation:portrait) and (max-height:700px){.zso{gap:6px}.zso-head{min-height:48px}.zso-owl{width:48px;height:48px}.zso-bins{flex:1.05 1 0}}" +
/* الجوال الأفقي: المجموعات بجانب البطاقات */
"@media (orientation:landscape) and (max-height:500px){.zso{flex-direction:row;direction:rtl}.zso-head{flex-direction:column;width:104px;min-height:0}.zso-bins{flex:1.5 1 0}.zso-bins[data-n='4']{--n:2!important}.zso-lab{height:40%}.zso-q{font-size:15px}.zso-fb{font-size:12px}}" +
/* أثناء اللعب داخل المنصة لا هامش سفلي تحت اللعبة */
":root:root body:has(#stage .zso){padding-bottom:0!important;min-height:0!important}:root:root body:has(#stage .zso) #app{padding-bottom:4px!important;min-height:0!important}:root:root body #stage:has(.zso){margin-bottom:0!important;min-height:0!important;padding-bottom:6px!important}" +
"@media (prefers-reduced-motion:reduce){.zso *{animation:none!important}}";

function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (tag === "button") e.type = "button"; return e; }
var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
var muted = function (k) { try { return localStorage.getItem(k) === "1"; } catch (e) { return false; } };

/* أكبر مقاس يجعل n بطاقة (بنسبة عرض r) تتسع في مساحة W×H */
function best(W, H, n, r, gap) {
  var b = { w: 0, h: 0 };
  for (var c = 1; c <= n; c++) {
    var rows = Math.ceil(n / c), w = (W - gap * (c - 1)) / c, h = (H - gap * (rows - 1)) / rows;
    if (w / h > r) w = h * r; else h = w / r;
    if (w > b.w) b = { w: w, h: h };
  }
  return b;
}

var styled = false;
/* o = {stage, level 1..3, img(اسم)، sound(مسار داخل audio)، done(صحيح_من_أول_مرة، العدد)} */
function play(box, o) {
  if (!styled) { styled = true; document.head.appendChild(el("style", "", CSS)); }
  var S = (o.stages || STAGES)[o.stage], L = S.lv[Math.max(0, Math.min(2, (o.level || 1) - 1))];
  var one = !!S.one, baby = o.stage === "a1" || o.stage === "a2";
  /* نختار البطاقات بحيث لا تخلو مجموعة */
  var pool = mix(L.items), chosen = [];
  L.g.forEach(function (_, g) { var c = pool.filter(function (x) { return x[0] === g; })[0]; if (c) chosen.push(c); });
  pool.forEach(function (x) { if (chosen.length < L.pick && chosen.indexOf(x) < 0) chosen.push(x); });
  var cards = mix(chosen), n = cards.length, placed = 0, first = 0, sel = null, busy = false;
  var players = {};
  function sound(name, voice) {
    if (muted(voice ? "hg_vmute" : "hg_mute")) return;
    var a = players[name] || (players[name] = new Audio(o.sound(name)));
    try { a.currentTime = 0; } catch (e) {}
    var p = a.play(); p && p.catch && p.catch(function () {});
  }

  box.innerHTML = "";
  var root = el("div", "zso"); root.dir = "rtl"; root.dataset.stage = o.stage; root.dataset.level = o.level;
  var head = el("div", "zso-head"), owl = el("img", "zso-owl"), txt = el("div", "zso-txt");
  owl.alt = "بومة زاد"; owl.src = o.img("owl:welcome");
  var q = el("div", "zso-q"), fb = el("div", "zso-fb"), dots = el("div", "zso-dots");
  q.textContent = S.read ? (L.q || o.q || "حارّ أم بارد؟") : "";
  fb.setAttribute("aria-live", "polite");
  for (var i = 0; i < n; i++) dots.appendChild(el("i"));
  txt.appendChild(q); txt.appendChild(fb); txt.appendChild(dots); head.appendChild(owl); head.appendChild(txt);
  var binsEl = el("div", "zso-bins"); binsEl.style.setProperty("--n", L.g.length); binsEl.dataset.n = L.g.length;
  var tray = el("div", "zso-tray");
  root.appendChild(head); root.appendChild(binsEl); root.appendChild(tray); box.appendChild(root);

  var bins = L.g.map(function (g, k) {
    var b = el("button", "zso-bin " + g.c, '<span class="zso-lab"><img alt="" draggable="false" src="' + o.img(g.ic) + '">' + (S.read ? "<b>" + g.n + "</b>" : "") + '</span><span class="zso-in"></span>');
    b.setAttribute("aria-label", "مجموعة " + g.n); b.dataset.k = k;
    b.onclick = function () { if (sel) place(sel, k); };
    binsEl.appendChild(b); return b;
  });

  var isNum = function (t) { return /^[\d° +−]+$/.test(t); };
  var face = function (c) {
    return (c[1] ? '<img alt="" draggable="false" src="' + o.img(c[1]) + '">' : "") + (c[2] ? "<b" + (isNum(c[2]) ? ' class="' + (c[2].length > 4 ? "sum" : "num") + '" dir="ltr"' : "") + ">" + c[2] + "</b>" : "");
  };
  var els = cards.map(function (c, i) {
    var b = el("button", "zso-card", face(c)); b.dataset.bin = c[0]; b.zc = c; b.zmiss = 0;
    b.setAttribute("aria-label", c[2] || "صورة " + (i + 1));
    if (one && i) b.style.display = "none";
    tray.appendChild(b); drag(b); return b;
  });

  var hasText = cards.some(function (c) { return c[2]; }), textOnly = cards.every(function (c) { return !c[1]; });
  var ratio = textOnly ? 1.5 : hasText ? 1.05 : 1;
  function size() {
    if (!root.isConnected) return window.removeEventListener("resize", size);
    var w = tray.clientWidth, h = tray.clientHeight - 8, s = best(w, h, one ? 1 : n, ratio, 8);
    var cw = Math.min(s.w, baby ? 300 : 190 * ratio), ch = cw / ratio;
    var long = Math.max.apply(null, cards.map(function (c) { return c[2].length; }));
    var fs = Math.max(10, Math.min(22, cw / (long > 14 ? 9 : long > 8 ? 6.5 : 4.6), textOnly ? ch / 2.6 : ch / (long > 14 ? 6 : 4.6)));
    els.forEach(function (e) { e.style.width = cw + "px"; e.style.height = ch + "px"; e.style.fontSize = fs + "px"; });
    bins.forEach(function (bin, k) {
      var into = bin.querySelector(".zso-in"), need = cards.filter(function (c) { return c[0] === k; }).length;
      var t = best(into.clientWidth, into.clientHeight - 4, Math.max(1, need), ratio, 4);
      var tw = Math.min(t.w, baby ? 130 : 110 * ratio), f = Math.max(8, Math.min(16, tw / (long > 14 ? 9 : long > 8 ? 6.5 : 4.6), tw / ratio / (textOnly ? 2.6 : long > 14 ? 6 : 4.6)));
      bin.zthumb = [tw, tw / ratio, f];
      [].forEach.call(into.children, function (g) { g.classList.toggle("tiny", tw < 58); g.style.width = tw + "px"; g.style.height = tw / ratio + "px"; g.style.fontSize = f + "px"; });
    });
  }

  function pick(card) {
    if (sel) sel.classList.remove("sel");
    sel = card; card.classList.add("sel");
  }
  function mark() { bins.forEach(function (b, k) { b.classList.toggle("hint", !!sel && sel.zmiss >= (S.read ? 2 : 1) && +sel.dataset.bin === k); }); }
  function stars(x, y) {
    for (var i = 0; i < 8; i++) {
      var s = el("img", "zso-star"); s.src = o.img("2b50"); s.alt = "";
      s.style.left = x - 14 + "px"; s.style.top = y - 14 + "px";
      s.style.setProperty("--x", Math.cos(i * Math.PI / 4) * 70 + "px"); s.style.setProperty("--y", Math.sin(i * Math.PI / 4) * 70 + "px");
      document.body.appendChild(s); setTimeout(s.remove.bind(s), 900);
    }
  }
  function place(card, k, from) {
    if (busy || card.classList.contains("done")) return;
    var c = card.zc, bin = bins[k];
    if (c[0] !== k) {
      pick(card); card.zmiss++;
      card.classList.remove("no"); void card.offsetWidth; card.classList.add("no");
      sound("s/boing.mp3");
      owl.src = o.img("owl:encouraging");
      fb.className = "zso-fb"; fb.textContent = S.read ? "حاول مرة أخرى" + (card.zmiss > 1 && L.why ? ". " + L.why[c[0]] : "") : "";
      mark(); return;
    }
    busy = true; if (!card.zmiss) first++;
    bins.forEach(function (b) { b.classList.remove("hint", "over"); });
    var a = from || card.getBoundingClientRect(), t = bin.querySelector(".zso-in").getBoundingClientRect();
    var fly = card.cloneNode(true); fly.className = "zso-card zso-ghost";
    fly.style.cssText += ";left:" + (from ? from.x : a.left + a.width / 2) + "px;top:" + (from ? from.y : a.top + a.height / 2) + "px";
    document.body.appendChild(fly);
    card.classList.add("done"); card.classList.remove("sel"); sel = null; if (one) card.style.display = "none";
    void fly.offsetWidth; fly.classList.add("fly");
    fly.style.left = t.left + t.width / 2 + "px"; fly.style.top = t.top + t.height / 2 + "px";
    setTimeout(function () {
      fly.remove();
      if (!root.isConnected) return;
      var z = bin.zthumb, g = el("span", "zso-got" + (z[0] < 58 ? " tiny" : ""), face(c));
      g.style.width = z[0] + "px"; g.style.height = z[1] + "px"; g.style.fontSize = z[2] + "px";
      bin.querySelector(".zso-in").appendChild(g);
      stars(t.left + t.width / 2, t.top + t.height / 2);
      sound("s/chime.mp3");
      if (c[3]) setTimeout(function () { sound("v/" + c[3] + ".mp3", true); }, 350);
      owl.src = o.img("owl:success");
      fb.className = "zso-fb ok"; fb.textContent = S.read ? "أحسنت!" : "";
      dots.children[placed].className = "on"; placed++; busy = false;
      if (placed === n) {
        setTimeout(function () { sound(["gen_mumtaz.mp3", "gen_ahsanta.mp3", "gen_raee.mp3"][placed % 3], true); }, c[3] ? 1500 : 300);
        setTimeout(function () { root.isConnected && o.done(first, n); }, 1200);
      } else if (one) { els[placed].style.display = ""; pick(els[placed]); }
    }, 420);
  }
  function over(x, y) {
    return bins.filter(function (b) { var r = b.getBoundingClientRect(); return x > r.left - 10 && x < r.right + 10 && y > r.top - 10 && y < r.bottom + 10; })[0];
  }
  function drag(card) {
    card.addEventListener("pointerdown", function (e) {
      if (e.button > 0 || busy || card.classList.contains("done")) return;
      e.preventDefault();
      var x0 = e.clientX, y0 = e.clientY, ghost = null, r = card.getBoundingClientRect();
      pick(card); mark();
      function move(ev) {
        if (ev.pointerId !== e.pointerId) return;
        if (!ghost) {
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < (baby ? 14 : 8)) return;
          ghost = card.cloneNode(true); ghost.className = "zso-card zso-ghost";
          ghost.style.width = r.width + "px"; ghost.style.height = r.height + "px";
          root.appendChild(ghost); card.classList.add("lift");
        }
        ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
        var h = over(ev.clientX, ev.clientY);
        bins.forEach(function (b) { b.classList.toggle("over", b === h); });
      }
      function up(ev) {
        if (ev.pointerId !== e.pointerId) return;
        window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
        card.classList.remove("lift"); bins.forEach(function (b) { b.classList.remove("over"); });
        if (!ghost) return;
        var from = { x: ev.clientX, y: ev.clientY }; ghost.remove();
        var h = ev.type === "pointerup" && over(ev.clientX, ev.clientY);
        if (h) place(card, +h.dataset.k, from);
      }
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
    card.addEventListener("click", function (e) { if (e.detail === 0 && !busy) { pick(card); mark(); } });
  }

  if (one) pick(els[0]);
  /* تملأ اللعبة ما بقي من الشاشة دون تمرير */
  function fit() {
    if (!root.isConnected) return window.removeEventListener("resize", fit);
    var floor = window.innerHeight <= 500 ? 240 : 420;
    var top = root.getBoundingClientRect().top + (window.scrollY || 0);
    var h = Math.max(floor, window.innerHeight - top - 8);
    root.style.height = h + "px";
    var more = document.documentElement.scrollHeight - window.innerHeight;
    if (more > 0) root.style.height = Math.max(floor, h - more) + "px";
    size();
  }
  window.scrollTo(0, 0); fit(); requestAnimationFrame(fit); setTimeout(fit, 350);
  window.addEventListener("resize", fit);
}

/* ---------- الربط بمنصة الألعاب (لكل ألعاب السلسلة) ---------- */
/* g = {id، ic، title، img، colors، stages، q، done} */
function register(g) {
(window.ZEXT = window.ZEXT || []).push(function (A) {
  var zl = A.zl, ID = g.id, all = g.stages;
  function stage() {
    try {
      var k = JSON.parse(localStorage.getItem("hg_kid:" + localStorage.getItem("hg_cur")));
      if (k && k.grade) return "g" + Math.min(4, k.grade);
      if (k && k.age) return "a" + Math.min(6, k.age);
    } catch (e) {}
    return "";
  }
  var img = function (n) { return n.indexOf("owl:") === 0 ? "../images/owl/sm/owl-" + n.slice(4) + ".webp" : "../images/zad/" + n + ".webp"; };
  var snd = function (p) { return "audio/" + p; };
  function run(t, chosenStage) {
    var st = chosenStage || stage();
    if (!st) return ask(t);
    var baby = st === "a1" || st === "a2";
    /* الصغار دون قوائم: يبدأ من أول مستوى لم يكتمل */
    if (baby && !zl.done) { var v = A.zget(ID); zl.l = !v[1] ? 1 : !v[2] ? 2 : 3; zl.m = 0; zl.done = true; }
    if (!zl.done) return A.zpick(t, function () { run(t, st); });
    play(t, { stage: st, stages: all, q: g.q, level: zl.m ? 3 : zl.l, img: img, sound: snd, done: function (first, n) { A.T(t, first, n, g.done); } });
  }
  /* دون ملف طفل: يختار العمر أو الصف */
  function ask(t) {
    t.innerHTML = '<div class="row" style="flex-wrap:wrap;gap:10px;justify-content:center"></div>';
    var row = t.firstChild;
    Object.keys(all).forEach(function (k) { var b = el("button", "btn-big alt", all[k].name); b.onclick = function () { run(t, k); }; row.appendChild(b); });
  }
  if (!A.reg({ id: ID, ic: g.ic, t: g.title, s: "صنّف واكتشف مع زاد", c: g.colors, run: function (t) { run(t); } }, "a2")) return;
  A.ZGI[ID] = "zad/" + g.img + ".webp";
  A.ZA1.add(ID);
  ["a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"].forEach(function (sid) {
    var Z = A.ZCAT[sid], x = A.st.find(function (s) { return s.id === sid; });
    var want = sid[0] === "g" ? ["science"] : ["class", "match", "think", "science"];
    var c = Z && want.map(function (w) { return Z.cats.find(function (y) { return y[0] === w; }); }).filter(Boolean)[0];
    if (c && c[4].indexOf(ID) < 0) c[4].unshift(ID);
    if (x && x.games.indexOf(ID) < 0) x.games.push(ID);
  });
});
}

window.ZSORT = { play: play, STAGES: STAGES, register: register };
register({ id: "zs_hotcold", ic: "🔥", title: "الساخن والبارد", img: "1f525", colors: "linear-gradient(135deg,#F97316,#2563EB)", stages: STAGES, q: "حارّ أم بارد؟", done: "صنّفت الساخن والبارد!" });
})();
