/* تعديل محتوى ألعاب الصف الثالث (الأسئلة والإجابات والمراحل والصور والأصوات) من لوحة التحكم.
   يحفظ في game_content عبر دالة للمالك فقط، ويفحص المحتوى بنفس قواعد اللعبة (ZAD3G_ADM.check). */
(function () {
"use strict";
const SURF = [["wood", "خشب"], ["ice", "جليد"], ["carpet", "سجاد"], ["pick", "يختار الطفل السطح"]];
const STATE = [["solid", "صلب"], ["liquid", "سائل"], ["gas", "غاز"]];
const BG = [["desert", "صحراء"], ["polar", "قطب"], ["forest", "غابة"], ["ocean", "محيط"], ["mountain", "جبل"], ["savanna", "سافانا"]];
const F = (k, t, label, extra) => Object.assign({ k, t, label }, extra || {});
/* حقول كل لعبة ومرحلة: t = نوع الحقل */
function fields(id, s, it) {
  if (id === "g3z_math") return [F("text", "area", "نص المسألة"), F("steps", "lines", "الخطوات (سطر لكل خطوة): السؤال | العدد | + − × ÷ | العدد | الشرح")];
  if (id === "g3z_edit") {
    if (s === 1) return [F("text", "area", "النص (بالأخطاء)"), F("fix", "lines", "سطر لكل خطأ: الخطأ=الصواب (يختلفان بحرف واحد)")];
    if (s === 2) return [F("text", "area", "النص، وضع كل علامة بين قوسين مثل [؟] أو [،]")];
    return [F("goal", "text", "المعنى المطلوب"), F("cols", "lines", "سطر لكل عمود: خيار/خيار*/خيار (النجمة على الصحيح)"), F("why", "text", "الشرح")];
  }
  if (id === "g3z_world") return [F("name", "text", "اسم المحطة"), F("place", "text", "المكان"), F("bg", "select", "المنظر", { o: BG }), F("facts", "lines", "حقائق: صورة|عنوان|معلومة"), F("pack", "lines", "الحقيبة: صورة|اسم|1 مناسب أو 0|السبب"), F("q", "text", "السؤال"), F("right", "text", "الإجابة الصحيحة"), F("wrong", "lines", "إجابات خاطئة (سطر لكل إجابة)"), F("why", "text", "الشرح")];
  if (id === "g3z_lab") {
    if (s === 1) return [F("task", "text", "المطلوب"), F("start", "num", "حرارة البداية"), F("target", "select", "الحالة المطلوبة", { o: STATE }), F("why", "text", "الشرح")];
    if (s === 2) return [F("task", "text", "المطلوب"), F("surface", "select", "السطح", { o: SURF }), F("force", "num", "قوة الدفع (عند اختيار السطح)"), F("zone", "zone", "المنطقة من - إلى (٠ إلى ١٠٠)"), F("why", "text", "الشرح")];
    return [F("kind", "select", "النوع", { o: [["choice", "سؤال باختيارات"], ["circuit", "دائرة كهربائية"]] }), F("task", "text", "المطلوب"), it.kind === "circuit" ? F("parts", "lines", "القطع: صورة|اسم|1 موصل أو 0") : F("opts", "lines", "الخيارات (الأول هو الصحيح)"), F("why", "text", "الشرح")];
  }
  return [F("title", "text", "عنوان الموقف"), F("goal", "text", "المطلوب"), F("unit", "text", "وحدة التكلفة"), F("budget", "num", "الحد الأقصى"), F("goals", "text", "رموز الهدف (بفاصلة)"), F("cards", "lines", "البطاقات: صورة|اسم|تكلفة|يحتاج|يعطي|سبب الحاجة"), F("why", "text", "الشرح")];
}
const STAGES = { g3z_math: ["الجمع والطرح", "الضرب", "القسمة"], g3z_edit: ["مصلّح الحروف", "علامات الترقيم", "مصنع الجمل"], g3z_world: ["الصحراء والقطب", "الغابة والمحيط", "الجبال والسافانا"], g3z_lab: ["حالات المادة", "القوة والحركة", "الطاقة"], g3z_plan: ["خطوة بخطوة", "بحساب", "قرار حكيم"] };
/* مفتاح منع التكرار: نص العنصر الأساسي */
const keyOf = (it) => String(it.text || it.task || it.title || it.name || it.goal || "").replace(/[\[\]ً-ٰٟـ\s.،؟!:]/g, "").replace(/[أإآ]/g, "ا");

function button(g, host, U) {
  const Z = window.ZAD3G_ADM;
  if (!Z || !Z.data[g.id]) return;
  const b = document.createElement("button");
  b.className = "btn"; b.style.marginTop = "10px"; b.textContent = "تعديل الأسئلة والمحتوى";
  (host.querySelector("#gmv") || host.lastElementChild).after(b);
  b.onclick = () => edit(g, U);
}
async function upload(U, file, kind) {
  const ok = kind === "img" ? /^image\/(png|jpe?g|webp)$/ : /^audio\/(mpeg|mp3|mp4|x-m4a|aac|ogg|wav)$/;
  if (!ok.test(file.type) || file.size > 2 * 1048576) { U.toast(kind === "img" ? "صورة PNG أو JPG أو WebP أصغر من ٢ ميجابايت" : "ملف صوت أصغر من ٢ ميجابايت"); return null; }
  const ext = (file.name.split(".").pop() || (kind === "img" ? "png" : "mp3")).toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = "games/g3/" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) + "." + ext;
  const { error } = await U.sb.storage.from("library").upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (error) { U.toast("تعذّر الرفع: " + error.message); return null; }
  return U.sb.storage.from("library").getPublicUrl(path).data.publicUrl;
}
async function edit(g, U) {
  const { sb, $, $$, esc, toast, sheet, closeSheet } = U, Z = window.ZAD3G_ADM, id = g.id;
  const res = await sb.from("game_content").select("data").eq("game_id", id);
  if (res.error) return toast("يلزم تشغيل سكربت قاعدة البيانات أولًا");
  const model = JSON.parse(JSON.stringify(Z.merged(id, res.data && res.data[0] && res.data[0].data)));
  const inputStyle = "width:100%;padding:8px;border:1px solid #cfc2f5;border-radius:8px;font:inherit";
  const field = (f, it) => {
    const v = it[f.k];
    let c;
    if (f.t === "area") c = `<textarea data-k="${f.k}" rows="3" style="${inputStyle}">${esc(v || "")}</textarea>`;
    else if (f.t === "lines") c = `<textarea data-k="${f.k}" data-t="lines" rows="${Math.min(8, Math.max(3, (v || []).length + 1))}" style="${inputStyle};font-size:14px">${esc((v || []).join("\n"))}</textarea>`;
    else if (f.t === "select") c = `<select data-k="${f.k}" style="${inputStyle}">${f.o.map(([k, l]) => `<option value="${k}"${v === k ? " selected" : ""}>${l}</option>`).join("")}</select>`;
    else if (f.t === "zone") c = `<span style="display:flex;gap:6px"><input data-k="zone0" type="number" min="0" max="100" value="${esc(String((v || [])[0] ?? 50))}" style="${inputStyle}"><input data-k="zone1" type="number" min="0" max="100" value="${esc(String((v || [])[1] ?? 60))}" style="${inputStyle}"></span>`;
    else c = `<input data-k="${f.k}" data-t="${f.t}" type="${f.t === "num" ? "number" : "text"}" value="${esc(v == null ? "" : String(v))}" style="${inputStyle}">`;
    return `<label class="f"><span>${f.label}</span>${c}</label>`;
  };
  const media = (it) => `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
<label class="chip">رفع صورة<input type="file" accept="image/png,image/jpeg,image/webp" data-up="img" hidden></label>
<label class="chip">رفع صوت للتعليمات<input type="file" accept="audio/*" data-up="snd" hidden></label>
<button type="button" class="chip" data-clear="1">إزالة الصورة والصوت</button>
<small class="mut" data-media>${it.img ? "صورة ✓ " : ""}${it.snd ? "صوت ✓" : ""}</small></div>
<small class="mut" data-url style="display:block;word-break:break-all"></small>`;
  const s = sheet(`<h2>محتوى ${esc(g.t)}</h2><p class="mut">التعديل يغيّر ما يراه الطفل وما تنطقه البومة. المرحلة التي ينقص عدد عناصرها عن ${Z.min[id]} تبقى على الأصل. بدون صوت مرفوع تُقرأ التعليمات بصوت الموقع.</p>
<div id="g3st" class="row"></div><div id="g3list"></div><button type="button" class="chip" id="g3add">إضافة عنصر</button>
<button class="btn" id="g3save" style="margin-top:12px">حفظ المحتوى</button>`);
  let stage = 1;
  const list = $("#g3list", s);
  const read = () => {
    $$("[data-i]", list).forEach((box) => {
      const it = model[stage][+box.dataset.i];
      $$("[data-k]", box).forEach((e) => {
        const k = e.dataset.k, v = e.value;
        if (k === "zone0" || k === "zone1") { it.zone = it.zone || [50, 60]; it.zone[k === "zone0" ? 0 : 1] = +v; }
        else if (e.dataset.t === "lines") it[k] = v.split("\n").map((x) => x.trim()).filter(Boolean);
        else if (e.dataset.t === "num") { if (v !== "") it[k] = +v; else delete it[k]; }
        else it[k] = v.trim();
      });
    });
  };
  const paint = () => {
    $("#g3st", s).innerHTML = STAGES[id].map((n, i) => `<button type="button" class="chip" data-st="${i + 1}"${stage === i + 1 ? ' style="background:#5B2FCC;color:#fff"' : ""}>${i + 1}. ${n}</button>`).join("");
    list.innerHTML = model[stage].map((it, i) => `<div data-i="${i}" style="border:1px solid #e4d9ff;border-radius:12px;padding:10px;margin:8px 0"><b>عنصر ${i + 1}</b>${fields(id, stage, it).map((f) => field(f, it)).join("")}${media(it)}<button type="button" class="chip" data-del="1">حذف العنصر</button></div>`).join("");
    $$("[data-st]", s).forEach((b) => (b.onclick = () => { read(); stage = +b.dataset.st; paint(); }));
    $$("[data-i]", list).forEach((box) => {
      const i = +box.dataset.i;
      $("[data-del]", box).onclick = () => { read(); model[stage].splice(i, 1); paint(); };
      $("[data-clear]", box).onclick = () => { delete model[stage][i].img; delete model[stage][i].snd; $("[data-media]", box).textContent = ""; };
      const kind = $('select[data-k="kind"]', box);
      if (kind) kind.onchange = () => { read(); paint(); };
      $$("[data-up]", box).forEach((inp) => (inp.onchange = async () => {
        const file = inp.files && inp.files[0];
        if (!file) return;
        const url = await upload(U, file, inp.dataset.up);
        if (!url) return;
        model[stage][i][inp.dataset.up] = url;
        $("[data-media]", box).textContent = (model[stage][i].img ? "صورة ✓ " : "") + (model[stage][i].snd ? "صوت ✓" : "");
        $("[data-url]", box).textContent = (inp.dataset.up === "img" ? "رابط الصورة (يمكن لصقه مكان رمز الصورة): " : "رُفع الصوت: ") + url;
      }));
    });
  };
  $("#g3add", s).onclick = () => {
    read();
    const base = JSON.parse(JSON.stringify(model[stage][model[stage].length - 1] || Z.data[id][stage][0]));
    ["text", "task", "title", "name", "goal", "img", "snd"].forEach((k) => { if (k in base) base[k] = k === "img" || k === "snd" ? undefined : ""; });
    model[stage].push(base); paint();
  };
  $("#g3save", s).onclick = async () => {
    read();
    const seen = new Set();
    for (const st of [1, 2, 3]) {
      if (model[st].length < Z.min[id]) return toast(`المرحلة ${st}: ${Z.min[id]} عناصر على الأقل`);
      for (let i = 0; i < model[st].length; i++) {
        const it = model[st][i], err = Z.check(id, st, it), key = keyOf(it) + (id === "g3z_edit" && st === 3 ? (it.cols || []).join() : "");
        if (err) return toast(`المرحلة ${st}، العنصر ${i + 1}: ${err}`);
        if (seen.has(key)) return toast(`المرحلة ${st}، العنصر ${i + 1}: محتوى مكرر`);
        seen.add(key);
      }
    }
    const r = await sb.rpc("game_content_save", { p: { game_id: id, data: { s1: model[1], s2: model[2], s3: model[3] } } });
    if (r.error) return toast("تعذّر الحفظ: " + (r.error.message || "").replace(/^.*?:\s*/, ""));
    closeSheet(); toast("تم الحفظ ✓");
  };
  paint();
}
window.ZG3ADM = { button };
})();
