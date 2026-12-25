/* التصميم العصري لصفحة ألعاب الطفل (بعد اختيار العمر). ?zhm=0 يعرض الصفحة القديمة في متصفح واحد.
   لا يعيد رسم الألعاب: يرتّب عناصر الصفحة الأصلية ويضيف الرأس وبطاقة المتابعة والعدّادات والشريط السفلي. */
(function () {
"use strict";
var LIVE = true, on = LIVE;
try { var q = new URLSearchParams(location.search).get("zhm"); if (q !== null) sessionStorage.setItem("zhm", q); var v = sessionStorage.getItem("zhm"); if (v !== null) on = v === "1"; } catch (e) {}
if (!on) return;
/* إصلاح الشريط السفلي والرأس: منشور؛ ?zhf=0 يعرض السابق في متصفح واحد */
var FIXLIVE = true, FIX = FIXLIVE;
try { var qf = new URLSearchParams(location.search).get("zhf"); if (qf !== null) sessionStorage.setItem("zhf", qf); var vf = sessionStorage.getItem("zhf"); if (vf !== null) FIX = vf === "1"; } catch (e) {}
var app = document.getElementById("app"), all = false, filt = false;
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var el = function (tag, cls, html) { var e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };
var Z = "../images/zad/", img = function (n) { return '<img src="' + Z + n + '.webp" alt="" decoding="async">'; };
var latin = function (s) { return String(s || "").replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }); };
var text = function (e, t) { if (e && e.textContent !== t) e.textContent = t; };
var svg = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>"; };
var IC = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>', filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-5 7-5s6 1 7 5"/>', chev: '<path d="m15 6-6 6 6 6"/>',
  game: '<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 11v3M6.500 12.500h3M15.500 11.500h.1M17.500 13.500h.1"/>',
  path: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
  cup: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5c0 3 1.5 4 3 4M16 6h3c0 3-1.5 4-3 4M12 13v4M9 20h6"/>',
  more: '<circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/>'
};
function row(icon, title, sub, fn) {
  var b = el("button", "h3r", icon + "<span><b>" + title + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + "</span>" + svg(IC.chev));
  b.type = "button"; b.onclick = fn; return b;
}
function move(n, to) { if (n && to && n.parentNode !== to) to.appendChild(n); }
function scrollToEl(e) { e && scrollTo({ top: Math.max(0, e.getBoundingClientRect().top + scrollY - 70), behavior: "smooth" }); }

/* يلغي البحث والتصفية ليعود عرض الأقسام */
function reset() {
  var i = $(".zhub .zcx .zcq");
  if (i && i.value) { i.value = ""; i.dispatchEvent(new Event("input")); }
  var sk = $$(".zhub .zcx select")[1];
  if (sk && sk.selectedIndex > 0) { sk.selectedIndex = 0; sk.dispatchEvent(new Event("change")); }
  var sub = $(".zhub .zcx select");
  if (sub && sub.selectedIndex > 0) { sub.selectedIndex = 0; sub.dispatchEvent(new Event("change")); }
  filt = false; arrange();
}
function mark(i) { $$(".zhub .h3nav button").forEach(function (b, k) { b.classList.toggle("on", k === i); }); }

function build(hub) {
  var top = $(".zhd .top", hub), zhb = $(".zhb", hub), q1 = function (s) { return $(s, hub); };
  var close = function () { q1(".h3sheet").hidden = true; };
  var who = el("div", "h3who", "<b></b><span></span>");
  var par = el("button", "h3ib h3par", svg(IC.user) + "<i></i>"); par.type = "button"; par.setAttribute("aria-label", "للوالدين");
  par.onclick = function () { open("للوالدين", "par"); };
  var logo = el("img", "h3logo"); logo.src = "../images/logo-zad-s.png"; logo.alt = "زاد";
  top.appendChild(who); top.appendChild(par); top.appendChild(logo);

  var hero = el("div", "h3card h3hero", '<em></em><div><small></small><b></b></div><button type="button"></button>');
  $("button", hero).onclick = function () { var g = q1(".zcont [data-zrec]") || q1(".zrec [data-zrec]") || q1(".zcats .zcat"); g && g.click(); };
  var st = el("button", "h3stats", [["i_star", "نجوم"], ["i_trophy", "أوسمة"], ["i_target", "ألعاب مكتملة"]].map(function (x) { return "<span>" + img(x[0]) + "<span><b>0</b><small>" + x[1] + "</small></span></span>"; }).join(""));
  st.type = "button"; st.onclick = function () { q1("#zka2").click(); };
  /* بطاقة الترحيب: صورة الطفل واسمه ومرحلته، ومعها نجومه وأوسمته وألعابه */
  var kidc = el("section", "h3card h3kid", '<div class="h3kh"><img alt="" width="72" height="72"><div><b></b><small></small></div></div>');
  kidc.hidden = true; kidc.appendChild(st);
  var head = el("div", "h3h", '<h2>الأقسام</h2><button type="button">عرض الكل</button>');
  $("button", head).onclick = function () { all = !all; var m = q1("#zcmore"); if (m && (m.getAttribute("aria-expanded") === "true") !== all) m.click(); else arrange(); };
  var chips = el("div", "h3chips");
  var cats = el("div", "h3cats"), paths = el("div", "h3paths"), today = el("div", "h3today", '<div class="h3h"><h2>لك اليوم</h2></div>');
  var write = el("a", "h3card h3write", '<img src="../images/owl/owl-learning.webp" alt="" width="56" height="56"><span><b>حروفي مع زاد</b><small>سبورة الكتابة بإصبعك</small></span>' + svg(IC.chev));
  write.href = "huroofi/index.html";
  [kidc, hero, write, head, chips, cats, paths, today].forEach(function (n) { zhb.appendChild(n); });
  today.appendChild(row(img("i_palette"), "المزيد من الألعاب", "مغامرات وتحديات وأقسام أخرى", function () { q1("#zkm").click(); }));

  var sheet = el("div", "h3sheet", '<div class="h3bg"></div><section><b></b><div data-s="par"></div><div data-s="more"></div></section>'); sheet.hidden = true;
  $(".h3bg", sheet).onclick = close;
  var P = $('[data-s="par"]', sheet), M = $('[data-s="more"]', sheet);
  P.appendChild(row(img("i_chart"), "لوحة ولي الأمر", "متابعة تقدّم طفلك", function () { close(); q1("#zkpd").click(); }));
  var off = row(img("i_cloud"), "ألعابي المحمّلة", "", function () { close(); window.__zo && window.__zo.openPanel(); }); off.classList.add("h3off"); P.appendChild(off);
  M.appendChild(row(img("i_cap"), "ملفي الشخصي", "", function () { close(); q1("#zkp").click(); }));
  M.appendChild(row(img("i_star"), "ألعابي المفضلة", "", function () { close(); if (FIX) reset(); scrollToEl(q1(".h3fav")); })).className += " h3favr";
  M.appendChild(row(img("1f423"), "رفاق زاد", "", function () { close(); var b = q1(".rf-hub"); b && b.click(); })).className += " h3rf";
  M.appendChild(row('<img src="../images/owl/owl-face.webp" alt="">', "مساعد بومة زاد", "", function () { close(); var f = $("#zas-btn"); f && f.click(); }));
  M.appendChild(row(img("i_globe"), "مراحل وأقسام أخرى", "", function () { close(); q1("#zkm").click(); }));
  var snd = el("div", "h3snd", "<span>الموسيقى</span>"); M.appendChild(snd);
  if (document.documentElement.classList.contains("ztb-on")) M.insertBefore(off, M.firstChild);
  function open(title, key) { $("section>b", sheet).textContent = title; P.hidden = key !== "par"; M.hidden = key !== "more"; sheet.hidden = false; }
  hub.appendChild(sheet);

  var nav = el("nav", "h3nav");
  [["game", "الألعاب"], ["path", "المسارات"], ["cup", "إنجازاتي"], ["more", "المزيد"]].forEach(function (x, i) {
    var b = el("button", i ? "" : "on", svg(IC[x[0]]) + "<span>" + x[1] + "</span>"); b.type = "button";
    b.onclick = function () {
      if (FIX && i < 2) { reset(); mark(i); }
      if (i === 2) q1("#zka2").click();
      else if (i === 3) open("المزيد", "more");
      else {
        var back = q1("#zcback"); back && back.click();
        if (i === 0) scrollTo({ top: 0, behavior: "smooth" }); else setTimeout(function () { scrollToEl($(".zhub .h3paths")); }, 50);
      }
    };
    nav.appendChild(b);
  });
  hub.appendChild(nav);
}

/* بيانات الطفل الحالي من جهازه فقط */
function kidInfo() {
  try {
    var k = JSON.parse(localStorage.getItem("hg_kid:" + localStorage.getItem("hg_cur"))) || {};
    var g = ["", "الأول", "الثاني", "الثالث", "الرابع"][k.grade || 0];
    var a = k.age ? (k.age === 1 ? "سنة" : k.age === 2 ? "سنتين" : k.age + " سنوات") : "";
    return { ch: /^(boy|girl1|girl2)$/.test(k.ch) ? k.ch : "boy", s: g ? "ألعاب الصف " + g : a ? "ألعاب عمر " + a : "" };
  } catch (e) { return { ch: "boy", s: "" }; }
}

/* الأقسام العلوية (المواد) تستعمل فلتر المادة الأصلي في مركز الألعاب */
function chipsFill(hub) {
  var box = $(".h3chips", hub), sel = $(".zcx select", hub);
  if (!sel) { box.hidden = true; return; }
  var subs = $$("option", sel).map(function (o) { return o.value === o.textContent && o.value !== "كل المواد" ? o.value : ""; }).filter(Boolean);
  var key = subs.join("|") + "#" + sel.value; box.hidden = !subs.length;
  if (box.dataset.k === key) return; box.dataset.k = key; box.innerHTML = "";
  [""].concat(subs).forEach(function (s) {
    var b = el("button", sel.value === s || (!s && subs.indexOf(sel.value) < 0) ? "on" : ""); b.type = "button"; b.textContent = s || "الكل";
    b.onclick = function () { var now = $(".zhub .zcx select"); if (!now) return; now.value = s; if (!s) now.selectedIndex = 0; now.dispatchEvent(new Event("change")); };
    box.appendChild(b);
  });
}

function arrange() {
  var hub = $(".zhub.zv2", app); document.body.classList.toggle("zh3", !!hub); if (!hub) return;
  if (FIX) document.body.classList.add("h3fx");
  if (!$(".h3nav", hub)) build(hub);
  var zhb = $(".zhb", hub), inCat = !!$(".zcathd", zhb);
  hub.classList.toggle("h3cat", inCat); hub.classList.toggle("h3all", all);
  var zcx = $(".zhb > .zcx", hub);
  if (zcx && zhb.firstElementChild !== zcx) zhb.insertBefore(zcx, zhb.firstChild);
  if (zcx && !$(".h3fb", zcx)) {
    var f = el("button", "h3fb", svg(IC.filter)); f.type = "button"; f.setAttribute("aria-label", "تصفية بالمادة والمهارة");
    f.onclick = function () { filt = !filt; arrange(); };
    zcx.appendChild(f); zcx.insertAdjacentHTML("afterbegin", '<span class="h3si">' + svg(IC.search) + "</span>");
  }
  if (FIX && zcx) {
    var res = $(".zcr", zcx), cl = $(".h3clear", zcx), active = !!(res && res.innerHTML);
    if (active && !cl) { cl = el("button", "h3clear", "‹ رجوع للأقسام"); cl.type = "button"; cl.onclick = function () { reset(); mark(0); scrollTo(0, 0); }; zcx.insertBefore(cl, res); }
    else if (!active && cl) cl.remove();
  }
  hub.classList.toggle("h3f", filt || !!($$(".zcx select", hub)[1] || {}).value);

  /* الرأس */
  var top = $(".zhd .top", hub), M = $(".h3snd", hub);
  var mu = $("#mute", top); mu && move(mu, M);
  var wl = $(".zhwl", hub), name = wl ? wl.textContent.split("!")[0] : "أهلًا يا صديقي";
  text($(".h3who b", top), name);
  var t = $(".zgh0 .zht", hub); if (t) text($(".h3who span", top), latin(t.textContent));
  var pill = $("#zo-pill, #zo-strip"), upd = !!(pill && pill.classList.contains("upd"));
  $(".h3par", hub).classList.toggle("upd", upd);
  var off = $(".h3off", hub); if (off) { var s = $("small", off); if (!s) { s = el("small", ""); $("span", off).appendChild(s); } text(s, upd ? "توجد تحديثات للألعاب" : "التحديثات واللعب بدون إنترنت"); }
  if (inCat) return;

  /* بطاقة المتابعة */
  var last = $(".zcont", hub), rec = $(".zrec:not(.zcont)", hub), src = last || rec, hero = $(".h3hero", hub);
  var g = src && ($(".zrec-g b", src) || $(".zrec-b b", src)), ic = src && $(".zrec-ic", src);
  hero.hidden = !g;
  if (g) {
    text($("small", hero), last ? "أكمل من حيث توقفت" : "ماذا ألعب الآن؟");
    text($("div b", hero), g.textContent);
    text($("button", hero), last ? "أكمل" : "العب الآن");
    var slot = $("em", hero); if (slot.dataset.g !== g.textContent) { slot.dataset.g = g.textContent; slot.innerHTML = ic ? ic.innerHTML : img("1f3ae"); }
  }

  /* العدّادات */
  var nums = function (x) { return latin(x).match(/\d+/g) || ["0"]; };
  var chipsN = $$("#zprog .zpgc i", hub).map(function (i) { return nums(i.textContent); }), b = $$(".h3stats b", hub);
  var kidc = $(".h3kid", hub), kid = kidInfo();
  kidc.hidden = chipsN.length !== 3;
  if (chipsN.length === 3) { text(b[0], chipsN[0][0]); text(b[1], chipsN[1][0]); text(b[2], chipsN[2][0] + "/" + (chipsN[2][1] || 0)); }

  var av = $(".h3kh img", kidc), src = "chars/" + kid.ch + "-160.png";
  if (av.getAttribute("src") !== src) av.setAttribute("src", src);
  text($(".h3kh b", kidc), name);
  text($(".h3kh small", kidc), ($(".h3who span", top) || {}).textContent || kid.s);

  /* الأقسام */
  var cats = $(".h3cats", hub);
  $$(".zhb > .zcats, .zhb > .grid.zkg:not(.zfavg)", hub).forEach(function (n) { move(n, cats); });
  $$(".zcat", cats).forEach(function (c) {
    if ($(".h3p", c)) return;
    var m = latin(($(".zcbadge", c) || {}).textContent).match(/^(\d+)\/(\d+)$/);
    c.appendChild(el("i", "h3p", '<i style="width:' + (m ? Math.round(m[1] / m[2] * 100) : 0) + '%"></i>'));
  });
  var more = $("#zcmore", hub), total = $$(".zcat", cats).length;
  var allBtn = $(".h3h button", hub); allBtn.hidden = !more && total <= 6; text(allBtn, all ? "عرض أقل" : "عرض الكل");

  chipsFill(hub);

  /* المسارات والمفضلة */
  var paths = $(".h3paths", hub), pg = $(".zhb > .zsugh", hub), ps = $(".zhb > .zpth", hub);
  if (ps) { paths.innerHTML = ""; if (pg) paths.appendChild(pg); paths.appendChild(ps); }
  $(".h3nav button:nth-child(2)", hub).hidden = !$(".zpth", paths);
  var fg = $(".zhb > .zfavg", hub);
  if (fg) {
    var fav = $(".h3fav", hub); if (!fav) { fav = el("div", "h3fav"); zhb.insertBefore(fav, $(".h3today", hub)); }
    fav.innerHTML = '<div class="h3h"><h2>ألعابي المفضلة</h2></div>'; fav.appendChild(fg);
  }
  var favs = $$(".h3fav .zgw", hub).length; var fr = $(".h3favr", hub); fr.hidden = !favs; var fv = $(".h3fav", hub); if (fv) fv.hidden = !favs;

  /* لك اليوم: الرفيق والتحديات (دون بطاقات المقترحات) */
  var today = $(".h3today", hub), moreRow = today.lastElementChild;
  $$(".zhb > .rf-hub, .zhb > .zchal, .zhb > [class*=zch]:not(.zcats)", hub).forEach(function (n) { today.insertBefore(n, today.children[1]); });
  $(".h3rf", hub).hidden = !$(".rf-hub", hub);
}

var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "home2.css?v=7"; document.head.appendChild(css);
var busy = false;
new MutationObserver(function () {
  if (busy) return; busy = true;
  Promise.resolve().then(function () { busy = false; try { arrange(); } catch (e) { console.error(e); } });
}).observe(document.body, { childList: true, subtree: true });
arrange();
})();
