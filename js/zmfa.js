/* التحقق بخطوتين (رمز من تطبيق المصادقة) لحسابات الإدارة.
   يظهر الرمز فقط لمن فعّل التحقق على حسابه؛ غيره يدخل كما كان.
   الإلزام الفعلي في الخادم، وهذه الملفات واجهة فقط. */
(function () {
  "use strict";
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function digits(v) { return String(v || "").replace(/[٠-٩]/g, function (d) { return AR.indexOf(d); }).replace(/\D/g, ""); }
  function claims(t) { try { return JSON.parse(atob(String(t).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); } catch (e) { return {}; } }

  /* نموذج الرمز داخل عنصر host. verify(code) يرمي خطأ إن كان الرمز غير صحيح. */
  function form(host, verify, done, cancel) {
    host.innerHTML = '<div class="login" style="max-width:360px;margin:24px auto;padding:16px;text-align:center">' +
      '<div style="font-size:44px">🔐</div><h2>رمز التحقق</h2>' +
      '<p>اكتب الرمز من تطبيق المصادقة (6 أرقام).</p>' +
      '<input id="zm-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" dir="ltr" aria-label="رمز التحقق" ' +
      'style="width:100%;box-sizing:border-box;font-size:24px;letter-spacing:6px;text-align:center;padding:10px;border-radius:12px;border:1px solid #c9c3e6">' +
      '<p id="zm-err" role="alert" style="color:#c0392b;font-weight:700;min-height:24px"></p>' +
      '<button type="button" class="btn" id="zm-ok" style="width:100%;min-height:44px">تحقق</button>' +
      '<button type="button" class="btn g" id="zm-no" style="width:100%;min-height:44px;margin-top:10px">إلغاء وتسجيل الخروج</button></div>';
    var $ = function (id) { return host.querySelector("#" + id); };
    var busy = false;
    function go() {
      var code = digits($("zm-code").value);
      if (busy) return;
      if (code.length !== 6) { $("zm-err").textContent = "اكتب الرمز المكوّن من 6 أرقام."; return; }
      busy = true; $("zm-ok").disabled = true; $("zm-err").textContent = "";
      Promise.resolve(verify(code)).then(done, function () {
        busy = false; $("zm-ok").disabled = false;
        $("zm-err").textContent = "الرمز غير صحيح أو انتهت مدته. اكتب الرمز الحالي.";
      });
    }
    $("zm-ok").onclick = go;
    $("zm-code").onkeydown = function (e) { if (e.key === "Enter") go(); };
    $("zm-no").onclick = cancel;
    $("zm-code").focus();
  }

  /* صفحات supabase-js */
  async function pending(sb) {
    try {
      var r = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      return !!(r.data && r.data.nextLevel === "aal2" && r.data.currentLevel !== "aal2");
    } catch (e) { return false; }
  }
  function ask(sb, host, done, cancel) {
    form(host, async function (code) {
      var f = await sb.auth.mfa.listFactors();
      var t = f.data && (f.data.totp || []).filter(function (x) { return x.status === "verified"; });
      if (!t || !t.length) throw new Error("no_factor");
      var err;
      for (var i = 0; i < t.length; i++) {
        var r = await sb.auth.mfa.challengeAndVerify({ factorId: t[i].id, code: code });
        if (!r.error) return;
        err = r.error;
      }
      throw err;
    }, done, cancel);
  }

  /* صفحات تسجّل الدخول بطلبات REST: تأخذ رد الدخول وتعيد ردًا بمستوى aal2 */
  async function rest(url, key, login) {
    var h = { apikey: key, Authorization: "Bearer " + login.access_token, "Content-Type": "application/json" };
    var user = login.user;
    if (!user || !user.factors) {
      var u = await fetch(url + "/auth/v1/user", { headers: h });
      user = u.ok ? await u.json() : {};
    }
    var list = (user.factors || []).filter(function (x) { return x.status === "verified" && x.factor_type === "totp"; });
    if (!list.length || claims(login.access_token).aal === "aal2") return login;
    var box = document.createElement("div");
    box.style.cssText = "position:fixed;inset:0;z-index:99999;background:#fff;color:#2a2350;overflow:auto";
    box.dir = "rtl";
    document.body.appendChild(box);
    async function post(path, body) {
      var r = await fetch(url + "/auth/v1/factors/" + path, { method: "POST", headers: h, body: JSON.stringify(body) });
      if (!r.ok) throw new Error("mfa");
      return r.json();
    }
    var st = document.createElement("style");
    st.textContent = "#zm-box .btn{border:0;border-radius:12px;background:#4c1f91;color:#fff;font:700 15px Cairo,system-ui,sans-serif;cursor:pointer}#zm-box .btn.g{background:#fff;color:#4c1f91;border:1px solid #d9d2f0}";
    box.id = "zm-box"; box.appendChild(st);
    var inner = document.createElement("div"); box.appendChild(inner);
    return new Promise(function (resolve, reject) {
      var session;
      form(inner, async function (code) {
        for (var i = 0; i < list.length; i++) {
          try {
            var c = await post(list[i].id + "/challenge", {});
            session = await post(list[i].id + "/verify", { challenge_id: c.id, code: code });
            return;
          } catch (e) { if (i === list.length - 1) throw e; }
        }
      }, function () { box.remove(); resolve(session); }, function () { box.remove(); reject(new Error("mfa_cancel")); });
    });
  }

  /* بطاقة «حسابي»: التفعيل والإيقاف */
  async function card(box, sb, opt) {
    var toast = opt.toast || function () {};
    box.innerHTML = "<h3>🔐 التحقق بخطوتين</h3><p class='mut'>جاري التحقق…</p>";
    var f = await sb.auth.mfa.listFactors();
    if (f.error) { box.innerHTML = "<h3>🔐 التحقق بخطوتين</h3><p class='mut'>تعذّر قراءة الحالة. حاول لاحقًا.</p>"; return; }
    var all = f.data.all || [], on = all.filter(function (x) { return x.status === "verified"; });
    if (on.length) {
      box.innerHTML = "<h3>🔐 التحقق بخطوتين</h3><p>✅ مفعّل. يُطلب الرمز عند الدخول.</p>" +
        "<button type='button' class='btn g' id='zm-off'>إيقاف التحقق</button>" +
        "<p class='mut' id='zm-msg' role='alert'></p>";
      box.querySelector("#zm-off").onclick = async function () {
        if (!(await opt.confirm("إيقاف التحقق بخطوتين؟", "نعم، أوقفه"))) return;
        for (var i = 0; i < on.length; i++) {
          var r = await sb.auth.mfa.unenroll({ factorId: on[i].id });
          if (r.error) { box.querySelector("#zm-msg").textContent = "تعذّر الإيقاف. سجّل الخروج وادخل بالرمز ثم أعد المحاولة."; return; }
        }
        await sb.auth.refreshSession(); toast("تم الإيقاف"); card(box, sb, opt);
      };
      return;
    }
    box.innerHTML = "<h3>🔐 التحقق بخطوتين</h3><p class='mut'>يطلب رمزًا من تطبيق المصادقة مع كلمة المرور. مجاني.</p>" +
      "<button type='button' class='btn' id='zm-start'>تفعيل</button>";
    box.querySelector("#zm-start").onclick = async function () {
      for (var i = 0; i < all.length; i++) if (all[i].status !== "verified") await sb.auth.mfa.unenroll({ factorId: all[i].id });
      var r = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "ZAD " + new Date().toISOString().slice(0, 16) });
      if (r.error) { toast("تعذّر بدء التفعيل"); return; }
      var d = r.data;
      box.innerHTML = "<h3>🔐 تفعيل التحقق بخطوتين</h3>" +
        "<p><b>1.</b> أضف الحساب في تطبيق المصادقة:</p>" +
        "<a class='btn' id='zm-open' style='display:block;text-align:center'>فتح تطبيق المصادقة</a>" +
        "<button type='button' class='btn g' id='zm-copy' style='margin-top:8px'>نسخ المفتاح</button>" +
        "<p dir='ltr' id='zm-secret' style='word-break:break-all;text-align:center;font-family:monospace'></p>" +
        "<details><summary>من جهاز آخر: امسح رمز QR</summary><img id='zm-qr' alt='رمز QR' width='180' height='180' style='display:block;margin:8px auto;background:#fff;padding:6px'></details>" +
        "<p><b>2.</b> اكتب الرمز الظاهر في التطبيق:</p>" +
        "<label class='f'><input type='text' id='zm-first' inputmode='numeric' autocomplete='one-time-code' maxlength='6' dir='ltr' aria-label='رمز التحقق'></label>" +
        "<p id='zm-msg' role='alert' style='color:var(--no);font-weight:700'></p>" +
        "<button type='button' class='btn' id='zm-confirm'>تأكيد التفعيل</button>";
      var q = function (s) { return box.querySelector(s); };
      q("#zm-open").href = d.totp.uri;
      q("#zm-qr").src = d.totp.qr_code;
      q("#zm-secret").textContent = d.totp.secret;
      q("#zm-copy").onclick = function () { navigator.clipboard.writeText(d.totp.secret).then(function () { toast("نُسخ المفتاح"); }); };
      q("#zm-confirm").onclick = async function () {
        var code = digits(q("#zm-first").value);
        if (code.length !== 6) { q("#zm-msg").textContent = "اكتب الرمز المكوّن من 6 أرقام."; return; }
        var v = await sb.auth.mfa.challengeAndVerify({ factorId: d.id, code: code });
        if (v.error) { q("#zm-msg").textContent = "الرمز غير صحيح. اكتب الرمز الحالي من التطبيق."; return; }
        toast("تم التفعيل ✓"); card(box, sb, opt);
      };
    };
  }

  window.zMfa = { pending: pending, ask: ask, rest: rest, card: card };
})();
