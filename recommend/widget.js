/* مقترحات مختصرة داخل صفحات الصفوف: عدد محدود (٤ كحد أقصى)، من الصف المعروض نفسه، ونوع كل بطاقة ظاهر. */
(function () {
"use strict";
const el = document.getElementById("zrec"), R = window.ZREC; if (!el || !R) return;
const lv = el.getAttribute("data-lv"), root = el.getAttribute("data-root") || "../../";
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
R.init().then(() => {
  if (window.ZFIND.X.tax && window.ZFIND.X.tax.failed) return;
  const gs = R.pick({ lv, subj: "", skill: "", type: "" }, {}), out = [];
  for (let r = 0; out.length < 4 && r < 2; r++) gs.forEach((g) => { const x = g.items[r]; if (x && out.length < 4) out.push(R.card(x, g)); });
  if (!out.length) return;
  el.innerHTML = `<h2><i></i>مقترحات تعليمية لك</h2><div class="rgrid">${out.map((c) => `<article class="rcard"><div class="rt"><img src="${esc(c.img)}" alt="" loading="lazy" decoding="async" width="56" height="56"><h3>${esc(c.title)}</h3></div><span class="tp">${esc(c.tag)}</span>${c.topic ? `<span class="rm">${esc(c.topic)}</span>` : ""}<a class="rb" href="${esc(c.url)}">افتح المحتوى</a></article>`).join("")}</div><p class="rprv"><a href="${root}recommend/?lv=${encodeURIComponent(lv)}">كل المقترحات لهذا المستوى، مع اختيار المادة والمهارة</a></p>`;
  el.hidden = false;
});
})();
