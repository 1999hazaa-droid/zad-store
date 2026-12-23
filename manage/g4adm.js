/* تعديل محتوى ألعاب الصف الرابع (المهمات والأسئلة والإجابات والمراحل والمستويات والصور والأصوات) من لوحة التحكم.
   يحفظ في game_content عبر دالة للمالك فقط، ويفحص كل صف بنفس قواعد اللعبة (ZG4.convert). تُحفظ المجموعات المعدّلة فقط. */
(function () {
"use strict";
const LV = { 1: "السهل", 2: "المتوسط", 3: "المتقدّم" };
const sel = (...o) => ({ t: "sel", o: o.map((x) => (Array.isArray(x) ? x : [x, x])) });
const T = { t: "t" }, N = { t: "n" }, A = { t: "a" };
const YN = sel(["", "لا يهم"], "نعم", "لا");
const ONOFF = sel(["on", "مغلق"], ["off", "مفتوح"]);
const KIND = sel("تاء مربوطة كُتبت هاءً", "همزة قطع ناقصة", "تنوين كُتب نونًا");
const F = (k, label, type) => Object.assign({ k, label }, type || T);
const IMG = F("img", "صورة (اختيارية)", { t: "img" }), SND = F("audio", "تسجيل صوتي (اختياري)", { t: "snd" });
const SENT = (i) => [F("s" + i, "الجملة " + i + " (كلمتان إلى ست)"), F("r" + i, "وظيفة كل كلمة بالترتيب، تفصلها | (ضع - للكلمة التي لا يُسأل عنها)"), F("c" + i, "الدليل الذي يظهر بعد حل الجملة " + i)];
const SUS = (i) => [F("n" + i, "اسم المشتبه " + i), F("t" + i, "جملة كتبها " + i), F("k" + i, "نوع خطئه", KIND)];
const SCHEMA = {
  g4n_genius: {
    m: ["آلة الأعداد", [F("nums", "الأعداد (٣ أو ٤، بفاصلة)"), F("target", "الهدف", N), IMG, SND]],
    f: ["خط الكسور (في المتقدّم يجوز أن يتجاوز الواحد)", [F("n", "البسط", N), F("d", "المقام (٢–١٢)", N), IMG, SND]],
    e: ["المقدِّر", [F("a", "العدد الأول", N), F("op", "العملية", sel("+", "−", "×")), F("b", "العدد الثاني", N), F("to", "التقريب في الجمع والطرح (10 أو 100)", N), IMG, SND]],
    b: ["الميزان: الكفة اليمنى = المعامل × ▢ + المضاف", [F("left", "الكفة اليسرى، مثل 6×8"), F("m", "المعامل (1 إن لم يوجد)", N), F("k", "المضاف (0 إن لم يوجد)", N), IMG, SND]]
  },
  g4n_detective: { c: ["القضايا (تُختار واحدة عشوائيًا في كل لعب)", [F("title", "عنوان القضية"), F("intro", "قصة البداية", A), ...SENT(1), ...SENT(2), ...SENT(3), F("note", "الورقة المجهولة (فيها خطأ إملائي واحد)"), F("kind", "نوع خطأ الورقة", KIND), ...SUS(1), ...SUS(2), ...SUS(3), F("culprit", "رقم صاحب الورقة (١–٣)", N), F("report", "تقرير المحقق: ضع كل فراغ بين قوسين والصحيح أولًا [الصحيح|الخطأ]", A), F("ending", "خاتمة القصة", A), IMG, SND]] },
  g4n_lab: {
    a: ["طبيب الدوائر", [F("story", "قصة العطل"), F("fault", "القطعة المعطّلة", sel(["battery", "البطارية"], ["wire", "السلك"], ["switch", "المفتاح"], ["bulb", "المصباح"])), IMG, SND]],
    s: ["توقّع ثم جرّب (دوائر)", [F("type", "نوع الدائرة", sel(["series", "مصباحان على التوالي"], ["parallel", "على التوازي ولكل فرع مفتاح"], ["main", "توازٍ مع مفتاح رئيسي"])), F("s1", "المفتاح ١", ONOFF), F("s2", "المفتاح ٢", ONOFF), F("broken", "مصباح محترق", sel(["0", "لا يوجد"], ["1", "الأول"], ["2", "الثاني"])), IMG, SND]],
    t: ["طاولة المواد", [F("job", "المطلوب صنعه"), F("water", "يمتص الماء؟", YN), F("heat", "ينقل الحرارة بسرعة؟", YN), F("elec", "يوصل الكهرباء؟", YN), F("flex", "ينثني؟", YN), F("light", "يمر منه الضوء؟", YN), F("why", "الشرح"), IMG, SND]],
    g: ["أشياء الرافعة المغناطيسية", [F("name", "اسم الشيء"), F("img", "صورته", { t: "img" }), F("mag", "ينجذب للمغناطيس؟", sel("نعم", "لا"))]],
    p: ["عربة المغناطيس", [F("story", "المطلوب"), F("count", "عدد المغانط", sel(["1", "واحد"], ["2", "اثنان"])), IMG, SND]],
    w: ["محطة الطاقة: لكل وقت «الشمس,الرياح» من ٠ إلى ٢", [F("story", "المطلوب"), F("need", "الوحدات المطلوبة (حتى ١٢)", N), F("p1", "الصباح، مثل 2,0"), F("p2", "الظهيرة"), F("p3", "المساء"), IMG, SND]]
  },
  g4n_city: { d: ["أيام المدينة (بالترتيب)", [F("story", "حدث اليوم", A), F("power", "حاجة الكهرباء", N), F("water", "حاجة الماء", N), F("clean", "حاجة النظافة", N), F("green", "حاجة الخضرة", N), F("money", "المال المضاف هذا اليوم", N), F("q", "سؤال القرار (اختياري)"), F("a", "الإجابة الصحيحة"), F("b", "خيار خاطئ ١"), F("c", "خيار خاطئ ٢"), F("why", "الشرح"), IMG, SND]] },
  g4n_data: { s: ["مجموعات البيانات (تُختار واحدة عشوائيًا، والأسئلة تُحسب تلقائيًا من الأرقام)", [F("title", "عنوان البيانات"), F("unit", "الوحدة، مثل: كتاب"), F("kind", "نوع الرسم", sel(["bars", "أعمدة"], ["line", "خط"], ["pict", "مصوّر"])), F("step", "قيمة الخطوة (١–١٠)", N), F("labels", "الأسماء، تفصلها | (٣ إلى ٦)"), F("values", "القيم بالترتيب، تفصلها |"), F("ask", "سؤال القرار (الإجابة: صاحب أعلى قيمة)"), IMG, SND]] }
};
const PICS = [["x_nail", "مسمار"], ["x_scissors", "مقص"], ["x_hammer", "مطرقة"], ["x_coin", "عملة"], ["x_can", "علبة"], ["x_pbottle", "زجاجة بلاستيك"], ["x_paper", "ورق"], ["x_leaf", "ورقة شجر"], ["x_stone", "حجر"], ["x_spoon", "ملعقة"], ["x_jar", "كأس زجاج"], ["i_eraser", "ممحاة"], ["i_ruler", "مسطرة"], ["i_pencil", "قلم"], ["x_scarf", "قماش"], ["x_pot", "قدر"], ["1f511", "مفتاح"], ["1f4a1", "مصباح"], ["1f52c", "مجهر"], ["1f3d9", "مدينة"], ["1f333", "شجرة"], ["1f4a7", "قطرة ماء"], ["2600", "شمس"], ["x_wind", "رياح"], ["i_chart", "رسم بياني"], ["i_books", "كتب"], ["1f50d", "عدسة"], ["i_castle", "قلعة"]];
/* توقيع الصف لمنع التكرار (دون الصورة والصوت والتشكيل) */
const sig = (r) => Object.keys(r).filter((k) => k !== "img" && k !== "audio").sort().map((k) => String(r[k]).replace(/[ً-ٰٟـ\s.،؟!:]/g, "").replace(/[أإآ]/g, "ا")).join("§");

function button(g, host, U) {
  const Z = window.ZG4;
  if (!Z || !SCHEMA[g.id]) return;
  const b = document.createElement("button");
  b.className = "btn"; b.style.marginTop = "10px"; b.textContent = "تعديل المحتوى والأسئلة";
  (host.querySelector("#gmv") || host.lastElementChild).after(b);
  b.onclick = () => edit(g, U);
}
async function edit(g, U) {
  const { sb, $, $$, esc, toast, sheet, closeSheet } = U, Z = window.ZG4, id = g.id;
  const res = await sb.from("game_content").select("data").eq("game_id", id);
  if (res.error) return toast("يلزم تشغيل سكربت قاعدة البيانات أولًا");
  const saved = (res.data && res.data[0] && res.data[0].data) || {};
  const keys = Object.keys(Z.data[id]);
  const css = "width:100%;padding:8px;border:1px solid #cfc2f5;border-radius:8px;font:inherit;box-sizing:border-box";
  const field = (f, v) => {
    v = v == null ? "" : String(v);
    const top = `<label style="flex:1 1 100%;display:flex;flex-direction:column;gap:2px;text-align:right"><small>${f.label}</small>`;
    if (f.t === "a") return top + `<textarea data-f="${f.k}" rows="3" style="${css}">${esc(v)}</textarea></label>`;
    if (f.t === "sel") return top + `<select data-f="${f.k}" style="${css}">${f.o.map(([k, l]) => `<option value="${esc(k)}"${v === k ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
    if (f.t === "img") return top + `<select data-f="${f.k}" style="${css}"><option value="">— بلا —</option>${PICS.map(([c, n]) => `<option value="${c}"${c === v ? " selected" : ""}>${n}</option>`).join("")}${v && !PICS.some((p) => p[0] === v) ? `<option value="${esc(v)}" selected>صورة محفوظة</option>` : ""}</select><input type="file" accept="image/png,image/jpeg,image/webp" data-up="${f.k}"></label>`;
    if (f.t === "snd") return top + `<input data-f="${f.k}" value="${esc(v)}" readonly placeholder="لا يوجد تسجيل" style="${css}"><span style="display:flex;gap:6px"><input type="file" accept="audio/*" data-up="${f.k}" style="flex:1;min-width:0"><button type="button" class="chip nosnd" data-n="${f.k}">إزالة</button></span></label>`;
    return top + `<input data-f="${f.k}" value="${esc(v)}" style="${css}"${f.t === "n" ? ' inputmode="numeric"' : ""}></label>`;
  };
  const fieldsOf = (key) => SCHEMA[id][key[0]][1];
  const row = (key, r, open) => `<details class="g4r" data-k="${key}"${open ? " open" : ""} style="border:1px solid #e4d9ff;border-radius:10px;padding:8px;margin:6px 0"><summary>${esc(String(r.title || r.story || r.job || r.name || r.nums || r.left || (r.n && r.d ? r.n + "/" + r.d : "") || (r.a && r.op ? r.a + " " + r.op + " " + r.b : "") || r.type || "جديد").slice(0, 60))}</summary><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${fieldsOf(key).map((f) => field(f, r[f.k])).join("")}<button type="button" class="chip x">حذف</button></div></details>`;
  const current = (key) => (Array.isArray(saved[key]) ? saved[key] : Z.data[id][key]);
  const s = sheet(`<h2>محتوى ${esc(g.t)}</h2><p class="mut">لكل مستوى مجموعته. المجموعة الأقل من الحد الأدنى تبقى على الأصل.</p>` +
    keys.map((key) => `<details style="margin:8px 0"><summary><b>${SCHEMA[id][key[0]][0]} — المستوى ${LV[key[1]]}</b> (${Z.minOf(id, key)} على الأقل)</summary><div id="g4-${key}">${current(key).map((r) => row(key, r)).join("")}</div><button type="button" class="chip g4add" data-k="${key}">إضافة</button></details>`).join("") +
    `<button class="btn" id="g4save" style="margin-top:12px">حفظ المحتوى</button>`);
  s.addEventListener("click", (e) => {
    const t = e.target;
    if (t.classList.contains("x")) t.closest(".g4r").remove();
    if (t.classList.contains("g4add")) $("#g4-" + t.dataset.k, s).insertAdjacentHTML("beforeend", row(t.dataset.k, {}, true));
    if (t.classList.contains("nosnd")) t.closest(".g4r").querySelector(`[data-f="${t.dataset.n}"]`).value = "";
  });
  let busy = 0;
  s.addEventListener("change", async (e) => {
    const inp = e.target, name = inp.dataset && inp.dataset.up, file = name && inp.files && inp.files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return toast("الملف أكبر من ٣ ميجابايت");
    const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
    const path = `games/g4/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const out = inp.closest("label").querySelector(`[data-f="${name}"]`);
    busy++; toast("جارٍ الرفع…");
    const up = await sb.storage.from("library").upload(path, file, { contentType: file.type || undefined, cacheControl: "31536000", upsert: false });
    busy--;
    if (up.error) return toast("تعذّر الرفع: " + (up.error.message || ""));
    const url = sb.storage.from("library").getPublicUrl(path).data.publicUrl;
    if (out.tagName === "SELECT") out.insertAdjacentHTML("beforeend", `<option value="${esc(url)}">صورة مرفوعة</option>`);
    out.value = url; toast("تم الرفع ✓ اضغط حفظ المحتوى");
  });
  $("#g4save", s).onclick = async () => {
    if (busy) return toast("انتظر حتى يكتمل الرفع");
    const out = {}, all = new Set();
    for (const key of keys) {
      const name = `${SCHEMA[id][key[0]][0]} (${LV[key[1]]})`;
      const rows = $$(`.g4r[data-k="${key}"]`, s).map((d) => Object.fromEntries([...d.querySelectorAll("[data-f]")].map((x) => [x.dataset.f, x.value.trim()])));
      const bad = rows.findIndex((r) => !Z.convert(id, key, r));
      if (bad >= 0) return toast(`${name}: الصف ${bad + 1} ناقص أو غير صحيح`);
      if (rows.length < Z.minOf(id, key)) return toast(`${name}: أضف ${Z.minOf(id, key)} على الأقل`);
      const sigs = rows.map(sig);
      if (new Set(sigs).size !== sigs.length) return toast(`${name}: يوجد تكرار`);
      const e = Z.checkList(id, key, rows);
      if (e) return toast(`${name}: ${e}`);
      /* القضايا والبيانات لا تتكرر بين المستويات أيضًا */
      if (key[0] === "c" || (id === "g4n_data" && key[0] === "s")) for (const x of sigs) { if (all.has(x)) return toast(`${name}: مكرر في مستوى آخر`); all.add(x); }
      if (sigs.join("¶") !== Z.data[id][key].map(sig).join("¶") || rows.some((r, i) => (r.img || "") !== (Z.data[id][key][i].img || "") || (r.audio || "") !== (Z.data[id][key][i].audio || ""))) out[key] = rows;
    }
    const r = await sb.rpc("game_content_save", { p: { game_id: id, data: out } });
    if (r.error) return toast("تعذّر الحفظ: " + (r.error.message || "").replace(/^.*?:\s*/, ""));
    closeSheet(); toast("تم الحفظ ✓");
  };
}
window.ZG4ADM = { button, schema: SCHEMA };
})();
