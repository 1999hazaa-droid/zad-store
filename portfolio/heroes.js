/* تحكم صاحب الحساب في «أبطال زاد»: المشاركة مطفأة حتى يشغّلها، وتشغيلها يحتاج كلمة المرور. الإخفاء بضغطة. */
(function () {
"use strict";
const H = window.ZHERO; if (!H || !H.on) return;
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const opt = (a, sel) => a.map((w, i) => `<option value="${i}"${i === sel ? " selected" : ""}>${esc(w)}</option>`).join("");
let C = null, el = null;
async function draw(msg) {
  let mine;
  try { mine = await H.rpc("hero_mine"); } catch (e) { el.innerHTML = "<h2>أبطال زاد</h2><p class=\"hint\">معاينة: اللوحة تنتظر تجهيز قاعدة البيانات.</p>"; return; }
  const kids = await Promise.all(C.players.map(async (p) => ({ p, k: await H.kidHash(p) })));
  const cards = kids.map(({ p, k }, i) => {
    const m = mine.find((x) => x.kid === k);
    const state = !m ? "غير مشارك" : m.blocked ? "موقوف من الإدارة" : m.visible ? "ظاهر في اللوحة" : "مخفي من اللوحة";
    return `<form class="pfrm" data-i="${i}" data-k="${k}"><h3>${esc(p)} <small>${state}</small></h3>${m ? `<p class="hint">اسمه في اللوحة: <b>${esc(H.name(m))}</b> · ${m.pts} نقطة</p>` : ""}
      <label>الاسم المستعار <select name="w1">${opt(H.W1, m ? m.w1 : 0)}</select> <select name="w2">${opt(H.W2, m ? m.w2 : 0)}</select></label>
      <fieldset><legend>الرمز</legend><div class="pchk">${H.AV.map((a, n) => `<label><input type="radio" name="av" value="${n}"${n === (m ? m.avatar : 0) ? " checked" : ""}> <img src="${H.base}${a}" alt="رمز ${n + 1}" width="40" height="40"></label>`).join("")}</div></fieldset>
      <label>كلمة مرور حسابك (للتأكد أنك صاحب الحساب)<input class="nm" type="password" name="pw" autocomplete="current-password" dir="ltr"></label>
      <div class="btns"><button class="abtn go" type="submit">${!m ? "تشغيل المشاركة" : m.visible ? "حفظ" : "إظهار وحفظ"}</button>${m && m.visible ? '<button class="abtn" type="button" data-act="hide">إخفاء من اللوحة</button>' : ""}${m ? '<button class="abtn qzdanger" type="button" data-act="del">حذف مشاركته ونقاطه</button>' : ""}</div></form>`;
  }).join("");
  el.innerHTML = `<h2>أبطال زاد</h2><p class="hint">لوحة تعرض أفضل الأطفال تقدمًا للمسجلين. يظهر فيها اسم مستعار من قائمة ثابتة ورمز ونقاط فقط. لا يظهر الاسم الحقيقي ولا الصورة ولا العمر ولا المدرسة. تُحسب النقاط من وقت تشغيل المشاركة.</p>${cards || '<p class="hint">لا يوجد ملف لاعب بعد. أنشئ ملف طفلك من صفحة الألعاب وأنت مسجّل الدخول.</p>'}<p class="hint" role="status">${esc(msg || "")}</p>`;
  el.querySelectorAll("form").forEach((f) => {
    const kid = f.dataset.k;
    f.onsubmit = async (e) => {
      e.preventDefault();
      const v = new FormData(f);
      try {
        const r = await fetch(C.sb + "/auth/v1/token?grant_type=password", { method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" }, body: JSON.stringify({ email: C.email, password: v.get("pw") }) });
        if (!r.ok) return draw("كلمة المرور غير صحيحة.");
        await H.rpc("hero_join", { p_kid: kid, p_w1: +v.get("w1"), p_w2: +v.get("w2"), p_avatar: +v.get("av") });
        draw("تم الحفظ.");
      } catch (er) { draw(er.message || "تعذر الحفظ"); }
    };
    f.querySelectorAll("[data-act]").forEach((b) => (b.onclick = async () => {
      try {
        if (b.dataset.act === "hide") await H.rpc("hero_show", { p_kid: kid, p_on: false });
        else { if (!confirm("حذف مشاركة الطفل ونقاطه في أبطال زاد نهائيًا؟")) return; await H.rpc("hero_leave", { p_kid: kid }); }
        draw("تم.");
      } catch (er) { draw(er.message || "تعذر التنفيذ"); }
    }));
  });
}
window.ZHEROP = {
  mount(view, ctx) {
    C = ctx;
    el = document.createElement("section"); el.className = "art"; el.id = "heroes"; view.appendChild(el);
    draw().then(() => { if (location.hash === "#heroes") el.scrollIntoView(); });
  }
};
})();
