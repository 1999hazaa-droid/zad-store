/* «مغامرات زاد – الطريق إلى المعرفة» داخل أقسام الألعاب: البطاقة تفتح صفحة اللعبة (games/drive/).
   الأعمار ٣–٦ والصف الأول (بقرار المالك «اعرضها للزوار»). للإزالة: احذف وسم هذا الملف من games/index.html. */
(function () {
  "use strict";
  var ID = "zdrive";
  (window.ZEXT = window.ZEXT || []).push(function (A) {
    function open() {
      if (navigator.onLine === false) { window.alert("هذه اللعبة تحتاج إلى إنترنت."); return; }
      location.assign("drive/index.html");
    }
    if (A.K.some(function (g) { return g.id === ID; })) return;
    A.K.push({ id: ID, ic: "🚗", t: "الطريق إلى المعرفة", s: "عُدّ وقُد سيارتك", c: "linear-gradient(135deg,#4B1E91,#4B1E91)", href: "drive/index.html", run: open });
    A.ZGI[ID] = "zad/1f697.webp";
    ["a3", "a4", "a5", "a6", "g1"].forEach(function (sid) {
      var Z = A.ZCAT[sid], x = A.st.find(function (s) { return s.id === sid; });
      if (!Z || !x) return;
      if (x.games.indexOf(ID) < 0) x.games.push(ID);
      /* قسم الأعداد إن وُجد، وإلا القسم الذي فيه ألعاب العد، وإلا الأول */
      var c = Z.cats.find(function (y) { return /^(nums?|math|calc|numbers)$/.test(y[0]); }) ||
        Z.cats.find(function (y) { return /أعداد|أرقام|العد|حساب|رياضيات/.test(y[1]); }) ||
        Z.cats.find(function (y) { return y[4].some(function (i) { return /nfish|count|num/.test(i); }); }) || Z.cats[0];
      if (c[4].indexOf(ID) < 0) c[4].unshift(ID);
    });
  });
})();
