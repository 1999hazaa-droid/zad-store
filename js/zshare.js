/* زر «نسخ رابط النشاط»: للمعلّم وولي الأمر. لا يرسل أي بيانات؛ ينسخ الرابط الأصلي فقط. */
(function () {
  var host = document.getElementById("aview");
  if (!host) return;
  function msg(t) {
    var s = document.getElementById("zshare-msg");
    if (s) { s.textContent = t; clearTimeout(s._t); s._t = setTimeout(function () { s.textContent = ""; }, 3500); }
  }
  function copy(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(url);
    }
    return new Promise(function (ok, no) {
      try {
        var i = document.createElement("input"); i.value = url; i.setAttribute("readonly", "");
        i.style.cssText = "position:fixed;opacity:0;top:0"; document.body.appendChild(i); i.select();
        var r = document.execCommand("copy"); document.body.removeChild(i); r ? ok() : no();
      } catch (e) { no(e); }
    });
  }
  function add() {
    var h = host.querySelector("h1");
    if (!h || host.querySelector(".zshare")) return;
    var d = document.createElement("div");
    d.className = "zshare";
    d.style.cssText = "margin:10px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap";
    d.innerHTML = '<button type="button" class="zshare-b" style="min-height:48px;padding:0 18px;border:2px solid #5B2BB8;border-radius:999px;background:#fff;color:#5B2BB8;font:800 16px Cairo,Tajawal,system-ui,sans-serif;cursor:pointer">🔗 نسخ رابط النشاط</button><span id="zshare-msg" role="status" aria-live="polite" style="font-weight:700;color:#2F7A3E"></span>';
    h.parentNode.insertBefore(d, h.nextSibling);
    d.querySelector("button").addEventListener("click", function () {
      var url = location.origin + location.pathname + location.search;
      if (navigator.share) {
        navigator.share({ title: document.title, url: url }).catch(function () {});
        return;
      }
      copy(url).then(function () { msg("تم نسخ الرابط ✓"); }, function () { msg("تعذّر النسخ، انسخ الرابط من شريط العنوان"); });
    });
  }
  add();
  new MutationObserver(add).observe(host, { childList: true, subtree: false });
})();
