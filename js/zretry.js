/* إن بقيت الصفحة على «لحظة…» أو «جاري التحميل» أكثر من ١٥ ثانية: رسالة وزر «أعد المحاولة».
   لا تعيد التحميل وحدها ولا تمسح شيئًا؛ وإن وصلت البيانات بعدها تحلّ الصفحة مكان الرسالة. */
(function () {
  "use strict";
  var WAIT = 15000;
  setTimeout(function () {
    var box = document.getElementById("app") || document.getElementById("aview");
    if (!box || document.getElementById("zretry") || !/^[\s\S]{0,120}(لحظة…|جاري التحميل)/.test(box.textContent.trim())) return;
    var d = document.createElement("div");
    d.id = "zretry"; d.setAttribute("role", "status"); d.style.cssText = "text-align:center;margin:16px auto;padding:0 12px";
    d.innerHTML = '<p style="margin:0 0 10px;font-weight:700;color:#4B1E91">التحميل أبطأ من المعتاد. تأكد من الإنترنت.</p>' +
      '<button type="button" style="min-height:44px;padding:8px 22px;border:0;border-radius:99px;background:#4B1E91;color:#fff;font:inherit;font-weight:700;cursor:pointer">أعد المحاولة</button>';
    d.querySelector("button").onclick = function () { location.reload(); };
    box.appendChild(d);
  }, WAIT);
})();
