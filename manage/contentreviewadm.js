/* مراجعة المحتوى واعتماده قبل النشر. كل الإجراءات عبر الدالة الخادمية review_do (تتحقق من الصلاحية وانتقالات الحالة ومنع الاعتماد الذاتي)؛
   إخفاء الأزرار هنا للراحة فقط. السجل في review_log للإضافة فقط. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, sheet, closeSheet, SUB } = Z;
const TN = { activities: "أنشطة", art_activities: "الإبداع والفنون", bank_items: "بنك الأنشطة", cards: "بطاقات تعليمية", dict_words: "المعجم المصور", dig_items: "المهارات الرقمية", exp_items: "الثقافة العامة", experiments: "تجارب", guides: "أدلة إرشادية", lang_items: "المحتوى اللغوي", life_items: "المهارات الحياتية", media_aids: "وسائل تعليمية", proj_items: "مشاريع وتحديات", qbank: "بنك الأسئلة", qz_quizzes: "اختبارات", ready_items: "الاستعداد المدرسي", song_items: "أناشيد", stories: "قصص", summaries: "ملخصات ومراجعات", val_items: "التربية والقيم", video_items: "فيديوهات", wiki_topics: "الموسوعة المصغرة", products: "ملف تعليمي" };
const SECN = { library: "المكتبة التعليمية", files: "الملفات التعليمية" };
const SEC_OF = (t) => (t === "products" ? "files" : "library");
const ST = { draft: ["مسودة", "#6b5b95", "#efe9fb"], review: ["بانتظار المراجعة", "#8a5a00", "#fff3d6"], changes: ["يحتاج إلى تعديل", "#9a4b00", "#ffe6cf"], approved: ["معتمد", "#0a5a8a", "#dcefff"], published: ["منشور", "#0a6b3a", "#dcf5e7"], rejected: ["مرفوض", "#9a2b2b", "#fde5e5"], archived: ["مؤرشف", "#555", "#eee"], unpublished: ["غير منشور", "#555", "#eee"] };
const LV = { a2: "1–2 سنة", a3: "3 سنوات", a4: "4 سنوات", a5: "5 سنوات", a6: "6 سنوات", g1: "الصف 1", g2: "الصف 2", g3: "الصف 3", g4: "الصف 4" };
const ACN = { submit: "إرسال للمراجعة", approve: "اعتماد", return: "إعادة للتعديل", reject: "رفض", publish: "نشر", archive: "أرشفة", reopen: "إعادة فتح", note: "ملاحظة", owner_publish: "نشر مباشر من المالك" };
const CK = [["الفئة المستهدفة", [["a1", "مناسب للأطفال من 1 إلى 6 سنوات أو الصفوف 1 إلى 4"], ["a2", "العمر أو الصف محدد وصحيح"], ["a3", "لا يوجد تصنيف غير مؤكد"]]],
  ["جودة المحتوى", [["q1", "المعلومات التعليمية صحيحة"], ["q2", "اللغة العربية واضحة"], ["q3", "التعليمات مناسبة لعمر الطفل"], ["q4", "لا توجد أخطاء واضحة"], ["q5", "جودة الصور والرسومات جيدة"], ["q6", "الروابط والملفات تعمل"]]],
  ["سلامة الاستخدام", [["s1", "خلو المحتوى من الروابط غير المناسبة"], ["s2", "لا يطلب بيانات شخصية غير ضرورية من الأطفال"], ["s3", "لا إعلانات ولا محتوى مضلل"], ["s4", "طريقة الاستخدام واضحة"]]],
  ["التصنيف", [["c1", "القسم صحيح"], ["c2", "لا خلط بين الملفات التعليمية والمكتبة التعليمية"], ["c3", "المادة ونوع المحتوى محددان عند توفر البيانات"]]]];
const CSS = `.cr *{box-sizing:border-box}.cr .row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;align-items:center}.cr .it{background:#fff;border:1px solid #e4d9ff;border-radius:12px;padding:10px;margin:8px 0}.cr .tg{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700;margin-inline-start:6px}.cr .mt{color:#6b5b95;font-size:12.5px;margin-top:4px}.cr label{display:block;margin:6px 0}.cr textarea,.cr input[type=text]{width:100%;padding:9px;border:1px solid #cdbdf5;border-radius:10px;font:inherit}.cr textarea{min-height:70px}.cr .pv{border:2px dashed #cdbdf5;border-radius:12px;padding:10px;background:#faf8ff;margin:8px 0}.cr .pv img{max-width:100%;border-radius:8px}.cr .ck{border:1px solid #e4d9ff;border-radius:10px;padding:8px;margin:8px 0}.cr .ck h4{margin:0 0 4px}.cr .hist{border-inline-start:3px solid #cdbdf5;padding:2px 10px;margin:6px 0}.cr .note{background:#fff3d6;color:#6b4a00;border-radius:8px;padding:6px 8px;margin-top:6px;font-size:13px}.cr .err{color:#b3261e;font-weight:700;margin:6px 0}`;
let M = null, ROWS = [], F = "review", TAB = "q";
const fmt = (t) => (t ? new Date(t).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" }) : "—");
const tag = (k) => `<span class="tg" style="color:${(ST[k] || ST.draft)[1]};background:${(ST[k] || ST.draft)[2]}">${(ST[k] || [k])[0]}</span>`;
const lv = (s) => { const m = String(s || "").match(/[ag]\d/g); return m ? [...new Set(m)].map((x) => LV[x] || x).join("، ") : "غير محدد"; };
const can = (sec, a) => Z.isOwner() || ((Z.ACC().perms || {})[sec] || []).includes(a);
async function paint() {
  if (TAB === "log") return paintLog();
  const r = await sb.rpc("review_queue", { p_drafts: true });
  if (r.error) { M.innerHTML = '<div class="empty">لا تملك صلاحية هذه الصفحة</div>'; return; }
  ROWS = r.data || [];
  const cnt = {}; ROWS.forEach((x) => (cnt[x.state] = (cnt[x.state] || 0) + 1));
  const chips = [["review", "بانتظار المراجعة"], ["changes", "تحتاج تعديل"], ["approved", "معتمدة (للنشر)"], ["rejected", "مرفوضة"], ["draft", "مسودات"]];
  const fl = ROWS.filter((x) => x.state === F);
  M.innerHTML = `<style>${CSS}</style><div class="cr"><button class="chip" onclick="window.__go('more')">→ رجوع</button><h2>مراجعة المحتوى</h2>
  <div class="row"><button class="btn g" id="rlog">سجل المراجعة</button></div>
  <div class="row">${chips.map(([k, l]) => `<button class="chip" data-f="${k}" style="${F === k ? "background:#5B2FC9;color:#fff" : ""}">${l} (${cnt[k] || 0})</button>`).join("")}</div>
  ${fl.length ? fl.map((x) => `<div class="it" data-t="${esc(x.tbl)}" data-i="${esc(x.item_id)}"><b>${esc(x.title)}</b>${tag(x.state)}<div class="mt">${TN[x.tbl] || x.tbl} · ${SECN[x.section]} · ${lv(x.levels)}</div><div class="mt">${x.submitted_by ? "أرسله: " + esc(x.submitted_by) + " · " + fmt(x.submitted_at) : "لم يُرسل للمراجعة بعد"}</div>${x.note && (x.state === "changes" || x.state === "rejected") ? `<div class="note">${esc(x.note)}</div>` : ""}<div class="row"><button class="btn" data-a="open">فتح ومعاينة</button></div></div>`).join("") : '<p class="mut">لا يوجد محتوى في هذه الحالة.</p>'}</div>`;
  $$("[data-f]", M).forEach((b) => (b.onclick = () => { F = b.dataset.f; paint(); }));
  $("#rlog", M).onclick = () => { TAB = "log"; paint(); };
  $$("[data-a=open]", M).forEach((b) => (b.onclick = () => { const c = b.closest(".it"); open(ROWS.find((x) => x.tbl === c.dataset.t && x.item_id === c.dataset.i)); }));
}
const lnk = (u) => (!u ? "" : /^https:\/\//.test(u) ? u : /^[\w./-]+$/.test(u) ? "../" + u.replace(/^\//, "") : "");
async function open(x) {
  const sec = SEC_OF(x.tbl);
  const [rw, lg] = await Promise.all([sb.from(x.tbl).select("*").eq("id", x.item_id).maybeSingle(), sb.rpc("review_log_list", { p_tbl: x.tbl, p_item: x.item_id, n: 50 })]);
  const o = rw.data || {}, logs = lg.data || [];
  const pick = (...k) => { for (const a of k) if (o[a]) return o[a]; return ""; };
  const img = lnk(pick("cover_url", "image_url", "thumb_url")), pdf = lnk(pick("pdf_url", "sheet_url", "video_url", "interactive_url"));
  const body = String(pick("description", "summary", "intro", "meaning", "body") || "").slice(0, 700);
  const pv = `<div class="pv"><b>${esc(x.title)}</b>${img ? `<div><img src="${esc(img)}" alt="" loading="lazy"></div>` : ""}<div class="mt">${TN[x.tbl] || x.tbl}${o.kind ? " · " + esc(o.kind) : ""}${o.topic ? " · " + esc(o.topic) : ""}${o.subject ? " · " + esc(o.subject) : ""} · ${lv(x.levels)}</div>${body ? `<p>${esc(body)}</p>` : ""}${pdf ? `<a href="${esc(pdf)}" target="_blank" rel="noopener noreferrer">فتح الملف أو الرابط للمعاينة ↗</a>` : ""}</div>`;
  const st = x.state, acts = [];
  if (st === "review" && can(sec, "review")) acts.push("approve", "return", "reject", "note");
  if (st === "approved" && can(sec, "publish")) acts.push("publish");
  if ((st === "draft" || st === "changes") && can(sec, "submit")) acts.push("submit");
  if ((st === "rejected" || st === "archived") && can(sec, "edit")) acts.push("reopen");
  if (st !== "archived" && can(sec, "archive")) acts.push("archive");
  const s = sheet(`<div class="cr"><style>${CSS}</style><h2>${esc(x.title)}</h2>${tag(st)}<div class="mt">${SECN[sec]} · ${TN[x.tbl] || x.tbl}</div>${pv}
  ${st === "review" && acts.includes("approve") ? `<h3>قائمة التحقق التعليمية (كلها مطلوبة للاعتماد)</h3>${CK.map(([g, it]) => `<div class="ck"><h4>${g}</h4>${it.map(([k, l]) => `<label><input type="checkbox" data-k="${k}"> ${l}</label>`).join("")}</div>`).join("")}` : ""}
  ${acts.some((a) => ["approve", "return", "reject", "note"].includes(a)) ? '<label>الملاحظات (السبب مطلوب عند الإعادة أو الرفض)</label><textarea id="cn" maxlength="500"></textarea>' : ""}
  <div class="err" id="ce"></div><div class="row">${acts.map((a) => `<button class="btn${a === "reject" ? " red" : a === "return" || a === "note" || a === "archive" || a === "reopen" ? " g" : ""}" data-do="${a}">${{ approve: "اعتماد المحتوى", return: "إعادته للتعديل", reject: "رفض المحتوى", note: "حفظ الملاحظات", publish: "نشر المحتوى", submit: "إرسال للمراجعة", archive: "أرشفة", reopen: "إعادة فتح كمسودة" }[a]}</button>`).join("")}<button class="btn g" id="cx">إغلاق</button></div>
  <h3>سجل هذا المحتوى</h3>${logs.length ? logs.map((l) => `<div class="hist"><b>${ACN[l.action] || esc(l.action)}</b> — ${esc(l.actor_name || "")} · ${fmt(l.at)}${l.from_state ? `<div class="mt">${(ST[l.from_state] || [l.from_state])[0]} ← ${(ST[l.to_state] || [l.to_state])[0]}</div>` : ""}${l.note ? `<div class="note">${esc(l.note)}</div>` : ""}</div>`).join("") : '<p class="mut">لا إجراءات مسجّلة بعد.</p>'}</div>`);
  $("#cx", s).onclick = closeSheet;
  $$("[data-do]", s).forEach((b) => (b.onclick = async () => {
    const a = b.dataset.do, note = $("#cn", s) ? $("#cn", s).value.trim() : "", er = $("#ce", s);
    if ((a === "return" || a === "reject") && note.length < 5) return (er.textContent = "اكتب سببًا واضحًا");
    const ck = {}; $$("[data-k]", s).forEach((c) => (ck[c.dataset.k] = c.checked));
    if (a === "approve" && Object.values(ck).filter(Boolean).length < 16) return (er.textContent = "أكمل كل بنود قائمة التحقق قبل الاعتماد");
    const res = await sb.rpc("review_do", { p: { action: a, tbl: x.tbl, item_id: x.item_id, note, checklist: a === "approve" ? ck : null } });
    if (res.error) return (er.textContent = (res.error.message || "تعذّر التنفيذ").replace(/^.*?:\s*/, ""));
    closeSheet(); toast({ approve: "اعتُمد المحتوى ✓ (لم يُنشر بعد)", return: "أُعيد للتعديل ✓", reject: "رُفض المحتوى ✓", note: "حُفظت الملاحظة ✓", publish: "نُشر المحتوى ✓ وهو ظاهر للزوار الآن", submit: "أُرسل للمراجعة ✓", archive: "أُرشف ✓", reopen: "أُعيد كمسودة ✓" }[a]); paint();
  }));
}
async function paintLog() {
  const r = await sb.rpc("review_log_list", { n: 300 }), rows = r.data || [];
  M.innerHTML = `<style>${CSS}</style><div class="cr"><button class="chip" id="rb">→ رجوع للمراجعة</button><h2>سجل المراجعة</h2><p class="mut">للإضافة فقط: لا يُعدَّل ولا يُحذف.</p>
  ${rows.length ? rows.map((l) => `<div class="it"><b>${esc(l.title || "")}</b><span class="tg" style="background:#efe9fb;color:#5B2FC9">${ACN[l.action] || esc(l.action)}</span><div class="mt">${esc(l.actor_name || "")} · ${fmt(l.at)} · ${TN[l.tbl] || l.tbl}</div>${l.from_state ? `<div class="mt">${(ST[l.from_state] || [l.from_state])[0]} ← ${(ST[l.to_state] || [l.to_state])[0]}</div>` : ""}${l.note ? `<div class="note">${esc(l.note)}</div>` : ""}</div>`).join("") : '<p class="mut">لا توجد سجلات بعد.</p>'}</div>`;
  $("#rb", M).onclick = () => { TAB = "q"; paint(); };
}
SUB.contentreviewadm = { title: "مراجعة المحتوى", fn(m) { M = m; TAB = "q"; paint(); } };
})();
