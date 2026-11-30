/* صفحة المادة: تجلب المحتوى من مصادره الأصلية عبر محرك البحث، وتعرض ما صُنّف تحت هذه المادة فقط (لا نسخ ولا تخمين). */
(function () {
"use strict";
const Z = window.ZFIND, D = document, B = D.body, key = "subject:" + B.dataset.s;
const $ = (s) => D.querySelector(s), esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const GN = { g1: "الصف الأول", g2: "الصف الثاني", g3: "الصف الثالث", g4: "الصف الرابع" };
const GROUPS = [
  { id: "files", t: "الملفات التعليمية", s: "ملفات قابلة للمعاينة والطباعة والتنزيل", test: (i) => i.src === "lib", btn: "افتح الملف", more: "../../learning-files/", moreT: "كل الملفات التعليمية" },
  { id: "lib", t: "المكتبة التعليمية", s: "قصص وموارد وأنشطة تفتح في قسمها الأصلي", test: (i) => ["acts", "proj", "life", "ready", "val", "exp", "vid", "songs", "stories"].includes(i.src), btn: "افتح", more: "../../library/", moreT: "المكتبة التعليمية" },
  { id: "games", t: "الألعاب المجانية", s: "ألعاب مرتبطة بالمادة", test: (i) => i.src === "games", btn: "ابدأ اللعب", more: "../../free/", moreT: "كل الألعاب المجانية" },
  { id: "quiz", t: "الاختبارات والأنشطة", s: "اختبارات وأنشطة تفاعلية موجودة فعلًا", test: (i) => i.src === "quiz" || i.src === "bank", btn: "ابدأ", more: "../../quizzes/", moreT: "كل الاختبارات" }
];
const PER = 8, STEP = 24;
const ST = { q: "", g: "", t: "" };
let ALL = [];
const gradesOf = (i) => Object.keys(GN).filter((g) => i.tx.has("grade:" + g));
function cardH(it, btn) {
  const url = Z.ROOT + it.url, gs = gradesOf(it).map((g) => GN[g]).join("، ");
  const typ = [Z.KDTAG[Z.kdOf(it)], it.ct && Z.CT[it.ct]].filter(Boolean).join(" · ");
  return `<a class="gc" href="${esc(url)}"><img src="${esc(Z.imgOf(it))}" alt="" loading="lazy" decoding="async" width="64" height="64" onerror="this.onerror=null;this.src='${Z.ROOT}images/zad/i_puzzle.webp'"><span><span class="t">${esc(it.title)}</span><span class="tp">${esc(typ)}</span>${gs ? `<span class="gr">${esc(gs)}</span>` : ""}<span class="go">${esc(btn)} ‹</span></span></a>`;
}
function match(it) {
  if (ST.g && !it.tx.has("grade:" + ST.g)) return false;
  if (ST.t && !GROUPS.find((G) => G.id === ST.t).test(it)) return false;
  if (ST.q) { const h = Z.norm([it.title, it.desc, it.kw].join(" ")); if (!Z.norm(ST.q).split(/\s+/).filter(Boolean).every((w) => h.includes(w))) return false; }
  return true;
}
function chips() {
  const gc = {}; ALL.forEach((i) => gradesOf(i).forEach((g) => (gc[g] = (gc[g] || 0) + 1)));
  const gk = Object.keys(GN).filter((g) => gc[g]);
  $("#sgrades").innerHTML = [`<button type="button" data-g="" aria-pressed="${!ST.g}">الكل <small>${ALL.length}</small></button>`].concat(gk.map((g) => `<button type="button" data-g="${g}" aria-pressed="${ST.g === g}">${GN[g]} <small>${gc[g]}</small></button>`)).join("");
  const tc = GROUPS.map((G) => [G, ALL.filter(G.test).length]).filter((x) => x[1]);
  $("#stypes").innerHTML = [`<button type="button" data-t="" aria-pressed="${!ST.t}">الكل</button>`].concat(tc.map(([G, n]) => `<button type="button" data-t="${G.id}" aria-pressed="${ST.t === G.id}">${esc(G.t)} <small>${n}</small></button>`)).join("");
}
function render() {
  const items = ALL.filter(match), out = [];
  GROUPS.forEach((G) => {
    G.l = items.filter(G.test); if (!G.l.length) return;
    out.push(`<section class="gsec" id="${G.id}" aria-labelledby="h-${G.id}"><h2 id="h-${G.id}"><i></i>${esc(G.t)} <small style="font-weight:400;color:#6b5b95">(${G.l.length})</small></h2><p class="gs">${esc(G.s)}</p><div class="glist" data-grp="${G.id}">${G.l.slice(0, PER).map((i) => cardH(i, G.btn)).join("")}</div>` + (G.l.length > PER ? `<button type="button" class="gmore" data-more="${G.id}">عرض المزيد (${G.l.length - PER})</button>` : "") + `<p class="gs" style="margin-top:8px"><a href="${G.more}">${esc(G.moreT)}</a></p></section>`);
  });
  $("#gbody").innerHTML = out.length ? out.join("") : '<p class="gnone">لا توجد نتائج مطابقة. جرّب تغيير البحث أو مسح الفلاتر.</p>';
  $("#sn").textContent = items.length === ALL.length ? `${items.length} عنصرًا مرتبطًا بالمادة` : `${items.length} نتيجة من ${ALL.length}`;
  $("#sclear").hidden = !(ST.q || ST.g || ST.t);
  chips();
  try { const u = new URLSearchParams(); if (ST.q) u.set("q", ST.q); if (ST.g) u.set("g", ST.g); if (ST.t) u.set("t", ST.t); history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : "")); } catch (e) {}
}
if (!Z) { $("#gbody").innerHTML = '<p class="gnone">تعذّر تحميل المحتوى. أعد المحاولة.</p>'; return; }
Z.load().then(() => {
  if (Z.X.tax && Z.X.tax.failed) { $("#gbody").innerHTML = '<p class="gnone">تعذّر تحميل تصنيف المحتوى الآن. أعد المحاولة بعد قليل.</p>'; return; }
  ALL = (Z.X.all || []).filter((i) => !i.hidden && i.tx && i.tx.has(key));
  ALL.sort((a, b) => (b.created || 0) - (a.created || 0) || a.title.localeCompare(b.title, "ar"));
  if (!ALL.length) { $("#gbody").innerHTML = '<p class="gnone">لا يوجد محتوى مصنَّف لهذه المادة حاليًا.</p>'; $("#sgrades").closest(".sfilters").hidden = true; return; }
  const p = new URLSearchParams(location.search); ST.q = (p.get("q") || "").slice(0, 80); ST.g = GN[p.get("g")] ? p.get("g") : ""; ST.t = GROUPS.some((G) => G.id === p.get("t")) ? p.get("t") : "";
  $("#sq").value = ST.q;
  const gst = {}; ALL.forEach((i) => GROUPS.forEach((G) => { if (G.test(i)) gst[G.id] = (gst[G.id] || 0) + 1; }));
  $("#gstats").innerHTML = `<span>${ALL.length} عنصرًا مرتبطًا</span>` + GROUPS.map((G) => (gst[G.id] ? `<span>${esc(G.t)}: ${gst[G.id]}</span>` : "")).join("");
  render();
  let tm; $("#sq").addEventListener("input", (e) => { clearTimeout(tm); tm = setTimeout(() => { ST.q = e.target.value.trim(); render(); }, 200); });
  $("#sclear").addEventListener("click", () => { ST.q = ST.g = ST.t = ""; $("#sq").value = ""; render(); });
  D.addEventListener("click", (e) => {
    const bg = e.target.closest("#sgrades [data-g]"), bt = e.target.closest("#stypes [data-t]"), bm = e.target.closest("[data-more]");
    if (bg) { ST.g = bg.dataset.g; render(); } else if (bt) { ST.t = bt.dataset.t; render(); }
    else if (bm) { const G = GROUPS.find((x) => x.id === bm.dataset.more), box = $(`[data-grp="${G.id}"]`), n = box.children.length; box.insertAdjacentHTML("beforeend", G.l.slice(n, n + STEP).map((i) => cardH(i, G.btn)).join("")); const left = G.l.length - box.children.length; if (left > 0) bm.textContent = `عرض المزيد (${left})`; else bm.remove(); }
  });
}).catch(() => { $("#gbody").innerHTML = '<p class="gnone">تعذّر تحميل المحتوى. أعد المحاولة.</p>'; });
})();
