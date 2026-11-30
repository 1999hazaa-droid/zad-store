/* إدارة المستخدمين والصلاحيات — لمالك الموقع فقط. كل العمليات عبر دوال خادمية تتحقق من المالك (users_list/user_add/user_save/user_remove).
   الأزرار المخفية ليست هي الحماية؛ الحماية الفعلية في الخادم (has_perm + سياسات RLS). لا تُنشأ حسابات من هنا: يُدعى الشخص من Supabase Auth ثم يُمنح دورًا. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, sheet, closeSheet, SUB } = Z;
const ROLES = { owner: ["مالك الموقع", "كل الصلاحيات وإدارة المستخدمين والنسخ الاحتياطي والإعدادات."], content_manager: ["مدير المحتوى", "إدارة المكتبة والملفات والألعاب: إضافة وتعديل ومراجعة ونشر المعتمد وأرشفة (بلا حذف نهائي)."], editor: ["المحرر", "إضافة المحتوى وتعديله كمسودة وإرساله للمراجعة؛ لا يعتمد ولا ينشر ولا يحذف."], moderator: ["المشرف", "مراجعة المحتوى واعتماده أو إعادته أو رفضه؛ لا ينشر ولا يعدّل المحتوى ولا الإعدادات."] };
const SECS = { library: "المكتبة التعليمية", files: "الملفات التعليمية", games: "الألعاب المجانية", notices: "الإشعارات والإعلانات", stats: "الإحصائيات والتقارير" };
const ACTS = { view: "عرض", edit: "إضافة وتعديل", submit: "إرسال للمراجعة", review: "مراجعة واعتماد", publish: "نشر", archive: "أرشفة", delete: "حذف نهائي" };
const DEF = { content_manager: { library: ["view", "edit", "submit", "review", "publish", "archive"], files: ["view", "edit", "submit", "review", "publish", "archive"], games: ["view", "edit", "submit", "review", "publish", "archive"] }, editor: { library: ["view", "edit", "submit"], files: ["view", "edit", "submit"], games: ["view", "edit", "submit"] }, moderator: { library: ["view", "review"], files: ["view", "review"], games: ["view", "review"] } };
const CSS = `.us *{box-sizing:border-box}.us .row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;align-items:center}.us .it{background:#fff;border:1px solid #e4d9ff;border-radius:12px;padding:10px;margin:8px 0}.us .tg{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700;background:#efe9fb;color:#5B2FC9;margin-inline-start:6px}.us .tg.off{background:#fde5e5;color:#9a2b2b}.us .tg.ok{background:#dcf5e7;color:#0a6b3a}.us .mt{color:#6b5b95;font-size:12.5px;margin-top:4px}.us label{display:block;font-weight:700;margin:10px 0 4px}.us input[type=text],.us input[type=email],.us select{width:100%;padding:9px;border:1px solid #cdbdf5;border-radius:10px;font:inherit}.us .grid{border:1px solid #e4d9ff;border-radius:10px;overflow:hidden}.us .gr{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:8px;border-bottom:1px solid #efe9fb}.us .gr:last-child{border:0}.us .gr b{flex:0 0 100%}.us .gr label{display:inline-flex;gap:4px;align-items:center;margin:0;font-weight:500}.us .gr .lk{opacity:.55}.us .warn{background:#fff3d6;color:#6b4a00;border-radius:10px;padding:8px;margin:8px 0;font-size:13px}.us .err{color:#b3261e;font-weight:700;margin:6px 0}`;
let M = null, TAB = "list";
const fmt = (t) => (t ? new Date(t).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" }) : "لا نشاط بعد");
const AL = { user_add: "إضافة مستخدم", user_save: "تعديل", perms_change: "تغيير صلاحيات", user_disable: "تعطيل حساب", user_enable: "تفعيل حساب", user_update: "تعديل بيانات", user_remove: "إزالة دور", view: "محاولة عرض مرفوضة", panel: "محاولة دخول مرفوضة" };
async function paint() {
  if (TAB === "log") return paintLog();
  const r = await sb.rpc("users_list");
  if (r.error) { M.innerHTML = '<div class="empty">هذه الصفحة لمالك الموقع فقط</div>'; return; }
  const rows = r.data || [];
  M.innerHTML = `<style>${CSS}</style><div class="us"><button class="chip" onclick="window.__go('more')">→ رجوع</button><h2>إدارة المستخدمين</h2>
  <div class="row"><button class="btn" id="uadd">+ إضافة مستخدم</button><button class="btn g" id="ulog">سجل الوصول والصلاحيات</button></div>
  ${rows.map((u) => `<div class="it" data-id="${u.user_id}"><b>${esc(u.name)}</b><span class="tg">${ROLES[u.role][0]}</span><span class="tg ${u.active ? "ok" : "off"}">${u.active ? "مفعّل" : "معطّل"}</span><div class="mt" dir="ltr" style="text-align:right">${esc(u.email || "")}</div><div class="mt">آخر نشاط إداري: ${fmt(u.last_activity)}</div>${u.role === "owner" ? '<div class="mt">حساب المالك لا يُعدَّل من هنا.</div>' : '<div class="row"><button class="btn g" data-a="edit">الدور والصلاحيات</button><button class="btn red" data-a="rm">إزالة الدور</button></div>'}</div>`).join("")}
  <h3>الأدوار</h3>${Object.entries(ROLES).map(([k, v]) => `<div class="it"><b>${v[0]}</b><div class="mt">${v[1]}</div></div>`).join("")}</div>`;
  $("#uadd", M).onclick = addForm; $("#ulog", M).onclick = () => { TAB = "log"; paint(); };
  $$("[data-a]", M).forEach((b) => (b.onclick = () => { const u = rows.find((x) => x.user_id === b.closest(".it").dataset.id); b.dataset.a === "edit" ? editForm(u) : rmForm(u); }));
}
function addForm() {
  const s = sheet(`<div class="us"><style>${CSS}</style><h2>إضافة مستخدم</h2><div class="warn">لا تُنشأ حسابات من هنا. ادعُ الشخص أولًا من Supabase (Authentication ثم Invite user) ليضع كلمة مروره بنفسه، ثم اكتب بريده هنا لمنحه دورًا. لا يملك أي حساب جديد أي صلاحية إدارية قبل ذلك.</div>
  <label>البريد الإلكتروني للحساب المدعو</label><input type="email" id="ae" dir="ltr"><label>الاسم الظاهر</label><input type="text" id="an" maxlength="60">
  <label>الدور</label><select id="ar">${["content_manager", "editor", "moderator"].map((k) => `<option value="${k}">${ROLES[k][0]} — ${ROLES[k][1]}</option>`).join("")}</select><div class="err" id="aer"></div>
  <div class="row"><button class="btn" id="ay">إضافة</button><button class="btn g" id="ac">إلغاء</button></div></div>`);
  $("#ac", s).onclick = closeSheet;
  $("#ay", s).onclick = async () => {
    const e = $("#ae", s).value.trim(), n = $("#an", s).value.trim(), r = $("#ar", s).value;
    if (!e || !n) return ($("#aer", s).textContent = "اكتب البريد والاسم");
    const x = await sb.rpc("user_add", { p_email: e, p_name: n, p_role: r });
    if (x.error) return ($("#aer", s).textContent = (x.error.message || "تعذّرت الإضافة").replace(/^.*?:\s*/, ""));
    closeSheet(); toast("أُضيف المستخدم ✓"); paint();
  };
}
function editForm(u) {
  const ex = Object.assign({}, u.perms || {});
  const s = sheet(`<div class="us"><style>${CSS}</style><h2>صلاحيات «${esc(u.name)}»</h2>
  <label>الاسم الظاهر</label><input type="text" id="en" maxlength="60" value="${esc(u.name)}">
  <label>الدور</label><select id="er">${["content_manager", "editor", "moderator"].map((k) => `<option value="${k}"${u.role === k ? " selected" : ""}>${ROLES[k][0]}</option>`).join("")}</select><div class="mt" id="erd"></div>
  <label><input type="checkbox" id="ea"${u.active ? " checked" : ""}> الحساب مفعّل</label>
  <label>صلاحيات إضافية فوق الدور (المقفلة تأتي من الدور)</label><div class="grid" id="eg"></div>
  <div class="warn">النسخ الاحتياطي والإعدادات وإدارة المستخدمين للمالك فقط ولا يمكن منحها حاليًا.</div><div class="err" id="eer"></div>
  <div class="row"><button class="btn" id="ey">حفظ</button><button class="btn g" id="ec">إلغاء</button></div></div>`);
  let first = true;
  const draw = () => {
    if (!first) { const cur = {}; $$("input[data-s]:not([disabled])", s).forEach((c) => { if (c.checked) (cur[c.dataset.s] = cur[c.dataset.s] || []).push(c.dataset.a); }); Object.keys(ex).forEach((k) => delete ex[k]); Object.assign(ex, cur); }
    first = false;
    const role = $("#er", s).value, d = DEF[role] || {}; $("#erd", s).textContent = ROLES[role][1];
    $("#eg", s).innerHTML = Object.entries(SECS).map(([k, l]) => `<div class="gr"><b>${l}</b>${Object.entries(ACTS).map(([a, al]) => { const base = (d[k] || []).includes(a); return `<label class="${base ? "lk" : ""}"><input type="checkbox" data-s="${k}" data-a="${a}"${base || (ex[k] || []).includes(a) ? " checked" : ""}${base ? " disabled" : ""}> ${al}${base ? " (من الدور)" : ""}</label>`; }).join("")}</div>`).join("");
  };
  draw(); $("#er", s).onchange = draw; $("#ec", s).onclick = closeSheet;
  $("#ey", s).onclick = async () => {
    const role = $("#er", s).value, d = DEF[role] || {}, perms = {};
    $$("input[data-s]", s).forEach((c) => { if (c.checked && !c.disabled) (perms[c.dataset.s] = perms[c.dataset.s] || []).push(c.dataset.a); });
    const nm = $("#en", s).value.trim() || u.name, act = $("#ea", s).checked;
    const risky = Object.values(perms).some((a) => a.includes("delete") || a.includes("publish"));
    const msg = `حفظ صلاحيات «${nm}» بدور ${ROLES[role][0]}${act ? "" : " وتعطيل الحساب"}؟${risky ? " تتضمن صلاحيات نشر أو حذف إضافية." : ""}`;
    const s2 = sheet(`<div class="us"><style>${CSS}</style><h2>تأكيد</h2><p class="mut">${esc(msg)}</p><div class="row"><button class="btn" id="cy">نعم، احفظ</button><button class="btn g" id="cn">رجوع</button></div></div>`);
    $("#cn", s2).onclick = () => editForm(Object.assign({}, u, { name: nm, role, active: act, perms }));
    $("#cy", s2).onclick = async () => {
      const x = await sb.rpc("user_save", { p: { user_id: u.user_id, name: nm, role, active: act, perms } });
      if (x.error) { closeSheet(); return toast("تعذّر الحفظ: " + (x.error.message || "").replace(/^.*?:\s*/, "")); }
      closeSheet(); toast("حُفظت الصلاحيات ✓"); paint();
    };
  };
}
function rmForm(u) {
  const s = sheet(`<div class="us"><style>${CSS}</style><h2>إزالة دور «${esc(u.name)}»</h2><p class="mut">سيفقد الشخص كل صلاحيات الإدارة فورًا، ولا يُحذف حسابه ولا سجل نشاطه. اكتب كلمة <b>حذف</b> للتأكيد.</p><input type="text" id="rc" style="width:100%;padding:9px;border:1px solid #cdbdf5;border-radius:10px"><div class="row"><button class="btn red" id="ry">إزالة</button><button class="btn g" id="rn">إلغاء</button></div></div>`);
  $("#rn", s).onclick = closeSheet;
  $("#ry", s).onclick = async () => { const c = $("#rc", s).value.trim(); if (c !== "حذف") return toast("اكتب كلمة حذف بالضبط"); const x = await sb.rpc("user_remove", { uid: u.user_id, confirm: c }); if (x.error) return toast("تعذّرت الإزالة"); closeSheet(); toast("أُزيل الدور ✓"); paint(); };
}
async function paintLog() {
  const r = await sb.rpc("access_log_list", { n: 200 }), rows = r.data || [];
  M.innerHTML = `<style>${CSS}</style><div class="us"><button class="chip" id="ub">→ رجوع للمستخدمين</button><h2>سجل الوصول والصلاحيات</h2><p class="mut">يسجّل تغييرات المستخدمين والصلاحيات ومحاولات الوصول المرفوضة، دون أي كلمات مرور. أما تعديل المحتوى فله سجله في «سجل التعديلات».</p>
  ${rows.length ? rows.map((x) => `<div class="it"><b>${esc(x.actor_name || "حساب بلا دور")}</b><span class="tg ${x.result === "ok" ? "ok" : "off"}">${x.result === "ok" ? "نجحت" : "مرفوضة"}</span><span class="tg">${AL[x.action] || esc(x.action)}</span><div class="mt">${fmt(x.at)}${x.section ? " · القسم: " + esc(x.section) : ""}</div>${x.detail ? `<div class="mt">${esc(x.detail)}</div>` : ""}</div>`).join("") : '<p class="mut">لا توجد سجلات بعد.</p>'}</div>`;
  $("#ub", M).onclick = () => { TAB = "list"; paint(); };
}
SUB.usersadm = { title: "إدارة المستخدمين", fn(m) { M = m; TAB = "list"; if (!Z.isOwner()) { m.innerHTML = '<div class="empty">هذه الصفحة لمالك الموقع فقط</div>'; return; } paint(); } };
})();
