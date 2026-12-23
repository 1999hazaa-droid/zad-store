/* تصميم مصغّر لصفحات الاختبارات. معاينة: ?zqc=1 (وتبقى أثناء التنقل)، و?zqc=0 يطفئها. الزائر العادي لا يتغير. */
(function () {
  var W = window, D = document, q = location.search, on = false;
  try {
    if (/[?&]zqc=1\b/.test(q)) sessionStorage.setItem("zad-zqc", "1");
    if (/[?&]zqc=0\b/.test(q)) sessionStorage.removeItem("zad-zqc");
    on = sessionStorage.getItem("zad-zqc") === "1";
  } catch (e) { on = /[?&]zqc=1\b/.test(q); }
  if (!on) return;
  var ROOT = new URL("../", D.currentScript.src).href;
  D.documentElement.classList.add("zqc");
  var css = D.createElement("link"); css.rel = "stylesheet"; css.href = ROOT + "css/zqc.css?v=5"; D.head.appendChild(css);

  /* صفحة tests/ فقط: بحث سريع، فلاتر مدمجة، وسطر واحد لكل بطاقة */
  var LV = { a2: "سنة إلى سنتين", a3: "3 سنوات", a4: "4 سنوات", a5: "5 سنوات", a6: "6 سنوات", g1: "الصف الأول", g2: "الصف الثاني", g3: "الصف الثالث", g4: "الصف الرابع" };
  var SJ = { ar: "اللغة العربية", math: "الرياضيات", sci: "العلوم", gen: "المهارات العامة", en: "اللغة الإنجليزية", isl: "التربية الإسلامية", life: "المهارات الحياتية" };
  var IC = { basic: "i_star", practice: "i_target", full: "i_trophy" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function norm(s) { return String(s || "").toLowerCase().replace(/[\u064B-\u065F\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي"); }
  function countQ(n) { n = +n || 0; return n === 1 ? "سؤال واحد" : n === 2 ? "سؤالان" : n <= 10 ? n + " أسئلة" : n + " سؤالًا"; }
  function all() { try { return JSON.parse(localStorage.getItem("zad.qz.list")).r || []; } catch (e) { return []; } }
  function search(main, input, box) {
    var words = norm(input.value).split(/\s+/).filter(Boolean);
    if (!words.length) { box.innerHTML = ""; return; }
    var hit = all().filter(function (x) { var t = norm([x.title, x.skill, x.unit, x.lesson, LV[x.lv], SJ[x.subj]].join(" ")); return words.every(function (w) { return t.indexOf(w) >= 0; }); });
    box.innerHTML = "<p>" + (hit.length ? "النتائج: " + hit.length + (hit.length > 20 ? " (أول 20)" : "") : "لا يوجد اختبار بهذا الاسم.") + '</p><div class="qz-list">' + hit.slice(0, 20).map(function (x) {
      return '<button type="button" class="qz-card s-' + esc(x.subj) + '" data-go="#q=' + encodeURIComponent(x.slug) + '"><span class="qz-kd"><img src="' + ROOT + "images/zad/" + (IC[x.kind] || "i_star") + '.webp" alt=""></span><span><b>' + esc(x.title) + '</b><small class="zq-m">' + esc(LV[x.lv]) + " · " + esc(SJ[x.subj]) + " · " + countQ(x.n) + "</small></span></button>";
    }).join("") + "</div>";
  }
  function enhance(app) {
    var main = app.querySelector("main.zw");
    if (!main || main.getAttribute("data-zq")) return;
    var home = !!main.querySelector(".qz-lvs"), filt = main.querySelector(".qz-filt");
    if (!home && !filt) return;
    main.setAttribute("data-zq", "1");
    if (filt) main.classList.add("zq-browse");
    Array.prototype.forEach.call(main.querySelectorAll(".qz-card"), function (c) {
      var s = c.querySelectorAll("small"); if (s.length < 2) return;
      var where = s[0].textContent.split(" · "), info = s[1].textContent.split(" · ");
      var line = (home ? where.slice(0, 2) : [info[0]]).concat(info[info.length - 1]);
      var m = D.createElement("small"); m.className = "zq-m"; m.textContent = line.join(" · "); s[0].parentNode.appendChild(m);
    });
    if (filt) Array.prototype.forEach.call(filt.querySelectorAll(".qz-fr"), function (row) {
      var sel = D.createElement("select"), label = row.querySelector("b").textContent; sel.setAttribute("aria-label", label);
      Array.prototype.forEach.call(row.querySelectorAll(".qz-chip"), function (b) {
        var o = D.createElement("option"); o.value = b.getAttribute("data-go"); o.textContent = b.textContent === "الكل" ? label + ": الكل" : b.textContent; o.selected = b.classList.contains("on"); sel.appendChild(o);
      });
      sel.onchange = function () { location.hash = sel.value; };
      filt.appendChild(sel);
    });
    var f = D.createElement("label"); f.className = "zq-find";
    f.innerHTML = '<img src="' + ROOT + 'images/zad/i_search.webp" alt=""><input type="search" aria-label="ابحث عن اختبار" placeholder="ابحث عن اختبار…">';
    var box = D.createElement("div"); box.className = "zq-res"; box.setAttribute("aria-live", "polite");
    var kids = main.querySelector(".qz-kids"), after = kids ? kids.nextSibling : main.firstChild;
    main.insertBefore(f, after); main.insertBefore(box, after);
    var input = f.querySelector("input"); input.oninput = function () { search(main, input, box); };
  }
  function boot() {
    var app = D.getElementById("app"); if (!app) return;
    new MutationObserver(function () { enhance(app); }).observe(app, { childList: true });
    enhance(app);
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", boot); else boot();
})();
