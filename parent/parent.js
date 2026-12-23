/* متابعة ولي الأمر: لا تعرض شيئًا بلا تسجيل دخول، وتقرأ من نسخة الحساب في الخادم (محمية بسياسات الصفوف: كل حساب يرى صفه فقط). لا تقيس مستوى الطفل ولا تقارنه بغيره. */
(function () {
"use strict";
const W = window, D = document, $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => [...(r || D).querySelectorAll(s)];
const SB = String(W.ATHR_SUPABASE_URL || "https://zcnwzpevehudhnsuljdy.supabase.co").replace(/\/+$/, "");
const ANON = W.ATHR_SUPABASE_ANON || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjbnd6cGV2ZWh1ZGhuc3VsamR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIwNDc4MDIsImV4cCI6MjEwNzYyMzgwMn0.WNr3b4xybHT7bb7Z0lnDHJq3QimA5-Ds9x-Pwic5840";
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const AD = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
/* صيغ العدد وحقول الدخول. ‎?zpf=0 يعيد العرض السابق في هذا المتصفح */
const PV = !/[?&]zpf=0(&|$)/.test(location.search);
if (PV) document.body.dataset.zpf = "1";
/** صيغة المعدود: [واحد، اثنان، من ٣ إلى ١٠، من ١١ إلى ٩٩] */
const forms = (n, f) => { const r = n % 100; return n === 2 ? f[1] : r >= 3 && r <= 10 ? f[2] : r >= 11 ? f[3] : f[0]; };
const lbl = (n, f) => (PV ? forms(n, f) : f[3]);
const fmt = (t) => { const d = new Date(t); return AD(d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear()); };
const ROOT = new URL("../", D.baseURI).href, DAY = 864e5;
const LV = { a2: "سنة إلى سنتين", a3: "٣ سنوات", a4: "٤ سنوات", a5: "٥ سنوات", a6: "٦ سنوات", g1: "الصف الأول", g2: "الصف الثاني", g3: "الصف الثالث", g4: "الصف الرابع" };
const LV2REC = { a2: "age:a12", a3: "age:a34", a4: "age:a34", a5: "age:a56", a6: "age:a56", g1: "grade:g1", g2: "grade:g2", g3: "grade:g3", g4: "grade:g4" };
const SKL = [["reading", "القراءة"], ["writing", "الكتابة"], ["number", "الحساب"], ["think", "التفكير والتركيز"], ["memory", "الذاكرة"], ["observe", "الاستكشاف"], ["create", "الإبداع"], ["language", "المهارات اللغوية"]];
const STG = [["recognize", "أتعرف"], ["understand", "أتعلم"], ["practice", "أتدرب"], ["apply", "أطبّق"], ["review", "أراجع"]];
const GRP = [["lib", "أنشطة المكتبة التعليمية", ["bank", "proj", "life", "ready", "val", "exp", "vid", "songs", "stories", "dig"]], ["files", "الملفات التعليمية والأنشطة المرتبطة بها", ["acts"]], ["games", "الألعاب المجانية", ["games"]], ["quiz", "الاختبارات التعليمية", ["quiz"]]];
const SRCN = { acts: "ورقة عمل أو نشاط", bank: "نشاط تفاعلي", proj: "مشروع", life: "مهارات حياتية", ready: "استعداد مدرسي", val: "قيم وسلوك", exp: "استكشاف", vid: "فيديو", songs: "نشيد", stories: "قصة", games: "لعبة", quiz: "اختبار" };
const LK = "zad-learn-v3";
let SESS = null; try { SESS = JSON.parse(localStorage.getItem("zad-sess")); } catch (e) { /* */ }
const setSess = (x) => { SESS = x; try { x ? localStorage.setItem("zad-sess", JSON.stringify(x)) : localStorage.removeItem("zad-sess"); } catch (e) { /* */ } };
async function sb(path, o) { o = o || {}; const r = await fetch(SB + path, { method: o.method || "GET", headers: Object.assign({ apikey: ANON, "Content-Type": "application/json", Authorization: "Bearer " + (o.tok || ANON) }, o.headers || {}), body: o.body ? JSON.stringify(o.body) : undefined }); let j = null; try { j = await r.json(); } catch (e) { /* */ } if (!r.ok) { const e = new Error((j && (j.msg || j.error_description || j.message)) || "خطأ " + r.status); e.status = r.status; throw e; } return j; }
const mkSess = (j) => ({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, email: (j.user && j.user.email) || (SESS && SESS.email), uid: (j.user && j.user.id) || (SESS && SESS.uid) });
async function tok() { if (!SESS) return null; if (SESS.exp - 60000 < Date.now()) { try { setSess(mkSess(await sb("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: SESS.rt } }))); } catch (e) { setSess(null); return null; } } return SESS.at; }
let CLOUD = null, CUPD = "", GS = {}, TERMS = [], APATHS = [], BADGES = [], KID = "", PER = "week", MSG = "";
const Z = () => W.ZFIND, R = () => W.ZREC;
const view = $("#aview");
const skel = (h) => { view.innerHTML = h; const p = $("#avw"); if (p) p.setAttribute("aria-busy", "false"); };
const gj = (k) => { try { const v = JSON.parse(GS[k]); return v == null ? null : v; } catch (e) { return null; } };
/* ---------- دخول ولي الأمر ---------- */
function gate(note) {
  skel(`<div class="zbc"><a href="../">الرئيسية</a> › متابعة ولي الأمر</div><section class="art pgate"><h2>متابعة ولي الأمر</h2><p>هذا المركز خاص بولي الأمر ومحمي بحسابه. لا تظهر فيه بيانات الطفل إلا بعد تسجيل الدخول، ولا يستطيع حساب آخر رؤيتها: الخادم نفسه يمنع ذلك.</p>
<p class="hint">يستخدم الحساب نفسه المستخدم في «ملف الإنجاز» والألعاب. لا نحفظ كلمة المرور في الموقع، ولا نطلب تاريخ الميلاد أو الهاتف أو الصورة.</p>
<input class="nm" id="pem" type="email" inputmode="email" autocomplete="email" placeholder="البريد الإلكتروني" dir="ltr"><input class="nm" id="ppw" type="password" autocomplete="current-password" placeholder="كلمة المرور (٨ أحرف فأكثر)" dir="ltr">
<div class="btns"><button class="abtn go" type="button" id="pli">تسجيل الدخول</button><button class="abtn" type="button" id="psu">إنشاء حساب</button><button class="abtn" type="button" id="pfg">نسيت كلمة المرور</button></div><p class="hint" id="pm" role="status">${esc(note || "")}</p>
<p class="hint">لا يوجد حساب؟ ما زال ملف الإنجاز يعمل على الجهاز دون حساب، لكن مركز المتابعة يحتاج حسابًا حتى تبقى بيانات الطفل محمية في الخادم لا في المتصفح فقط.</p></section>`);
  const say = (t) => { $("#pm").textContent = t; }, em = () => $("#pem").value.trim(), pw = () => $("#ppw").value;
  const busy = async (f) => { try { say("..."); await f(); } catch (e) { say(String(e.message).includes("Invalid login") ? "البريد أو كلمة المرور غير صحيحة" : e.message || "تعذر الإكمال"); } };
  $("#pli").onclick = () => busy(async () => { setSess(mkSess(await sb("/auth/v1/token?grant_type=password", { method: "POST", body: { email: em(), password: pw() } }))); location.reload(); });
  $("#psu").onclick = () => busy(async () => { if (pw().length < 8) throw new Error("كلمة المرور قصيرة (٨ أحرف على الأقل)"); const j = await sb("/auth/v1/signup", { method: "POST", body: { email: em(), password: pw() } }); if (j.access_token) { setSess(mkSess(j)); location.reload(); } else say("أرسلنا رسالة تأكيد إلى بريدك. افتح الرابط ثم ارجع وسجّل الدخول."); });
  $("#pfg").onclick = () => busy(async () => { if (!em()) throw new Error("اكتب بريدك أولًا"); await sb("/auth/v1/recover?redirect_to=" + encodeURIComponent(ROOT + "parent/"), { method: "POST", body: { email: em() } }); say("أرسلنا رابط استعادة كلمة المرور إلى بريدك."); });
}
/* ---------- تعيين كلمة مرور جديدة من رابط الاستعادة ---------- */
function recovery(h) {
  const at = h.get("access_token");
  const back = '<div class="btns"><a class="abtn go" href="./">صفحة تسجيل الدخول</a></div>';
  if (!at) { skel('<section class="art pgate"><h2>الرابط لم يعد صالحًا</h2><p>انتهت صلاحية رابط الاستعادة أو استُخدم من قبل. اطلب رابطًا جديدًا من «نسيت كلمة المرور».</p>' + back + '</section>'); return; }
  skel('<section class="art pgate"><h2>كلمة مرور جديدة</h2><input class="nm" id="pnp" type="password" autocomplete="new-password" placeholder="٨ أحرف على الأقل" dir="ltr"><div class="btns"><button class="abtn go" type="button" id="pns">حفظ</button></div><p id="pm" role="status"></p></section>');
  $("#pns").onclick = async () => {
    const v = $("#pnp").value, m = $("#pm");
    if (v.length < 8) { m.textContent = "كلمة المرور قصيرة (٨ أحرف على الأقل)"; return; }
    m.textContent = "...";
    try {
      await sb("/auth/v1/user", { method: "PUT", tok: at, body: { password: v } });
      setSess(null);
      skel('<section class="art pgate"><h2>تم تغيير كلمة المرور</h2><p>سجّل الدخول بكلمتك الجديدة.</p>' + back + '</section>');
    } catch (e) { m.textContent = e.message || "تعذر الحفظ. اطلب رابطًا جديدًا."; }
  };
}

/* ---------- بيانات الحساب ---------- */
async function pull() {
  const t = await tok(); if (!t) return false;
  const a = await sb("/rest/v1/learn_saves?select=data,updated_at&user_id=eq." + SESS.uid, { tok: t });
  CLOUD = a[0] && a[0].data && a[0].data.kids ? a[0].data : null; CUPD = (a[0] && a[0].updated_at) || "";
  try { const g = await sb("/rest/v1/games_saves?select=data&user_id=eq." + SESS.uid, { tok: t }); GS = (g[0] && g[0].data) || {}; } catch (e) { GS = {}; }
  return true;
}
async function pushCloud() { const t = await tok(); if (!t) throw new Error("انتهت الجلسة، سجّل الدخول من جديد"); CLOUD._t = Date.now(); const at = new Date().toISOString(); await sb("/rest/v1/learn_saves?on_conflict=user_id", { method: "POST", tok: t, headers: { Prefer: "resolution=merge-duplicates" }, body: { user_id: SESS.uid, data: CLOUD, updated_at: at } }); CUPD = at; }
const kids = () => Object.keys((CLOUD && CLOUD.kids) || {});
const kidName = (id) => { const k = CLOUD.kids[id] || {}; return (k.pf && k.pf.nick) || k.name || "الطفل " + AD(kids().indexOf(id) + 1); };
const lvOf = (id) => { const k = CLOUD.kids[id] || {}, p = k.pf || {}; if (LV[p.lv]) return p.lv; const a = parseInt(k.age, 10); return !a ? "" : a <= 2 ? "a2" : a <= 6 ? "a" + a : "g" + Math.min(4, a - 6); };
/* ---------- حساب التقدم من السجلات الفعلية فقط ---------- */
const tsOf = (r) => (r && (r.t || r.last || (r.d && typeof r.d === "string" ? Date.parse(r.d) : 0))) || 0;
function records(id) {
  const S = CLOUD.kids[id] || {}, out = new Map(), put = (src, slug, t) => { const k = src + ":" + slug, o = out.get(k); if (!o) out.set(k, { src, slug, t: t || 0 }); else if (t && (!o.t || t < o.t)) o.t = t; };
  Object.entries(S.acts || {}).forEach(([k, r]) => put("acts", k, tsOf(r) || Date.parse(r && r.d) || 0));
  [["bank", S.bank && S.bank.done], ["proj", S.proj && S.proj.done], ["vid", S.vid && S.vid.done], ["songs", S.songs && S.songs.done]].forEach(([s, m]) => Object.entries(m || {}).forEach(([k, r]) => { if (r && (r.d || r.t)) put(s, k, tsOf(r)); }));
  [["life", S.life], ["ready", S.ready], ["val", S.val], ["dig", S.dig], ["exp", S.exp]].forEach(([s, o]) => Object.entries((o && o.it) || {}).forEach(([k, r]) => { if (r && r.d) put(s, k, tsOf(r)); }));
  Object.entries(S.stories || {}).forEach(([k, r]) => put("stories", k, tsOf(r)));
  const q = S.quiz && S.quiz.h || {}; Object.entries(q).forEach(([k, h]) => { if (h && h.n > 0 && !k.startsWith("c:")) put("quiz", k, h.last || 0); });
  /* الألعاب: من حساب الألعاب فقط، وبربط ملف اللاعب بالطفل بالاسم أو الاختيار الصريح */
  const ps = (gj("hg_profiles") || []).filter((x) => typeof x === "string" && gj("hg_kid:" + x)), p = S.pf || {}, nm = [p.nick, S.name].filter(Boolean);
  const gid = p.gp && ps.includes(p.gp) ? p.gp : p.gp === "-" ? "" : ps.find((x) => nm.includes(x)) || (ps.length === 1 && kids().length === 1 ? ps[0] : "");
  if (gid) { const prog = gj("hg_prog:" + gid) || {}, gt = gj("hg_gt:" + gid) || {}; Object.entries(prog).forEach(([k, v]) => { if (v > 0) put("games", k, +gt[k] || 0); }); }
  const ws = (S.plan && S.plan.weeks) || {}; Object.values(ws).forEach((w) => (w.items || []).forEach((i) => { if (i && i.st === "done" && i.key && !/^(lib|pack)/.test(i.key)) { const j = i.key.indexOf(":"); put(i.key.slice(0, j), i.key.slice(j + 1), 0); } }));
  return out;
}
const zitem = (k) => { const m = Z().X.all || []; if (!zitem.c) { zitem.c = new Map(); m.forEach((i) => zitem.c.set(i.src + ":" + i.slug, i)); } return zitem.c.get(k); };
const skillsOf = (it) => it && it.tx ? [...it.tx].filter((x) => x.startsWith("skill:")).map((x) => x.slice(6)) : [];
function pathState(id, recs) {
  const out = [];
  APATHS.forEach((p) => {
    const its = (p.items || []).filter((x) => !/^(lib|pack|game)/.test(x.k)), done = its.filter((x) => recs.has(x.k));
    if (!done.length) return;
    const stg = STG.map(([k, n]) => { const req = its.filter((x) => x.s === k && x.r), all = its.filter((x) => x.s === k); if (!all.length) return null; const dn = req.length ? req.every((x) => recs.has(x.k)) : all.every((x) => recs.has(x.k)); return { k, n, ok: dn, have: all.filter((x) => recs.has(x.k)).length, tot: all.length }; }).filter(Boolean);
    const cur = stg.find((s) => !s.ok), req = its.filter((x) => x.r), fin = req.length >= 3 && req.every((x) => recs.has(x.k));
    const ts = req.map((x) => (recs.get(x.k) || {}).t || 0);
    out.push({ p, stg, cur, fin, t: fin && ts.every((x) => x > 0) ? Math.max(...ts) : 0, have: done.length, tot: its.length });
  });
  return out;
}
const termLabel = (k) => { const t = TERMS.find((x) => x.k === k); return t ? t.label : ""; };
/* ---------- العرض ---------- */
const bars = (rows, max) => rows.map(([l, n]) => `<div class="pbar"><span>${esc(l)}</span><div class="pfbar" aria-hidden="true"><i style="width:${max ? Math.round((n / max) * 100) : 0}%"></i></div><b>${AD(n)}</b></div>`).join("");
function render() {
  if (!kids().length) return empty();
  if (!CLOUD.kids[KID]) KID = kids()[0];
  const id = KID, S = CLOUD.kids[id] || {}, P = S.pf || {}, recs = records(id), list = [...recs.values()];
  const known = list.filter((r) => zitem(r.src + ":" + r.slug)), grpN = GRP.map(([g, l, src]) => [g, l, known.filter((r) => src.includes(r.src))]);
  const ps = pathState(id, recs), badges = BADGES.filter((b) => P.badges && P.badges[b.slug]), pdone = Object.entries(P.pdone || {});
  const sk = SKL.map(([k, l]) => [k, l, known.filter((r) => skillsOf(zitem(r.src + ":" + r.slug)).includes(k)).length]).filter((x) => x[2] > 0);
  const unclass = known.filter((r) => !skillsOf(zitem(r.src + ":" + r.slug)).length).length;
  const now = Date.now(), wk = []; for (let i = 5; i >= 0; i--) { const a = now - (i + 1) * 7 * DAY, z = now - i * 7 * DAY; wk.push([i === 0 ? "هذا الأسبوع" : "قبل " + AD(i), known.filter((r) => r.t >= a && r.t < z).length]); }
  const dated = known.filter((r) => r.t > 0).length, wmax = Math.max(1, ...wk.map((x) => x[1]));
  const sel = kids().length > 1 ? `<label class="nopr">الطفل: <select id="pk">${kids().map((k) => `<option value="${esc(k)}" ${k === id ? "selected" : ""}>${esc(kidName(k))}</option>`).join("")}</select></label>` : "";
  const stat = (n, l) => `<div class="pfstat"><b>${AD(n)}</b><span>${l}</span></div>`;
  const row = (r) => { const it = zitem(r.src + ":" + r.slug); return `<li><a href="${esc(Z().ROOT + it.url)}">${esc(it.title)}</a> <small>${esc(SRCN[r.src] || "")}${r.t > 0 ? " · " + fmt(r.t) : ""}</small></li>`; };
  const pcard = (x) => `<article class="pfc"><div class="pfcb"><b>${esc(x.p.name)}</b><small>${x.fin ? "أكملته" + (x.t > 0 ? " · " + fmt(x.t) : "") : x.cur ? "المرحلة الحالية: " + esc(x.cur.n) : "قيد التقدم"} · أُنجز ${AD(x.have)} من ${AD(x.tot)} من أنشطته</small><div class="pstg">${x.stg.map((s) => `<i class="${s.ok ? "ok" : x.cur === s ? "cur" : ""}">${esc(s.n)}${s.ok ? " ✓" : ""}</i>`).join("")}</div>${x.cur ? `<small>المراحل المتبقية: ${x.stg.filter((s) => !s.ok).map((s) => esc(s.n)).join("، ")}</small>` : ""}<div class="btns"><a class="abtn go" href="${ROOT}paths/#p=${esc(x.p.slug)}">${x.fin ? "عرض المسار" : "متابعة المسار"}</a></div></div></article>`;
  skel(`<div class="zbc"><a href="../">الرئيسية</a> › متابعة ولي الأمر</div><section class="pfhead"><div class="pfwho"><h1>متابعة ولي الأمر</h1><p>${esc(kidName(id))}${lvOf(id) ? " · " + esc(LV[lvOf(id)]) : ""}</p>${sel}</div><div class="btns nopr"><button class="abtn" type="button" id="plo">تسجيل الخروج</button></div></section>
<nav class="pnav nopr" aria-label="أقسام المركز"><a href="#s-sum">الملخص</a><a href="#s-paths">المسارات</a><a href="#s-act">الأنشطة</a><a href="#s-skl">المهارات</a><a href="#s-bdg">الإنجازات</a><a href="#s-rep">التقارير</a><a href="#s-rec">اقتراحات</a><a href="#s-prof">الملف والخصوصية</a></nav>
<p class="hint">آخر حفظ في الحساب: ${CUPD ? fmt(Date.parse(CUPD)) : "—"}. المعروض هنا مأخوذ من نسخة الحساب فقط، وقد لا يشمل ما أُنجز على الجهاز بعد آخر حفظ.</p>
<section class="art" id="s-sum"><h2>ملخص التقدم</h2><div class="pfstats">${stat(known.length, lbl(known.length, ["نشاط أو اختبار مكتمل", "نشاطان مكتملان", "أنشطة واختبارات مكتملة", "نشاطًا واختبارًا مكتملًا"]))}${stat(ps.length, lbl(ps.length, ["مسار بدأه", "مساران بدأهما", "مسارات بدأها", "مسارًا بدأه"]))}${stat(ps.filter((x) => x.fin).length, lbl(ps.filter((x) => x.fin).length, ["مسار أكمله", "مساران أكملهما", "مسارات أكملها", "مسارًا أكمله"]))}${stat(badges.length, PV ? forms(badges.length, ["شارة", "شارتان", "شارات", "شارة"]) : "شارة")}</div><h3>الأنشطة المكتملة في آخر ٦ أسابيع</h3><div class="pwk" role="img" aria-label="عدد الأنشطة المكتملة أسبوعيًا">${wk.map(([l, n]) => `<div><small>${AD(n)}</small><i style="height:${Math.round((n / wmax) * 80)}px"></i><small>${esc(l)}</small></div>`).join("")}</div>${dated < known.length ? `<p class="hint">${AD(known.length - dated)} من الأنشطة المكتملة بلا تاريخ محفوظ، فلا تظهر في الرسم.</p>` : ""}</section>
<section class="art" id="s-paths"><h2>المسارات التعليمية</h2>${ps.length ? `<div class="pfgrid">${ps.map(pcard).join("")}</div>` : `<div class="pfempty"><p>لم يبدأ مسارًا بعد. المسار يُحتسب بعد إكمال نشاط من أنشطته.</p><div class="btns"><a class="abtn go" href="${ROOT}paths/">اختيار مسار</a></div></div>`}<p class="hint">فتح المسار لا يعني إكماله؛ تُحتسب الأنشطة المكتملة فقط، وملفات الطباعة لا يمكن التحقق من إكمالها.</p></section>
<section class="art" id="s-act"><h2>الأنشطة التي أُكملت</h2><p class="hint">تظهر هنا الأنشطة المسجَّل إكمالها فقط. فتح اللعبة أو الملف لا يُحتسب إكمالًا.</p>${grpN.map(([g, l, a]) => `<h3>${esc(l)} (${AD(a.length)})</h3>${a.length ? `<ul class="qzrl">${a.sort((x, y) => y.t - x.t).slice(0, 8).map(row).join("")}</ul>${a.length > 8 ? `<p class="hint">يُعرض أحدث ٨ من ${AD(a.length)}.</p>` : ""}` : `<p class="hint">لا يوجد إكمال مسجَّل بعد.</p>`}`).join("")}${GS && Object.keys(GS).length ? "" : `<p class="hint">لا توجد نسخة لتقدم الألعاب في الحساب. سجّل الدخول من صفحة الألعاب بالحساب نفسه ليُحفظ تقدمها.</p>`}</section>
<section class="art" id="s-skl"><h2>المهارات التي مارسها</h2>${sk.length ? bars(sk.map((x) => [x[1], x[2]]), Math.max(...sk.map((x) => x[2]))) : `<p class="hint">لا توجد أنشطة مكتملة مصنَّفة بمهارة بعد.</p>`}<p class="hint">الأعداد هي أنشطة أُكملت فعلًا ومرتبطة بالمهارة في التصنيف. هذا لا يقيس مستوى الطفل ولا إتقانه لأي مهارة.${unclass ? " " + (PV ? forms(unclass, ["نشاط مكتمل واحد غير مصنَّف بمهارة.", "نشاطان مكتملان غير مصنَّفين بمهارة.", AD(unclass) + " أنشطة مكتملة غير مصنَّفة بمهارة.", AD(unclass) + " نشاطًا مكتملًا غير مصنَّف بمهارة."]) : AD(unclass) + " نشاطًا مكتملًا غير مصنَّف بمهارة.") : ""}</p></section>
<section class="art" id="s-bdg"><h2>الإنجازات والشارات</h2>${badges.length ? `<div class="achgrid">${badges.map((b) => `<article class="achb got"><img src="${ROOT}images/badges/${esc(/^[a-z0-9_-]+$/.test(b.art || "") ? b.art : "star")}.svg" alt="" width="96" height="96"><b>${esc(b.title)}</b><small class="achd">${P.badges[b.slug].t > 0 ? "بتاريخ " + fmt(P.badges[b.slug].t) : "تاريخ الإنجاز غير محفوظ"}</small></article>`).join("")}</div>` : `<p class="hint">لم يحصل على شارة بعد، وتظهر الشارات تلقائيًا عند إكمال أنشطتها.</p>`}<div class="btns nopr"><a class="abtn" href="${ROOT}achievements/">صفحة إنجازاتي التعليمية</a></div></section>
<section class="art" id="s-rep"><h2>التقارير</h2><div class="btns nopr"><button class="abtn ${PER === "week" ? "go" : ""}" data-per="week" type="button">أسبوعي (٧ أيام)</button><button class="abtn ${PER === "month" ? "go" : ""}" data-per="month" type="button">شهري (٣٠ يومًا)</button><button class="abtn" type="button" id="ppr">طباعة أو حفظ PDF</button></div>${report(id, known, ps, badges, P)}</section>
<section class="art" id="s-rec"><h2>اقتراحات للخطوة التالية</h2><div id="prec"><p class="hint">جارٍ التحميل…</p></div></section>
<section class="art" id="s-prof"><h2>الملف التعليمي والخصوصية</h2>${profile(id, S, P)}</section>`);
  bind(id);
  recs_(id, P, recs);
  heroes();
}
function inP(t) { const z = Date.now(), a = z - (PER === "month" ? 30 : 7) * DAY; return t >= a && t <= z; }
function report(id, known, ps, badges, P) {
  const acts = known.filter((r) => inP(r.t)), skc = {}; acts.forEach((r) => skillsOf(zitem(r.src + ":" + r.slug)).forEach((s) => { skc[s] = (skc[s] || 0) + 1; }));
  const pp = ps.filter((x) => x.p.items.some((i) => { const r = records(id).get(i.k); return r && inP(r.t); })), bd = badges.filter((b) => inP(P.badges[b.slug].t)), und = known.filter((r) => !r.t).length;
  return `<h3>الفترة: آخر ${PER === "month" ? (PV ? "٣٠ يومًا" : "٣٠ أيام") : "٧ أيام"}</h3><ul class="qzrl"><li>أنشطة مكتملة: <b>${AD(acts.length)}</b></li><li>مسارات تقدّم فيها: <b>${pp.length ? pp.map((x) => esc(x.p.name)).join("، ") : "لا يوجد"}</b></li><li>شارات حصل عليها: <b>${bd.length ? bd.map((b) => esc(b.title)).join("، ") : "لا يوجد"}</b></li><li>مهارات مارسها: <b>${Object.keys(skc).length ? SKL.filter((x) => skc[x[0]]).map((x) => esc(x[1]) + " (" + AD(skc[x[0]]) + ")").join("، ") : "لا يوجد"}</b></li></ul>${acts.length ? `<ul class="qzrl">${acts.sort((a, b) => b.t - a.t).slice(0, 10).map((r) => { const it = zitem(r.src + ":" + r.slug); return `<li>${esc(it.title)} <small>${fmt(r.t)}</small></li>`; }).join("")}</ul>` : ""}${und ? `<p class="hint">${PV ? forms(und, ["نشاط مكتمل واحد بلا تاريخ محفوظ لا يدخل", "نشاطان مكتملان بلا تاريخ محفوظ لا يدخلان", AD(und) + " أنشطة مكتملة بلا تاريخ محفوظ لا تدخل", AD(und) + " نشاطًا مكتملًا بلا تاريخ محفوظ لا يدخل"]) : AD(und) + " نشاطًا مكتملًا بلا تاريخ محفوظ لا يدخل"} في تقارير الفترات.</p>` : ""}<p class="hint">التقرير وصف لما أُنجز فقط، بلا مقارنة بأطفال آخرين ولا ترتيب.</p>`;
}
function profile(id, S, P) {
  const lv = lvOf(id), opts = R().options({ lv: LV2REC[lv] || "", subj: "", skill: "" }), have = lv ? opts.skills.map((s) => s.k) : [], foc = new Set(P.focus || []);
  return `<form class="pfrm" id="pfm"><label>الاسم المستعار (اختياري)<input type="text" id="pnn" maxlength="24" value="${esc(P.nick || "")}" autocomplete="off"></label><label>الفئة العمرية أو الصف<select id="plv"><option value="">غير محدد</option>${Object.entries(LV).map(([k, l]) => `<option value="${k}" ${k === lv ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>
<fieldset><legend>مهارات أرغب في التركيز عليها (تظهر التي لها محتوى فقط)</legend><div class="pchk">${SKL.filter((x) => lv ? have.includes(x[0]) : false).map(([k, l]) => `<label><input type="checkbox" name="pfk" value="${k}" ${foc.has(k) ? "checked" : ""}> ${esc(l)}</label>`).join("") || '<small class="hint">اختر الفئة العمرية أو الصف أولًا ثم احفظ لتظهر المهارات المتاحة.</small>'}</div></fieldset>
<div class="btns"><button class="abtn go" type="submit">حفظ الملف</button><button class="abtn" type="button" id="padd">إضافة طفل</button></div><p class="hint" id="pmsg" role="status">${esc(MSG)}</p></form>
<p class="hint">لا نطلب تاريخ الميلاد ولا الهاتف ولا الصورة. ما يُحفظ في حسابك: الاسم المستعار والفئة والمهارات وسجل الإكمال والشارات، ولا يُعرض في روابط عامة ولا لأي حساب آخر. أي تعديل هنا يظهر على جهاز الطفل بعد «استعادة من الحساب» في ملف الإنجاز.</p>
<div class="pdanger"><h3>حذف</h3><div class="btns"><button class="abtn qzdanger" type="button" id="pdk">حذف ملف هذا الطفل من الحساب</button><button class="abtn qzdanger" type="button" id="pda">حذف كل بيانات حسابي من الخادم</button></div><p class="hint">الحذف من الحساب نهائي. نسخة الجهاز تبقى على الجهاز حتى تُمسح من المتصفح، وقد تُرفع من جديد إن فعّلتَ الحفظ في الحساب.</p></div>`;
}
async function recs_(id, P, recs) {
  const box = $("#prec"); if (!box) return;
  try {
    await R().init(); const lv = lvOf(id), foc = (P.focus || []).filter((k) => SKL.some((x) => x[0] === k)); if (!lv) { box.innerHTML = '<p class="hint">اختر الفئة العمرية أو الصف في «الملف التعليمي» لتظهر اقتراحات مناسبة.</p>'; return; }
    const out = [], seen = new Set(); const ctxs = foc.length ? foc.map((k) => ({ lv: LV2REC[lv], subj: "", skill: k })) : [{ lv: LV2REC[lv], subj: "", skill: "" }];
    ctxs.forEach((c) => R().pick(c, {}).forEach((g) => g.items.forEach((x) => { const key = x.id; if (seen.has(key) || recs.has(x.id) || out.length >= 4) return; seen.add(key); out.push(R().card(x, g)); })));
    box.innerHTML = out.length ? `<p class="hint">اقتراحات اختيارية${foc.length ? " حسب المهارات التي اخترتها" : ""} وحسب ${esc(LV[lv])}؛ لا يُفرض منها شيء على الطفل.</p><div class="pfgrid">${out.map((c) => `<article class="pfc"><div class="pfcb"><b>${esc(c.title)}</b><small>${esc(c.tag)}${c.topic ? " · " + esc(c.topic) : ""}</small><div class="btns"><a class="abtn go" href="${esc(c.url)}">افتح المحتوى</a></div></div></article>`).join("")}</div><div class="btns nopr"><a class="abtn" href="${ROOT}recommend/?lv=${encodeURIComponent(LV2REC[lv])}">كل المقترحات</a></div>` : '<p class="hint">لا توجد اقتراحات جديدة مصنَّفة لهذا المستوى الآن.</p>';
  } catch (e) { box.innerHTML = '<p class="hint">تعذر تحميل الاقتراحات الآن.</p>'; }
}
function empty() {
  const cons = (() => { try { return localStorage.getItem("zad-pf-consent") === "1"; } catch (e) { return false; } })();
  skel(`<div class="zbc"><a href="../">الرئيسية</a> › متابعة ولي الأمر</div><section class="art pgate"><h2>مرحبًا ${esc(SESS.email || "")}</h2><p>لا توجد نسخة لملف طفل في حسابك بعد، فلا يوجد ما يُعرض. لن نعرض أرقامًا غير موجودة.</p><p>لحفظ ملف الطفل في الحساب: افتح <a href="${ROOT}portfolio/">ملف الإنجاز</a> على جهاز الطفل وسجّل الدخول بالحساب نفسه ووافق على الحفظ. أو ارفع بيانات هذا الجهاز الآن:</p><label class="pfck"><input type="checkbox" id="pcn" ${cons ? "checked" : ""}> أوافق، بصفتي وليّ الأمر، على حفظ ملف إنجاز طفلي على الخادم داخل حسابي</label><div class="btns"><button class="abtn go" type="button" id="pup">رفع بيانات هذا الجهاز إلى حسابي</button><button class="abtn" type="button" id="padd">إنشاء ملف طفل جديد</button><button class="abtn" type="button" id="plo">تسجيل الخروج</button></div><p class="hint" id="pmsg" role="status"></p></section>`);
  heroes();
  $("#plo").onclick = () => { setSess(null); location.reload(); };
  $("#padd").onclick = () => addKid();
  $("#pup").onclick = async () => { const m = $("#pmsg"); try { if (!$("#pcn").checked) throw new Error("ضع علامة الموافقة أولًا."); let d = null; try { d = JSON.parse(localStorage.getItem(LK)); } catch (e) { /* */ } if (!d || !d.kids || !Object.keys(d.kids).length) throw new Error("لا توجد بيانات طفل على هذا الجهاز."); try { localStorage.setItem("zad-pf-consent", "1"); } catch (e) { /* */ } CLOUD = d; await pushCloud(); m.textContent = "تم الرفع."; setTimeout(() => location.reload(), 600); } catch (e) { m.textContent = e.message; } };
}
function heroes() {
  if (!W.ZHEROP || !SESS) return;
  let local = []; try { local = JSON.parse(localStorage.getItem("hg_profiles")) || []; } catch (e) { /* */ }
  W.ZHEROP.mount(view, { sb: SB, key: ANON, email: SESS.email, players: [...new Set([...(gj("hg_profiles") || []), ...local])].filter((x) => typeof x === "string" && x) });
}
async function addKid() {
  if (!CLOUD) CLOUD = { cur: "k1", kids: {} };
  let n = 1; while (CLOUD.kids["k" + n]) n++; const id = "k" + n; CLOUD.kids[id] = { name: "", pf: { lv: "", focus: [] } }; if (!CLOUD.cur) CLOUD.cur = id;
  try { await pushCloud(); KID = id; MSG = "أُضيف ملف جديد. اكتب اسمًا مستعارًا واختر الفئة ثم احفظ."; render(); } catch (e) { MSG = e.message; render(); }
}
function bind(id) {
  const q = $("#pk"); if (q) q.onchange = () => { KID = q.value; MSG = ""; render(); };
  $("#plo").onclick = () => { setSess(null); location.reload(); };
  $$("[data-per]").forEach((b) => (b.onclick = () => { PER = b.dataset.per; render(); D.getElementById("s-rep").scrollIntoView(); }));
  $("#ppr").onclick = () => W.print();
  $("#padd").onclick = () => addKid();
  $("#pfm").onsubmit = async (e) => {
    e.preventDefault(); const k = CLOUD.kids[id]; k.pf = k.pf || {}; const nick = $("#pnn").value.trim().slice(0, 24), lv = $("#plv").value;
    if (nick && !/^[ء-يa-zA-Z0-9\s\-_.٠-٩]+$/.test(nick)) { $("#pmsg").textContent = "الاسم المستعار: أحرف وأرقام فقط."; return; }
    if (nick) k.pf.nick = nick; else delete k.pf.nick; if (lv && LV[lv]) k.pf.lv = lv; else delete k.pf.lv;
    const have = lv ? R().options({ lv: LV2REC[lv], subj: "", skill: "" }).skills.map((s) => s.k) : [];
    k.pf.focus = $$("input[name=pfk]:checked").map((x) => x.value).filter((x) => have.includes(x));
    try { await pushCloud(); MSG = "تم حفظ الملف في حسابك."; } catch (er) { MSG = er.message || "تعذر الحفظ"; } render();
  };
  $("#pdk").onclick = async () => {
    if (!confirm("حذف ملف «" + kidName(id) + "» (سجل الإكمال والشارات والشهادات) من حسابك نهائيًا؟")) return;
    try { delete CLOUD.kids[id]; if (CLOUD.cur === id) CLOUD.cur = Object.keys(CLOUD.kids)[0] || ""; await pushCloud(); MSG = "تم حذف الملف من الحساب."; KID = ""; render(); } catch (e) { MSG = e.message; render(); }
  };
  $("#pda").onclick = async () => {
    if (!confirm("حذف كل بيانات حسابك المحفوظة في الخادم (ملفات الأطفال وتقدم الألعاب) نهائيًا؟")) return;
    if (!confirm("تأكيد أخير: لا يمكن التراجع عن الحذف من الخادم.")) return;
    try { const t = await tok(); await sb("/rest/v1/learn_saves?user_id=eq." + SESS.uid, { method: "DELETE", tok: t }); await sb("/rest/v1/games_saves?user_id=eq." + SESS.uid, { method: "DELETE", tok: t }); try { await sb("/rest/v1/rpc/hero_leave", { method: "POST", tok: t, body: {} }); } catch (e) { /* اللوحة غير مفعّلة */ } try { localStorage.setItem("zad-pf-consent", "0"); } catch (e) { /* */ } CLOUD = null; GS = {}; MSG = ""; skel('<div class="zbc"><a href="../">الرئيسية</a> › متابعة ولي الأمر</div><section class="art pgate"><h2>تم الحذف</h2><p>حُذفت بيانات حسابك من الخادم وأُوقف الحفظ التلقائي. بيانات هذا الجهاز تبقى عليه.</p><div class="btns"><a class="abtn go" href="../">الرئيسية</a></div></section>'); } catch (e) { MSG = e.message; render(); }
  };
}
async function init() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get("type") === "recovery" || h.get("error_code")) {
    history.replaceState(null, "", location.pathname + location.search);
    return recovery(h);
  }
  try { const z = Z(); await Promise.all([z.load(), fetch(SB + "/rest/v1/rpc/paths_public", { method: "POST", headers: { apikey: ANON, Authorization: "Bearer " + ANON, "Content-Type": "application/json" }, body: "{}" }).then((r) => r.json()).then((j) => { APATHS = (j && j.paths) || []; }).catch(() => {}), fetch(SB + "/rest/v1/pf_badges?status=eq.active&order=sort_order.asc&select=slug,title,art", { headers: { apikey: ANON, Authorization: "Bearer " + ANON } }).then((r) => r.json()).then((j) => { BADGES = Array.isArray(j) ? j : []; }).catch(() => {})]); TERMS = (z.X.tax && z.X.tax.terms) || []; await R().init(); } catch (e) { /* */ }
  if (!SESS || !(await tok())) return gate();
  try { await pull(); } catch (e) { if (e.status === 401 || e.status === 403) { setSess(null); return gate("انتهت الجلسة، سجّل الدخول من جديد."); } skel('<section class="art pgate"><h2>تعذر التحميل</h2><p>تعذر الوصول إلى حسابك الآن. حاول لاحقًا.</p></section>'); return; }
  if (!CLOUD || !kids().length) return empty();
  KID = CLOUD.cur && CLOUD.kids[CLOUD.cur] ? CLOUD.cur : kids()[0]; render();
}
init().catch(() => { skel('<section class="art pgate"><h2>تعذر التحميل</h2><p>حدث خطأ. حاول مرة أخرى.</p></section>'); });
})();
