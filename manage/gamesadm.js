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
/* الإدارة الموسّعة (الاسم/الوصف/الصورة/المراحل/الصعوبة/أرقام اللعب) — ?z3=0 يطفئها في متصفح واحد */
const EXT_LIVE = true;
const EXT = (() => { try { const q = new URLSearchParams(location.search).get("z3"); if (q !== null) sessionStorage.setItem("z3", q); const v = sessionStorage.getItem("z3"); return EXT_LIVE ? v !== "0" : v === "1"; } catch (e) { return EXT_LIVE; } })();
let MT = {}, ST = {}, NEEDSQL = false;
/* ألعاب الصف الثالث الجديدة: منشورة؛ ?zg3=0 يطفئها في متصفح واحد */
const ZG3P = (() => { try { const q = new URLSearchParams(location.search).get("zg3"); if (q !== null) sessionStorage.setItem("zg3", q); return sessionStorage.getItem("zg3") !== "0"; } catch (e) { return true; } })();
/* ألعاب الصف الأول الجديدة: منشورة؛ ?zg1=0 يطفئها في متصفح واحد */
const ZG1P = (() => { try { const q = new URLSearchParams(location.search).get("zg1"); if (q !== null) sessionStorage.setItem("zg1", q); return sessionStorage.getItem("zg1") !== "0"; } catch (e) { return true; } })();
/* ألعاب الصف الرابع الجديدة: معاينة قبل النشر ?zg4=1 */
const ZG4P = (() => { try { const q = new URLSearchParams(location.search).get("zg4"); if (q !== null) sessionStorage.setItem("zg4", q); return sessionStorage.getItem("zg4") !== "0"; } catch (e) { return true; } })();
const PICS = [["", "الصورة الأصلية"], ["1f682", "قطار"], ["1f43e", "آثار أقدام"], ["1f338", "زهرة"], ["1f33b", "دوّار الشمس"], ["i_numbers", "أرقام"], ["1f3a8", "ألوان"], ["1f9e9", "تركيب"], ["1f404", "بقرة"], ["1f981", "أسد"], ["1f986", "بطة"], ["1f431", "قطة"], ["1f34e", "تفاحة"], ["1f353", "فراولة"], ["1f697", "سيارة"], ["1f680", "صاروخ"], ["1f333", "شجرة"], ["1f388", "بالون"], ["2b50", "نجمة"], ["1f9f8", "دبدوب"], ["26bd", "كرة"], ["1f4d6", "كتاب"]];
const titleTaken = (t, id) => G.some((g) => g.id !== id && norm(g.t) === norm(t));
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
  if (!EXT) return;
  const [z, mt, rp] = await Promise.all([fetch("../games/z3.json").then((x) => x.json()).catch(() => []), sb.from("game_meta").select("*").limit(2000), sb.rpc("game_report", { p_days: 30 })]);
  z.forEach((x) => { const h = G.find((g) => g.id === x.id); if (h) Object.assign(h, { stages: x.stages, s: x.s }); else G.unshift({ id: x.id, t: x.t, s: x.s, lv: ["a3"], sec: "", sk: [], stages: x.stages }); });
  (await fetch("../games/g5.json").then((x) => x.json()).catch(() => [])).forEach((x) => { const g = G.find((y) => y.id === x.id); if (g) g.stages = x.stages; else G.unshift({ id: x.id, t: x.t, s: x.s, lv: ["a5"], sec: "", sk: [], stages: x.stages }); });
  (await fetch("../games/age4.json").then((x) => x.json()).catch(() => [])).forEach((x) => { const g = G.find((y) => y.id === x.id); if (g) g.stages = x.stages; else G.unshift({ id: x.id, t: x.t, s: x.s, lv: ["a4"], sec: "", sk: [], stages: x.stages }); });
  (await fetch("../games/grade3.json").then((x) => x.json()).catch(() => [])).forEach((x) => { const g = G.find((y) => y.id === x.id); if (g) g.stages = x.stages; else if (ZG3P) G.unshift({ id: x.id, t: x.t, s: x.s, lv: ["g3"], sec: "", sk: [], stages: x.stages }); });
  (await fetch("../games/age6.json").then((x) => x.json()).catch(() => [])).forEach((x) => { const g = G.find((y) => y.id === x.id); if (g) g.stages = x.stages; else G.unshift({ id: x.id, t: x.t, s: x.s, lv: ["a6"], sec: "", sk: [], stages: x.stages }); });
  /* ألعاب الصف الثاني الخمس (?zg2=0 يخفيها في متصفح واحد) */
  if (sessionStorage.getItem("zg2") !== "0") (await fetch("../games/g2.json").then((x) => x.json()).catch(() => [])).forEach((x) => { const g = G.find((y) => y.id === x.id); if (g) g.stages = x.stages; else G.unshift({ id: x.id, t: x.t, s: x.s, lv: ["g2"], sec: x.sec, sk: [], stages: x.stages }); });
  (await fetch("../games/z1.json").then((x) => x.json()).catch(() => [])).forEach((x) => { if (!G.some((g) => g.id === x.id)) G.unshift({ id: x.id, t: x.t, s: x.s, lv: ["a2"], sec: "", sk: [] }); });
  const G1SUBJ = { k1_zread: "اللغة العربية", k1_zops: "الرياضيات", k1_zspell: "اللغة العربية", k1_zsci: "العلوم", k1_zquest: "رياضيات ولغة وعلوم" };
  (await fetch("../games/g1.json").then((x) => x.json()).catch(() => [])).forEach((x) => { const g = G.find((y) => y.id === x.id); if (g) g.stages = x.stages; else if (ZG1P) G.unshift({ id: x.id, t: x.t, s: x.s, lv: ["g1"], sec: G1SUBJ[x.id] || "", sk: [], stages: x.stages }); });
  (await fetch("../games/g4.json").then((x) => x.json()).catch(() => [])).forEach((x) => { const g = G.find((y) => y.id === x.id); if (g) g.stages = x.stages; else if (ZG4P) G.unshift({ id: x.id, t: x.t, s: x.s, lv: ["g4"], sec: x.sec, sk: [], stages: x.stages }); });
  NEEDSQL = !!(mt.error || rp.error);
  MT = {}; (mt.data || []).forEach((x) => (MT[x.game_id] = x));
  ST = {}; (rp.data || []).forEach((x) => (ST[x.game] = x));
  G.forEach((g) => { g.t0 = g.t; if (MT[g.id] && MT[g.id].title) g.t = MT[g.id].title; });
}
const stat = (id) => { const x = ST[id]; return x ? `لُعبت ${x.plays} · أُكملت ${x.finishes}${x.avg_stars != null ? " · متوسط النجوم " + x.avg_stars : ""}` : "لم تُلعب خلال ٣٠ يومًا"; };
function extForm(g) {
  if (!EXT) return "";
  const m = MT[g.id] || {}, opt = (list, v) => list.map(([k, l]) => `<option value="${k}"${String(v ?? "") === String(k) ? " selected" : ""}>${l}</option>`).join("");
  return `<hr><p class="mut">${NEEDSQL ? "يلزم تشغيل سكربت قاعدة البيانات أولًا ليُحفظ ما يلي." : esc(stat(g.id))}</p>
<label class="f"><span>اسم اللعبة (فارغ = الأصلي)</span><input type="text" id="gtt" maxlength="40" value="${esc(m.title || "")}" placeholder="${esc(g.t0 || g.t)}"></label>
<label class="f"><span>الوصف (فارغ = الأصلي)</span><input type="text" id="gds" maxlength="80" value="${esc(m.descr || "")}" placeholder="${esc(g.s || "")}"></label>
<label class="f"><span>صورة اللعبة</span><select id="gim">${opt(PICS.map(([k, l]) => [k ? "zad/" + k + ".webp" : "", l]), m.img || "")}</select></label>
<img id="gpv" alt="" width="72" height="72" style="display:${m.img ? "block" : "none"}" src="${m.img ? "../images/" + esc(m.img) : ""}">
${g.stages ? `<label class="f"><span>عدد المراحل</span><select id="gsg">${opt([[3, "٣ مراحل"], [2, "مرحلتان"], [1, "مرحلة واحدة"]], m.stages || 3)}</select></label>
<label class="f"><span>مستوى الصعوبة</span><select id="gdf">${opt([[1, "سهل"], [2, "عادي"], [3, "متقدّم"]], m.diff || 2)}</select></label>` : ""}
<button class="btn" id="gmv" style="margin-top:10px">حفظ البيانات</button>`;
}
function extWire(g, s) {
  if (!EXT) return;
  $("#gim", s).onchange = (e) => { const v = e.target.value, im = $("#gpv", s); im.style.display = v ? "block" : "none"; if (v) im.src = "../images/" + v; };
  $("#gmv", s).onclick = async () => {
    const t = $("#gtt", s).value.trim().replace(/\s+/g, " "), d = $("#gds", s).value.trim();
    if (t && (t.length < 2 || titleTaken(t, g.id))) return toast(t.length < 2 ? "الاسم قصير جدًا" : "توجد لعبة بهذا الاسم — اختر اسمًا مختلفًا");
    if (d && d.length < 2) return toast("الوصف قصير جدًا");
    const p = { game_id: g.id, title: t, descr: d, img: $("#gim", s).value, stages: g.stages ? +$("#gsg", s).value : null, diff: g.stages ? +$("#gdf", s).value : null };
    const r = await sb.rpc("game_meta_save", { p });
    if (r.error) return toast("تعذّر الحفظ: " + (r.error.message || "").replace(/^.*?:\s*/, ""));
    MT[g.id] = r.data; g.t = r.data.title || g.t0; closeSheet(); toast("تم الحفظ ✓"); paint();
  };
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
<button class="btn ${e.hidden ? "" : "red"}" id="ghd" style="margin-top:10px">${e.hidden ? "إظهار اللعبة للزوار" : "إخفاء اللعبة عن الزوار"}</button>${extForm(g)}`);
  extWire(g, s);
  if (EXT && window.ZSORTADM) window.ZSORTADM.field(g, s, { sb, $, toast, cur: MT[g.id] });
  if (EXT && window.ZG5ADM) window.ZG5ADM.button(g, s, { sb, $, $$, esc, toast, sheet, closeSheet });
  if (EXT && window.ZA4ADM) window.ZA4ADM.button(g, s, { sb, $, $$, esc, toast, sheet, closeSheet });
  if (EXT && window.ZAD6ADM) window.ZAD6ADM.button(g, s, { sb, $, $$, esc, toast, sheet, closeSheet });
  if (EXT && ZG1P && window.ZADG1ADM) window.ZADG1ADM.button(g, s, { sb, $, $$, esc, toast, sheet, closeSheet });
  if (EXT && window.ZGR2ADM) window.ZGR2ADM.button(g, s, { sb, $, $$, esc, toast, sheet, closeSheet });
  if (EXT && ZG3P && window.ZG3ADM) window.ZG3ADM.button(g, s, { sb, $, $$, esc, toast, sheet, closeSheet });
  if (EXT && ZG4P && window.ZG4ADM) window.ZG4ADM.button(g, s, { sb, $, $$, esc, toast, sheet, closeSheet });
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
/* معاينة مركز الألعاب (?zc=1): مراجعة الأسماء المتشابهة وملخص الاستخدام. عرض فقط، لا يغيّر شيئًا */
const ZC = (() => { try { const q = new URLSearchParams(location.search).get("zc"); if (q !== null) sessionStorage.setItem("zc", q); return sessionStorage.getItem("zc") === "1"; } catch (e) { return false; } })();
/* الاسم بلا لاحقة الصف أو العمر: «الحرف الأول – الصف الأول» = «الحرف الأول – ٥ سنوات» */
const base = (t) => norm(String(t).split(/\s*[–—-]\s*(?=الصف|[0-9٠-٩]|سن)/)[0]);
function similar() {
  const by = new Map();
  G.forEach((g) => { if (eff(g).hidden) return; const k = base(g.t); if (!by.has(k)) by.set(k, []); by.get(k).push(g); });
  return [...by.values()].filter((l) => l.length > 1).map((l) => ({ list: l, same: l.some((a) => l.some((b) => a !== b && eff(a).lv.some((x) => eff(b).lv.includes(x)))) })).sort((a, b) => b.same - a.same);
}
function review(m) {
  const sim = similar(), used = G.map((g) => ({ g, n: (ST[g.id] && +ST[g.id].plays) || 0 })).sort((a, b) => b.n - a.n);
  const total = used.reduce((n, x) => n + x.n, 0), top = used.filter((x) => x.n).slice(0, 10);
  const box = document.createElement("div");
  box.innerHTML = `<details class="rs" style="display:block"><summary><b>إحصاءات الاستخدام (آخر ٣٠ يومًا)</b></summary>${NEEDSQL ? '<p class="mut">تعذّر تحميل الأرقام.</p>' : `<p>مرات اللعب: ${total} · ألعاب لم تُلعب: ${used.filter((x) => !x.n).length} من ${G.length}</p>${top.length ? "<ol>" + top.map((x) => `<li>${esc(x.g.t)} — ${x.n}</li>`).join("") + "</ol>" : ""}`}</details>
<details class="rs" style="display:block"><summary><b>ألعاب متشابهة الاسم (${sim.length})</b></summary><p class="mut">للمراجعة فقط. لإخفاء واحدة استخدم «تعديل» في القائمة؛ لا يُحذف شيء.</p>${sim.map((s) => `<p>${s.same ? "⚠️ في العمر نفسه: " : "في أعمار مختلفة: "}${s.list.map((g) => `${esc(g.t)} <small class="mut">(${eff(g).lv.map((k) => lvName[k] || k).join("، ") || "بلا عمر"})</small>`).join(" · ")}</p>`).join("") || '<p class="mut">لا يوجد.</p>'}</details>`;
  $("#gr", m).before(box);
}
function paint() {
  const q = norm($("#gq", M)?.value), st = $("#gs", M)?.value || "", lv = $("#gl", M)?.value || "";
  const list = G.filter((g) => { const e = eff(g); return (!q || norm(g.t).includes(q) || norm(g.id).includes(q)) && (!st || (st === "hidden") === e.hidden) && (!lv || e.lv.includes(lv)); });
  $("#gr", M).innerHTML = `<p class="mut">${list.length} من ${G.length} لعبة${list.length > 100 ? " (أول 100)" : ""}</p>` + list.slice(0, 100).map((g) => { const e = eff(g); return `<div class="rs"><span><span class="tg${e.hidden ? " off" : ""}">${e.hidden ? "مخفية" : "ظاهرة"}</span>${esc(g.t)}<br><small class="mut">${e.lv.length ? e.lv.map((k) => lvName[k] || k).join("، ") : "بلا عمر/صف"}${e.sec ? " · " + esc(e.sec) : ""}${g.sk.length ? "<br>المهارات: " + esc(g.sk.join("، ")) : ""}${g.has ? "<br>تشمل: " + esc([...new Set(g.has)].join("، ")) : ""}${EXT && !NEEDSQL ? "<br>" + esc(stat(g.id)) : ""}</small></span><button class="chip" data-g="${esc(g.id)}">تعديل</button></div>`; }).join("");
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
  if (ZC) review(m);
} };
window.__gamesAdmTest = { eff, save, G: () => G };
})();
