/* الإحصائيات والتقارير — للمدير فقط. الأرقام من الجداول الفعلية عبر الدالة stats_report، بلا تقديرات.
   كل مؤشر يُحسب «مرات فتح/بدء» (أحداث) وليس عدد مستخدمين؛ لا توجد بيانات تعريفية بالأطفال. */
(function () {
"use strict";
const Z = window.__zp; if (!Z) return;
const { sb, $, $$, esc, toast, SUB } = Z;
const back = '<button class="chip" onclick="window.__go(\'more\')">→ رجوع</button>';
const CSS = `.st *{box-sizing:border-box}.st .row{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;align-items:center}.st .gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}.st .cd{background:#fff;border:1px solid #e4d9ff;border-radius:14px;padding:12px}.st .cd b{display:block;font-size:26px;color:#5B2FC9}.st .cd small{color:#666}.st .cd i{font-style:normal;font-size:12px;color:#2a7a4b}.st .cd i.dn{color:#b00020}.st .mut{color:#666}.st .rs{background:#fff;border:1px solid #e4d9ff;border-radius:10px;padding:8px 10px;margin:4px 0;display:flex;justify-content:space-between;gap:8px}.st .ch{background:#fff;border:1px solid #e4d9ff;border-radius:14px;padding:10px;margin:10px 0}.st svg{width:100%;height:auto;display:block}.st input[type=date],.st select{padding:8px;border:1px solid #cdbdf5;border-radius:10px;font:inherit}.st .chip.on{background:#5B2FC9;color:#fff}.st .na{color:#8a5a00;font-size:13px}@media print{body>*:not(#app){display:none}.st .row,.st .chip,.st button{display:none!important}}`;
const KDN = { library: "المكتبة التعليمية", files: "الملفات التعليمية", games: "الألعاب المجانية" };
const SRCN = { bank: "بنك الأنشطة", acts: "الأنشطة", stories: "القصص", val: "القيم", exp: "الاستكشاف", vid: "الفيديو", quiz: "الاختبارات" };
const iso = (d) => d.toISOString().slice(0, 10);
const today = () => new Date(Date.now() + 4 * 3600e3);
const addD = (s, n) => { const d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const diff = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5) + 1;
const S = { per: "week", from: null, to: null, cmp: true, tab: "all", data: null, names: {} };
function range() {
  const t = iso(today());
  if (S.per === "day") return [t, t];
  if (S.per === "week") return [addD(t, -6), t];
  if (S.per === "month") return [addD(t, -29), t];
  return [S.from || addD(t, -6), S.to || t];
}
const sum = (rows, f) => rows.filter(f).reduce((a, r) => a + r.n, 0);
function slice(d, a, b) { const inr = (x) => x.day >= a && x.day <= b; return { site: d.site.filter(inr), items: d.items.filter(inr), games: d.games.filter(inr) }; }
function kpis(x) {
  return {
    visits: sum(x.site, (r) => r.key === "visit"),
    sec: Object.fromEntries(["library", "files", "games"].map((k) => [k, sum(x.items, (r) => r.kind === "section" && r.item === k)])),
    fopen: sum(x.items, (r) => r.kind === "file_open"), fdl: sum(x.items, (r) => r.kind === "file_download"), res: sum(x.items, (r) => r.kind === "resource_open"),
    gopen: sum(x.games, (r) => r.ev === "open"), gstart: sum(x.games, (r) => r.ev === "start"), gfin: sum(x.games, (r) => r.ev === "finish")
  };
}
const ch = (c, p) => (p === undefined || !S.cmp ? "" : p === 0 ? (c ? '<i>لا بيانات في الفترة السابقة</i>' : "") : `<i class="${c < p ? "dn" : ""}">${c >= p ? "▲" : "▼"} ${Math.abs(Math.round(((c - p) / p) * 100))}% عن الفترة السابقة (${p})</i>`);
function card(l, c, p, sub, avail) { return `<div class="cd"><b>${avail === false ? "—" : c}</b>${l}${avail === false ? '<br><span class="na">لم يبدأ القياس في هذه الفترة</span>' : ch(c, p)}${sub ? `<br><small>${sub}</small>` : ""}</div>`; }
function line(rows, a, b) {
  const days = diff(a, b), vals = []; for (let i = 0; i < days; i++) { const d = addD(a, i); vals.push(sum(rows, (r) => r.key === "visit" && r.day === d)); }
  const mx = Math.max(1, ...vals), W = 600, H = 150, st = days > 1 ? (W - 30) / (days - 1) : 0;
  const pts = vals.map((v, i) => `${15 + i * st},${H - 15 - (v / mx) * (H - 35)}`).join(" ");
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="الزيارات عبر الزمن"><polyline fill="none" stroke="#5B2FC9" stroke-width="3" points="${pts}"/>${vals.map((v, i) => `<circle cx="${15 + i * st}" cy="${H - 15 - (v / mx) * (H - 35)}" r="3.5" fill="#5B2FC9"><title>${addD(a, i)}: ${v}</title></circle>`).join("")}<text x="15" y="12" font-size="11" fill="#666">الأعلى: ${mx}</text><text x="15" y="${H - 2}" font-size="11" fill="#666">${a}</text><text x="${W - 15}" y="${H - 2}" font-size="11" fill="#666" text-anchor="end">${b}</text></svg>`;
}
function bars(items) {
  const mx = Math.max(1, ...items.map((i) => i[1]));
  return `<svg viewBox="0 0 600 ${items.length * 30 + 6}" role="img">${items.map(([l, v], i) => `<text x="590" y="${i * 30 + 20}" font-size="13" text-anchor="end" fill="#333">${esc(l)}</text><rect x="${200 - (v / mx) * 190}" y="${i * 30 + 6}" width="${(v / mx) * 190}" height="18" rx="4" fill="#5B2FC9"/><text x="${200 - (v / mx) * 190 - 4}" y="${i * 30 + 20}" font-size="12" text-anchor="end" fill="#333">${v}</text>`).join("")}</svg>`;
}
const top = (rows, f, key) => { const m = {}; rows.filter(f).forEach((r) => (m[key(r)] = (m[key(r)] || 0) + r.n)); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 10); };
const nm = (k) => S.names[k] || k;
function paint() {
  const [a, b] = range(), len = diff(a, b), pa = addD(a, -len), pb = addD(a, -1), d = S.data;
  const cur = slice(d, a, b), prv = slice(d, pa, pb), K = kpis(cur), P = kpis(prv);
  const itemsFrom = d.first_item_day, gamesFrom = d.first_game_day;
  const itemsOk = !!itemsFrom && itemsFrom <= b, gamesOk = !!gamesFrom && gamesFrom <= b;
  const tabs = [["all", "نظرة عامة"], ["library", "المكتبة التعليمية"], ["files", "الملفات التعليمية"], ["games", "الألعاب المجانية"]];
  let body = "";
  const note = `<p class="mut">المؤشرات تحسب مرات فتح أو بدء (أحداث)، وليست عدد مستخدمين. الفترة: ${a} → ${b} (${len} يومًا)${S.cmp ? ` مقابل ${pa} → ${pb}` : ""}. عدّادات الأقسام والملفات والموارد بدأت من ${itemsFrom || "— (لم تُسجَّل بعد)"}، والألعاب من ${gamesFrom || "—"}، والزيارات من ${d.first_site_day || "—"}.</p>`;
  if (S.tab === "all") {
    const sec = Object.entries(KDN).map(([k, l]) => [l, K.sec[k]]);
    body = `<div class="gr">${card("زيارات الموقع", K.visits, P.visits, "من عدّاد الزيارات اليومي", !!d.first_site_day && d.first_site_day <= b)}${card("فتح المكتبة التعليمية", K.sec.library, P.sec.library, "", itemsOk)}${card("فتح الملفات التعليمية", K.sec.files, P.sec.files, "", itemsOk)}${card("فتح صفحة الألعاب", K.sec.games, P.sec.games, "", itemsOk)}${card("تنزيل/طباعة الملفات", K.fdl, P.fdl, "", itemsOk)}${card("بدء الألعاب", K.gstart, P.gstart, "", gamesOk)}${card("إكمال الألعاب", K.gfin, P.gfin, K.gstart ? "نسبة الإكمال إلى البدء: " + Math.round((K.gfin / K.gstart) * 100) + "%" : "", gamesOk)}</div>
<div class="ch"><b>الزيارات عبر الزمن</b>${line(cur.site, a, b)}</div><div class="ch"><b>مقارنة استخدام الأقسام (مرات فتح)</b>${itemsOk ? bars(sec) : '<p class="na">لم يبدأ قياس الأقسام في هذه الفترة.</p>'}</div>
<div class="ch"><b>توزيع أنواع المحتوى المفتوح (موارد المكتبة)</b>${itemsOk ? bars(Object.entries(SRCN).map(([k, l]) => [l, sum(cur.items, (r) => r.kind === "resource_open" && r.item.startsWith(k + ":"))])) : '<p class="na">لم يبدأ القياس في هذه الفترة.</p>'}</div>`;
  } else if (S.tab === "library") {
    const t = top(cur.items, (r) => r.kind === "resource_open", (r) => r.item);
    body = `<div class="gr">${card("فتح المكتبة التعليمية", K.sec.library, P.sec.library, "", itemsOk)}${card("مرات فتح الموارد", K.res, P.res, "أي مورد داخل المكتبة", itemsOk)}</div><h4>أكثر الموارد زيارة (مرات فتح)</h4>${t.map(([k, v]) => `<div class="rs"><span>${esc(SRCN[k.split(":")[0]] || "")} · ${esc(nm(k))}</span><b>${v}</b></div>`).join("") || '<p class="na">لا بيانات في هذه الفترة.</p>'}`;
  } else if (S.tab === "files") {
    const to = top(cur.items, (r) => r.kind === "file_open", (r) => r.item), td = top(cur.items, (r) => r.kind === "file_download", (r) => r.item);
    body = `<div class="gr">${card("فتح الملفات التعليمية", K.sec.files, P.sec.files, "صفحة الملفات", itemsOk)}${card("فتح ملف (معاينة)", K.fopen, P.fopen, "", itemsOk)}${card("تنزيل أو طباعة", K.fdl, P.fdl, "", itemsOk)}</div><h4>أكثر الملفات فتحًا (مرات معاينة)</h4>${to.map(([k, v]) => `<div class="rs"><span>${esc(nm(k))}</span><b>${v}</b></div>`).join("") || '<p class="na">لا بيانات في هذه الفترة.</p>'}<h4>أكثر الملفات تنزيلًا/طباعة (مرات)</h4>${td.map(([k, v]) => `<div class="rs"><span>${esc(nm(k))}</span><b>${v}</b></div>`).join("") || '<p class="na">لا بيانات في هذه الفترة.</p>'}`;
  } else {
    const ts = top(cur.games, (r) => r.ev === "start", (r) => r.game), tf = top(cur.games, (r) => r.ev === "finish", (r) => r.game);
    body = `<div class="gr">${card("فتح صفحة الألعاب", K.sec.games, P.sec.games, "", itemsOk)}${card("فتح لعبة", K.gopen, P.gopen, "", gamesOk)}${card("بدء لعبة", K.gstart, P.gstart, "", gamesOk)}${card("إكمال لعبة", K.gfin, P.gfin, K.gstart ? Math.round((K.gfin / K.gstart) * 100) + "% من مرات البدء" : "", gamesOk)}</div><h4>أكثر الألعاب بدءًا (مرات)</h4>${ts.map(([k, v]) => `<div class="rs"><span>${esc(nm(k))}</span><b>${v}</b></div>`).join("") || '<p class="na">لا بيانات في هذه الفترة.</p>'}<h4>أكثر الألعاب إكمالًا (مرات)</h4>${tf.map(([k, v]) => `<div class="rs"><span>${esc(nm(k))}</span><b>${v}</b></div>`).join("") || '<p class="na">لا بيانات في هذه الفترة.</p>'}<p class="mut">الجلسات في الأحداث معرّف عشوائي مؤقت لا يرتبط بطفل.</p>`;
  }
  $("#stb", M).innerHTML = note + `<div class="row">${tabs.map(([k, l]) => `<button class="chip${S.tab === k ? " on" : ""}" data-t="${k}">${l}</button>`).join("")}</div>` + body;
  $$("[data-t]", M).forEach((x) => (x.onclick = () => { S.tab = x.dataset.t; paint(); }));
}
async function loadNames() {
  try { const [c, r] = await Promise.all([fetch("../games/catalog.json").then((x) => x.json()), fetch("../games/registry.json").then((x) => x.json())]); (c || []).forEach((g) => (S.names[g.id] = g.t)); Object.values((r && r.games) || {}).forEach((g) => { if (!S.names[g.id]) S.names[g.id] = g.title; }); } catch (e) { /* */ }
  const p = await sb.from("products").select("slug,id,name").not("lib_section", "is", null).limit(3000);
  (p.data || []).forEach((x) => { if (x.slug) S.names[x.slug] = x.name; S.names[x.id] = x.name; });
}
async function load() {
  const [a] = range(), len = diff(...range()), from = addD(a, -len), to = range()[1];
  const r = await sb.rpc("stats_report", { d1: from, d2: to });
  if (r.error) { $("#stb", M).innerHTML = '<p class="mut">تعذّر تحميل الإحصائيات (للمدير فقط أو الفترة غير صالحة).</p>'; return false; }
  S.data = r.data; return true;
}
function csv() {
  const [a, b] = range(), d = S.data, x = slice(d, a, b);
  const rows = [["المصدر", "التاريخ", "النوع", "العنصر", "العدد"]];
  x.site.forEach((r) => rows.push(["زيارات", r.day, r.key, "", r.n]));
  x.items.forEach((r) => rows.push(["استخدام", r.day, r.kind, nm(r.item), r.n]));
  x.games.forEach((r) => rows.push(["ألعاب", r.day, r.ev, nm(r.game), r.n]));
  const t = "﻿" + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\r\n");
  const u = URL.createObjectURL(new Blob([t], { type: "text/csv;charset=utf-8" })), l = document.createElement("a"); l.href = u; l.download = `zad-stats-${a}_${b}.csv`; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
}
let M = null;
SUB.statsadm = { title: "الإحصائيات والتقارير", fn: async function (m) {
  M = m; m.innerHTML = back + '<p class="mut">جارٍ التحميل…</p>';
  const [a, b] = range();
  m.innerHTML = `<style>${CSS}</style><div class="st">${back}<h3>الإحصائيات والتقارير</h3>
<div class="row">${[["day", "اليوم"], ["week", "آخر 7 أيام"], ["month", "آخر 30 يومًا"], ["custom", "فترة مخصصة"]].map(([k, l]) => `<button class="chip${S.per === k ? " on" : ""}" data-p="${k}">${l}</button>`).join("")}<span id="stc" ${S.per === "custom" ? "" : "hidden"}><input type="date" id="stf" value="${a}"> إلى <input type="date" id="stt" value="${b}"></span><label><input type="checkbox" id="stcm" ${S.cmp ? "checked" : ""}> مقارنة بالفترة السابقة</label></div>
<div class="row"><button class="chip" id="stcsv">تصدير CSV للفترة</button><button class="chip" id="stpdf">ملخص PDF (طباعة)</button></div><div id="stb"><p class="mut">جارٍ التحميل…</p></div></div>`;
  const re = async () => { if (await load()) { await (Object.keys(S.names).length ? 0 : loadNames()); paint(); } };
  $$("[data-p]", m).forEach((x) => (x.onclick = () => { S.per = x.dataset.p; SUB.statsadm.fn(m); }));
  $("#stcm", m).onchange = (e) => { S.cmp = e.target.checked; paint(); };
  const cu = () => { const f = $("#stf", m).value, t = $("#stt", m).value; if (f && t && f <= t && diff(f, t) <= 200) { S.from = f; S.to = t; re(); } else toast("اختر فترة صحيحة (حتى 200 يوم)"); };
  if ($("#stf", m)) { $("#stf", m).onchange = cu; $("#stt", m).onchange = cu; }
  $("#stcsv", m).onclick = () => { if (S.data) csv(); };
  $("#stpdf", m).onclick = () => { if (S.data) { window.print(); } };
  await re();
} };
window.__statsAdmTest = { S, range, kpis, slice };
})();
