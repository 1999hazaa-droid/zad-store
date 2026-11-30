/* محرك «مقترحات تعليمية لك»: قواعد واضحة فوق التصنيف الموحد والمسارات المعتمدة. لا حفظ ولا تتبّع؛ يحسب على الجهاز. */
(function (W) {
"use strict";
const Z = W.ZFIND;
const DEF = { perGroup: 4, weights: { subject: 30, skill: 30, priority: 10, classified: 5, desc: 2, image: 1 }, rules: [] };
const LEVELS = [
  { k: "age:a12", label: "من سنة إلى سنتين", p: ["a2"] }, { k: "age:a34", label: "من 3 إلى 4 سنوات", p: ["a3", "a4"] }, { k: "age:a56", label: "من 5 إلى 6 سنوات", p: ["a5", "a6"] },
  { k: "grade:g1", label: "الصف الأول", p: ["g1"] }, { k: "grade:g2", label: "الصف الثاني", p: ["g2"] }, { k: "grade:g3", label: "الصف الثالث", p: ["g3"] }, { k: "grade:g4", label: "الصف الرابع", p: ["g4"] }
];
const GROUPS = [
  { id: "paths", t: "مسارات تعليمية", tag: "مسار تعليمي", btn: "افتح المسار" },
  { id: "lib", t: "موارد من المكتبة التعليمية", tag: "مورد في المكتبة", btn: "افتح المحتوى", test: (i) => ["acts", "proj", "life", "ready", "val", "exp", "vid", "songs", "stories"].includes(i.src) },
  { id: "files", t: "ملفات تعليمية", tag: "ملف تعليمي", btn: "افتح المحتوى", test: (i) => i.src === "lib" },
  { id: "games", t: "ألعاب مجانية", tag: "لعبة مجانية", btn: "افتح المحتوى", test: (i) => i.src === "games" },
  { id: "quiz", t: "اختبارات وأنشطة", tag: "اختبار أو نشاط", btn: "افتح المحتوى", test: (i) => i.src === "quiz" || i.src === "bank" }
];
const TYPES = GROUPS.map((g) => [g.id, g.t]);
const DOM_SUBJ = { arabic: "ar", english: "en", math: "math", science: "sci", life: "life", creative: "art" };
function pathSkill(p) { /* نفس ربط مرحلة «ألعب» في صفحة المسار */
  const n = String(p.skillName || "");
  if (p.domain === "cognitive") return /الذاكرة|الانتباه/.test(n) ? "memory" : /التفكير|التركيز|المشكلات/.test(n) ? "think" : "";
  if (p.domain === "arabic") return /الحروف|الحرف|القراءة/.test(n) ? "reading" : /المفردات|الاستماع/.test(n) ? "language" : "";
  if (p.domain === "math") return /الأنماط/.test(n) ? "think" : /الأشكال/.test(n) ? "observe" : /الأعداد|العد|الجمع|الطرح|الضرب|القسمة|المقارنة|المسائل/.test(n) ? "number" : "";
  if (p.domain === "science") return /الملاحظة|التصنيف|الكائنات|الجسم|الطبيعة/.test(n) ? "observe" : "";
  if (p.domain === "creative") return "create";
  if (p.domain === "english") return "language";
  return "";
}
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); };
let CFG = null, OV = new Map(), PATHS = [], READY = null;
const SB = String(W.ATHR_SUPABASE_URL || "https://zcnwzpevehudhnsuljdy.supabase.co").replace(/\/+$/, "");
const KEY = W.ATHR_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_BX7sdXrDSCMBBJVPGscMMg_jKbSmmam";
const H = { apikey: KEY, Authorization: "Bearer " + KEY };
async function init(base) {
  if (READY) return READY;
  READY = (async () => {
    await Z.load();
    const root = base || Z.ROOT;
    try { const r = await fetch(root + "recommend/rules.json"); CFG = r.ok ? await r.json() : DEF; } catch (e) { CFG = DEF; }
    CFG = Object.assign({}, DEF, CFG, { weights: Object.assign({}, DEF.weights, (CFG || {}).weights) });
    try { (await Z.rest("rec_overrides?select=src,slug,status,priority&limit=2000")).forEach((o) => OV.set(o.src + ":" + o.slug, o)); } catch (e) { OV = new Map(); }
    try { const r = await fetch(SB + "/rest/v1/rpc/paths_public", { method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, H), body: "{}" }); const j = r.ok ? await r.json() : null; PATHS = (j && j.paths) || []; } catch (e) { PATHS = []; }
    return { tax: Z.X.tax, cfg: CFG };
  })();
  return READY;
}
const termLabel = (k) => { const t = ((Z.X.tax && Z.X.tax.terms) || []).find((x) => x.k === k || (x.kind + ":" + x.key) === k); return t ? t.label : ""; };
function eligible(it, ctx) {
  if (it.hidden || !it.tx || !it.tx.size || !it.tx.has(ctx.lv)) return false;
  const o = OV.get(it.src + ":" + it.slug); if (o && o.status === "off") return false;
  if (ctx.subj && !it.tx.has("subject:" + ctx.subj)) return false;
  if (ctx.skill && !it.tx.has("skill:" + ctx.skill)) return false;
  return true;
}
function score(it, ctx) {
  const w = CFG.weights, o = OV.get(it.src + ":" + it.slug); let s = 100;
  if (ctx.subj) s += w.subject; else if ([...it.tx].some((k) => k.startsWith("subject:"))) s += w.classified;
  if (ctx.skill) s += w.skill; else if ([...it.tx].some((k) => k.startsWith("skill:"))) s += w.classified;
  if (o && Number.isInteger(o.priority)) s += Math.max(-3, Math.min(3, o.priority)) * w.priority;
  if (it.desc) s += w.desc; if (it.icon || it.img) s += w.image;
  return s;
}
function pathOk(p, ctx) {
  const lv = LEVELS.find((l) => l.k === ctx.lv); if (!lv || !(p.levels || []).some((x) => lv.p.includes(x)) || (p.items || []).length < 3) return false;
  const o = OV.get("paths:" + p.slug); if (o && o.status === "off") return false;
  if (ctx.subj && DOM_SUBJ[p.domain] !== ctx.subj) return false;
  if (ctx.skill && pathSkill(p) !== ctx.skill) return false;
  return true;
}
/* كل المرشحين مرتبين لكل مجموعة (بلا اقتطاع) */
function pool(ctx) {
  const out = {};
  const its = (Z.X.all || []).filter((i) => eligible(i, ctx));
  GROUPS.forEach((G) => {
    if (G.id === "paths") out.paths = PATHS.filter((p) => pathOk(p, ctx)).map((p) => ({ kind: "path", id: "paths:" + p.slug, slug: p.slug, title: p.name, desc: p.descr || "", s: 100 + (OV.get("paths:" + p.slug) ? (OV.get("paths:" + p.slug).priority || 0) * CFG.weights.priority : 0), p }));
    else out[G.id] = its.filter(G.test).map((it) => ({ kind: "item", id: it.src + ":" + it.slug, it, title: it.title, s: score(it, ctx) }));
    out[G.id].sort((a, b) => b.s - a.s || hash(a.id + "|" + ctx.lv) - hash(b.id + "|" + ctx.lv));
  });
  return out;
}
/* الخيارات المتاحة (المواد والمهارات التي لها محتوى فعلًا) */
function options(ctx) {
  const base = Object.assign({}, ctx, { subj: "", skill: "" });
  const p0 = pool(base), subj = new Map(), skill = new Map();
  const bySubj = pool(Object.assign({}, ctx, { skill: "" })), bySkill = pool(Object.assign({}, ctx, { subj: "" }));
  (Z.X.all || []).filter((i) => eligible(i, base)).forEach((i) => i.tx.forEach((k) => {
    if (k.startsWith("subject:")) subj.set(k.slice(8), (subj.get(k.slice(8)) || 0) + 1);
    if (k.startsWith("skill:")) skill.set(k.slice(6), (skill.get(k.slice(6)) || 0) + 1);
  }));
  PATHS.filter((p) => pathOk(p, base)).forEach((p) => { const s = DOM_SUBJ[p.domain], k = pathSkill(p); if (s) subj.set(s, (subj.get(s) || 0) + 1); if (k) skill.set(k, (skill.get(k) || 0) + 1); });
  const lab = (kind) => (k) => ({ k, label: termLabel(kind + ":" + k) || k });
  const terms = (Z.X.tax && Z.X.tax.terms) || [];
  const srt = (kind, m) => [...m.keys()].map(lab(kind)).sort((a, b) => ((terms.find((t) => t.k === kind + ":" + a.k) || {}).sort || 99) - ((terms.find((t) => t.k === kind + ":" + b.k) || {}).sort || 99));
  const count = (o) => Object.values(o).reduce((n, a) => n + a.length, 0);
  return { subjects: srt("subject", subj), skills: srt("skill", skill), total: count(p0), perType: Object.fromEntries(Object.entries(p0).map(([k, a]) => [k, a.length])), bySubjTotal: count(bySubj), bySkillTotal: count(bySkill) };
}
/* دفعة من الاقتراحات: لا تكرر ما عُرض في المجموعة نفسها (shown) حتى تنفد، ثم تبدأ من جديد */
function pick(ctx, shown) {
  shown = shown || {}; const P = pool(ctx), n = CFG.perGroup, res = [];
  GROUPS.forEach((G) => {
    if (ctx.type && ctx.type !== G.id) return;
    const all = P[G.id]; if (!all.length) return;
    const seen = shown[G.id] || (shown[G.id] = new Set());
    let fresh = all.filter((x) => !seen.has(x.id));
    if (!fresh.length) { seen.clear(); fresh = all.slice(); }
    const take = fresh.slice(0, n); take.forEach((x) => seen.add(x.id));
    res.push({ id: G.id, t: G.t, tag: G.tag, btn: G.btn, total: all.length, items: take });
  });
  return res;
}
/* بيانات البطاقة الموحدة */
function card(x, G) {
  if (x.kind === "path") {
    const lv = LEVELS.filter((l) => (x.p.levels || []).some((v) => l.p.includes(v))).map((l) => l.label);
    return { title: x.title, tag: G.tag, level: lv.join("، "), topic: [x.p.goalName ? "" : "", x.p.skillName].filter(Boolean).join(" · "), desc: x.desc, url: Z.ROOT + "paths/#p=" + encodeURIComponent(x.slug), img: Z.ROOT + "images/zad/i_trophy.webp", btn: G.btn };
  }
  const it = x.it, lv = [...it.tx].filter((k) => /^(age|grade):/.test(k)).map(termLabel).filter(Boolean), tp = [...it.tx].filter((k) => /^(subject|skill):/.test(k)).map(termLabel).filter(Boolean).slice(0, 3);
  return { title: it.title, tag: G.tag, level: lv.join("، "), topic: tp.join(" · "), desc: it.desc || "", url: Z.ROOT + it.url, img: Z.imgOf(it), btn: G.btn };
}
W.ZREC = { init, pick, options, card, LEVELS, TYPES, GROUPS, pool, get cfg() { return CFG; }, get overrides() { return OV; } };
})(window);
