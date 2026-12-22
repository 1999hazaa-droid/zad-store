/* حارس صفحات الحسابات
   1) يمنع عرض الصفحة داخل إطار من موقع آخر (GitHub Pages لا يسمح بترويسة X-Frame-Options).
   2) يقفل نموذج الدخول على هذا الجهاز 15 دقيقة بعد 5 محاولات فاشلة.
   القفل طبقة واجهة فقط: من يكلّم خادم Supabase مباشرة يتجاوزه. */
(function () {
  "use strict";
  try {
    if (window.top !== window.self && window.top.location.origin !== location.origin) throw new Error("framed");
  } catch (e) {
    document.documentElement.style.display = "none";
    return;
  }

  var KEY = "zad-login-lock", MAX = 5, WAIT = 15 * 60 * 1000;
  var real = window.fetch;
  if (!real) return;

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function write(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* التخزين غير متاح */ }
  }

  window.fetch = function (input) {
    var args = arguments;
    var url = typeof input === "string" ? input : String((input && input.url) || input);
    if (url.indexOf("/auth/v1/token?grant_type=password") < 0) return real.apply(window, args);

    var left = (read().until || 0) - Date.now();
    if (left > 0) {
      var msg = "محاولات كثيرة فاشلة. الدخول مقفل على هذا الجهاز، جرّب بعد " + Math.ceil(left / 60000) + " دقيقة.";
      return Promise.resolve(new Response(JSON.stringify({ code: 429, error_code: "client_locked", msg: msg }), {
        status: 429, headers: { "Content-Type": "application/json" }
      }));
    }

    return real.apply(window, args).then(function (r) {
      if (r.ok) write({});
      else if (r.status === 400 || r.status === 401) {
        var s = read(), now = Date.now();
        if (s.until || now - (s.at || 0) > WAIT) s = {};
        s.n = (s.n || 0) + 1;
        s.at = now;
        if (s.n >= MAX) s = { until: now + WAIT };
        write(s);
      }
      return r;
    });
  };
})();
