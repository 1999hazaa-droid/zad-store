/* إدارة اللغات والترجمات — للمالك فقط.
   التخزين: store_settings.site_content.i18n = { enabled, over:{عربي:إنجليزي}, keep:{عربي:1}, approved:{مسار الصفحة:رقم الإصدار}, rev }
   (نفس الجدول والحارس والمقارنة-والتبديل المستخدمة في مركز إعدادات الموقع؛ لا جدول جديد).
   القاموس الأساسي i18n/en.json يُبنى بالأدوات ويُنشر مع الموقع؛ تعديلات المدير تُحفظ كتجاوزات (over) ولا تمسّ الملفات.
   لا يُعتمد نشر صفحة إلا إذا صارت كل نصوصها المرصودة إمّا مترجمة أو معلَّمة «تبقى بلغتها الأصلية». */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, SUB } = Z;
const AR = /[؀-ۿ]/;
const clone = (o) => JSON.parse(JSON.stringify(o === undefined ? null : o));
const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, x) => ((a[x] = v[x]), a), {}) : v));
const fmt = (t) => (t ? new Date(t).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" }) : "—");
const CSS = `.ia *{box-sizing:border-box}.ia .tabs{display:flex;gap:6px;overflow:auto;padding:4px 0 8px}.ia .row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;align-items:center}.ia .row>*{flex:1 1 auto}.ia .row .btn{width:auto;min-width:110px}.ia input[type=text],.ia select,.ia textarea{width:100%;padding:10px;border:1.5px solid #e4d9ff;border-radius:12px;font:inherit}.ia .li{background:#faf7ff;border:1px solid #e4d9ff;border-radius:14px;padding:10px;margin:8px 0}.ia .mut{color:#6b5b95;font-size:13px;line-height:1.7}.ia .ok{color:#0a6b3a;font-weight:700}.ia .no{color:#b3261e;font-weight:700}.ia .mini{width:auto!important;min-width:0!important;padding:6px 12px!important;font-size:14px!important;flex:0 0 auto}.ia .err{background:#fde5e5;color:#8a1c1c;border-radius:12px;padding:10px;margin:8px 0;line-height:1.8}.ia .bar{height:10px;border-radius:6px;background:#e9e1fb;overflow:hidden;margin:6px 0}.ia .bar i{display:block;height:100%;background:#5B2FC9}.ia .pv{width:100%;height:480px;border:1px solid #cdbdf5;border-radius:12px;background:#fff}.ia .pvs{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media(max-width:700px){.ia .pvs{grid-template-columns:1fr}}.ia .sw{display:flex;align-items:center;gap:8px;margin:8px 0;font-weight:700}.ia .sw input{width:20px;height:20px}.ia .pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:start}@media(max-width:700px){.ia .pair{grid-template-columns:1fr}}.ia .ar{direction:rtl;text-align:right;font-weight:700}.ia .en{direction:ltr;text-align:left}`;
const BASE = location.pathname.replace(/manage\/.*$/, "");
let M, DB = {}, DICT = {}, INV = null, TAB = "overview", FILTER = "", DRAFT = null;

async function readDB() { const r = await sb.from("store_settings").select("site_content").eq("id", 1).maybeSingle(); if (r.error) throw r.error; return r.data && r.data.site_content && typeof r.data.site_content === "object" ? r.data.site_content : {}; }
async function jget(u) { const r = await fetch(BASE + u, { cache: "no-cache" }); if (!r.ok) throw new Error(u); return r.json(); }
async function load() {
  const [d, dict, inv] = await Promise.all([readDB(), jget("i18n/en.json?v=" + Date.now()), jget("i18n/inventory.json?v=" + Date.now())]);
  DB = d; DICT = dict; INV = inv;
  const c = DB.i18n || {};
  DRAFT = { enabled: c.enabled !== false, over: clone(c.over || {}), keep: clone(c.keep || {}), approved: clone(c.approved || {}) };
}
const SERVERMSG = [[/stale revision/, "عُدّلت الإعدادات من مكان آخر قبل حفظك. أعد التحميل ثم كرّر التغيير."], [/too large/, "حجم الإعدادات أكبر من المسموح."], [/script content/, "الخادم يرفض أي نص برمجي داخل الترجمات."], [/key not allowed/, "الخادم يرفض هذا الحقل."]];
function srvMsg(e) { const t = (e && (e.message || e.details)) || ""; const m = SERVERMSG.find((x) => x[0].test(t)); return m ? m[1] : "رفض الخادم الحفظ: " + t.slice(0, 120); }
async function commit(val) {
  const fresh = await readDB(), rev = Number(fresh.rev) || 0;
  const next = clone(fresh); const h = next.hist && typeof next.hist === "object" ? next.hist : {};
  if (next.i18n !== undefined) h.i18n = [{ rev, t: new Date().toISOString(), v: next.i18n }].concat(h.i18n || []).slice(0, 5);
  next.hist = h; next.i18n = val; next.rev = rev + 1; next.at = new Date().toISOString();
  let q = sb.from("store_settings").update({ site_content: next }).eq("id", 1);
  q = fresh.rev === undefined ? q.is("site_content->>rev", null) : q.eq("site_content->>rev", String(fresh.rev));
  const r = await q.select("site_content");
  if (r.error) throw r.error;
  if (!r.data || !r.data.length) throw new Error("stale revision");
  const back = await readDB();
  if (Number(back.rev) !== next.rev) throw new Error("تعذّر التأكد من حفظ الإعدادات على الخادم");
  if (canon(back.i18n) !== canon(val)) throw new Error("القيمة المحفوظة تختلف عمّا أُرسل");
  try { localStorage.removeItem("zsite-v1"); } catch (e) { /* */ }
  DB = back; return back;
}

/* ---------- الحساب ---------- */
const tr = (s) => (DRAFT.over[s] !== undefined && DRAFT.over[s] !== "" ? DRAFT.over[s] : DICT[s]);
const state = (s) => (tr(s) ? "tr" : DRAFT.keep[s] ? "keep" : "miss");
function pageStats(p) {
  const L = (INV.pages[p] && INV.pages[p].ar) || [], tot = (INV.pages[p] && INV.pages[p].tot) || 0;
  let miss = 0, keep = 0;
  L.forEach((s) => { const k = state(s); if (k === "miss") miss++; else if (k === "keep") keep++; });
  return { tot, ar: L.length, miss, keep, done: L.length - miss - keep };
}
function totals() {
  let tot = 0, miss = 0, keep = 0, ok = 0;
  Object.keys(INV.pages).forEach((p) => { const s = pageStats(p); tot += s.tot; miss += s.miss; keep += s.keep; ok++; });
  const uiTot = tot - keep; /* النصوص التي يجب ترجمتها = كل المرصود ناقص ما يبقى بلغته الأصلية */
  return { tot, miss, keep, pct: uiTot > 0 ? Math.round(((uiTot - miss) / uiTot) * 1000) / 10 : 100, pages: ok };
}
const pageLabel = (p) => (INV.labels && INV.labels[p]) || (p ? "/" + p : "الرئيسية");

/* ---------- الواجهة ---------- */
const TABS = [["overview", "📊", "نظرة عامة"], ["pages", "📄", "الصفحات والاعتماد"], ["strings", "🔤", "مراجعة النصوص"], ["missing", "⚠️", "غير المترجم"], ["preview", "👁", "معاينة باللغتين"], ["hist", "🕘", "النسخ السابقة"]];
function dirty() { const c = DB.i18n || {}; return canon({ enabled: c.enabled !== false, over: c.over || {}, keep: c.keep || {}, approved: c.approved || {} }) !== canon(DRAFT); }
function bar(pct) { return `<div class="bar"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`; }
function saveBar() {
  return `<div class="row"><button class="btn" id="ia-save">حفظ</button><button class="btn g" id="ia-cancel">إلغاء التغييرات</button><span class="mut" id="ia-st">${dirty() ? "⚠️ لديك تغييرات غير محفوظة" : "لا تغييرات"}</span></div>`;
}
function bindSave() {
  const b = $("#ia-save", M), c = $("#ia-cancel", M);
  if (b) b.onclick = async () => {
    b.disabled = true;
    try {
      /* لا اعتماد لصفحة لها نصوص غير مترجمة */
      const bad = Object.keys(DRAFT.approved).filter((p) => pageStats(p).miss > 0);
      if (bad.length) { toast("لا يمكن اعتماد صفحة فيها نصوص غير مترجمة: " + bad[0]); b.disabled = false; return; }
      const val = clone(DRAFT);
      await commit(val);
      toast("تم الحفظ وتأكّدنا منه على الخادم ✓ (الإصدار " + DB.rev + ")");
      await paint();
    } catch (e) { console.error(e); toast(srvMsg(e)); b.disabled = false; }
  };
  if (c) c.onclick = async () => { const x = DB.i18n || {}; DRAFT = { enabled: x.enabled !== false, over: clone(x.over || {}), keep: clone(x.keep || {}), approved: clone(x.approved || {}) }; toast("أُلغيت التغييرات غير المحفوظة"); await paint(); };
}
function touch() { const s = $("#ia-st", M); if (s) s.textContent = dirty() ? "⚠️ لديك تغييرات غير محفوظة" : "لا تغييرات"; }

function pOverview() {
  const t = totals(), on = DRAFT.enabled;
  const ap = Object.keys(DRAFT.approved).length;
  return `<div class="card"><h3>إدارة اللغات والترجمات</h3>
  <p class="mut">العربية هي اللغة الافتراضية دائمًا ولا تتغير تلقائيًا. الإنجليزية لغة إضافية يختارها الزائر بالزر في القائمة. أسماء المنتجات والملفات ومحتوى الألعاب والاختبارات والدروس تبقى بلغتها الأصلية ولا تُترجم آليًا.</p>
  <label class="sw"><input type="checkbox" id="ia-en" ${on ? "checked" : ""}> إظهار زر تغيير اللغة (العربية / English) في القائمة</label>
  <h4>اكتمال ترجمة الواجهة (فعلي)</h4>${bar(t.pct)}
  <p><b>${t.pct}%</b> — <span class="no">${t.miss}</span> نصًّا غير مترجم، <span>${t.keep}</span> نصًّا معلَّمًا «يبقى بلغته الأصلية»، عبر ${t.pages} صفحة مفحوصة.</p>
  <p class="mut">المحسوب هنا هو النصوص الظاهرة فعلًا في الصفحات عند الفحص (ثابتة وديناميكية). ما تعلّمه «يبقى بلغته الأصلية» يخرج من المقام لأنه محتوى لا واجهة.</p>
  <p>الصفحات المعتمدة: <b>${ap}</b> من ${t.pages}. الصفحات غير المعتمدة تعرض للزائر الإنجليزي إشعارًا صغيرًا: «الترجمة قيد المراجعة».</p>
  <p class="mut">آخر فحص للنصوص: ${esc(INV.built || "—")}</p></div>${saveBar()}`;
}
function pPages() {
  const rows = Object.keys(INV.pages).sort().map((p) => {
    const s = pageStats(p), ok = !!DRAFT.approved[p], can = s.miss === 0;
    const pct = s.ar + (s.tot - s.ar) > 0 && s.tot - s.keep > 0 ? Math.round(((s.tot - s.keep - s.miss) / (s.tot - s.keep)) * 100) : 100;
    return `<div class="li"><div class="row"><b>${esc(pageLabel(p))}</b><span class="mut" dir="ltr">/${esc(p)}</span></div>${bar(pct)}
    <div class="row"><span class="mut">${pct}% — غير مترجم: <b class="${s.miss ? "no" : "ok"}">${s.miss}</b> • يبقى بالأصل: ${s.keep}</span>
    <label class="sw" style="flex:0 0 auto"><input type="checkbox" data-ap="${esc(p)}" ${ok ? "checked" : ""} ${can || ok ? "" : "disabled"}> ترجمة معتمدة</label>
    ${can ? "" : `<button class="btn g mini" data-go="${esc(p)}">أكمل الناقص</button>`}</div></div>`;
  }).join("");
  return `<div class="card"><h3>الصفحات والاعتماد</h3><p class="mut">لا يمكن اعتماد صفحة قبل أن يصبح كل نص مرصود فيها إمّا مترجمًا أو معلَّمًا «يبقى بلغته الأصلية». صفحة اعتُمدت ثم ظهر فيها نص جديد غير مترجم يعود إشعار المراجعة تلقائيًا عند الحفظ التالي.</p>${rows}</div>${saveBar()}`;
}
function pStrings() {
  const all = Object.keys(DICT).filter((k) => !FILTER || k.includes(FILTER) || (tr(k) || "").toLowerCase().includes(FILTER.toLowerCase())).slice(0, 80);
  return `<div class="card"><h3>مراجعة النصوص العربية والإنجليزية</h3><p class="mut">تعديلك يُحفظ كتجاوز على القاموس الأساسي ولا يغيّر الملفات. اترك الحقل كما هو لإبقاء الترجمة الأساسية. أول 80 نتيجة.</p>
  <input type="text" id="ia-f" placeholder="ابحث بالعربية أو الإنجليزية" value="${esc(FILTER)}">
  ${all.map((k) => `<div class="li"><div class="pair"><div class="ar">${esc(k)}</div><div><input type="text" class="en" dir="ltr" data-k="${esc(k)}" value="${esc(tr(k) || "")}">${DRAFT.over[k] !== undefined ? '<span class="mut">معدَّل من الإدارة <button class="btn g mini" data-rs="' + esc(k) + '">إرجاع للأساسي</button></span>' : ""}</div></div></div>`).join("") || '<p class="mut">لا نتائج.</p>'}</div>${saveBar()}`;
}
function pMissing() {
  const seen = new Map();
  Object.keys(INV.pages).forEach((p) => (INV.pages[p].ar || []).forEach((s) => { if (state(s) === "miss") { if (!seen.has(s)) seen.set(s, []); seen.get(s).push(p); } }));
  const arr = [...seen.entries()].sort((a, b) => b[1].length - a[1].length);
  return `<div class="card"><h3>النصوص غير المترجمة (${arr.length})</h3><p class="mut">اكتب الترجمة، أو اضغط «يبقى بلغته الأصلية» إن كان النص محتوى (اسم ملف أو لعبة أو درس) لا واجهة. لا تُنشأ ترجمة لمحتوى تعليمي دون مراجعتك.</p>
  ${arr.slice(0, 100).map(([s, ps]) => `<div class="li"><div class="pair"><div class="ar">${esc(s)}<div class="mut">في ${ps.length} صفحة</div></div><div><input type="text" class="en" dir="ltr" data-m="${esc(s)}" placeholder="English translation"><div class="row"><button class="btn g mini" data-kp="${esc(s)}">يبقى بلغته الأصلية</button></div></div></div></div>`).join("") || '<p class="ok">لا نصوص ناقصة ✓</p>'}
  ${arr.length > 100 ? '<p class="mut">عُرض أول 100 فقط؛ أكمل ثم ارجع للباقي.</p>' : ""}</div>${saveBar()}`;
}
function pPreview() {
  const opts = Object.keys(INV.pages).sort().map((p) => `<option value="${esc(p)}">${esc(pageLabel(p))}</option>`).join("");
  return `<div class="card"><h3>معاينة الصفحة باللغتين</h3><p class="mut">المعاينة تطبّق مسودتك الحالية (قبل الحفظ) دون أن تحفظ شيئًا.</p>
  <select id="ia-pg">${opts}</select><div class="pvs"><div><b>العربية (RTL)</b><iframe class="pv" id="ia-pa" title="Arabic preview"></iframe></div><div><b>English (LTR)</b><iframe class="pv" id="ia-pe" title="English preview"></iframe></div></div></div>`;
}
function pHist() {
  const h = ((DB.hist || {}).i18n) || [];
  return `<div class="card"><h3>النسخ السابقة</h3><p class="mut">عند كل حفظ تُحفظ النسخة السابقة (حتى 5). الاستعادة تحمّلها في المسودة لتراجعها ثم تحفظها.</p>${h.length ? h.map((x, i) => `<div class="row"><span class="mut">إصدار ${x.rev} — ${esc(fmt(x.t))}</span><button class="btn g mini" data-h="${i}">استعادة للمراجعة</button></div>`).join("") : '<p class="mut">لا نسخ سابقة بعد.</p>'}</div>${saveBar()}`;
}
const PANES = { overview: pOverview, pages: pPages, strings: pStrings, missing: pMissing, preview: pPreview, hist: pHist };

function wire() {
  bindSave();
  const en = $("#ia-en", M); if (en) en.onchange = () => { DRAFT.enabled = en.checked; touch(); };
  $$("[data-ap]", M).forEach((c) => (c.onchange = () => { if (c.checked) DRAFT.approved[c.dataset.ap] = Number(DB.rev) || 0; else delete DRAFT.approved[c.dataset.ap]; touch(); }));
  $$("[data-go]", M).forEach((b) => (b.onclick = () => { TAB = "missing"; paint(); }));
  const f = $("#ia-f", M); if (f) f.oninput = () => { FILTER = f.value; clearTimeout(f._t); f._t = setTimeout(paint, 250); };
  $$("[data-k]", M).forEach((i) => (i.onchange = () => { const k = i.dataset.k, v = i.value.trim(); if (!v) { toast("الترجمة لا يمكن أن تكون فارغة"); i.value = tr(k) || ""; return; } if (AR.test(v)) { toast("الترجمة الإنجليزية لا يجوز أن تحتوي حروفًا عربية"); i.value = tr(k) || ""; return; } if (v === DICT[k]) delete DRAFT.over[k]; else DRAFT.over[k] = v; touch(); }));
  $$("[data-rs]", M).forEach((b) => (b.onclick = () => { delete DRAFT.over[b.dataset.rs]; paint(); }));
  $$("[data-m]", M).forEach((i) => (i.onchange = () => { const k = i.dataset.m, v = i.value.trim(); if (!v) return; if (AR.test(v)) { toast("الترجمة الإنجليزية لا يجوز أن تحتوي حروفًا عربية"); i.value = ""; return; } DRAFT.over[k] = v; delete DRAFT.keep[k]; touch(); toast("أُضيفت للمسودة. اضغط حفظ"); }));
  $$("[data-kp]", M).forEach((b) => (b.onclick = () => { DRAFT.keep[b.dataset.kp] = 1; touch(); paint(); }));
  $$("[data-h]", M).forEach((b) => (b.onclick = () => { const x = (((DB.hist || {}).i18n) || [])[Number(b.dataset.h)]; if (!x) return; const v = x.v || {}; DRAFT = { enabled: v.enabled !== false, over: clone(v.over || {}), keep: clone(v.keep || {}), approved: clone(v.approved || {}) }; toast("حُمّلت النسخة في المسودة. راجعها ثم اضغط حفظ"); TAB = "overview"; paint(); }));
  const pg = $("#ia-pg", M);
  if (pg) {
    const go = () => {
      const u = BASE + pg.value, a = $("#ia-pa", M), e = $("#ia-pe", M);
      const send = (fr, lang) => { fr.onload = () => { const post = () => { try { fr.contentWindow.postMessage({ zl: "lang", lang, over: lang === "en" ? DRAFT.over : undefined }, location.origin); } catch (x) { /* */ } }; post(); setTimeout(post, 700); setTimeout(post, 1800); }; fr.src = u + (u.includes("?") ? "&" : "?") + "lang=" + lang + "&zlprev=1"; };
      send(a, "ar"); send(e, "en");
    };
    pg.onchange = go; go();
  }
}
async function paint() {
  const sy = window.scrollY;
  $$("[data-t]", M).forEach((b) => b.classList.toggle("on", b.dataset.t === TAB));
  try { $("#ia-body", M).innerHTML = PANES[TAB](); wire(); } catch (e) { console.error(e); $("#ia-body", M).innerHTML = '<div class="err">تعذّر عرض هذا القسم. حدّث الصفحة وحاول مرة ثانية.</div>'; }
  window.scrollTo(0, sy);
}
async function view(m) {
  M = m;
  m.innerHTML = `<style>${CSS}</style><div class="ia"><button class="chip" onclick="window.__go('more')">→ رجوع</button><h2>إدارة اللغات والترجمات</h2><p class="mut">جارٍ التحميل…</p></div>`;
  try { await load(); } catch (e) { console.error(e); m.innerHTML = `<div class="ia"><button class="chip" onclick="window.__go('more')">→ رجوع</button><div class="err">تعذّر تحميل الترجمات أو الإعدادات. تأكد من الإنترنت وحاول مرة ثانية.</div></div>`; return; }
  m.innerHTML = `<style>${CSS}</style><div class="ia"><button class="chip" onclick="window.__go('more')">→ رجوع</button><h2>إدارة اللغات والترجمات</h2><div class="tabs">${TABS.map(([k, ic, n]) => `<button class="chip" data-t="${k}">${ic} ${n}</button>`).join("")}</div><div id="ia-body"></div></div>`;
  $$("[data-t]", m).forEach((b) => (b.onclick = async () => { TAB = b.dataset.t; await paint(); }));
  await paint();
}
SUB.i18nadm = { title: "إدارة اللغات والترجمات", fn: view };
})();
