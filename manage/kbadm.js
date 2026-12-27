/* قاعدة معرفة بومة زاد — للمالك (المرحلة ٣، 2026-12-27).
   البيانات: public.owl_kb عبر owl_kb_admin_list / owl_kb_save (الخادم يتحقق من is_admin). لا حذف: أوقف النشر. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, sheet, closeSheet, fail, SUB } = Z;
const ST = [["available", "متاحة"], ["building", "قيد التطوير"], ["planned", "مخطط لها"], ["stopped", "متوقفة"]];
const stName = (s) => (ST.find((x) => x[0] === s) || ST[0])[1];
const old = (r) => !r.reviewed_at || Date.now() - new Date(r.reviewed_at) > 90 * 864e5;
let ROWS = [];

async function load(m) {
  const { data, error } = await sb.rpc("owl_kb_admin_list");
  if (error) { console.error(error); m.innerHTML = `<p class="mut">تعذّر تحميل قاعدة المعرفة. هذا القسم للمالك فقط.</p>`; return; }
  ROWS = data || []; draw(m);
}

function draw(m) {
  const due = ROWS.filter(old).length;
  m.innerHTML = `<div style="display:grid;gap:8px">
    <p class="mut sm">الألعاب والأقسام المغلقة تعرفها البومة من الموقع تلقائيًا. هنا المعلومات المكتوبة. ${due ? `تحتاج مراجعة: ${due}.` : ""} الزوار يرون الردود القديمة إلى أن تُنشر هذه؛ جرّبها بإضافة <bdi dir="ltr">?zo3=1</bdi> لرابط الموقع.</p>
    <button class="btn" id="kb-add">＋ معلومة جديدة</button>
    ${ROWS.map((r, i) => `<button type="button" class="btn g" data-kb="${i}" style="display:block;text-align:right;white-space:normal"><b>${esc(r.title)}</b><br><small>${stName(r.status)}${r.published ? "" : " · غير منشورة"}${old(r) ? " · تحتاج مراجعة" : ""}</small></button>`).join("")}
  </div>`;
  $("#kb-add", m).onclick = () => edit(m, null);
  $$("[data-kb]", m).forEach((b) => b.onclick = () => edit(m, ROWS[+b.dataset.kb]));
}

function edit(m, r) {
  const v = r || { key: "info-" + Date.now().toString(36), title: "", keywords: "", child: "", teacher: "", link: "", status: "available", published: true };
  const area = (id, label, val, rows, max) => `<label class="f"><span>${label}</span><textarea id="${id}" rows="${rows}" maxlength="${max}">${esc(val)}</textarea></label>`;
  sheet(`<h2>${r ? "تعديل المعلومة" : "معلومة جديدة"}</h2>
    <label class="f"><span>العنوان</span><input id="kb-t" maxlength="80" value="${esc(v.title)}"></label>
    ${area("kb-k", "عبارات السؤال (كل سطر عبارة)", v.keywords, 3, 600)}
    ${area("kb-c", "رد الطفل (كل سطر بعد الأول خطوة)", v.child, 5, 600)}
    ${area("kb-a", "رد المعلم وولي الأمر (اختياري)", v.teacher, 5, 1500)}
    <label class="f"><span>الرابط داخل زاد (اختياري)</span><input id="kb-l" dir="ltr" maxlength="200" placeholder="games/" value="${esc(v.link)}"></label>
    <label class="f"><span>الحالة</span><select id="kb-s">${ST.map(([k, n]) => `<option value="${k}" ${v.status === k ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <label><input type="checkbox" id="kb-p" ${v.published ? "checked" : ""}> منشورة</label>
    <p class="mut sm">الحفظ يسجّل أنك راجعتها اليوم. في المعلومات الأساسية، إيقاف النشر يرجع رد البومة الأصلي.</p>
    <div class="row"><button class="btn" id="kb-ok">حفظ</button><button class="btn g" id="kb-no">إلغاء</button></div>`, (s) => {
    $("#kb-no", s).onclick = closeSheet;
    $("#kb-ok", s).onclick = async () => {
      const p = { key: v.key, title: $("#kb-t", s).value, keywords: $("#kb-k", s).value, child: $("#kb-c", s).value, teacher: $("#kb-a", s).value, link: $("#kb-l", s).value.trim(), status: $("#kb-s", s).value, published: $("#kb-p", s).checked };
      const { error } = await sb.rpc("owl_kb_save", { p });
      if (error) { if (/[\u0600-\u06FF]/.test(error.message || "")) toast(error.message); else fail(error); return; }
      closeSheet(); toast("حُفظت"); load(m);
    };
  });
}

SUB.owlkb = { title: "قاعدة معرفة البومة", fn: async (m) => { m.innerHTML = `<p class="mut">جارٍ التحميل…</p>`; await load(m); } };
})();
