/* ===== «الشكل الجديد»: الإطار المشترك لكل الألعاب.
   معاينة فقط: LIVE=false، وتظهر بـ games/?zlk=1 في متصفح واحد (?zlk=0 تعيد السابق).
   شكل فقط: خلفية وبطاقات وأزرار وتقدّم ووضعيات البومة المعتمدة. لا يغيّر سؤالًا ولا مستوى ولا نجمة ولا طريقة لعب. ===== */
(function () {
"use strict";
var LIVE = false, on = LIVE;
try {
  var m = location.search.match(/[?&]zlk=([01])/);
  if (m) sessionStorage.setItem("zlk", m[1]);
  var v = sessionStorage.getItem("zlk");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]zlk=1/.test(location.search); }
if (!on) return;

var OWL = "../images/owl/";
var current = null;

/* الأعمار: البيت. الصفوف: المدرسة. المغامرات الكبيرة: القلعة */
function scene(id) {
  if (/^(g[2-4][nz]|k1_z)/.test(id)) return "castle";
  if (/^(k_|k4_|k5_|z1_|z3_)/.test(id)) return "cottage";
  return "school";
}

/* البومة تفرح عند الصواب وتشجّع عند الخطأ ثم تعود */
var back = 0;
function owl(pose) {
  var img = Array.prototype.filter.call(document.querySelectorAll("#buddy img"), function (i) { return i.offsetWidth > 0; })[0];
  if (!img || img.dataset.znl) return;
  img.dataset.znl = img.getAttribute("src");
  img.src = OWL + pose + ".webp";
  clearTimeout(back);
  back = setTimeout(function () { if (img.dataset.znl) { img.src = img.dataset.znl; delete img.dataset.znl; } }, 1400);
}

function watchStage(stage, id) {
  if (current && current.stage === stage) { current.set(id); return; }
  if (current) current.stop();
  var body = document.body, tries = 0;
  function set(gid) {
    body.classList.add("znl");
    body.setAttribute("data-znl", scene(gid));
  }
  var answers = new MutationObserver(function (list) {
    list.forEach(function (r) {
      var el = r.target;
      if (el.tagName !== "BUTTON") return;
      var had = " " + (r.oldValue || "") + " ";
      if (el.classList.contains("ok") && had.indexOf(" ok ") < 0) owl("owl-success");
      else if ((el.classList.contains("no") || el.classList.contains("tg-no")) && had.indexOf(" no ") < 0 && had.indexOf(" tg-no ") < 0) owl("owl-encouraging");
    });
  });
  answers.observe(stage, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
  var leave = new MutationObserver(function () {
    if (!stage.isConnected && tries++ >= 0) stop();
  });
  leave.observe(document.getElementById("app") || body, { childList: true, subtree: true });
  function stop() {
    answers.disconnect(); leave.disconnect();
    if (current && current.stage === stage) { current = null; body.classList.remove("znl"); body.removeAttribute("data-znl"); }
  }
  current = { stage: stage, set: set, stop: stop };
  set(id);
}

/* شاشة تعريف المغامرة ليست لعبة في القائمة: نلبسها الإطار من أول ظهور */
new MutationObserver(function () {
  var intro = document.querySelector("#stage > .advst");
  if (intro && (!current || current.stage !== intro.parentNode)) watchStage(intro.parentNode, "adv");
}).observe(document.getElementById("app") || document.body, { childList: true, subtree: true });

(window.ZEXT = window.ZEXT || []).push(function (A) {
  A.K.forEach(function (game) {
    var run = game.run;
    if (typeof run !== "function") return;
    game.run = function (stage) {
      if (stage && stage.nodeType === 1) watchStage(stage, game.id);
      return run.apply(this, arguments);
    };
  });
});
})();
