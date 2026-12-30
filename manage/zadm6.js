/* المرحلة السادسة: تحسينات عرض فقط على أقسام اللوحة — لا قراءة ولا كتابة لأي بيانات.
   1) الجداول تصبح بطاقات على الجوال (عنوان العمود بجانب قيمته).
   2) القوائم الطويلة التي لا بحث فيها تحصل على خانة «ابحث في القائمة». */
(function () {
  const MIN = 9;
  function tables(root) {
    root.querySelectorAll("table").forEach((t) => {
      const th = Array.from(t.querySelectorAll("thead th")).map((x) => x.textContent.trim());
      if (th.length < 2 || t.querySelector("input,select,textarea")) return;
      t.classList.add("z6t");
      t.querySelectorAll("tbody tr").forEach((r) => Array.from(r.children).forEach((c, i) => { if (th[i] && c.getAttribute("data-th") !== th[i]) c.setAttribute("data-th", th[i]); }));
    });
  }
  function filter(main) {
    const had = main.querySelector(".z6q");
    if (main.classList.contains("v-home") || main.classList.contains("v-more")) return;
    if (main.querySelector("input[type=search]:not(.z6q)")) { if (had) had.remove(); return; }
    const first = main.querySelector(".item");
    if (!first) return;
    const box = first.parentElement, rows = box.querySelectorAll(":scope > .item");
    if (rows.length < MIN) return;
    if (had) { apply(had); return; }
    const q = document.createElement("input");
    q.type = "search"; q.className = "z6q"; q.placeholder = "ابحث في القائمة…"; q.setAttribute("aria-label", "ابحث في القائمة");
    q.oninput = () => apply(q);
    box.insertBefore(q, first);
  }
  const nz = (s) => String(s || "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();
  function apply(q) {
    const v = nz(q.value.trim());
    q.parentElement.querySelectorAll(":scope > .item").forEach((r) => { r.classList.toggle("z6hide", !!v && !nz(r.textContent).includes(v)); });
  }
  const watch = () => {
    const main = document.getElementById("main");
    if (!main) return false;
    let t = 0;
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { tables(main); filter(main); }, 60); }).observe(main, { childList: true, subtree: true });
    return true;
  };
  if (!watch()) { const o = new MutationObserver(() => { if (watch()) o.disconnect(); }); o.observe(document.getElementById("app"), { childList: true }); }
})();
