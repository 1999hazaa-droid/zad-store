/* سجل التعديلات الإداري — يقرأ دالة admin_log_list (للمدير فقط): عمليات الملفات والألعاب، الوقت، العنصر، النتيجة. لا كلمات مرور ولا أسرار. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, esc, SUB } = Z;
const AC = { game_hide: "إخفاء لعبة", game_update: "تعديل لعبة" }, SRC = { file: "ملف/مورد", game: "لعبة" };
SUB.logadm = { title: "سجل التعديلات", fn: async function (m) {
  const back = '<button class="chip" onclick="window.__go(\'more\')">→ رجوع</button>';
  m.innerHTML = back + '<p style="color:#666">جارٍ التحميل…</p>';
  const r = await sb.rpc("admin_log_list", { n: 200 });
  if (r.error) { m.innerHTML = back + '<p style="color:#666">السجل متاح للمدير فقط.</p>'; return; }
  const d = (r.data || []);
  m.innerHTML = back + `<h3>سجل التعديلات</h3><p style="color:#666">آخر ${d.length} عملية.</p>` + d.map((x) => `<div style="background:#fff;border:1px solid #e4d9ff;border-radius:12px;padding:10px;margin:6px 0"><b>${esc(AC[x.action] || x.action)}</b> · ${esc(SRC[x.source] || x.source)}<br>${esc(x.item)}<br><small style="color:#666">${new Date(x.at).toLocaleString("ar-OM")} · النتيجة: ${x.result === "ok" ? "نجحت" : esc(x.result)}</small></div>`).join("");
} };
})();
