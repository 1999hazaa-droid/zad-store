/* إدارة التصنيفات الموحدة — للمالك فقط.
   المصدر: جدولا taxonomy_terms / taxonomy_links عبر دوال خادمية (tax_*). المعرّف الثابت لكل تصنيف هو id/key؛ تعديل الاسم لا يمسّ الروابط.
   لا حذف لتصنيف مرتبط (الخادم يرفض)، والروابط تحمل أصلها: auto (من بيانات موجودة وبدليل) أو manual (يدوي). */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, sheet, closeSheet, SUB } = Z;
const KINDS = [["age", "الفئة العمرية"], ["grade", "الصف الدراسي"], ["subject", "المادة"], ["skill", "المهارة"]];
const KN = Object.fromEntries(KINDS);
const SECT = { library: "المكتبة التعليمية", files: "الملفات التعليمية", games: "الألعاب المجانية" };
const CSS = `.tx *{box-sizing:border-box}.tx h2{margin:6px 0}.tx h3{margin:16px 0 6px;color:#4a22a8}.tx .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}
.tx .it{background:#fff;border:1px solid #e4d9ff;border-radius:12px;padding:10px;margin:7px 0}.tx .mt{color:#6b5b95;font-size:13px}.tx .tg{display:inline-block;font-size:12px;border-radius:999px;padding:2px 9px;margin:2px;background:#efe9fb;color:#4a22a8}
.tx .tg.off{background:#eee;color:#666}.tx .tg.w{background:#fff3d6;color:#8a5a00}.tx button.b{background:#5B2FC9;color:#fff;border:0;border-radius:10px;padding:8px 12px;font:inherit;cursor:pointer}
.tx button.g{background:#efe9fb;color:#4a22a8}.tx button.d{background:#fde8e8;color:#a11}.tx button:disabled{opacity:.45;cursor:not-allowed}.tx input,.tx select{font:inherit;padding:8px;border:1px solid #cdbdf5;border-radius:10px;max-width:100%}
.tx .tabs button{border:1px solid #cdbdf5;background:#fff;color:#4a22a8;border-radius:999px;padding:7px 14px;font:inherit}.tx .tabs button.on{background:#5B2FC9;color:#fff}.tx .ck{display:flex;gap:8px;align-items:center;padding:5px 0}
.tx .ck input{width:20px;height:20px}.tx .n{font-weight:700;color:#4a22a8}.tx .hr{font-size:12px;color:#8a5a00}`;
let M = null, TAB = "terms", TERMS = [], ITEMS = [], GL = {}, SEC = "library", MISS = "ag", Q = "", PAGE = 0, SEL = new Set();
const T = {}; // id -> term
const rpc = async (n, a) => { const r = await sb.rpc(n, a || {}); if (r.error) { toast((r.error.message || "تعذّر التنفيذ").replace(/^.*?:\s*/, "")); return null; } return r.data == null ? true : r.data; };
const kindOf = (id) => (T[id] ? T[id].kind : "");
async function loadTerms() { const d = await rpc("tax_overview"); if (!d || d === true) return false; TERMS = d; Object.keys(T).forEach((k) => delete T[k]); d.forEach((t) => (T[t.id] = t)); return true; }
async function gameList() {
  const [c, r] = await Promise.all([fetch("../games/catalog.json").then((x) => x.json()).catch(() => []), fetch("../games/registry.json").then((x) => x.json()).catch(() => ({ games: {} }))]);
  const m = {}; Object.entries((r && r.games) || {}).forEach(([id, g]) => (m[id] = { tbl: "game", ref: id, title: g.title || id, sect: "games", status: "published" }));
  (c || []).forEach((g) => (m[g.id] = Object.assign(m[g.id] || { tbl: "game", ref: g.id, sect: "games", status: "published" }, { title: g.t || (m[g.id] && m[g.id].title) || g.id })));
  return Object.values(m);
}
async function loadItems() {
  if (SEC === "games") { const [list, gl] = await Promise.all([gameList(), rpc("tax_game_links")]); GL = gl && gl !== true ? gl : {}; ITEMS = list.map((g) => Object.assign(g, { terms: GL[g.ref] || [] })); return; }
  const d = await rpc("tax_items", { p_sect: SEC }); ITEMS = d && d !== true ? d : [];
}
const has = (it, kind) => (it.terms || []).some((id) => kindOf(id) === kind);
const missing = (it) => ({ ag: !has(it, "age") && !has(it, "grade"), subject: !has(it, "subject"), skill: !has(it, "skill") });
function head() {
  return `<style>${CSS}</style><div class="tx"><button class="chip" onclick="window.__go('more')">→ رجوع</button><h2>إدارة التصنيفات</h2>
  <p class="mt">تصنيف موحد للعمر والصف والمادة والمهارة. كل قسم (المكتبة، الملفات، الألعاب) يحتفظ بتصنيفه الخاص ويبقى منفصلًا؛ هذا التصنيف يُستخدم في البحث والتصفية فقط.</p>
  <div class="row tabs">${[["terms", "التصنيفات"], ["review", "تحتاج إلى مراجعة"]].map(([k, l]) => `<button data-t="${k}" class="${TAB === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
}
function wire() { $$("[data-t]", M).forEach((b) => (b.onclick = () => { TAB = b.dataset.t; PAGE = 0; SEL.clear(); paint(); })); }
async function paint() {
  if (!(await loadTerms())) { M.innerHTML = head() + `<p>تعذّر تحميل التصنيفات.</p></div>`; wire(); return; }
  if (TAB === "review") return paintReview();
  const untyped = ITEMS.length ? "" : "";
  M.innerHTML = head() + KINDS.map(([k, l]) => `<h3>${l}</h3>${k === "subject" || k === "skill" ? `<div class="row"><button class="b" data-add="${k}">+ إضافة ${k === "subject" ? "مادة" : "مهارة"}</button></div>` : ""}` +
    TERMS.filter((t) => t.kind === k).map((t) => `<div class="it" data-id="${t.id}"><b>${esc(t.label)}</b> ${t.active ? "" : '<span class="tg off">مخفي</span>'}
      <div class="mt">المعرّف: <code>${esc(t.key)}</code> · عدد العناصر المرتبطة: <span class="n">${t.total}</span> (مكتبة ${t.lib} · ملفات ${t.files} · ألعاب ${t.games})</div>${t.note ? `<div class="mt">${esc(t.note)}</div>` : ""}
      <div class="row"><button class="b g" data-a="edit">تعديل الاسم</button><button class="b g" data-a="${t.active ? "hide" : "show"}"${t.active && t.total ? " disabled title=\"مرتبط بمحتوى؛ ادمجه أولًا\"" : ""}>${t.active ? "إخفاء" : "إظهار"}</button>
      <button class="b g" data-a="merge"${TERMS.filter((x) => x.kind === k && x.id !== t.id).length ? "" : " disabled"}>دمج في تصنيف آخر</button>
      <button class="b d" data-a="del"${t.total || k === "age" || k === "grade" ? " disabled" : ""}>حذف</button></div></div>`).join("")).join("") + `</div>`;
  wire();
  $$("[data-add]", M).forEach((b) => (b.onclick = () => form(null, b.dataset.add)));
  $$("[data-a]", M).forEach((b) => (b.onclick = () => act(b.dataset.a, T[b.closest(".it").dataset.id])));
}
function form(t, kind) {
  const s = sheet(`<div class="tx"><style>${CSS}</style><h2>${t ? "تعديل «" + esc(t.label) + "»" : "إضافة " + (kind === "subject" ? "مادة" : "مهارة")}</h2>
  <label>الاسم</label><input id="tl" maxlength="60" value="${esc(t ? t.label : "")}" style="width:100%">
  <label>ملاحظة (اختياري)</label><input id="tn" maxlength="120" value="${esc(t ? t.note || "" : "")}" style="width:100%">
  <p class="mt">تعديل الاسم لا يفصل أي ارتباط، فالمحتوى مرتبط بالمعرّف الثابت وليس بالاسم. لا يُسمح بتصنيفين بالاسم أو المعنى نفسه.</p>
  <div class="row"><button class="b" id="ts">حفظ</button><button class="b g" id="tc">إلغاء</button></div></div>`);
  $("#tc", s).onclick = closeSheet;
  $("#ts", s).onclick = async () => { const r = await rpc("tax_term_save", { p: { id: t ? t.id : "", kind: t ? t.kind : kind, label: $("#tl", s).value, note: $("#tn", s).value } }); if (r) { closeSheet(); toast("تم الحفظ ✓"); paint(); } };
}
async function act(a, t) {
  if (a === "edit") return form(t);
  if (a === "hide" || a === "show") { const r = await rpc("tax_term_active", { p_id: t.id, p_active: a === "show" }); if (r) { toast(a === "hide" ? "أُخفي التصنيف ✓" : "أُظهر التصنيف ✓"); paint(); } return; }
  if (a === "merge") {
    const o = TERMS.filter((x) => x.kind === t.kind && x.id !== t.id);
    const s = sheet(`<div class="tx"><style>${CSS}</style><h2>دمج «${esc(t.label)}»</h2><p class="mt">تُنقل كل ارتباطات هذا التصنيف (${t.total}) إلى التصنيف الذي تختاره، ثم يمكن إخفاؤه أو حذفه. لا يضيع أي ارتباط.</p>
    <label>الدمج في</label><select id="mt">${o.map((x) => `<option value="${x.id}">${esc(x.label)}</option>`).join("")}</select>
    <div class="row"><button class="b" id="my">دمج</button><button class="b g" id="mn">إلغاء</button></div></div>`);
    $("#mn", s).onclick = closeSheet;
    $("#my", s).onclick = async () => { const r = await rpc("tax_term_merge", { p_from: t.id, p_to: $("#mt", s).value }); if (r) { closeSheet(); toast("تم الدمج ✓"); paint(); } };
    return;
  }
  if (a === "del") {
    const s = sheet(`<div class="tx"><style>${CSS}</style><h2>حذف «${esc(t.label)}»</h2><p class="mt">تصنيف غير مرتبط بأي محتوى. الحذف نهائي. اكتب كلمة <b>حذف</b> للتأكيد.</p><input id="dc" style="width:100%">
    <div class="row"><button class="b d" id="dy">حذف</button><button class="b g" id="dn">إلغاء</button></div></div>`);
    $("#dn", s).onclick = closeSheet;
    $("#dy", s).onclick = async () => { if ($("#dc", s).value.trim() !== "حذف") return toast("اكتب كلمة حذف بالضبط"); const r = await rpc("tax_term_delete", { p_id: t.id }); if (r) { closeSheet(); toast("حُذف ✓"); paint(); } };
  }
}
async function paintReview() {
  await loadItems();
  const flt = ITEMS.filter((it) => missing(it)[MISS] && (!Q || (it.title || "").includes(Q)));
  const cnt = { ag: 0, subject: 0, skill: 0 }; ITEMS.forEach((it) => { const m = missing(it); Object.keys(cnt).forEach((k) => { if (m[k]) cnt[k]++; }); });
  const per = 40, pages = Math.max(1, Math.ceil(flt.length / per)); if (PAGE >= pages) PAGE = pages - 1;
  const pg = flt.slice(PAGE * per, PAGE * per + per);
  M.innerHTML = head() + `<div class="row"><select id="rs">${Object.entries(SECT).map(([k, v]) => `<option value="${k}"${SEC === k ? " selected" : ""}>${v}</option>`).join("")}</select>
   <select id="rm"><option value="ag"${MISS === "ag" ? " selected" : ""}>بلا عمر أو صف (${cnt.ag})</option><option value="subject"${MISS === "subject" ? " selected" : ""}>بلا مادة (${cnt.subject})</option><option value="skill"${MISS === "skill" ? " selected" : ""}>بلا مهارة (${cnt.skill})</option></select>
   <input id="rq" placeholder="بحث بالعنوان" value="${esc(Q)}"></div>
   <p class="mt">إجمالي عناصر ${SECT[SEC]}: ${ITEMS.length} · المعروض: ${flt.length}. لا يُصنَّف شيء تلقائيًا هنا؛ اختر التصنيف الصحيح بنفسك عند التأكد.</p>
   <div class="row"><button class="b g" id="ra">تصنيف المحدَّد (${SEL.size})</button></div>
   ${pg.map((it) => { const k = it.tbl + "|" + it.ref; return `<div class="it" data-k="${esc(k)}"><label class="ck"><input type="checkbox" data-s="${esc(k)}"${SEL.has(k) ? " checked" : ""}><b>${esc(it.title || it.ref)}</b></label>
     <div class="mt">${esc(it.tbl)} · ${esc(it.status || "")}</div><div>${(it.terms || []).map((id) => (T[id] ? `<span class="tg${T[id].active ? "" : " off"}">${esc(T[id].label)}</span>` : "")).join("") || '<span class="tg w">غير مصنَّف</span>'}</div>
     <div class="row"><button class="b g" data-c="${esc(k)}">تصنيف</button></div></div>`; }).join("") || "<p>لا عناصر تحتاج إلى مراجعة هنا ✓</p>"}
   <div class="row"><button class="b g" id="pp"${PAGE ? "" : " disabled"}>السابق</button><span class="mt">${PAGE + 1} / ${pages}</span><button class="b g" id="pn"${PAGE < pages - 1 ? "" : " disabled"}>التالي</button></div></div>`;
  wire();
  $("#rs", M).onchange = (e) => { SEC = e.target.value; PAGE = 0; SEL.clear(); paint(); };
  $("#rm", M).onchange = (e) => { MISS = e.target.value; PAGE = 0; paint(); };
  $("#rq", M).onchange = (e) => { Q = e.target.value.trim(); PAGE = 0; paint(); };
  $("#pp", M).onclick = () => { PAGE--; paint(); }; $("#pn", M).onclick = () => { PAGE++; paint(); };
  $$("[data-s]", M).forEach((c) => (c.onchange = () => { c.checked ? SEL.add(c.dataset.s) : SEL.delete(c.dataset.s); $("#ra", M).textContent = `تصنيف المحدَّد (${SEL.size})`; }));
  $$("[data-c]", M).forEach((b) => (b.onclick = () => classify(ITEMS.find((i) => i.tbl + "|" + i.ref === b.dataset.c))));
  $("#ra", M).onclick = () => { if (!SEL.size) return toast("حدّد عناصر أولًا"); bulk(); };
}
const termBoxes = (cur) => KINDS.map(([k, l]) => `<h3>${l}</h3>` + TERMS.filter((t) => t.kind === k && (t.active || cur.includes(t.id))).map((t) => `<label class="ck"><input type="checkbox" value="${t.id}"${cur.includes(t.id) ? " checked" : ""}>${esc(t.label)}${t.active ? "" : " (مخفي)"}</label>`).join("")).join("");
function classify(it) {
  const s = sheet(`<div class="tx"><style>${CSS}</style><h2>تصنيف «${esc(it.title || it.ref)}»</h2><p class="mt">يمكن اختيار أكثر من مهارة. اترك المجال بلا اختيار إن لم تكن متأكدًا — لا تخمّن.</p>${termBoxes(it.terms || [])}
  <div class="row"><button class="b" id="cs">حفظ</button><button class="b g" id="cc">إلغاء</button></div></div>`);
  $("#cc", s).onclick = closeSheet;
  $("#cs", s).onclick = async () => { const ids = $$("input:checked", s).map((x) => x.value); const r = await rpc("tax_link_set", { p_tbl: it.tbl, p_ref: it.ref, p_terms: ids }); if (r) { closeSheet(); toast("تم الحفظ ✓"); paint(); } };
}
function bulk() {
  const s = sheet(`<div class="tx"><style>${CSS}</style><h2>ربط تصنيف بـ ${SEL.size} عنصر</h2><label>التصنيف</label><select id="bt">${KINDS.map(([k, l]) => `<optgroup label="${l}">${TERMS.filter((t) => t.kind === k && t.active).map((t) => `<option value="${t.id}">${esc(t.label)}</option>`).join("")}</optgroup>`).join("")}</select>
  <p class="mt">يُضاف التصنيف إلى العناصر المحدَّدة دون المساس بتصنيفاتها الحالية.</p><div class="row"><button class="b" id="by">ربط</button><button class="b g" id="bn">إلغاء</button></div></div>`);
  $("#bn", s).onclick = closeSheet;
  $("#by", s).onclick = async () => { const items = [...SEL].map((k) => { const i = k.indexOf("|"); return { tbl: k.slice(0, i), ref: k.slice(i + 1) }; }); const r = await rpc("tax_link_bulk", { p_term: $("#bt", s).value, p_items: items, p_mode: "add" }); if (r) { closeSheet(); SEL.clear(); toast("تم الربط ✓"); paint(); } };
}
SUB.taxadm = { title: "إدارة التصنيفات", fn(m) { M = m; TAB = "terms"; PAGE = 0; SEL.clear(); paint(); } };
})();
