/* ===== «هوية ألعاب زاد» — تُلبس الطبقة الموحّدة (zid.css) لكل لعبة في القائمة.
   الدليل: maint/GAMES_IDENTITY.md. شكل فقط: لا يغيّر سؤالًا ولا مستوى ولا نتيجة، ولا صوت ولا بيانات.
   منشور للزوار (LIVE=true) بموافقة المالك «انشر الهوية». ?zg=0 توقفها في تبويب واحد، وللتراجع الكامل LIVE=false. ===== */
(function () {
"use strict";
var LIVE = true, on = LIVE;
/* ما اعتمده المالك أو ينتظر اعتماده كنموذج. عند التعميم تصبح كل الألعاب (ALL=true) */
var ALL = true, MODEL = ["add"];
/* الآيات والأدعية: بلا قفز ولا حركة احتفال */
var CALM = /^(ayahend|duaend|duawhen|whichsurah|surahorder)$/;
try {
  var m = location.search.match(/[?&]zg=([01])/);
  if (m) sessionStorage.setItem("zg", m[1]);
  var v = sessionStorage.getItem("zg");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]zg=1/.test(location.search); }
if (!on) return;

var link = document.createElement("link");
link.rel = "stylesheet"; link.href = "zid.css?v=4";
document.head.appendChild(link);

var KID = "chars/poses/boy-", back = 0;
function watch(stage, id) {
  var body = document.body, kid = document.createElement("img");
  body.classList.add("zid");
  kid.className = "zid-kid"; kid.alt = ""; kid.setAttribute("aria-hidden", "true");
  kid.src = KID + "welcome-320.png";
  body.appendChild(kid);
  function pose(name, hop) {
    if (CALM.test(id)) return;
    kid.src = KID + name + "-320.png";
    kid.classList.remove("hop"); if (hop) { void kid.offsetWidth; kid.classList.add("hop"); }
    later(); clearTimeout(back); back = setTimeout(function () { kid.src = KID + "welcome-320.png"; kid.classList.remove("hop"); }, 1400);
  }
  /* لا تغطي الشخصية شيئًا من اللعبة: تظهر فقط إذا كان مكانها فارغًا */
  var tick = 0;
  function fit() {
    tick = 0;
    if (!kid.isConnected) return;
    kid.style.visibility = "";
    var k = kid.getBoundingClientRect();
    if (!k.width) return;
    var hit = Array.prototype.some.call(document.querySelectorAll("#stage *, #dots *, #buddy *"), function (e) {
      if (e.childElementCount && !/^(BUTTON|svg|CANVAS)$/.test(e.tagName)) return false;
      var r = e.getBoundingClientRect();
      return r.width > 1 && r.height > 1 && r.right > k.left && r.left < k.right && r.bottom > k.top && r.top < k.bottom;
    });
    if (hit) kid.style.visibility = "hidden";
  }
  function later() { if (!tick) tick = setTimeout(fit, 120); }
  var moved = new MutationObserver(later);
  moved.observe(stage, { childList: true, subtree: true });
  addEventListener("resize", later); addEventListener("scroll", later, true);
  kid.addEventListener("load", later); later(); setTimeout(fit, 900);
  var answers = new MutationObserver(function (list) {
    list.forEach(function (r) {
      var el = r.target, had = " " + (r.oldValue || "") + " ";
      if (el.tagName !== "BUTTON") return;
      if (el.classList.contains("ok") && had.indexOf(" ok ") < 0) pose("joy", true);
      else if (el.classList.contains("no") && had.indexOf(" no ") < 0) pose("soft", false);
    });
  });
  answers.observe(stage, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
  /* الخروج من اللعبة (رجوع أو تغيير الرابط) يعيد الشكل العادي */
  function stop() {
    if (!kid.isConnected) return;
    answers.disconnect(); leave.disconnect(); moved.disconnect(); clearTimeout(tick); removeEventListener("resize", later); removeEventListener("scroll", later, true); removeEventListener("hashchange", gone); kid.remove(); body.classList.remove("zid");
  }
  function gone() { if (!new RegExp("g=" + id + "(&|$)").test(location.hash)) stop(); }
  addEventListener("hashchange", gone);
  var leave = new MutationObserver(function () { if (!stage.isConnected) stop(); });
  leave.observe(document.getElementById("app") || body, { childList: true, subtree: true });
}

(window.ZEXT = window.ZEXT || []).push(function (A) {
  A.K.forEach(function (game) {
    var run = game.run;
    if (typeof run !== "function" || !(ALL || MODEL.indexOf(game.id) >= 0)) return;
    game.run = function (stage) {
      if (stage && stage.nodeType === 1 && !document.querySelector(".zid-kid")) watch(stage, game.id);
      return run.apply(this, arguments);
    };
  });
});
})();
