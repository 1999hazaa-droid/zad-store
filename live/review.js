/* مراجعة صور الزوار ومقاطعهم: للمدير فقط (الخادم يتحقق من دخوله) */
(function () {
  "use strict";
  var app = document.getElementById("app"), sb = null;
  if (document.documentElement.hasAttribute("data-zds")) app.className = "zds zds-form zds-mine";
  async function call(body, fn) {
    var s = await sb.auth.getSession(), t = s.data && s.data.session && s.data.session.access_token;
    if (!t) return { error: "not_admin" };
    var r = await fetch(window.ATHR_SUPABASE_URL + "/functions/v1/" + (fn || "zc-img"), { method: "POST", headers: { "Content-Type": "application/json", apikey: window.ATHR_SUPABASE_PUBLISHABLE_KEY, Authorization: "Bearer " + t }, body: JSON.stringify(body) });
    return r.json();
  }
  async function show() {
    var r, v;
    try { if (!sb) sb = await window.athrLoadSupabase(); r = await call({ action: "pending" }); } catch (e) { r = { error: "offline" }; }
    /* تعذّر المقاطع لا يوقف مراجعة الصور */
    try { v = r.error ? {} : await call({ action: "pending" }, "zc-vid"); } catch (e) { v = { error: "offline" }; }
    var vfail = !!v.error; if (vfail) v = { total: 0, items: [] };
    if (r.error === "not_admin") { app.innerHTML = "<h1>مراجعة الصور</h1><p>سجّل دخولك في لوحة المالك ثم ارجع لهذه الصفحة</p><a class='btn gold' href='../admin.html'>لوحة المالك</a>"; return; }
    if (r.error) { app.innerHTML = "<p>تعذّر التحميل</p><button type='button' class='btn gold' id='re'>حاول مرة أخرى</button>"; document.getElementById("re").onclick = show; return; }
    app.innerHTML = "<h1>مراجعة الصور والمقاطع</h1><p>بانتظارك: " + (r.total | 0) + " صور، " + (v.total | 0) + " مقاطع</p>" + (vfail ? "<p class='pend'>تعذّر تحميل المقاطع، أعد تحميل الصفحة</p>" : "") + "<div class='sets'>" + v.items.map(function (x) {
      return "<article class='set' data-fn='zc-vid' data-id='" + String(x.id).replace(/[^0-9a-f]/g, "") + "'>" + (/^https:\/\/[^'\"<>\s]+$/.test(x.url || "") ? "<video class='preview' controls muted playsinline preload='metadata' src='" + x.url + "#t=0.001'></video>" : "<p>تعذّر عرض المقطع</p>") +
        "<p><small>ارفض أي مقطع فيه وجوه أطفال أو أصواتهم</small></p>" + (x.reports ? "<p class='pend'>أبلغ عنه أحد المشاركين</p>" : "") + "<div class='acts'><button type='button' class='btn gold' data-ok='1'>اعتمد</button><button type='button' class='btn light2' data-ok=''>ارفض واحذف</button></div></article>";
    }).join("") + r.items.map(function (x) {
      return "<article class='set' data-id='" + String(x.id).replace(/[^0-9a-f]/g, "") + "'>" + (x.data ? "<img class='preview' alt='صورة للمراجعة' src='data:image/jpeg;base64," + String(x.data).replace(/[^A-Za-z0-9+/=]/g, "") + "'>" : "<p>تعذّر عرض الصورة</p>") +
        (x.reports ? "<p class='pend'>أبلغ عنها أحد المشاركين</p>" : "") + "<div class='acts'><button type='button' class='btn gold' data-ok='1'>اعتمد</button><button type='button' class='btn light2' data-ok=''>ارفض واحذف</button></div></article>";
    }).join("") + "</div><p class='err' id='e' role='alert'></p><a class='btn light mini' href='host.html'>رجوع</a>";
    app.querySelectorAll("[data-ok]").forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true;
        var card = b.closest("[data-id]"), res = await call({ action: "review", id: card.dataset.id, ok: !!b.dataset.ok }, card.dataset.fn);
        if (res.error) { b.disabled = false; document.getElementById("e").textContent = "تعذّر الحفظ"; return; }
        show();
      };
    });
  }
  show();
})();
