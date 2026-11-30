/* مركز إعدادات الموقع — للمالك فقط.
   التخزين: store_settings.site_content (جدول الإعدادات الموجود، قراءة عامة، كتابة للمدير فقط) وعليه حارس تحقق في الخادم
   (يرفض الصف الخامس، المفاتيح السرية، الروابط الخارجية، والكتابة فوق نسخة أحدث). لا تُعرض رسالة نجاح قبل إعادة قراءة القيمة من الخادم ومطابقتها.
   كل مجموعة: حفظ، إلغاء، معاينة (إطار حيّ لا يحفظ شيئًا)، ورجوع إلى آخر 5 نسخ سابقة. القيمة الفارغة = الإعداد الحالي دون تغيير. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, SUB } = Z;
const BASE = location.pathname.replace(/manage\/.*$/, "");
const GROUPS = [["general", "⚙️", "عام"], ["visual", "🎨", "الهوية البصرية"], ["home", "🏠", "الصفحة الرئيسية"], ["nav", "🧭", "التنقل"], ["edu", "🎓", "الصفوف والمواد"], ["notices", "🔔", "الإشعارات"], ["privacy", "🔒", "الخصوصية والأمان"], ["perf", "⚡", "الأداء"], ["hist", "🕘", "النسخ السابقة"]];
const GN = Object.fromEntries(GROUPS.map((g) => [g[0], g[2]]));
const SAVEABLE = ["general", "visual", "home", "nav", "edu", "notices", "perf"];
const DEF = { name: "منصة زاد التعليمية", short: "زاد التعليمية", pri: "#5427D5" };
const SOC = [["wa.me", "واتساب"], ["instagram.com", "إنستغرام"], ["x.com", "إكس"], ["tiktok.com", "تيك توك"], ["youtube.com", "يوتيوب"], ["facebook.com", "فيسبوك"], ["snapchat.com", "سناب شات"], ["t.me", "تيليجرام"]];
const SOCH = { "wa.me": 1, "api.whatsapp.com": 1, "instagram.com": 1, "www.instagram.com": 1, "x.com": 1, "twitter.com": 1, "www.tiktok.com": 1, "tiktok.com": 1, "youtube.com": 1, "www.youtube.com": 1, "youtu.be": 1, "facebook.com": 1, "www.facebook.com": 1, "snapchat.com": 1, "www.snapchat.com": 1, "t.me": 1 };
const NAV0 = [{ id: "home", label: "الرئيسية", href: "/zad-store/", lock: 1 }, { id: "free", label: "الألعاب", href: "/zad-store/free/", lock: 1 }, { id: "library", label: "المكتبة", href: "/zad-store/library/", lock: 1 }, { id: "learning-files", label: "الملفات", href: "/zad-store/learning-files/", lock: 1 }, { id: "grades", label: "الصفوف", href: "/zad-store/grades/" }, { id: "tests", label: "الاختبارات", href: "/zad-store/tests/" }, { id: "learn", label: "تعلّم والعب", href: "/zad-store/learn/" }];
const SEC0 = [["find", "البحث في زاد"], ["recent", "تابع من حيث توقفت"], ["quick", "وصول سريع (يظهر إن أضفت روابط)"], ["grades", "اختر صفك الدراسي"], ["subjects", "المواد التعليمية"], ["recs", "مقترحات تعليمية لك"], ["sections", "أقسام زاد التعليمية"], ["next", "أنشطة مقترحة لطفلك"], ["featured", "محتوى مميز (يظهر إن أضفت بطاقات)"], ["why", "لماذا زاد؟"]];
const FONTS = [["", "Cairo (الحالي)"], ["amiri", "أميري (نسخ تقليدي)"], ["system", "خط الجهاز"]];
const OPTS = { btn: [["", "الحالي"], ["pill", "كبسولة"], ["round", "مدوّر"], ["square", "شبه مربع"]], card: [["", "الحالي (ناعم)"], ["flat", "مسطّح بإطار"], ["raised", "بارز"], ["square", "زوايا حادة"]], bg: [["", "الحالي"], ["white", "أبيض"], ["lav", "بنفسجي فاتح"], ["sand", "رملي"]], space: [["", "الحالي"], ["compact", "مضغوط"], ["relaxed", "مريح"]] };
let CUR = null, M, ASSETS = { pages: [], logos: [], icons: [], heroes: [], subjects: [] }, DB = {}, DRAFT = {}, TAB = "general", LOADED = false;
const prune = (o) => { if (Array.isArray(o)) return o.length ? o : undefined; if (o && typeof o === "object") { const r = {}; Object.keys(o).forEach((k) => { const v = prune(o[k]); if (v !== undefined) r[k] = v; }); return Object.keys(r).length ? r : undefined; } return o === "" || o === null ? undefined : o; };
const clone = (x) => JSON.parse(JSON.stringify(x === undefined ? null : x));
const canon = (x) => JSON.stringify(x, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, key) => ((o[key] = v[key]), o), {}) : v));
const hex = (x) => /^#[0-9a-f]{6}$/i.test(x || "");
function lum(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0); }
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const pageSet = () => new Set(ASSETS.pages.map((p) => "/zad-store/" + p.p));
const pageName = (h) => { const p = ASSETS.pages.find((x) => "/zad-store/" + x.p === h); return p ? p.t : h; };
const pageOpts = (sel) => `<option value="">— اختر صفحة موجودة —</option>${ASSETS.pages.map((p) => `<option value="/zad-store/${esc(p.p)}"${"/zad-store/" + p.p === sel ? " selected" : ""}>${esc(p.t)} (${esc("/" + p.p)})</option>`).join("")}`;
const fmt = (t) => (t ? new Date(t).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" }) : "—");
const CSS = `.sa *{box-sizing:border-box}.sa .tabs{display:flex;gap:6px;overflow:auto;padding:4px 0 8px}.sa .row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;align-items:center}.sa .row>*{flex:1 1 auto}.sa .row .btn{width:auto;min-width:120px}.sa input[type=text],.sa input[type=number],.sa select,.sa textarea{width:100%;padding:10px;border:1.5px solid #e4d9ff;border-radius:12px;font:inherit}.sa input[type=color]{width:54px;height:44px;padding:2px;border:1.5px solid #e4d9ff;border-radius:10px}.sa .li{background:#faf7ff;border:1px solid #e4d9ff;border-radius:14px;padding:10px;margin:8px 0}.sa .mut{color:#6b5b95;font-size:13px;line-height:1.7}.sa .ok{color:#0a6b3a;font-weight:700}.sa .no{color:#b3261e;font-weight:700}.sa .mini{width:auto!important;min-width:0!important;padding:6px 12px!important;font-size:14px!important;flex:0 0 auto}.sa .th{display:flex;gap:10px;flex-wrap:wrap}.sa .th label{border:2px solid #e4d9ff;border-radius:14px;padding:6px;text-align:center;font-size:12px;cursor:pointer;background:#fff}.sa .th input:checked+span,.sa .th label:has(input:checked){border-color:#5B2FC9;background:#efe7ff}.sa .th img{display:block;max-height:70px;max-width:130px;margin:0 auto 4px}.sa table{width:100%;border-collapse:collapse;font-size:13px}.sa td,.sa th{padding:6px;border-bottom:1px solid #efe9fb;text-align:start}.sa .err{background:#fde5e5;color:#8a1c1c;border-radius:12px;padding:10px;margin:8px 0;line-height:1.8}.sa .pv{width:100%;border:1px solid #cdbdf5;border-radius:12px;background:#fff}.sa .sw{display:flex;align-items:center;gap:8px;margin:8px 0;font-weight:700}.sa .sw input{width:20px;height:20px}`;

/* ---------- الخادم ---------- */
async function readDB() { const r = await sb.from("store_settings").select("site_content").eq("id", 1).maybeSingle(); if (r.error) throw r.error; return r.data && r.data.site_content && typeof r.data.site_content === "object" ? r.data.site_content : {}; }
async function load() {
  const [a, d] = await Promise.all([fetch("site-assets.json?v=1", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : null)).catch(() => null), readDB()]);
  if (a) ASSETS = a; DB = d; DRAFT = {}; SAVEABLE.forEach((g) => (DRAFT[g] = clone(DB[g] || {}))); LOADED = true;
}
const SERVERMSG = [[/stale revision/, "عُدّلت الإعدادات من مكان آخر قبل حفظك. أعد التحميل ثم كرّر التغيير."], [/grade not allowed/, "الخادم يرفض أي صف غير الأول إلى الرابع."], [/secret-like/, "الخادم يرفض أي مفتاح سرّي داخل إعدادات الموقع العامة."], [/href must stay/, "الخادم يرفض الروابط خارج الموقع في القوائم."], [/script content/, "الخادم يرفض أي نص برمجي داخل الإعدادات."], [/too large/, "حجم الإعدادات أكبر من المسموح."], [/key not allowed/, "الخادم يرفض هذا الحقل."]];
function srvMsg(e) { const t = (e && (e.message || e.details)) || ""; const m = SERVERMSG.find((x) => x[0].test(t)); return m ? m[1] : "رفض الخادم الحفظ: " + t.slice(0, 120); }
async function commit(mut, expect) {
  const fresh = await readDB(), rev = Number(fresh.rev) || 0;
  const next = mut(clone(fresh)); next.rev = rev + 1; next.at = new Date().toISOString();
  let q = sb.from("store_settings").update({ site_content: next }).eq("id", 1);
  q = fresh.rev === undefined ? q.is("site_content->>rev", null) : q.eq("site_content->>rev", String(fresh.rev));
  const r = await q.select("site_content");
  if (r.error) throw r.error;
  if (!r.data || !r.data.length) { const e = new Error("stale revision"); throw e; }
  const back = await readDB();
  if (Number(back.rev) !== next.rev) throw new Error("تعذّر التأكد من حفظ الإعدادات على الخادم");
  for (const [g, v] of Object.entries(expect || {})) if (canon(back[g]) !== canon(v)) throw new Error("القيمة المحفوظة تختلف عمّا أُرسل");
  try { localStorage.removeItem("zsite-v1"); } catch (e) { /* */ }
  DB = back; return back;
}
async function saveGroup(g, val) {
  const empty = !val || !Object.keys(val).length;
  await commit((c) => {
    const old = c[g]; const h = c.hist && typeof c.hist === "object" ? c.hist : {};
    if (old !== undefined) h[g] = [{ rev: Number(c.rev) || 0, t: new Date().toISOString(), v: old }].concat(h[g] || []).slice(0, 5);
    c.hist = h; c[g] = empty ? {} : val; return c;
  }, { [g]: empty ? {} : val });
}

/* ---------- فحص الروابط ---------- */
async function checkLinks(hrefs) {
  const set = pageSet(), out = [];
  for (const h of [...new Set(hrefs)]) {
    let st = "", ok = false, why = "";
    if (!set.has(h)) why = "ليست من صفحات الموقع الموجودة";
    else { try { const r = await fetch(h, { method: "HEAD", cache: "no-store" }); st = r.status; ok = r.ok; if (!ok) why = "الصفحة لا تفتح (" + r.status + ")"; } catch (e) { why = "تعذّر فحص الصفحة"; } }
    out.push({ h, ok, why });
  }
  return out;
}
const linkTable = (res) => `<table><thead><tr><th>الوجهة</th><th>النتيجة</th></tr></thead><tbody>${res.map((r) => `<tr><td dir="ltr">${esc(r.h)}</td><td class="${r.ok ? "ok" : "no"}">${r.ok ? "✓ موجودة وتفتح" : "✗ " + esc(r.why)}</td></tr>`).join("")}</tbody></table>`;

/* ---------- التحقق لكل مجموعة ---------- */
function linksOf(g, v) {
  if (g === "nav") return (v.items || []).filter((i) => i.show !== false).map((i) => i.href);
  if (g === "home") return [...(v.quick || []), ...(v.featured || [])].map((i) => i.href);
  return [];
}
function validate(g, v) {
  const e = [];
  const len = (s, n, name) => { if (s && String(s).length > n) e.push(name + " أطول من " + n + " حرفًا"); };
  if (g === "general") {
    len(v.name, 80, "الاسم"); len(v.short, 40, "الاسم المختصر"); len(v.desc, 300, "الوصف"); len(v.copy, 200, "حقوق النشر");
    (v.social || []).forEach((s, i) => { try { const u = new URL(s.url); if (u.protocol !== "https:" || !SOCH[u.hostname]) throw 0; } catch (x) { e.push("رابط التواصل رقم " + (i + 1) + " غير معتمد (https ومن المنصات المعتمدة فقط)"); } if (!s.label) e.push("اسم رابط التواصل رقم " + (i + 1) + " ناقص"); });
  }
  if (g === "visual") {
    if (v.primary && !hex(v.primary)) e.push("اللون الأساسي غير صالح");
    if (v.primary && hex(v.primary) && contrast(v.primary, "#ffffff") < 4.5) e.push("اللون الأساسي لا يحقق تباينًا كافيًا مع النص الأبيض (الحد 4.5)، اختر لونًا أغمق");
    ["a1", "a2"].forEach((k) => { if (v[k] && !hex(v[k])) e.push("لون مكمّل غير صالح"); });
  }
  if (g === "home") {
    len(v.title, 90, "العنوان"); len(v.sub, 300, "الوصف الرئيسي"); len(v.lead, 120, "السطر الثاني");
    const set = pageSet(); [...(v.quick || []), ...(v.featured || [])].forEach((i) => { if (!set.has(i.href)) e.push("وجهة غير موجودة: " + i.href); });
    (v.quick || []).forEach((i) => { if (!i.label) e.push("اسم رابط وصول سريع ناقص"); }); (v.featured || []).forEach((i) => { if (!i.title) e.push("عنوان بطاقة مميزة ناقص"); });
  }
  if (g === "nav") {
    const it = v.items || [], set = pageSet(), seen = {};
    it.forEach((i) => { if (!i.label || !String(i.label).trim()) e.push("اسم رابط ناقص"); if (!set.has(i.href)) e.push("وجهة غير موجودة: " + (i.href || "—")); if (seen[i.href] && i.show !== false && seen[i.href].show !== false) e.push("وجهتان متطابقتان: " + pageName(i.href)); seen[i.href] = i; });
    NAV0.filter((n) => n.lock).forEach((n) => { const x = it.find((i) => i.id === n.id); if (!x || x.href !== n.href) e.push("وجهة «" + n.label + "» ثابتة للفصل بين الألعاب والمكتبة والملفات"); });
    const home = it.find((i) => i.id === "home"); if (!home || home.show === false) e.push("رابط الرئيسية لا يُخفى");
    if (it.filter((i) => i.show !== false).length < 3) e.push("أبقِ ثلاثة روابط ظاهرة على الأقل");
  }
  if (g === "edu") {
    Object.keys(v.grades || {}).forEach((k) => { if (!/^g[1-4]$/.test(k)) e.push("الصف غير مسموح: " + k); });
    if (Object.values(v.grades || {}).length && ["g1", "g2", "g3", "g4"].every((k) => (v.grades[k] || {}).show === false)) e.push("أبقِ صفًّا واحدًا ظاهرًا على الأقل");
  }
  if (g === "notices") { const s = Number(v.secs || 0); if (s && (s < 3 || s > 120)) e.push("مدة العرض من 3 إلى 120 ثانية (أو 0 حتى يغلقه الزائر)"); }
  if (g === "perf") { const c = Number(v.cache_min || 5); if (c < 1 || c > 60) e.push("مدة التخزين المؤقت من 1 إلى 60 دقيقة"); }
  return e;
}

/* ---------- المعاينة ---------- */
function preview(g) {
  const pages = [["", "الرئيسية"], ["grade/1/", "الصف الأول"], ["library/", "المكتبة"]];
  const s = Z.sheet(`<div class="sa"><style>${CSS}</style><h2>معاينة: ${esc(GN[g])}</h2><p class="mut">هذه معاينة حيّة بالمسودة الحالية. لا يُحفظ شيء ولا يتغيّر الموقع الفعلي.</p>
  <div class="row"><select id="pvp">${pages.map((p) => `<option value="${p[0]}">${p[1]}</option>`).join("")}</select><select id="pvw"><option value="390">هاتف 390</option><option value="768">تابلت 768</option><option value="1100">حاسوب</option></select></div>
  <div style="overflow:auto;max-height:62vh"><iframe class="pv" id="pvf" title="معاينة" style="height:70vh;width:390px"></iframe></div><div class="row"><button class="btn g" id="pvx">إغلاق</button></div></div>`);
  const f = $("#pvf", s), send = () => { try { f.contentWindow.postMessage({ zsite: "preview", data: { ...DB, [g]: DRAFT[g] } }, location.origin); } catch (e) { /* */ } };
  f.onload = () => { send(); setTimeout(send, 400); };
  const go = () => { f.src = BASE + $("#pvp", s).value; };
  $("#pvp", s).onchange = go; $("#pvw", s).onchange = () => { f.style.width = $("#pvw", s).value + "px"; }; $("#pvx", s).onclick = Z.closeSheet; go();
}

/* ---------- أدوات الواجهة ---------- */
const actions = (g) => `<div class="row"><button class="btn" id="sv">💾 حفظ</button><button class="btn g" id="pv">👁 معاينة</button><button class="btn g" id="cn">إلغاء التغييرات</button></div><div id="msg"></div>`;
function dirty(g) { return canon(DRAFT[g] || {}) !== canon(DB[g] || {}); }
function wire(g, collect0) {
  const collect = () => prune(collect0()) || {}; CUR = collect;
  const msg = (h, cls) => { const e = $("#msg", M); if (e) e.innerHTML = h ? `<div class="${cls || "err"}">${h}</div>` : ""; };
  $("#pv", M).onclick = () => { DRAFT[g] = collect(); preview(g); };
  $("#cn", M).onclick = () => { DRAFT[g] = clone(DB[g] || {}); toast("أُلغيت التغييرات غير المحفوظة"); paint(); };
  $("#sv", M).onclick = async () => {
    const v = collect(), errs = validate(g, v); DRAFT[g] = v;
    if (errs.length) return msg(errs.map(esc).join("<br>"));
    const b = $("#sv", M); b.disabled = true; msg("");
    try {
      const L = linksOf(g, v);
      if (L.length) { msg("جارٍ فحص الروابط…", "mut"); const res = await checkLinks(L); const bad = res.filter((r) => !r.ok); if (bad.length) { msg("لم يُحفظ شيء. روابط بها مشكلة:" + linkTable(res)); b.disabled = false; return; } }
      await saveGroup(g, v);
      DRAFT[g] = clone(DB[g] || {}); msg("✓ تم الحفظ وتأكّدتُ من قراءته من الخادم (النسخة " + (DB.rev || 0) + "). يظهر في الصفحات خلال دقائق حسب التخزين المؤقت.", "ok"); toast("تم الحفظ ✓");
    } catch (e) { console.error(e); msg("✗ لم يُحفظ: " + esc(e && e.message === "stale revision" ? SERVERMSG[0][1] : srvMsg(e))); }
    b.disabled = false;
  };
}
const sw = (id, label, on) => `<label class="sw"><input type="checkbox" id="${id}"${on ? " checked" : ""}><span>${label}</span></label>`;
const radios = (name, list, cur) => `<div class="th">${list.map(([k, l]) => `<label><input type="radio" name="${name}" value="${k}"${(cur || "") === k ? " checked" : ""}> ${l}</label>`).join("")}</div>`;
const val = (id) => (($("#" + id, M) || {}).value || "").trim();
const rv = (name) => { const e = $(`input[name="${name}"]:checked`, M); return e ? e.value : ""; };

/* ---------- المجموعات ---------- */
function pGeneral() {
  const v = DRAFT.general, soc = v.social || [];
  M.querySelector("#sa-body").innerHTML = `<div class="card"><h3>الهوية العامة</h3><p class="mut">اترك الحقل فارغًا ليبقى الإعداد الحالي. لا يتغيّر اسم زاد أو بياناتها إلا إذا أدخلت قيمة جديدة وحفظتها.</p>
  <label class="f"><span>اسم الموقع</span><input type="text" id="g_name" maxlength="80" placeholder="${esc(DEF.name)}" value="${esc(v.name || "")}"></label>
  <label class="f"><span>الاسم المختصر في الترويسة</span><input type="text" id="g_short" maxlength="40" placeholder="${esc(DEF.short)}" value="${esc(v.short || "")}"></label>
  <label class="f"><span>الوصف التعريفي للصفحة الرئيسية في محركات البحث</span><textarea id="g_desc" maxlength="300" style="min-height:70px">${esc(v.desc || "")}</textarea><small id="g_dc">${(v.desc || "").length}/300 — المفضّل نحو 150</small></label>
  <label class="f"><span>الشعار (من صور الموقع الموجودة)</span></label>${radios("g_logo", [["", "الحالي"]].concat(ASSETS.logos.map((l) => [l, `<img src="../${esc(l)}" alt="" height="48">`])), v.logo)}
  <label class="f"><span>أيقونة الموقع (favicon)</span></label>${radios("g_icon", [["", "الحالية"]].concat(ASSETS.icons.map((l) => [l, `<img src="../${esc(l)}" alt="" height="40">`])), v.icon)}
  <label class="f"><span>حقوق النشر أسفل الصفحات التي فيها تذييل (استخدم {year} للسنة)</span><input type="text" id="g_copy" maxlength="200" placeholder="© {year} منصة زاد التعليمية – جميع الحقوق محفوظة." value="${esc(v.copy || "")}"></label>
  <label class="f"><span>اللغة</span></label><p class="mut">لغة الموقع الأساسية: العربية (من اليمين إلى اليسار) ولا تُستبدل. الموقع لا يدعم لغات أخرى كاملة.</p>${sw("g_en", "إظهار زر التبديل إلى English في الصفحة الرئيسية", v.en_switch !== false)}</div>
  <div class="card"><h3>روابط التواصل المعتمدة</h3><p class="mut">https فقط ومن منصات معتمدة: ${SOC.map((s) => s[1]).join("، ")}. تظهر في تذييل الصفحات التي تحتوي تذييلًا (الرئيسية).</p><div id="g_soc">${soc.map((s, i) => socRow(s, i)).join("")}</div><button class="btn g mini" id="g_add"${soc.length >= 8 ? " disabled" : ""}>+ رابط</button></div>${actions("general")}`;
  const sync = () => { $$(".g_s", M).forEach((r) => { r.querySelector("[data-rm]").onclick = () => { DRAFT.general = collectGeneral(); DRAFT.general.social.splice(Number(r.dataset.i), 1); paint(); }; }); };
  sync(); $("#g_add", M).onclick = () => { DRAFT.general = collectGeneral(); DRAFT.general.social.push({ label: "", url: "https://" }); paint(); };
  $("#g_desc", M).oninput = () => { $("#g_dc", M).textContent = $("#g_desc", M).value.length + "/300 — المفضّل نحو 150"; };
  wire("general", collectGeneral);
}
const socRow = (s, i) => `<div class="li g_s" data-i="${i}"><div class="row"><input type="text" class="gs_l" placeholder="الاسم الظاهر مثل: واتساب" maxlength="40" value="${esc(s.label || "")}"><input type="text" dir="ltr" class="gs_u" placeholder="https://" value="${esc(s.url || "")}"><button class="btn g mini" data-rm>حذف</button></div></div>`;
function collectGeneral() {
  const o = {}; const t = (k, id) => { const x = val(id); if (x) o[k] = x; };
  t("name", "g_name"); t("short", "g_short"); t("desc", "g_desc"); t("copy", "g_copy");
  const lg = rv("g_logo"), ic = rv("g_icon"); if (lg) o.logo = lg; if (ic) o.icon = ic;
  if (!$("#g_en", M).checked) o.en_switch = false;
  o.social = $$(".g_s", M).map((r) => ({ label: r.querySelector(".gs_l").value.trim(), url: r.querySelector(".gs_u").value.trim() })).filter((s) => s.label || (s.url && s.url !== "https://"));
  return o;
}

function pVisual() {
  const v = DRAFT.visual, p = v.primary || DEF.pri;
  M.querySelector("#sa-body").innerHTML = `<div class="card"><h3>الألوان</h3><p class="mut">اللون الأساسي يُطبَّق على كل الصفحات (الأزرار والروابط والترويسة). أضمن التباين: لا يُقبل لون لا يُقرأ عليه النص الأبيض بوضوح (4.5 فأكثر).</p>
  <div class="row"><label class="f" style="flex:0 0 auto"><span>اللون البنفسجي الأساسي</span><input type="color" id="v_pri" value="${esc(p)}"></label><span id="v_ct" class="mut"></span><button class="btn g mini" id="v_pr">إرجاع الأصلي</button></div>
  <div class="row"><label class="f" style="flex:0 0 auto"><span>مكمّل أول (أصفر)</span><input type="color" id="v_a1" value="${esc(v.a1 || "#FFC93C")}"></label><label class="f" style="flex:0 0 auto"><span>مكمّل ثانٍ (مرجاني)</span><input type="color" id="v_a2" value="${esc(v.a2 || "#FF7A59")}"></label><button class="btn g mini" id="v_ar">إرجاع الأصلي</button></div></div>
  <div class="card"><h3>الخط والأشكال</h3><label class="f"><span>الخط العربي (خطوط الموقع المحلية فقط، دون تحميل من الخارج)</span></label>${radios("v_font", FONTS, v.font)}
  <label class="f"><span>شكل الأزرار</span></label>${radios("v_btn", OPTS.btn, v.btn)}<label class="f"><span>نمط البطاقات</span></label>${radios("v_card", OPTS.card, v.card)}
  <label class="f"><span>الخلفية</span></label>${radios("v_bg", OPTS.bg, v.bg)}<label class="f"><span>المسافات العامة</span></label>${radios("v_space", OPTS.space, v.space)}</div>
  <div class="card"><h3>معاينة سريعة</h3><div id="v_pv" style="padding:14px;border-radius:16px;background:#fff;border:1px solid #e4d9ff"><b id="v_pt" style="font-size:18px">عنوان البطاقة</b><p class="mut">هكذا يظهر اللون الأساسي على الأزرار. للمعاينة على الصفحات الحقيقية اضغط «معاينة».</p><span id="v_pb" style="display:inline-block;padding:10px 22px;color:#fff;border-radius:999px;font-weight:700">زر</span></div></div>${actions("visual")}`;
  const upd = () => { const c = $("#v_pri", M).value, r = contrast(c, "#ffffff"); $("#v_pb", M).style.background = c; $("#v_pt", M).style.color = c; $("#v_ct", M).innerHTML = `التباين مع الأبيض: <b class="${r >= 4.5 ? "ok" : "no"}">${r.toFixed(1)}</b> ${r >= 4.5 ? "✓ مقبول" : "✗ غير كافٍ"}`; };
  $("#v_pri", M).oninput = upd; upd(); $("#v_pr", M).onclick = () => { $("#v_pri", M).value = DEF.pri; upd(); };
  $("#v_ar", M).onclick = () => { $("#v_a1", M).value = "#FFC93C"; $("#v_a2", M).value = "#FF7A59"; };
  wire("visual", () => { const o = {}, c = val("v_pri").toLowerCase(); if (c && c !== DEF.pri.toLowerCase()) o.primary = c; const a1 = val("v_a1").toUpperCase(), a2 = val("v_a2").toUpperCase(); if (a1 && a1 !== "#FFC93C") o.a1 = a1; if (a2 && a2 !== "#FF7A59") o.a2 = a2; ["font", "btn", "card", "bg", "space"].forEach((k) => { const x = rv("v_" + k); if (x) o[k] = x; }); return o; });
}

function secList(v) { const saved = (v.sections || []).filter((s) => SEC0.some((x) => x[0] === s.id)); const ids = new Set(saved.map((s) => s.id)); return saved.concat(SEC0.filter((x) => !ids.has(x[0])).map((x) => ({ id: x[0], show: true }))); }
function pHome() {
  const v = DRAFT.home, sec = secList(v), hr = v.hero || {}, ql = v.quick || [], fl = v.featured || [];
  M.querySelector("#sa-body").innerHTML = `<div class="card"><h3>الترحيب</h3><p class="mut">الحقول الفارغة تبقى كما هي حاليًا.</p>
  <label class="f"><span>الشارة فوق العنوان</span><input type="text" id="h_kick" maxlength="80" placeholder="للأطفال من عمر سنة إلى الصف الرابع" value="${esc(v.kick || "")}"></label>
  <label class="f"><span>العنوان الترحيبي</span><input type="text" id="h_title" maxlength="90" placeholder="مرحبًا بك في عالم" value="${esc(v.title || "")}"></label>
  <label class="f"><span>الكلمة المميّزة بلون آخر في العنوان</span><input type="text" id="h_hl" maxlength="40" placeholder="زاد!" value="${esc(v.hl || "")}"></label>
  <label class="f"><span>السطر الثاني</span><input type="text" id="h_lead" maxlength="120" placeholder="تعلّم، العب، واكتشف عالم المعرفة" value="${esc(v.lead || "")}"></label>
  <label class="f"><span>الوصف الرئيسي</span><textarea id="h_sub" maxlength="300" style="min-height:70px" placeholder="ألعاب تعليمية مجانية…">${esc(v.sub || "")}</textarea></label>
  <label class="f"><span>الرسمة الرئيسية (شخصيات زاد الموجودة)</span></label>${radios("h_hero", [["", "الحالية"]].concat(ASSETS.heroes.map((h) => [h.id, `<img src="../${esc(h.a)}" alt="" height="64"><img src="../${esc(h.b)}" alt="" height="64"><br>${esc(h.t)}`])), hr.id)}</div>
  <div class="card"><h3>ترتيب الأقسام وإظهارها</h3><p class="mut">البطاقة الترحيبية في الأعلى دائمًا. الأقسام غير الموجودة في الصفحة لا تظهر أصلًا.</p><div id="h_secs">${sec.map((s, i) => `<div class="li row" data-id="${s.id}"><label class="sw" style="flex:1"><input type="checkbox" class="hs"${s.show !== false ? " checked" : ""}><span>${esc((SEC0.find((x) => x[0] === s.id) || [0, s.id])[1])}</span></label><button class="btn g mini" data-up${i === 0 ? " disabled" : ""}>↑</button><button class="btn g mini" data-dn${i === sec.length - 1 ? " disabled" : ""}>↓</button></div>`).join("")}</div></div>
  <div class="card"><h3>روابط الوصول السريع (حتى 8)</h3><p class="mut">الوجهات من صفحات الموقع الموجودة فقط، وتُفحص قبل الحفظ.</p><div id="h_ql">${ql.map((x, i) => `<div class="li row" data-i="${i}"><input type="text" class="hq_l" maxlength="30" placeholder="الاسم" value="${esc(x.label || "")}"><select class="hq_h">${pageOpts(x.href)}</select><button class="btn g mini" data-rm>حذف</button></div>`).join("")}</div><button class="btn g mini" id="h_qa"${ql.length >= 8 ? " disabled" : ""}>+ رابط</button></div>
  <div class="card"><h3>المحتوى المميز (حتى 4 بطاقات)</h3><label class="f"><span>عنوان القسم</span><input type="text" id="h_ft" maxlength="60" placeholder="محتوى مميز" value="${esc(v.ftitle || "")}"></label><div id="h_fl">${fl.map((x, i) => `<div class="li" data-i="${i}"><input type="text" class="hf_t" maxlength="50" placeholder="العنوان" value="${esc(x.title || "")}" style="margin-bottom:6px"><input type="text" class="hf_d" maxlength="140" placeholder="وصف قصير" value="${esc(x.desc || "")}" style="margin-bottom:6px"><div class="row"><select class="hf_h">${pageOpts(x.href)}</select><button class="btn g mini" data-rm>حذف</button></div></div>`).join("")}</div><button class="btn g mini" id="h_fa"${fl.length >= 4 ? " disabled" : ""}>+ بطاقة</button></div>${actions("home")}`;
  const move = (n, d) => { DRAFT.home = collectHome(); const l = secList(DRAFT.home), i = l.findIndex((s) => s.id === n.dataset.id), j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; DRAFT.home.sections = l; paint(); };
  $$("#h_secs [data-id]", M).forEach((n) => { n.querySelector("[data-up]").onclick = () => move(n, -1); n.querySelector("[data-dn]").onclick = () => move(n, 1); });
  $$("#h_ql [data-rm]", M).forEach((b) => (b.onclick = () => { DRAFT.home = collectHome(); DRAFT.home.quick.splice(Number(b.closest("[data-i]").dataset.i), 1); paint(); }));
  $$("#h_fl [data-rm]", M).forEach((b) => (b.onclick = () => { DRAFT.home = collectHome(); DRAFT.home.featured.splice(Number(b.closest("[data-i]").dataset.i), 1); paint(); }));
  $("#h_qa", M).onclick = () => { DRAFT.home = collectHome(); DRAFT.home.quick.push({ label: "", href: "" }); paint(); };
  $("#h_fa", M).onclick = () => { DRAFT.home = collectHome(); DRAFT.home.featured.push({ title: "", desc: "", href: "" }); paint(); };
  wire("home", collectHome);
}
function collectHome() {
  const o = {}, t = (k, id) => { const x = val(id); if (x) o[k] = x; };
  t("kick", "h_kick"); t("title", "h_title"); t("hl", "h_hl"); t("lead", "h_lead"); t("sub", "h_sub"); t("ftitle", "h_ft");
  const h = ASSETS.heroes.find((x) => x.id === rv("h_hero")); if (h) o.hero = { id: h.id, a: h.a, b: h.b };
  const secs = $$("#h_secs [data-id]", M).map((n) => ({ id: n.dataset.id, show: n.querySelector(".hs").checked })); if (secs.length && (secs.some((s) => !s.show) || secs.map((s) => s.id).join() !== SEC0.map((x) => x[0]).join())) o.sections = secs;
  o.quick = $$("#h_ql [data-i]", M).map((n) => ({ label: n.querySelector(".hq_l").value.trim(), href: n.querySelector(".hq_h").value })).filter((x) => x.label || x.href);
  o.featured = $$("#h_fl [data-i]", M).map((n) => ({ title: n.querySelector(".hf_t").value.trim(), desc: n.querySelector(".hf_d").value.trim(), href: n.querySelector(".hf_h").value })).filter((x) => x.title || x.href);
  return o;
}

function navItems(v) { const sv = v.items || []; return NAV0.map((d) => { const s = sv.find((x) => x.id === d.id) || {}; return { id: d.id, label: s.label || d.label, href: d.lock ? d.href : s.href || d.href, show: s.show !== false, lock: d.lock }; }).concat(sv.filter((x) => /^c[1-3]$/.test(x.id)).map((s) => ({ id: s.id, label: s.label, href: s.href, show: s.show !== false }))); }
function pNav() {
  const v = DRAFT.nav, order = (v.items || []).map((i) => i.id), items = navItems(v);
  items.sort((a, b) => { const x = order.indexOf(a.id), y = order.indexOf(b.id); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
  M.querySelector("#sa-body").innerHTML = `<div class="card"><h3>القائمة الرئيسية في أعلى الصفحات</h3><p class="mut">تظهر في ترويسة الصفحات الداخلية على الشاشات الكبيرة (على الهاتف تُعرض الرئيسية والبحث فقط كما هي). الألعاب المجانية والمكتبة التعليمية والملفات التعليمية أقسام منفصلة: يمكن تغيير اسمها وترتيبها لكن وجهتها ثابتة، ولا يشير رابط آخر إلى وجهة مكررة.</p>
  <div id="n_l">${items.map((n, i) => `<div class="li" data-id="${n.id}"><div class="row"><label class="sw" style="flex:0 0 auto"><input type="checkbox" class="ns"${n.show ? " checked" : ""}${n.id === "home" ? " disabled" : ""}><span>ظاهر</span></label><input type="text" class="nl" maxlength="30" value="${esc(n.label)}"><button class="btn g mini" data-up${i === 0 ? " disabled" : ""}>↑</button><button class="btn g mini" data-dn${i === items.length - 1 ? " disabled" : ""}>↓</button>${/^c\d$/.test(n.id) ? '<button class="btn g mini" data-rm>حذف</button>' : ""}</div>${n.lock ? `<p class="mut">الوجهة ثابتة 🔒 ${esc(pageName(n.href))}</p>` : `<select class="nh">${pageOpts(n.href)}</select>`}</div>`).join("")}</div>
  <button class="btn g mini" id="n_a"${items.length >= 10 ? " disabled" : ""}>+ رابط إضافي</button> <button class="btn g mini" id="n_c">مراجعة الروابط الآن</button><div id="n_r"></div></div>${actions("nav")}`;
  const mv = (n, d) => { DRAFT.nav = collectNav(); const l = DRAFT.nav.items, i = l.findIndex((x) => x.id === n.dataset.id), j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; paint(); };
  $$("#n_l [data-id]", M).forEach((n) => { n.querySelector("[data-up]").onclick = () => mv(n, -1); n.querySelector("[data-dn]").onclick = () => mv(n, 1); const r = n.querySelector("[data-rm]"); if (r) r.onclick = () => { DRAFT.nav = collectNav(); DRAFT.nav.items = DRAFT.nav.items.filter((x) => x.id !== n.dataset.id); paint(); }; });
  $("#n_a", M).onclick = () => { DRAFT.nav = collectNav(); const used = DRAFT.nav.items.map((x) => x.id), id = ["c1", "c2", "c3"].find((k) => !used.includes(k)); if (!id) return toast("حدّ الروابط الإضافية 3"); DRAFT.nav.items.push({ id, label: "", href: "", show: true }); paint(); };
  $("#n_c", M).onclick = async () => { const c = collectNav(); $("#n_r", M).innerHTML = '<p class="mut">جارٍ الفحص…</p>'; $("#n_r", M).innerHTML = linkTable(await checkLinks(linksOf("nav", c))); };
  wire("nav", collectNav);
}
function collectNav() { return { items: $$("#n_l [data-id]", M).map((n) => { const d = NAV0.find((x) => x.id === n.dataset.id), sel = n.querySelector(".nh"); return { id: n.dataset.id, label: n.querySelector(".nl").value.trim(), href: d && d.lock ? d.href : sel ? sel.value : "", show: n.querySelector(".ns").checked || n.dataset.id === "home" }; }) }; }

function pEdu() {
  const v = DRAFT.edu, gr = v.grades || {}, sb_ = v.subjects || {}, X = window.ZFIND && window.ZFIND.X && window.ZFIND.X.all;
  const cnt = (k) => (X ? X.filter((i) => i.tx && i.tx.has && i.tx.has(k)).length : null);
  const row = (kind, id, name, c, n) => `<tr data-k="${id}"><td><label class="sw"><input type="checkbox" class="es"${c.show !== false ? " checked" : ""}><span>${esc(name)}</span></label></td><td><input type="text" class="el" maxlength="30" placeholder="${esc(name)}" value="${esc(c.label || "")}"></td><td>${n === null ? "—" : n}</td></tr>`;
  M.querySelector("#sa-body").innerHTML = `<div class="card"><h3>الصفوف</h3><p class="mut">الصفوف من الأول إلى الرابع فقط. لا يمكن إضافة الخامس أو ما بعده (يمنعه الخادم أيضًا). الإخفاء يزيل البطاقة من العرض فقط؛ لا يُحذف أي محتوى ولا تصنيف، وتبقى الروابط المباشرة تعمل.</p>
  <table><thead><tr><th>الصف</th><th>الاسم المعروض</th><th>عناصر مرتبطة</th></tr></thead><tbody id="e_g">${[1, 2, 3, 4].map((n) => row("g", "g" + n, ["", "الصف الأول", "الصف الثاني", "الصف الثالث", "الصف الرابع"][n], gr["g" + n] || {}, cnt("grade:" + n))).join("")}</tbody></table></div>
  <div class="card"><h3>المواد التعليمية</h3><table><thead><tr><th>المادة</th><th>الاسم المعروض</th><th>عناصر مرتبطة</th></tr></thead><tbody id="e_s">${ASSETS.subjects.map((s) => row("s", s.k, s.t, sb_[s.k] || {}, cnt("subject:" + s.k))).join("")}</tbody></table><p class="mut">يُطبَّق على بطاقات الصفوف والمواد في الصفحة الرئيسية.</p></div>${actions("edu")}`;
  wire("edu", () => { const o = { grades: {}, subjects: {} }; const rd = (id, tgt) => $$("#" + id + " tr", M).forEach((tr) => { const c = {}; if (!tr.querySelector(".es").checked) c.show = false; const l = tr.querySelector(".el").value.trim(); if (l) c.label = l; if (Object.keys(c).length) tgt[tr.dataset.k] = c; }); rd("e_g", o.grades); rd("e_s", o.subjects); return o; });
}

async function pNotices() {
  const v = DRAFT.notices; let act = null;
  try { const r = await sb.from("announcements").select("id,status,starts_at,ends_at"); if (!r.error) { const n = Date.now(); act = (r.data || []).filter((x) => x.status === "published" && (!x.starts_at || new Date(x.starts_at) <= n) && (!x.ends_at || new Date(x.ends_at) > n)).length; } } catch (e) { /* */ }
  M.querySelector("#sa-body").innerHTML = `<div class="card"><h3>الإشعارات والإعلانات</h3><p class="mut">هذه الإعدادات تتحكم في عرض نظام الإشعارات الموجود نفسه (لا نظام مكرر). كتابة الإشعارات ونشرها وجدولتها تتم من «إدارة الإشعارات».${act === null ? "" : ` الإشعارات الفعّالة الآن: <b>${act}</b>.`}</p>
  ${sw("o_show", "إظهار الإشعارات في الموقع", v.show !== false)}${sw("o_gen", "إظهار التنبيهات العامة (التحديثات والترحيب)", v.general !== false)}${sw("o_con", "إظهار إشعارات المحتوى الجديد (محتوى/ألعاب/ملفات)", v.content !== false)}
  <p class="mut">إشعارات الصيانة تظهر دائمًا ما دام عرض الإشعارات مفعّلًا. إيقاف «إظهار الإشعارات» يخفي كل شيء حتى الصيانة.</p>
  <label class="f"><span>مكان الظهور</span></label>${radios("o_place", [["", "أسفل الترويسة مباشرة"], ["bottom", "أسفل الصفحة"]], v.place)}
  <label class="f"><span>مدة العرض بالثواني (0 = يبقى حتى يغلقه الزائر)</span><input type="number" id="o_secs" min="0" max="120" value="${esc(v.secs || 0)}"></label>
  <p><button class="btn g mini" onclick="window.__go('noticesadm')">فتح إدارة الإشعارات ←</button></p></div>${actions("notices")}`;
  wire("notices", () => { const o = {}; if (!$("#o_show", M).checked) o.show = false; if (!$("#o_gen", M).checked) o.general = false; if (!$("#o_con", M).checked) o.content = false; const p = rv("o_place"); if (p) o.place = p; const s = Number(val("o_secs")); if (s) o.secs = s; return o; });
}

async function pPrivacy() {
  M.querySelector("#sa-body").innerHTML = `<div class="card"><p class="mut">جارٍ الفحص الحي…</p></div>`;
  const tabs = [["admin_users", "حسابات المديرين"], ["learn_saves", "نسخ تقدم الأطفال"], ["games_saves", "تقدم الألعاب"], ["orders", "الطلبات"], ["customers", "الزبائن"], ["announcements", "الإشعارات غير المنشورة"]];
  const u = sb.supabaseUrl, k = sb.supabaseKey; let probes = [];
  if (u && k) probes = await Promise.all(tabs.map(async ([t, n]) => { try { const r = await fetch(u + "/rest/v1/" + t + "?select=*&limit=1", { headers: { apikey: k } }); const j = r.ok ? await r.json() : []; return [n, !(Array.isArray(j) && j.length)]; } catch (e) { return [n, null]; } }));
  let bk = []; try { const r = await sb.rpc("backup_list"); if (!r.error && Array.isArray(r.data)) bk = r.data.slice(0, 3); } catch (e) { /* */ }
  const acc = Z.ACC ? Z.ACC() : {};
  M.querySelector("#sa-body").innerHTML = `<div class="card"><h3>🔒 فحص حيّ للحماية</h3><p class="mut">يطلب الفحص هذه الجداول بصفة زائر مجهول، والمتوقع ألا تُرجع أي صف.</p>${probes.length ? `<table><tbody>${probes.map(([n, ok]) => `<tr><td>${esc(n)}</td><td class="${ok ? "ok" : ok === null ? "mut" : "no"}">${ok ? "✓ محمي: لا يُرجع بيانات" : ok === null ? "تعذّر الفحص" : "✗ يُرجع بيانات! راجع السياسات فورًا"}</td></tr>`).join("")}</tbody></table>` : '<p class="mut">تعذّر تشغيل الفحص الآن.</p>'}</div>
  <div class="card"><h3>حماية أساسية لا تُعطَّل من الإعدادات</h3><ul class="mut"><li>جميع جداول قاعدة البيانات عليها سياسات أمان على مستوى الصف (RLS) من الخادم.</li><li>كتابة إعدادات الموقع للمدير فقط، وفوقها حارس تحقق يرفض الصف الخامس والمفاتيح السرية والروابط الخارجية.</li><li>لا مفاتيح سرية داخل ملفات الموقع العامة؛ المفتاح الظاهر هو المفتاح العام المخصّص للقراءة المقيَّدة بالسياسات.</li><li>وصول الإدارة محصور بحسابات المديرين وصلاحياتها المبنية على الخادم.</li></ul><p class="mut">هذه الصفحة تعرض هذه الوسائل ولا تحتوي مفاتيح لتعطيلها.</p></div>
  <div class="card"><h3>👤 صلاحيات المستخدمين</h3><p class="mut">دورك الحالي: <b>${esc((Z.ROLE_AR || {})[acc.role] || acc.role || "—")}</b>. إدارة الأدوار والصلاحيات من «إدارة المستخدمين».</p><button class="btn g mini" onclick="window.__go('usersadm')">فتح إدارة المستخدمين ←</button></div>
  <div class="card"><h3>👶 ملفات الأطفال والبيانات</h3><ul class="mut"><li>تقدم الطفل يُحفظ على جهازه افتراضيًا، والمزامنة مع حساب ولي الأمر اختيارية وبموافقته.</li><li>لا يُطلب من الطفل تاريخ ميلاد أو هاتف أو صورة، والاسم مستعار اختياري.</li><li>يستطيع ولي الأمر حذف ملف الطفل أو كل بيانات الحساب من «متابعة ولي الأمر».</li><li>لا ترتيب علني ولا قوائم عامة للأطفال.</li></ul><p class="mut">لا يوجد تغيير في هذه الإعدادات من هنا، لأنها تُفرض في بنية النظام نفسها.</p></div>
  <div class="card"><h3>🛡️ النسخ الاحتياطي</h3>${bk.length ? `<ul class="mut">${bk.map((b) => `<li>${esc(fmt(b.taken_at))} — ${b.ok ? "سليمة" : "فاشلة الفحص"}</li>`).join("")}</ul>` : '<p class="mut">لا سجل نسخ ظاهر لك الآن.</p>'}<button class="btn g mini" onclick="window.__go('backupadm')">فتح النسخ الاحتياطي والاستعادة ←</button></div>`;
}

async function pPerf() {
  const v = DRAFT.perf;
  const meas = async (p) => { try { const r = await fetch(BASE + p, { cache: "no-store" }); const b = await r.arrayBuffer(); return [p, r.status, r.headers.get("content-encoding") || "—", r.headers.get("cache-control") || "—", Math.round(b.byteLength / 1024)]; } catch (e) { return [p, "خطأ", "—", "—", 0]; } };
  M.querySelector("#sa-body").innerHTML = `<div class="card"><h3>ما يمكن ضبطه من هنا</h3>${sw("p_lazy", "تحميل الصور المتأخر (lazy) للصور خارج أعلى الصفحة", v.lazy !== false)}<p class="mut">يُطبَّق على الصور التي بلا إعداد تحميل، ويستثني الترويسة وصور البطل الرئيسية.</p>
  <label class="f"><span>مدة التخزين المؤقت لإعدادات الموقع في متصفح الزائر (دقائق)</span><select id="p_cache">${[1, 5, 15, 30, 60].map((m) => `<option value="${m}"${Number(v.cache_min || 5) === m ? " selected" : ""}>${m}</option>`).join("")}</select><small>أقصر = تظهر تغييراتك أسرع، وأطول = طلبات أقل.</small></label></div>${actions("perf")}
  <div class="card"><h3>ما تتحكم به الاستضافة (لا يُضبط من الموقع)</h3><p class="mut">ضغط الملفات والتخزين المؤقت لملفات الموقع تتولاهما GitHub Pages ولا يمكن تغييرهما من هنا؛ يلزم بنية خلفية أو شبكة توزيع خاصة. هذه قياسات حية:</p><div id="p_m" class="mut">جارٍ القياس…</div></div>`;
  wire("perf", () => { const o = {}; if (!$("#p_lazy", M).checked) o.lazy = false; const c = Number(val("p_cache")); if (c && c !== 5) o.cache_min = c; return o; });
  Promise.all(["js/store.js", "css/store.css", "js/zsite.js", "images/logo-zad-s.png"].map(meas)).then((rows) => { const e = $("#p_m", M); if (e) e.innerHTML = `<table><thead><tr><th>الملف</th><th>الحالة</th><th>الضغط</th><th>التخزين المؤقت</th><th>الحجم (KB)</th></tr></thead><tbody>${rows.map((r) => `<tr><td dir="ltr">${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td dir="ltr">${esc(r[3])}</td><td>${r[4]}</td></tr>`).join("")}</tbody></table>`; });
}

function pHist() {
  const h = DB.hist || {};
  M.querySelector("#sa-body").innerHTML = `<div class="card"><h3>النسخ السابقة</h3><p class="mut">عند كل حفظ تُحفَظ القيمة السابقة للمجموعة (حتى 5 نسخ). الاستعادة تحمّل النسخة في المسودة لتراجعها ثم تحفظها (يُنشأ بها إصدار جديد، ولا يُكتب فوق شيء).</p><p class="mut">رقم الإصدار الحالي: <b>${DB.rev || 0}</b> — آخر تعديل: ${esc(fmt(DB.at))}</p>
  ${SAVEABLE.map((g) => `<div class="li"><b>${GN[g]}</b>${(h[g] || []).length ? (h[g] || []).map((x, i) => `<div class="row"><span class="mut">إصدار ${x.rev} — ${esc(fmt(x.t))}</span><button class="btn g mini" data-g="${g}" data-i="${i}">استعادة للمراجعة</button></div>`).join("") : '<p class="mut">لا نسخ سابقة بعد.</p>'}<div class="row"><button class="btn g mini" data-def="${g}">إرجاع للإعدادات الافتراضية (للمراجعة)</button></div></div>`).join("")}</div>`;
  $$("[data-g]", M).forEach((b) => (b.onclick = () => { const g = b.dataset.g, x = (h[g] || [])[Number(b.dataset.i)]; if (!x) return; DRAFT[g] = clone(x.v); TAB = g; toast("حُمّلت النسخة في المسودة. راجعها ثم اضغط حفظ"); paint(); }));
  $$("[data-def]", M).forEach((b) => (b.onclick = () => { DRAFT[b.dataset.def] = {}; TAB = b.dataset.def; toast("حُمّلت الإعدادات الافتراضية في المسودة. راجعها ثم اضغط حفظ"); paint(); }));
}

/* ---------- الإطار ---------- */
const PANES = { general: pGeneral, visual: pVisual, home: pHome, nav: pNav, edu: pEdu, notices: pNotices, privacy: pPrivacy, perf: pPerf, hist: pHist };
async function paint() {
  const scroll = window.scrollY; CUR = null;
  $$("[data-t]", M).forEach((b) => b.classList.toggle("on", b.dataset.t === TAB));
  try { await PANES[TAB](); } catch (e) { console.error(e); $("#sa-body", M).innerHTML = '<div class="err">تعذّر عرض هذه المجموعة. حدّث الصفحة وحاول مرة ثانية.</div>'; }
  window.scrollTo(0, scroll);
}
async function view(m) {
  M = m;
  m.innerHTML = `<style>${CSS}</style><div class="sa"><button class="chip" onclick="window.__go('more')">→ رجوع</button><h2>مركز إعدادات الموقع</h2><p class="mut">تتحكم من هنا في مظهر الموقع ومحتواه العام دون تعديل الملفات. كل مجموعة لها حفظ وإلغاء ومعاينة، ولا تظهر رسالة نجاح إلا بعد قراءة القيمة من الخادم. للمالك فقط.</p><p class="mut">جارٍ التحميل…</p></div>`;
  try { await load(); } catch (e) { console.error(e); m.innerHTML = `<div class="sa"><button class="chip" onclick="window.__go('more')">→ رجوع</button><div class="err">تعذّر تحميل الإعدادات من الخادم. تأكد من الإنترنت وحاول مرة ثانية.</div></div>`; return; }
  m.innerHTML = `<style>${CSS}</style><div class="sa"><button class="chip" onclick="window.__go('more')">→ رجوع</button><h2>مركز إعدادات الموقع</h2><p class="mut">كل مجموعة لها حفظ وإلغاء ومعاينة حيّة، ولا تظهر رسالة نجاح إلا بعد قراءة القيمة من الخادم ومطابقتها. الإصدار الحالي: ${DB.rev || 0}.</p><div class="tabs">${GROUPS.map(([k, ic, n]) => `<button class="chip" data-t="${k}">${ic} ${n}</button>`).join("")}</div><div id="sa-body"></div></div>`;
  $$("[data-t]", m).forEach((b) => (b.onclick = async () => { if (CUR && SAVEABLE.includes(TAB)) { try { DRAFT[TAB] = CUR(); } catch (e) { /* */ } } TAB = b.dataset.t; await paint(); }));
  await paint();
}
SUB.siteadm = { title: "مركز إعدادات الموقع", fn: view };
})();
