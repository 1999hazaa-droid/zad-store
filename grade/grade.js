/* صفحة الصف: تجلب المحتوى من مصادره الأصلية عبر محرك البحث، وتعرض ما رُبط بهذا الصف في التصنيف الموحد فقط (لا نسخ ولا تخمين). */
(function () {
"use strict";
const Z = window.ZFIND, D = document, B = D.body, g = B.dataset.g, num = g.slice(1);
/* js/zsections.js: اسم بطاقة «انتقل إلى القسم» بعد إخفاء الاختبارات */
if (window.ZOFF && window.ZOFF.on) D.querySelectorAll('.glinks a[href="#quiz"] b').forEach((b) => { b.textContent = "الأنشطة التفاعلية"; });
const $ = (s) => D.querySelector(s), esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const NAMES = { g1: "الصف الأول", g2: "الصف الثاني", g3: "الصف الثالث", g4: "الصف الرابع" };
const GROUPS = [
  { id: "files", t: "الملفات التعليمية", s: "ملفات قابلة للمعاينة والطباعة والتنزيل", test: (i) => i.src === "lib", btn: "افتح الملف", more: "../../learning-files/", moreT: "كل الملفات التعليمية" },
  { id: "lib", t: "المكتبة التعليمية", s: "قصص وموارد وأنشطة تفتح في قسمها الأصلي", test: (i) => ["acts", "proj", "life", "ready", "val", "exp", "vid", "songs", "stories"].includes(i.src), btn: "افتح", more: "../../library/", moreT: "المكتبة التعليمية" },
  { id: "games", t: "الألعاب المجانية", s: "ألعاب مناسبة للصف", test: (i) => i.src === "games", btn: "ابدأ اللعب", more: "../../free/", moreT: "كل الألعاب المجانية" },
  { id: "quiz", t: "الاختبارات والأنشطة", s: "اختبارات وأنشطة تفاعلية موجودة فعلًا", test: (i) => i.src === "quiz" || i.src === "bank", btn: "ابدأ", more: "../../quizzes/", moreT: "كل الاختبارات" }
];
const PER = 8, STEP = 24;
function cardH(it, btn) {
  const url = Z.ROOT + it.url, meta = [Z.KDTAG[Z.kdOf(it)], it.ct && Z.CT[it.ct]].filter(Boolean).join(" · ");
  return `<a class="gc" href="${esc(url)}"><img src="${esc(Z.imgOf(it))}" alt="" loading="lazy" decoding="async" width="64" height="64" onerror="this.onerror=null;this.src='${Z.ROOT}images/zad/i_puzzle.webp'"><span><span class="t">${esc(it.title)}</span><span class="m">${esc(meta)}</span><span class="go">${esc(btn)} ‹</span></span></a>`;
}
function render(items) {
  const out = []; const stats = [];
  /* js/zsections.js: المجموعات المخفيّة مؤقتًا */
  const ON = window.ZOFF && window.ZOFF.on ? GROUPS.filter((G) => G.id !== "files" && G.id !== "lib").map((G) => (G.id === "quiz" ? Object.assign(G, { t: "الأنشطة التفاعلية", s: "أنشطة تفاعلية موجودة فعلًا" }) : G)) : GROUPS;
  ON.forEach((G) => {
    const l = items.filter(G.test); G.l = l; stats.push(l.length);
    out.push(`<section class="gsec" id="${G.id}" aria-labelledby="h-${G.id}"><h2 id="h-${G.id}"><i></i>${esc(G.t)} <small style="font-weight:400;color:#6b5b95">(${l.length})</small></h2><p class="gs">${esc(G.s)}</p>` +
      (l.length ? `<div class="glist" data-grp="${G.id}">${l.slice(0, PER).map((i) => cardH(i, G.btn)).join("")}</div>` + (l.length > PER ? `<button type="button" class="gmore" data-more="${G.id}">عرض المزيد (${l.length - PER})</button>` : "") : `<p class="gnone">لا يوجد محتوى مصنَّف لهذا الصف في هذا القسم حاليًا.</p>`) +
      `<p class="gs" style="margin-top:8px"><a href="${G.more}">${esc(G.moreT)}</a></p></section>`);
  });
  $("#gbody").innerHTML = out.join("");
  const subs = {}; items.forEach((i) => i.tx.forEach((k) => { if (k.startsWith("subject:")) subs[k] = (subs[k] || 0) + 1; }));
  const lab = Object.fromEntries(((Z.X.tax && Z.X.tax.terms) || []).map((t) => [t.k, t.label]));
  const sk = Object.keys(subs).sort((a, b) => subs[b] - subs[a]);
  $("#gsubj").innerHTML = sk.length ? sk.map((k) => `<a href="../../find/?lv=${g}&tx=${encodeURIComponent(k)}">${esc(lab[k] || k)} <small>${subs[k]}</small></a>`).join("") : '<p class="gnone">لم تُصنَّف مواد لهذا الصف بعد.</p>';
  $("#gstats").innerHTML = `<span>${items.length} عنصرًا مرتبطًا</span>` + ON.map((G, i) => (stats[i] ? `<span>${esc(G.t)}: ${stats[i]}</span>` : "")).join("");
  D.addEventListener("click", (e) => { const b = e.target.closest("[data-more]"); if (!b) return; const G = GROUPS.find((x) => x.id === b.dataset.more), box = $(`[data-grp="${G.id}"]`), n = box.children.length; box.insertAdjacentHTML("beforeend", G.l.slice(n, n + STEP).map((i) => cardH(i, G.btn)).join("")); const left = G.l.length - box.children.length; if (left > 0) b.textContent = `عرض المزيد (${left})`; else b.remove(); });
}
if (!Z) { $("#gbody").innerHTML = '<p class="gnone">تعذّر تحميل المحتوى. أعد المحاولة.</p>'; return; }
Z.load().then(() => {
  if (Z.X.tax && Z.X.tax.failed) { $("#gbody").innerHTML = '<p class="gnone">تعذّر تحميل تصنيف المحتوى الآن. أعد المحاولة بعد قليل.</p>'; return; }
  const key = "grade:" + g, items = (Z.X.all || []).filter((i) => !i.hidden && i.tx && i.tx.has(key));
  items.sort((a, b) => (b.created || 0) - (a.created || 0) || a.title.localeCompare(b.title, "ar"));
  render(items);
}).catch(() => { $("#gbody").innerHTML = '<p class="gnone">تعذّر تحميل المحتوى. أعد المحاولة.</p>'; });
})();
