/* إدارة رفاق زاد: الأسماء والأوصاف والصور وشروط الفتح (جدول zad_companions). معاينة: ?rifaq=1
   الرفيق لا يُحذف (يُخفى)، ومن فتحه طفل يبقى له. */
(function () {
"use strict";
const Z = window.__zp, R = window.ZRIF; if (!Z || !R || !R.on) return;
const { sb, $, $$, esc, toast, sheet, closeSheet, fail, SUB } = Z;
const pic = (img) => (/^https:/.test(img) ? img : "../images/" + img);
let ROWS = [], NEEDSQL = false;
async function load() {
  const r = await sb.from("zad_companions").select("*").limit(200);
  NEEDSQL = !!r.error; ROWS = r.data || [];
}
function toBlob(file) {
  return new Promise((res, rej) => {
    const im = new Image(), u = URL.createObjectURL(file);
    im.onload = () => {
      const k = Math.min(1, 320 / Math.max(im.width, im.height)), c = document.createElement("canvas");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u); c.toBlob((b) => (b ? res(b) : rej(new Error("تعذر تجهيز الصورة"))), "image/png");
    };
    im.onerror = () => rej(new Error("الملف ليس صورة"));
    im.src = u;
  });
}
function editor(d, m) {
  const isNew = !d;
  d = d || { id: "c_" + Date.now().toString(36), img: "zad/1f43b.webp", name: "", descr: "", cond_type: "games", cond_n: 5, starter: false, hidden: false, sort: 1000 };
  const s = sheet(`<h3>${isNew ? "رفيق جديد" : "تعديل: " + esc(d.name)}</h3>
  <div style="text-align:center"><img id="rfp" src="${esc(pic(d.img))}" alt="" width="96" height="96" style="object-fit:contain"></div>
  <label class="f"><span>الاسم</span><input id="rfn" maxlength="20" value="${esc(d.name)}"></label>
  <label class="f"><span>وصف قصير (ما يميزه)</span><input id="rfd" maxlength="60" value="${esc(d.descr)}"></label>
  <label class="f"><span>صورة من رسومات الرفاق</span><select id="rfi"><option value="">الصورة الحالية</option>${R.DEF.map((x) => `<option value="${x.img}">${esc(x.name)}</option>`).join("")}</select></label>
  <label class="f"><span>أو ارفع صورة جديدة (خلفية شفافة أفضل)</span><input type="file" id="rff" accept="image/png,image/jpeg,image/webp"></label>
  <label class="f"><span>شرط الفتح</span><select id="rft">${Object.entries(R.COND).map(([k, v]) => `<option value="${k}"${k === d.cond_type ? " selected" : ""}>${v[0]}</option>`).join("")}</select></label>
  <label class="f"><span>العدد المطلوب</span><input type="number" id="rfc" min="1" max="200" value="${esc(d.cond_n)}"></label>
  <p class="mut" id="rfx"></p>
  <label class="f"><span><input type="checkbox" id="rfs"${d.starter ? " checked" : ""}> من رفاق البداية (يختار الطفل واحدًا منهم مجانًا)</span></label>
  <label class="f"><span><input type="checkbox" id="rfh"${d.hidden ? " checked" : ""}> مخفي (لا يظهر لمن لم يفتحه)</span></label>
  <label class="f"><span>الترتيب</span><input type="number" id="rfo" value="${esc(d.sort)}"></label>
  <div class="row"><button class="btn" id="rfsv">حفظ</button><button class="btn g" id="rfq">إغلاق</button></div>`);
  let img = d.img, blob = null;
  const show = () => ($("#rfx", s).textContent = "يرى الطفل: " + R.COND[$("#rft", s).value][1](+$("#rfc", s).value || 1));
  show(); $("#rft", s).onchange = show; $("#rfc", s).oninput = show;
  $("#rfi", s).onchange = (e) => { if (!e.target.value) return; img = e.target.value; blob = null; $("#rff", s).value = ""; $("#rfp", s).src = pic(img); };
  $("#rff", s).onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { blob = await toBlob(f); $("#rfp", s).src = URL.createObjectURL(blob); } catch (x) { toast(x.message); } };
  $("#rfq", s).onclick = closeSheet;
  $("#rfsv", s).onclick = async () => {
    const name = $("#rfn", s).value.trim(), descr = $("#rfd", s).value.trim(), n = Math.floor(+$("#rfc", s).value);
    if (name.length < 2) return toast("اكتب اسمًا من حرفين على الأقل");
    if (descr.length < 2) return toast("اكتب وصفًا قصيرًا");
    if (!(n >= 1 && n <= 200)) return toast("العدد من ١ إلى ٢٠٠");
    if (/[<>"&]/.test(name + descr)) return toast("لا تستخدم الرموز < > \" &");
    if (NEEDSQL) return toast("يلزم تشغيل سكربت قاعدة البيانات أولًا");
    const btn = $("#rfsv", s); btn.disabled = true;
    try {
      if (blob) {
        const path = `companions/${d.id}-${Date.now()}.png`;
        const up = await sb.storage.from("library").upload(path, blob, { contentType: "image/png", cacheControl: "31536000", upsert: false });
        if (up.error) throw up.error;
        img = sb.storage.from("library").getPublicUrl(path).data.publicUrl;
      }
      const q = await sb.rpc("zad_companion_save", { p: { id: d.id, name, descr, img, cond_type: $("#rft", s).value, cond_n: n, starter: $("#rfs", s).checked, hidden: $("#rfh", s).checked, sort: Math.floor(+$("#rfo", s).value) || 0 } });
      if (q.error) throw q.error;
      toast("تم الحفظ"); closeSheet(); view(m);
    } catch (e) { btn.disabled = false; fail(e); }
  };
}
async function view(m) {
  try { await load(); } catch (e) { return fail(e); }
  const list = R.merge(ROWS);
  m.innerHTML = `<p class="mut">${NEEDSQL ? "⚠️ الحفظ من اللوحة يبدأ بعد تشغيل سكربت قاعدة البيانات. المعروض الآن هو القيم الافتراضية." : "تعديلاتك تظهر للأطفال عند فتح صفحة الألعاب من جديد."}</p>
  <button class="btn" id="rfnew">+ رفيق جديد</button>
  ${list.map((d) => `<div class="item" data-r="${esc(d.id)}"><div class="ph"><img src="${esc(pic(d.img))}" alt="" width="44" height="44" style="object-fit:contain"></div><div class="tx"><b>${esc(d.name)}${d.hidden ? " (مخفي)" : ""}${d.starter ? " · بداية" : ""}</b><small>${esc(R.COND[d.cond_type][1](d.cond_n))}</small></div><button class="chip">تعديل</button></div>`).join("")}`;
  $("#rfnew", m).onclick = () => editor(null, m);
  $$("[data-r]", m).forEach((n) => (n.onclick = () => editor(list.find((x) => x.id === n.dataset.r), m)));
}
SUB.rifaqadm = { title: "إدارة رفاق زاد", fn: view };
})();
