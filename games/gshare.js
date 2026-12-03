/* «نسخ رابط اللعبة»: ينسخ الرابط الأصلي games/#g=المعرّف فقط، ولا يرسل أي بيانات. */
(function () {
  function id() { var m = location.hash.match(/^#g=(\w+)$/); return m && m[1]; }
  function say(b, t) { var s = b.parentNode.querySelector(".gshm"); if (s) { s.textContent = t; setTimeout(function () { s.textContent = ""; }, 3500); } }
  function copy(b) {
    var g = id(); if (!g) return;
    var url = location.origin + location.pathname + "#g=" + g;
    function old() {
      try { var i = document.createElement("input"); i.value = url; i.setAttribute("readonly", ""); i.style.cssText = "position:fixed;opacity:0;top:0"; document.body.appendChild(i); i.select(); var ok = document.execCommand("copy"); document.body.removeChild(i); say(b, ok ? "تم نسخ الرابط" : "تعذّر النسخ تلقائيًا، انسخ الرابط من شريط العنوان"); } catch (e) { say(b, "تعذّر النسخ تلقائيًا، انسخ الرابط من شريط العنوان"); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { say(b, "تم نسخ الرابط"); }, old); else old();
  }
  function add() {
    if (!id()) return;
    var go = document.querySelector(".lvpick");
    if (!go || document.querySelector(".gshare")) return;
    var d = document.createElement("div"); d.className = "gshare";
    d.innerHTML = '<button type="button" class="gshb">🔗 نسخ رابط اللعبة</button><span class="gshm" role="status" aria-live="polite"></span>';
    go.appendChild(d);
    d.querySelector("button").addEventListener("click", function () { copy(this); });
  }
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
  add();
})();
