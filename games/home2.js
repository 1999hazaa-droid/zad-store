/* تبسيط صفحة ألعاب الطفل (بعد اختيار العمر). معاينة فقط (أعادها صاحب الموقع للقديمة): ?zhm=1 يعرض الصفحة الجديدة. لا يحذف شيئًا: ينقل العناصر بين ثلاثة تبويبات. */
(function () {
"use strict";
var LIVE = false, on = LIVE;
try { var q = new URLSearchParams(location.search).get("zhm"); if (q !== null) sessionStorage.setItem("zhm", q); var v = sessionStorage.getItem("zhm"); if (v !== null) on = v === "1"; } catch (e) {}
if (!on) return;
var app = document.getElementById("app"), tab = 0, open = {};
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var el = function (tag, cls, html) { var e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };
var Z = "../images/zad/", img = function (n) { return '<img src="' + Z + n + '.webp" alt="" decoding="async">'; };
var latin = function (s) { return String(s || "").replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }); };
var text = function (e, t) { if (e && e.textContent !== t) e.textContent = t; };
var games = function (n) { var m = n % 100; return m >= 3 && m <= 10 ? "ألعاب" : m >= 11 ? "لعبة" : "لعبة"; };

function row(icon, title, sub, fn, key) {
  var b = el("button", "h2r", icon + "<span><b>" + title + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + "</span><i>‹</i>");
  b.type = "button"; b.onclick = fn; if (key) b.dataset.k = key; return b;
}
function toggle(key) { open[key] = !open[key]; arrange(); }
function goSection(word) {
  var b = $("#zka2"); if (!b) return; b.click();
  if (word) setTimeout(function () { var h = $$("#app h2").filter(function (x) { return x.textContent.replace(/[ً-ْ]/g, "").indexOf(word) >= 0; })[0]; h && h.scrollIntoView(); }, 450);
}
function play() {
  var hub = $(".zhub", app); if (!hub) return;
  var go = $(".zcont [data-zrec]", hub) || $(".zrec [data-zrec]", hub) || $(".zcats .zcat", hub) || $(".gcard", hub);
  go && go.click();
}

function build(hub) {
  var top = $(".zhd .top", hub), zhb = $(".zhb", hub);
  var brand = el("img", "h2logo"); brand.src = "../images/logo-zad-s.png"; brand.alt = "زاد";
  var par = el("button", "h2par", "للوالدين<i></i>"); par.type = "button";
  par.onclick = function () { $(".h2sheet", hub).hidden = false; };
  top.appendChild(brand); top.appendChild(par);
  var head = el("div", "h2top",
    '<button type="button" class="h2hi" aria-label="مساعد بومة زاد"><img src="../images/owl/owl-welcome.webp" alt=""><span><b></b><small></small></span></button>' +
    '<button type="button" class="h2go"><em></em><span><b></b><small></small></span><i></i></button>');
  $(".h2hi", head).onclick = function () { var f = $("#zas-btn"); f && f.click(); };
  $(".h2go", head).onclick = play;
  var p0 = el("div", "h2p h2p0"), p1 = el("div", "h2p h2p1"), p2 = el("div", "h2p h2p2");
  p0.appendChild(head);
  p1.innerHTML = '<h2 class="h2t">إنجازاتي</h2><div class="h2st">' +
    [["i_target", "نقطة"], ["i_star", "نجوم"], ["i_trophy", "أوسمة"]].map(function (x) { return "<div>" + img(x[0]) + "<b>0</b><span>" + x[1] + "</span></div>"; }).join("") +
    '</div><div class="h2box"><b></b><u><s></s></u></div>';
  p1.appendChild(row(img("i_trophy"), "أوسمتي", "كل الأوسمة وكيف أحصل عليها", function () { goSection("وسم"); }));
  p1.appendChild(row(img("i_chart"), "تقدّمي في الأقسام", "ماذا أكملت وما الباقي", function () { goSection("تقدمي التعليمي"); }));
  p1.appendChild(row(img("i_smile"), "صفحة إنجازاتي الكاملة", "التفاصيل وتقرير للوالدين", function () { goSection(""); }));
  p2.innerHTML = '<h2 class="h2t">المزيد</h2><div class="h2search"></div><div class="h2list"></div>';
  zhb.appendChild(p0); zhb.appendChild(p1); zhb.appendChild(p2);
  var list = $(".h2list", p2);
  var add = function (node, key) { list.appendChild(node); if (key) { var d = el("div", "h2d"); d.dataset.d = key; list.appendChild(d); } };
  add(row(img("i_map"), "مسارات التعلّم", "", function () { toggle("path"); }, "path"), "path");
  add(row(img("i_star"), "ألعابي المفضلة", "", function () { toggle("fav"); }, "fav"), "fav");
  add(row(img("1f423"), "رفاق زاد", "رفيق يلعب معك", function () { var b = $(".rf-hub", hub); b && b.click(); }, "rf"));
  add(el("div", "h2d h2keep"));
  add(row('<img src="../images/owl/owl-face.webp" alt="">', "مساعد بومة زاد", "", function () { var f = $("#zas-btn"); f && f.click(); }));
  add(row(img("i_cap"), "ملفي الشخصي", "", function () { $("#zkp", hub).click(); }));
  add(row(img("i_globe"), "مراحل وأقسام أخرى", "عمر أو صف آخر، مغامرات، تحديات", function () { $("#zkm", hub).click(); }));
  add(row(img("i_palette"), "الصوت والموسيقى", "", function () { toggle("snd"); }, "snd"), "snd");
  var nav = el("nav", "h2nav");
  [["1f3ae", "الألعاب"], ["i_trophy", "إنجازاتي"], ["i_sparkle", "المزيد"]].forEach(function (x, i) {
    var b = el("button", "", img(x[0]) + "<span>" + x[1] + "</span>"); b.type = "button";
    b.onclick = function () { tab = i; if (i && $(".zcathd", hub)) { $("#zcback", hub).click(); return; } arrange(); scrollTo(0, 0); };
    nav.appendChild(b);
  });
  hub.appendChild(nav);
  var sheet = el("div", "h2sheet", '<div></div><section><b>للوالدين</b><p></p></section>'); sheet.hidden = true;
  var sec = $("section", sheet);
  sec.appendChild(row(img("i_chart"), "لوحة ولي الأمر", "متابعة تقدّم طفلك", function () { sheet.hidden = true; $("#zkpd", hub).click(); }));
  sec.appendChild(row(img("i_cloud"), "ألعابي المحمّلة", "التحديثات واللعب بدون إنترنت", function () { sheet.hidden = true; window.__zo && window.__zo.openPanel(); }, "off"));
  $("div", sheet).onclick = function () { sheet.hidden = true; };
  hub.appendChild(sheet);
}

/* ينقل العنصر إلى مكانه مرة واحدة فقط (حتى لا يدور المراقب) */
function move(node, to) { if (node && to && node.parentNode !== to) to.appendChild(node); }

function arrange() {
  var hub = $(".zhub.zv2", app); document.body.classList.toggle("zh2", !!hub); if (!hub) return;
  if (!$(".h2nav", hub)) build(hub);
  var zhb = $(".zhb", hub), p0 = $(".h2p0", hub), p2 = $(".h2p2", hub), d = function (k) { return $('.h2d[data-d="' + k + '"]', hub); };
  var inCat = !!$(".zcathd", zhb); if (inCat) tab = 0;
  hub.classList.toggle("h2cat", inCat);
  $$(".h2p", hub).forEach(function (p, i) { p.classList.toggle("on", !inCat && i === tab); });
  $$(".h2nav button", hub).forEach(function (b, i) { b.classList.toggle("on", i === tab); });

  $$(".zhd .top > *", hub).forEach(function (n) {
    if (n.id === "zhome" || n.id === "zo-pill" || n.id === "zo-strip" || /h2logo|h2par/.test(n.className)) return;
    move(n, d("snd"));
  });
  var off = $("#zo-pill, #zo-strip"), upd = !!(off && off.classList.contains("upd"));
  $(".h2par", hub).classList.toggle("upd", upd);
  text($('.h2sheet [data-k="off"] small', hub), upd ? "توجد تحديثات للألعاب" : "التحديثات واللعب بدون إنترنت");
  if (inCat) return;

  /* الأقسام */
  $$(".zhb > .zcats, .zhb > #zcmore, .zhb > .grid.zkg:not(.zfavg)", hub).forEach(function (n) { move(n, p0); });
  var more = $("#zcmore", p0); more && p0.lastElementChild !== more && p0.appendChild(more);

  /* المزيد */
  var zcx = $(".zhb > .zcx", hub);
  if (zcx) { var box = $(".h2search", p2); box.innerHTML = ""; box.appendChild(zcx); }
  var strip = $(".zhb > .zpth", hub); if (strip) { d("path").innerHTML = ""; d("path").appendChild(strip); }
  var fg = $(".zhb > .zfavg", hub); if (fg) { d("fav").innerHTML = ""; d("fav").appendChild(fg); }
  $$(".zhb > .zchal, .zhb > [class*=zch]:not(.zcats)", hub).forEach(function (n) { move(n, $(".h2keep", p2)); });
  var favs = $$(".zfavg .zgw", hub).length;
  $('[data-k="fav"]', p2).hidden = !favs;
  $('[data-k="path"]', p2).hidden = !$(".zpth", hub);
  $('[data-k="rf"]', p2).hidden = !$(".rf-hub", hub);
  ["path", "fav", "snd"].forEach(function (k) { d(k).hidden = !open[k] || (k === "fav" && !favs); });

  /* الترحيب والزر الكبير */
  var wl = $(".zhwl", hub), name = wl ? wl.textContent.split("!")[0] : "أهلًا يا صديقي";
  text($(".h2hi b", p0), name + "!");
  var t = $(".zgh0 .zht", hub); text($(".h2hi small", p0), latin(t ? t.textContent : "اختر لعبتك"));
  var last = $(".zcont", hub), g = last && $("b", last), go = $(".h2go", p0);
  text($("span b", go), g ? "أكمل" : "العب الآن");
  text($("span small", go), g ? g.textContent : "");
  var ic = last && $(".zrec-ic", last), slot = $("em", go);
  if (ic && slot.dataset.g !== g.textContent) { slot.dataset.g = g.textContent; slot.innerHTML = ic.innerHTML; }
  slot.hidden = !ic;

  /* إنجازاتي */
  var n = function (s) { var m = latin(s).match(/\d+/g); return m ? m.map(Number) : [0]; };
  var chips = $$("#zprog .zpgc i", hub).map(function (i) { return n(i.textContent); });
  var pts = $(".zcp b", hub), tiles = $$(".h2st b", hub);
  text(tiles[0], pts ? pts.textContent : "0");
  if (chips.length === 3) {
    text(tiles[1], String(chips[0][0])); text(tiles[2], String(chips[1][0]));
    var dn = chips[2][0], all = chips[2][1] || 0;
    text($(".h2box b", hub), "أكملت " + dn + " من " + all + " " + games(all));
    var bar = $(".h2box s", hub), w = (all ? Math.round(dn / all * 100) : 0) + "%"; if (bar.style.width !== w) bar.style.width = w;
  }
}

var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "home2.css?v=2"; document.head.appendChild(css);
var busy = false;
new MutationObserver(function () {
  if (busy) return; busy = true;
  Promise.resolve().then(function () { busy = false; try { arrange(); } catch (e) { console.error(e); } });
}).observe(document.body, { childList: true, subtree: true });
arrange();
})();
