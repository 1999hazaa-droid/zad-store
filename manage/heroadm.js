/* إدارة «أبطال زاد»: التشغيل وعدد المراكز والفترات، ومراجعة النقاط ومحاولات التلاعب. للمالك فقط. */
(function () {
"use strict";
const Z = window.__zp, H = window.ZHERO; if (!Z || !H) return;
const { sb, $, $$, esc, toast, SUB } = Z;
const KIND = { game: "لعبة", master: "إتقان", adv: "مغامرة", goal: "هدف", day: "يوم تعلّم" }, WHY = { cap: "تجاوز الحد اليومي", unknown_game: "لعبة غير معروفة" };
let M;
async function act(a, id, ref) {
  const q = await sb.rpc("hero_admin_act", { p_action: a, p_id: id, p_ref: ref || null });
  if (q.error) return toast("تعذر التنفيذ");
  toast("تم"); view(M);
}
async function view(m) {
  M = m; m.innerHTML = '<p class="mut">جاري التحميل…</p>';
  const q = await sb.rpc("hero_admin_report");
  if (q.error || !q.data) { m.innerHTML = '<p class="mut">⚠️ تبدأ الإعدادات بعد تشغيل سكربت قاعدة البيانات.</p>'; return; }
  const d = q.data, c = d.cfg, who = (id) => { const k = d.kids.find((x) => x.id === id); return k ? H.name(k) : "#" + id; };
  m.innerHTML = `<div class="row"><a class="btn g" href="../games/?zh=1#ach" target="_blank" rel="noopener">معاينة اللوحة</a></div>
  <h3>الإعدادات</h3>
  <label class="f"><span><input type="checkbox" id="hon"${c.on ? " checked" : ""}> تشغيل لوحة المتصدرين</span></label>
  <label class="f"><span>عدد المراكز المعروضة (٣ إلى ٢٠)</span><input type="number" id="htop" min="3" max="20" value="${esc(c.top)}"></label>
  <div class="row">${Object.entries(H.PER).map(([k, l]) => `<label><input type="checkbox" name="hp" value="${k}"${c.periods.includes(k) ? " checked" : ""}> ${l}</label>`).join("")}</div>
  <label class="f"><span>الفترة التي تفتح أولًا</span><select id="hdef">${Object.entries(H.PER).map(([k, l]) => `<option value="${k}"${k === c.def ? " selected" : ""}>${l}</option>`).join("")}</select></label>
  <button class="btn" id="hsave">حفظ</button>
  <h3>محاولات تحتاج مراجعة (${d.flags.length})</h3>
  ${d.flags.map((f) => `<div class="item"><div class="tx"><b>${esc(who(f.hero))}</b><small>${esc(WHY[f.reason] || f.reason)} · ${esc(f.detail || "")} · ${esc(f.n)} مرة · ${esc(f.day)}</small></div>${f.reason === "unknown_game" ? `<button class="chip" data-a="allow_game" data-id="0" data-ref="${esc(f.detail)}">اعتماد اللعبة</button>` : ""}<button class="chip" data-a="resolve" data-id="${f.id}">تمت</button></div>`).join("") || '<p class="mut">لا يوجد.</p>'}
  <h3>المشاركون (${d.kids.length})</h3>
  ${d.kids.map((k) => `<div class="item"><div class="tx"><b>${esc(H.name(k))}</b><small>${esc(k.pts)} نقطة${k.visible ? "" : " · مخفي من ولي الأمر"}${k.blocked ? " · موقوف" : ""}${k.flags ? " · ⚠️ " + esc(k.flags) : ""}</small></div><button class="chip" data-a="${k.blocked ? "unblock" : "block"}" data-id="${k.id}">${k.blocked ? "إعادة" : "إيقاف"}</button></div>`).join("") || '<p class="mut">لا مشاركين بعد.</p>'}
  <h3>سجل احتساب النقاط (آخر ٢٠٠)</h3>
  ${d.log.map((p) => `<div class="item"><div class="tx"><b>${esc(who(p.hero))} · +${esc(p.pts)}${p.void ? " (ملغاة)" : ""}</b><small>${esc(KIND[p.kind])} · ${esc(p.ref)} · ${esc(String(p.created_at).slice(0, 16).replace("T", " "))}</small></div><button class="chip" data-a="${p.void ? "unvoid" : "void"}" data-id="${p.id}">${p.void ? "إرجاع" : "إلغاء"}</button></div>`).join("") || '<p class="mut">لا نقاط بعد.</p>'}`;
  $$("[data-a]", m).forEach((b) => (b.onclick = () => act(b.dataset.a, +b.dataset.id, b.dataset.ref)));
  $("#hsave", m).onclick = async () => {
    const periods = $$("input[name=hp]:checked", m).map((x) => x.value), def = $("#hdef", m).value;
    if (!periods.includes(def)) return toast("الفترة الأولى يجب أن تكون من الفترات المفعّلة");
    const r = await sb.rpc("hero_admin_save", { p: { on: $("#hon", m).checked, top: Math.floor(+$("#htop", m).value), periods, def } });
    toast(r.error ? "تعذر الحفظ: العدد من ٣ إلى ٢٠" : "تم الحفظ");
  };
}
SUB.heroadm = { title: "أبطال زاد", fn: view };
})();
