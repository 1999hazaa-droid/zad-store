/* إدارة صفحة «إنجازاتي»: أقسام الصفحة، مستويات الإنجاز، الأهداف التعليمية، وأرقام الاستخدام (جدول zad_ach_config). للمالك فقط.
   الأوسمة وشروطها تُدار من «الإنجازات والمكافآت»، والشخصيات من «رفاق زاد»: لا تكرار هنا. */
(function () {
"use strict";
const Z = window.__zp, A = window.ZACH; if (!Z || !A) return;
const { sb, $, $$, esc, toast, sheet, closeSheet, fail, SUB } = Z;
const RANKS = [["مبتدئ",0],["مستكشف",6],["متعلّم",15],["نشيط",30],["ماهر",50],["مبدع",75],["نجم",105],["بطل",140],["خبير",180],["أسطورة",225]];
let CFG, NEEDSQL = false, M;
async function load() {
  const r = await sb.from("zad_ach_config").select("data").eq("id", 1);
  NEEDSQL = !!r.error;
  CFG = A.merge((r.data && r.data[0] && r.data[0].data) || {});
  CFG.levels = CFG.levels || RANKS.map((x) => x.slice());
  CFG.goals = CFG.goals.map((g) => Object.assign({}, g));
}
async function save() {
  if (NEEDSQL) { toast("يلزم تشغيل سكربت قاعدة البيانات أولًا"); return false; }
  const q = await sb.rpc("zad_ach_save", { p: { sections: CFG.sections, levels: CFG.levels, goals: CFG.goals } });
  if (q.error) { fail(q.error); return false; }
  toast("تم الحفظ"); return true;
}
const secName = (id) => (A.SECTIONS.find((x) => x[0] === id) || [, id])[1];
function goalEditor(i) {
  const isNew = i < 0, g = isNew ? { id: "g_" + Date.now().toString(36), title: "", type: "games", n: 2, on: true } : CFG.goals[i];
  const s = sheet(`<h3>${isNew ? "هدف جديد" : "تعديل الهدف"}</h3>
  <label class="f"><span>نص الهدف (يراه الطفل)</span><input id="agt" maxlength="40" value="${esc(g.title)}"></label>
  <label class="f"><span>نوع الهدف</span><select id="agy">${Object.entries(A.GOAL_TYPES).map(([k, l]) => `<option value="${k}"${k === g.type ? " selected" : ""}>${l}</option>`).join("")}</select></label>
  <label class="f" id="agaw"><span>المجال</span><select id="aga">${A.AREAS.map((a) => `<option value="${a[0]}"${a[0] === g.area ? " selected" : ""}>${a[1]}</option>`).join("")}</select></label>
  <label class="f"><span>العدد المطلوب في الأسبوع</span><input type="number" id="agn" min="1" max="30" value="${esc(g.n)}"></label>
  <label class="f"><span><input type="checkbox" id="ago"${g.on !== false ? " checked" : ""}> مفعّل</span></label>
  <p class="mut">تجنّب تكرار شرط وسام موجود: الأهداف أسبوعية صغيرة، والأوسمة تراكمية.</p>
  <div class="row"><button class="btn" id="agsv">حفظ</button><button class="btn g" id="agq">إغلاق</button></div>`);
  const t = () => ($("#agaw", s).hidden = $("#agy", s).value !== "area");
  t(); $("#agy", s).onchange = t; $("#agq", s).onclick = closeSheet;
  $("#agsv", s).onclick = async () => {
    const title = $("#agt", s).value.trim(), type = $("#agy", s).value, n = Math.floor(+$("#agn", s).value);
    if (title.length < 3 || /[<>"&]/.test(title)) return toast("اكتب نصًا من ٣ أحرف على الأقل بلا رموز < > \" &");
    if (!(n >= 1 && n <= (type === "days" ? 7 : 30))) return toast(type === "days" ? "أيام الأسبوع من ١ إلى ٧" : "العدد من ١ إلى ٣٠");
    const x = { id: g.id, title, type, n, on: $("#ago", s).checked }; if (type === "area") x.area = $("#aga", s).value;
    if (isNew && CFG.goals.length >= 20) return toast("الحد ٢٠ هدفًا");
    const old = CFG.goals.slice(); if (isNew) CFG.goals.push(x); else CFG.goals[i] = x;
    if (await save()) { closeSheet(); draw(); } else CFG.goals = old;
  };
}
function draw() {
  const m = M;
  m.innerHTML = `${NEEDSQL ? '<p class="mut">⚠️ الحفظ والإحصاءات تبدأ بعد تشغيل سكربت قاعدة البيانات. المعروض الآن هو القيم الافتراضية.</p>' : ""}
  <div class="row"><a class="btn" href="../games/?zach=1#ach" target="_blank" rel="noopener">معاينة الصفحة</a>
  <button class="btn g" data-go="badgesadm">الأوسمة وشروطها</button><button class="btn g" data-go="rifaqadm">الشخصيات والمكافآت</button></div>
  <h3>أقسام الصفحة</h3>
  ${CFG.sections.map((x, i) => `<div class="item"><div class="tx"><b>${esc(secName(x.id))}</b><small>${x.on ? "ظاهر" : "مخفي"}</small></div><button class="chip" data-up="${i}" aria-label="أعلى"${i ? "" : " disabled"}>↑</button><button class="chip${x.on ? " on" : ""}" data-on="${i}">${x.on ? "إخفاء" : "إظهار"}</button></div>`).join("")}
  <h3>مستويات الإنجاز (بعدد النجوم)</h3>
  ${CFG.levels.map((l, i) => `<div style="display:flex;gap:6px;margin-bottom:6px"><input data-ln="${i}" maxlength="20" value="${esc(l[0])}" aria-label="اسم المستوى"><input data-ls="${i}" type="number" min="0" max="100000" value="${esc(l[1])}" style="max-width:110px" aria-label="النجوم المطلوبة"${i ? "" : " disabled"}></div>`).join("")}
  <div class="row"><button class="btn" id="alsv">حفظ المستويات</button><button class="btn g" id="aladd">+ مستوى</button><button class="btn g" id="aldel">حذف الأخير</button></div>
  <h3>الأهداف التعليمية الأسبوعية</h3><button class="btn" id="agnew">+ هدف جديد</button>
  ${CFG.goals.map((g, i) => `<div class="item"><div class="tx"><b>${esc(g.title)}${g.on === false ? " (موقوف)" : ""}</b><small>${esc(A.GOAL_TYPES[g.type])}${g.area ? " · " + esc((A.AREAS.find((a) => a[0] === g.area) || [, ""])[1]) : ""} · ${esc(g.n)}</small></div><button class="chip" data-g="${i}">تعديل</button></div>`).join("")}
  <h3>الاستخدام والإنجازات</h3><div id="arp"><p class="mut">جاري التحميل…</p></div>`;
  $$("[data-go]", m).forEach((b) => (b.onclick = () => window.__go(b.dataset.go)));
  const redo = async (fn) => { const old = CFG.sections.map((x) => Object.assign({}, x)); fn(); if (!(await save())) CFG.sections = old; draw(); };
  $$("[data-up]", m).forEach((b) => (b.onclick = () => redo(() => { const i = +b.dataset.up; [CFG.sections[i - 1], CFG.sections[i]] = [CFG.sections[i], CFG.sections[i - 1]]; })));
  $$("[data-on]", m).forEach((b) => (b.onclick = () => redo(() => { const x = CFG.sections[+b.dataset.on]; x.on = !x.on; })));
  const readLv = () => CFG.levels.map((l, i) => [$(`[data-ln="${i}"]`, m).value.trim(), i ? Math.floor(+$(`[data-ls="${i}"]`, m).value) : 0]);
  $("#aladd", m).onclick = () => { if (CFG.levels.length >= 20) return toast("الحد ٢٠ مستوى"); CFG.levels = readLv().concat([["مستوى جديد", CFG.levels[CFG.levels.length - 1][1] + 50]]); draw(); };
  $("#aldel", m).onclick = () => { if (CFG.levels.length <= 2) return toast("مستويان على الأقل"); CFG.levels = readLv().slice(0, -1); draw(); };
  $("#alsv", m).onclick = async () => {
    const x = readLv();
    if (!x.every((l, i) => l[0] && !/[<>"&]/.test(l[0]) && (!i || l[1] > x[i - 1][1]))) return toast("كل مستوى يحتاج اسمًا ونجومًا أكثر من الذي قبله");
    const old = CFG.levels; CFG.levels = x; if (!(await save())) CFG.levels = old; draw();
  };
  $("#agnew", m).onclick = () => goalEditor(-1);
  $$("[data-g]", m).forEach((b) => (b.onclick = () => goalEditor(+b.dataset.g)));
  report();
}
async function report() {
  const box = $("#arp", M); if (!box) return;
  const q = NEEDSQL ? { error: 1 } : await sb.rpc("zad_ach_report");
  if (q.error || !q.data) { box.innerHTML = '<p class="mut">تظهر الأرقام بعد تشغيل سكربت قاعدة البيانات.</p>'; return; }
  const d = q.data, row = (a, b) => `<div class="item"><div class="tx"><b>${a}</b></div><b>${esc(b)}</b></div>`;
  box.innerHTML = row("أجهزة لعبت (٧ أيام)", d.devices7) + row("أجهزة لعبت (٣٠ يومًا)", d.devices30) + row("ألعاب أُكملت (٧ أيام)", d.finish7) + row("ألعاب أُكملت (٣٠ يومًا)", d.finish30) + row("أوسمة مسجّلة", d.badges) + row("منها تحقق منها الخادم", d.verified) + row("أطفال حصلوا على أوسمة", d.children) + row("فتح صفحة «إنجازاتي» (آخر ١٤ يومًا)", (d.views || []).reduce((t, v) => t + v.n, 0)) + '<p class="mut">أعداد مجمّعة فقط، بلا أسماء.</p>';
}
async function view(m) {
  M = m;
  try { await load(); } catch (e) { return fail(e); }
  draw();
}
SUB.achadm = { title: "صفحة إنجازاتي", fn: view };
})();
