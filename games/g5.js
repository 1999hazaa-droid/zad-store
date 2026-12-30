/* ألعاب زاد الخمس لعمر ٥ سنوات (ZG5). المحتوى كله في ZG5.data، والمحرّك يقرأ منه فقط،
   فيمكن للوحة التحكم تعديل الأسماء والمراحل والأسئلة دون لمس الكود. العملات هنا رمزية للتعليم فقط. */
(function () {
"use strict";
const IMG = "../images/zad/", OWL = "../images/owl/owl-";
const src = (n) => IMG + n + ".webp";

const data = {
  meta: [
    { id: "k5_zword", t: "مغامرة الكلمات", s: "ابنِ الجسر بالمقاطع ثم اختر الصورة", img: "i_map", c: ["#4B1E91", "#4B1E91"] },
    { id: "k5_zshop", t: "متجر زاد الصغير", s: "اجمع الطلب وادفع بنجوم اللعب", img: "i_cart", c: ["#FFC700", "#B45309"] },
    { id: "k5_zmaze", t: "عالم المتاهات", s: "خطّط الطريق بين الجزر", img: "1f5fa", c: ["#16A34A", "#166534"] },
    { id: "k5_zlab", t: "مختبر الاكتشاف", s: "توقّع ثم جرّب وشاهد", img: "i_microscope", c: ["#0EA5E9", "#0369A1"] },
    { id: "k5_ztale", t: "حكاية من اختياري", s: "اختر وشاهد قصتك ثم رتّبها", img: "i_books", c: ["#EC4899", "#BE185D"] }
  ],
  /* كل كلمة: [الكلمة، الصورة، مقاطعها] */
  words: {
    1: [["موز", "1f34c", ["مو", "ز"]], ["فيل", "1f418", ["في", "ل"]], ["قمر", "1f319", ["ق", "مر"]], ["جمل", "1f42a", ["ج", "مل"]], ["بطة", "1f986", ["ب", "طة"]], ["شمس", "2600", ["شم", "س"]]],
    2: [["سمكة", "1f41f", ["س", "م", "كة"]], ["نخلة", "1f334", ["نخ", "ل", "ة"]], ["كتاب", "i_book", ["ك", "تا", "ب"]], ["حليب", "1f95b", ["ح", "لي", "ب"]], ["قطة", "1f431", ["ق", "ط", "ة"]], ["وردة", "1f339", ["و", "ر", "دة"]]],
    3: [["تفاحة", "1f34e", ["ت", "فا", "ح", "ة"]], ["حمامة", "1f426", ["ح", "ما", "م", "ة"]], ["فراشة", "1f98b", ["ف", "را", "ش", "ة"]], ["دجاجة", "1f414", ["د", "جا", "ج", "ة"]], ["سيارة", "1f697", ["س", "يا", "ر", "ة"]], ["بالونة", "1f388", ["با", "لو", "ن", "ة"]]]
  },
  shop: {
    goods: [["تفاحة", "1f34e"], ["موزة", "1f34c"], ["خبزة", "1f35e"], ["حليب", "1f95b"], ["جزرة", "1f955"], ["كعكة", "1f36a"]],
    1: { kinds: 1, max: 3, coins: [1], price: 4 },
    2: { kinds: 2, max: 4, coins: [1, 2], price: 7 },
    3: { kinds: 3, max: 4, coins: [1, 2, 5], price: 10 }
  },
  /* خريطة الجزر: n = صفوف×أعمدة، e = الجسور، x = جسور مكسورة، k = المفتاح، g = البيت، moves = أقصى عدد خطوات */
  maze: {
    1: [
      { c: 3, r: 2, s: 0, g: 5, e: "0-1 1-2 0-3 3-4 4-5 1-4", x: "2-5" },
      { c: 3, r: 2, s: 3, g: 2, e: "3-0 0-1 3-4 4-1 1-2", x: "4-5 5-2" },
      { c: 3, r: 3, s: 6, g: 2, e: "6-3 3-4 4-5 5-2 6-7 3-0 0-1", x: "1-2 7-8 4-1" }
    ],
    2: [
      { c: 3, r: 3, s: 0, g: 8, k: 2, e: "0-1 1-2 1-4 4-7 7-8 0-3 3-6", x: "6-7 2-5 5-8" },
      { c: 3, r: 3, s: 7, g: 1, k: 3, e: "7-4 4-1 4-3 3-0 7-8 8-5 5-4", x: "0-1 2-5 6-3" },
      { c: 4, r: 3, s: 8, g: 3, k: 1, e: "8-9 9-5 5-1 1-2 2-3 8-4 4-0 9-10 10-11 11-7", x: "0-1 7-3 6-2" }
    ],
    3: [
      { c: 4, r: 3, s: 0, g: 11, k: 8, moves: 9, e: "0-1 1-2 2-3 3-7 7-11 0-4 4-8 8-9 9-10 10-11 5-9 1-5", x: "6-7 2-6" },
      { c: 4, r: 3, s: 4, g: 7, k: 2, moves: 7, e: "4-5 5-1 1-2 2-6 6-7 4-8 8-9 9-10 10-11 11-7 4-0 0-1", x: "5-6 2-3" },
      { c: 4, r: 4, s: 12, g: 3, k: 5, moves: 8, e: "12-13 13-9 9-5 5-6 6-2 2-3 12-8 8-4 4-0 0-1 1-2 13-14 14-15 15-11 11-7 9-10 10-6", x: "7-3 4-5 1-5" }
    ]
  },
  lab: {
    float: { q: "هل يطفو أم يغرق؟", items: [["كرة", "26bd", 1, "الكرة مليئة بالهواء فتطفو"], ["حجر", "x_stone", 0, "الحجر ثقيل بالنسبة لحجمه فيغرق"], ["ورقة شجر", "x_leaf", 1, "الورقة خفيفة جدا فتطفو"], ["مفتاح", "1f511", 0, "المفتاح من الحديد فيغرق"], ["بطة لعبة", "1f986", 1, "بطة اللعب مليئة بالهواء فتطفو"], ["ملعقة خشبية", "x_spoon", 1, "الملعقة الخشبية تطفو"]] },
    magnet: { q: "هل يجذبه المغناطيس؟", items: [["مفتاح", "1f511", 1, "المفتاح من الحديد فيجذبه المغناطيس"], ["ورقة شجر", "x_leaf", 0, "الورقة ليست حديدا"], ["مسمار", "x_nail", 1, "المسمار من الحديد"], ["جورب", "x_socks", 0, "القماش لا ينجذب للمغناطيس"], ["مطرقة", "x_hammer", 1, "رأس المطرقة من الحديد"], ["كرة", "26bd", 0, "الكرة لا تنجذب للمغناطيس"]] },
    shadow: { shapes: [["1f418", "الفيل"], ["1f986", "البطة"], ["1f697", "السيارة"], ["1f334", "النخلة"], ["1f98b", "الفراشة"], ["1f431", "القطة"], ["1f680", "الصاروخ"]] }
  },
  tale: {
    heroes: [["سالم", "1f9d2"], ["الأرنب", "1f430"], ["السلحفاة", "1f422"], ["القطة", "1f431"]],
    places: [["الحديقة", "1f333"], ["البحر", "1f42c"], ["المزرعة", "1f69c"], ["الفضاء", "1f680"]],
    finds: [["بالونا", "1f388"], ["مفتاحا", "1f511"], ["كتابا", "i_book"], ["بيضة", "x_egg"]],
    ends: [["شاركه مع الأصدقاء", "1f46a"], ["أعاده إلى صاحبه", "1f91d"], ["صنع منه مفاجأة", "1f389"]]
  }
};
data.tale.ends = [["يشاركه مع أصدقائه", "1f468-1f469-1f467"], ["يعيده إلى صاحبه", "1f60a"], ["يصنع منه مفاجأة", "1f389"]];

const CSS = `.z5{width:100%;max-width:520px;margin:0 auto;display:flex;flex-direction:column;align-items:center;gap:10px}
.z5 img{max-width:100%;pointer-events:none}
.z5-q{display:flex;align-items:center;gap:8px;width:100%;background:#F1EAFB;border-radius:16px;padding:8px 10px}
.z5-q img{width:52px;height:52px;object-fit:contain}
.z5-q b{flex:1;font-size:clamp(16px,4.4vw,20px);color:#4B1E91;line-height:1.5}
.z5-q button{min-width:48px;min-height:48px;border-radius:50%;border:2px solid #FFC700;background:#fff;font-size:22px;cursor:pointer}
.z5-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;width:100%}
.z5-b{min-width:72px;min-height:72px;border:2px solid #E9DFF9;border-radius:18px;background:#fff;box-shadow:0 3px 0 #E2D5F6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px 12px;font:800 16px/1.3 Cairo,Tajawal,system-ui,sans-serif;color:#4B1E91;cursor:pointer}
.z5-b img{width:64px;height:64px;object-fit:contain}
.z5-b:active{transform:translateY(2px);box-shadow:none}
.z5-b.ok{border-color:#16A34A;background:#e9fbef}
.z5-b.no{border-color:#E5A800;background:#FFF6D6;animation:z5s .35s}
.z5-b.hint{border-color:#FFC700;box-shadow:0 0 0 4px #FFC700}
.z5-b[disabled]{opacity:.45}
.z5-syl{font-size:30px;min-width:76px}
.z5-bridge{display:flex;gap:6px;justify-content:center;align-items:flex-end;width:100%;padding:18px 6px;border-radius:18px;background:linear-gradient(#eaf6ff 55%,#9bd3f5 56%)}
.z5-slot{width:64px;height:56px;border-radius:12px;border:3px dashed #4B1E91;display:flex;align-items:center;justify-content:center;font:900 28px Cairo,system-ui;color:#4B1E91;background:#fff9}
.z5-slot.f{border-style:solid;border-color:#FFC700;background:#fff}
.z5-owl{width:64px;height:64px;object-fit:contain}
.z5-word{font:900 44px/1.4 Cairo,system-ui;color:#4B1E91}
.z5-note{font-weight:800;color:#4B1E91;text-align:center;min-height:26px;margin:0}
.z5-go{min-height:52px;padding:8px 28px;border:0;border-radius:999px;background:#4B1E91;color:#fff;font:900 18px Cairo,system-ui;box-shadow:0 4px 0 #4B1E91;cursor:pointer}
.z5-basket{min-height:74px;width:100%;border:3px dashed #FFC700;border-radius:18px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;padding:6px;background:#FFF6D6}
.z5-basket button{border:0;background:none;padding:0;width:48px;height:48px;cursor:pointer}
.z5-basket button img{width:46px;height:46px}
.z5-coin{width:66px;height:66px;min-width:66px;min-height:66px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFEEB0,#FFC700);border:3px solid #E5A800;font:900 24px Cairo,system-ui;color:#5a3d00;padding:0}
.z5-map{display:grid;gap:14px 14px;width:100%;position:relative;background:linear-gradient(160deg,#bfe7ff,#8fd0f4);border-radius:20px;padding:12px;direction:ltr}
.z5-map svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.z5-isle{position:relative;z-index:1;aspect-ratio:1;max-width:74px;width:100%;justify-self:center;border-radius:50%;border:4px solid #FFE484;background:#8fd36b;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center}
.z5-isle img{width:74%;height:74%;object-fit:contain}
.z5-isle.can{border-color:#fff;box-shadow:0 0 0 4px #FFC700}
.z5-isle.seen{background:#c3e8a8}
.z5-tank{position:relative;width:100%;height:170px;border-radius:18px;overflow:hidden;background:linear-gradient(#f4fbff 38%,#7cc8f2 39%,#2f8fd0)}
.z5-tank img{position:absolute;width:72px;height:72px;object-fit:contain;left:calc(50% - 36px);top:4px;transition:top 1.1s ease-in,left .9s ease-in}
.z5-mag{position:relative;width:100%;height:150px;border-radius:18px;background:#F1EAFB}
.z5-mag .o{position:absolute;width:72px;height:72px;object-fit:contain;left:12%;top:40px;transition:left .8s ease-in}
.z5-mag .m{position:absolute;right:8%;top:30px;font-size:80px;line-height:1}
.z5-wall{position:relative;width:100%;height:190px;border-radius:18px;background:#2A1157;overflow:hidden}
.z5-wall .lamp{position:absolute;bottom:8px;font-size:46px;transition:left .9s}
.z5-wall .toy{position:absolute;bottom:14px;left:44%;width:64px;height:64px;object-fit:contain}
.z5-wall .sh{position:absolute;bottom:40px;left:70%;width:80px;height:80px;object-fit:contain;filter:brightness(0);opacity:.75;transition:transform .9s;transform-origin:bottom center;background:none}
.z5-screen{position:absolute;right:4%;top:8px;bottom:8px;width:30%;background:#FFF6D6;border-radius:12px}
.z5-scene{position:relative;width:100%;min-height:170px;border-radius:20px;background:linear-gradient(#dff1ff 60%,#bfe6a8 61%);display:flex;align-items:flex-end;justify-content:center;gap:12px;padding:10px}
.z5-scene img{width:92px;height:92px;object-fit:contain;animation:z5in .7s both}
.z5-scene img.bg{position:absolute;top:8px;right:10px;width:80px;height:80px}
@keyframes z5s{0%,100%{translate:0}30%{translate:7px}70%{translate:-7px}}
@keyframes z5in{from{opacity:0;transform:translateY(20px) scale(.8)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.z5 *{animation:none!important;transition:none!important}}`;

const rnd = (n) => Math.floor(Math.random() * n);
const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const take = (a, n) => mix(a).slice(0, n);
const img = (n, alt) => `<img src="${src(n)}" alt="${alt || ""}" draggable="false" decoding="async">`;

/* إطار جولة واحدة مشترك: السؤال + الاستماع + التلميح بعد خطأين */
function frame(stage, api, owl, text, say) {
  if (!document.getElementById("z5css")) { const s = document.createElement("style"); s.id = "z5css"; s.textContent = CSS; document.head.appendChild(s); }
  stage.innerHTML = `<div class="z5"><div class="z5-q"><img src="${OWL}${owl}.webp" alt="بومة زاد"><b></b><button type="button" class="z5-say" aria-label="استمع للتعليمات">🔊</button></div><div class="z5-body" style="display:contents"></div><p class="z5-note" role="status"></p></div>`;
  const root = stage.firstElementChild, b = root.querySelector(".z5-q b"), note = root.querySelector(".z5-note");
  let line = say || text;
  const f = {
    root, body: root.querySelector(".z5-body"), wrong: 0,
    alive: () => root.isConnected,
    ask(t, s) { b.textContent = t; line = s || t; api.say(line); },
    note(t, speak) { note.textContent = t; speak && api.say(t); },
    later: (fn, ms) => setTimeout(() => root.isConnected && fn(), ms),
    good(t) { api.buddy("ok"); f.wrong = 0; t && f.note(t, true); },
    bad(el, hintEl, t) {
      f.wrong++; api.buddy("bad");
      if (el) { el.classList.add("no"); f.later(() => el.classList.remove("no"), 500); }
      if (f.wrong >= 2 && hintEl) { hintEl.classList.add("hint"); f.note("انظر إلى المربع المضيء", true); }
      else f.note(t || "لا بأس، جرّب مرة أخرى", true);
    }
  };
  root.querySelector(".z5-say").onclick = () => api.say(line);
  f.ask(text, say);
  return f;
}
/* عدّاد المراحل: score = عدد الأسئلة التي حُلّت دون خطأ */
function rounds(stage, api, n, play, doneMsg) {
  n = Math.max(1, Math.ceil(n * (api.part || 1)));
  let i = 0, score = 0;
  const next = (clean) => {
    if (clean !== undefined) { score += clean ? 1 : 0; i++; }
    if (i >= n) return api.end(score, n, doneMsg);
    api.progress(n, i);
    play(i, next);
  };
  next();
}

/* ١) مغامرة الكلمات: اسمع الكلمة، ابنِ الجسر بمقاطعها، ثم اقرأها واختر صورتها */
function word(stage, api) {
  const lv = Math.min(api.level, 3), pool = data.words[lv], list = take(pool, api.level === 4 ? 5 : 4);
  const all = [].concat(...Object.values(data.words));
  rounds(stage, api, list.length, (i, next) => {
    const [w, pic, syl] = list[i];
    const f = frame(stage, api, "explaining", "ابنِ الجسر، كوّن كلمة " + w);
    let at = 0, clean = true;
    const extra = take([...new Set([].concat(...pool.map((x) => x[2])))].filter((s) => !syl.includes(s)), api.level === 1 ? 1 : api.level === 2 ? 2 : 3);
    f.body.innerHTML = `<div class="z5-bridge"><img class="z5-owl" src="${OWL}waiting.webp" alt="">${syl.map(() => '<span class="z5-slot"></span>').join("")}</div><div class="z5-row">${mix(syl.concat(extra)).map((s) => `<button type="button" class="z5-b z5-syl" data-s="${s}">${s}</button>`).join("")}</div>`;
    const slots = f.body.querySelectorAll(".z5-slot"), btns = [...f.body.querySelectorAll(".z5-syl")];
    btns.forEach((b) => (b.onclick = () => {
      if (at >= syl.length) return;
      if (b.dataset.s !== syl[at]) { clean = false; return f.bad(b, btns.find((x) => !x.disabled && x.dataset.s === syl[at])); }
      btns.forEach((x) => x.classList.remove("hint")); f.wrong = 0;
      slots[at].textContent = syl[at]; slots[at].classList.add("f"); b.disabled = true; at++;
      if (at === syl.length) { f.good(w); f.later(match, 1200); }
    }));
    function match() {
      f.ask("اقرأ الكلمة واختر صورتها", "اقرأ الكلمة واختر صورتها");
      f.note("");
      const opts = mix([[w, pic]].concat(take(all.filter((x) => x[1] !== pic), api.level === 1 ? 1 : 2)));
      f.body.innerHTML = `<div class="z5-word">${w}</div><div class="z5-row">${opts.map((o) => `<button type="button" class="z5-b" data-p="${o[1]}" aria-label="${o[0]}">${img(o[1])}</button>`).join("")}</div>`;
      const ps = [...f.body.querySelectorAll(".z5-row .z5-b")];
      let done = false;
      ps.forEach((b) => (b.onclick = () => {
        if (done) return;
        if (b.dataset.p !== pic) { clean = false; return f.bad(b, ps.find((x) => x.dataset.p === pic)); }
        done = true; b.classList.add("ok"); f.good("أحسنت، هذه " + w); f.later(() => next(clean), 1500);
      }));
    }
  }, "عبرت الجسور كلها وقرأت الكلمات");
}

/* ٢) متجر زاد الصغير: اجمع طلب الزبون بالعدد، ثم ادفع بنجوم اللعب */
function shop(stage, api) {
  const lv = Math.min(api.level, 3), cfg = data.shop[lv], N = api.level === 4 ? 4 : 3;
  const num = ["", "واحدة", "اثنتين", "ثلاثا", "أربعا", "خمسا"];
  rounds(stage, api, N, (i, next) => {
    const goods = take(data.shop.goods, Math.max(3, cfg.kinds + 1)), want = goods.slice(0, cfg.kinds).map((g) => [g, 1 + rnd(cfg.max)]);
    const f = frame(stage, api, "welcome", "حضّر طلب الزبون ثم اضغط جاهز");
    let clean = true; const basket = [];
    f.body.innerHTML = `<div class="z5-row">${want.map(([g, n]) => `<div class="z5-b" aria-label="${g[0]} ${n}">${img(g[1])}<span>× ${n}</span></div>`).join("")}</div><div class="z5-basket" aria-label="السلة"></div><div class="z5-row">${mix(goods).map((g) => `<button type="button" class="z5-b" data-g="${g[1]}" aria-label="أضف ${g[0]}">${img(g[1])}</button>`).join("")}</div><button type="button" class="z5-go">جاهز</button>`;
    const bk = f.body.querySelector(".z5-basket");
    const paint = () => { bk.innerHTML = basket.map((p, k) => `<button type="button" data-k="${k}" aria-label="أرجع">${img(p)}</button>`).join(""); bk.querySelectorAll("button").forEach((b) => (b.onclick = () => { basket.splice(+b.dataset.k, 1); paint(); })); };
    f.body.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { if (basket.length >= 14) return; basket.push(b.dataset.g); paint(); const c = basket.filter((x) => x === b.dataset.g).length; c <= 5 && api.say(["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة"][c]); }));
    f.body.querySelector(".z5-go").onclick = () => {
      const cnt = (p) => basket.filter((x) => x === p).length;
      const miss = want.find(([g, n]) => cnt(g[1]) !== n), other = basket.some((p) => !want.some(([g]) => g[1] === p));
      if (!miss && !other) { f.good("الطلب كامل"); return f.later(pay, 1100); }
      clean = false;
      f.bad(null, null, miss ? (cnt(miss[0][1]) < miss[1] ? "ينقصنا، نريد " : "زادت، نريد ") + num[miss[1]] + " من " + miss[0][0] : "في السلة شيء لم يطلبه الزبون، اضغطه لترجعه");
    };
    function pay() {
      const price = 2 + rnd(cfg.price - 1);
      f.ask("الثمن " + price + " من نجوم اللعب، ضعها في الصندوق", "ادفع " + price + " من نجوم اللعب"); f.note("");
      const paid = [];
      f.body.innerHTML = `<div class="z5-word">⭐ ${price}</div><div class="z5-basket" aria-label="صندوق الدفع"></div><div class="z5-row">${cfg.coins.map((c) => `<button type="button" class="z5-b z5-coin" data-c="${c}" aria-label="قطعة ${c}">${c}⭐</button>`).join("")}</div><button type="button" class="z5-go">ادفع</button>`;
      const box = f.body.querySelector(".z5-basket"), sum = () => paid.reduce((a, b) => a + b, 0);
      const draw = () => { box.innerHTML = paid.map((c, k) => `<button type="button" class="z5-b z5-coin" data-k="${k}" style="width:48px;height:48px;min-width:48px;min-height:48px;font-size:17px" aria-label="أرجع ${c}">${c}⭐</button>`).join(""); box.querySelectorAll("button").forEach((b) => (b.onclick = () => { paid.splice(+b.dataset.k, 1); draw(); })); };
      f.body.querySelectorAll(".z5-row [data-c]").forEach((b) => (b.onclick = () => { if (sum() >= 15) return; paid.push(+b.dataset.c); draw(); }));
      let done = false;
      f.body.querySelector(".z5-go").onclick = () => {
        if (done) return;
        const s = sum();
        if (s === price) { done = true; f.good("شكرا لك، الحساب صحيح"); return f.later(() => next(clean), 1500); }
        clean = false; f.bad(null, null, s < price ? "المبلغ أقل، أضف نجوما" : "المبلغ أكثر، أرجع نجوما");
      };
    }
  }, "خدمت كل الزبائن في متجر زاد");
}

/* ٣) عالم المتاهات: جزر وجسور؛ خطّط الطريق، خذ المفتاح، وتجنّب الجسور المكسورة */
function maze(stage, api) {
  const lv = Math.min(api.level, 3), maps = data.maze[lv];
  const pairs = (s) => (s || "").split(" ").filter(Boolean).map((p) => p.split("-").map(Number));
  rounds(stage, api, maps.length, (i, next) => {
    const m = maps[i], E = pairs(m.e), X = pairs(m.x);
    const text = m.moves ? "خذ المفتاح وصل البيت في " + m.moves + " خطوات" : m.k !== undefined ? "خذ المفتاح أولا ثم اذهب إلى البيت" : "أوصل زاد إلى البيت على الجسور السليمة";
    const f = frame(stage, api, "thinking", text);
    let at, key, left, clean = true, seen;
    const linked = (a, b) => E.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    const xy = (n) => [((n % m.c) + 0.5) * (100 / m.c), (Math.floor(n / m.c) + 0.5) * (100 / m.r)];
    const line = ([a, b], broken) => { const [x1, y1] = xy(a), [x2, y2] = xy(b); return `<line x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%" stroke="${broken ? "#b45309" : "#8b5a2b"}" stroke-width="${broken ? 6 : 10}" stroke-linecap="round"${broken ? ' stroke-dasharray="6 16"' : ""}/>`; };
    function reset() { at = m.s; key = m.k === undefined; left = m.moves || 0; seen = new Set([at]); draw(); }
    function draw() {
      f.body.innerHTML = `<div class="z5-map" style="grid-template-columns:repeat(${m.c},1fr)"><svg aria-hidden="true">${E.map((p) => line(p)).join("")}${X.map((p) => line(p, 1)).join("")}</svg>${Array.from({ length: m.c * m.r }, (_, n) => {
        const icon = n === at ? `<img src="${OWL}face.webp" alt="زاد">` : n === m.g ? img("1f3e0", "البيت") : !key && n === m.k ? img("1f5dd", "المفتاح") : "";
        return `<button type="button" class="z5-isle${linked(at, n) ? " can" : ""}${seen.has(n) ? " seen" : ""}" data-n="${n}" aria-label="جزيرة ${n + 1}">${icon}</button>`;
      }).join("")}</div>${m.moves ? `<div class="z5-word" style="font-size:24px">👣 بقي ${left}</div>` : ""}<button type="button" class="z5-go">من البداية</button>`;
      f.body.querySelector(".z5-go").onclick = () => { f.note(""); reset(); };
      f.body.querySelectorAll(".z5-isle").forEach((b) => (b.onclick = () => {
        const n = +b.dataset.n;
        if (n === at) return;
        if (!linked(at, n)) { clean = false; return f.bad(b, null, X.some((p) => p.includes(n) && p.includes(at)) ? "هذا الجسر مكسور، ابحث عن طريق آخر" : "اختر جزيرة قريبة يصل إليها جسر"); }
        at = n; seen.add(n); if (m.moves) left--;
        if (!key && at === m.k) { key = true; f.good("أخذنا المفتاح"); }
        if (at === m.g && key) { draw(); f.good("وصلنا إلى البيت"); return f.later(() => next(clean), 1400); }
        if (at === m.g) f.note("البيت مقفل، نحتاج المفتاح", true);
        if (m.moves && left <= 0) { clean = false; draw(); f.note("انتهت الخطوات، لنخطط من جديد", true); return f.later(reset, 1600); }
        draw();
      }));
    }
    reset();
  }, "خططت الطريق ووصلت إلى كل البيوت");
}

/* ٤) مختبر الاكتشاف: توقّع، ثم شاهد التجربة، ثم اعرف السبب */
function lab(stage, api) {
  const lv = api.level, L = data.lab, sh = L.shadow.shapes;
  const plan = mix([].concat(
    take(L.float.items, lv >= 3 ? 3 : 2).map((x) => ["float", x]),
    take(L.magnet.items, lv >= 3 ? 2 : 2).map((x) => ["magnet", x]),
    take(sh, lv === 1 ? 1 : 2).map((x) => ["shadow", x])
  )).slice(0, lv === 1 ? 4 : lv === 2 ? 5 : 6);
  rounds(stage, api, plan.length, (i, next) => {
    const [kind, it] = plan[i];
    let done = false, q, scene, opts, right, why, run;
    if (kind === "shadow") {
      const near = rnd(2) === 1;
      q = near ? "إذا اقترب المصباح من " + it[1] + " كيف يصير الظل؟" : "إذا ابتعد المصباح عن " + it[1] + " كيف يصير الظل؟";
      scene = `<div class="z5-wall"><div class="z5-screen"></div><span class="lamp" style="left:16%">🔦</span><img class="toy" src="${src(it[0])}" alt="${it[1]}"><img class="sh" src="${src(it[0])}" alt="الظل" style="transform:scale(1)"></div>`;
      opts = [["big", "أكبر", "⬆️"], ["small", "أصغر", "⬇️"]]; right = near ? "big" : "small";
      why = near ? "كلما اقترب الضوء كبر الظل" : "كلما ابتعد الضوء صغر الظل";
      run = (root) => { root.querySelector(".lamp").style.left = near ? "30%" : "2%"; root.querySelector(".sh").style.transform = near ? "scale(1.7)" : "scale(.6)"; };
    } else {
      const fl = kind === "float";
      q = (fl ? L.float.q : L.magnet.q) + " " + it[0];
      scene = fl ? `<div class="z5-tank"><img src="${src(it[1])}" alt="${it[0]}"></div>` : `<div class="z5-mag"><img class="o" src="${src(it[1])}" alt="${it[0]}"><span class="m" role="img" aria-label="مغناطيس">🧲</span></div>`;
      opts = fl ? [["1", "يطفو", "🛟"], ["0", "يغرق", "⚓"]] : [["1", "يجذبه", "🧲"], ["0", "لا يجذبه", "✋"]];
      right = String(it[2]); why = it[3];
      run = (root) => {
        if (fl) root.querySelector(".z5-tank img").style.top = it[2] ? "34px" : "96px";
        else if (it[2]) root.querySelector(".o").style.left = "62%";
      };
    }
    const f = frame(stage, api, "learning", q);
    f.body.innerHTML = `${scene}<div class="z5-row">${opts.map((o) => `<button type="button" class="z5-b" data-v="${o[0]}"><span style="font-size:34px">${o[2]}</span><span>${o[1]}</span></button>`).join("")}</div>`;
    f.note("ماذا تتوقع؟");
    f.body.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => {
      if (done) return; done = true;
      const ok = b.dataset.v === right;
      b.classList.add("hint"); f.note("لنشاهد ما يحدث", true); run(f.root);
      f.later(() => {
        api.buddy("ok"); f.body.querySelector(`[data-v="${right}"]`).classList.add("ok");
        f.note((ok ? "توقعك صحيح، " : "اكتشفنا شيئا جديدا، ") + why, true);
        const go = document.createElement("button"); go.type = "button"; go.className = "z5-go"; go.textContent = "التالي"; go.onclick = () => next(ok); f.body.appendChild(go);
      }, 1500);
    }));
  }, "أكملت تجارب المختبر");
}

/* ٥) حكاية من اختياري: اختر البطل والمكان والشيء والنهاية، شاهد القصة، ثم رتّب أحداثها */
function tale(stage, api) {
  const T = data.tale, n = api.level === 1 ? 2 : api.level === 2 ? 3 : 4;
  const picks = {};
  const steps = [["hero", "من بطل الحكاية؟", take(T.heroes, n)], ["place", "أين تحدث الحكاية؟", take(T.places, n)], ["find", "ماذا وجد البطل؟", take(T.finds, n)], ["end", "ماذا سيفعل به؟", T.ends.slice(0, Math.max(2, Math.min(n, 3)))]];
  const TOTAL = steps.length + 1;
  function choose(i) {
    if (i >= steps.length) return show(0);
    const [k, q, list] = steps[i];
    api.progress(TOTAL, i);
    const f = frame(stage, api, "welcome", q);
    f.body.innerHTML = `<div class="z5-row">${list.map((o, j) => `<button type="button" class="z5-b" data-j="${j}">${img(o[1])}<span>${o[0]}</span></button>`).join("")}</div>`;
    let done = false;
    f.body.querySelectorAll("[data-j]").forEach((b) => (b.onclick = () => { if (done) return; done = true; picks[k] = list[+b.dataset.j]; b.classList.add("ok"); api.say(picks[k][0]); f.later(() => choose(i + 1), 900); }));
  }
  function scenes() {
    const { hero: h, place: p, find: d, end: e } = picks;
    return [
      ["ذهب " + h[0] + " إلى " + p[0], [h[1]], p[1]],
      ["وهناك وجد " + d[0], [h[1], d[1]], p[1]],
      ["ففكر " + h[0] + " في الأمر", [h[1], "1f4a1"], p[1]],
      ["ثم قرر أن " + e[0], [h[1], d[1], e[1]], p[1]]
    ].map(([t, a, bg]) => [h[0] === "السلحفاة" || h[0] === "القطة" ? t.replace("ذهب", "ذهبت").replace("وجد", "وجدت").replace("ففكر", "ففكرت").replace("قرر", "قررت").replace("يشاركه", "تشاركه").replace("يعيده", "تعيده").replace("يصنع", "تصنع").replace("أصدقائه", "أصدقائها") : t, a, bg]);
  }
  const picture = ([, a, bg]) => `<img class="bg" src="${src(bg)}" alt="">${a.map((x, j) => `<img src="${src(x)}" alt="" style="animation-delay:${j * 0.35}s">`).join("")}`;
  function show(j) {
    const S = scenes(), s = S[j];
    api.progress(TOTAL, steps.length);
    const f = frame(stage, api, "explaining", s[0]);
    f.body.innerHTML = `<div class="z5-scene">${picture(s)}</div><button type="button" class="z5-go">${j < S.length - 1 ? "التالي" : "رتّب القصة"}</button>`;
    f.body.querySelector(".z5-go").onclick = () => (j < S.length - 1 ? show(j + 1) : order());
  }
  function order() {
    const S = scenes(), use = api.level === 1 ? [0, 3] : api.level === 2 ? [0, 1, 3] : [0, 1, 2, 3];
    const f = frame(stage, api, "thinking", "ماذا حدث أولا؟ اضغط الصور بالترتيب");
    f.body.innerHTML = `<div class="z5-row">${mix(use).map((j) => `<button type="button" class="z5-b" data-j="${j}" aria-label="${S[j][0]}" style="min-width:132px">${`<span style="display:flex">${S[j][1].map((x) => `<img src="${src(x)}" alt="" style="width:40px;height:40px">`).join("")}</span>`}<span class="z5-n"></span></button>`).join("")}</div>`;
    let at = 0, clean = true;
    const bs = [...f.body.querySelectorAll("[data-j]")];
    bs.forEach((b) => (b.onclick = () => {
      if (at >= use.length || b.classList.contains("ok")) return;
      if (+b.dataset.j !== use[at]) { clean = false; api.say(S[+b.dataset.j][0]); return f.bad(b, bs.find((x) => +x.dataset.j === use[at]), "ليس بعد، ماذا حدث قبله؟"); }
      bs.forEach((x) => x.classList.remove("hint")); f.wrong = 0;
      b.classList.add("ok"); b.querySelector(".z5-n").textContent = ++at; api.say(S[use[at - 1]][0]);
      if (at === use.length) { api.buddy("ok"); f.note("رتبت حكايتك كلها"); f.later(() => api.end(clean ? TOTAL : TOTAL - 1, TOTAL, "صنعت حكاية من اختيارك"), 2200); }
    }));
  }
  choose(0);
}

/* تعديلات لوحة التحكم على الأسئلة (جدول game_content إن وُجد). كل نص يُنظَّف قبل عرضه، والقائمة الناقصة تُهمل. */
const SCHEMA = {
  k5_zword: [["w1", 5], ["w2", 5], ["w3", 5]], k5_zshop: [["goods", 4]],
  k5_zlab: [["float", 3], ["magnet", 2], ["shadow", 2]], k5_ztale: [["heroes", 4], ["places", 4], ["finds", 4], ["ends", 2]]
};
const clean = (v) => String(v == null ? "" : v).replace(/[<>"'&`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
const PIC = /^[A-Za-z0-9_-]{1,30}$/;
function convert(key, r) {
  const n = clean(r.n), p = PIC.test(r.p || "") ? r.p : "";
  if (!n || !p) return null;
  if (key[0] === "w" && key.length === 2) { const syl = clean(r.s).split(" ").filter(Boolean); return syl.length > 1 && syl.join("") === n ? [n, p, syl] : null; }
  if (key === "float" || key === "magnet") return [n, p, r.a ? 1 : 0, clean(r.y) || n];
  if (key === "shadow") return [p, n];
  return [n, p];
}
function apply(id, content) {
  (SCHEMA[id] || []).forEach(([key, min]) => {
    const rows = content && Array.isArray(content[key]) ? content[key].slice(0, 30).map((r) => r && convert(key, r)).filter(Boolean) : [];
    if (rows.length < min) return;
    if (key[0] === "w" && key.length === 2) data.words[key[1]] = rows;
    else if (key === "goods") data.shop.goods = rows;
    else if (key === "float" || key === "magnet") data.lab[key].items = rows;
    else if (key === "shadow") data.lab.shadow.shapes = rows;
    else data.tale[key] = rows;
  });
}
const loaded = {};
function load(id, opts) {
  if (!opts || !opts.url || !SCHEMA[id]) return null;
  if (!loaded[id]) {
    const c = new AbortController(), tm = setTimeout(() => c.abort(), 1500);
    loaded[id] = fetch(opts.url + "/rest/v1/game_content?select=data&game_id=eq." + id, { headers: { apikey: opts.key, Authorization: "Bearer " + opts.key }, signal: c.signal })
      .then((r) => (r.ok ? r.json() : [])).then((rows) => { clearTimeout(tm); rows[0] && apply(id, rows[0].data); }).catch(() => {});
  }
  return loaded[id];
}
const PLAY = { k5_zword: word, k5_zshop: shop, k5_zmaze: maze, k5_zlab: lab, k5_ztale: tale };
window.ZG5 = {
  data, apply, SCHEMA,
  run(id, stage, api) {
    /* المراحل (١–٣) تقصّر الجولة، والصعوبة (سهل/عادي/متقدّم) تنزل أو ترفع المستوى خطوة */
    const m = (api.meta && api.meta(id)) || {};
    api = Object.assign({}, api, { level: Math.max(1, Math.min(4, api.level + (m.diff || 2) - 2)), part: (m.stages || 3) / 3 });
    const go = () => PLAY[id](stage, api), wait = load(id, api.db);
    wait ? wait.then(() => stage.isConnected && go()) : go();
  }
};
})();
