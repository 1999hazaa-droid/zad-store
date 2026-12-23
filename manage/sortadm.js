/* ترتيب ظهور اللعبة (عمود sort في game_meta) — يضاف إلى صفحة تعديل اللعبة. */
(function () {
"use strict";
function field(g, host, U) {
  const has = U.cur && "sort" in U.cur;
  const box = document.createElement("div");
  box.innerHTML = `<label class="f"><span>ترتيب الظهور (الأصغر أولًا، فارغ = الأصلي)</span><input type="number" min="0" max="9999" class="gord" value="${has && U.cur.sort != null ? Number(U.cur.sort) : ""}"></label><button type="button" class="btn gordsv">حفظ الترتيب</button>`;
  (host.querySelector("#gmv") || host.querySelector("#ghd")).after(box);
  box.querySelector(".gordsv").onclick = async () => {
    const v = box.querySelector(".gord").value.trim();
    const r = await U.sb.rpc("game_sort_save", { p_id: g.id, p_sort: v === "" ? null : +v });
    U.toast(r.error ? "تعذّر حفظ الترتيب (يلزم سكربت قاعدة البيانات)" : "تم حفظ الترتيب ✓");
  };
}
window.ZSORTADM = { field };
})();
