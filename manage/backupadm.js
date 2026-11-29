/* النسخ الاحتياطي والاستعادة — واجهة فوق دوال قاعدة البيانات (للمدير فقط). القواعد مفروضة في القاعدة:
   فحص اكتمال كل نسخة، تأكيد صريح، نسخة تلقائية قبل الاستعادة، استعادة داخل معاملة واحدة، ومنع حذف آخر نسخة سليمة. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, sheet, closeSheet, SUB } = Z;
const GRP = { store: "المتجر", library: "المكتبة", content: "المحتوى التعليمي", skills: "المهارات والمسارات", games: "الألعاب (التعديلات)", settings: "الإعدادات" };
const KIND = { auto: "تلقائية", manual: "يدوية", pre_restore: "قبل استعادة" };
const OP = { create_auto: "نسخ تلقائي", create_manual: "نسخ يدوي", create_pre_restore: "نسخة قبل الاستعادة", restore: "استعادة", delete: "حذف نسخة" };
const kb = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + " م.ب" : Math.round(b / 1024) + " ك.ب");
const dt = (s) => new Date(s).toLocaleString("ar-OM");
const CSS = `.bk *{box-sizing:border-box}.bk .rs{background:#fff;border:1px solid #e4d9ff;border-radius:12px;padding:10px;margin:6px 0}.bk .rw{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between}.bk .tg{display:inline-block;border-radius:8px;padding:1px 8px;font-size:12px;color:#fff;background:#5B2FC9}.bk .tg.bad{background:#b00020}.bk .mut{color:#666}.bk input[type=text]{padding:9px;border:1px solid #cdbdf5;border-radius:10px;font:inherit}.bk .cnt{max-height:220px;overflow:auto;border:1px solid #eee;border-radius:10px;padding:6px;font-size:13px}`;
let M = null, GROUPS = null;
const back = '<button class="chip" onclick="window.__go(\'more\')">→ رجوع</button>';
async function groups() {
  if (GROUPS) return GROUPS;
  GROUPS = {}; return GROUPS;
}
async function paint() {
  const [l, st, lg] = await Promise.all([sb.rpc("backup_list"), sb.rpc("backup_storage"), sb.rpc("backup_log_list", { n: 60 })]);
  if (l.error) { M.innerHTML = back + '<p class="mut">هذه الصفحة للمدير فقط.</p>'; return; }
  const L = l.data || [], S = st.data || {}, G = lg.data || [];
  const goodN = L.filter((b) => b.ok).length;
  M.innerHTML = `<style>${CSS}</style><div class="bk">${back}<h3>النسخ الاحتياطي والاستعادة</h3>
<p class="mut">${S.count || 0} نسخة · المساحة المستخدمة للنسخ: ${kb(S.bytes || 0)} من قاعدة بيانات حجمها ${kb(S.db_bytes || 0)}. آخر نسخة: ${S.newest ? dt(S.newest) : "—"}. النسخ التلقائية الجديدة تُحفظ منها آخر 14 فقط. النسخ داخل نفس مشروع Supabase وليست خارجه.</p>
<div class="rw"><input type="text" id="bkl" placeholder="اسم اختياري للنسخة" maxlength="80" style="flex:1 1 200px"><button class="chip" id="bkn">إنشاء نسخة احتياطية الآن</button></div>
<h4>النسخ السابقة</h4><div id="bkl2">${L.map((b) => `<div class="rs"><div class="rw"><span><span class="tg${b.ok ? "" : " bad"}">${b.ok ? "سليمة" : "فاشلة الفحص"}</span> ${esc(KIND[b.kind] || b.kind)}${b.label ? " · " + esc(b.label) : ""}<br><small class="mut">${dt(b.taken_at)} · ${kb(b.bytes)} · ${b.version >= 2 ? "نسخة كاملة" : "نسخة قديمة (المتجر فقط)"}</small></span><span><button class="chip" data-v="${b.id}">عرض واستعادة</button> <button class="chip" data-d="${b.id}">حذف</button></span></div></div>`).join("")}</div>
<h4>سجل العمليات</h4>${G.map((x) => `<div class="rs"><b>${esc(OP[x.op] || x.op)}</b> · ${x.result === "ok" ? "نجحت" : esc(x.result)} <small class="mut">· ${dt(x.at)}${x.backup_id ? " · نسخة #" + x.backup_id : ""}${x.detail ? " · " + esc(x.detail.slice(0, 120)) : ""}</small></div>`).join("") || '<p class="mut">لا عمليات بعد.</p>'}</div>`;
  $("#bkn", M).onclick = async () => { const b = $("#bkn", M); b.disabled = true; const r = await sb.rpc("backup_now", { label: $("#bkl", M).value.trim() || null }); b.disabled = false; if (r.error) return toast("تعذّر إنشاء النسخة"); toast("تم إنشاء النسخة ✓"); paint(); };
  $$("[data-v]", M).forEach((b) => (b.onclick = () => view(L.find((x) => x.id === +b.dataset.v), L)));
  $$("[data-d]", M).forEach((b) => (b.onclick = () => del(L.find((x) => x.id === +b.dataset.d), goodN)));
}
function view(b, L) {
  const tabs = Object.entries(b.counts || {});
  const s = sheet(`<h2>نسخة #${b.id}</h2><p class="mut">${dt(b.taken_at)} · ${kb(b.bytes)} · ${b.ok ? "اجتازت فحص الاكتمال" : "لم تجتز فحص الاكتمال"}</p>
<p><b>المحتويات (${tabs.length} جدولًا، ${tabs.reduce((a, [, n]) => a + n, 0)} سجلًا):</b></p><div class="cnt">${tabs.map(([k, n]) => `<div>${esc(k)}: ${n}</div>`).join("")}</div>
${b.ok && b.version >= 2 ? `<p class="mut">الاستعادة تُنشئ أولًا نسخة جديدة من الحالة الحالية، ثم تستبدل بيانات الجداول القابلة للاستعادة (المتجر: المنتجات والتصنيفات فقط؛ والطلبات والعملاء لا تُستعاد) بما في هذه النسخة، داخل معاملة واحدة تتراجع كلها إن فشل شيء.</p>
<p><b>اكتب «استعادة» للتأكيد:</b></p><input type="text" id="bkc" autocomplete="off"><div style="margin-top:10px"><button class="btn red" id="bkr">استعادة هذه النسخة</button></div>` : `<p class="mut">لا يمكن استعادة هذه النسخة (${b.ok ? "نسخة قديمة تغطي المتجر فقط" : "فشل فحص الاكتمال"}).</p>`}`);
  const r = $("#bkr", s); if (!r) return;
  r.onclick = async () => {
    if ($("#bkc", s).value.trim() !== "استعادة") return toast("اكتب كلمة «استعادة» للتأكيد");
    r.disabled = true; r.textContent = "جارٍ الاستعادة…";
    const x = await sb.rpc("backup_restore", { bid: b.id, tbls: null, confirm: "استعادة" });
    closeSheet();
    if (x.error || !x.data || !x.data.ok) return toast("فشلت الاستعادة ولم يتغيّر شيء: " + ((x.data && x.data.error) || (x.error && x.error.message) || "").slice(0, 120));
    toast("تمت الاستعادة ✓ — افحص المكتبة والملفات والألعاب والصفحة الرئيسية"); paint();
  };
}
function del(b, goodN) {
  if (b.ok && goodN <= 1) return toast("لا يمكن حذف آخر نسخة سليمة");
  const s = sheet(`<h2>حذف النسخة #${b.id}؟</h2><p class="mut">${dt(b.taken_at)} · ${kb(b.bytes)}. لا يمكن التراجع عن حذف النسخة.</p><p><b>اكتب «حذف» للتأكيد:</b></p><input type="text" id="bkc" autocomplete="off"><div style="margin-top:10px"><button class="btn red" id="bky">حذف النسخة</button></div>`);
  $("#bky", s).onclick = async () => {
    if ($("#bkc", s).value.trim() !== "حذف") return toast("اكتب كلمة «حذف» للتأكيد");
    const x = await sb.rpc("backup_delete", { bid: b.id, confirm: "حذف" }); closeSheet();
    if (x.error) return toast("تعذّر الحذف: " + (x.error.message || "").slice(0, 100)); toast("تم الحذف ✓"); paint();
  };
}
SUB.backupadm = { title: "النسخ الاحتياطي والاستعادة", fn: async function (m) {
  M = m; m.innerHTML = back + '<p class="mut">جارٍ التحميل…</p>'; await paint();
} };
window.__backupAdmTest = { paint };
})();
