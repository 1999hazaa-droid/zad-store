/* تعديل محتوى ألعاب عمر ٤ (الأشياء، الحروف، المباني، خطوات المطبخ، أشياء العدّ) من لوحة التحكم — يحفظ في game_content عبر دالة للمالك فقط. */
(function () {
"use strict";
async function edit(g, U) {
  const { sb, $, $$, esc, toast, sheet, closeSheet } = U, Z = window.ZA4;
  const res = await sb.from("game_content").select("data").eq("game_id", g.id);
  if (res.error) return toast("يلزم تشغيل سكربت قاعدة البيانات أولًا");
  const saved = (res.data && res.data[0] && res.data[0].data) || {};
  const schema = Z.schema[g.id];
  /* قائمة الصور المعتمدة المستعملة في الألعاب مع اسم يدلّ عليها */
  const pics = new Map();
  Object.keys(Z.data.img).forEach((k) => pics.has(Z.data.img[k]) || pics.set(Z.data.img[k], Z.data.names[k]));
  Z.data.letters.forEach(([, , word, pic]) => pics.has(pic) || pics.set(pic, word));
  Z.data.recipes.forEach((r) => r.s.forEach(([text, a, b]) => [a, b].forEach((p) => p && !pics.has(p) && pics.set(p, text))));
  Z.data.healthy.forEach((h) => h.forEach(([p, n]) => pics.has(p) || pics.set(p, n)));
  const field = ([k, label, type], v) => type === "text"
    ? `<input data-f="${k}" value="${esc(v || "")}" placeholder="${label}" maxlength="60" style="flex:1 1 100%">`
    : `<label style="flex:1 1 45%">${label}<select data-f="${k}" style="max-width:100%"><option value="">— بلا —</option>${v && !pics.has(v) ? `<option value="${esc(v)}" selected>${esc(v)}</option>` : ""}${[...pics].map(([p, n]) => `<option value="${esc(p)}"${p === v ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>`;
  const fixed = (key) => key === "names";
  const row = (key, fields, r, open) => `<details class="a4r" data-k="${key}"${open ? " open" : ""} style="border:1px solid #e4d9ff;border-radius:10px;padding:8px;margin:6px 0"><summary>${esc(r[fields[0][0]] || "جديد")}</summary><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${fields.map((f) => field(f, r[f[0]])).join("")}${fixed(key) ? "" : '<button type="button" class="chip x">حذف</button>'}</div></details>`;
  const s = sheet(`<h2>محتوى ${esc(g.t)}</h2><p class="mut">التعديل يغيّر ما يراه الطفل وما تنطقه البومة. القائمة الأقل من الحد الأدنى تبقى على الأصل.</p>` +
    schema.map(([key, label, min, fields]) => `<h3>${esc(label)}${fixed(key) ? "" : ` (${min} على الأقل)`}</h3><div id="a4-${key}">${(Array.isArray(saved[key]) ? saved[key] : Z.rowsOf(g.id, key)).map((r) => row(key, fields, r)).join("")}</div>${fixed(key) ? "" : `<button type="button" class="chip a4add" data-k="${key}">إضافة</button>`}`).join("") +
    `<button class="btn" id="a4save" style="margin-top:12px">حفظ المحتوى</button>`);
  s.addEventListener("click", (e) => {
    if (e.target.classList.contains("x")) e.target.closest(".a4r").remove();
    if (e.target.classList.contains("a4add")) { const k = e.target.dataset.k; $("#a4-" + k, s).insertAdjacentHTML("beforeend", row(k, schema.find((x) => x[0] === k)[3], {}, true)); }
  });
  $("#a4save", s).onclick = async () => {
    const out = {};
    for (const [key, label, min, fields] of schema) {
      const rows = $$(`.a4r[data-k="${key}"]`, s).map((d) => Object.fromEntries(fields.map(([k]) => [k, d.querySelector(`[data-f="${k}"]`).value.trim().replace(/\s+/g, " ")])));
      const bad = rows.findIndex((r) => !Z.check(fields, r));
      if (bad >= 0) return toast(`${label}: الصف ${bad + 1} ناقص`);
      if (rows.length < min) return toast(`${label}: أضف ${min} على الأقل`);
      if (key !== "names" && new Set(rows.map((r) => JSON.stringify(r))).size !== rows.length) return toast(`${label}: يوجد تكرار`);
      out[key] = rows;
    }
    const r = await sb.rpc("game_content_save", { p: { game_id: g.id, data: out } });
    if (r.error) return toast("تعذّر الحفظ: " + (r.error.message || "").replace(/^.*?:\s*/, ""));
    closeSheet();
    toast("تم الحفظ ✓");
  };
}
function button(g, host, U) {
  const Z = window.ZA4;
  if (!Z || !Z.schema[g.id]) return;
  const b = document.createElement("button");
  b.className = "btn";
  b.style.marginTop = "10px";
  b.textContent = "تعديل المحتوى";
  (host.querySelector("#gmv") || host.lastElementChild).after(b);
  b.onclick = () => edit(g, U);
}
window.ZA4ADM = { button };
})();
