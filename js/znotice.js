/* إشعارات وإعلانات زاد: شريط رفيع تحت الترويسة (لا نافذة ولا تغطية للمحتوى). يقرأ الإشعارات الفعّالة فقط من دالة announcements_active.
   لا يجمع أي بيانات ولا يطلب إدخالًا من الطفل؛ إغلاق الشريط يُحفظ في المتصفح فقط. */
(function () {
"use strict";
var D = document, W = window;
if (W.__znotice) return; W.__znotice = 1;
var U = "https://zcnwzpevehudhnsuljdy.supabase.co/rest/v1/rpc/announcements_active";
var K = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjbnd6cGV2ZWh1ZGhuc3VsamR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIwNDc4MDIsImV4cCI6MjEwNzYyMzgwMn0.WNr3b4xybHT7bb7Z0lnDHJq3QimA5-Ds9x-Pwic5840";
var p = location.pathname.replace(/index\.html$/, "").replace(/\/+$/, "/");
var SEC = { "/library/": "library", "/learning-files/": "files" };
var place = "other", section = null;
if (/^\/zad-store\/$/.test(p) || p === "/") place = "home";
Object.keys(SEC).forEach(function (k) { if (p.slice(-k.length) === k) { place = "section"; section = SEC[k]; } });
var IC = {
  content_new: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h6M8 11h6"/>',
  game_new: '<rect x="3" y="8" width="18" height="9" rx="4"/><path d="M8 10v5M5.5 12.5h5"/><circle cx="16" cy="11.5" r=".8"/><circle cx="18" cy="13.5" r=".8"/>',
  files_new: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
  maintenance: '<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2-2z"/>',
  update: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  welcome: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>'
};
function css() {
  if (D.getElementById("znst")) return;
  var s = D.createElement("style"); s.id = "znst";
  s.textContent = ".zn-bar{display:flex;align-items:center;gap:10px;margin:0;padding:8px max(12px,env(safe-area-inset-left)) 8px max(12px,env(safe-area-inset-right));background:#f1ebff;border-bottom:1px solid #cdbdf5;color:#2b1a5e;font:600 14px/1.5 inherit;direction:rtl}.zn-bar+.zn-bar{border-top:0}.zn-ic{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#5B2FC9;color:#fff}.zn-bar.zn-maintenance .zn-ic{background:#b45309}.zn-ic svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.zn-tx{flex:1;min-width:0}.zn-tx b{display:block}.zn-tx span{display:block;font-weight:500;color:#4a3a85}.zn-go{flex:none;background:#5B2FC9;color:#fff;border-radius:999px;padding:6px 14px;font-weight:700;text-decoration:none;white-space:nowrap}.zn-go:focus-visible,.zn-x:focus-visible{outline:3px solid #2b1a5e;outline-offset:2px}.zn-x{flex:none;width:44px;height:44px;margin-inline-end:-8px;border:0;background:transparent;color:#2b1a5e;border-radius:50%;cursor:pointer;display:grid;place-items:center}.zn-x svg{width:18px;height:18px;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round}@media(max-width:560px){.zn-bar{flex-wrap:wrap}.zn-tx{flex-basis:calc(100% - 100px)}.zn-go{margin-inline-start:44px}}";
  D.head.appendChild(s);
}
function dismissed(id) { try { return !!JSON.parse(localStorage.getItem("zad.nx") || "{}")[id]; } catch (e) { return false; } }
function dismiss(id) { try { var m = JSON.parse(localStorage.getItem("zad.nx") || "{}"); m[id] = 1; localStorage.setItem("zad.nx", JSON.stringify(m)); } catch (e) { /* */ } }
function safe(u) { return /^(https:\/\/|\/)[^\s<>"]+$/.test(u || ""); }
function cfg() { var s = W.__zsite && W.__zsite.get && W.__zsite.get(), n = s && s.notices; return n && typeof n === "object" && !Array.isArray(n) ? n : {}; }
var GENERAL = { update: 1, welcome: 1 }, CONTENT = { content_new: 1, game_new: 1, files_new: 1 };
function show(list) {
  var c = cfg(); if (c.show === false) return;
  list = list.filter(function (n) { return !(c.general === false && GENERAL[n.type]) && !(c.content === false && CONTENT[n.type]); });
  var shown = list.filter(function (n) { return !dismissed(n.id); }); if (!shown.length) return;
  css();
  var host = D.createElement("div"); host.className = "zn-host"; host.setAttribute("role", "region"); host.setAttribute("aria-label", "إشعارات زاد");
  shown.forEach(function (n) {
    var b = D.createElement("div"); b.className = "zn-bar zn-" + n.type; b.setAttribute("role", n.type === "maintenance" ? "alert" : "status");
    var ic = D.createElement("span"); ic.className = "zn-ic"; ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IC[n.type] || IC.update) + "</svg>";
    var tx = D.createElement("div"); tx.className = "zn-tx"; var t = D.createElement("b"); t.textContent = n.title; tx.appendChild(t);
    if (n.body) { var s = D.createElement("span"); s.textContent = n.body; tx.appendChild(s); }
    b.appendChild(ic); b.appendChild(tx);
    if (n.link_url && safe(n.link_url)) { var a = D.createElement("a"); a.className = "zn-go"; a.href = n.link_url; a.textContent = n.link_label || "افتح"; if (/^https:/.test(n.link_url) && n.link_url.indexOf(location.origin) !== 0) { a.target = "_blank"; a.rel = "noopener noreferrer"; } b.appendChild(a); }
    var x = D.createElement("button"); x.type = "button"; x.className = "zn-x"; x.setAttribute("aria-label", "إغلاق الإشعار"); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    x.onclick = function () { dismiss(n.id); b.remove(); if (!host.children.length) host.remove(); };
    b.appendChild(x); host.appendChild(b);
  });
  var h = D.querySelector("header.ztop, header.top, header");
  if (c.place === "bottom") D.body.appendChild(host);
  else if (h && h.parentNode) h.parentNode.insertBefore(host, h.nextSibling); else D.body.insertBefore(host, D.body.firstChild);
  var secs = Number(c.secs); if (secs >= 3 && secs <= 120) setTimeout(function () { host.remove(); }, secs * 1000);
}
function go() {
  var w = W.__zsite && W.__zsite.ready; if (w && w.then) { w.then(go2, go2); } else go2();
}
function go2() {
  var ctl = W.AbortController ? new AbortController() : null, t = ctl && setTimeout(function () { ctl.abort(); }, 4000);
  fetch(U, { method: "POST", headers: { apikey: K, "Content-Type": "application/json" }, body: JSON.stringify({ p_place: place, p_section: section }), signal: ctl ? ctl.signal : undefined })
    .then(function (r) { return r.ok ? r.json() : []; }).then(function (l) { if (t) clearTimeout(t); if (Array.isArray(l)) show(l); }).catch(function () {});
}
if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", go); else go();
W.__znoticeTest = { place: place, section: section };
})();
