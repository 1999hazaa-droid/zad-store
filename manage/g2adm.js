/* تعديل محتوى ألعاب الصف الثاني (الكلمات، المشتريات، مسائل الضرب، القصص، مواقف الساعة) مع رفع صور وتسجيلات.
   يحفظ في game_content عبر دالة للمالك فقط، والرفع إلى مخزن library نفسه الذي تستعمله إدارة الوسائل. */
(function () {
"use strict";
const LABEL = { w1: "كلمات المستوى السهل", w2: "كلمات المستوى المتوسط", w3: "كلمات المستوى الأصعب", i1: "مشتريات السهل (الثمن حتى ٢٠)", i2: "مشتريات المتوسط (حتى ٥٠)", i3: "مشتريات الأصعب (حتى ١٠٠)", m1: "مسائل الضرب السهلة", m2: "مسائل الضرب المتوسطة", m3: "مسائل الضرب الأصعب", r1: "قصص المستوى السهل", r2: "قصص المستوى المتوسط", r3: "قصص المستوى الأصعب", c1: "مواقف الساعة (ساعة كاملة)", c2: "مواقف الساعة (مع النصف)", c3: "مواقف الساعة (مع الربع)" };
/* [الحقل, العنوان, النوع] — النوع: t نص، a فقرة، n عدد، img صورة، snd تسجيل */
const F = {
  w: [["word", "الكلمة الصحيحة"], ["bad1", "كتابة خاطئة ١"], ["bad2", "كتابة خاطئة ٢"], ["rule", "شرح القاعدة"], ["sent", "جملة تحتوي الكلمة"], ["audio", "تسجيل صوتي للكلمة (اختياري)", "snd"], ["img", "صورة (اختيارية)", "img"]],
  i: [["name", "اسم الشيء"], ["price", "الثمن", "n"], ["img", "الصورة", "img"]],
  m: [["groups", "عدد المجموعات (٢–٦)", "n"], ["each", "في كل مجموعة (٢–٦)", "n"], ["thing", "وصف ما في المجموعة، مثل: 3 تفاحات"], ["box", "اسم الوعاء، مثل: سلة"], ["img", "الصورة", "img"]],
  r: [["title", "عنوان القصة"], ["img", "صورة القصة", "img"], ["audio", "تسجيل القصة (اختياري)", "snd"], ["text", "جمل القصة: كل جملة في سطر (٣–٦)", "a"], ["sQ", "سؤال يُجاب بلمس جملة"], ["sAns", "رقم الجملة الصحيحة", "n"], ["sWhy", "شرح"], ["wQ", "سؤال يُجاب بلمس كلمة"], ["wAns", "الكلمة الصحيحة (كما في القصة)"], ["wWhy", "شرح"], ["cQ", "سؤال استنتاج"], ["cA", "الإجابة الصحيحة"], ["cB", "خيار خاطئ ١"], ["cC", "خيار خاطئ ٢"], ["cEv", "رقم جملة الدليل", "n"], ["cWhy", "شرح"]],
  c: [["text", "الموقف، مثل: يبدأ الطابور الساعة 7 تمامًا."], ["h", "الساعة (١–١٢)", "n"], ["m", "الدقائق (0 أو 15 أو 30 أو 45)", "n"], ["audio", "تسجيل صوتي (اختياري)", "snd"]]
};
const PICS = [["i_pencil", "قلم"], ["i_eraser", "ممحاة"], ["i_notebook", "دفتر"], ["26bd", "كرة"], ["i_ruler", "مسطرة"], ["i_palette", "ألوان"], ["i_book", "كتاب"], ["i_teddy", "دمية دب"], ["i_bag", "حقيبة"], ["i_clock", "ساعة"], ["x_umbrella", "مظلة"], ["i_brush", "فرشاة"], ["1f6b2", "دراجة"], ["i_board", "لوح"], ["1fa81", "طائرة ورقية"], ["i_lamp", "مصباح"], ["i_tools", "أدوات"], ["i_microscope", "مجهر"], ["1f34e", "تفاحة"], ["1f41f", "سمكة"], ["2b50", "نجمة"], ["1f33c", "زهرة"], ["1f353", "فراولة"], ["1f388", "بالون"], ["1f955", "جزرة"], ["1f4d6", "كتاب مفتوح"], ["1f334", "نخلة"], ["1f697", "سيارة"], ["1f986", "بطة"], ["1f338", "وردة"], ["1f98b", "فراشة"], ["1f431", "قطة"], ["1f331", "نبتة"], ["1f4da", "كتب"], ["1f327", "مطر"], ["1f422", "سلحفاة"], ["1f33b", "دوّار الشمس"], ["1f392", "حقيبة مدرسية"]];
const storyRow = (x) => { const q = x.q || []; return { title: x.t, img: x.pic, audio: x.audio || "", text: x.s.join("\n"), sQ: q[0][1], sAns: q[0][2] + 1, sWhy: q[0][3], wQ: q[1][1], wAns: q[1][2], wWhy: q[1][3], cQ: q[2][1], cA: q[2][2][0], cB: q[2][2][1], cC: q[2][2][2], cEv: q[2][3] + 1, cWhy: q[2][4] }; };
function rowsOf(D, key) {
  const k = key[0], l = key[1];
  if (k === "w") return D.spell[l].map((c) => ({ word: c[0], bad1: c[1], bad2: c[2], rule: c[3], sent: c[4], audio: c[5], img: c[6] }));
  if (k === "i") return D.bank[l].map((c) => ({ name: c[0], price: c[1], img: c[2] }));
  if (k === "m") return D.mul[l].map((c) => ({ groups: c[0], each: c[1], thing: c[2], box: c[3], img: c[4] }));
  if (k === "r") return D.read[l].map(storyRow);
  return D.time[l].map((c) => ({ text: c[0], h: c[1], m: c[2], audio: c[3] }));
}
function button(g, host, U) {
  const Z = window.ZGR2_ADM;
  if (!Z || !Z.schema[g.id]) return;
  const b = document.createElement("button");
  b.className = "btn";
  b.style.marginTop = "10px";
  b.textContent = "تعديل المحتوى والأسئلة";
  (host.querySelector("#gmv") || host.lastElementChild).after(b);
  b.onclick = () => edit(g, U);
}
async function edit(g, U) {
  const { sb, $, $$, esc, toast, sheet, closeSheet } = U, Z = window.ZGR2_ADM;
  const res = await sb.from("game_content").select("data").eq("game_id", g.id);
  if (res.error) return toast("يلزم تشغيل سكربت قاعدة البيانات أولًا");
  const saved = (res.data && res.data[0] && res.data[0].data) || {};
  const val = (v) => esc(v == null ? "" : String(v));
  const opts = (v) => '<option value="">— بلا —</option>' + PICS.map(([c, n]) => `<option value="${c}"${c === v ? " selected" : ""}>${n}</option>`).join("") + (/^https:/.test(v || "") ? `<option value="${esc(v)}" selected>صورة مرفوعة</option>` : "");
  const field = ([name, label, type], v) => {
    const top = `<label style="flex:1 1 100%;display:flex;flex-direction:column;gap:2px;text-align:right"><small>${label}</small>`;
    if (type === "a") return top + `<textarea data-f="${name}" rows="5">${val(v)}</textarea></label>`;
    if (type === "img") return top + `<select data-f="${name}">${opts(v)}</select><input type="file" accept="image/png,image/jpeg,image/webp" data-up="${name}"></label>`;
    if (type === "snd") return top + `<input data-f="${name}" value="${val(v)}" readonly placeholder="لا يوجد تسجيل"><span style="display:flex;gap:6px"><input type="file" accept="audio/*" data-up="${name}" style="flex:1;min-width:0"><button type="button" class="chip nosnd" data-n="${name}">إزالة</button></span></label>`;
    return top + `<input data-f="${name}" value="${val(v)}"${type === "n" ? ' inputmode="numeric"' : ""}></label>`;
  };
  const title = (key, r) => key[0] === "w" ? r.word : key[0] === "i" ? r.name : key[0] === "m" ? r.groups && r.groups + " × " + r.each : key[0] === "r" ? r.title : r.text;
  const row = (key, r, open) => `<details class="g2r" data-k="${key}"${open ? " open" : ""} style="border:1px solid #e4d9ff;border-radius:10px;padding:8px;margin:6px 0"><summary>${esc(String(title(key, r) || "جديد"))}</summary><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${F[key[0]].map((f) => field(f, r[f[0]])).join("")}<button type="button" class="chip x">حذف</button></div></details>`;
  const s = sheet(`<h2>محتوى ${esc(g.t)}</h2><p class="mut">التعديل يغيّر ما يراه الطفل وما تنطقه البومة. القائمة الأقل من الحد الأدنى تبقى على الأصل.</p>` +
    Z.schema[g.id].map(([key, min]) => `<h3>${LABEL[key]} (${min} على الأقل)</h3><div id="g2-${key}">${(Array.isArray(saved[key]) ? saved[key] : rowsOf(Z.data, key)).map((r) => row(key, r)).join("")}</div><button type="button" class="chip g2add" data-k="${key}">إضافة</button>`).join("") +
    `<button class="btn" id="g2save" style="margin-top:12px">حفظ المحتوى</button>`);
  s.addEventListener("click", (e) => {
    const t = e.target;
    if (t.classList.contains("x")) t.closest(".g2r").remove();
    if (t.classList.contains("g2add")) $("#g2-" + t.dataset.k, s).insertAdjacentHTML("beforeend", row(t.dataset.k, {}, true));
    if (t.classList.contains("nosnd")) t.closest(".g2r").querySelector(`[data-f="${t.dataset.n}"]`).value = "";
  });
  let busy = 0;
  s.addEventListener("change", async (e) => {
    const inp = e.target, name = inp.dataset && inp.dataset.up, file = name && inp.files && inp.files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return toast("الملف أكبر من ٣ ميجابايت");
    const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
    const path = `games/g2/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    busy++; toast("جارٍ الرفع…");
    const up = await sb.storage.from("library").upload(path, file, { contentType: file.type || undefined, cacheControl: "31536000", upsert: false });
    busy--;
    if (up.error) return toast("تعذّر الرفع: " + (up.error.message || ""));
    const url = sb.storage.from("library").getPublicUrl(path).data.publicUrl, out = inp.closest("label").querySelector(`[data-f="${name}"]`);
    if (out.tagName === "SELECT") out.insertAdjacentHTML("beforeend", `<option value="${esc(url)}">صورة مرفوعة</option>`);
    out.value = url; toast("تم الرفع ✓ اضغط حفظ المحتوى");
  });
  $("#g2save", s).onclick = async () => {
    if (busy) return toast("انتظر حتى يكتمل الرفع");
    const out = {};
    for (const [key, min] of Z.schema[g.id]) {
      const rows = $$(`.g2r[data-k="${key}"]`, s).map((d) => Object.fromEntries([...d.querySelectorAll("[data-f]")].map((x) => [x.dataset.f, x.value.trim()])));
      const bad = rows.findIndex((r) => !Z.check(key, r));
      if (bad >= 0) return toast(`${LABEL[key]}: الصف ${bad + 1} ناقص أو غير صحيح`);
      if (rows.length < min) return toast(`${LABEL[key]}: أضف ${min} على الأقل`);
      /* منع تكرار السؤال نفسه */
      const id = rows.map((r) => (r.word || r.name || r.title || r.text || r.groups + "x" + r.each + "x" + r.thing).replace(/\s+/g, " "));
      if (new Set(id).size !== id.length) return toast(`${LABEL[key]}: يوجد تكرار`);
      out[key] = rows;
    }
    const r = await sb.rpc("game_content_save", { p: { game_id: g.id, data: out } });
    if (r.error) return toast("تعذّر الحفظ: " + (r.error.message || "").replace(/^.*?:\s*/, ""));
    closeSheet();
    toast("تم الحفظ ✓");
  };
}
window.ZGR2ADM = { button };
})();
