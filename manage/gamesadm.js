/* إدارة الألعاب المجانية — إظهار/إخفاء وتعديل العمر والصف والقسم فقط، عبر جدول game_overrides.
   لا حذف للألعاب ولا تعديل لملفاتها البرمجية. كل عملية تُسجَّل في game_audit عبر دالة خادمية للمدير فقط. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, sheet, closeSheet, ask, SUB } = Z;
const LV = [["a2", "1–2 سنة"], ["a3", "3 سنوات"], ["a4", "4 سنوات"], ["a5", "5 سنوات"], ["a6", "6 سنوات"], ["g1", "الصف الأول"], ["g2", "الصف الثاني"], ["g3", "الصف الثالث"], ["g4", "الصف الرابع"]];
const lvName = Object.fromEntries(LV);
const CSS = `.gm *{box-sizing:border-box}.gm .rs{background:#fff;border:1px solid #e4d9ff;border-radius:12px;padding:10px;margin:6px 0;display:flex;gap:8px;align-items:center;justify-content:space-between}.gm .tg{display:inline-block;border-radius:8px;padding:1px 8px;font-size:12px;margin-inline-end:6px;color:#fff;background:#5B2FC9}.gm .tg.off{background:#888}.gm input,.gm select{padding:9px;border:1px solid #cdbdf5;border-radius:10px;font:inherit;min-width:0}.gm .row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.gm .mut{color:#666}`;
let G = [], O = {}, M = null;
/* النسخ المدموجة: نقرأ جدول ZMRG من games.js نفسه حتى يبقى المصدر واحدًا */
const merged = (t) => { try { return JSON.parse(t.match(/const ZMRG=(\[\[.*\]\]);/)[1]); } catch (e) { return []; } };
function unify(list, rules) {
  const by = new Map(list.map((g) => [g.id, g]));
  rules.forEach(([dup, main, stages]) => {
    const d = by.get(dup), m = by.get(main); if (!d || !m) return;
    d.lv = d.lv.filter((k) => !stages.includes(k)); d.cut = 1;
    m.lv = LV.map((x) => x[0]).filter((k) => m.lv.includes(k) || stages.includes(k)); (m.has = m.has || []).push(d.t);
  });
  return list.filter((g) => !g.cut || g.lv.length);
}
const norm = (s) => String(s || "").replace(/[ً-ٰٟـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim().toLowerCase();
const catAges = (t) => { const s = String(t || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)); const o = []; const gm = { الأول: 1, الثاني: 2, الثالث: 3, الرابع: 4 }; const g = s.match(/الصف\s*(الأول|الثاني|الثالث|الرابع)(?:\s*[–-]\s*(الأول|الثاني|الثالث|الرابع))?/); if (g) { for (let k = gm[g[1]]; k <= (g[2] ? gm[g[2]] : gm[g[1]]); k++) o.push("g" + k); return o; } const m = s.match(/(\d+)\s*[–-]\s*(\d+)/); if (m) for (let k = +m[1]; k <= +m[2]; k++) { if (k >= 1 && k <= 6) o.push(k <= 2 ? "a2" : "a" + k); } return [...new Set(o)]; };
async function load() {
  const [c, r, o, js] = await Promise.all([fetch("../games/catalog.json").then((x) => x.json()), fetch("../games/registry.json").then((x) => x.json()), sb.from("game_overrides").select("*").limit(2000), fetch("../games/games.js", { cache: "no-cache" }).then((x) => x.text()).catch(() => "")]);
  O = {}; (o.data || []).forEach((x) => (O[x.game_id] = x));
  const seen = new Set(); G = [];
  (c || []).forEach((x) => { seen.add(x.id); G.push({ id: x.id, t: x.t, lv: catAges(x.age), sec: x.subj || "", src: "الكتالوج" }); });
  Object.values((r && r.games) || {}).forEach((x) => { if (seen.has(x.id) || x.status !== "approved") return; G.push({ id: x.id, t: x.title, lv: [...(x.ages || []), ...(x.grades || [])], sec: x.section || "", src: "السجل" }); });
  const skills = (r && r.games) || {}; G.forEach((g) => { const x = skills[g.id]; g.sk = (x && x.skills) || []; /* المربعات تبدأ من المراحل الفعلية في السجل، لا من نص العمر في الكتالوج */ const real = x ? [...(x.ages || []), ...(x.grades || [])] : []; if (real.length) g.lv = real; });
  G = unify(G, merged(js));
}
const eff = (g) => { const o = O[g.id]; const lv = o && ((o.ages || []).length || (o.grades || []).length) ? [...(o.ages || []), ...(o.grades || [])] : g.lv; return { hidden: !!(o && o.hidden), lv, sec: (o && o.section) || g.sec }; };
const save = async (g, patch) => {
  const cur = O[g.id] || {}, e = eff(g);
  const p = { game_id: g.id, title: g.t, hidden: patch.hidden ?? e.hidden, ages: patch.ages ?? (cur.ages || []), grades: patch.grades ?? (cur.grades || []), section: patch.section ?? (cur.section || ""), note: cur.note || "" };
  const r = await sb.rpc("game_override_save", { p });
  if (r.error) { toast("تعذّر الحفظ: " + (r.error.message || "").replace(/^.*?:\s*/, "")); return false; }
  O[g.id] = r.data; return true;
};
function edit(g) {
  const e = eff(g);
  const s = sheet(`<h2>${esc(g.t)}</h2><p class="mut">معرّف اللعبة: ${esc(g.id)} · لا يمكن حذف اللعبة ولا تعديل كودها من هنا.</p>
<label class="f"><span>العمر / الصف المناسب</span></label><div class="row" id="glv">${LV.map(([k, l]) => `<label style="display:flex;gap:4px;align-items:center"><input type="checkbox" value="${k}"${e.lv.includes(k) ? " checked" : ""}>${l}</label>`).join("")}</div>
<label class="f"><span>القسم / المادة</span><input type="text" id="gsec" value="${esc(e.sec)}"></label>
<a class="chip" href="../games/#g=${encodeURIComponent(g.id)}" target="_blank" rel="noopener">معاينة رابط اللعبة</a>
<button class="btn" id="gsv" style="margin-top:10px">حفظ التصنيف</button>
<button class="btn ${e.hidden ? "" : "red"}" id="ghd" style="margin-top:10px">${e.hidden ? "إظهار اللعبة للزوار" : "إخفاء اللعبة عن الزوار"}</button>`);
  $("#gsv", s).onclick = async () => {
    const v = $$("#glv input:checked", s).map((i) => i.value);
    if (!v.length) return toast("اختر عمرًا أو صفًّا واحدًا على الأقل");
    if (!(await ask(`تعديل تصنيف «${g.t}»؟ سيتغيّر ظهورها في صفحة الألعاب والبحث حسب العمر/الصف الجديد.`, "نعم، احفظ"))) return;
    if (await save(g, { ages: v.filter((x) => x[0] === "a"), grades: v.filter((x) => x[0] === "g"), section: $("#gsec", s).value.trim() })) { closeSheet(); toast("تم الحفظ ✓"); paint(); }
  };
  $("#ghd", s).onclick = async () => {
    const h = !e.hidden;
    if (!(await ask(h ? `إخفاء «${g.t}» عن الزوار في صفحة الألعاب والبحث؟ (لا تُحذف اللعبة)` : `إظهار «${g.t}» للزوار؟`, h ? "نعم، أخفِها" : "نعم، أظهرها"))) return;
    if (await save(g, { hidden: h })) { closeSheet(); toast(h ? "أُخفيت اللعبة ✓" : "أُظهرت اللعبة ✓"); paint(); }
  };
}
function paint() {
  const q = norm($("#gq", M)?.value), st = $("#gs", M)?.value || "", lv = $("#gl", M)?.value || "";
  const list = G.filter((g) => { const e = eff(g); return (!q || norm(g.t).includes(q) || norm(g.id).includes(q)) && (!st || (st === "hidden") === e.hidden) && (!lv || e.lv.includes(lv)); });
  $("#gr", M).innerHTML = `<p class="mut">${list.length} من ${G.length} لعبة${list.length > 100 ? " (أول 100)" : ""}</p>` + list.slice(0, 100).map((g) => { const e = eff(g); return `<div class="rs"><span><span class="tg${e.hidden ? " off" : ""}">${e.hidden ? "مخفية" : "ظاهرة"}</span>${esc(g.t)}<br><small class="mut">${e.lv.length ? e.lv.map((k) => lvName[k] || k).join("، ") : "بلا عمر/صف"}${e.sec ? " · " + esc(e.sec) : ""}${g.sk.length ? "<br>المهارات: " + esc(g.sk.join("، ")) : ""}${g.has ? "<br>تشمل: " + esc([...new Set(g.has)].join("، ")) : ""}</small></span><button class="chip" data-g="${esc(g.id)}">تعديل</button></div>`; }).join("");
  $$("[data-g]", M).forEach((b) => (b.onclick = () => edit(G.find((x) => x.id === b.dataset.g))));
}
SUB.gamesadm = { title: "إدارة الألعاب المجانية", fn: async function (m) {
  M = m; m.innerHTML = '<button class="chip" onclick="window.__go(\'more\')">→ رجوع</button><p class="mut">جارٍ التحميل…</p>';
  const me = await sb.rpc("quality_my");
  if (me.error || !me.data || !(me.data.roles || []).length) { m.innerHTML = '<button class="chip" onclick="window.__go(\'more\')">→ رجوع</button><p class="mut">ليست لديك صلاحية الدخول إلى هذه الصفحة.</p>'; return; }
  try { await load(); } catch (e) { m.innerHTML = '<button class="chip" onclick="window.__go(\'more\')">→ رجوع</button><p class="mut">تعذّر تحميل قائمة الألعاب.</p>'; return; }
  m.innerHTML = `<style>${CSS}</style><div class="gm"><button class="chip" onclick="window.__go('more')">→ رجوع</button><h3>إدارة الألعاب المجانية</h3><p class="mut">إظهار أو إخفاء اللعبة وتعديل عمرها وقسمها فقط. لا حذف ولا تعديل للكود.</p>
<div class="row"><input id="gq" type="search" placeholder="ابحث باسم اللعبة" style="flex:1 1 200px"><select id="gs"><option value="">كل الحالات</option><option value="shown">ظاهرة</option><option value="hidden">مخفية</option></select><select id="gl"><option value="">كل الأعمار والصفوف</option>${LV.map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div><div id="gr"></div></div>`;
  ["gq", "gs", "gl"].forEach((id) => $("#" + id, m).addEventListener("input", paint)); paint();
} };
window.__gamesAdmTest = { eff, save, G: () => G };
})();
