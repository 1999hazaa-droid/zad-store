/* تعديل محتوى ألعاب عمر ٦ (الجمل، الأرقام، القضايا، المواقف) من لوحة التحكم — يحفظ في game_content عبر دالة للمالك فقط. */
(function () {
"use strict";
const LABEL = { s1: "جمل المستوى السهل", s2: "جمل المستوى المتوسط", s3: "جمل المستوى الأصعب", math: "أكبر عدد في كل مستوى (سهل ثم متوسط ثم أصعب، من ٥ إلى ٢٠)", d1: "قضايا المستوى السهل", d2: "قضايا المستوى المتوسط", d3: "قضايا المستوى الأصعب", o1: "مواقف المستوى السهل", o2: "مواقف المستوى المتوسط", o3: "مواقف المستوى الأصعب" };
const sp = (s) => { const i = s.lastIndexOf(":"); return [s.slice(0, i), s.slice(i + 1)]; };
function rowsOf(D, key) {
  if (key === "math") return D.math.map((n) => ({ n }));
  if (key[0] === "s") return D.sent[key[1]].map((r) => ({ pairs: r.map(sp) }));
  if (key[0] === "d") return D.det[key[1]].map((c) => ({ cat: c[0], answer: sp(c[1]), suspects: c[2].map(sp), clues: c[3], fact: c[4] }));
  return D.sol[key[1]].map((c) => ({ type: c[0], pic: c[1], text: c[2], opts: c[3], why: c[4] }));
}
/* كل الصور المستعملة في الألعاب مع اسم يدلّ عليها */
function pictures(D) {
  const seen = new Map();
  const add = (n, p) => { if (p && !seen.has(p)) seen.set(p, n); };
  [1, 2, 3].forEach((l) => {
    D.det[l].forEach((c) => [c[1]].concat(c[2]).forEach((x) => add(...sp(x))));
    D.sent[l].forEach((r) => r.forEach((x) => add(...sp(x))));
    D.sol[l].forEach((c) => add(c[2].slice(0, 18), c[1]));
  });
  return [...seen];
}
function button(g, host, U) {
  const Z = window.ZAD6_ADM;
  if (!Z || !Z.schema[g.id]) return;
  const b = document.createElement("button");
  b.className = "btn";
  b.style.marginTop = "10px";
  b.textContent = "تعديل المحتوى والأسئلة";
  (host.querySelector("#gmv") || host.lastElementChild).after(b);
  b.onclick = () => edit(g, U);
}
async function edit(g, U) {
  const { sb, $, $$, esc, toast, sheet, closeSheet } = U, Z = window.ZAD6_ADM;
  const res = await sb.from("game_content").select("data").eq("game_id", g.id);
  if (res.error) return toast("يلزم تشغيل سكربت قاعدة البيانات أولًا");
  const saved = (res.data && res.data[0] && res.data[0].data) || {};
  const pics = pictures(Z.data);
  const sel = (p, c) => `<select class="${c}" style="max-width:100%"><option value="">— صورة —</option>${pics.map(([v, n]) => `<option value="${esc(v)}"${v === p ? " selected" : ""}>${esc(n)}</option>`).join("")}</select>`;
  const inp = (c, v, ph) => `<input class="${c}" value="${esc(v == null ? "" : String(v))}" placeholder="${ph}" maxlength="90" style="flex:1 1 100%">`;
  const pairRow = (x, ph) => `<div class="a6p" style="display:flex;gap:6px;flex:1 1 100%"><input class="pn" value="${esc((x && x[0]) || "")}" placeholder="${ph}" maxlength="30" style="flex:1;min-width:0">${sel(x && x[1], "pp")}</div>`;
  const pairs = (list, n, ph) => Array.from({ length: n }, (_, i) => pairRow(list && list[i], ph)).join("");
  const fields = (key, r) => {
    if (key === "math") return inp("n", r.n, "العدد");
    if (key[0] === "s") return pairs(r.pairs, 5, "كلمة (اتركها فارغة إن لم تلزم)");
    if (key[0] === "d") return inp("cat", r.cat, "المجال") + "<b>الإجابة</b>" + `<div class="ans" style="flex:1 1 100%">${pairRow(r.answer, "الإجابة")}</div><b>الخيارات الأخرى</b><div class="sus" style="flex:1 1 100%">${pairs(r.suspects, 5, "خيار")}</div>` + [0, 1, 2].map((i) => inp("cl", r.clues && r.clues[i], "الدليل " + (i + 1))).join("") + inp("fact", r.fact, "معلومة بعد الحل");
    return `<select class="type"><option value="pick"${r.type !== "plan" ? " selected" : ""}>اختيار الحل (الأول هو الصحيح)</option><option value="plan"${r.type === "plan" ? " selected" : ""}>ترتيب خطوات (بالترتيب)</option></select>` + sel(r.pic, "pic") + inp("text", r.text, "الموقف") + [0, 1, 2, 3].map((i) => inp("op", r.opts && r.opts[i], "الإجابة أو الخطوة " + (i + 1))).join("") + inp("why", r.why, "لماذا");
  };
  const title = (key, r) => key === "math" ? "عدد" : key[0] === "s" ? (r.pairs || []).map((x) => x[0]).join(" ") : key[0] === "d" ? (r.answer && r.answer[0]) : r.text;
  const row = (key, r, open) => `<details class="a6r" data-k="${key}"${open ? " open" : ""} style="border:1px solid #e4d9ff;border-radius:10px;padding:8px;margin:6px 0"><summary>${esc(title(key, r) || "جديد")}</summary><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${fields(key, r)}${key === "math" ? "" : '<button type="button" class="chip x">حذف</button>'}</div></details>`;
  const s = sheet(`<h2>محتوى ${esc(g.t)}</h2><p class="mut">التعديل يغيّر ما يراه الطفل وما تنطقه البومة. القائمة الأقل من الحد الأدنى تبقى على الأصل.</p>` +
    Z.schema[g.id].map(([key, min]) => `<h3>${LABEL[key]}${key === "math" ? "" : ` (${min} على الأقل)`}</h3><div id="a6-${key}">${(Array.isArray(saved[key]) ? saved[key] : rowsOf(Z.data, key)).map((r) => row(key, r, key === "math")).join("")}</div>${key === "math" ? "" : `<button type="button" class="chip a6add" data-k="${key}">إضافة</button>`}`).join("") +
    `<button class="btn" id="a6save" style="margin-top:12px">حفظ المحتوى</button>`);
  s.addEventListener("click", (e) => {
    if (e.target.classList.contains("x")) e.target.closest(".a6r").remove();
    if (e.target.classList.contains("a6add")) $("#a6-" + e.target.dataset.k, s).insertAdjacentHTML("beforeend", row(e.target.dataset.k, {}, true));
  });
  $("#a6save", s).onclick = async () => {
    const out = {};
    for (const [key, min] of Z.schema[g.id]) {
      const rows = $$(`.a6r[data-k="${key}"]`, s).map((d) => {
        const v = (el, c) => { const x = el.querySelector(c); return x ? x.value.trim().replace(/\s+/g, " ") : ""; };
        const all = (c) => [...d.querySelectorAll(c)].map((x) => x.value.trim().replace(/\s+/g, " ")).filter(Boolean);
        const pr = (el) => [...el.querySelectorAll(".a6p")].map((p) => [v(p, ".pn"), v(p, ".pp")]).filter((x) => x[0] || x[1]);
        if (key === "math") return { n: v(d, ".n") };
        if (key[0] === "s") return { pairs: pr(d) };
        if (key[0] === "d") return { cat: v(d, ".cat"), answer: pr(d.querySelector(".ans"))[0] || null, suspects: pr(d.querySelector(".sus")), clues: all(".cl"), fact: v(d, ".fact") };
        return { type: v(d, ".type"), pic: v(d, ".pic"), text: v(d, ".text"), opts: all(".op"), why: v(d, ".why") };
      });
      /* نفس فحص اللعبة: كل صف يجب أن يكون صالحًا */
      const bad = rows.findIndex((r) => !Z.check(key, r));
      if (bad >= 0) return toast(`${LABEL[key]}: الصف ${bad + 1} ناقص أو فيه تكرار`);
      if (rows.length < min) return toast(`${LABEL[key]}: أضف ${min} على الأقل`);
      if (key !== "math" && new Set(rows.map((r) => JSON.stringify(r))).size !== rows.length) return toast(`${LABEL[key]}: يوجد تكرار`);
      out[key] = rows;
    }
    const r = await sb.rpc("game_content_save", { p: { game_id: g.id, data: out } });
    if (r.error) return toast("تعذّر الحفظ: " + (r.error.message || "").replace(/^.*?:\s*/, ""));
    closeSheet();
    toast("تم الحفظ ✓");
  };
}
window.ZAD6ADM = { button };
})();
