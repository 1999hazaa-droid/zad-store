/* إدارة الإنجازات والشارات: إنشاء شارة، اسمها ووصفها ورسمتها، شرط الحصول عليها وربطها بأنشطة أو مسارات، التفعيل والإيقاف، ومعاينة الشهادة قبل النشر.
   الشارة لا تُحذف (تُوقَف)، وتُحسب على جهاز الطفل من سجلات الإكمال الحقيقية فقط. للمالك فقط كبقية إدارة الملف والشهادات. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, sheet, closeSheet, fail, SUB } = Z;
const ART = [["explorer", "بوصلة (المستكشف)"], ["reader", "كتاب (القارئ)"], ["creator", "لوحة ألوان (المبدع)"], ["numbers", "أرقام (عالم الأرقام)"], ["languages", "حوار (اللغات)"], ["persevere", "جبل وعلم (المثابر)"], ["achiever", "نجمة (الإنجاز)"], ["star", "نجمة بسيطة"]];
const SRC = [["acts", "أنشطة وأوراق عمل"], ["bank", "بنك الأنشطة"], ["proj", "مشروعات"], ["life", "مهارات حياتية"], ["ready", "استعداد مدرسي"], ["val", "قيم وسلوك"], ["exp", "استكشاف"], ["vid", "فيديو"], ["songs", "أناشيد"], ["stories", "قصص"], ["quiz", "اختبارات"], ["games", "ألعاب"]];
const SUBJ = [["", "أي مادة"], ["subject:ar", "اللغة العربية"], ["subject:en", "اللغة الإنجليزية"], ["subject:math", "الرياضيات"], ["subject:sci", "العلوم"], ["subject:life", "المهارات الحياتية"], ["subject:art", "الفنون"]];
const SKL = [["", "أي مهارة"], ["skill:reading", "القراءة"], ["skill:writing", "الكتابة"], ["skill:number", "الحساب"], ["skill:think", "التفكير والتركيز"], ["skill:observe", "الاستكشاف"], ["skill:memory", "الذاكرة"], ["skill:create", "الإبداع"], ["skill:language", "المهارات اللغوية"]];
const AR = /^[ء-ي٠-٩\s.،؟!:\-0-9ـً-ْ]+$/, BADW = /فشل|غبي|أحمق|أقل من|أفضل من|الأول على|الأفضل|الأسرع|ترتيب/;
let ALL = [];
async function load() { const r = await sb.from("pf_badges").select("*").order("sort_order").limit(200); if (r.error) throw r.error; ALL = r.data || []; }
const kindOf = (r) => (r && r.paths != null ? "paths" : "count");
function ruleText(r) {
  if (!r) return "—";
  if (r.paths != null) return `إكمال ${r.paths} مسار تعليمي${(r.only || []).length ? " من مسارات محددة" : ""}`;
  const ds = (r.c || []).map((c) => [(c.src || []).map((s) => (SRC.find((x) => x[0] === s) || [, s])[1]).join(" + "), (SUBJ.concat(SKL).find((x) => x[0] === c.tx) || [, ""])[1], (c.items || []).length ? `${c.items.length} عنصر محدد` : ""].filter(Boolean).join(" · ") || "أي نشاط مكتمل");
  return `إكمال ${r.n} من: ${ds.join(" أو ")}`;
}
function check(d) {
  const m = [], t = (x) => String(x == null ? "" : x).trim(), r = d.rule || {};
  if (!/^[a-z0-9_]{2,40}$/.test(t(d.slug))) m.push("المعرّف (أحرف إنجليزية صغيرة وأرقام و_)");
  if (t(d.title).length < 3 || t(d.title).length > 60 || !AR.test(t(d.title)) || BADW.test(d.title)) m.push("اسم الشارة (عربي مشجع بلا مقارنة)");
  if (t(d.descr).length < 10 || t(d.descr).length > 200 || BADW.test(d.descr)) m.push("وصف الشارة (١٠ إلى ٢٠٠ حرف بلا مقارنة أو ترتيب)");
  if (!ART.some((a) => a[0] === d.art)) m.push("الرسمة");
  if (!["active", "hidden"].includes(d.status)) m.push("الحالة");
  if (r.paths != null) { if (!(+r.paths >= 1 && +r.paths <= 50)) m.push("عدد المسارات (١ إلى ٥٠)"); if (r.only && r.only.some((s) => !/^[a-z0-9-]{3,60}$/.test(s))) m.push("معرّفات المسارات"); }
  else {
    if (!(+r.n >= 1 && +r.n <= 200)) m.push("عدد الإنجازات المطلوب (١ إلى ٢٠٠)");
    if (!Array.isArray(r.c) || !r.c.length || r.c.length > 4) m.push("شرط واحد على الأقل (حتى ٤)");
    (r.c || []).forEach((c) => { if ((c.src || []).some((s) => !SRC.some((x) => x[0] === s))) m.push("مصدر غير معروف"); if (c.tx && !/^(subject|skill):[a-z]+$/.test(c.tx)) m.push("تصنيف"); if ((c.items || []).some((i) => !/^[a-z]+:\S{1,120}$/.test(i) || !SRC.some((x) => x[0] === i.split(":")[0]))) m.push("عنصر محدد (مصدر:معرّف)"); });
  }
  return m;
}
function preview(d) {
  return `<div style="border:6px double #6d28d9;border-radius:16px;padding:16px;text-align:center;background:#fff;color:#2a1650"><img src="../images/icons/apple-touch-icon.png" width="48" height="48" alt=""><p style="margin:4px 0;font-weight:800;color:#4c1d95">منصة زاد التعليمية</p><p style="margin:0;color:#6b5b95">شهادة تقدير وإنجاز</p><p style="margin:6px 0 0">تُمنح إلى <b>اسم الطفل (يظهر إن أدخله ولي الأمر فقط)</b></p><h3 style="margin:6px 0;color:#4c1d95">${esc(d.title)}</h3><p style="margin:0 0 6px">${esc(d.descr)}</p><img src="../images/badges/${esc(d.art)}.svg" width="72" height="72" alt=""><p style="font-size:12px;color:#6b5b95;margin:6px 0 0">شهادة تقديرية من منصة زاد التعليمية، وليست شهادة رسمية ولا اعتمادًا أكاديميًا.</p></div>`;
}
function editor(b) {
  const isNew = !b, d = b || { slug: "", title: "", descr: "", art: "star", status: "hidden", cert: false, sort_order: (ALL.length + 1) * 10, rule: { n: 1, c: [{ tx: "" }] } };
  const r = d.rule || {}, kind = kindOf(r), cl = (r.c && r.c.length ? r.c : [{}]).slice(0, 4);
  const sel = (id, opts, v) => `<select id="${id}">${opts.map(([k, l]) => `<option value="${esc(k)}" ${k === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  const clause = (c, i) => `<div class="card" data-c="${i}"><b>شرط ${i + 1}</b><div class="chips">${SRC.map(([k, l]) => `<button type="button" class="chip ${(c.src || []).includes(k) ? "on" : ""}" data-s="${k}">${l}</button>`).join("")}</div><small>اتركه بلا اختيار ليشمل أي نوع نشاط.</small><div style="display:flex;gap:8px;flex-wrap:wrap">${sel("sj" + i, SUBJ, (c.tx || "").startsWith("subject") ? c.tx : "")}${sel("sk" + i, SKL, (c.tx || "").startsWith("skill") ? c.tx : "")}</div><label class="f"><span>ربط بأنشطة محددة (اختياري، سطر لكل عنصر بصيغة مصدر:معرّف مثل acts:my-slug)</span><textarea id="it${i}" rows="2" dir="ltr">${esc((c.items || []).join("\n"))}</textarea></label></div>`;
  const s = sheet(`<h3>${isNew ? "شارة جديدة" : "تعديل الشارة"}</h3>
  <label class="f"><span>المعرّف (لا يتغير بعد الإنشاء)</span><input id="bgs" ${isNew ? "" : "disabled"} dir="ltr" value="${esc(d.slug)}"></label>
  <label class="f"><span>اسم الشارة</span><input id="bgt" maxlength="60" value="${esc(d.title)}"></label>
  <label class="f"><span>الوصف (يوضح الشرط لولي الأمر)</span><textarea id="bgd" rows="2" maxlength="200">${esc(d.descr)}</textarea></label>
  <label class="f"><span>الرسمة (رسومات أصلية مرفقة بالموقع)</span><div style="display:flex;gap:6px;flex-wrap:wrap" id="bga">${ART.map(([k, l]) => `<button type="button" class="chip ${d.art === k ? "on" : ""}" data-a="${k}" title="${esc(l)}"><img src="../images/badges/${k}.svg" width="40" height="40" alt="${esc(l)}"></button>`).join("")}</div></label>
  <label class="f"><span>نوع الشرط</span>${sel("bgk", [["count", "إكمال عدد من الأنشطة"], ["paths", "إكمال مسارات تعليمية"]], kind)}</label>
  <div id="bgc" ${kind === "count" ? "" : "hidden"}><label class="f"><span>العدد المطلوب (كل نشاط يُحتسب مرة واحدة)</span><input type="number" id="bgn" min="1" max="200" value="${esc(r.n || 1)}"></label>${cl.map(clause).join("")}<small>يكفي تحقق أحد الشروط (أو).</small></div>
  <div id="bgp" ${kind === "paths" ? "" : "hidden"}><label class="f"><span>عدد المسارات المكتملة</span><input type="number" id="bgpn" min="1" max="50" value="${esc(r.paths || 1)}"></label><label class="f"><span>ربط بمسارات محددة (اختياري، معرّف لكل سطر)</span><textarea id="bgpo" rows="2" dir="ltr">${esc((r.only || []).join("\n"))}</textarea></label></div>
  <label class="f"><span><input type="checkbox" id="bgce" ${d.cert ? "checked" : ""}> تتيح شهادة إنجاز مرتبطة بهذه الشارة</span></label>
  <label class="f"><span>الحالة</span>${sel("bgst", [["hidden", "موقوفة (لا تظهر للأطفال)"], ["active", "مفعّلة"]], d.status)}</label>
  <label class="f"><span>الترتيب في العرض</span><input type="number" id="bgo" value="${esc(d.sort_order)}"></label>
  <div id="bgpv"></div><p id="bge" style="color:var(--no);font-weight:700"></p>
  <div class="row"><button class="btn g" id="bgpr">معاينة الشهادة</button><button class="btn" id="bgsv">حفظ</button><button class="btn g" id="bgx">إغلاق</button></div>`);
  $("#bgx", s).onclick = closeSheet;
  let art = d.art;
  $$("#bga [data-a]", s).forEach((x) => (x.onclick = () => { art = x.dataset.a; $$("#bga [data-a]", s).forEach((y) => y.classList.toggle("on", y === x)); }));
  $$("[data-c] [data-s]", s).forEach((x) => (x.onclick = () => x.classList.toggle("on")));
  $("#bgk", s).onchange = () => { const p = $("#bgk", s).value === "paths"; $("#bgc", s).hidden = p; $("#bgp", s).hidden = !p; };
  const read = () => {
    const lines = (id) => $(id, s).value.split("\n").map((x) => x.trim()).filter(Boolean);
    const rule = $("#bgk", s).value === "paths" ? Object.assign({ paths: parseInt($("#bgpn", s).value, 10) }, lines("#bgpo").length ? { only: lines("#bgpo") } : {}) : { n: parseInt($("#bgn", s).value, 10), c: $$("[data-c]", s).map((n, i) => { const c = {}, src = $$("[data-s].on", n).map((x) => x.dataset.s), tx = $("#sk" + i, s).value || $("#sj" + i, s).value, it = lines("#it" + i); if (src.length) c.src = src; if (tx) c.tx = tx; if (it.length) c.items = it; return c; }) };
    return { slug: $("#bgs", s).value.trim(), title: $("#bgt", s).value.trim(), descr: $("#bgd", s).value.trim(), art, rule, cert: $("#bgce", s).checked, status: $("#bgst", s).value, sort_order: parseInt($("#bgo", s).value, 10) || 100 };
  };
  $("#bgpr", s).onclick = () => { const x = read(); $("#bgpv", s).innerHTML = preview(x); };
  $("#bgsv", s).onclick = async () => {
    const x = read(), ms = check(x); if (ms.length) { $("#bge", s).textContent = "صحّح: " + ms.join("، "); return; }
    if (x.status === "active" && !confirm("تفعيل الشارة يجعلها تظهر وتُمنح للأطفال فورًا. هل عاينت الشهادة والشرط؟")) return;
    try { x.updated_at = new Date().toISOString(); const q = await sb.from("pf_badges").upsert(x, { onConflict: "slug" }); if (q.error) throw q.error; toast("تم الحفظ"); closeSheet(); view(window.__bm); } catch (e) { fail(e); }
  };
}
async function view(m) {
  window.__bm = m;
  try { await load(); } catch (e) { m.innerHTML = '<p class="mut">تعذّر تحميل الشارات.</p>'; return; }
  m.innerHTML = `<button class="chip" onclick="window.__go('more')">→ رجوع</button><p class="mut" style="margin-top:8px">الشارة تُمنح على جهاز الطفل بعد إكمال فعلي مسجَّل فقط، ولا تُحذف من هنا بل تُوقَف. الشارات الحالية: ${ALL.length}، المفعّلة: ${ALL.filter((x) => x.status === "active").length}.</p><div class="row"><button class="btn" id="bgnw">+ شارة جديدة</button></div><div id="bgl">${ALL.map((b) => `<div class="item" data-b="${esc(b.slug)}"><img src="../images/badges/${esc(b.art)}.svg" width="44" height="44" alt=""><div class="tx"><b>${esc(b.title)}</b><small>${esc(ruleText(b.rule))}${b.cert ? " · مع شهادة" : ""} · ${b.status === "active" ? "مفعّلة" : "موقوفة"}</small></div><button class="btn g" data-e>تعديل</button><button class="btn g" data-t>${b.status === "active" ? "إيقاف" : "تفعيل"}</button></div>`).join("") || '<p class="mut">لا شارات.</p>'}</div>`;
  $("#bgnw", m).onclick = () => editor(null);
  $$("[data-b]", m).forEach((n) => { const b = ALL.find((x) => x.slug === n.dataset.b); $("[data-e]", n).onclick = () => editor(b); $("[data-t]", n).onclick = async () => { const to = b.status === "active" ? "hidden" : "active"; if (to === "active" && !confirm("تفعيل الشارة يجعلها تُمنح للأطفال فورًا. متابعة؟")) return; try { const q = await sb.from("pf_badges").update({ status: to, updated_at: new Date().toISOString() }).eq("slug", b.slug); if (q.error) throw q.error; toast("تم"); view(m); } catch (e) { fail(e); } }; });
}
SUB.badgesadm = { title: "إدارة الإنجازات", fn: view };
})();
