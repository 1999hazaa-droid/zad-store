/* مركز الملاحظات — الإرسال حقيقي: يستدعي دالة fb_submit_site في Supabase (مفتاح anon العام فقط، والقراءة محجوبة بسياسات RLS).
   لا تظهر رسالة نجاح إلا بعد أن يرجع الخادم رقمًا مرجعيًا. عند الفشل يبقى نص المستخدم كما هو. واتساب بديل يختاره المستخدم بنفسه. */
(function (W, D) {
  "use strict";
  var WA = "96877058066";
  var SB = String(W.ATHR_SUPABASE_URL || "https://zcnwzpevehudhnsuljdy.supabase.co").replace(/\/+$/, "");
  var ANON = W.ATHR_SUPABASE_ANON || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjbnd6cGV2ZWh1ZGhuc3VsamR5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIwNDc4MDIsImV4cCI6MjEwNzYyMzgwMn0.WNr3b4xybHT7bb7Z0lnDHJq3QimA5-Ds9x-Pwic5840"; /* مفتاح anon العام (للقراءة العامة فقط وفق RLS)، وليس مفتاحًا سريًا */
  var $ = function (s) { return D.querySelector(s); };
  var f = $("#hpf"); if (!f) return;
  var d = $("#hd"), c = $("#hc"), o = $("#hpo");
  var ST = { "new": "وصلت ولم تُراجع بعد", in_review: "قيد المراجعة", need_info: "تحتاج إلى توضيح إضافي", accepted: "تم قبولها وستُعالج", resolved: "تمت المعالجة", unactionable: "درسناها وتعذّر تنفيذها", duplicate: "دُمجت مع ملاحظة مشابهة" };
  var KL = { game_issue: "مشكلة في لعبة", file_link: "مشكلة في ملف تعليمي", broken_link: "رابط لا يعمل", info_error: "خطأ في المحتوى", suggestion: "اقتراح تطوير", other: "ملاحظة عامة" };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (x) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[x]; }); };
  function rnd() { try { var a = new Uint8Array(16); W.crypto.getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); } catch (e) { var s = ""; for (var i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16); return s; } }
  var MEM = null;
  function devId() { try { var v = localStorage.getItem("zad-fb-dev"); if (!v || v.length < 16) { v = rnd(); localStorage.setItem("zad-fb-dev", v); } return v; } catch (e) { return MEM || (MEM = rnd()); } }
  function rpc(name, body) {
    return fetch(SB + "/rest/v1/rpc/" + name, { method: "POST", headers: { apikey: ANON, Authorization: "Bearer " + ANON, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { if (!r.ok) { var e = new Error((j && j.message) || "تعذّر تنفيذ الطلب"); e.server = true; throw e; } return j; }); });
  }
  /* رابط الصفحة: من ?from= أو من الصفحة السابقة داخل الموقع فقط، مسارًا بلا استعلام ولا وسوم */
  var PAGE = ""; (function () {
    var raw = "", m = location.search.match(/[?&]from=([^&]*)/);
    try { if (m) raw = decodeURIComponent(m[1]); else if (D.referrer && new URL(D.referrer).origin === location.origin) raw = new URL(D.referrer).pathname; } catch (e) { raw = ""; }
    raw = raw.split("?")[0].split("#")[0];
    if (/^\/zad-store\/[A-Za-z0-9._~\/%-]*$/.test(raw) && raw.length <= 160 && raw.indexOf("/zad-store/help/") !== 0) PAGE = raw;
    if (PAGE) { $("#hpp").textContent = PAGE; $("#hpl").hidden = false; }
  })();
  d.addEventListener("input", function () { c.textContent = String(700 - d.value.length); });
  var client = rnd(), busy = false;
  function collect() {
    var k = $("#hk").value, t = d.value.trim(), n = $("#hn").value.trim(), ke = $("#hke"), de = $("#hde");
    ke.textContent = ""; de.textContent = ""; o.innerHTML = "";
    var bad = false;
    if (!k) { ke.textContent = "اختر نوع الملاحظة أولًا."; bad = true; }
    if (t.length < 5) { de.textContent = "اكتب وصفًا مختصرًا (5 أحرف على الأقل)."; bad = true; }
    if (/[0-9٠-٩]{8,}|@/.test(t + " " + n)) { de.textContent = "لا تكتب أرقام هواتف أو بريدًا إلكترونيًا أو بيانات شخصية."; bad = true; }
    if (bad) { (!k ? $("#hk") : d).focus(); return null; }
    return { k: k, t: t, n: n, s: $("#hs").value, page: $("#hpl").hidden || !$("#hpc").checked ? "" : PAGE };
  }
  f.addEventListener("submit", function (e) {
    e.preventDefault(); if (busy) return;
    var v = collect(); if (!v) return;
    var body = (v.n ? "[" + v.n + "] " : "") + v.t; if (body.length > 1000) body = body.slice(0, 1000);
    busy = true; var b = $("#hsub"); b.disabled = true; b.textContent = "جارٍ الإرسال…";
    rpc("fb_submit_site", { p_kind: v.k, p_section: v.s, p_page: v.page, p_body: body, p_client: client, p_dev: devId() }).then(function (r) {
      if (!r || !r.ref) throw new Error("لم يصل تأكيد من الخادم");
      o.innerHTML = '<div class="hp-ok"><b>شكرًا لك، وصلت ملاحظتك إلى فريق زاد وستُراجع.</b><span class="hp-ref">' + esc(r.ref) + '</span>احتفظ بهذا الرقم لتتبّع حالة الملاحظة.' + (r.repeat ? "<br>هذه الملاحظة أُرسلت سابقًا ولم تُسجَّل مرة ثانية." : "") + "</div>";
      f.reset(); c.textContent = "700"; client = rnd(); busy = false; b.disabled = false; b.textContent = "إرسال الملاحظة"; o.scrollIntoView({ block: "nearest" });
    }).catch(function (er) {
      busy = false; b.disabled = false; b.textContent = "إرسال الملاحظة";
      o.innerHTML = '<div class="hp-err-b" role="alert">' + (er && er.server ? esc(er.message) : "تعذّر إرسال الملاحظة. تحقق من الاتصال وحاول مرة ثانية. لم تُحفظ الملاحظة، ونصّك ما زال في الحقل. يمكنك أيضًا استخدام واتساب بدلًا من ذلك.") + "</div>";
    });
  });
  /* بديل واتساب: يجهّز رسالة فقط، لا يرسل شيئًا */
  $("#hwa").addEventListener("click", function () {
    var v = collect(); if (!v) return;
    var m = ["ملاحظة من موقع زاد التعليمية", "النوع: " + KL[v.k]]; if (v.s) m.push("القسم: " + ($("#hs").selectedOptions[0] || {}).text); if (v.n) m.push("اسم اللعبة أو الملف: " + v.n); if (v.page) m.push("الصفحة: " + v.page); m.push("الوصف: " + v.t);
    var text = m.join("\n"), url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
    o.innerHTML = '<div class="hp-ok"><b>الرسالة جاهزة، ولم تُرسل بعد.</b> اضغط الرابط ثم «إرسال» داخل واتساب.<div class="hp-row"><a class="hp-btn2" href="' + url + '" target="_blank" rel="noopener">فتح واتساب</a><button type="button" class="hp-btn3" id="hcp">نسخ نص الرسالة</button></div></div>';
    $("#hcp").onclick = function () { var x = this, ok = function () { x.textContent = "تم النسخ"; }; try { navigator.clipboard.writeText(text).then(ok, function () { x.textContent = "تعذّر النسخ، انسخ النص يدويًا"; }); } catch (y) { x.textContent = "تعذّر النسخ، انسخ النص يدويًا"; } };
  });
  $("#hrg").addEventListener("click", function () {
    var ref = $("#hr").value.trim().toUpperCase(), q = $("#hro"); if (ref.length < 5) { q.innerHTML = '<div class="hp-err-b">اكتب الرقم المرجعي كما ظهر لك.</div>'; return; }
    rpc("fb_status", { p_ref: ref }).then(function (r) { q.innerHTML = r && r.found ? '<div class="hp-ok"><b>' + esc(r.item_title || "") + "</b><br>الحالة: " + esc(ST[r.status] || r.status) + (r.reply ? "<br>" + esc(r.reply) : "") + "</div>" : '<div class="hp-err-b">لم نجد ملاحظة بهذا الرقم. تأكد من كتابته.</div>'; }, function () { q.innerHTML = '<div class="hp-err-b">تعذّر التحقق الآن. حاول لاحقًا.</div>'; });
  });
})(window, document);
