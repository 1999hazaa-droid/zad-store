/* نظرة عامة وبحث إداري — للقراءة فقط (لا يكتب في القاعدة). نفس تسجيل الدخول وصلاحيات لوحة زاد.
   الأرقام تُقرأ من جداول الموقع الفعلية وملفات الألعاب؛ لا أرقام ثابتة. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, SUB, go } = Z;
const TB = [
  ["bank_items", "موارد بنك الأنشطة", "bankadm"], ["activities", "الأنشطة", "activitiesadm"], ["stories", "القصص", "storiesadm"],
  ["qz_quizzes", "الاختبارات", "quizadm"], ["life_items", "مهارات الحياة", "lifeadm"], ["ready_items", "الجاهز للاستخدام", "readyadm"],
  ["val_items", "القيم", "valadm"], ["exp_items", "الاستكشاف", "expadm"], ["proj_items", "المشاريع", "projadm"],
  ["video_items", "الفيديو", "videoadm"], ["song_items", "الأناشيد", "songadm"]
];
const ST = { published: "منشور", draft: "مسودة", unpublished: "غير منشور", hidden: "مخفي" };
const stl = (s) => ST[s] || s || "—";
const CSS = `.ov *{box-sizing:border-box}.ov .gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}.ov .cd{background:#fff;border:1px solid #e4d9ff;border-radius:14px;padding:12px}.ov .cd b{display:block;font-size:26px;color:#5B2FC9}.ov .cd small{color:#666}.ov .row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.ov input,.ov select{padding:9px;border:1px solid #cdbdf5;border-radius:10px;font:inherit;min-width:0}.ov .rs{background:#fff;border:1px solid #e4d9ff;border-radius:12px;padding:10px;margin:6px 0;display:flex;gap:8px;align-items:center;justify-content:space-between}.ov .tg{display:inline-block;background:#5B2FC9;color:#fff;border-radius:8px;padding:1px 8px;font-size:12px;margin-inline-end:6px}.ov .mut{color:#666}`;
const ctx = { files: [], res: [], games: [], err: [] };
async function cnt(tb) { const r = await sb.from(tb).select("status"); if (r.error) { ctx.err.push(tb); return []; } return r.data || []; }
async function load() {
  ctx.files = []; ctx.res = []; ctx.games = []; ctx.err = [];
  const p = await sb.from("products").select("id,name,lib_section,lib_status,lib_levels,price,is_visible").not("lib_section", "is", null).limit(3000);
  if (p.error) ctx.err.push("products"); else ctx.files = (p.data || []).map((x) => ({ k: "file", id: x.id, t: x.name, st: x.lib_status || (x.is_visible ? "published" : "unpublished"), lv: x.lib_levels || [], free: Number(x.price) === 0, mod: "libadm" }));
  await Promise.all(TB.map(async ([tb, lab, mod]) => {
    const r = await sb.from(tb).select("title,status").limit(3000); if (r.error) { ctx.err.push(tb); return; }
    (r.data || []).forEach((x) => ctx.res.push({ k: tb === "qz_quizzes" ? "quiz" : "res", sub: lab, t: x.title, st: x.status, lv: [], mod }));
  }));
  try {
    const [c, g] = await Promise.all([fetch("../games/catalog.json").then((r) => r.json()), fetch("../games/registry.json").then((r) => r.json())]);
    const go_ = await sb.from("game_overrides").select("game_id,hidden").limit(2000), HID = new Set(((go_ && go_.data) || []).filter((x) => x.hidden).map((x) => x.game_id));
    const seen = new Set();
    (c || []).forEach((x) => { seen.add(x.id); ctx.games.push({ k: "game", t: x.t, st: HID.has(x.id) ? "hidden" : "published", lv: [], mod: "gamesadm" }); });
    Object.values((g && g.games) || {}).forEach((x) => { if (!seen.has(x.id)) ctx.games.push({ k: "game", t: x.title, st: x.status !== "approved" ? "legacy" : HID.has(x.id) ? "hidden" : "published", lv: [...(x.ages || []), ...(x.grades || [])], mod: "gamesadm" }); });
  } catch (e) { ctx.err.push("games"); }
}
const norm = (s) => String(s || "").replace(/[ً-ٰٟـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim().toLowerCase();
const pub = (a) => a.filter((x) => x.st === "published").length;
function paint(m) {
  const all = [...ctx.files, ...ctx.res, ...ctx.games], P = pub(all);
  const card = (n, l, s) => `<div class="cd"><b>${n}</b>${l}${s ? `<br><small>${s}</small>` : ""}</div>`;
  m.innerHTML = `<style>${CSS}</style><div class="ov"><button class="chip" onclick="window.__go('more')">→ رجوع</button>
<h3>نظرة عامة على زاد التعليمية</h3><p class="mut">كل الأرقام من البيانات الفعلية وقت فتح الصفحة.</p>
<div class="gr">${card(ctx.files.length, "الملفات التعليمية", `منشور ${pub(ctx.files)} · غير منشور ${ctx.files.length - pub(ctx.files)}`)}${card(ctx.res.filter((x) => x.k === "res").length, "موارد المكتبة التعليمية", `منشور ${pub(ctx.res.filter((x) => x.k === "res"))} · غير منشور ${ctx.res.filter((x) => x.k === "res" && x.st !== "published").length}`)}${card(ctx.games.filter((x) => x.st !== "legacy").length, "الألعاب المجانية المعتمدة", ctx.games.some((x) => x.st === "legacy") ? `${ctx.games.filter((x) => x.st === "legacy").length} قديمة غير معتمدة` : "")}${card(ctx.res.filter((x) => x.k === "quiz").length, "الاختبارات")}${card(P, "إجمالي المحتوى المنشور", `غير منشور ${all.length - P - ctx.games.filter((x) => x.st === "legacy").length}`)}</div>
${ctx.err.length ? `<p class="mut">تعذّرت قراءة: ${ctx.err.map(esc).join("، ")} (قد لا تملك صلاحية أو لا يوجد اتصال).</p>` : ""}
<h4>بحث إداري</h4><div class="row"><input id="ovq" type="search" placeholder="ابحث عن ملف أو مورد أو لعبة" style="flex:1 1 200px"><select id="ovk"><option value="">كل الأنواع</option><option value="file">ملفات تعليمية</option><option value="res">موارد المكتبة</option><option value="game">ألعاب</option><option value="quiz">اختبارات</option></select><select id="ovs"><option value="">كل الحالات</option><option value="published">منشور</option><option value="unpublished">غير منشور</option><option value="draft">مسودة</option><option value="hidden">مخفي</option></select><select id="ovl"><option value="">كل الأعمار والصفوف</option>${["a2", "a3", "a4", "a5", "a6", "g1", "g2", "g3", "g4"].map((l) => `<option value="${l}">${l[0] === "a" ? l.slice(1) + " سنوات" : "الصف " + l.slice(1)}</option>`).join("")}</select><button class="chip" id="ovc">مسح</button></div>
<div id="ovr"></div></div>`;
  const KL = { file: "ملف تعليمي", res: "مورد", game: "لعبة", quiz: "اختبار" };
  const run = () => {
    const q = norm($("#ovq", m).value), k = $("#ovk", m).value, s = $("#ovs", m).value, l = $("#ovl", m).value;
    const out = all.filter((x) => (!q || norm(x.t).includes(q)) && (!k || x.k === k) && (!s || x.st === s) && (!l || (x.lv || []).includes(l)));
    $("#ovr", m).innerHTML = `<p class="mut">${out.length} نتيجة${out.length > 100 ? " (يعرض أول 100)" : ""}</p>` + out.slice(0, 100).map((x, i) => `<div class="rs"><span><span class="tg">${KL[x.k]}</span>${esc(x.t)} <small class="mut">· ${esc(stl(x.st))}${x.sub ? " · " + esc(x.sub) : ""}</small></span>${x.mod ? `<button class="chip" data-m="${x.mod}">فتح في الإدارة</button>` : ``}</div>`).join("");
    $$("[data-m]", m).forEach((b) => (b.onclick = () => go(b.dataset.m)));
  };
  ["ovq", "ovk", "ovs", "ovl"].forEach((id) => $("#" + id, m).addEventListener("input", run));
  $("#ovc", m).onclick = () => { $("#ovq", m).value = ""; ["ovk", "ovs", "ovl"].forEach((id) => ($("#" + id, m).value = "")); run(); };
  run();
}
SUB.overviewadm = { title: "نظرة عامة وبحث", fn: async function (m) {
  m.innerHTML = '<button class="chip" onclick="window.__go(\'more\')">→ رجوع</button><p class="mut">جارٍ التحميل…</p>';
  const me = await sb.rpc("quality_my");
  if (me.error || !me.data || !(me.data.roles || []).length) { m.innerHTML = '<button class="chip" onclick="window.__go(\'more\')">→ رجوع</button><p class="mut">ليست لديك صلاحية الدخول إلى هذه الصفحة.</p>'; return; }
  await load(); paint(m);
} };
window.__overviewTest = { load, paint, ctx };
})();
