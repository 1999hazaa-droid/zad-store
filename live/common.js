/* تحدي زاد المباشر — مشترك (تجربة مخفية) */
window.ZC = (function () {
  "use strict";
  var W1 = ["النجم", "القمر", "الصقر", "الأسد", "النمر", "الدلفين", "البطل", "الفارس", "العالِم", "المستكشف"];
  var W2 = ["السريع", "الذكي", "الشجاع", "اللامع", "المبدع", "الهادئ", "النشيط", "المجتهد", "المرح", "الماهر"];
  var AV = ["boy", "girl1", "girl2"];
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var icon = function (c) { c = String(c).replace(/[^A-Za-z0-9_-]/g, ""); return c.indexOf("dg_") === 0 ? "../images/dig/" + c + ".svg" : c.indexOf("rd_") === 0 ? "../images/ready/" + c + ".svg" : "../images/zad/" + c + ".webp"; };
  var img = function (c, cls) { return '<img class="' + (cls || "") + '" src="' + icon(c) + '" alt="">'; };
  var avatar = function (i) { return "../games/chars/" + AV[(i | 0) % AV.length] + "-160.png"; };
  var name = function (p) { return W1[p.w1] + " " + W2[p.w2] + " " + p.num; };
  function question(q) {
    var h = q.ps ? '<p dir="auto">' + esc(q.ps) + "</p>" : "";
    h += '<div class="q" dir="auto">' + esc(q.q) + "</div>";
    if (q.img) h += '<div class="vis">' + img(q.img, "one") + "</div>";
    if (q.cnt) { h += '<div class="vis">'; for (var i = 0; i < Math.min(q.cnt[1], 30); i++) h += img(q.cnt[0]); h += "</div>"; }
    if (q.seq) h += '<div class="vis">' + q.seq.map(function (x) { return img(x); }).join("") + "<b>؟</b></div>";
    return h;
  }
  function options(q, o) {
    o = o || {};
    return '<div class="opts n' + q.choices.length + '">' + q.choices.map(function (c, k) {
      var cls = "opt" + (o.mine === k ? " mine" : "") + (o.answer != null ? (o.answer === k ? " right" : " dim") : "");
      return '<button type="button" class="' + cls + '" data-k="' + k + '"' + (o.off ? " disabled" : "") + ">" + (c.i ? img(c.i) : "") + (c.t != null ? '<span dir="auto">' + esc(c.t) + "</span>" : "") + (c.nm ? "<span>" + esc(c.nm) + "</span>" : "") + "</button>";
    }).join("") + "</div>";
  }
  function board(list, max) {
    return '<ol class="list">' + list.slice(0, max || 5).map(function (p, i) {
      return "<li><b>" + (["🥇", "🥈", "🥉"][i] || i + 1) + '</b><img src="' + avatar(p.avatar) + '" alt=""><span class="grow">' + esc(name(p)) + "</span><b>" + p.score + "</b></li>";
    }).join("") + "</ol>";
  }
  return { W1: W1, W2: W2, AV: AV, esc: esc, avatar: avatar, name: name, question: question, options: options, board: board };
})();
