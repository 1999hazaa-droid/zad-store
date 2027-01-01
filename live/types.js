/* المرحلة ٤ (معاينة ?t4=1): «رتّب» و«وصّل». العرض واللعب والإنشاء والتجربة.
   الإجابة رقم واحد: خانة بالأساس ٤ لكل عنصر، فتبقى النقاط والترتيب ومنع التكرار كما هي. */
(function () {
  "use strict";
  var C = window.ZC;
  var NAMES = { order: "رتّب", match: "وصّل" };
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[d]; }); };
  var typed = function (q) { return !!q && (q.t === "order" || q.t === "match"); };
  function code(a) { return a.reduce(function (s, v, k) { return s + v * Math.pow(4, k); }, 0); }
  function digits(c, n) { var a = []; for (var k = 0; k < n; k++) { a.push(c % 4); c = Math.floor(c / 4); } return a; }
  var has = function (v) { return v != null && v >= 0; };
  function body(c) { return (c.i ? C.img(c.i) : "") + (c.t ? '<span dir="auto">' + C.esc(c.t) + "</span>" : ""); }
  function num(n) { return '<b class="zt-n">' + (n == null ? "" : AR(n + 1)) + "</b>"; }
  function mark(ok) { return '<b class="zt-m ' + (ok ? "ok" : "no") + '">' + (ok ? "✓" : "✗") + "</b>"; }
  function item(c, attr, badge, cls) { return '<button type="button" class="zt-i' + (cls || "") + '" ' + attr + ">" + badge + body(c) + "</button>"; }

  /* o: {mine, answer, off} كما في C.options. picks: ما اختاره الطالب ولم يرسله بعد */
  function html(q, o, picks) {
    o = o || {};
    var n = q.choices.length, order = q.t === "order", h;
    var mine = has(o.mine) ? digits(o.mine, n) : null;
    if (has(o.answer)) {
      var ans = digits(o.answer, n);
      if (order) h = '<ol class="zt-seq">' + ans.map(function (k, p) {
        return '<li class="zt-i zt-done">' + num(p) + body(q.choices[k]) + (mine ? mark(mine[p] === k) : "") + "</li>";
      }).join("") + "</ol>";
      else h = '<ul class="zt-pairs">' + ans.map(function (k, p) {
        return '<li><span class="zt-i zt-done">' + body(q.choices[p]) + '</span><i class="zt-to" aria-hidden="true">⇐</i><span class="zt-i zt-done">' + body(q.targets[k]) + "</span>" + (mine ? mark(mine[p] === k) : "") + "</li>";
      }).join("") + "</ul>";
      return '<div class="zt zt-' + q.t + ' zt-key">' + h + "</div>";
    }
    var p = mine || picks || [], off = o.off ? " disabled" : "";
    var full = p.filter(has).length === n;
    if (order) {
      h = '<p class="zt-h">اضغط العناصر بالترتيب</p><div class="zt-grid n' + n + '">' + q.choices.map(function (c, k) {
        var at = p.indexOf(k);
        return item(c, 'data-k="' + k + '"' + off + ' aria-pressed="' + (at >= 0) + '"', num(at >= 0 ? at : null), at >= 0 ? " on p" + at : "");
      }).join("") + "</div>";
    } else {
      h = '<p class="zt-h">اضغط عنصراً ثم ما يناسبه</p><div class="zt-cols"><div>' + q.choices.map(function (c, k) {
        var on = has(p[k]);
        return item(c, 'data-l="' + k + '"' + off, num(on ? k : null), on ? " on p" + k : "");
      }).join("") + "</div><div>" + q.targets.map(function (c, k) {
        var at = p.indexOf(k);
        return item(c, 'data-r="' + k + '"' + off, num(at >= 0 ? at : null), at >= 0 ? " on p" + at : "");
      }).join("") + "</div></div>";
    }
    if (!o.off) h += '<button type="button" class="btn gold zt-send"' + (full ? "" : " disabled") + ">أرسل إجابتي</button>";
    return '<div class="zt zt-' + q.t + (o.off ? " zt-off" : "") + '">' + h + "</div>";
  }

  /* ما بدأه الطالب يبقى إن أُعيد رسم الشاشة لنفس السؤال */
  var memo = { key: null, picks: [], sel: null };
  function bind(root, q, key, send) {
    var box = root.querySelector(".zt"); if (!box) return;
    var id = key + "|" + JSON.stringify(q.choices) + JSON.stringify(q.targets || []);
    if (memo.key !== id) memo = { key: id, picks: [], sel: null };
    function draw() {
      var d = document.createElement("div"); d.innerHTML = html(q, {}, memo.picks);
      box.innerHTML = d.firstChild.innerHTML;
      if (memo.sel != null) { var s = box.querySelector('[data-l="' + memo.sel + '"]'); if (s) s.classList.add("sel"); }
      wire();
    }
    function wire() {
      box.querySelectorAll("[data-k]").forEach(function (b) {
        b.onclick = function () {
          var k = +b.dataset.k, at = memo.picks.indexOf(k);
          if (at >= 0) memo.picks.splice(at, 1); else memo.picks.push(k);
          draw();
        };
      });
      box.querySelectorAll("[data-l]").forEach(function (b) {
        b.onclick = function () {
          var k = +b.dataset.l;
          if (has(memo.picks[k])) { memo.picks[k] = null; memo.sel = k; } else memo.sel = memo.sel === k ? null : k;
          draw();
        };
      });
      box.querySelectorAll("[data-r]").forEach(function (b) {
        b.onclick = function () {
          var k = +b.dataset.r, at = memo.picks.indexOf(k);
          if (at >= 0) memo.picks[at] = null;
          if (memo.sel != null) { memo.picks[memo.sel] = k; memo.sel = null; }
          draw();
        };
      });
      var go = box.querySelector(".zt-send");
      if (go) go.onclick = function () {
        var n = q.choices.length, a = [];
        for (var k = 0; k < n; k++) a.push(memo.picks[k]);
        if (a.filter(has).length !== n) return;
        box.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
        send(code(a), function () { draw(); });
      };
    }
    draw();
  }

  /* نص إجابة طالب على جهاز المنشئ */
  function said(q, c) {
    var a = digits(c, q.choices.length);
    var name = function (x) { return (x.i ? '<img src="' + C.esc(C.icon(x.i)) + '" alt="" style="width:28px;height:28px;object-fit:contain;vertical-align:middle">' : "") + (x.t ? C.esc(x.t) : ""); };
    return '<span dir="rtl">' + a.map(function (k, p) {
      return q.t === "order" ? AR(p + 1) + ") " + name(q.choices[k]) : name(q.choices[p]) + " ⇐ " + name(q.targets[k]);
    }).join("، ") + "</span>";
  }

  /* ---------- المنشئ ---------- */
  function clean(c) { var x = {}, t = (c && c.t || "").trim(); if (t) x.t = t; if (c && c.i) x.i = c.i; return x; }
  var filled = function (x) { return !!(x.t || x.i); };
  /* e: سؤال المحرر {kind,q,img,c[],r[],why,sec,x2}. الناتج: السؤال الجاهز أو رسالة خطأ */
  function built(e) {
    var q = (e.q || "").trim(), c = (e.c || []).map(clean), r = [0, 1, 2].map(function (k) { return clean((e.r || [])[k]); });
    if (q.length < 2) return "اكتب السؤال";
    var out = { q: q, kind: e.kind };
    if (e.kind === "order") {
      c = c.filter(filled);
      if (c.length < 3) return "اكتب ٣ عناصر على الأقل بالترتيب الصحيح";
      out.choices = c;
    } else {
      c = c.slice(0, 3);
      if (c.filter(filled).length < 3 || r.filter(filled).length < 3) return "أكمل الأزواج الثلاثة";
      out.choices = c; out.targets = r;
    }
    var seen = function (l) { return l.map(function (x) { return JSON.stringify([x.t || "", x.i || ""]); }).filter(function (v, k, a) { return a.indexOf(v) === k; }).length === l.length; };
    if (!seen(out.choices) || (out.targets && !seen(out.targets))) return "لا تكرر العنصر نفسه";
    out.answer = 0;
    if (e.img) out.img = e.img;
    if ((e.why || "").trim()) out.why = e.why.trim();
    if (e.sec !== "" && e.sec != null) out.sec = e.sec;
    if (e.x2) out.x2 = true;
    return out;
  }
  function pad(a, n) { var out = []; for (var k = 0; k < n; k++) out.push(a && a[k] ? { t: a[k].t || "", i: a[k].i } : { t: "" }); return out; }
  function kinds(e) {
    return '<div class="zt-kinds" role="group" aria-label="نوع السؤال">' + [["", "اختيار"], ["order", "رتّب"], ["match", "وصّل"]].map(function (k) {
      var on = (e.kind || "") === k[0];
      return '<button type="button" class="btn mini ' + (on ? "gold" : "light") + '" data-kind="' + k[0] + '" aria-pressed="' + on + '">' + k[1] + "</button>";
    }).join("") + "</div>";
  }
  function input(attr, v, ph) { return '<input class="note grow" ' + attr + ' maxlength="60" placeholder="' + ph + '" value="' + C.esc(v || "") + '">'; }
  function fields(e, picBtn) {
    if (e.kind === "order") return "<p><small>اكتبها بالترتيب الصحيح، وتظهر للطلاب مخلوطة</small></p>" + pad(e.c, 4).map(function (c, k) {
      return '<div class="row"><b class="zt-lbl">' + AR(k + 1) + "</b>" + input('data-c="' + k + '"', c.t, "العنصر " + AR(k + 1) + (k > 2 ? " (اختياري)" : "")) + picBtn(k, c.i, "صورة العنصر " + (k + 1)) + "</div>";
    }).join("");
    var r = pad(e.r, 3);
    return "<p><small>كل سطر زوج متطابق</small></p>" + pad(e.c, 3).map(function (c, k) {
      return '<fieldset class="zt-pair"><legend>الزوج ' + AR(k + 1) + '</legend><div class="row">' + input('data-c="' + k + '"', c.t, "العنصر") + picBtn(k, c.i, "صورة العنصر " + (k + 1)) + '</div><div class="row">' + input('data-r="' + k + '"', r[k].t, "يناسبه") + picBtn("r" + k, r[k].i, "صورة ما يناسبه " + (k + 1)) + "</div></fieldset>";
    }).join("");
  }

  /* نسخة كما تصل للطلاب: مخلوطة مثل الخادم */
  function sample(b) {
    var items = b.choices, right = b.kind === "order" ? items : b.targets, n = right.length, perm = right.map(function (x, k) { return k; });
    for (var i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    if (perm.every(function (v, k) { return v === k; })) perm.push(perm.shift());
    var shown = perm.map(function (k) { return right[k]; });
    var q = { t: b.kind, q: b.q, img: b.img || "", choices: b.kind === "order" ? shown : items };
    if (b.kind === "match") q.targets = shown;
    return { q: q, answer: code(perm.map(function (x, p) { return perm.indexOf(p); })) };
  }
  /* «جرّب السؤال»: كما يراه الطالب، قبل إضافته */
  var tries = 0;
  function tryIt(b) {
    var s = sample(b), box = document.createElement("div"), was = document.activeElement;
    box.className = "zt-over"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "تجربة السؤال");
    document.body.appendChild(box);
    function close() { box.remove(); if (was && was.focus) was.focus(); }
    function show(inner) {
      box.innerHTML = '<div class="zt-sheet card">' + C.question({ q: s.q.q, img: s.q.img }) + inner + '<button type="button" class="btn light zt-x">إغلاق</button></div>';
      box.querySelectorAll("[data-rep]").forEach(function (x) { x.remove(); });
      box.querySelector(".zt-x").onclick = close;
    }
    show(html(s.q, {}));
    bind(box, s.q, "try" + (++tries), function (c) {
      show('<p class="zt-v">' + (c === s.answer ? "✅ إجابة صحيحة" : "❌ غير صحيحة، وهذا الصواب:") + "</p>" + html(s.q, { answer: s.answer, mine: c, off: true }));
    });
  }

  /* هل تقبل القاعدة النوعين؟ حتى لا يظهر زر لا يعمل */
  async function supported(sb) {
    try { var r = await sb.rpc("zc_features"); return !r.error && !!r.data && !!r.data.types; } catch (e) { return false; }
  }

  window.ZT = { supported: supported, NAMES: NAMES, typed: typed, html: html, bind: bind, said: said, built: built, pad: pad, kinds: kinds, fields: fields, sample: sample, tryIt: tryIt, code: code, digits: digits };
})();
