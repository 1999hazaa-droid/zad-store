/* صفحة «مقترحات تعليمية لك»: لا تفترض معلومات الطفل ولا تحفظ اختياراته؛ الاختيار في عنوان الصفحة فقط. */
(function () {
"use strict";
const R = window.ZREC, D = document, $ = (s) => D.querySelector(s);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ST = { lv: "", subj: "", skill: "", type: "" };
let SHOWN = {}, OPT = null;
const cardH = (c) => `<article class="rcard"><div class="rt"><img src="${esc(c.img)}" alt="" loading="lazy" decoding="async" width="56" height="56" onerror="this.onerror=null;this.src='${window.ZFIND.ROOT}images/zad/i_puzzle.webp'"><h3>${esc(c.title)}</h3></div><span class="tp">${esc(c.tag)}</span>${c.level ? `<span class="rm">المناسب لـ: ${esc(c.level)}</span>` : ""}${c.topic ? `<span class="rm">${esc(c.topic)}</span>` : ""}${c.desc ? `<span class="rd">${esc(c.desc.length > 110 ? c.desc.slice(0, 108) + "…" : c.desc)}</span>` : ""}<a class="rb" href="${esc(c.url)}">افتح المحتوى</a></article>`;
const chips = (el, list, cur, attr, all) => { el.innerHTML = (all ? `<button type="button" ${attr}="" aria-pressed="${!cur}">${all}</button>` : "") + list.map((o) => `<button type="button" ${attr}="${esc(o.k)}" aria-pressed="${cur === o.k}">${esc(o.label)}${o.n != null ? ` <small>${o.n}</small>` : ""}</button>`).join(""); };
function url() { const u = new URLSearchParams(); if (ST.lv) u.set("lv", ST.lv); if (ST.subj) u.set("s", ST.subj); if (ST.skill) u.set("k", ST.skill); if (ST.type) u.set("t", ST.type); try { history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : "")); } catch (e) {} }
function render(fresh) {
  chips($("#rlv"), R.LEVELS.map((l) => ({ k: l.k, label: l.label })), ST.lv, "data-lv");
  const has = !!ST.lv; ["#rsg", "#rkg", "#rtg"].forEach((s) => ($(s).hidden = !has));
  $("#rclear").hidden = !(ST.lv || ST.subj || ST.skill || ST.type);
  const body = $("#rbody");
  if (!has) { $("#rn").textContent = ""; body.innerHTML = '<p class="gnone">اختر العمر أو الصف أولًا لتظهر المقترحات. لا نفترض معلومات طفلك.</p>'; url(); return; }
  OPT = R.options({ lv: ST.lv, subj: ST.subj, skill: ST.skill });
  /* لا تُعرض إلا المواد والمهارات التي لها محتوى، ولا يبقى خيار صار بلا محتوى بعد تغيير الاختيار */
  const base = R.options({ lv: ST.lv, subj: "", skill: "" });
  if (ST.subj && !base.subjects.some((o) => o.k === ST.subj)) ST.subj = "";
  if (ST.skill && !base.skills.some((o) => o.k === ST.skill)) ST.skill = "";
  chips($("#rsub"), base.subjects, ST.subj, "data-s", "كل المواد");
  chips($("#rskl"), base.skills, ST.skill, "data-k", "كل المهارات");
  const tc = R.options({ lv: ST.lv, subj: ST.subj, skill: ST.skill }).perType;
  chips($("#rtyp"), R.TYPES.filter(([id]) => tc[id]).map(([id, t]) => ({ k: id, label: t, n: tc[id] })), ST.type, "data-t", "كل الأنواع");
  if (ST.type && !tc[ST.type]) ST.type = "";
  if (fresh) SHOWN = {};
  const groups = R.pick({ lv: ST.lv, subj: ST.subj, skill: ST.skill, type: ST.type }, SHOWN);
  const total = groups.reduce((n, g) => n + g.total, 0);
  $("#rn").textContent = total ? `${total} عنصرًا مؤهلًا لهذا الاختيار` : "";
  body.innerHTML = groups.length ? groups.map((g) => `<section class="rgrp" id="r-${g.id}" aria-labelledby="rh-${g.id}"><h2 id="rh-${g.id}"><i></i>${esc(g.t)} <small style="font-weight:400;color:#6b5b95">(${g.total})</small></h2><div class="rgrid">${g.items.map((x) => cardH(R.card(x, g))).join("")}</div>${g.total > g.items.length ? `<button type="button" class="rmore" data-more="${g.id}">اقتراحات أخرى</button>` : ""}</section>`).join("") : '<p class="gnone">لا توجد مقترحات مصنَّفة لهذا الاختيار بعد. جرّب تغيير المادة أو المهارة.</p>';
  url();
}
function more(id) {
  const g = R.pick({ lv: ST.lv, subj: ST.subj, skill: ST.skill, type: id }, SHOWN)[0]; if (!g) return;
  const sec = $("#r-" + id); sec.querySelector(".rgrid").innerHTML = g.items.map((x) => cardH(R.card(x, g))).join("");
}
if (!R) { $("#rbody").innerHTML = '<p class="gnone">تعذّر تحميل المقترحات.</p>'; return; }
R.init().then(() => {
  const t = window.ZFIND.X.tax;
  if (t && t.failed) { $("#rbody").innerHTML = '<p class="gnone">تعذّر تحميل التصنيف الآن، ولا نعرض مقترحات غير مؤكدة. أعد المحاولة بعد قليل.</p>'; return; }
  const p = new URLSearchParams(location.search), okLv = R.LEVELS.some((l) => l.k === p.get("lv"));
  if (okLv) ST.lv = p.get("lv"); ST.subj = (p.get("s") || "").replace(/[^a-z]/g, ""); ST.skill = (p.get("k") || "").replace(/[^a-z]/g, ""); ST.type = R.TYPES.some(([id]) => id === p.get("t")) ? p.get("t") : "";
  if (!ST.lv) ST.skill = ST.type = "";
  render(true);
  D.addEventListener("click", (e) => {
    const a = e.target.closest("[data-lv]"), s = e.target.closest("#rsub [data-s]"), k = e.target.closest("#rskl [data-k]"), ty = e.target.closest("#rtyp [data-t]"), m = e.target.closest("[data-more]"), c = e.target.closest("#rclear");
    if (a) { ST.lv = a.dataset.lv === ST.lv ? "" : a.dataset.lv; if (!ST.lv) ST.skill = ST.type = ""; render(true); }
    else if (s) { ST.subj = s.dataset.s; render(true); } else if (k) { ST.skill = k.dataset.k; render(true); } else if (ty) { ST.type = ty.dataset.t; render(true); }
    else if (m) more(m.dataset.more); else if (c) { ST.lv = ST.subj = ST.skill = ST.type = ""; render(true); }
  });
}).catch(() => { $("#rbody").innerHTML = '<p class="gnone">تعذّر تحميل المقترحات. أعد المحاولة.</p>'; });
})();
