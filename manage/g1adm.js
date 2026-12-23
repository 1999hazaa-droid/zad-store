/* تعديل محتوى ألعاب الصف الأول (الأسئلة والإجابات والصور والأصوات) من لوحة التحكم.
   يحفظ في game_content عبر دالة للمالك فقط. رفع الصور والأصوات يستعمل أداة الرفع القائمة في اللوحة (مخزن quiz-media). */
(function () {
"use strict";
const SENTINEL = "__up";
/* رابط المشروع من رابط عام في مخزن الرفع، لقبول الصور والأصوات المرفوعة منه فقط */
const DBU = (sb) => ({ url: sb.storage.from("quiz-media").getPublicUrl("x").data.publicUrl.split("/storage/")[0] });
/* كل الصور المستعملة في الألعاب */
function pictures(Z) {
  const set = new Set();
  Object.keys(Z.lists).forEach((key) => Z.lists[key].f.filter((f) => f.type === "pic").forEach((f) => Z.data[key].forEach((r) => r[f.k] && set.add(r[f.k]))));
  return [...set];
}
function button(g, host, U) {
  const Z = window.ZADG1_ADM;
  if (!Z || !Z.schema[g.id]) return;
  const b = document.createElement("button");
  b.className = "btn";
  b.style.marginTop = "10px";
  b.textContent = "تعديل المحتوى والأسئلة والصور والأصوات";
  (host.querySelector("#gmv") || host.lastElementChild).after(b);
  b.onclick = () => edit(g, U);
}
/* اسم عربي لكل صورة من أول صف يستعملها */
function names(Z) {
  const map = {};
  Object.keys(Z.lists).forEach((key) => Z.data[key].forEach((r) => {
    [["pic", r.name || r.word || (r.text || r.s1 || "").slice(0, 22)], ["toolpic", r.tool], ["p1", r.n1], ["p2", r.n2], ["p3", r.n3], ["pic2", ""]].forEach(([k, n]) => { if (r[k] && n && !map[r[k]]) map[r[k]] = n; });
  }));
  return map;
}
async function edit(g, U) {
  const { sb, $, $$, esc, toast, sheet, closeSheet } = U, Z = window.ZADG1_ADM, QH = window.__zp.QH;
  const res = await sb.from("game_content").select("data").eq("game_id", g.id);
  if (res.error) return toast("يلزم تشغيل سكربت قاعدة البيانات أولًا");
  const saved = (res.data && res.data[0] && res.data[0].data) || {};
  const pics = pictures(Z), nm = names(Z);
  const st = "width:100%;min-width:0";
  const field = (f, v) => {
    const lab = `<label style="flex:1 1 100%;font-size:13px">${esc(f.l)}`;
    if (f.type === "bool") return `<label style="flex:1 1 100%"><input type="checkbox" data-f="${f.k}"${v && v !== "0" ? " checked" : ""}> ${esc(f.l)}</label>`;
    if (f.type === "sel") return `${lab}<select data-f="${f.k}" style="${st}">${f.opts.map(([k, l]) => `<option value="${k}"${k === v ? " selected" : ""}>${l}</option>`).join("")}</select></label>`;
    if (f.type === "pic") {
      const up = /^https:/.test(v || "");
      return `<div class="g1pf" data-f="${f.k}" style="flex:1 1 100%;font-size:13px">${esc(f.l)}<select style="${st}">${f.opt ? '<option value="">— بلا —</option>' : ""}${pics.map((p) => `<option value="${esc(p)}"${p === v ? " selected" : ""}>${esc(nm[p] || p)}</option>`).join("")}<option value="${SENTINEL}"${up ? " selected" : ""}>صورة مرفوعة (أدناه)</option></select>${QH.mediaField("img", up ? v : "", "ارفع صورة جديدة")}</div>`;
    }
    return `${lab}<input data-f="${f.k}" value="${esc(v == null ? "" : String(v))}"${f.type === "num" ? ' inputmode="numeric"' : ""} maxlength="120" style="${st}"></label>`;
  };
  const title = (r) => r.text || r.name || r.word || r.s1 || r.q || r.seq || r.n1 || (r.n != null ? String(r.n) : "جديد");
  const row = (key, r, open) => {
    const L = Z.lists[key];
    return `<details class="g1r" data-k="${key}"${open ? " open" : ""} style="border:1px solid #e4d9ff;border-radius:10px;padding:8px;margin:6px 0"><summary>${esc(title(r))}</summary><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${L.f.map((f) => field(f, r[f.k])).join("")}${key === "om" ? "" : `<div class="g1sf" style="flex:1 1 100%;font-size:13px">صوت يُقرأ بدل صوت البومة (اختياري)${QH.mediaField("snd", r.snd || "")}</div>`}${L.fixed ? "" : '<button type="button" class="chip x">حذف</button>'}</div></details>`;
  };
  const keys = Z.schema[g.id];
  const s = sheet(`<h2>محتوى ${esc(g.t)}</h2><p class="mut">التعديل يغيّر ما يراه الطفل وما تنطقه البومة. القائمة الأقل من الحد الأدنى تبقى على الأصل.</p>` +
    keys.map((key) => { const L = Z.lists[key]; return `<h3>${esc(L.l)}${L.fixed ? "" : ` (${L.min} على الأقل)`}</h3><div id="g1-${key}">${(Array.isArray(saved[key]) ? saved[key] : Z.data[key]).map((r) => row(key, r, key === "om")).join("")}</div>${L.fixed ? "" : `<button type="button" class="chip g1add" data-k="${key}">إضافة</button>`}`; }).join("") +
    `<button class="btn" id="g1save" style="margin-top:12px">حفظ المحتوى</button>`);
  QH.bindMedia(s);
  s.addEventListener("click", (e) => {
    if (e.target.classList.contains("x")) e.target.closest(".g1r").remove();
    if (e.target.classList.contains("g1add")) { $("#g1-" + e.target.dataset.k, s).insertAdjacentHTML("beforeend", row(e.target.dataset.k, {}, true)); QH.bindMedia(s); }
  });
  $("#g1save", s).onclick = async () => {
    const out = {};
    for (const key of keys) {
      const L = Z.lists[key];
      const rows = $$(`.g1r[data-k="${key}"]`, s).map((d) => {
        const o = {};
        L.f.forEach((f) => {
          const w = d.querySelector(`[data-f="${f.k}"]`);
          if (f.type === "bool") o[f.k] = w.checked ? 1 : 0;
          else if (f.type === "pic") { const up = w.querySelector("[data-mf] input[type=text]").value.trim(), sel = w.querySelector("select").value; o[f.k] = up || (sel === SENTINEL ? "" : sel); }
          else if (f.type === "num") o[f.k] = w.value.trim() === "" ? "" : Number(w.value.trim().replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)));
          else o[f.k] = w.value.trim().replace(/\s+/g, " ");
        });
        const snd = d.querySelector(".g1sf input[type=text]"); if (snd && snd.value.trim()) o.snd = snd.value.trim();
        return o;
      });
      const bad = rows.findIndex((r) => !Z.check(key, r, DBU(sb)));
      if (bad >= 0) return toast(`${L.l}: الصف ${bad + 1} ناقص أو غير صحيح`);
      if (rows.length < L.min) return toast(`${L.l}: أضف ${L.min} على الأقل`);
      if ((key === "qp" || key === "ql") && [1, 2, 3].some((l) => !rows.some((r) => r.lv === l))) return toast(`${L.l}: أضف صفًّا لكل مستوى`);
      if (!L.fixed && new Set(rows.map((r) => JSON.stringify(r))).size !== rows.length) return toast(`${L.l}: يوجد تكرار`);
      out[key] = rows;
    }
    if (new TextEncoder().encode(JSON.stringify(out)).length > 29000) return toast("المحتوى أكبر من المسموح، احذف بعض الصفوف");
    const r = await sb.rpc("game_content_save", { p: { game_id: g.id, data: out } });
    if (r.error) return toast("تعذّر الحفظ: " + (r.error.message || "").replace(/^.*?:\s*/, ""));
    closeSheet();
    toast("تم الحفظ ✓");
  };
}
window.ZADG1ADM = { button };
})();
