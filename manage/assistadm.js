/* إدارة مساعد بومة زاد — للمالك فقط (2026-12-19).
   التخزين: public.assist_settings (صف واحد). القراءة عبر assist_settings_get (المالك فقط) والحفظ عبر assist_settings_save:
   الخادم يتحقق من صلاحية المالك (is_admin) وينظّف كل قيمة ويحدّها، والمساعد في الموقع يطبّق الحدود مرة ثانية.
   لا مفاتيح ولا أسرار هنا. المعاينة إطار حيّ (owl-preview.html) يشغّل كود المساعد الحقيقي بالإعدادات غير المحفوظة. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, SUB, ago } = Z;
const IMGS = [["face", "الوجه"], ["welcome", "الترحيب"], ["thinking", "التفكير"], ["explaining", "الشرح"], ["learning", "التعلّم"], ["encouraging", "التشجيع"], ["success", "النجاح"], ["waiting", "الانتظار"], ["apology", "الاعتذار"]];
const imgSrc = (k) => "../images/owl/" + (k === "face" ? "owl-face.webp" : "sm/owl-" + k + ".webp");
const MOODS = [["welcome", "الترحيب", "welcome"], ["thinking", "التفكير", "thinking"], ["waiting", "الانتظار", "waiting"], ["success", "النجاح", "success"], ["error", "الخطأ", "apology"]];
const PAGES = [["home", "الرئيسية"], ["games", "الألعاب"], ["library", "المكتبة"], ["learning-files", "الملفات"], ["tests", "الاختبارات"], ["quizzes", "الأسئلة"], ["stories", "القصص"], ["adventures", "المغامرات"], ["grades", "الصفوف"], ["grade", "صفحة الصف"], ["subject", "صفحات المواد"], ["learn", "تعلّم والعب"], ["paths", "المسارات"], ["dict", "المعجم المصوّر"], ["find", "البحث"], ["recommend", "اقتراحات لطفلك"], ["about", "من نحن"], ["my", "صفحتي"], ["free", "الرابط القديم للألعاب"]];
const ACTS = [["game", "يبحث عن لعبة"], ["file", "يبحث عن ملف"], ["learn", "يشرح درسًا"], ["word", "معنى كلمة"], ["prac", "تدريب رياضيات"], ["act", "نشاط اليوم"], ["ask", "يرسل سؤالًا جاهزًا"], ["link", "يفتح قسمًا في الموقع"]];
const LINKS = [["library", "المكتبة"], ["files", "الملفات التعليمية"], ["games", "الألعاب"], ["find", "البحث"], ["paths", "المسارات"], ["grades", "الصفوف"], ["dict", "المعجم المصوّر"], ["learn", "تعلّم والعب"], ["tests", "الاختبارات"], ["help", "المساعدة"]];
const ICONS = [["game", "🎮 لعبة"], ["file", "📄 ملف"], ["learn", "💡 فكرة"], ["word", "📖 كتاب مفتوح"], ["prac", "✏️ قلم"], ["act", "⭐ نجمة"], ["search", "🔍 بحث"], ["book", "📘 كتاب"], ["star", "🌟 نجمة"], ["puzzle", "🧩 أحجية"], ["music", "🎵 موسيقى"], ["chat", "💬 محادثة"]];
const BUILTIN = { game: "ابحث عن لعبة", file: "ابحث عن ملف", learn: "اشرح لي", word: "معنى كلمة", prac: "تدرّب معي", act: "نشاط اليوم", ask: "سؤال جاهز", link: "افتح قسمًا" };
const DEF = {
  v: 2, enabled: true, fab: true, pos: "left", pmode: "all", pages: [],
  size: { dw: 360, dh: 520, mw: 92, mh: 68 }, owl: "face", owl_px: 40, fab_px: 52,
  name: "بومة زاد", tagline: "", welcomes: ["أهلًا بك! كيف أساعدك اليوم؟"], wrand: false, moods: {},
  shortcuts: [
    { id: "game", label: "ابحث عن لعبة", icon: "game", action: "game", on: true },
    { id: "file", label: "ابحث عن ملف", icon: "file", action: "file", on: true },
    { id: "learn", label: "اشرح لي", icon: "learn", action: "learn", on: true },
    { id: "word", label: "معنى كلمة", icon: "word", action: "word", on: true },
    { id: "prac", label: "تدرّب معي", icon: "prac", action: "prac", on: false },
    { id: "act", label: "نشاط اليوم", icon: "act", action: "act", on: false }
  ],
  sc_max: 4, placeholder: "اكتب سؤالك…", privacy: "لا تكتب اسمك أو رقمك. المحادثة لا تُحفظ ولا تُرسل لأي جهة.",
  suggest: true, qs: [], svc_on: true, rate: 60, fallback: "عذرًا، المساعد غير متاح الآن. جرّب بعد قليل، أو ابحث في المكتبة."
};
const clone = (o) => JSON.parse(JSON.stringify(o));
/* تحويل إعدادات الإصدار 1 أو الناقصة إلى الإصدار 2 */
function fromServer(c) {
  const o = clone(DEF);
  if (!c || typeof c !== "object") return o;
  o.enabled = c.enabled !== false;
  if (c.v !== 2) { if (Array.isArray(c.hide) && c.hide.length) { o.pmode = "except"; o.pages = c.hide.slice(); } return o; }
  for (const k of Object.keys(DEF)) if (c[k] !== undefined && c[k] !== null) o[k] = clone(c[k]);
  o.size = { ...DEF.size, ...(c.size || {}) };
  if (!Array.isArray(o.welcomes) || !o.welcomes.length) o.welcomes = clone(DEF.welcomes);
  if (!Array.isArray(o.shortcuts) || !o.shortcuts.length) o.shortcuts = clone(DEF.shortcuts);
  return o;
}
const opt = (list, v) => list.map(([k, n]) => `<option value="${k}" ${k === v ? "selected" : ""}>${esc(n)}</option>`).join("");
const CSS = `
.oa{display:grid;gap:14px}.oa [hidden]{display:none!important}@media(min-width:980px){.oa{grid-template-columns:minmax(0,1fr) 400px;align-items:start}.oa-pv{position:sticky;top:70px}}
.oa details{background:#fff;border:1px solid #E6DCFF;border-radius:14px;margin:0 0 10px}.oa summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;padding:11px 14px;font-weight:800;color:#3b1a8f}.oa summary::-webkit-details-marker{display:none}.oa summary::after{content:"▾";margin-inline-start:auto;color:#8a7fb0}.oa details[open] summary::after{content:"▴"}
.oa .bd{padding:2px 14px 14px;display:grid;gap:10px}.oa .f{display:grid;gap:4px}.oa .f>span{font-weight:700;font-size:13.5px}.oa .f small,.oa .hint{color:#6d6684;font-size:12px}
.oa input[type=text],.oa textarea,.oa select{width:100%;border:1.5px solid #DCD0F8;border-radius:10px;padding:7px 10px;background:#FBF9FF;font-size:14px}.oa textarea{resize:vertical}
.oa .tg{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 0;font-weight:700;font-size:14px}.oa .tg input{width:20px;height:20px;accent-color:#5B34D6}
.oa .rg{display:flex;flex-wrap:wrap;gap:6px 14px}.oa .rg label{display:inline-flex;align-items:center;gap:6px;font-size:13.5px;min-height:30px;cursor:pointer}.oa .rg input{width:17px;height:17px;accent-color:#5B34D6}
.oa .rng{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center}.oa .rng b{font-size:13px}.oa .rng output{font-weight:800;color:#5B34D6;font-size:13px;min-width:56px;text-align:left}.oa .rng input{grid-column:1/-1;accent-color:#5B34D6}
.oa .imgs{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}.oa .imgs label{display:grid;justify-items:center;gap:2px;padding:6px 2px;border:2px solid #EEE8FF;border-radius:12px;cursor:pointer;font-size:11px;text-align:center}.oa .imgs input{position:absolute;opacity:0;pointer-events:none}.oa .imgs img{width:44px;height:44px;object-fit:contain}.oa .imgs label:has(input:checked){border-color:#5B34D6;background:#F4EFFF}.oa .imgs label:has(input:focus-visible){outline:3px solid #FFD34D}
.oa .md{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.oa .md label{display:flex;align-items:center;gap:6px;font-size:13px}.oa .md img{width:34px;height:34px;object-fit:contain;flex:none}
.oa .scl{display:grid;gap:8px}.oa .sc{border:1px solid #E6DCFF;border-radius:12px;padding:8px;display:grid;gap:6px;background:#FCFAFF}.oa .sc.off{opacity:.65}.oa .sc .r1{display:flex;gap:6px;align-items:center}.oa .sc .r1 input[type=text]{flex:1}.oa .sc .r2{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.oa .ib2{border:1px solid #DCD0F8;background:#fff;border-radius:9px;min-width:34px;height:34px;cursor:pointer;font-size:14px;color:#3b1a8f}.oa .ib2[disabled]{opacity:.35;cursor:default}.oa .ib2.del{color:#c0353a}
.oa .lst{display:grid;gap:6px}.oa .lst .li{display:flex;gap:6px}.oa .lst .li>*:first-child{flex:1}
.oa .add{border:1.5px dashed #CDBDF5;background:#fff;color:#4a22a8;border-radius:10px;min-height:36px;font-weight:700;cursor:pointer}.oa .add[disabled]{opacity:.45;cursor:default}
.oa .svc2{list-style:none;margin:0;padding:0;display:grid;gap:6px}.oa .svc2 li{display:flex;gap:8px;align-items:flex-start;background:#FAF8FF;border-radius:10px;padding:8px 10px;font-size:13px}.oa .svc2 li b{display:block}.oa .svc2 li small{color:#6d6684}.oa .svc2 .d{width:10px;height:10px;border-radius:50%;margin-top:6px;flex:none;background:#1fb57a}.oa .svc2 .warn .d{background:#f0a500}.oa .svc2 .bad .d{background:#e5484d}
.oa .bar{position:sticky;bottom:0;z-index:3;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#f6f3ff;padding:10px 0}.oa .bar .btn{width:auto}.oa .msg{flex-basis:100%;font-weight:700;font-size:13.5px}.oa .msg.ok{color:#11845a}.oa .msg.er{color:#c0353a}.oa .msg:empty{display:none}
.oa-pv{background:#fff;border:1px solid #E6DCFF;border-radius:16px;padding:10px}.oa-pv .pvh{display:flex;align-items:center;gap:8px;margin-bottom:8px;font-weight:800;color:#3b1a8f}.oa-pv .pvh .rg{margin-inline-start:auto}
.oa-pv .fr{margin:0 auto;border:8px solid #2a1a52;border-radius:26px;overflow:hidden;background:#f6f3ff;transition:width .2s}.oa-pv iframe{display:block;width:100%;height:100%;border:0}.oa-pv .fr.ph{width:300px;height:600px}.oa-pv .fr.dt{width:100%;height:var(--oa-h,300px);border-width:6px;border-radius:14px;position:relative}.oa-pv .fr.dt iframe{position:absolute;top:0;right:0;width:1280px;height:800px;transform:scale(var(--oa-s,.3));transform-origin:top right}
.oa-pv .note{margin:8px 0 0;font-size:12px;color:#6d6684}.oa-pv .off{background:#FFF3C4;border-radius:10px;padding:6px 10px;font-size:12.5px;font-weight:700;margin-bottom:8px}`;

SUB.assist = { title: "إدارة مساعد بومة زاد", fn: async (m) => {
  if (!$("#oa-css")) { const s = document.createElement("style"); s.id = "oa-css"; s.textContent = CSS; document.head.appendChild(s); }
  m.innerHTML = `<p class="mut">جارٍ التحميل…</p>`;
  const [{ data: AS, error: e1 }, { data: SV }] = await Promise.all([sb.rpc("assist_settings_get"), sb.rpc("admin_services")]);
  if (e1) { m.innerHTML = `<p class="mut">تعذّر تحميل إعدادات المساعد. هذا القسم للمالك فقط.</p>`; return; }
  let st = fromServer(AS && AS.cfg), saved = JSON.stringify(st), dev = innerWidth < 980 ? "ph" : "dt";
  const aiKey = SV && SV.ai && (SV.ai.openai || SV.ai.gemini);

  const range = (k, lab, lo, hi, unit, step = 1) => { const v = k.split(".").reduce((o, x) => o[x], st); return `<label class="rng"><b>${lab}</b><output id="o-${k.replace(".", "-")}">${v}${unit}</output><input type="range" data-k="${k}" data-u="${unit}" min="${lo}" max="${hi}" step="${step}" value="${v}"></label>`; };
  const tog = (k, lab) => `<label class="tg"><span>${lab}</span><input type="checkbox" data-k="${k}" ${st[k] ? "checked" : ""}></label>`;
  const scRow = (s, i, n) => `<div class="sc ${s.on === false ? "off" : ""}" data-i="${i}">
    <div class="r1"><input type="checkbox" data-sc="on" ${s.on !== false ? "checked" : ""} aria-label="إظهار الاختصار" title="إظهار"><input type="text" data-sc="label" maxlength="24" value="${esc(s.label)}" aria-label="اسم الاختصار">
    <button type="button" class="ib2" data-mv="-1" ${i === 0 ? "disabled" : ""} aria-label="تحريك للأعلى">▲</button><button type="button" class="ib2" data-mv="1" ${i === n - 1 ? "disabled" : ""} aria-label="تحريك للأسفل">▼</button><button type="button" class="ib2 del" data-del aria-label="حذف الاختصار">✕</button></div>
    <div class="r2"><select data-sc="action" aria-label="وظيفة الاختصار">${opt(ACTS, s.action)}</select><select data-sc="icon" aria-label="الأيقونة">${opt(ICONS, s.icon)}</select></div>
    ${s.action === "ask" ? `<input type="text" data-sc="q" maxlength="80" value="${esc(s.q || "")}" placeholder="السؤال الذي يُرسل، مثل: اشرح الكسور" aria-label="السؤال الجاهز">` : ""}
    ${s.action === "link" ? `<select data-sc="link" aria-label="القسم">${opt([["", "اختر القسم…"], ...LINKS], s.link || "")}</select>` : ""}</div>`;
  const lst = (key, max, ml, ph, multi) => `<div class="lst" data-l="${key}">${st[key].map((v, i) => `<div class="li">${multi ? `<textarea rows="2" maxlength="${ml}" data-li="${i}" placeholder="${esc(ph)}">${esc(v)}</textarea>` : `<input type="text" maxlength="${ml}" data-li="${i}" value="${esc(v)}" placeholder="${esc(ph)}">`}<button type="button" class="ib2 del" data-ld="${i}" aria-label="حذف">✕</button></div>`).join("")}<button type="button" class="add" data-la ${st[key].length >= max ? "disabled" : ""}>＋ إضافة (${st[key].length} من ${max})</button></div>`;

  const formHTML = () => `
  <details open><summary>👁️ إعدادات الظهور</summary><div class="bd">
    ${tog("enabled", "تشغيل المساعد في الموقع")}
    ${tog("fab", "إظهار أيقونة البومة العائمة")}
    <small class="hint">إذا أخفيت الأيقونة، يفتح المساعد فقط من رابط داخل الصفحة إلى ‎#owl‎. بعد تصغير محادثة تبقى الأيقونة ظاهرة حتى يعود الطفل إليها.</small>
    <div class="f"><span>موضع الأيقونة والنافذة</span><div class="rg"><label><input type="radio" name="oa-pos" value="left" ${st.pos === "left" ? "checked" : ""}>أسفل اليسار</label><label><input type="radio" name="oa-pos" value="right" ${st.pos === "right" ? "checked" : ""}>أسفل اليمين</label></div></div>
    <div class="f"><span>الصفحات</span><div class="rg">${[["all", "كل الصفحات"], ["except", "كل الصفحات عدا المحددة"], ["only", "الصفحات المحددة فقط"]].map(([k, n]) => `<label><input type="radio" name="oa-pm" value="${k}" ${st.pmode === k ? "checked" : ""}>${n}</label>`).join("")}</div>
      <div class="rg" id="oa-pg" ${st.pmode === "all" ? "hidden" : ""}>${PAGES.map(([k, n]) => `<label><input type="checkbox" name="oa-pg" value="${k}" ${st.pages.includes(k) ? "checked" : ""}>${n}</label>`).join("")}</div></div>
    <div class="f"><span>حجم النافذة (ضمن حدود آمنة)</span>
      ${range("size.dw", "العرض على الحاسوب", 300, 420, "px", 10)}${range("size.dh", "أقصى ارتفاع على الحاسوب", 400, 600, "px", 10)}
      ${range("size.mw", "العرض على الجوال", 85, 96, "%")}${range("size.mh", "أقصى ارتفاع على الجوال", 55, 75, "%")}
      <small class="hint">النافذة لا تغطي شريط التنقل السفلي، وتقصر تلقائيًا إذا كانت المحادثة قصيرة.</small></div>
  </div></details>
  <details><summary>🦉 الشخصية</summary><div class="bd">
    <div class="f"><span>صورة البومة (للأيقونة وبجانب الرسائل)</span><div class="imgs">${IMGS.map(([k, n]) => `<label><input type="radio" name="oa-owl" value="${k}" ${st.owl === k ? "checked" : ""}><img src="${imgSrc(k)}" alt="" width="44" height="44" loading="lazy">${n}</label>`).join("")}</div></div>
    ${range("owl_px", "حجم البومة في رأس النافذة", 28, 48, "px", 2)}${range("fab_px", "حجم الأيقونة العائمة", 44, 64, "px", 2)}
    <label class="f"><span>اسم المساعد</span><input type="text" data-k="name" maxlength="30" value="${esc(st.name)}"></label>
    <label class="f"><span>العبارة التعريفية (تحت الاسم، اختيارية)</span><input type="text" data-k="tagline" maxlength="60" value="${esc(st.tagline || "")}" placeholder="مثل: رفيقك في التعلّم"></label>
    <div class="f"><span>تعبير البومة في كل حالة</span><div class="md">${MOODS.map(([k, n, d]) => `<label><img src="${imgSrc(st.moods[k] || d)}" alt="" data-mi="${k}"><span>${n}</span><select data-mood="${k}" aria-label="تعبير ${n}">${opt(IMGS.filter((x) => x[0] !== "face"), st.moods[k] || d)}</select></label>`).join("")}</div></div>
  </div></details>
  <details><summary>⚡ الاختصارات</summary><div class="bd">
    <small class="hint">كل اختصار مربوط بوظيفة حقيقية في المساعد. الظاهر منها في الترحيب أول ${st.sc_max} مفعّلة بالترتيب.</small>
    <div class="scl" id="oa-scl">${st.shortcuts.map((s, i, a) => scRow(s, i, a.length)).join("")}</div>
    <button type="button" class="add" id="oa-sca" ${st.shortcuts.length >= 8 ? "disabled" : ""}>＋ إضافة اختصار (${st.shortcuts.length} من 8)</button>
    ${range("sc_max", "عدد الاختصارات الظاهرة", 2, 6, "")}
  </div></details>
  <details><summary>💬 إعدادات المحادثة</summary><div class="bd">
    <div class="f"><span>رسائل الترحيب الجاهزة (الأولى هي الأساسية)</span>${lst("welcomes", 5, 220, "أهلًا بك! كيف أساعدك اليوم؟", true)}</div>
    ${tog("wrand", "اعرض رسالة ترحيب مختلفة عشوائيًا في كل زيارة")}
    <label class="f"><span>النص الإرشادي داخل مربع الكتابة</span><input type="text" data-k="placeholder" maxlength="40" value="${esc(st.placeholder)}"></label>
    <label class="f"><span>تنبيه الخصوصية (سطر صغير أسفل مربع الكتابة)</span><input type="text" data-k="privacy" maxlength="140" value="${esc(st.privacy)}"></label>
    ${tog("suggest", "إظهار شريط الاختصارات أعلى مربع الكتابة بعد بدء المحادثة")}
    <div class="f"><span>أسئلة مقترحة تحت الاختصارات (اختيارية)</span>${lst("qs", 4, 60, "مثل: ما معنى قمر؟")}</div>
  </div></details>
  <details><summary>🛠️ إعدادات الخدمة</summary><div class="bd">
    ${tog("svc_on", "تشغيل خدمة الإجابة")}
    <small class="hint">عند إيقافها يبقى المساعد ظاهرًا ويعرض الرسالة البديلة لكل سؤال.</small>
    <ul class="svc2" id="oa-svc"></ul>
    ${range("rate", "حد الرسائل لكل زائر خلال 10 دقائق", 10, 120, "", 5)}
    <label class="f"><span>الرسالة البديلة عند تعطل الخدمة أو إيقافها</span><textarea data-k="fallback" maxlength="200" rows="2">${esc(st.fallback)}</textarea></label>
  </div></details>`;

  m.innerHTML = `<div class="oa"><div><div id="oa-form">${formHTML()}</div>
    <div class="bar"><button class="btn" id="oa-save">حفظ التغييرات</button><button class="btn g" id="oa-def">استعادة الإعدادات الافتراضية</button><button class="btn g" id="oa-undo">تراجع عن غير المحفوظ</button><span class="msg" id="oa-msg" role="status" aria-live="polite"></span></div>
    <p class="mut sm">${AS && AS.updated_at ? "آخر حفظ: " + esc(ago(AS.updated_at)) + ". " : ""}يظهر التغيير لكل زائر جديد فورًا، ولمن كان الموقع مفتوحًا عنده خلال 5 دقائق تقريبًا.</p></div>
    <aside class="oa-pv"><div class="pvh">معاينة مباشرة (قبل الحفظ)<div class="rg"><label><input type="radio" name="oa-dev" value="ph" ${dev === "ph" ? "checked" : ""}>جوال</label><label><input type="radio" name="oa-dev" value="dt" ${dev === "dt" ? "checked" : ""}>حاسوب</label></div></div>
      <div class="off" id="oa-offn" hidden>المساعد متوقف في الموقع؛ المعاينة تعرضه لك فقط.</div>
      <div class="fr ${dev}" id="oa-fr"><iframe id="oa-if" src="${esc(window.ZAS_PV_SRC || "owl-preview.html?v=1")}" title="معاينة مساعد بومة زاد"></iframe></div>
      <p class="note">المعاينة تشغّل المساعد الحقيقي: جرّب الاختصارات والكتابة والتصغير والإغلاق.</p></aside></div>`;

  const F = () => $("#oa-form", m), msg = (t, ok) => { const e = $("#oa-msg", m); e.textContent = t; e.className = "msg " + (ok ? "ok" : "er"); };
  const ifr = $("#oa-if", m);
  let pt; const push = () => { clearTimeout(pt); pt = setTimeout(() => { try { ifr.contentWindow.postMessage({ t: "zas-preview", cfg: st }, location.origin); } catch (e) { /* */ } }, 120); $("#oa-offn", m).hidden = st.enabled; dirty(); };
  const dirty = () => { const d = JSON.stringify(st) !== saved; $("#oa-undo", m).disabled = !d; if (d && $("#oa-msg", m).classList.contains("ok")) msg("", true); };
  ifr.addEventListener("load", push);
  addEventListener("message", (e) => { if (e.origin === location.origin && e.data && e.data.t === "zas-preview-ready") push(); });
  const svc = () => {
    const ok = (c, b, s) => `<li class="${c}"><span class="d"></span><span><b>${b}</b><small>${s}</small></span></li>`;
    $("#oa-svc", m).innerHTML =
      ok(st.enabled ? (st.svc_on ? "good" : "warn") : "warn", "حالة المساعد", st.enabled ? (st.svc_on ? "يعمل ويجيب من محتوى زاد" : "ظاهر، والإجابة متوقفة (تظهر الرسالة البديلة)") : "متوقف ومخفي من الموقع") +
      `<li class="warn" id="oa-data"><span class="d"></span><span><b>اتصال المساعد ببيانات زاد</b><small>جارٍ الفحص…</small></span></li>` +
      ok("warn", "خدمة الذكاء الاصطناعي", (aiKey ? "مفتاح محفوظ في الخادم لأدوات الإدارة فقط. " : "") + "غير مربوطة بالمساعد بقرارك، فلا تكلفة ولا ترسل أسئلة الأطفال لأي جهة.") +
      ok(AS && AS.errors_7d > 0 ? "bad" : "good", "أخطاء المساعد خلال 7 أيام", AS && AS.errors_7d > 0 ? `${AS.errors_7d} خطأ مسجّل، آخرها ${esc(ago(AS.last_error))}` : "لا توجد أخطاء مسجّلة") +
      ok("warn", "عدد الاستخدام", "غير مسجّل حفاظًا على خصوصية الأطفال؛ المساعد لا يحفظ المحادثات ولا يرسلها.");
    fetch("../find/zfind.js", { method: "HEAD", cache: "no-cache" }).then((r) => r.ok).catch(() => false).then((ok2) => { const li = $("#oa-data", m); if (!li) return; li.className = ok2 ? "good" : "bad"; li.querySelector("small").textContent = ok2 ? "ملفات البحث والشرح تُقرأ بنجاح" : "تعذّرت قراءة ملفات البحث؛ سيعرض المساعد الرسالة البديلة"; });
  };
  const render = () => { const o = F().querySelectorAll("details"); const open = [...o].map((d) => d.open); F().innerHTML = formHTML(); F().querySelectorAll("details").forEach((d, i) => d.open = open[i]); svc(); };
  svc();

  const setK = (k, v) => { const p = k.split("."); let o = st; while (p.length > 1) o = o[p.shift()]; o[p[0]] = v; };
  F().addEventListener("input", (e) => {
    const t = e.target, k = t.dataset.k;
    if (k) { if (t.type === "checkbox") setK(k, t.checked); else if (t.type === "range") { setK(k, +t.value); const out = $("#o-" + k.replace(".", "-"), m); if (out) out.textContent = t.value + (t.dataset.u || ""); } else setK(k, t.value); if (k === "enabled" || k === "svc_on") svc(); return push(); }
    if (t.name === "oa-pos") { st.pos = t.value; return push(); }
    if (t.name === "oa-pm") { st.pmode = t.value; $("#oa-pg", m).hidden = t.value === "all"; return push(); }
    if (t.name === "oa-pg") { st.pages = $$("[name=oa-pg]:checked", m).map((x) => x.value); return push(); }
    if (t.name === "oa-owl") { st.owl = t.value; return push(); }
    if (t.dataset.mood) { st.moods[t.dataset.mood] = t.value; const im = $(`[data-mi="${t.dataset.mood}"]`, m); if (im) im.src = imgSrc(t.value); return push(); }
    const row = t.closest(".sc");
    if (row && t.dataset.sc) {
      const s = st.shortcuts[+row.dataset.i], f = t.dataset.sc;
      if (f === "on") { s.on = t.checked; row.classList.toggle("off", !t.checked); }
      else if (f === "action") { const was = BUILTIN[s.action]; s.action = t.value; if (!s.label || s.label === was) s.label = BUILTIN[t.value]; if (["game", "file", "learn", "word", "prac", "act"].includes(t.value)) s.icon = t.value; delete s.q; delete s.link; render(); }
      else s[f] = t.value;
      return push();
    }
    const l = t.closest("[data-l]");
    if (l && t.dataset.li != null) { st[l.dataset.l][+t.dataset.li] = t.value; return push(); }
  });
  F().addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const row = b.closest(".sc");
    if (row && b.dataset.mv) { const i = +row.dataset.i, j = i + +b.dataset.mv; const a = st.shortcuts; [a[i], a[j]] = [a[j], a[i]]; render(); return push(); }
    if (row && b.hasAttribute("data-del")) { if (st.shortcuts.length <= 1) return toast("يبقى اختصار واحد على الأقل"); st.shortcuts.splice(+row.dataset.i, 1); render(); return push(); }
    if (b.id === "oa-sca") { if (st.shortcuts.length >= 8) return; st.shortcuts.push({ id: "s" + Date.now().toString(36).slice(-6), label: "سؤال جاهز", icon: "chat", action: "ask", q: "", on: true }); render(); const ins = $$(".sc [data-sc=label]", m); ins[ins.length - 1]?.focus(); return push(); }
    const l = b.closest("[data-l]");
    if (l && b.dataset.ld != null) { const key = l.dataset.l; if (key === "welcomes" && st.welcomes.length <= 1) return toast("تبقى رسالة ترحيب واحدة على الأقل"); st[key].splice(+b.dataset.ld, 1); render(); return push(); }
    if (l && b.hasAttribute("data-la")) { const key = l.dataset.l, max = key === "welcomes" ? 5 : 4; if (st[key].length >= max) return; st[key].push(""); render(); const ins = $$(`[data-l="${key}"] [data-li]`, m); ins[ins.length - 1]?.focus(); return push(); }
  });
  /* معاينة الحاسوب: الإطار بعرض 1280 ثم يُصغَّر ليتسع في العمود */
  const fit = () => { const fr = $("#oa-fr", m); if (!fr) return; const s = Math.min(1, (fr.clientWidth || 380) / 1280); fr.style.setProperty("--oa-s", s); fr.style.setProperty("--oa-h", Math.round(800 * s) + "px"); };
  $$("[name=oa-dev]", m).forEach((r) => r.onchange = () => { dev = r.value; $("#oa-fr", m).className = "fr " + dev; fit(); push(); });
  fit(); addEventListener("resize", fit);

  /* تحقق سريع في المتصفح لرسائل أوضح؛ الحماية الحقيقية في الخادم */
  const check = () => {
    if (!st.shortcuts.some((s) => s.on !== false)) return "أظهر اختصارًا واحدًا على الأقل";
    for (const s of st.shortcuts) { if (!String(s.label || "").trim()) return "اكتب اسم كل اختصار"; if (s.action === "ask" && !String(s.q || "").trim()) return `اكتب السؤال الذي يرسله اختصار «${s.label}»`; if (s.action === "link" && !s.link) return `اختر القسم الذي يفتحه اختصار «${s.label}»`; }
    if (st.pmode === "only" && !st.pages.length) return "اختر صفحة واحدة على الأقل ليظهر فيها المساعد";
    if (!st.welcomes.some((w) => String(w).trim())) return "اكتب رسالة ترحيب واحدة على الأقل";
    return "";
  };
  $("#oa-save", m).onclick = async (e) => {
    const bad = check(); if (bad) return msg(bad, false);
    const b = e.currentTarget; b.disabled = true; msg("جارٍ الحفظ…", true);
    const { data, error } = await sb.rpc("assist_settings_save", { p: { ...st, qs: st.qs.filter((x) => String(x).trim()), welcomes: st.welcomes.filter((x) => String(x).trim()) } });
    b.disabled = false;
    if (error) return msg("لم يُحفظ: " + (error.message || "تأكد من الإنترنت وحاول مرة ثانية"), false);
    /* نعرض النجاح بعد إعادة قراءة القيمة من الخادم */
    const { data: back } = await sb.rpc("assist_settings_get");
    if (!back || JSON.stringify(back.cfg) !== JSON.stringify(data)) return msg("حُفظ، لكن تعذّر التأكد من القيمة المحفوظة. حدّث الصفحة للتحقق.", false);
    try { sessionStorage.removeItem("zas_cfg_v2"); } catch (x) { /* */ }
    st = fromServer(data); saved = JSON.stringify(st); render(); push();
    msg("✓ حُفظت إعدادات المساعد، وستظهر في الموقع.", true); toast("حُفظت إعدادات المساعد ✓");
  };
  $("#oa-def", m).onclick = () => { if (!confirm("استعادة الإعدادات الافتراضية؟ لن تُحفظ حتى تضغط «حفظ التغييرات».")) return; st = clone(DEF); render(); push(); msg("رُجعت الإعدادات الافتراضية في المعاينة. اضغط «حفظ التغييرات» لاعتمادها.", true); };
  $("#oa-undo", m).onclick = () => { st = JSON.parse(saved); render(); push(); msg("", true); };
  dirty();
} };
})();
