/* مكتبة رسومات زاد — للمالك فقط (2026-12-22).
   البيانات: public.icon_lib (الرسومات المعتمدة من مجلدات الموقع نفسه) و public.icon_map (رمز أو قسم ← رسمة).
   الكتابة عبر icon_map_set / icon_map_reset / icon_lib_approve، والخادم يتحقق من صلاحية المالك (is_admin) ويرفض أي رسمة غير معتمدة.
   القائمة الافتراضية للرموز تُقرأ من js/zicons.js نفسه (وضع البيانات فقط) فلا تتكرر.
   المعاينة قبل الاعتماد: الاختيار غير المحفوظ يوضع في sessionStorage (zad-zi-try) ويُفتح إطار لصفحة حقيقية من الموقع. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, sheet, closeSheet, ask, fail, SUB } = Z;
const GRP = [["ui", "رسومات الواجهة (نمط الشريط السفلي)"], ["fn", "رموز وظيفية"], ["owl", "بومة زاد الرسمية"]];
const PAGES = [["index.html", "الرئيسية"], ["games/", "الألعاب"], ["library/", "المكتبة"], ["reports/view.html", "تقرير الطفل"], ["digital/", "المهارات الرقمية"], ["arts/", "الإبداع والفنون"], ["404.html", "أقسام المتجر"], ["projects/", "المشاريع"]];
const CSS = `
.ia{display:grid;gap:12px}.ia .tl{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ia .tl input{flex:1;min-width:160px}
.ia .note{background:#FFF3C4;border-radius:12px;padding:8px 12px;font-size:13px;font-weight:700}
.ia .sl{display:grid;gap:6px}.ia .si{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #E6DCFF;border-radius:14px;padding:8px 10px}
.ia .si .em{font-size:26px;width:40px;text-align:center;flex:none;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
.ia .si .ar{color:#8a7fb0;flex:none}.ia .si img{width:40px;height:40px;object-fit:contain;flex:none}.ia .si .tx{flex:1;min-width:0}.ia .si .tx b{display:block;font-size:14px}.ia .si .tx small{color:#6d6684;font-size:12px}
.ia .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}.ia .gi{position:relative;display:grid;justify-items:center;gap:4px;background:#fff;border:2px solid #EEE8FF;border-radius:14px;padding:8px 4px;font-size:12px;text-align:center}
.ia .gi img{width:52px;height:52px;object-fit:contain}.ia .gi.off{opacity:.45}.ia .gi.off img{filter:grayscale(1)}.ia .gi label{display:flex;align-items:center;gap:4px;font-size:11.5px;cursor:pointer}.ia .gi input{accent-color:#5B34D6}
.ia h3{margin:6px 0 4px;font-size:15px;color:#3b1a8f}
.ip .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px;max-height:38vh;overflow:auto;padding:2px}
.ip .grid button{border:2px solid #EEE8FF;background:#fff;border-radius:12px;padding:6px 2px;display:grid;justify-items:center;gap:2px;font:inherit;font-size:11px;cursor:pointer}.ip .grid button img{width:40px;height:40px;object-fit:contain}
.ip .grid button.on{border-color:#5B34D6;background:#F4EFFF}.ip .grid button:focus-visible{outline:3px solid #FFD34D}
.ip .pv{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.ip .pv>div{background:#fff;border:1px solid #E6DCFF;border-radius:14px;padding:10px;display:grid;gap:8px;justify-items:start;font-size:14px}
.ip .pv b{font-size:12px;color:#6d6684}.ip .pv .bt{display:inline-flex;align-items:center;gap:6px;background:#5B34D6;color:#fff;border-radius:12px;padding:6px 12px;font-weight:700}
.ip .pv img.s{width:1.3em;height:1.3em;vertical-align:-.3em}.ip .pv img.t{width:56px;height:56px;object-fit:contain;filter:drop-shadow(0 4px 6px #5b34d633)}.ip .pv h4{margin:0;font-size:18px;display:flex;gap:6px;align-items:center}.ip .pv h4 img{width:26px;height:26px}
.ip .fr{border:6px solid #2a1a52;border-radius:20px;overflow:hidden;height:min(60vh,560px);margin-top:8px;background:#f6f3ff}.ip .fr iframe{width:100%;height:100%;border:0;display:block}
.ip .row{flex-wrap:wrap}.ip select{width:auto;flex:1}`;

let LIB = {}, ROWS = [], OVR = { m: {}, off: [] }, DATA = null, view = "slots", q = "";
const src = (k) => LIB[k] ? "../" + LIB[k].path : "";
const nm = (k) => (LIB[k] && LIB[k].name) || k;
function loadData() {
  if (window.ZI_DATA) return Promise.resolve(window.ZI_DATA);
  /* إن كانت الرسومات الموحّدة تعمل في اللوحة نفسها فالبيانات جاهزة */
  if (window.ZI && window.ZI.ready) { const L = {}; Object.keys(window.ZI.LIB).forEach((k) => { if (k.indexOf("cp:") !== 0) L[k] = window.ZI.LIB[k]; }); return Promise.resolve(window.ZI_DATA = { LIB: L, MAP: window.ZI.MAP, SEC: window.ZI.SEC.map((x) => [x[0], x[2], x[3]]), BASE: window.ZI.BASE }); }
  return new Promise((res, rej) => { window.ZI_DATA_ONLY = 1; const s = document.createElement("script"); s.src = "../js/zicons.js?v=9"; s.onload = () => { window.ZI_DATA_ONLY = 0; window.ZI_DATA ? res(window.ZI_DATA) : rej(new Error("zicons")); }; s.onerror = rej; document.head.appendChild(s); });
}
/* كل خانة: [المعرّف، الرمز أو اسم القسم، المفتاح الافتراضي، الوصف] */
function slots() {
  const out = DATA.SEC.map(([id, def, label]) => ["sec:" + id, "", def, label]);
  Object.keys(DATA.MAP).forEach((e) => out.push([e, e, DATA.MAP[e], ""]));
  return out;
}
const cur = (s) => OVR.m[s[0]] || s[2];
const offSet = () => new Set(OVR.off || []);
function clearCache() { try { localStorage.removeItem("zad-zi-ovr"); sessionStorage.removeItem("zad-zi-try"); } catch (e) { /* */ } }

SUB.iconsadm = { title: "مكتبة الرسومات", fn: async (m) => {
  if (!$("#ia-css")) { const s = document.createElement("style"); s.id = "ia-css"; s.textContent = CSS; document.head.appendChild(s); }
  m.innerHTML = `<p class="mut">جارٍ التحميل…</p>`;
  try { sessionStorage.removeItem("zad-zi-try"); } catch (e) { /* */ }
  let r1, r2;
  try { [DATA, r1, r2] = await Promise.all([loadData(), sb.from("icon_lib").select("key,path,name,grp,approved,sort").order("sort"), sb.rpc("icon_overrides")]); }
  catch (e) { console.error(e); m.innerHTML = `<p class="mut">تعذّر تحميل مكتبة الرسومات. تأكد من الإنترنت ثم حاول مرة ثانية.</p>`; return; }
  if (r1.error || r2.error) { m.innerHTML = `<p class="mut">تعذّر تحميل مكتبة الرسومات. هذا القسم للمالك فقط.</p>`; return; }
  ROWS = r1.data || []; LIB = {}; ROWS.forEach((x) => { LIB[x.key] = x; }); OVR = r2.data || { m: {}, off: [] };
  draw(m);
}};

function draw(m) {
  const off = offSet(), ch = Object.keys(OVR.m || {}).length;
  m.innerHTML = `<div class="ia">
    <div class="note">الرسومات الموحّدة تظهر للزوار بعد النشر فقط. قبل ذلك تراها أنت بفتح الموقع بإضافة ?zi=1 للرابط.</div>
    <div class="chips"><button class="chip ${view === "slots" ? "on" : ""}" data-v="slots">الرموز والأقسام${ch ? ` (${ch} معدّل)` : ""}</button><button class="chip ${view === "lib" ? "on" : ""}" data-v="lib">الرسومات المعتمدة (${ROWS.filter((x) => x.approved).length} من ${ROWS.length})</button></div>
    ${view === "slots" ? slotsHTML(off) : libHTML()}
  </div>`;
  $$("[data-v]", m).forEach((b) => b.onclick = () => { view = b.dataset.v; draw(m); });
  if (view === "slots") {
    const qi = $("#ia-q", m); qi.oninput = () => { q = qi.value.trim(); $("#ia-sl", m).innerHTML = listHTML(off); bindList(m); }; bindList(m);
  } else {
    $$("[data-ap]", m).forEach((c) => c.onchange = async () => {
      const k = c.dataset.ap, on = c.checked;
      if (!on && !(await ask(`إلغاء اعتماد رسمة «${nm(k)}»؟ تعود الرموز المرتبطة بها كما كانت إلى أن تعتمدها من جديد.`, "إلغاء الاعتماد"))) { c.checked = true; return; }
      const { data, error } = await sb.rpc("icon_lib_approve", { p_key: k, p_on: on });
      if (error) { c.checked = !on; return fail(error); }
      OVR = data; LIB[k].approved = on; clearCache(); toast(on ? "اعتُمدت الرسمة ✓" : "أُلغي اعتماد الرسمة"); draw(m);
    });
  }
}
function slotsHTML(off) {
  return `<div class="tl"><input type="search" id="ia-q" placeholder="ابحث باسم الرسمة أو الرمز" value="${esc(q)}" aria-label="بحث في الرموز"></div><div class="sl" id="ia-sl">${listHTML(off)}</div>`;
}
function listHTML(off) {
  const all = slots().filter((s) => !q || s[1].includes(q) || s[3].includes(q) || nm(cur(s)).includes(q) || nm(s[2]).includes(q));
  if (!all.length) return `<p class="mut">لا نتائج.</p>`;
  const row = (s) => { const k = cur(s), ed = !!OVR.m[s[0]], dis = off.has(k);
    return `<div class="si"><span class="em" data-zi-skip aria-hidden="true">${s[1] ? esc(s[1]) : "▦"}</span><span class="ar" aria-hidden="true">←</span>${dis ? `<span class="em" data-zi-skip title="غير معتمدة">${esc(s[1])}</span>` : `<img src="${esc(src(k))}" alt="" width="40" height="40" loading="lazy">`}
    <div class="tx"><b>${esc(s[3] || nm(k))}</b><small>${dis ? "الرسمة غير معتمدة، فيبقى الرمز" : esc(nm(k))}${ed ? ` · <span class="tag new">معدّل</span>` : ""}</small></div>
    <button class="btn sm g" data-s="${esc(s[0])}">تغيير</button></div>`; };
  const secs = all.filter((s) => s[0].startsWith("sec:")), ems = all.filter((s) => !s[0].startsWith("sec:"));
  return (secs.length ? `<h3>أقسام لها رسمة خاصة</h3>${secs.map(row).join("")}` : "") + (ems.length ? `<h3>الرموز في صفحات الموقع (${ems.length})</h3>${ems.map(row).join("")}` : "");
}
function bindList(m) { $$("[data-s]", m).forEach((b) => b.onclick = () => pickSheet(m, slots().find((s) => s[0] === b.dataset.s))); }
function libHTML() {
  return GRP.map(([g, t]) => { const xs = ROWS.filter((x) => x.grp === g); if (!xs.length) return "";
    return `<h3>${t}</h3><div class="grid">${xs.map((x) => `<div class="gi ${x.approved ? "" : "off"}"><img src="${esc(src(x.key))}" alt="${esc(x.name)}" width="52" height="52" loading="lazy"><span>${esc(x.name)}</span>
      ${x.key === "owl" ? `<small class="mut">ثابتة</small>` : `<label><input type="checkbox" data-ap="${esc(x.key)}" ${x.approved ? "checked" : ""}> معتمدة</label>`}</div>`).join("")}</div>`; }).join("") +
    `<p class="mut" style="font-size:12.5px">كل الرسومات هنا من ملفات زاد نفسها (images/ill و images/zad و images/owl). لا تُضاف رسومات من الإنترنت.</p>`;
}

function pickSheet(m, s) {
  if (!s) return;
  const was = cur(s), ed = !!OVR.m[s[0]];
  let sel = was;
  const sh = sheet(`<div class="ip"><h2 data-zi-skip>${s[1] ? `رسمة الرمز ${esc(s[1])}` : esc(s[3])}</h2>
    <p class="mut" style="margin:0 0 6px;font-size:13px">الحالية: ${esc(nm(was))}${ed ? ` (الأصل: ${esc(nm(s[2]))})` : ""}. اختر رسمة معتمدة ثم عاين قبل الاعتماد.</p>
    <div class="grid" role="listbox" aria-label="الرسومات المعتمدة">${ROWS.filter((x) => x.approved).map((x) => `<button type="button" role="option" data-k="${esc(x.key)}" class="${x.key === sel ? "on" : ""}" aria-selected="${x.key === sel}"><img src="${esc(src(x.key))}" alt="" width="40" height="40" loading="lazy">${esc(x.name)}</button>`).join("")}</div>
    <div class="pv" id="ip-pv"></div>
    <div class="row"><select id="ip-pg" aria-label="صفحة المعاينة">${PAGES.map(([u, n]) => `<option value="${u}">${n}</option>`).join("")}</select><button class="btn sm g" id="ip-try">معاينة في صفحة</button></div>
    <div id="ip-fr"></div>
    <div class="row" style="margin-top:12px"><button class="btn ok" id="ip-ok">اعتماد</button>${ed ? `<button class="btn g" id="ip-rs">إرجاع للأصل</button>` : ""}<button class="btn g" id="ip-x">إلغاء</button></div></div>`);
  const pv = () => { const i = src(sel), o = src(was);
    $("#ip-pv", sh).innerHTML = `<div><b>قبل</b><span>نص فيه <img class="s" src="${esc(o)}" alt=""> رسمة</span><span class="bt"><img class="s" src="${esc(o)}" alt="">زر</span><img class="t" src="${esc(o)}" alt=""></div>
      <div><b>بعد: ${esc(nm(sel))}</b><span>نص فيه <img class="s" src="${esc(i)}" alt=""> رسمة</span><span class="bt"><img class="s" src="${esc(i)}" alt="">زر</span><h4><img src="${esc(i)}" alt="">عنوان</h4><img class="t" src="${esc(i)}" alt="${esc(nm(sel))}"></div>`; };
  pv();
  $$(".grid button", sh).forEach((b) => b.onclick = () => { sel = b.dataset.k; $$(".grid button", sh).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); }); pv(); });
  const done = () => { try { sessionStorage.removeItem("zad-zi-try"); } catch (e) { /* */ } closeSheet(); };
  $("#ip-x", sh).onclick = done;
  $("#ip-try", sh).onclick = () => {
    try { sessionStorage.setItem("zad-zi-try", JSON.stringify({ m: { ...(OVR.m || {}), [s[0]]: sel }, off: OVR.off || [] })); localStorage.removeItem("zad-zi-ovr"); } catch (e) { /* */ }
    $("#ip-fr", sh).innerHTML = `<div class="fr"><iframe title="معاينة الصفحة" src="../${$("#ip-pg", sh).value}?zprev=${Date.now()}"></iframe></div><p class="mut" data-zi-skip style="font-size:12px">المعاينة لك وحدك ولم يُحفظ شيء بعد. ${s[1] ? `ابحث في الصفحة عن الرمز ${esc(s[1])}.` : ""}</p>`;
  };
  $("#ip-ok", sh).onclick = async (e) => {
    if (sel === was) { done(); return; }
    e.target.disabled = true;
    const { data, error } = sel === s[2] ? await sb.rpc("icon_map_reset", { p_slot: s[0] }) : await sb.rpc("icon_map_set", { p_slot: s[0], p_key: sel });
    e.target.disabled = false; if (error) return fail(error);
    OVR = data; clearCache(); done(); toast("اعتُمدت الرسمة ✓"); draw(m);
  };
  const rs = $("#ip-rs", sh); if (rs) rs.onclick = async () => {
    const { data, error } = await sb.rpc("icon_map_reset", { p_slot: s[0] }); if (error) return fail(error);
    OVR = data; clearCache(); done(); toast("رجعت الرسمة الأصلية ✓"); draw(m);
  };
}
})();
