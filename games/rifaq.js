/* ===== رفاق زاد: تطوير «شخصياتي» — رفيق يختاره الطفل ويرافقه في الألعاب.
   منشور للزوار (و ?rifaq=0 للإطفاء). لا أثر على الدرجات ولا على النجوم.
   الحفظ لكل طفل في مفتاحين يتزامنان مع حساب الأسرة: hg_rfk (المفتوحة، لا تُقفل من جديد) و hg_rfs (المختار).
   لوحة التحكم (جدول zad_companions) تعدّل الأسماء والصور والشروط؛ من دون الجدول تعمل القيم الافتراضية أدناه. ===== */
(function () {
"use strict";
const LIVE = true;                        /* منشور؛ ?rifaq=0 يطفئه في متصفح واحد */
const SINCE = Date.parse("2026-12-23T19:25:00+04:00"); /* الملفات الأقدم تحتفظ بما فتحته بالنجوم */
/* الترتيب هو ترتيب «شخصياتي» القديم نفسه: لا تغيّره، فالاحتفاظ بالمفتوح القديم يعتمد عليه */
const DEF = [
  ["chick", "1f423", "كتكوت", "صغير ونشيط، يحب كل بداية جديدة", "games", 1, 1],
  ["rabbit", "1f430", "أرنوب", "سريع الخطوة، يشجعك على المحاولة", "games", 2, 1],
  ["cat", "1f431", "قطوة", "هادئة وتحب التركيز", "stars3", 1, 1],
  ["dog", "1f436", "جرجور", "صديق وفيّ يفرح بإنجازك", "games", 4, 1],
  ["panda", "1f43c", "باندا", "لطيف وصبور مع كل سؤال", "daily", 1, 1],
  ["fox", "1f98a", "ثعلوب", "ذكي ويحب الألغاز", "levels", 5, 1],
  ["lion", "1f981", "الأسد ليو", "شجاع ولا يخاف من الصعب", "games", 6, 0],
  ["tiger", "1f42f", "نمرود", "متحمّس ويحب الإتقان", "stars3", 3, 0],
  ["koala", "1f428", "كوالا", "حنون ويحب أنشطة البيت", "real", 1, 0],
  ["frog", "1f438", "قفقف", "مرِح ويقفز إلى المغامرات", "adventures", 1, 0],
  ["monkey", "1f435", "قرقور", "فضولي ويجرّب كل لعبة", "games", 10, 0],
  ["unicorn", "1f984", "يونيكورن", "خيالي ويحب الإبداع", "mastered", 2, 0],
  ["dolphin", "1f42c", "دلفين", "يحب تحدي كل يوم", "daily", 3, 0],
  ["octopus", "1f419", "أخطوط", "منظّم ويرتقي مستوى بعد مستوى", "levels", 12, 0],
  ["butterfly", "1f98b", "فراشة", "رقيقة وتحب اكتشاف الطبيعة", "real", 3, 0],
  ["turtle", "1f422", "سلحوف", "متأنٍّ ويصل بالمثابرة", "weekly", 1, 0],
  ["owl", "1f989", "بومة الحكمة", "حكيمة وتحب من يتقن المهارة", "mastered", 5, 0],
  ["elephant", "1f418", "دمبو", "ذاكرته قوية ويتذكر كل درس", "games", 20, 0],
  ["giraffe", "1f992", "زرافة", "تنظر بعيدًا وتطلب الأفضل من نفسها", "stars3", 10, 0],
  ["penguin", "1f427", "بطريق", "يمشي معك في المغامرات الطويلة", "adventures", 3, 0],
  ["dino", "1f995", "ديناصور", "ضخم القلب ويحب المعرفة", "games", 30, 0],
  ["dragon", "1f432", "التنين", "قوي بما تعلّمه من مهارات", "mastered", 10, 0],
  ["rocket", "1f680", "الصاروخ", "ينطلق مع أبطال تحدي الأسبوع", "weekly", 3, 0],
  ["crown", "1f451", "تاج الأبطال", "لمن واصل التعلّم في ألعاب كثيرة", "games", 45, 0],
].map(([id, em, name, descr, t, n, starter], i) => ({ id, img: "zad/" + em + ".webp", name, descr, cond_type: t, cond_n: n, starter: !!starter, hidden: false, sort: (i + 1) * 10, old: i }));
/* شروط الفتح: إنجازات تعليمية فقط [اسم في اللوحة، نص للطفل] */
const COND = {
  games: ["ألعاب مختلفة أكملها", (n) => n === 1 ? "أكمل لعبة واحدة" : n === 2 ? "أكمل لعبتين" : `أكمل ${n} ${n <= 10 ? "ألعاب" : "لعبة"} مختلفة`],
  stars3: ["ألعاب بثلاث نجوم", (n) => n === 1 ? "احصل على ٣ نجوم في لعبة" : `احصل على ٣ نجوم في ${n === 2 ? "لعبتين" : n + (n <= 10 ? " ألعاب" : " لعبة")}`],
  levels: ["مستويات أتمّها", (n) => `أتمّ ${n} ${n <= 10 ? "مستويات" : "مستوى"}`],
  mastered: ["مهارات أتقنها", (n) => n === 1 ? "أتقن مهارة واحدة" : n === 2 ? "أتقن مهارتين" : `أتقن ${n} ${n <= 10 ? "مهارات" : "مهارة"}`],
  adventures: ["مغامرات أنهاها", (n) => n === 1 ? "أنهِ مغامرة" : n === 2 ? "أنهِ مغامرتين" : `أنهِ ${n} ${n <= 10 ? "مغامرات" : "مغامرة"}`],
  daily: ["تحديات يومية نجح فيها", (n) => n === 1 ? "انجح في تحدي اليوم" : n === 2 ? "انجح في تحديين يوميين" : `انجح في ${n} ${n <= 10 ? "تحديات يومية" : "تحديًا يوميًا"}`],
  weekly: ["تحديات أسبوعية أنجزها", (n) => n === 1 ? "أنجز تحدي الأسبوع" : n === 2 ? "أنجز تحديين أسبوعيين" : `أنجز ${n} تحديات أسبوعية`],
  real: ["أنشطة واقعية أنجزها", (n) => n === 1 ? "أنجز نشاطًا واقعيًا" : n === 2 ? "أنجز نشاطين واقعيين" : `أنجز ${n} ${n <= 10 ? "أنشطة واقعية" : "نشاطًا واقعيًا"}`],
};
const IMG_OK = /^(zad\/[A-Za-z0-9_-]+\.webp|https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/library\/companions\/[A-Za-z0-9_-]+\.(png|webp|jpg))$/;
const src = (img) => (/^https:/.test(img) ? img : "../images/" + img);
function merge(rows) {
  const by = new Map(DEF.map((d) => [d.id, { ...d }]));
  (rows || []).forEach((r) => {
    if (!r || !/^[a-z0-9_]{2,24}$/.test(r.id)) return;
    const d = by.get(r.id) || { id: r.id, img: "zad/1f43b.webp", name: "", descr: "", cond_type: "games", cond_n: 1, starter: false, hidden: false, sort: 1000 };
    if (r.name) d.name = String(r.name);
    if (r.descr) d.descr = String(r.descr);
    if (r.img && IMG_OK.test(r.img)) d.img = r.img;
    if (COND[r.cond_type]) d.cond_type = r.cond_type;
    if (+r.cond_n >= 1) d.cond_n = Math.floor(+r.cond_n);
    ["starter", "hidden"].forEach((k) => { if (typeof r[k] === "boolean") d[k] = r[k]; });
    if (r.sort != null) d.sort = +r.sort;
    by.set(r.id, d);
  });
  return [...by.values()].filter((d) => d.name).sort((a, b) => a.sort - b.sort);
}

let on = LIVE;
try { const q = new URLSearchParams(location.search).get("rifaq"); if (q !== null) sessionStorage.setItem("rifaq", q); const v = sessionStorage.getItem("rifaq"); if (v !== null) on = v === "1"; } catch (e) {}

/* الصفحة المختصرة منشورة؛ ?zrs=0 = الصفحة السابقة في متصفح واحد */
let slim = true;
try { const q = new URLSearchParams(location.search).get("zrs"); if (q !== null) sessionStorage.setItem("zrs", q); slim = sessionStorage.getItem("zrs") !== "0"; } catch (e) {}

let ROWS = [];
try { ROWS = JSON.parse(localStorage.getItem("zrif_cfg") || "[]"); } catch (e) {}
let LIST = merge(ROWS), C = null, showAll = false;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* تقييم التقدّم: يحتفظ بالقديم مرة واحدة، ثم يفتح كل من تحقق شرطه. يعيد الجديدين. */
function evaluate() {
  const k = C.get("hg_rfk") || {}, before = JSON.stringify(k), fresh = [];
  /* أثناء المعاينة لا نثبّت شيئًا: ما يفتحه الطفل بالنجوم في الواجهة القديمة يبقى محسوبًا حتى النشر */
  if (!k._init) {
    const kid = C.kid(), legacy = !(kid && kid.c >= SINCE), stars = C.stars();
    if (legacy && stars > 0) { DEF.forEach((d) => { if (C.oldNeed(d.old) <= stars) { k[d.id] = 1; k._free = 1; } }); if (LIVE) k._init = 1; }
    else if (!legacy && LIVE) k._init = 1;
  }
  const m = C.metrics();
  LIST.forEach((d) => { if (!d.hidden && !k[d.id] && (m[d.cond_type] || 0) >= d.cond_n) { k[d.id] = 1; fresh.push(d); } });
  if (JSON.stringify(k) !== before) C.put("hg_rfk", k);
  return { k, m, fresh };
}
const selected = () => { const s = C && C.get("hg_rfs"); if (!s) return null; const d = LIST.find((x) => x.id === s.c); return d || null; };
function choose(id) {
  const { k } = evaluate(), d = LIST.find((x) => x.id === id);
  if (!d) return false;
  if (!k[id]) { if (k._free || !d.starter || d.hidden) return false; k[id] = 1; k._free = 1; if (LIVE) k._init = 1; C.put("hg_rfk", k); }
  C.put("hg_rfs", { c: id, u: Date.now() });
  return true;
}

function card(d, cls, extra, attrs) {
  return `<${attrs ? "button" : "div"} class="rf-c ${cls}" ${attrs || ""}><img src="${esc(src(d.img))}" alt="" width="72" height="72" loading="lazy"><b>${esc(d.name)}</b>${extra}</${attrs ? "button" : "div"}>`;
}
/* بطاقة صغيرة في صفحة الطفل وفي «رحلتي» */
function hubHTML() {
  if (!on || !C) return "";
  evaluate();
  const d = selected();
  return `<button class="rf-hub" data-rf="1"><img src="${esc(src(d ? d.img : "zad/1f423.webp"))}" alt="" width="56" height="56"><span><b>${d ? "رفيقي: " + esc(d.name) : "اختر رفيقك"}</b><small>${d ? esc(d.descr) : "رفيق يلعب معك في ألعاب زاد"}</small></span><em>رفاق زاد ‹</em></button>`;
}
function page(el) {
  const { k, m } = evaluate(), sel = selected(), vis = LIST.filter((d) => !d.hidden || k[d.id]);
  const free = !k._free, mine = vis.filter((d) => k[d.id]), pick = free ? vis.filter((d) => d.starter && !k[d.id] && !d.hidden) : [];
  const left = (d) => Math.min(1, (m[d.cond_type] || 0) / d.cond_n);
  const locked = vis.filter((d) => !k[d.id] && !pick.includes(d)).sort((a, b) => left(b) - left(a) || a.sort - b.sort);
  if (slim) return slimPage(el, { m, sel, vis, free, mine, pick, locked, left });
  const open = (d) => card(d, sel && sel.id === d.id ? "on" : "", `<small>${esc(d.descr)}</small>${sel && sel.id === d.id ? '<i class="rf-tag">معي الآن ✓</i>' : ""}`, `data-c="${d.id}" aria-pressed="${!!(sel && sel.id === d.id)}"`);
  const lock = (d) => card(d, "off", `<small>🔒 ${esc(COND[d.cond_type][1](d.cond_n))}</small><span class="rf-bar" role="img" aria-label="${Math.min(m[d.cond_type] || 0, d.cond_n)} من ${d.cond_n}"><i style="width:${Math.round(left(d) * 100)}%"></i></span>`);
  el.innerHTML = `<div class="rf">
  <div class="top"><button class="pill btn" data-back="1">رجوع</button></div>
  <header class="rf-hero">${sel ? `<img src="${esc(src(sel.img))}" alt="" width="104" height="104"><div><h1>${esc(sel.name)}</h1><p>${esc(sel.descr)}</p></div>` : `<div><h1>رفاق زاد</h1><p>${free ? "اختر رفيقًا واحدًا هديةً لك، وبقية الرفاق تفتحهم بإنجازاتك" : "المس رفيقًا ليرافقك في اللعب"}</p></div>`}</header>
  ${pick.length ? `<h2>اختر رفيقك الأول <small>مجانًا</small></h2><div class="rf-g">${pick.map(open).join("")}</div>` : ""}
  ${mine.length ? `<h2>رفاقي <small>${mine.length} من ${vis.length}</small></h2><div class="rf-g">${mine.map(open).join("")}</div>` : ""}
  ${locked.length ? `<h2>${pick.length ? "تفتحهم بإنجازاتك" : "الأقرب إليك"}</h2><div class="rf-g">${(showAll ? locked : locked.slice(0, 6)).map(lock).join("")}</div>${locked.length > 6 ? `<button class="rf-more" data-more="1">${showAll ? "عرض أقل" : `عرض كل المقفلين (${locked.length})`}</button>` : ""}` : ""}
  </div>`;
  bind(el);
}
function bind(el) {
  el.querySelector("[data-back]").onclick = () => C.back();
  el.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => { const y = scrollY; if (choose(b.dataset.c)) { C.cheer(b); page(el); scrollTo(0, y); } }));
  const more = el.querySelector("[data-more]");
  if (more) more.onclick = () => { const y = scrollY; showAll = !showAll; page(el); scrollTo(0, y); };
}
/* الصفحة المختصرة: صورة واسم، أربعة في الصف، وأقرب ثلاثة مقفلين */
function slimPage(el, { m, sel, vis, free, mine, pick, locked, left }) {
  const has = (d) => !!(sel && sel.id === d.id);
  const open = (d) => card(d, has(d) ? "on" : "", has(d) ? '<i class="rf-tag" aria-hidden="true">✓</i>' : "", `data-c="${d.id}" aria-pressed="${has(d)}"`);
  const lock = (d) => card(d, "off", `<small>${esc(COND[d.cond_type][1](d.cond_n))}</small><span class="rf-bar" role="img" aria-label="${Math.min(m[d.cond_type] || 0, d.cond_n)} من ${d.cond_n}"><i style="width:${Math.round(left(d) * 100)}%"></i></span>`);
  const grid = (list, f, cls) => `<div class="rf-g ${cls || ""}">${list.map(f).join("")}</div>`;
  const line = sel ? `<img src="${esc(src(sel.img))}" alt="" width="44" height="44"><h1>رفيقي: ${esc(sel.name)}</h1>` : `<h1>رفاق زاد</h1><p>${free ? "اختر رفيقًا هدية" : "المس رفيقًا ليرافقك"}</p>`;
  el.innerHTML = `<div class="rf slim">
  <div class="top"><button class="pill btn" data-back="1">رجوع</button></div>
  <header class="rf-line">${line}</header>
  ${pick.length ? `<h2>اختر رفيقك الأول <small>مجانًا</small></h2>${grid(pick, open)}` : ""}
  ${mine.length ? `<h2>رفاقي <small>${mine.length} من ${vis.length}</small></h2>${grid(mine, open)}` : ""}
  ${locked.length ? `<h2>${showAll ? "المقفلون" : "الأقرب إليك"}</h2>${showAll ? grid(locked, lock) : grid(locked.slice(0, 3), lock, "rf-near")}${locked.length > 3 ? `<button class="rf-more" data-more="1">${showAll ? "عرض أقل" : `عرض الكل (${locked.length})`}</button>` : ""}` : ""}
  </div>`;
  bind(el);
}
/* أثناء اللعب: الرفيق المختار يأخذ مكان الرسمة الصغيرة، بلا أي تأثير على اللعبة */
function buddy() {
  if (!on || !C) return;
  const d = selected(), b = document.getElementById("buddy");
  if (!d || !b) return;
  b.classList.add("rf-b");
  b.dataset.rfName = d.name;
  b.querySelectorAll("img.zzo").forEach((i) => (i.src = src(d.img)));
}
function winHTML() {
  const d = on && C ? selected() : null;
  return d ? `<p class="rf-win"><img src="${esc(src(d.img))}" alt="" width="44" height="44"><span>أحسنت! ${esc(d.name)} معك</span></p>` : "";
}
/* بعد الإنجاز: إعلان الرفيق الجديد */
function announce() {
  const { fresh } = evaluate();
  if (!fresh.length) return;
  const d = fresh[fresh.length - 1];
  setTimeout(() => C.pop(d.img, fresh.length > 1 ? `${fresh.length} رفاق جدد!` : "رفيق جديد!", fresh.length > 1 ? "اذهب إلى رفاق زاد لتراهم" : `${d.name} الآن في رفاق زاد`), 900);
}
async function fetchRows(db) {
  try {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 4000);
    const r = await fetch(db.url + "/rest/v1/zad_companions?select=id,name,descr,img,cond_type,cond_n,starter,hidden,sort&limit=200", { headers: { apikey: db.key, Authorization: "Bearer " + db.key }, signal: c.signal });
    clearTimeout(t);
    if (!r.ok) return;
    ROWS = await r.json();
    try { localStorage.setItem("zrif_cfg", JSON.stringify(ROWS)); } catch (e) {}
    LIST = merge(ROWS);
  } catch (e) {}
}
/* لصفحة «إنجازاتي»: حالة الرفاق للعرض هناك (الاختيار المجاني الأول يبقى في صفحة الرفاق) */
function state() {
  if (!on || !C) return null;
  const { k, m } = evaluate(), vis = LIST.filter((d) => !d.hidden || k[d.id]);
  const locked = vis.filter((d) => !k[d.id]).map((d) => ({ ...d, cond: COND[d.cond_type][1](d.cond_n), have: Math.min(m[d.cond_type] || 0, d.cond_n) })).sort((a, b) => b.have / b.cond_n - a.have / a.cond_n || a.sort - b.sort);
  return { sel: selected(), free: !k._free, mine: vis.filter((d) => k[d.id]), locked };
}
window.ZRIF = { state, choose: (id) => { if (!on || !C || !evaluate().k[id] || !choose(id)) return false; return true; }, get on() { return on; }, DEF, COND, IMG_OK, src, merge, init(ctx, db) { C = ctx; if (on && db) fetchRows(db); }, hubHTML, page, buddy, winHTML, announce };
if (on && typeof document !== "undefined" && !document.getElementById("rf-css")) {
  const l = document.createElement("link"); l.id = "rf-css"; l.rel = "stylesheet"; l.href = "rifaq.css?v=2"; if (!/\/manage\//.test(location.pathname)) document.head.appendChild(l);
}
})();
