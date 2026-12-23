/* تعديل أسئلة ألعاب عمر ٥ (ZG5) من لوحة التحكم — يحفظ في game_content عبر دالة للمالك فقط. */
(function () {
"use strict";
const LABEL = { w1: "كلمات المستوى السهل", w2: "كلمات المستوى المتوسط", w3: "كلمات المستوى الأصعب", goods: "بضائع المتجر", float: "يطفو أم يغرق", magnet: "المغناطيس", shadow: "الظل", heroes: "أبطال الحكاية", places: "الأماكن", finds: "ماذا وجد البطل", ends: "النهايات" };
const Q = { float: "يطفو", magnet: "يجذبه" };
const isWord = (k) => k[0] === "w" && k.length === 2;
/* من بيانات اللعبة إلى صفوف قابلة للتعديل */
function rowsOf(D, key) {
  if (isWord(key)) return D.words[key[1]].map((r) => ({ n: r[0], p: r[1], s: r[2].join(" ") }));
  if (key === "goods") return D.shop.goods.map((r) => ({ n: r[0], p: r[1] }));
  if (key === "float" || key === "magnet") return D.lab[key].items.map((r) => ({ n: r[0], p: r[1], a: r[2], y: r[3] }));
  if (key === "shadow") return D.lab.shadow.shapes.map((r) => ({ p: r[0], n: r[1] }));
  return D.tale[key].map((r) => ({ n: r[0], p: r[1] }));
}
function pictures(D) {
  const seen = new Map();
  Object.values(window.ZG5.SCHEMA).forEach((list) => list.forEach(([key]) => rowsOf(D, key).forEach((r) => seen.has(r.p) || seen.set(r.p, r.n))));
  return [...seen];
}
function button(g, host, U) {
  const Z = window.ZG5;
  if (!Z || !Z.SCHEMA[g.id]) return;
  const b = document.createElement("button");
  b.className = "btn"; b.style.marginTop = "10px"; b.textContent = "تعديل الأسئلة والإجابات";
  (host.querySelector("#gmv") || host.lastElementChild).after(b);
  b.onclick = () => edit(g, U);
}
async function edit(g, U) {
  const { sb, $, $$, esc, toast, sheet, closeSheet } = U, Z = window.ZG5;
  const res = await sb.from("game_content").select("data").eq("game_id", g.id);
  if (res.error) return toast("يلزم تشغيل سكربت قاعدة البيانات أولًا");
  const saved = (res.data && res.data[0] && res.data[0].data) || {};
  const pics = pictures(Z.data);
  const row = (key, r) => `<div class="g5r" data-k="${key}" style="border:1px solid #e4d9ff;border-radius:10px;padding:8px;margin:6px 0;display:flex;gap:6px;flex-wrap:wrap;align-items:center">
<input class="n" value="${esc(r.n || "")}" placeholder="الاسم" maxlength="30" style="flex:1 1 110px">
${isWord(key) ? `<input class="s" value="${esc(r.s || "")}" placeholder="المقاطع بينها مسافة" maxlength="40" style="flex:1 1 130px">` : ""}
<select class="p">${pics.map(([p, n]) => `<option value="${esc(p)}"${p === r.p ? " selected" : ""}>صورة ${esc(n)}</option>`).join("")}</select>
${Q[key] ? `<label><input type="checkbox" class="a"${r.a ? " checked" : ""}> ${Q[key]}</label><input class="y" value="${esc(r.y || "")}" placeholder="السبب" maxlength="70" style="flex:1 1 100%">` : ""}
<button type="button" class="chip x">حذف</button></div>`;
  const s = sheet(`<h2>أسئلة ${esc(g.t)}</h2><p class="mut">التعديل يغيّر ما يراه الطفل وما تنطقه البومة. القائمة الأقل من الحد الأدنى تبقى على الأصل.</p>` +
    Z.SCHEMA[g.id].map(([key, min]) => `<h3>${LABEL[key]} (${min} على الأقل)</h3><div id="g5-${key}">${(Array.isArray(saved[key]) ? saved[key] : rowsOf(Z.data, key)).map((r) => row(key, r)).join("")}</div><button type="button" class="chip g5add" data-k="${key}">إضافة</button>`).join("") +
    `<button class="btn" id="g5save" style="margin-top:12px">حفظ الأسئلة</button>`);
  s.addEventListener("click", (e) => {
    if (e.target.classList.contains("x")) e.target.closest(".g5r").remove();
    if (e.target.classList.contains("g5add")) $("#g5-" + e.target.dataset.k, s).insertAdjacentHTML("beforeend", row(e.target.dataset.k, {}));
  });
  $("#g5save", s).onclick = async () => {
    const out = {};
    for (const [key, min] of Z.SCHEMA[g.id]) {
      const rows = $$(`.g5r[data-k="${key}"]`, s).map((d) => {
        const v = (c) => (d.querySelector(c) ? d.querySelector(c).value.trim().replace(/\s+/g, " ") : "");
        const o = { n: v(".n"), p: v(".p") };
        if (isWord(key)) o.s = v(".s");
        if (Q[key]) { o.a = d.querySelector(".a").checked ? 1 : 0; o.y = v(".y"); }
        return o;
      });
      if (rows.length < min || rows.some((r) => !r.n)) return toast(`${LABEL[key]}: أكمل ${min} على الأقل بأسماء`);
      if (new Set(rows.map((r) => r.n)).size !== rows.length) return toast(`${LABEL[key]}: يوجد تكرار`);
      if (isWord(key)) { const bad = rows.find((r) => r.s.split(" ").length < 2 || r.s.split(" ").join("") !== r.n); if (bad) return toast(`مقاطع «${bad.n}» لا تكوّن الكلمة`); }
      out[key] = rows;
    }
    const r = await sb.rpc("game_content_save", { p: { game_id: g.id, data: out } });
    if (r.error) return toast("تعذّر الحفظ: " + (r.error.message || "").replace(/^.*?:\s*/, ""));
    closeSheet(); toast("تم الحفظ ✓");
  };
}
window.ZG5ADM = { button };
})();
