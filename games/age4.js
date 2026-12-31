/* ألعاب زاد لعمر ٤ سنوات: محقق زاد، مدينة الحروف، مهندس البناء، مطبخ زاد، تحدي الكنز.
   تُحمَّل قبل games.js وتسجّل نفسها عبر window.ZEXT. المحتوى كله في DATA ليسهل تعديله.
   منشورة للزوار؛ ‎?za4=0‎ يخفيها في متصفح واحد. */
(() => {
"use strict";
let on = true;
try {
  const q = location.search;
  /[?&]za4=0/.test(q) && sessionStorage.setItem("za4", "0");
  /[?&]za4=1/.test(q) && sessionStorage.removeItem("za4");
  on = sessionStorage.getItem("za4") !== "0";
} catch { on = !/[?&]za4=0/.test(location.search); }

const DATA = {
  /* اسم كل صورة كما يُنطق */
  names: {
    teddy: "الدب", ball: "الكرة", book: "الكتاب", clock: "الساعة", bag: "الحقيبة", pencil: "القلم", key: "المفتاح", lamp: "المصباح",
    chair: "الكرسي", bed: "السرير", socks: "الجورب", shoes: "الحذاء", kite: "الطائرة الورقية", box: "الصندوق",
    butterfly: "الفراشة", bee: "النحلة", bird: "العصفور", tulip: "الزهرة", rabbit: "الأرنب", ladybug: "الدعسوقة", can: "مرشّة الماء",
    pot_flower: "أصيص الورد", frog: "الضفدع", cat: "القطة", leaf: "ورقة الشجر", strawberry: "الفراولة", snail: "السلحفاة",
    apple: "التفاحة", banana: "الموزة", bread: "الخبز", milk: "الحليب", cheese: "الجبن", spoon: "الملعقة", pot: "القِدر",
    egg: "البيضة", carrot: "الجزرة", plate: "الطبق", cake: "الكعكة", orange: "البرتقالة", grape: "العنب", honey: "العسل"
  },
  img: {
    teddy: "1f9f8", ball: "26bd", book: "1f4d6", clock: "23f0", bag: "1f392", pencil: "270f", key: "1f511", lamp: "i_lamp",
    chair: "i_chair", bed: "x_bed", socks: "x_socks", shoes: "x_shoes", kite: "1fa81", box: "x_box",
    butterfly: "1f98b", bee: "1f41d", bird: "1f426", tulip: "1f337", rabbit: "1f430", ladybug: "x_ladybug", can: "x_wcan",
    pot_flower: "x_flowerpot", frog: "1f438", cat: "1f431", leaf: "x_leaf", strawberry: "1f353", snail: "1f422",
    apple: "1f34e", banana: "1f34c", bread: "1f35e", milk: "1f95b", cheese: "1f9c0", spoon: "x_spoon", pot: "x_pot",
    egg: "x_egg", carrot: "1f955", plate: "1f37d", cake: "1f382", orange: "1f34a", grape: "1f347", honey: "1f36f"
  },
  scenes: [
    { id: "room", title: "في الغرفة", items: "teddy ball book clock bag pencil key lamp chair bed socks shoes kite box".split(" ") },
    { id: "garden", title: "في الحديقة", items: "butterfly bee bird tulip rabbit ladybug can pot_flower frog cat leaf strawberry snail ball".split(" ") },
    { id: "kitchen", title: "في المطبخ", items: "apple banana bread milk cheese spoon pot egg carrot plate cake orange grape honey".split(" ") }
  ],
  /* محقق: عدد المطلوب وعدد الصور في المشهد لكل مستوى */
  find: [[3, 7], [4, 10], [6, 14]],
  /* مدينة الحروف: الحرف، اسمه، الكلمة، الصورة */
  letters: [
    ["أ", "الألف", "أَرنب", "1f430"], ["ب", "الباء", "بَطّة", "1f986"], ["ت", "التاء", "تُفّاحة", "1f34e"], ["ج", "الجيم", "جَمَل", "1f42a"],
    ["ح", "الحاء", "حِصان", "1f434"], ["خ", "الخاء", "خَروف", "1f411"], ["د", "الدال", "دِيك", "1f413"], ["ز", "الزاي", "زَرافة", "1f992"],
    ["س", "السين", "سَمَكة", "1f41f"], ["ش", "الشين", "شَمس", "2600"], ["ع", "العين", "عِنَب", "1f347"], ["ف", "الفاء", "فِيل", "1f418"],
    ["ق", "القاف", "قَمَر", "1f319"], ["ك", "الكاف", "كِتاب", "1f4d6"], ["ل", "اللام", "لَيمون", "1f34b"], ["م", "الميم", "مَوز", "1f34c"],
    ["ن", "النون", "نَحلة", "1f41d"], ["و", "الواو", "وَردة", "1f339"]
  ],
  stations: [["البيت", "1f3e1"], ["المدرسة", "i_books"], ["الحديقة", "1f333"], ["السوق", "1f6d2"], ["المسجد", "1f54c"], ["القلعة", "i_castle"]],
  city: [[4, 2], [5, 3], [6, 4]], /* [عدد المحطات، عدد الحروف المعروضة] */
  /* مهندس البناء: كل قطعة [نوع، لون، س، ص، عرض، ارتفاع] على شبكة ٦×٦ (ص=٠ أعلى) */
  builds: [
    [ /* تعلّم */
      { n: "البرج", p: [["box", "p", 2, 4, 2, 2], ["box", "g", 2, 2, 2, 2], ["tri", "r", 2, 0, 2, 2]] },
      { n: "البيت", p: [["box", "g", 1, 3, 4, 3], ["tri", "p", 1, 1, 4, 2], ["door", "b", 2, 4, 2, 2]] },
      { n: "الجسر", p: [["box", "p", 0, 4, 1, 2], ["box", "p", 5, 4, 1, 2], ["beam", "g", 0, 3, 6, 1]] }
    ],
    [ /* تدريب */
      { n: "البيت", p: [["box", "g", 1, 3, 4, 3], ["tri", "r", 1, 1, 4, 2], ["box", "p", 4, 0, 1, 2], ["door", "b", 2, 4, 1, 2], ["win", "b", 3, 4, 1, 1]] },
      { n: "البرج العالي", p: [["box", "p", 1, 5, 4, 1], ["box", "g", 2, 3, 2, 2], ["box", "b", 2, 2, 2, 1], ["box", "r", 2, 1, 2, 1], ["tri", "p", 2, 0, 2, 1]] },
      { n: "الجسر", p: [["box", "p", 0, 3, 1, 3], ["box", "p", 5, 3, 1, 3], ["arch", "b", 1, 3, 4, 3], ["beam", "g", 0, 2, 6, 1], ["box", "r", 0, 1, 1, 1], ["box", "r", 5, 1, 1, 1]] }
    ],
    [ /* تحدّي */
      { n: "القلعة", p: [["box", "p", 0, 2, 2, 4], ["box", "p", 4, 2, 2, 4], ["box", "g", 2, 3, 2, 3], ["door", "b", 2, 4, 2, 2], ["tri", "r", 0, 0, 2, 2], ["tri", "r", 4, 0, 2, 2], ["win", "g", 2, 3, 2, 1]] },
      { n: "المدرسة", p: [["box", "g", 0, 3, 6, 3], ["tri", "p", 1, 1, 4, 2], ["door", "r", 2, 4, 2, 2], ["win", "b", 0, 3, 1, 1], ["win", "b", 5, 3, 1, 1], ["win", "b", 2, 3, 2, 1], ["box", "r", 0, 2, 1, 1]] },
      { n: "الجسر الكبير", p: [["box", "p", 0, 4, 1, 2], ["box", "p", 2, 4, 2, 2], ["box", "p", 5, 4, 1, 2], ["beam", "g", 0, 3, 6, 1], ["box", "b", 0, 2, 1, 1], ["box", "b", 5, 2, 1, 1], ["beam", "r", 0, 1, 6, 1]] }
    ]
  ],
  /* مطبخ زاد: كل خطوة [الكلام، الصورة، صورة صغيرة] */
  recipes: [
    { n: "سلطة الفواكه", s: [["اغسل يديك بالماء والصابون", "x_hand", "1f9fc"], ["اغسل الفواكه", "1f34e", "1f4a7"], ["قشّر الموزة", "x_peel", "1f34c"], ["ضع الفواكه في السلة", "1f9fa", "1f347"], ["كُل السلطة اللذيذة", "1f353", "i_smile"]] },
    { n: "شطيرة الجبن", s: [["اغسل يديك بالماء والصابون", "x_hand", "1f9fc"], ["خذ الخبز", "1f35e", ""], ["ضع الجبن على الخبز", "1f9c0", "1f35e"], ["أضف الخيار", "1f952", "1f35e"], ["ضع الشطيرة في الطبق", "1f37d", "1f35e"]] },
    { n: "الحليب بالعسل", s: [["اغسل يديك بالماء والصابون", "x_hand", "1f9fc"], ["صبّ الحليب في الكوب", "1f95b", ""], ["أضف ملعقة عسل", "1f36f", "x_spoon"], ["حرّك الحليب بالملعقة", "x_spoon", "1f95b"], ["اشرب الحليب", "1f95b", "i_smile"]] }
  ],
  /* [الطعام الصحي، غير الصحي] */
  healthy: [[["1f34e", "تفاحة"], ["1f36c", "حلوى"]], [["1f955", "جزر"], ["1f36b", "شوكولاتة"]], [["1f95b", "حليب"], ["1f382", "كعكة"]]],
  kitchen: [3, 4, 5], /* عدد الخطوات لكل مستوى */
  treasure: [{ stops: 4, max: 4, dirs: 2 }, { stops: 5, max: 6, dirs: 4 }, { stops: 6, max: 9, dirs: 4 }]
};
/* ---------- تعديلات لوحة التحكم على المحتوى (جدول game_content). كل نص يُنظَّف، والقائمة الناقصة تُهمل ---------- */
const T1 = (k, label) => [k, label, "text"], P1 = (k, label) => [k, label, "pic"];
const ITEM = [T1("name", "الاسم المنطوق"), P1("pic", "الصورة")];
const STEP = [T1("text", "الخطوة"), P1("pic", "الصورة"), ["pic2", "صورة صغيرة", "pic2"]];
const SCHEMA = {
  k4_detective: DATA.scenes.map((s) => [s.id, "أشياء المشهد " + s.title, 14, ITEM]),
  k4_city: [["letters", "الحروف والكلمات", 6, [T1("ch", "الحرف"), T1("name", "اسم الحرف"), T1("word", "الكلمة"), P1("pic", "الصورة")]]],
  k4_builder: [["names", "أسماء المباني (٩ بالترتيب: تعلّم ثم تدريب ثم تحدّي)", 9, [T1("n", "اسم المبنى")]]],
  k4_kitchen: DATA.recipes.map((r, i) => ["r" + i, "خطوات " + r.n + " (بالترتيب)", 5, STEP]).concat([["healthy", "أسئلة الطعام الصحي", 3, [T1("good", "الطعام الصحي"), P1("goodPic", "صورته"), T1("bad", "غير الصحي"), P1("badPic", "صورته")]]]),
  k4_treasure: [["things", "أشياء العدّ (الاسم بصيغة الجمع)", 2, [T1("plural", "مثل: تفاحات"), P1("pic", "الصورة")]]]
};
const THINGS = [["1f34e", "تفاحات"], ["1f34c", "موزات"], ["26bd", "كرات"], ["1f511", "مفاتيح"], ["1f337", "زهرات"], ["1f353", "حبات فراولة"]];
const clean = (v) => String(v == null ? "" : v).replace(/[<>"'&`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
const PIC = /^[A-Za-z0-9_-]{1,30}$/;
/* صف صالح أو null */
function row(fields, r) {
  const o = {};
  for (const [k, , type] of fields) {
    const v = type === "text" ? clean(r && r[k]) : String((r && r[k]) || "");
    if (type === "pic2" && !v) { o[k] = ""; continue; }
    if (!v || (type !== "text" && !PIC.test(v))) return null;
    o[k] = v;
  }
  return o;
}
/* المحتوى الأصلي بصيغة صفوف اللوحة */
function rowsOf(id, key) {
  if (id === "k4_detective") return DATA.scenes.find((s) => s.id === key).items.map((k) => ({ name: DATA.names[k], pic: DATA.img[k] }));
  if (id === "k4_city") return DATA.letters.map(([ch, name, word, pic]) => ({ ch, name, word, pic }));
  if (id === "k4_builder") return DATA.builds.flat().map((b) => ({ n: b.n }));
  if (id === "k4_treasure") return THINGS.map(([pic, plural]) => ({ plural, pic }));
  if (key === "healthy") return DATA.healthy.map(([[goodPic, good], [badPic, bad]]) => ({ good, goodPic, bad, badPic }));
  return DATA.recipes[+key.slice(1)].s.map(([text, pic, pic2]) => ({ text, pic, pic2 }));
}
function apply(id, content) {
  (SCHEMA[id] || []).forEach(([key, , min, fields]) => {
    const rows = content && Array.isArray(content[key]) ? content[key].slice(0, 30).map((r) => row(fields, r)).filter(Boolean) : [];
    if (rows.length < min) return;
    if (id === "k4_detective") {
      DATA.scenes.find((s) => s.id === key).items = rows.map((r, i) => { const k = key + i; DATA.names[k] = r.name; DATA.img[k] = r.pic; return k; });
    } else if (id === "k4_city") DATA.letters = rows.map((r) => [r.ch.slice(0, 1), r.name, r.word, r.pic]);
    else if (id === "k4_builder") DATA.builds.flat().forEach((b, i) => { b.n = rows[i].n; });
    else if (id === "k4_treasure") THINGS.splice(0, THINGS.length, ...rows.map((r) => [r.pic, r.plural]));
    else if (key === "healthy") DATA.healthy = rows.slice(0, 3).map((r) => [[r.goodPic, r.good], [r.badPic, r.bad]]);
    else DATA.recipes[+key.slice(1)].s = rows.slice(0, 5).map((r) => [r.text, r.pic, r.pic2]);
  });
}
const loaded = {};
function load(id, db) {
  if (!db || !db.url) return null;
  if (!loaded[id]) {
    const c = new AbortController(), tm = setTimeout(() => c.abort(), 1500);
    loaded[id] = fetch(db.url + "/rest/v1/game_content?select=data&game_id=eq." + id, { headers: { apikey: db.key, Authorization: "Bearer " + db.key }, signal: c.signal })
      .then((r) => (r.ok ? r.json() : [])).then((rows) => { clearTimeout(tm); rows[0] && apply(id, rows[0].data); }).catch(() => {});
  }
  return loaded[id];
}
window.ZA4 = { data: DATA, on, schema: SCHEMA, rowsOf, apply, check: (fields, r) => row(fields, r) != null };
if (!on) return;

(window.ZEXT = window.ZEXT || []).push((A) => {
  const { y, p, w, m, K, D, st, db, meta, ZCAT, ZGI, X, tgend, zfx, tgok, tgno, tgboom, zl, $, Ft, O, R, T, zpick } = A;
  const src = (k) => "../images/" + (/\//.test(k) ? k : "zad/" + k) + ".webp";
  const img = (k, c = "") => `<img class="${c}" src="${src(k)}" alt="" draggable="false" decoding="async">`;
  const owl = (n = "welcome") => `../images/owl/owl-${n}.webp`;
  const NUM = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"];
  const AR = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  /* إعدادات اللوحة (game_meta): الصعوبة تنزل أو ترفع المستوى خطوة، والمراحل ١–٣ تقصّر الجولة */
  let DIFF = 2, PART = 1;
  const LV = () => Math.min(3, Math.max(1, (zl.m ? 3 : zl.l || 1) + DIFF - 2));
  const part = (n) => Math.max(1, Math.ceil(n * PART));
  /* صوت المتصفح المجاني (لا يولّد تسجيلات مدفوعة). تسجيلات «هلا» تُضاف لاحقًا بموافقة صاحب المنصة. */
  /* كل نداء ينتهي دائمًا حتى لا تتعلّق اللعبة */
  const muted = () => { try { return localStorage.getItem("hg_mute") === "1"; } catch { return false; } };
  /* تسجيلات «هلا» للعبة «تحدي الكنز» — منشورة للزوار؛ ‎?zhk=0‎ يوقفها في متصفح واحد */
  const HALA = (() => {
    const LIVE = true;
    let on = LIVE;
    try {
      const q = /[?&]zhk=([01])/.exec(location.search);
      if (q) sessionStorage.setItem("zhk", q[1]);
      const v = sessionStorage.getItem("zhk"); if (v) on = v === "1";
    } catch {}
    if (!on) return null;
    const clips = {"أي سلة فيها أقل؟":"2e22d4a6cb5a9aac9b96eb03","أي سلة فيها أكثر؟":"ea41e822b9c8664d536581f3","وصلت إلى الكنز! المس الصندوق لتفتحه":"08fde1ccab7bb8501823ec10","المفتاح فوق. حرّك البومة إلى فوق":"10bdafd8456cdd18ef71efb0","المفتاح تحت. حرّك البومة إلى تحت":"743fd173837ccb5bd644100b","المفتاح على اليمين. حرّك البومة إلى اليمين":"a2f319855c000324bd4d3c0e","المفتاح على اليسار. حرّك البومة إلى اليسار":"7f6f2326ac3b694f4b291859","عُدّ كم من تفاحات تراها؟":"e4fef4d62d5367f9fba89e26","عُدّ كم من موزات تراها؟":"6039f396a8f0430264df5fe3","عُدّ كم من كرات تراها؟":"a30021fda099195c132ae2b1","عُدّ كم من مفاتيح تراها؟":"b94d9b0442053ea9180aa665","عُدّ كم من زهرات تراها؟":"c63f336f5f3a5ae7620ca91d","عُدّ كم من حبات فراولة تراها؟":"6912d0bd75e6b6e0479e9e3f","مبروك! وجدت الكنز":"f14716c08eb83b30748ab928","انظر إلى هذه السلة":"0db69170415c22338c00e0e6","عُدّ ما في كل سلة":"c2e78f9396b9e2ede30c0ca5","المس الأشياء وعُدّها واحدًا واحدًا":"ed7b7e1b125393dd2e992bca","واحد":"599377677d5e856b9dc3b0dd","اثنان":"cc47475665369e66d9f329ba","ثلاثة":"c822a0dd4ac9d9b648517fd1","أربعة":"c05b5b617198ef9750366726","خمسة":"0cecd2c9258ca551d1912513","ستة":"d049dd29432fb11ad0c11ca5","سبعة":"184c6cbc9d766eff2e39fcb0","تسعة":"8e8544fd2d76bb1c6b8595a3","فوق":"dcaacdd0911cb2b5ee1b5d79","تحت":"8fbdf762e25b25e144e055b6","اليمين":"ae2da3409b7dd9fed6eb6e9e","اليسار":"d5f55c70497ff6c17aa45ad5","هذا هو فوق":"ac491add8a7341cc07717ad0","هذا هو تحت":"80de5b551555cb206dcb7b64","هذا هو اليمين":"77a56a1c4d139132be266239","هذا هو اليسار":"858e3fc7ecb812c8e113625e","فوق، أحسنت":"eba7a6ad09c1ed84fb471013","تحت، أحسنت":"cc769174247c038ec4ea17cb","اليمين، أحسنت":"a2d9b2e4f202a26fb05b850b","اليسار، أحسنت":"42baca2d01790ff334d25ccd","صحيح، اثنان":"7ec56022db7298b896383c31","صحيح، ثلاثة":"1748c707720e668b48790903","صحيح، أربعة":"eb94a60f1a1f7830bcb27387"};
    /* جملتان مسجّلتان من قبل في مخزن أصوات المنصة */
    const cached = { "أحسنت": "efcac63a98bf1e032cbd7148", "ثمانية": "8deb2ff5fa7fdc4271cef114" };
    /* تسجيلات باقي ألعاب عمر ٤ (التعليمات والأسئلة) — منشورة للزوار؛ ‎?zh4=0‎ يوقفها في متصفح واحد */
    const MORE = true;
    let more = MORE;
    try {
      const q = /[?&]zh4=([01])/.exec(location.search);
      if (q) sessionStorage.setItem("zh4", q[1]);
      const v = sessionStorage.getItem("zh4"); if (v) more = v === "1";
    } catch {}
    more && Object.assign(clips, {"محطة البيت.":"0b70db6c2856bfe60a173386","محطة الحديقة.":"7978766cf0a7ec083b07b0ce","محطة السوق.":"45bd8de2eadadc4c98888964","محطة القلعة.":"95406a3e6224e677fa227ba5","محطة المدرسة.":"0f89e85c6b312918a1bea2e8","محطة المسجد.":"9913cae5ff1a0e3096494b25","ما الحرف الأول في كلمة أَرنب؟ اسحبه إلى اللوحة":"8d4ebb093a1a1c0b0775e4bf","ما الحرف الأول في كلمة بَطّة؟ اسحبه إلى اللوحة":"f4d8007290d3687df1b121c7","ما الحرف الأول في كلمة تُفّاحة؟ اسحبه إلى اللوحة":"2fd33166738ed6c2709b011d","ما الحرف الأول في كلمة جَمَل؟ اسحبه إلى اللوحة":"34b55964bc768e645a993e9b","ما الحرف الأول في كلمة حِصان؟ اسحبه إلى اللوحة":"6cf8325ee03c7c17a2baf68b","ما الحرف الأول في كلمة خَروف؟ اسحبه إلى اللوحة":"660fa94c7eb00a4c31b8c8b2","ما الحرف الأول في كلمة دِيك؟ اسحبه إلى اللوحة":"bd35b1b358938376c5bda73c","ما الحرف الأول في كلمة زَرافة؟ اسحبه إلى اللوحة":"055d152539d815c3191e19b5","ما الحرف الأول في كلمة سَمَكة؟ اسحبه إلى اللوحة":"05e082c6f4a05e48723317e4","ما الحرف الأول في كلمة شَمس؟ اسحبه إلى اللوحة":"37d9c46d153418915eafb51b","ما الحرف الأول في كلمة عِنَب؟ اسحبه إلى اللوحة":"4b224b94443f440d5f92a796","ما الحرف الأول في كلمة فِيل؟ اسحبه إلى اللوحة":"d92ef29f5ef6095235e7fb30","ما الحرف الأول في كلمة قَمَر؟ اسحبه إلى اللوحة":"3ec3e3ec04988e5ff7ba2f28","ما الحرف الأول في كلمة كِتاب؟ اسحبه إلى اللوحة":"927edc9f4123574862fd8994","ما الحرف الأول في كلمة لَيمون؟ اسحبه إلى اللوحة":"10832371e7e835ae98331a43","ما الحرف الأول في كلمة مَوز؟ اسحبه إلى اللوحة":"125cb8b9e0472edd954178b1","ما الحرف الأول في كلمة نَحلة؟ اسحبه إلى اللوحة":"814420fdb8e3c70e726399ed","ما الحرف الأول في كلمة وَردة؟ اسحبه إلى اللوحة":"865ab22d42f39ad30046d604","أيهما طعام صحي؟":"2a3f8b504592b107fc9b5bb0","ابنِ البرج العالي مثل النموذج. ضع كل قطعة في مكانها":"80f1aa059b02ac69af75c9b7","ابنِ البرج مثل النموذج. ضع كل قطعة في مكانها":"c11f5120090518b352e37b0e","ابنِ البيت مثل النموذج. ضع كل قطعة في مكانها":"b600c671b934fccd629daa86","ابنِ الجسر الكبير مثل النموذج. ضع كل قطعة في مكانها":"148a126611bc0f686c7aa28a","ابنِ الجسر مثل النموذج. ضع كل قطعة في مكانها":"fa4c003fcef1b0d9f5b68637","ابنِ القلعة مثل النموذج. ضع كل قطعة في مكانها":"8e5e56071d0493b4a61b8857","ابنِ المدرسة مثل النموذج. ضع كل قطعة في مكانها":"d0e6a368d5c4f01877ae6a73","ماذا نفعل بعد ذلك؟":"3911246277c9e5aad11b4318","هيا نحضّر الحليب بالعسل. ماذا نفعل أولًا؟":"cfc59d913932fcecdec7f41e","هيا نحضّر سلطة الفواكه. ماذا نفعل أولًا؟":"012541f74e31b04f2c026600","هيا نحضّر شطيرة الجبن. ماذا نفعل أولًا؟":"e87a2b9a0b798b6ed8a0398a"});
    const norm = (s) => String(s).replace(/<[^>]*>/g, " ").replace(/[«»"“”:؛;…+=*/()\[\]{}<>|_~^%$#@&`\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/[^\u0600-\u06ff0-9a-zA-Z\s،؟.!?,'-]/g, " ").replace(/\s+/g, " ").trim();
    const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
    const au = new Audio(); let finish = null;
    const unlock = () => { if (au.src) return; au.src = SILENT; const r = au.play(); r && r.catch && r.catch(() => {}); };
    /* إصلاح آيفون — معاينة فقط: ‎?zhf=1. للنشر: FIXED = true
       آيفون لا يعدّ pointerdown باللمس إذنًا بتشغيل الصوت، فنفتح الصوت عند رفع الإصبع أو النقر ونعيد المحاولة حتى تنجح */
    const FIXED = false;
    let fix = FIXED;
    try {
      const q = /[?&]zhf=([01])/.exec(location.search);
      if (q) sessionStorage.setItem("zhf", q[1]);
      const v = sessionStorage.getItem("zhf"); if (v) fix = v === "1";
    } catch {}
    let open = false;
    const wake = () => {
      if (open || finish) return;
      au.onended = au.onerror = null; au.src = SILENT;
      const r = au.play(); r && r.then && r.then(() => { open = true; }, () => {});
    };
    if (fix) ["touchend", "pointerup", "click", "keydown"].forEach((n) => document.addEventListener(n, wake, { capture: true, passive: true }));
    else document.addEventListener("pointerdown", unlock, { once: true, capture: true });
    const urlOf = (k) => clips[k] ? "hala/" + clips[k] + ".mp3" : cached[k] && db && db.url ? db.url + "/storage/v1/object/public/wiam/" + cached[k] + ".mp3" : "";
    let turn = 0;
    const one = (url) => new Promise((done) => {
      let timer = 0;
      const end = () => { if (finish !== end) return; finish = null; clearTimeout(timer); done(); };
      finish = end; timer = setTimeout(end, 8000);
      au.onended = au.onerror = end; au.src = url;
      const r = au.play(); r && r.catch && r.catch(() => setTimeout(end, 600));
    });
    /* تُرجع null إن لم يوجد تسجيل، فتبقى الجملة صامتة ولا تقطع ما قبلها */
    const speak = (text) => {
      const k = norm(text);
      let urls = [urlOf(k)];
      /* «محطة كذا. ما الحرف…؟» مسجّلة على جزأين يُشغَّلان بالتتابع */
      if (!urls[0] && more) {
        const cut = k.indexOf(". ");
        if (cut > 0) urls = [urlOf(k.slice(0, cut + 1)), urlOf(k.slice(cut + 2))];
      }
      if (!urls.every(Boolean)) return null;
      const mine = ++turn;
      finish && finish();
      const first = one(urls[0]);
      return urls[1] ? first.then(() => mine === turn && one(urls[1])) : first;
    };
    speak.fix = fix;
    return speak;
  })();
  const say = (...a) => {
    const text = a.filter(Boolean).join(". "), sy = window.speechSynthesis;
    if (HALA) {
      /* زر الموسيقى لا يُسكت صوت هلا؛ يُسكته زر الصوت فقط */
      let hushed = !HALA.fix && muted(); try { hushed = hushed || localStorage.getItem("hg_vmute") === "1"; } catch {}
      return (!hushed && text && HALA(text)) || new Promise((done) => setTimeout(done, 600));
    }
    return new Promise((done) => {
      if (!text || !sy || muted()) return setTimeout(done, 600);
      const u = new SpeechSynthesisUtterance(text), v = sy.getVoices().find((x) => /^ar/i.test(x.lang));
      u.lang = v ? v.lang : "ar-SA"; v && (u.voice = v); u.rate = 0.85;
      let ended = false; const end = () => { if (ended) return; ended = true; done(); };
      u.onend = u.onerror = end; sy.cancel(); sy.speak(u); setTimeout(end, 1500 + text.length * 110);
    });
  };
  const later = (t, ms, f) => setTimeout(() => { t.isConnected && f(); }, ms);

  /* إطار موحّد: بومة زاد تقول التعليمات، وزر إعادة الاستماع، وزر التلميح */
  function frame(t, cls, text, body, hint) {
    t.innerHTML = `<div class="za4 ${cls}"><div class="za4-head">${R}<button class="za4-owl" aria-label="استمع"><img src="${owl("explaining")}" alt="" draggable="false"></button><p class="za4-say">${text}</p>${hint ? `<button class="za4-hint" aria-label="تلميح">${img("i_bulb")}</button>` : ""}</div>${body}</div>`;
    const talk = () => say(y(".za4-say", t).textContent);
    O(talk); y(".za4-owl", t).onclick = talk;
    hint && (y(".za4-hint", t).onclick = () => { Ft(); hint(); });
    later(t, 350, talk);
    return y(".za4", t);
  }
  const setText = (t, text) => { const e = y(".za4-say", t); e && (e.textContent = text); };
  const mood = (t, n) => { const e = y(".za4-owl img", t); e && (e.src = owl(n)); };
  const good = (t, el) => { el && (tgok(t, el), tgboom(el)); zfx("chime"); mood(t, "success"); later(t, 1100, () => mood(t, "explaining")); };
  const soft = (t, el) => { el && tgno(el); mood(t, "encouraging"); };
  const glow = (el) => { if (!el) return; el.classList.remove("za4-glow"); el.offsetWidth; el.classList.add("za4-glow"); };

  /* سحب وإفلات مع بديل باللمس */
  function drag(el, onDrop, onTap) {
    let sx, sy, id = null, moved = false;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", (e) => { if (e.button > 0 || el.dataset.done) return; e.preventDefault(); Ft(); id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = false; try { el.setPointerCapture(id); } catch {} });
    el.addEventListener("pointermove", (e) => { if (e.pointerId !== id) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) > 10) { moved = true; el.classList.add("za4-drag"); } moved && (el.style.transform = `translate(${dx}px,${dy}px) scale(1.08)`); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; el.classList.remove("za4-drag"); el.style.transform = ""; if (el.dataset.done) return; if (e.type !== "pointerup") return; moved ? onDrop(e.clientX, e.clientY) : onTap && onTap(); };
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
    el.addEventListener("keydown", (e) => { (e.key === "Enter" || e.key === " ") && onTap && (e.preventDefault(), onTap()); });
  }
  const inside = (el, x, y0, pad = 24) => { const r = el.getBoundingClientRect(); return x > r.left - pad && x < r.right + pad && y0 > r.top - pad && y0 < r.bottom + pad; };

  /* ١) محقق زاد الصغير */
  function detective(t) {
    const lv = LV(), [need, total] = DATA.find[lv - 1], scenes = w(DATA.scenes).slice(0, part(DATA.scenes.length));
    let r = 0, first = 0, all = 0;
    const round = () => {
      if (r >= scenes.length) return tgend(t, all, "أنت محقق ماهر!", 700, first);
      X(scenes.length, r);
      const sc = scenes[r], items = m(sc.items, total), targets = m(items, need), found = new Set();
      all += need;
      /* خانات ٤ أعمدة حتى لا تتداخل الصور */
      const rows = Math.ceil(total / 4), slots = m([...Array(rows * 4).keys()], total);
      const names = targets.map((k) => DATA.names[k]).join("، ");
      let miss = 0;
      frame(t, "za4-find", `${sc.title}: ابحث عن ${names}`,
        `<div class="za4-want">${targets.map((k) => `<button class="za4-w" data-k="${k}" aria-label="${DATA.names[k]}">${img(DATA.img[k])}</button>`).join("")}</div>
         <div class="za4-scene ${sc.id}" style="--rows:${rows}">${items.map((k, i) => { const s = slots[i]; return `<button class="za4-obj" data-k="${k}" aria-label="${DATA.names[k]}" style="left:${(s % 4) * 25 + 2 + p(5)}%;top:${Math.floor(s / 4) * (100 / rows) + 2 + p(4)}%">${img(DATA.img[k])}</button>`; }).join("")}</div>`,
        () => { const k = targets.find((x) => !found.has(x)); if (!k) return; glow(y(`.za4-obj[data-k="${k}"]`, t)); say("انظر هنا، " + DATA.names[k]); });
      t.querySelectorAll(".za4-w").forEach((b) => (b.onclick = () => say(DATA.names[b.dataset.k])));
      t.querySelectorAll(".za4-obj").forEach((b) => (b.onclick = () => {
        Ft();
        const k = b.dataset.k;
        if (found.has(k)) return;
        if (targets.includes(k)) {
          found.add(k); miss || first++; miss = 0; b.classList.add("got"); good(t, b); $.ok();
          y(`.za4-w[data-k="${k}"]`, t).classList.add("got");
          if (found.size === need) { say("أحسنت! وجدت كل الأشياء"); later(t, 1900, () => { r++; round(); }); } else say("وجدت " + DATA.names[k]);
        } else {
          miss++; soft(t, b); $.bad(); say("هذا " + DATA.names[k] + "، جرّب مرة أخرى");
          miss >= 3 && y(".za4-hint", t).click();
        }
      }));
    };
    round();
  }

  /* ٢) مدينة الحروف */
  function city(t) {
    const lv = LV(), [full, opts] = DATA.city[lv - 1], n = part(full), stops = DATA.stations.slice(0, n), ls = m(DATA.letters, n);
    let i = 0, first = 0;
    const round = () => {
      if (i >= n) return tgend(t, n, "زرت كل محطات مدينة الحروف!", 700, first);
      X(n, i);
      const [ch, name, word, pic] = ls[i], sound = ch === "أ" ? "أَ" : ch + "َ";
      const ch4 = w([ch, ...m(DATA.letters.map((l) => l[0]).filter((c) => c !== ch), opts - 1)]);
      let miss = 0, done = false;
      frame(t, "za4-city", `محطة ${stops[i][0]}. ما الحرف الأول في كلمة ${word}؟ اسحبه إلى اللوحة`,
        `<div class="za4-road">${stops.map((s, j) => `<span class="za4-st${j < i ? " done" : ""}${j === i ? " now" : ""}">${j === i ? `<img class="za4-walker" src="${owl("welcome")}" alt="">` : ""}${img(s[1])}<small>${s[0]}</small>${j < i ? img("i_star", "za4-badge") : ""}</span>`).join("")}</div>
         <button class="za4-pic" aria-label="${word}">${img(pic)}</button><div class="za4-board" aria-label="لوحة الحرف">؟</div>
         <div class="za4-tray">${ch4.map((c) => `<button class="za4-letter" data-c="${c}" aria-label="حرف ${c}">${c}</button>`).join("")}</div>`,
        () => { glow(y(`.za4-letter[data-c="${ch}"]`, t)); say(`${name}، ${sound}، ${word}`); });
      const board = y(".za4-board", t);
      y(".za4-st.now", t).scrollIntoView({ block: "nearest", inline: "center" });
      y(".za4-pic", t).onclick = () => say(word);
      const pick = (b) => {
        if (done) return;
        if (b.dataset.c === ch) {
          done = true; miss || first++; board.textContent = ch; board.classList.add("ok"); b.classList.add("used"); good(t, board); $.ok();
          say(`أحسنت! ${name}، ${sound}، ${word}`); later(t, 2600, () => { i++; round(); });
        } else {
          miss++; soft(t, b); $.bad(); say("جرّب حرفًا آخر");
          miss >= 2 && glow(y(`.za4-letter[data-c="${ch}"]`, t));
        }
      };
      t.querySelectorAll(".za4-letter").forEach((b) => drag(b, (x, y0) => inside(board, x, y0, 40) && pick(b), () => pick(b)));
    };
    round();
  }

  /* ٣) مهندس البناء: قطع مجسّمة بألوان زاد */
  const COL = { p: ["#AA85E6", "#4B1E91", "#4B1E91"], g: ["#FFDD66", "#FFC700", "#E5A800"], r: ["#FF8E8E", "#E85D5D", "#B83C3C"], b: ["#8FD0FF", "#46A6EC", "#2479B8"] };
  let uid = 0;
  function piece(type, c, wd, ht) {
    const [hi, mid, dk] = COL[c], W = wd * 40, H = ht * 40, g = "z4g" + ++uid;
    const d = 5;
    let body;
    if (type === "tri") body = `<path d="M${W / 2} 2 L${W - 2} ${H - 2} H2Z" fill="url(#${g})" stroke="${dk}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${W / 2} 2 L${W - 2} ${H - 2} L${W / 2 + 4} ${H - 2}Z" fill="${dk}" opacity=".22"/>`;
    else if (type === "arch") body = `<path d="M2 2 H${W - 2} V${H - 2} H${W - 26} C${W - 26} ${H * 0.12} 26 ${H * 0.12} 26 ${H - 2} H2Z" fill="url(#${g})" stroke="${dk}" stroke-width="2.5" stroke-linejoin="round"/>`;
    else {
      body = `<rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="7" fill="${dk}"/><rect x="1.5" y="1.5" width="${W - 3 - d}" height="${H - 3 - d}" rx="7" fill="url(#${g})"/><rect x="7" y="6" width="${W - 20}" height="5" rx="2.5" fill="#fff" opacity=".45"/>`;
      if (type === "door") body += `<path d="M${W * 0.22} ${H - 6} V${H * 0.35} a${W * 0.26} ${W * 0.26} 0 0 1 ${W * 0.52} 0 V${H - 6}Z" fill="#fff" opacity=".85"/><circle cx="${W * 0.62}" cy="${H * 0.62}" r="3.5" fill="${dk}"/>`;
      if (type === "win") body += `<rect x="${W * 0.2}" y="${H * 0.25}" width="${W * 0.55}" height="${H * 0.45}" rx="4" fill="#fff"/><path d="M${W * 0.475} ${H * 0.25}v${H * 0.45}M${W * 0.2} ${H * 0.475}h${W * 0.55}" stroke="${dk}" stroke-width="3"/>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${mid}"/></linearGradient></defs>${body}</svg>`;
  }
  const PNAME = { box: "مكعب", tri: "مثلث", door: "باب", win: "نافذة", beam: "جسر طويل", arch: "قوس" };
  /* قطعة لا توضع قبل ما تحتها (أو ما خلفها للأبواب والنوافذ) */
  const needs = (list, j) => {
    const [t, , x, yy, wd, ht] = list[j];
    return list.map((q, k) => k).filter((k) => {
      if (k === j) return false;
      const [, , qx, qy, qw, qh] = list[k], overX = qx < x + wd && qx + qw > x, overY = qy < yy + ht && qy + qh > yy;
      if (overX && overY) return (t === "door" || t === "win") && k < j;
      return overX && qy === yy + ht;
    });
  };
  function builder(t) {
    const lv = LV(), set = DATA.builds[lv - 1].slice(0, part(DATA.builds[lv - 1].length));
    let r = 0, first = 0, all = 0;
    const place = ([, , x, yy, wd, ht]) => `left:${(x / 6) * 100}%;top:${(yy / 6) * 100}%;width:${(wd / 6) * 100}%;height:${(ht / 6) * 100}%`;
    const round = () => {
      if (r >= set.length) return tgend(t, all, "أنت مهندس رائع!", 700, first);
      X(set.length, r);
      const { n, p: list } = set[r], done = new Set();
      all += list.length;
      let miss = 0, sel = null;
      const order = w([...list.keys()]);
      frame(t, "za4-build lv" + lv, `ابنِ ${n} مثل النموذج. ضع كل قطعة في مكانها`,
        `<div class="za4-bwrap"><div class="za4-model"><small>النموذج</small><div class="za4-grid">${list.map((q) => `<i style="${place(q)}">${piece(q[0], q[1], q[4], q[5])}</i>`).join("")}</div></div>
         <div class="za4-grid za4-site">${list.map((q, j) => `<i class="za4-spot" data-j="${j}" style="${place(q)}">${piece(q[0], q[1], q[4], q[5])}</i>`).join("")}</div></div>
         <div class="za4-tray za4-parts">${order.map((j) => { const q = list[j]; return `<button class="za4-part" data-j="${j}" aria-label="${PNAME[q[0]]}" style="--w:${q[4]};--h:${q[5]}">${piece(q[0], q[1], q[4], q[5])}</button>`; }).join("")}</div>`,
        () => { const j = list.findIndex((q, k) => !done.has(k) && needs(list, k).every((d) => done.has(d))); if (j < 0) return; glow(y(`.za4-spot[data-j="${j}"]`, t)); glow(y(`.za4-part[data-j="${j}"]`, t)); say("ضع هذه القطعة هنا"); });
      const site = y(".za4-site", t);
      const same = (a, b) => [0, 1, 4, 5].every((i) => list[a][i] === list[b][i]);
      const put = (b, k) => {
        /* القطع المتطابقة تقبل أي مكان مناسب لها */
        const j = +b.dataset.j;
        const fit = k != null && !done.has(k) && same(j, k);
        const under = fit && needs(list, k).every((d) => done.has(d));
        if (fit && under) {
          done.add(k); if (k !== j) { const o = y(`.za4-part[data-j="${k}"]`, t); o && (o.dataset.j = j); }
          b.dataset.done = 1; b.classList.add("used"); b.classList.remove("sel"); sel = null;
          const s = y(`.za4-spot[data-j="${k}"]`, t); s.classList.add("put"); miss || first++; miss = 0; zfx("pop"); tgok(t, s); $.ok();
          if (done.size === list.length) { good(t, site); say(`ممتاز! بنيت ${n}`); later(t, 2300, () => { r++; round(); }); }
        } else {
          miss++; soft(t, b); $.bad(); say(fit ? "ابدأ من الأسفل أولًا" : "انظر إلى النموذج وجرّب مكانًا آخر");
          miss >= 3 && y(".za4-hint", t).click();
        }
      };
      /* أقرب مكان فارغ لنقطة الإفلات */
      const near = (x, y0) => {
        let best = null, bd = Infinity;
        list.forEach((q, k) => { if (done.has(k)) return; const r0 = y(`.za4-spot[data-j="${k}"]`, t).getBoundingClientRect(), d = Math.hypot(x - (r0.left + r0.width / 2), y0 - (r0.top + r0.height / 2)); d < bd && ((bd = d), (best = k)); });
        return bd < site.getBoundingClientRect().width / 4 ? best : null;
      };
      const nearSame = (b, x, y0) => {
        const j = +b.dataset.j; let best = null, bd = Infinity;
        list.forEach((q, k) => { if (done.has(k) || !same(j, k)) return; const r0 = y(`.za4-spot[data-j="${k}"]`, t).getBoundingClientRect(), d = Math.hypot(x - (r0.left + r0.width / 2), y0 - (r0.top + r0.height / 2)); d < bd && ((bd = d), (best = k)); });
        return bd < site.getBoundingClientRect().width / 4 ? best : near(x, y0);
      };
      t.querySelectorAll(".za4-part").forEach((b) => drag(b, (x, y0) => inside(site, x, y0, 30) && put(b, nearSame(b, x, y0)), () => {
        t.querySelectorAll(".za4-part").forEach((o) => o.classList.toggle("sel", o === b)); sel = b; zfx("pop", 0.4); say("الآن المس مكانها");
      }));
      site.addEventListener("click", (e) => { sel && put(sel, nearSame(sel, e.clientX, e.clientY)); });
    };
    round();
  }

  /* ٤) مطبخ زاد */
  const card = (s) => `<span class="za4-ci">${img(s[1], "a")}${s[2] ? img(s[2], "b") : ""}</span><small>${s[0]}</small>`;
  function kitchen(t) {
    const lv = LV(), len = DATA.kitchen[lv - 1], recipes = DATA.recipes.slice(0, part(DATA.recipes.length));
    let r = 0, first = 0, all = 0;
    /* النسخ القصيرة: غسل اليدين أولًا ثم خطوات متتابعة حتى النهاية */
    const cut = (s) => (len >= s.length ? s : [s[0], ...s.slice(s.length - len + 1)]);
    const healthy = () => {
      const [good_, bad] = DATA.healthy[r % DATA.healthy.length];
      let miss = 0, done = false;
      frame(t, "za4-kit za4-health", "أيهما طعام صحي؟",
        `<div class="za4-tray za4-opts">${w([[good_, 1], [bad, 0]]).map(([f, ok]) => `<button class="za4-step" data-ok="${ok}" aria-label="${f[1]}"><span class="za4-ci">${img(f[0], "a")}</span><small>${f[1]}</small></button>`).join("")}</div>`);
      all++;
      t.querySelectorAll(".za4-step").forEach((b) => (b.onclick = () => {
        Ft(); if (done) return;
        if (b.dataset.ok === "1") { done = true; miss || first++; b.classList.add("ok"); good(t, b); $.ok(); say(`صحيح! ${good_[1]} طعام صحي ينفع جسمك`); later(t, 2600, () => { r++; round(); }); }
        else { miss++; soft(t, b); $.bad(); say(`${bad[1]} نأكل منها قليلًا. اختر الطعام الصحي`); }
      }));
    };
    const round = () => {
      if (r >= recipes.length) return tgend(t, all, "أنت طبّاخ ماهر ونظيف!", 700, first);
      X(recipes.length, r);
      const rec = recipes[r], steps = cut(rec.s);
      all += steps.length;
      let k = 0, miss = 0;
      const next = () => {
        if (k >= steps.length) { say(`أحسنت! جهّزت ${rec.n}`); return later(t, 2400, healthy); }
        const rest = steps.slice(k + 1), count = lv === 1 ? 2 : lv === 2 ? 3 : 4;
        const show = w([steps[k], ...m(rest, Math.min(count - 1, rest.length))]);
        miss = 0;
        frame(t, "za4-kit", k === 0 ? `هيا نحضّر ${rec.n}. ماذا نفعل أولًا؟` : "ماذا نفعل بعد ذلك؟",
          `<ol class="za4-line" style="--n:${steps.length}">${steps.map((s, j) => `<li class="${j < k ? "full" : j === k ? "now" : ""}">${j < k ? card(s) : `<b>${AR(j + 1)}</b>`}</li>`).join("")}</ol>
           <div class="za4-tray za4-opts">${show.map((s) => `<button class="za4-step" data-i="${steps.indexOf(s)}" aria-label="${s[0]}">${card(s)}</button>`).join("")}</div>`,
          () => { if (!steps[k]) return; glow(y(`.za4-step[data-i="${k}"]`, t)); say(steps[k][0]); });
        const slot = y(".za4-line li.now", t);
        const pick = (b) => {
          if (b.dataset.done || k >= steps.length) return; /* لمسة ثانية سريعة */
          if (+b.dataset.i === k) {
            t.querySelectorAll(".za4-step").forEach((o) => (o.dataset.done = 1));
            miss || first++; slot.innerHTML = card(steps[k]); slot.className = "full"; b.classList.add("used"); good(t, slot); $.ok();
            const line = steps[k][0]; k++; say(line).then(() => later(t, 350, next));
          } else {
            miss++; soft(t, b); $.bad(); say(k === 0 ? "قبل الأكل نغسل أيدينا" : "ليس بعد، اختر خطوة أخرى");
            miss >= 2 && glow(y(`.za4-step[data-i="${k}"]`, t));
          }
        };
        t.querySelectorAll(".za4-step").forEach((b) => drag(b, (x, y0) => inside(y(".za4-line", t), x, y0, 30) && pick(b), () => pick(b)));
      };
      next();
    };
    round();
  }

  /* ٥) تحدي الكنز */
  const DIRS = { up: ["فوق", "⬆", 0, -1], down: ["تحت", "⬇", 0, 1], right: ["اليمين", "➡", 1, 0], left: ["اليسار", "⬅", -1, 0] };
  function treasure(t) {
    const lv = LV(), cfg = DATA.treasure[lv - 1], n = part(cfg.stops);
    const kinds = []; for (let i = 0; i < n; i++) kinds.push(["count", "more", "dir"][i % 3]);
    let i = 0, first = 0, miss = 0;
    const map = () => `<div class="za4-map" style="--n:${n}">${kinds.map((_, j) => `<span class="za4-node${j < i ? " done" : ""}${j === i ? " now" : ""}">${j === i ? `<img src="${owl("welcome")}" alt="">` : j < i ? img("i_star") : `<b>${AR(j + 1)}</b>`}</span>`).join("")}<span class="za4-node chest${i >= n ? " now" : ""}">${img("x_box")}</span></div>`;
    const win = (el, line) => { miss || first++; good(t, el); $.ok(); say(line).then(() => later(t, 500, () => { i++; round(); })); };
    const lose = (el, hintSel, line) => { miss++; soft(t, el); $.bad(); say(line); miss >= 2 && glow(y(hintSel, t)); };
    const chest = () => {
      frame(t, "za4-gold", "وصلت إلى الكنز! المس الصندوق لتفتحه", `${map()}<button class="za4-chest" aria-label="افتح الكنز">${img("x_box", "box")}</button>`);
      const b = y(".za4-chest", t);
      b.onclick = () => {
        if (b.dataset.done) return; b.dataset.done = 1; Ft();
        b.innerHTML = `${img("x_box", "box")}<span class="za4-loot">${["1f451", "x_coin", "i_star", "x_coin", "1f3c6"].map((k, j) => img(k, "l" + j)).join("")}</span>`;
        b.classList.add("open"); zfx("celebrate"); tgboom(b, 40); mood(t, "success"); say("مبروك! وجدت الكنز"); tgend(t, n, "وجدت الكنز!", 2600, first);
      };
    };
    const round = () => {
      X(n, Math.min(i, n - 1));
      if (i >= n) return chest();
      miss = 0;
      const kind = kinds[i];
      if (kind === "count") {
        const [pic, plural] = THINGS[p(THINGS.length)], c = 2 + p(cfg.max - 1);
        const ch = w([c, ...m([...Array(cfg.max).keys()].map((x) => x + 1).filter((x) => x !== c), 2)]);
        frame(t, "za4-gold", `عُدّ: كم من ${plural} تراها؟`, `${map()}<div class="za4-pile">${Array.from({ length: c }, () => `<button class="za4-one" aria-label="عدّ">${img(pic)}<b></b></button>`).join("")}</div><div class="za4-tray">${ch.map((v) => `<button class="za4-num" data-v="${v}" aria-label="${NUM[v]}">${AR(v)}</button>`).join("")}</div>`,
          () => { let j = 0; t.querySelectorAll(".za4-one").forEach((e) => (e.dataset.done = "")); const all = [...t.querySelectorAll(".za4-one")]; const step = () => { if (j >= all.length || !all[j].isConnected) return; all[j].querySelector("b").textContent = AR(j + 1); glow(all[j]); j++; say(NUM[j]).then(() => later(t, 150, step)); }; step(); });
        let counted = 0;
        t.querySelectorAll(".za4-one").forEach((e) => (e.onclick = () => { const b = e.querySelector("b"); if (b.textContent) return; b.textContent = AR(++counted); zfx("pop", 0.5); say(NUM[counted]); }));
        t.querySelectorAll(".za4-num").forEach((b) => (b.onclick = () => { Ft(); if (b.dataset.done) return; if (+b.dataset.v === c) { t.querySelectorAll(".za4-num").forEach((o) => (o.dataset.done = 1)); b.classList.add("ok"); win(b, `صحيح، ${NUM[c]}`); } else lose(b, `.za4-num[data-v="${c}"]`, "المس الأشياء وعُدّها واحدًا واحدًا"); }));
      } else if (kind === "more") {
        const k = THINGS[p(THINGS.length)][0], a = 1 + p(cfg.max), gap = lv === 1 ? 2 : 1;
        let b = 1 + p(cfg.max); while (Math.abs(a - b) < gap) b = 1 + p(cfg.max);
        const less = lv === 3 && p(2) === 0, ans = (less ? a < b : a > b) ? 0 : 1;
        frame(t, "za4-gold", `أي سلة فيها ${less ? "أقل" : "أكثر"}؟`, `${map()}<div class="za4-two">${[a, b].map((c, j) => `<button class="za4-basket" data-j="${j}" aria-label="سلة">${Array.from({ length: c }, () => img(k)).join("")}</button>`).join("")}</div>`,
          () => { glow(y(`.za4-basket[data-j="${ans}"]`, t)); say("انظر إلى هذه السلة"); });
        t.querySelectorAll(".za4-basket").forEach((e) => (e.onclick = () => { Ft(); if (e.dataset.done) return; if (+e.dataset.j === ans) { t.querySelectorAll(".za4-basket").forEach((o) => (o.dataset.done = 1)); e.classList.add("ok"); win(e, "أحسنت"); } else lose(e, `.za4-basket[data-j="${ans}"]`, "عُدّ ما في كل سلة"); }));
      } else {
        const ds = m(cfg.dirs === 2 ? (p(2) ? ["up", "down"] : ["right", "left"]) : Object.keys(DIRS), cfg.dirs);
        const d = ds[p(ds.length)], [name, , dx, dy] = DIRS[d];
        frame(t, "za4-gold", `المفتاح ${d === "up" || d === "down" ? name : "على " + name}. حرّك البومة إلى ${name}`,
          `${map()}<div class="za4-compass" dir="ltr"><img class="me" src="${owl("welcome")}" alt=""><img class="target" src="${src("1f511")}" alt="" style="--x:${dx};--y:${dy}">${ds.map((k) => `<button class="za4-arrow ${k}" data-d="${k}" aria-label="${DIRS[k][0]}">${DIRS[k][1]}</button>`).join("")}</div>`,
          () => { glow(y(`.za4-arrow[data-d="${d}"]`, t)); say("هذا هو " + name); });
        t.querySelectorAll(".za4-arrow").forEach((b) => (b.onclick = () => { Ft(); if (b.dataset.done) return; if (b.dataset.d === d) { t.querySelectorAll(".za4-arrow").forEach((o) => (o.dataset.done = 1)); const me = y(".za4-compass .me", t); me.style.setProperty("--x", dx); me.style.setProperty("--y", dy); me.classList.add("go"); win(b, `${name}، أحسنت`); } else { say(DIRS[b.dataset.d][0]); lose(b, `.za4-arrow[data-d="${d}"]`, `هذا ${DIRS[b.dataset.d][0]}. ابحث عن ${name}`); } }));
      }
    };
    round();
  }

  const GAMES = [
    ["k4_detective", "🔍", "محقق زاد الصغير", "لاحظ واكتشف الأشياء", ["#4B1E91", "#4B1E91"], detective, "1f50d"],
    ["k4_city", "🏙️", "مدينة الحروف", "تجوّل وتعرّف على الحروف", ["#FFC700", "#B45309"], city, "1f3d9"],
    ["k4_builder", "🏗️", "مهندس البناء", "ركّب البيت والبرج والجسر", ["#3B82F6", "#1D4ED8"], builder, "i_blocks"],
    ["k4_kitchen", "🍳", "مطبخ زاد", "رتّب خطوات الطعام", ["#10B981", "#047857"], kitchen, "x_chef"],
    ["k4_treasure", "🗺️", "تحدي الكنز", "اتبع الخريطة حتى الكنز", ["#EC4899", "#BE185D"], treasure, "1f5fa"]
  ];
  GAMES.forEach(([id, ic, title, sub, col, run, pic]) => {
    K.push(D(id, ic, title, sub, col, (t) => {
      if (!zl.done) return zpick(t, () => start(t));
      start(t);
      function start(el) {
        const go = () => { if (!el.isConnected) return; const c = (meta && meta(id)) || {}; DIFF = c.diff || 2; PART = (c.stages || 3) / 3; run(el); };
        const wait = load(id, db);
        wait ? wait.then(go) : go();
      }
    }));
    ZGI[id] = "zad/" + pic + ".webp";
  });
  st.find((s) => s.id === "a4").games.unshift(...GAMES.map((g) => g[0]));
  ZCAT.a4.cats.unshift(["zadnew", "ألعاب زاد الجديدة", "خمس مغامرات لعمر ٤ سنوات", ["owl/owl-welcome.webp"], GAMES.map((g) => g[0])]);
});
})();
