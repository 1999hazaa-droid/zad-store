/* معاينة التصميم المصغّر: يضيف شريط البحث وعنوان قائمة الأدوات */
document.addEventListener("DOMContentLoaded", function () {
  var m = document.getElementById("lmain"); if (!m) return;
  var q = document.createElement("div"); q.className = "lh-q";
  q.innerHTML = '<div class="zw"><form action="../find/" method="get" role="search"><img src="../images/zad/i_search.webp" alt=""><input type="search" name="q" maxlength="60" enterkeyhint="search" aria-label="ابحث في المكتبة" placeholder="ابحث في المكتبة…"><button type="submit">بحث</button></form></div>';
  m.parentNode.insertBefore(q, m);
  var s = m.querySelector("details.zx-more>summary"); if (s) { s.hidden = false; s.textContent = "أدوات المكتبة: بحث متقدم ومهارات وخطط"; }
});
