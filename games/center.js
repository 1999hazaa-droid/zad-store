/* مركز الألعاب: البحث والتصفية بالمادة والمهارة، وبطاقات أوضح (وصف ومستوى وصعوبة وتقدّم) ونقاط.
   منشور؛ ?zc=0 يطفئه في متصفح واحد. يقرأ التقدّم المحفوظ ولا يغيّره. */
(function () {
"use strict";
let on = true;
try { const q = new URLSearchParams(location.search).get("zc"); if (q !== null) sessionStorage.setItem("zc", q); on = sessionStorage.getItem("zc") !== "0"; } catch (e) {}
if (!on) return;
const DIFF = ["", "سهل", "متوسط", "متقدّم"];
const norm = (s) => String(s || "").replace(/[ً-ٰٟـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim().toLowerCase();
const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let A = null, CAT = {}, REG = {}, EXT = {}, q = "", sub = "", skl = "";
/* نجمع التسميات الكثيرة في مواد قليلة يفهمها ولي الأمر */
const GROUPS = [[/رياضيات|أعداد|عدد|حساب|مقارن/, "الرياضيات"], [/عربي|حروف|قراء|كلمات|كتاب|إملاء|قصص/, "اللغة العربية"], [/قرآن|دين|إسلام|أدعية|سور/, "القرآن والأدعية"], [/علوم|حيوان|طبيعة|بيئة|طقس|فصول|جسم|حواس|أصوات|استكشاف|نبات/, "العلوم"], [/تفكير|ذاكرة|تركيز|انتباه|متاه|مختلف|تصنيف|ترتيب|ذكاء|تركيب|ألغاز|برمج/, "التفكير والذاكرة"], [/رسم|إبداع|تلوين|ألوان|أشكال|كبير|صغير/, "الألوان والأشكال والرسم"]];
const group = (s) => (!s ? "" : (GROUPS.find((g) => g[0].test(s)) || [0, "الحياة اليومية"])[1]);
const info = (id) => {
  const c = CAT[id] || {}, r = REG[id] || {}, g = A.game(id) || {}, m = A.meta(id) || {};
  return { g, sub: group(r.section || c.subj || (EXT[id] && EXT[id].sec) || ""), skills: (r.skills && r.skills.length ? r.skills : c.skill ? [c.skill] : []), diff: m.diff || c.lv || (EXT[id] ? 2 : 0) };
};
const state = (id) => A.played(id) ? { t: "أكملتها", k: "done", s: A.stars(id) } : A.started(id) ? { t: "بدأتها", k: "go", s: A.stars(id) } : { t: "جديدة", k: "new", s: 0 };
const stars = (n) => (n ? '<span class="zcs">' + "★".repeat(n) + "☆".repeat(3 - n) + "</span>" : "");
function meta(id) {
  const i = info(id), st = state(id), stg = A.stage();
  return `<span class="zcm"><i>${esc(stg ? stg.name : "")}</i>${i.diff ? `<i>${DIFF[i.diff]}</i>` : ""}<i class="${st.k}">${st.t}</i>${stars(st.s)}</span>`;
}
function decorate() {
  document.querySelectorAll("#app .zgw .gcard[data-g]:not([data-zc])").forEach((b) => {
    b.dataset.zc = "1"; if (!A.game(b.dataset.g)) return;
    b.insertAdjacentHTML("beforeend", meta(b.dataset.g));
  });
}
function points() {
  return A.all().filter((id) => id !== "huroofi").reduce((n, id) => n + (A.played(id) ? 10 + 5 * A.stars(id) : 0), 0);
}
function results(box) {
  const stg = A.stage(), ids = stg.games.filter((id) => A.game(id));
  const words = norm(q).split(" ").filter(Boolean);
  const list = ids.filter((id) => { const i = info(id); if (sub && i.sub !== sub) return false; if (skl && !i.skills.includes(skl)) return false; const h = norm(i.g.t + " " + i.g.s); return words.every((w) => h.includes(w)); });
  const hub = box.parentElement;
  const active = !!(words.length || sub || skl);
  hub.classList.toggle("zc-on", active);
  box.querySelector(".zcr").innerHTML = !active ? "" : `<p class="zcn">${list.length ? list.length + " لعبة تناسب " + esc(stg.name) : "لا توجد لعبة بهذا الاسم في " + esc(stg.name)}</p><div class="zcg">${list.map((id) => { const i = info(id); return `<button type="button" class="zcc1" data-p="${esc(id)}"><span class="zci1">${A.img(i.g)}</span><b>${esc(i.g.t)}</b><small>${esc(i.g.s)}</small>${meta(id)}<em>العب</em></button>`; }).join("")}</div>`;
  box.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => A.open(b.dataset.p)));
}
function panel() {
  const hub = document.querySelector("#app .zhub .zhb");
  if (!hub || hub.querySelector(".zcx") || !A.stage()) return;
  const ids = A.stage().games.filter((id) => A.game(id));
  const subs = [...new Set(ids.map((id) => info(id).sub).filter(Boolean))].sort();
  const skills = [...new Set(ids.filter((id) => !sub || info(id).sub === sub).flatMap((id) => info(id).skills))].sort();
  const box = document.createElement("section");
  box.className = "zcx";
  box.innerHTML = `<input type="search" class="zcq" placeholder="ابحث باسم اللعبة" aria-label="ابحث باسم اللعبة" value="${esc(q)}" enterkeyhint="search">
<div class="zcf2"><select aria-label="المادة"><option value="">كل المواد</option>${subs.map((s) => `<option${s === sub ? " selected" : ""}>${esc(s)}</option>`).join("")}</select>
<select aria-label="المهارة"><option value="">كل المهارات</option>${skills.map((s) => `<option${s === skl ? " selected" : ""}>${esc(s)}</option>`).join("")}</select><span class="zcp">نقاطي: <b>${points()}</b></span></div><div class="zcr"></div>`;
  hub.prepend(box);
  const [se, sk] = box.querySelectorAll("select");
  box.querySelector(".zcq").oninput = (e) => { q = e.target.value; results(box); };
  se.onchange = () => { sub = se.value; skl = ""; box.remove(); panel(); };
  sk.onchange = () => { skl = sk.value; results(box); };
  results(box);
}
const CSS = `.zcx{margin:0 0 8px;grid-column:1/-1}.zhb.zc-on>*:not(.zcx){display:none!important}
.zcx *{box-sizing:border-box}.zcq,.zcf2 select{font:inherit;font-size:16px;border:1.5px solid #E2D5F6;border-radius:12px;background:#fff;color:#2A1157;min-height:42px;padding:0 12px}.zcq{width:100%}
.zcf2{display:flex;gap:6px;margin-top:6px;align-items:center}.zcf2 select{flex:1;min-width:0;font-size:13px;padding:0 6px}.zcp{background:#FFF6D6;border:1.5px solid #FFC700;border-radius:12px;padding:6px 8px;font-size:12px;white-space:nowrap;color:#5a4300}
.zcn{margin:8px 2px;font-weight:800;color:#4B1E91;font-size:13px}.zcg{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
.zcc1{font:inherit;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;background:#fff;border:1.5px solid #E9DFF9;border-radius:16px;padding:8px;color:#2A1157;cursor:pointer}
.zci1{width:56px;height:56px;display:grid;place-items:center;font-size:36px}.zci1 img{width:100%;height:100%;object-fit:contain}.zcc1 b{font-size:13px;line-height:1.4}.zcc1 small{font-size:11px;line-height:1.5;color:#6A5F7E}
.zcc1 em{margin-top:auto;align-self:stretch;font-style:normal;font-weight:800;color:#fff;background:#4B1E91;border-radius:10px;padding:6px;font-size:13px}
.zcm{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;font-size:10px;line-height:1.5}.zcm i{font-style:normal;background:#F1EAFB;color:#4B1E91;border-radius:6px;padding:0 5px;white-space:nowrap}.zcm i.done{background:#E3F7E8;color:#1d6b35}.zcm i.go{background:#FFF6D6;color:#6b4e00}.zcs{color:#E5A800;letter-spacing:1px}
:root[data-zf] body .zgw .gcard[data-zc] small{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:11px;line-height:1.5;margin:0}`;
window.ZCENTER = async function (api) {
  A = api;
  const get = (u) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const [c, r, ...x] = await Promise.all([get("catalog.json?v=4"), get("registry.json?v=1"), ...["z1", "z3", "age4", "g5", "age6", "g1", "g2", "grade3", "g4"].map((f) => get(f + ".json?v=1"))]);
  x.forEach((l) => (l || []).forEach((g) => (EXT[g.id] = g)));
  (c || []).forEach((x) => (CAT[x.id] = x));
  CAT.huroofi = { subj: "اللغة العربية", skill: "كتابة الحروف" }; // خارج catalog.json: صفحات الصفوف والبحث تشترط العمر لكل لعبة فيه REG = (r && r.games) || {};
  CAT.zdrive = { subj: "الرياضيات", skill: "العد" };
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  const run = () => { panel(); decorate(); };
  new MutationObserver(run).observe(document.getElementById("app"), { childList: true, subtree: true });
  run();
};
})();
