/* التواصل والمساعدة — لا يرسل شيئًا إلى خادم: يجهّز رسالة واتساب ليراجعها المستخدم ويرسلها بنفسه */
(function () {
  "use strict";
  var WA = "96877058066";
  var $ = function (s) { return document.querySelector(s); };
  var f = $("#hpf"); if (!f) return;
  var d = $("#hd"), c = $("#hc");
  d.addEventListener("input", function () { c.textContent = String(600 - d.value.length); });
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var k = $("#hk").value, t = d.value.trim(), ke = $("#hke"), de = $("#hde"), o = $("#hpo");
    ke.textContent = ""; de.textContent = ""; o.innerHTML = "";
    var bad = false;
    if (!k) { ke.textContent = "اختر نوع المشكلة أولًا."; bad = true; }
    if (t.length < 5) { de.textContent = "اكتب وصفًا مختصرًا (5 أحرف على الأقل)."; bad = true; }
    if (/[0-9٠-٩]{8,}|@/.test(t + " " + $("#hn").value)) { de.textContent = "لا تكتب أرقام هواتف أو بريدًا إلكترونيًا أو بيانات شخصية."; bad = true; }
    if (bad) { (!k ? $("#hk") : d).focus(); return; }
    var s = $("#hs").value, n = $("#hn").value.trim();
    var m = ["بلاغ من موقع زاد التعليمية", "نوع المشكلة: " + k];
    if (s) m.push("القسم: " + s);
    if (n) m.push("اسم اللعبة أو الملف: " + n);
    m.push("الوصف: " + t);
    var text = m.join("\n"), url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
    o.innerHTML = '<div class="hp-ok"><b>الرسالة جاهزة، ولم تُرسل بعد.</b> إن لم يُفتح واتساب تلقائيًا فاضغط الرابط التالي، ثم اضغط «إرسال» داخل واتساب.<div class="hp-row"><a class="hp-btn2" href="' + url + '" target="_blank" rel="noopener">فتح واتساب</a><button type="button" class="hp-btn3" id="hcp">نسخ نص الرسالة</button></div></div>';
    $("#hcp").onclick = function () {
      var b = this, ok = function () { b.textContent = "تم النسخ"; };
      try { navigator.clipboard.writeText(text).then(ok, function () { b.textContent = "تعذّر النسخ، انسخ النص يدويًا"; }); } catch (x) { b.textContent = "تعذّر النسخ، انسخ النص يدويًا"; }
    };
    var w = window.open(url, "_blank", "noopener");
    if (!w) o.querySelector("a").focus();
  });
})();
