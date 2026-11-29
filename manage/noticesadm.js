/* إدارة الإشعارات والإعلانات — للمدير فقط. التخزين: جدول announcements عبر دوال خادمية (notice_save/notice_delete/notice_log_list).
   «مجدول» و«منتهي» تُحسبان من التواريخ وقت العرض؛ لا يُعرض شيء كمنشور إلا بعد حفظه فعليًا وتأكيد الخادم له. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, sheet, closeSheet, SUB } = Z;
const TYPES = { content_new: "محتوى تعليمي جديد", game_new: "لعبة جديدة", files_new: "ملفات تعليمية جديدة", maintenance: "صيانة الموقع", update: "تحديث أو تغيير في الموقع", welcome: "رسالة ترحيبية أو توجيهية" };
const IC = { content_new: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h6M8 11h6"/>', game_new: '<rect x="3" y="8" width="18" height="9" rx="4"/><path d="M8 10v5M5.5 12.5h5"/><circle cx="16" cy="11.5" r=".8"/><circle cx="18" cy="13.5" r=".8"/>', files_new: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>', maintenance: '<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2-2z"/>', update: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>', welcome: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>' };
const PLACES = { home: "الصفحة الرئيسية فقط", all: "أعلى كل صفحات الموقع", section: "قسم معيّن فقط" };
const SECS = { library: "المكتبة التعليمية", files: "الملفات التعليمية" };
const LINKS = [["", "بدون زر"], ["/zad-store/library/", "المكتبة التعليمية"], ["/zad-store/learning-files/", "الملفات التعليمية"], ["/zad-store/games/", "الألعاب المجانية"]];
const ST = { draft: ["مسودة", "#6b5b95", "#efe9fb"], scheduled: ["مجدول", "#8a5a00", "#fff3d6"], published: ["منشور", "#0a6b3a", "#dcf5e7"], expired: ["منتهٍ", "#555", "#eee"], hidden: ["مخفي", "#9a2b2b", "#fde5e5"] };
const CSS = `.nt *{box-sizing:border-box}.nt .row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;align-items:center}.nt .it{background:#fff;border:1px solid #e4d9ff;border-radius:12px;padding:10px;margin:8px 0}.nt .it b{display:block}.nt .tg{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700}.nt .mt{color:#6b5b95;font-size:12.5px;margin-top:4px}.nt label{display:block;font-weight:700;margin:10px 0 4px}.nt input,.nt select,.nt textarea{width:100%;padding:9px;border:1px solid #cdbdf5;border-radius:10px;font:inherit}.nt textarea{min-height:64px}.nt .pv{border:2px dashed #cdbdf5;border-radius:12px;padding:6px;margin:10px 0;background:#faf8ff}.nt .pv h4{margin:2px 6px;font-size:13px;color:#6b5b95}.nt .bar{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#f1ebff;border:1px solid #cdbdf5;border-radius:10px;color:#2b1a5e;font-weight:600;line-height:1.5}.nt .bar .ic{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#5B2FC9;color:#fff}.nt .bar.maintenance .ic{background:#b45309}.nt .bar svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.nt .bar .tx{flex:1;min-width:0}.nt .bar .tx span{display:block;font-weight:500;color:#4a3a85}.nt .bar .go{background:#5B2FC9;color:#fff;border-radius:999px;padding:6px 14px;font-weight:700}.nt .bar .x{opacity:.6;font-size:18px}.nt .err{color:#b3261e;font-weight:700;margin:6px 0}`;
let M = null, ROWS = [], FIL = "all", TAB = "list";
const now = () => Date.now();
function der(n) {
  if (n.status === "draft") return "draft"; if (n.status === "hidden") return "hidden";
  if (n.starts_at && new Date(n.starts_at) > now()) return "scheduled";
  if (n.ends_at && new Date(n.ends_at) <= now()) return "expired"; return "published";
}
const fmt = (t) => (t ? new Date(t).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" }) : "—");
const loc = (t) => { if (!t) return ""; const d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };
const tag = (k) => `<span class="tg" style="color:${ST[k][1]};background:${ST[k][2]}">${ST[k][0]}</span>`;
function barHtml(n) {
  const link = n.link_url && /^(https:\/\/|\/)[^\s<>"]+$/.test(n.link_url) ? `<span class="go">${esc(n.link_label || "افتح")}</span>` : "";
  return `<div class="bar ${esc(n.type)}"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[n.type] || IC.update}</svg></span><div class="tx"><b>${esc(n.title || "عنوان الإشعار")}</b>${n.body ? `<span>${esc(n.body)}</span>` : ""}</div>${link}<span class="x" aria-hidden="true">✕</span></div>`;
}
async function load() { const r = await sb.from("announcements").select("*").order("created_at", { ascending: false }).limit(500); if (r.error) { toast("تعذّر التحميل"); return; } ROWS = r.data || []; }
function where(n) { return n.place === "section" ? "قسم: " + (SECS[n.section] || n.section) : PLACES[n.place]; }
async function paint() {
  if (TAB === "log") return paintLog();
  await load();
  const cnt = { all: ROWS.length }; ROWS.forEach((n) => { const k = der(n); cnt[k] = (cnt[k] || 0) + 1; });
  const fl = ROWS.filter((n) => FIL === "all" || der(n) === FIL);
  M.innerHTML = `<style>${CSS}</style><div class="nt"><button class="chip" onclick="window.__go('more')">→ رجوع</button><h2>إدارة الإشعارات</h2>
  <div class="row"><button class="btn" id="nnew">+ إشعار جديد</button><button class="btn g" id="nlog">سجل الإشعارات</button></div>
  <div class="row">${[["all", "الكل"], ...Object.entries(ST).map(([k, v]) => [k, v[0]])].map(([k, l]) => `<button class="chip${FIL === k ? " on" : ""}" data-f="${k}" style="${FIL === k ? "background:#5B2FC9;color:#fff" : ""}">${l} (${cnt[k] || 0})</button>`).join("")}</div>
  ${fl.length ? fl.map((n) => { const k = der(n); return `<div class="it" data-id="${n.id}"><b>${esc(n.title)}</b>${tag(k)} <span class="mt">${TYPES[n.type]}</span><div class="mt">الظهور: ${where(n)}</div><div class="mt">من ${fmt(n.starts_at)} إلى ${fmt(n.ends_at)}</div><div class="row"><button class="btn g" data-a="edit">تعديل</button>${n.status === "hidden" ? '<button class="btn g" data-a="show">إظهار</button>' : '<button class="btn g" data-a="hide">إخفاء</button>'}<button class="btn red" data-a="del">حذف</button></div></div>`; }).join("") : '<p class="mut">لا توجد إشعارات هنا.</p>'}</div>`;
  $("#nnew", M).onclick = () => form(null); $("#nlog", M).onclick = () => { TAB = "log"; paint(); };
  $$("[data-f]", M).forEach((b) => (b.onclick = () => { FIL = b.dataset.f; paint(); }));
  $$("[data-a]", M).forEach((b) => (b.onclick = () => act(b.dataset.a, ROWS.find((x) => x.id === b.closest(".it").dataset.id))));
}
async function persist(p) {
  const r = await sb.rpc("notice_save", { p });
  if (r.error) { toast("تعذّر الحفظ: " + (r.error.message || "").replace(/^.*?:\s*/, "")); return null; }
  const c = await sb.from("announcements").select("id,status").eq("id", r.data.id).single(); // تحقق فعلي من التخزين
  if (c.error || !c.data || c.data.status !== p.status) { toast("لم يتأكد الحفظ، لا تعتمد على ظهوره"); return null; }
  return r.data;
}
const toP = (n, ch) => ({ id: n.id, type: n.type, title: n.title, body: n.body || "", link_url: n.link_url || "", link_label: n.link_label || "", place: n.place, section: n.section || "", starts_at: n.starts_at || "", ends_at: n.ends_at || "", status: n.status, ...ch });
async function act(a, n) {
  if (a === "edit") return form(n);
  if (a === "hide" || a === "show") { const r = await persist(toP(n, { status: a === "hide" ? "hidden" : "published" })); if (r) { toast(a === "hide" ? "أُخفي الإشعار ✓" : "أُعيد إظهاره ✓ (حسب مواعيده)"); paint(); } return; }
  if (a === "del") {
    const s = sheet(`<h2>حذف «${esc(n.title)}»</h2><p class="mut">سيُحذف الإشعار نهائيًا من القائمة، وتبقى نسخة منه في سجل الإشعارات. اكتب كلمة <b>حذف</b> للتأكيد.</p><input id="dc" style="width:100%;padding:9px;border:1px solid #cdbdf5;border-radius:10px"><div class="row"><button class="btn red" id="dy">احذف نهائيًا</button><button class="btn g" id="dn">إلغاء</button></div>`);
    $("#dn", s).onclick = closeSheet;
    $("#dy", s).onclick = async () => { const c = $("#dc", s).value.trim(); if (c !== "حذف") return toast("اكتب كلمة حذف بالضبط"); const r = await sb.rpc("notice_delete", { nid: n.id, confirm: c }); if (r.error) return toast("تعذّر الحذف"); closeSheet(); toast("حُذف ✓ (محفوظ في السجل)"); paint(); };
  }
}
function form(n) {
  const e = n || { type: "welcome", title: "", body: "", link_url: "", link_label: "", place: "home", section: "", starts_at: "", ends_at: "", status: "draft" };
  const lk = LINKS.find((x) => x[0] === (e.link_url || ""));
  const s = sheet(`<div class="nt"><style>${CSS}</style><h2>${n ? "تعديل الإشعار" : "إشعار جديد"}</h2>
  <label>نوع الإشعار</label><select id="ft">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}"${e.type === k ? " selected" : ""}>${v}</option>`).join("")}</select>
  <label>العنوان (حتى 80 حرفًا — قصير وواضح)</label><input id="fti" maxlength="80" value="${esc(e.title)}">
  <label>النص (اختياري، حتى 200 حرف)</label><textarea id="fb" maxlength="200">${esc(e.body)}</textarea>
  <label>مكان الظهور</label><select id="fp">${Object.entries(PLACES).map(([k, v]) => `<option value="${k}"${e.place === k ? " selected" : ""}>${v}</option>`).join("")}</select>
  <div id="fsw"><label>القسم</label><select id="fs">${Object.entries(SECS).map(([k, v]) => `<option value="${k}"${e.section === k ? " selected" : ""}>${v}</option>`).join("")}</select></div>
  <label>زر الانتقال (اختياري)</label><select id="fl">${LINKS.map(([u, l]) => `<option value="${u}"${lk && lk[0] === u ? " selected" : ""}>${l}</option>`).join("")}<option value="custom"${e.link_url && !lk ? " selected" : ""}>رابط آخر…</option></select>
  <div id="flc"><input id="fu" placeholder="https://… أو /مسار" value="${esc(!lk ? e.link_url || "" : "")}" style="margin-top:6px"></div>
  <div id="flw"><label>نص الزر (حتى 30 حرفًا)</label><input id="fla" maxlength="30" value="${esc(e.link_label || "")}"></div>
  <label>بداية العرض (اتركه فارغًا = فور النشر)</label><input type="datetime-local" id="fa" value="${loc(e.starts_at)}">
  <label>نهاية العرض (اتركه فارغًا = بلا نهاية)</label><input type="datetime-local" id="fz" value="${loc(e.ends_at)}">
  <label>الحالة</label><select id="fst"><option value="draft"${e.status === "draft" ? " selected" : ""}>مسودة (لا تظهر للزوار)</option><option value="published"${e.status === "published" ? " selected" : ""}>منشور (يظهر ضمن المواعيد أعلاه)</option><option value="hidden"${e.status === "hidden" ? " selected" : ""}>مخفي</option></select>
  <div class="pv"><h4>معاينة (هكذا سيظهر للزائر)</h4><div id="fpv"></div></div><div class="err" id="fe"></div>
  <p class="mut">لا تطلب من الطفل إدخال أي بيانات، ولا تستخدم نصًّا تسويقيًا مضلِّلًا.</p>
  <div class="row"><button class="btn" id="fs1">حفظ</button><button class="btn g" id="fc">إلغاء</button></div></div>`);
  const cur = () => { const lv = $("#fl", s).value, url = lv === "custom" ? $("#fu", s).value.trim() : lv; return { id: n ? n.id : "", type: $("#ft", s).value, title: $("#fti", s).value.trim(), body: $("#fb", s).value.trim(), place: $("#fp", s).value, section: $("#fp", s).value === "section" ? $("#fs", s).value : "", link_url: url, link_label: url ? $("#fla", s).value.trim() || "افتح" : "", starts_at: $("#fa", s).value ? new Date($("#fa", s).value).toISOString() : "", ends_at: $("#fz", s).value ? new Date($("#fz", s).value).toISOString() : "", status: $("#fst", s).value }; };
  const sync = () => { $("#fsw", s).style.display = $("#fp", s).value === "section" ? "" : "none"; const lv = $("#fl", s).value; $("#flc", s).style.display = lv === "custom" ? "" : "none"; $("#flw", s).style.display = lv ? "" : "none"; $("#fpv", s).innerHTML = barHtml(cur()); };
  $$("input,select,textarea", s).forEach((x) => { x.oninput = sync; x.onchange = sync; }); sync();
  $("#fc", s).onclick = closeSheet;
  $("#fs1", s).onclick = async () => {
    const p = cur(), er = $("#fe", s);
    if (!p.title) return (er.textContent = "اكتب عنوانًا للإشعار");
    if (p.link_url && !/^(https:\/\/|\/)[^\s<>"]+$/.test(p.link_url)) return (er.textContent = "الرابط يجب أن يبدأ بـ https:// أو /");
    if (p.starts_at && p.ends_at && new Date(p.ends_at) <= new Date(p.starts_at)) return (er.textContent = "نهاية العرض يجب أن تكون بعد بدايته");
    if (p.status === "published" && !(await confirmPub(p, s))) { form(Object.assign({}, n || {}, p, { id: n ? n.id : undefined })); return; }
    const r = await persist(p); if (!r) return; closeSheet();
    const k = der(r); toast(k === "published" ? "حُفظ ✓ وهو ظاهر للزوار الآن" : k === "scheduled" ? "حُفظ ✓ مجدول للظهور في موعده" : k === "draft" ? "حُفظ كمسودة ✓ (غير ظاهر)" : "حُفظ ✓ (غير ظاهر)"); paint();
  };
}
function confirmPub(p) {
  return new Promise((res) => {
    const when = p.starts_at && new Date(p.starts_at) > now() ? "سيظهر في " + fmt(p.starts_at) : "سيظهر للزوار فورًا";
    const s = sheet(`<h2>تأكيد النشر</h2><p class="mut">${when} في: ${p.place === "section" ? "قسم " + SECS[p.section] : PLACES[p.place]}.</p><div class="row"><button class="btn" id="py">نعم، انشر</button><button class="btn g" id="pn">رجوع</button></div>`);
    $("#py", s).onclick = () => { res(true); }; $("#pn", s).onclick = () => { closeSheet(); res(false); };
  });
}
async function paintLog() {
  const r = await sb.rpc("notice_log_list", { n: 200 });
  const AC = { create: "إنشاء", update: "تعديل", hide: "إخفاء", publish: "نشر", delete: "حذف" };
  const rows = r.data || [];
  M.innerHTML = `<style>${CSS}</style><div class="nt"><button class="chip" id="nb">→ رجوع للإشعارات</button><h2>سجل الإشعارات</h2><p class="mut">السجل دائم ولا يُحذف تلقائيًا، ويشمل الإشعارات المحذوفة.</p>
  ${rows.length ? rows.map((x) => { const a = x.after || x.before || {}; return `<div class="it"><b>${esc(x.title || a.title || "")}</b><span class="tg" style="background:#efe9fb;color:#5B2FC9">${AC[x.action] || esc(x.action)}</span><div class="mt">${fmt(x.at)} · ${TYPES[a.type] || ""}</div><div class="mt">بداية العرض: ${fmt(a.starts_at)} · نهايته: ${fmt(a.ends_at)}</div></div>`; }).join("") : '<p class="mut">لا توجد سجلات بعد.</p>'}</div>`;
  $("#nb", M).onclick = () => { TAB = "list"; paint(); };
}
SUB.noticesadm = { title: "إدارة الإشعارات", fn(m) { M = m; TAB = "list"; paint(); } };
})();
