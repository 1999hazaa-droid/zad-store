/* مركز إعدادات الموقع — طبقة التطبيق على الصفحات.
   تقرأ إعدادات الموقع العامة من store_settings.site_content (قراءة عامة، كتابة للمدير فقط وعليها حارس تحقق في الخادم).
   لا شيء هنا سري. أي قيمة غير صالحة تُتجاهل فتبقى الصفحة كما هي. التخزين المحلي نسخة تسريع فقط وليس مصدر الإعدادات. */
(function () {
"use strict";
var W = window, D = document;
if (W.__zsite) return;
var BASE = "/zad-store/";
try { BASE = new URL(D.currentScript.src).pathname.replace(/js\/zsite\.js$/, ""); } catch (e) { /* */ }
var API = "https://zcnwzpevehudhnsuljdy.supabase.co/rest/v1/store_settings?select=site_content&id=eq.1";
var KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjbnd6cGV2ZWh1ZGhuc3VsamR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIwNDc4MDIsImV4cCI6MjEwNzYyMzgwMn0.WNr3b4xybHT7bb7Z0lnDHJq3QimA5-Ds9x-Pwic5840";
var LS = "zsite-v1";
var DEF = { name: "منصة زاد التعليمية", short: "زاد التعليمية", pri: "#5427D5", copy: "© 2026 منصة زاد التعليمية – جميع الحقوق محفوظة." };
var SOC = { "wa.me": 1, "api.whatsapp.com": 1, "instagram.com": 1, "www.instagram.com": 1, "x.com": 1, "twitter.com": 1, "www.tiktok.com": 1, "tiktok.com": 1, "youtube.com": 1, "www.youtube.com": 1, "youtu.be": 1, "facebook.com": 1, "www.facebook.com": 1, "snapchat.com": 1, "www.snapchat.com": 1, "t.me": 1 };
var S = {}, preview = false, busy = false, mo = null;

function lsGet() { try { return JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) { return null; } }
function lsSet(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { /* */ } }
function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }
function str(x, n) { return typeof x === "string" ? x.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n || 300) : ""; }
function hex(x) { return /^#[0-9a-f]{6}$/i.test(x || "") ? x : ""; }
function inner(h) { return typeof h === "string" && /^\/zad-store\/[^\s<>"'\\]*$/.test(h) && h.indexOf("..") < 0 ? h : ""; }
function img(p) { return typeof p === "string" && /^(images|games\/chars\/poses)\/[A-Za-z0-9_\/.-]+\.(png|svg|webp|jpg)$/.test(p) && p.indexOf("..") < 0 ? BASE + p : ""; }
function social(u) { try { var x = new URL(u); return x.protocol === "https:" && SOC[x.hostname] ? x.href : ""; } catch (e) { return ""; } }
function q(s, r) { return (r || D).querySelector(s); }
function qa(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }

/* ---- ألوان ---- */
function h2r(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function r2h(a) { return "#" + a.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
function mix(h, w, t) { var a = h2r(h), b = h2r(w); return r2h(a.map(function (v, i) { return v + (b[i] - v) * t; })); }
function lum(h) { return h2r(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [.2126, .7152, .0722][i]; }, 0); }
function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }

/* ---- CSS ---- */
function build(s) {
  var v = isObj(s.visual) ? s.visual : {}, o = [], p = hex(v.primary), g = isObj(s.general) ? s.general : {}, perf = isObj(s.perf) ? s.perf : {};
  if (p && p.toLowerCase() !== DEF.pri.toLowerCase() && contrast(p, "#ffffff") >= 4.5) {
    var d = mix(p, "#000000", .42), l = mix(p, "#ffffff", .25), m = mix(p, "#000000", .12), dd = mix(p, "#000000", .55);
    o.push(":root{--z-pri:" + p + ";--z-pri-d:" + mix(p, "#000000", .3) + ";--z-pri-l:" + l + ";--z-tint:" + mix(p, "#ffffff", .93) + ";--z-tint2:" + mix(p, "#ffffff", .86) + ";--primary:" + p + ";--head-bg:" + d + "}html{background:" + d + "}body{background:linear-gradient(170deg," + d + " 0," + p + " 40%," + mix(p, "#ffffff", .12) + " 100%) no-repeat " + d + "}.ztop{background:" + d + "e6}.zbk{color:" + p + "!important}");
    if (q('link[href*="home-simple"]') || q("#view")) o.push("html{background:" + d + ";--head-bg:" + d + "}.top{background:" + d + "e6!important}"
      + ".zm-hero,.zm-sec,.zm-band,.zm-join{--zp:" + p + ";--zpd:" + d + "}"
      + "body{background:linear-gradient(170deg," + d + " 0," + p + " 42%," + mix(p, "#ffffff", .12) + " 78%," + mix(p, "#ffffff", .1) + " 100%)!important;background-color:" + d + "!important}"
      + ".zm-hero{background:radial-gradient(60% 70% at 15% 30%," + mix(p, "#ffffff", .3) + "55 0,transparent 70%),linear-gradient(160deg," + d + " 0," + m + " 45%," + p + " 70%," + dd + " 100%)}"
      + ".zm-band{background:linear-gradient(160deg," + d + " 0," + m + " 55%," + dd + " 100%)}.zm-feat{background:linear-gradient(135deg," + dd + " 0," + m + " 55%," + mix(p, "#ffffff", .1) + " 100%)}"
      + ".zm-head h2 em,.zm-jt h2 em,.zh-more{color:" + p + "}.zg-b,.zh-s button{background:" + p + "}.zc-go,.zc-chips a,.zm-browse a{color:" + m + "}");
  }
  var a1 = hex(v.a1), a2 = hex(v.a2);
  if (a1) o.push(":root{--z-sun:" + a1 + "}.zm-btn{background:" + a1 + "}"); if (a2) o.push(":root{--z-coral:" + a2 + "}");
  var ff = "@font-face{font-family:Cairo;font-display:swap;";
  if (v.font === "amiri") o.push(ff + "src:url(" + BASE + "fonts/amiri-regular.woff) format(\"woff\");font-weight:400 600}" + ff + "src:url(" + BASE + "fonts/amiri-bold.woff) format(\"woff\");font-weight:700 900}");
  else if (v.font === "system") o.push(ff + "src:local(Tahoma),local(\"Segoe UI\"),local(Arial),local(Helvetica);font-weight:400 600}" + ff + "src:local(\"Tahoma Bold\"),local(\"Segoe UI Bold\"),local(\"Arial Bold\"),local(Helvetica);font-weight:700 900}");
  var BT = ".zbtn,.zm-btn,.zm-btn2,.zm-btn3,.zh-btn,.rbtn,.btn";
  if (v.btn === "pill") o.push(BT + "{border-radius:999px!important}"); else if (v.btn === "round") o.push(BT + "{border-radius:14px!important}"); else if (v.btn === "square") o.push(BT + "{border-radius:6px!important}");
  var CD = ".zcard,.zm-card,.zg-card,.zm-st,.zs-fc";
  if (v.card === "flat") o.push(CD + "{box-shadow:none!important;border:1px solid var(--z-line,#E8E2FA)!important}"); else if (v.card === "raised") o.push(CD + "{box-shadow:0 2px 4px #2b1b4f10,0 14px 34px #5427D52b!important}"); else if (v.card === "square") o.push(CD + "{border-radius:8px!important}");
  var bg = { white: "#ffffff", lav: "#F3EFFF", sand: "#FFF6E5" }[v.bg];
  if (bg) o.push(":root{--z-bg:" + bg + "}body{background:" + bg + "}.zm-sec{background:" + bg + "}");
  var f = { compact: .8, relaxed: 1.25 }[v.space];
  if (f) o.push(":root{--z-sp-2:" + Math.round(10 * f) + "px;--z-sp-3:" + Math.round(16 * f) + "px;--z-sp-4:" + Math.round(24 * f) + "px;--z-sp-5:" + Math.round(36 * f) + "px}.zm-sec{padding-block:" + Math.round(30 * f) + "px}");
  var lg = img(g.logo); if (lg && g.logo !== "images/logo-zad-s.png") o.push(".ztop .zlogo:before{background-image:url(" + lg + ")!important}");
  var hm = isObj(s.home) ? s.home : {};
  o.push("[data-zs-off]{display:none!important}.zs-qrow{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}.zs-q{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;background:var(--z-tint,#F3EFFF);color:var(--z-pri,#5427D5);font-weight:800;text-decoration:none;border:1px solid var(--z-tint2,#E7DFFF)}.zs-q:hover{background:var(--z-tint2,#E7DFFF)}.zs-fgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}.zs-fc{display:flex;flex-direction:column;gap:6px;padding:16px;border-radius:20px;background:#fff;border:1px solid var(--z-tint2,#E7DFFF);text-decoration:none;color:inherit;box-shadow:0 2px 8px #5427d514}.zs-fc b{color:var(--z-pri,#5427D5);font-size:18px}.zs-fc span{color:#4b3f72;line-height:1.7}.zs-socials{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:8px 0 0}");
  void perf; void hm;
  return o.join("\n");
}
function css(s) {
  var c = build(s), el = q("#zsite-css");
  if (!c) { if (el) el.remove(); return; }
  if (!el) { el = D.createElement("style"); el.id = "zsite-css"; D.head.appendChild(el); }
  if (el.textContent !== c) el.textContent = c;
}

/* ---- عام ---- */
function setText(el, t) { if (el && el.textContent !== t) el.textContent = t; }
function general(s) {
  var g = isObj(s.general) ? s.general : {}, nm = str(g.name, 80), sh = str(g.short, 40);
  if (nm || sh) {
    var title = D.title;
    if (nm && nm !== DEF.name) title = title.split(DEF.name).join(nm);
    if (sh && sh !== DEF.short) title = title.split(DEF.short).join(sh);
    if (title !== D.title) D.title = title;
  }
  if (sh) qa(".ztop .zlogo").forEach(function (a) { var t = a.querySelector("img") ? null : a; if (t) { var n = a.firstChild; while (n && n.nodeType !== 3) n = n.nextSibling; if (n) { if (n.nodeValue !== sh) n.nodeValue = sh; } else a.textContent = sh; } });
  if (nm) { setText(q("#brandName"), nm); qa(".zf-brand b,.zfo-b b").forEach(function (e) { setText(e, nm); }); var br = q("#brand"); if (br) br.setAttribute("aria-label", nm + " — الرئيسية"); }
  var lg = img(g.logo);
  if (lg) qa('img[src*="logo-zad-s.png"],img[src*="logo-zad.png"]').forEach(function (i) { if (i.getAttribute("src") !== lg) i.setAttribute("src", lg); });
  var ic = img(g.icon);
  if (ic) { var l = q('link[rel="icon"]'); if (!l) { l = D.createElement("link"); l.rel = "icon"; D.head.appendChild(l); } if (l.getAttribute("href") !== ic) l.setAttribute("href", ic); }
  var pth = location.pathname.replace(/index\.html$/, ""), isHome = pth === BASE || pth === "/";
  var ds = str(g.desc, 300);
  if (ds && isHome) { var m = q('meta[name="description"]'); if (m && m.content !== ds) m.content = ds; var og = q('meta[property="og:description"]'); if (og && og.content !== ds) og.content = ds; }
  var cp = str(g.copy, 200).replace("{year}", String(new Date().getFullYear()));
  if (cp) qa(".footer-bottom,.zfo-x").forEach(function (e) { setText(e, cp); });
  var soc = Array.isArray(g.social) ? g.social : [];
  qa(".zf-cols > div:last-child ul").forEach(function (ul) {
    qa("li[data-zs]", ul).forEach(function (x) { x.remove(); });
    soc.slice(0, 8).forEach(function (it) { var u = social(it && it.url), lb = str(it && it.label, 40); if (!u || !lb) return; var li = D.createElement("li"); li.setAttribute("data-zs", "1"); var a = D.createElement("a"); a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = lb; li.appendChild(a); ul.appendChild(li); });
  });
}

/* ---- التنقل ---- */
var NAVID = { "": "home", "free/": "free", "library/": "library", "learning-files/": "learning-files", "grades/": "grades", "tests/": "tests", "learn/": "learn" };
function relOf(a) { try { var u = new URL(a.getAttribute("href"), location.href); return u.pathname.replace(BASE.replace(/\/$/, "") + "/", "").replace(/^\//, ""); } catch (e) { return null; } }
function nav(s) {
  var n = isObj(s.nav) && Array.isArray(s.nav.items) ? s.nav.items : null; if (!n) return;
  qa(".ztop nav").forEach(function (nv) {
    var cur = qa("a", nv), byId = {};
    cur.forEach(function (a) { var r = relOf(a); if (r != null && NAVID[r]) byId[NAVID[r]] = a; });
    if (!nv.__zs0) nv.__zs0 = cur.map(function (a) { return a.cloneNode(true); });
    var src = {}; nv.__zs0.forEach(function (a) { var r = relOf(a); if (r != null && NAVID[r]) src[NAVID[r]] = a; });
    var frag = D.createDocumentFragment(), count = 0;
    n.slice(0, 12).forEach(function (it) {
      if (!isObj(it) || it.show === false) return;
      var h = inner(it.href), lb = str(it.label, 30); if (!h || !lb) return;
      var tpl = src[it.id], a = tpl ? tpl.cloneNode(true) : D.createElement("a");
      a.setAttribute("href", h);
      var ic = a.querySelector("img");
      if (ic) { var t = a.lastChild; while (t && t.nodeType !== 3) t = t.previousSibling; if (t) t.nodeValue = lb; else a.appendChild(D.createTextNode(lb)); } else a.textContent = lb;
      if (location.pathname === h || location.pathname === h + "index.html") a.setAttribute("aria-current", "page");
      frag.appendChild(a); count++;
    });
    if (!count) return;
    var main = frag.firstChild; if (main && !qa("a.zn-main", frag).length) main.classList.add("zn-main");
    nv.textContent = ""; nv.appendChild(frag);
  });
}

/* ---- الرئيسية والصفوف والمواد ---- */
var SECSEL = { find: ".zfwrap", recent: ".zrwrap", quick: "#zs-quick", grades: "#grades", subjects: "#subjects", recs: "#recs", sections: "#sections", next: "section.zm-sec[aria-labelledby=zm-rec]:not(#recs)", featured: "#zs-feat", why: ".zm-band" };
function mkSec(id, cls, inner_) { var s = D.createElement("section"); s.id = id; s.className = "zm-sec " + cls; var w = D.createElement("div"); w.className = "wrap"; s.appendChild(w); w.appendChild(inner_); return s; }
function home(s) {
  var v = q("#view"); if (!v || v.dataset.route !== "home" || v.dataset.lib) return;
  var h = isObj(s.home) ? s.home : {}, hero = q(".zm-hero", v), top = q(".zm-top", v); /* بطاقة الألعاب في أعلى الرئيسية تبقى أولًا */
  if (hero) {
    var kk = q(".zm-kick", hero), k = str(h.kick, 80); if (kk && k) { var tn = kk.lastChild; if (tn && tn.nodeType === 3) { if (tn.nodeValue !== k) tn.nodeValue = k; } }
    var h1 = q("h1", hero), t = str(h.title, 90), hl = str(h.hl, 40);
    if (h1 && (t || hl)) { var want = t + "|" + hl; if (h1.getAttribute("data-zs") !== want) { var e0 = q("em", h1); var t0 = t || (h1.firstChild && h1.firstChild.nodeValue) || ""; h1.textContent = ""; h1.appendChild(D.createTextNode(t0 ? t0 + " " : "")); var em = D.createElement("em"); em.textContent = hl || (e0 ? e0.textContent : ""); h1.appendChild(em); h1.setAttribute("data-zs", want); } }
    var ld = q(".zm-lead", hero), sb = q(".zm-sub", hero); setText(ld, str(h.lead, 120) || (ld && ld.textContent)); setText(sb, str(h.sub, 300) || (sb && sb.textContent));
    var hv = (isObj(h.hero) ? h.hero : null), a = hv && img(hv.a), b = hv && img(hv.b);
    var k1 = q(".zm-kid.k1", hero), k2 = q(".zm-kid.k2", hero);
    if (k1 && a && k1.getAttribute("src") !== a) k1.setAttribute("src", a); if (k2 && b && k2.getAttribute("src") !== b) k2.setAttribute("src", b);
  }
  var ql = Array.isArray(h.quick) ? h.quick.filter(function (x) { return isObj(x) && inner(x.href) && str(x.label, 30); }).slice(0, 8) : [];
  var qs = q("#zs-quick", v), qk = JSON.stringify(ql);
  if (!ql.length) { if (qs) qs.remove(); } else if (!qs || qs.getAttribute("data-k") !== qk) {
    if (qs) qs.remove(); var row = D.createElement("div"); row.className = "zs-qrow"; row.setAttribute("role", "navigation"); row.setAttribute("aria-label", "وصول سريع");
    ql.forEach(function (x) { var a = D.createElement("a"); a.className = "zs-q"; a.setAttribute("data-native", ""); a.href = inner(x.href); a.textContent = str(x.label, 30); row.appendChild(a); });
    qs = mkSec("zs-quick", "zs-quick", row); qs.setAttribute("data-k", qk); qs.setAttribute("aria-label", "وصول سريع"); v.appendChild(qs);
  }
  var fl = Array.isArray(h.featured) ? h.featured.filter(function (x) { return isObj(x) && inner(x.href) && str(x.title, 50); }).slice(0, 4) : [];
  var fs = q("#zs-feat", v), fk = JSON.stringify([fl, h.ftitle]);
  if (!fl.length) { if (fs) fs.remove(); } else if (!fs || fs.getAttribute("data-k") !== fk) {
    if (fs) fs.remove(); var box = D.createElement("div"); var hd = D.createElement("div"); hd.className = "zm-head"; var h2 = D.createElement("h2"); h2.textContent = str(h.ftitle, 60) || "محتوى مميز"; hd.appendChild(h2); box.appendChild(hd);
    var gr = D.createElement("div"); gr.className = "zs-fgrid"; fl.forEach(function (x) { var a = D.createElement("a"); a.className = "zs-fc"; a.setAttribute("data-native", ""); a.href = inner(x.href); var b = D.createElement("b"); b.textContent = str(x.title, 50); a.appendChild(b); if (str(x.desc, 140)) { var sp = D.createElement("span"); sp.textContent = str(x.desc, 140); a.appendChild(sp); } gr.appendChild(a); }); box.appendChild(gr);
    fs = mkSec("zs-feat", "zs-feat", box); fs.setAttribute("data-k", fk); fs.setAttribute("aria-label", "محتوى مميز"); v.appendChild(fs);
  }
  var list = Array.isArray(h.sections) ? h.sections : [], seen = {}, order = [];
  list.forEach(function (x) { if (isObj(x) && SECSEL[x.id] && !seen[x.id]) { seen[x.id] = 1; order.push({ id: x.id, show: x.show !== false }); } });
  if (order.length || ql.length || fl.length) {
    ["find", "recent", "quick", "grades", "subjects", "recs", "sections", "next", "featured", "why"].forEach(function (id) { if (!seen[id]) order.push({ id: id, show: true }); });
    var ref = top ? top.nextSibling : hero ? hero.nextSibling : v.firstChild;
    order.forEach(function (x) { var el = q(SECSEL[x.id], v); if (!el) return; if (x.show) el.removeAttribute("data-zs-off"); else el.setAttribute("data-zs-off", "1"); if (el === top) return; if (el !== ref) v.insertBefore(el, ref); else ref = ref.nextSibling; });
  }
}
function edu(s) {
  var e = isObj(s.edu) ? s.edu : {}, gr = isObj(e.grades) ? e.grades : {}, sb = isObj(e.subjects) ? e.subjects : {};
  ["g1", "g2", "g3", "g4"].forEach(function (k) {
    var c = isObj(gr[k]) ? gr[k] : null; if (!c) return;
    qa('.zg-card[data-g="' + k + '"]').forEach(function (el) { if (c.show === false) el.setAttribute("data-zs-off", "1"); else el.removeAttribute("data-zs-off"); var lb = str(c.label, 30), b = q("b", el); if (lb && b) setText(b, lb); });
  });
  Object.keys(sb).forEach(function (k) {
    var c = sb[k]; if (!isObj(c) || !/^[a-z]{2,10}$/.test(k)) return;
    qa('a.zs-card[href*="/subject/' + k + '/"]').forEach(function (el) { if (c.show === false) el.setAttribute("data-zs-off", "1"); else el.removeAttribute("data-zs-off"); var lb = str(c.label, 30), b = q("b", el); if (lb && b) setText(b, lb); });
  });
}
function perf(s) {
  var p = isObj(s.perf) ? s.perf : {};
  if (p.lazy === false) return;
  qa("img:not([loading])").forEach(function (i) { if (i.closest("header,.ztop,.top-row") || i.getAttribute("fetchpriority") === "high" || i.closest(".zm-hero,.zm-top")) return; i.setAttribute("loading", "lazy"); if (!i.getAttribute("decoding")) i.setAttribute("decoding", "async"); });
}

function applyAll() {
  if (busy) return; busy = true;
  try { if (mo) mo.disconnect(); css(S); general(S); nav(S); home(S); edu(S); perf(S); } catch (e) { /* لا نعطّل الصفحة أبدًا */ }
  busy = false; watch();
}
var tm = 0;
function watch() {
  var v = q("#view"), f = q("#footer"); if (!v && !f) return;
  if (!mo) mo = new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(applyAll, 60); });
  if (v) mo.observe(v, { childList: true }); if (f) mo.observe(f, { childList: true }); var b = q("#brand"); if (b) mo.observe(b, { childList: true });
}
function use(d, isPrev) { S = isObj(d) ? d : {}; preview = !!isPrev; applyAll(); }

/* ---- الجلب ---- */
var ready = new Promise(function (res) {
  var c = lsGet();
  function cacheMin() { var p = c && c.d && isObj(c.d.perf) ? Number(c.d.perf.cache_min) : 5; return p >= 1 && p <= 60 ? p : 5; }
  if (c && isObj(c.d)) { S = c.d; if (D.readyState !== "loading") applyAll(); else D.addEventListener("DOMContentLoaded", applyAll); }
  else D.addEventListener("DOMContentLoaded", applyAll);
  if (c && c.t && Date.now() - c.t < cacheMin() * 60000) { res(S); return; }
  var ctl = W.AbortController ? new AbortController() : null, to = ctl && setTimeout(function () { ctl.abort(); }, 4000);
  fetch(API, { headers: { apikey: KEY }, signal: ctl ? ctl.signal : undefined }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
    if (to) clearTimeout(to);
    if (rows && rows[0] && isObj(rows[0].site_content)) { var d = rows[0].site_content; lsSet({ t: Date.now(), d: d }); if (!preview) { S = d; if (D.readyState !== "loading") applyAll(); } }
    res(S);
  }).catch(function () { res(S); });
});
W.__zsite = { ready: ready, get: function () { return S; }, use: use, helpers: { contrast: contrast, social: social, inner: inner, img: img, socialHosts: SOC, def: DEF } };

/* معاينة المدير: الصفحة داخل إطار من نفس الموقع تستقبل مسودة الإعدادات وتطبّقها دون حفظ */
if (W.parent !== W) W.addEventListener("message", function (e) {
  if (e.origin !== location.origin || e.source !== W.parent) return;
  var m = e.data; if (!isObj(m) || m.zsite !== "preview") return;
  use(m.data, true);
});
})();
