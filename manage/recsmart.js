/* إدارة التوصيات التعليمية «مقترحات تعليمية لك»: مراجعة القواعد، التغطية، إخفاء مقترح، الأولويات، والمحتوى ناقص التصنيف.
   تعمل على المحتوى الحقيقي فقط (فهرس البحث + التصنيف الموحد) وتكتب في rec_overrides (حالة وأولوية فقط). للمالك فقط كبقية إدارة التوصيات. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, fail, SUB } = Z;
const F = () => window.ZFIND, R = () => window.ZREC;
let TAB = "cov", OV = new Map(), Q = "";
const SRCN = { lib: "ملف تعليمي", acts: "نشاط", bank: "بنك الأنشطة", proj: "مشروع", life: "مهارة حياتية", ready: "جاهز", val: "قيمة", exp: "تجربة", vid: "فيديو", songs: "أنشودة", stories: "قصة", games: "لعبة", quiz: "اختبار", paths: "مسار" };
const tn = (s) => SRCN[s] || s;
async function loadOv() { const q = await sb.from("rec_overrides").select("src,slug,status,priority").limit(2000); OV = new Map((q.error ? [] : q.data || []).map((o) => [o.src + ":" + o.slug, o])); }
const hasLv = (it) => [...(it.tx || [])].some((k) => /^(age|grade):/.test(k));
const hasTop = (it) => [...(it.tx || [])].some((k) => /^(subject|skill):/.test(k));
function cov() {
  const r = R(), L = r.LEVELS, G = r.GROUPS;
  const rows = L.map((l) => { const p = r.pool({ lv: l.k, subj: "", skill: "" }); const o = r.options({ lv: l.k, subj: "", skill: "" }); return `<tr><td>${esc(l.label)}</td>${G.map((g) => `<td>${(p[g.id] || []).length}</td>`).join("")}<td><b>${o.total}</b></td><td>${esc(o.skills.map((s) => s.label).join("، ") || "—")}</td></tr>`; }).join("");
  const all = F().X.all || [], elig = all.filter((i) => i.tx && i.tx.size), lvOnly = all.filter((i) => !i.hidden && !hasLv(i)).length, noTop = all.filter((i) => !i.hidden && hasLv(i) && !hasTop(i)).length;
  return `<div class="card"><b>العناصر المؤهلة لكل مستوى</b><div style="overflow:auto"><table class="tbl" style="width:100%;font-size:13px"><thead><tr><th>المستوى</th>${G.map((g) => `<th>${esc(g.t)}</th>`).join("")}<th>المجموع</th><th>المهارات المتاحة</th></tr></thead><tbody>${rows}</tbody></table></div></div>
  <div class="card"><b>اكتمال التصنيف</b><p class="mut">في الفهرس ${all.length} عنصرًا: ${elig.length} منها له تصنيف، و${lvOnly} بلا عمر أو صف (لا تُقترح أبدًا)، و${noTop} له مستوى بلا مادة أو مهارة (تُقترح بترتيب أدنى).</p></div>`;
}
function rules() {
  const c = R().cfg || {}, w = c.weights || {};
  const wl = { subject: "تطابق المادة", skill: "تطابق المهارة", priority: "وزن الأولوية اليدوية (لكل درجة)", classified: "عنصر مصنَّف بمادة أو مهارة", desc: "له وصف", image: "له صورة" };
  return `<div class="card"><b>قواعد الترتيب المعتمدة</b><ol>${(c.rules || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ol><p class="mut">المستوى (العمر/الصف) شرط لازم لا يُتجاوز: لا يظهر عنصر بلا تصنيف مطابق.</p></div>
  <div class="card"><b>أوزان الترتيب</b><ul>${Object.entries(wl).map(([k, l]) => `<li>${esc(l)}: ${esc(w[k])}</li>`).join("")}</ul><p class="mut">عدد المقترحات في كل مجموعة: ${esc(c.perGroup)}. تُعدَّل القيم من ملف recommend/rules.json عبر مراجعة ونشر، لا من هذه الشاشة.</p></div>`;
}
function items() {
  const all = (F().X.all || []).filter((i) => !i.hidden), q = F().X.norm ? F().X.norm(Q) : Q.trim();
  const m = q ? all.filter((i) => (i.title || "").includes(Q.trim())).slice(0, 30) : [];
  const row = (it, src, slug, title) => { const o = OV.get(src + ":" + slug) || {}; return `<div class="item" data-k="${esc(src + ":" + slug)}"><div class="tx"><b>${esc(title)}</b><small>${esc(tn(src))}${o.status === "off" ? " · مخفي من المقترحات" : ""}</small></div><select data-st><option value="on" ${o.status !== "off" ? "selected" : ""}>يظهر</option><option value="off" ${o.status === "off" ? "selected" : ""}>مخفي</option></select><select data-pr aria-label="الأولوية">${[3, 2, 1, 0, -1, -2, -3].map((v) => `<option value="${v}" ${(o.priority || 0) === v ? "selected" : ""}>${v > 0 ? "+" + v : v}</option>`).join("")}</select><button class="btn" data-sv>حفظ</button></div>`; };
  const ex = [...OV.values()].filter((o) => o.status === "off" || (o.priority || 0) !== 0);
  return `<div class="card"><b>إخفاء مقترح أو تعديل أولويته</b><input id="rsq" type="search" placeholder="ابحث بعنوان المحتوى" value="${esc(Q)}" style="width:100%"><div id="rsl">${m.map((i) => row(i, i.src, i.slug, i.title)).join("") || '<p class="mut">اكتب جزءًا من العنوان لتظهر النتائج.</p>'}</div></div>
  <div class="card"><b>إعدادات قائمة (${ex.length})</b>${ex.map((o) => { const it = (F().X.all || []).find((i) => i.src === o.src && i.slug === o.slug); return row(it, o.src, o.slug, it ? it.title : o.slug); }).join("") || '<p class="mut">لا توجد إعدادات.</p>'}</div>`;
}
function under() {
  const all = (F().X.all || []).filter((i) => !i.hidden), a = all.filter((i) => !hasLv(i)), b = all.filter((i) => hasLv(i) && !hasTop(i));
  const li = (l) => l.slice(0, 40).map((i) => `<li>${esc(i.title)} <small>(${esc(tn(i.src))})</small></li>`).join("");
  return `<div class="card"><b>بلا عمر أو صف (${a.length}) — لا تُقترح</b><ul>${li(a) || "<li>لا يوجد</li>"}</ul>${a.length > 40 ? `<p class="mut">يُعرض أول ٤٠ فقط.</p>` : ""}</div>
  <div class="card"><b>بمستوى بلا مادة أو مهارة (${b.length})</b><ul>${li(b) || "<li>لا يوجد</li>"}</ul>${b.length > 40 ? `<p class="mut">يُعرض أول ٤٠ فقط.</p>` : ""}<button class="btn g" onclick="window.__go('taxadm')">فتح إدارة التصنيفات لربطها</button></div>`;
}
async function view(m) {
  m.innerHTML = '<p class="mut">جارٍ التحميل…</p>';
  try { await F().load(); await R().init(); await loadOv(); } catch (e) { m.innerHTML = '<p class="mut">تعذّر تحميل البيانات.</p>'; return; }
  const tabs = [["cov", "التغطية"], ["rl", "القواعد"], ["it", "الإخفاء والأولويات"], ["un", "ناقص التصنيف"]];
  m.innerHTML = `<button class="chip" onclick="window.__go('more')">→ رجوع</button><p class="mut" style="margin-top:8px">«مقترحات تعليمية لك» تُحسب على جهاز الزائر ولا تحفظ شيئًا عن الأطفال. التغييرات هنا تخص الإخفاء والأولوية فقط.</p><div class="chips" id="rst">${tabs.map(([k, l]) => `<button class="chip ${TAB === k ? "on" : ""}" data-t="${k}">${l}</button>`).join("")}</div><div id="rsb"></div>`;
  $$("#rst [data-t]", m).forEach((b) => (b.onclick = () => { TAB = b.dataset.t; view(m); }));
  const B = $("#rsb", m); B.innerHTML = TAB === "cov" ? cov() : TAB === "rl" ? rules() : TAB === "it" ? items() : under();
  if (TAB === "it") {
    const inp = $("#rsq", B); inp.oninput = () => { Q = inp.value; clearTimeout(inp._t); inp._t = setTimeout(() => { const pos = inp.selectionStart; B.innerHTML = items(); const n = $("#rsq", B); n.focus(); n.setSelectionRange(pos, pos); bind(B, m); n.oninput = inp.oninput; }, 250); };
    bind(B, m);
  }
}
function bind(B, m) {
  $$("[data-sv]", B).forEach((b) => (b.onclick = async () => {
    const n = b.closest("[data-k]"), k = n.dataset.k, i = k.indexOf(":"), src = k.slice(0, i), slug = k.slice(i + 1);
    const status = $("[data-st]", n).value, priority = parseInt($("[data-pr]", n).value, 10);
    if (!(priority >= -3 && priority <= 3) || !["on", "off"].includes(status)) return toast("قيمة غير صالحة");
    try { const q = await sb.from("rec_overrides").upsert({ src, slug, status, priority, updated_at: new Date().toISOString() }, { onConflict: "src,slug" }); if (q.error) throw q.error; toast("تم الحفظ"); await loadOv(); } catch (e) { fail(e); }
  }));
}
SUB.recsmart = { title: "إدارة التوصيات", fn: view };
})();
