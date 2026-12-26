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

/* التقدّم: نجوم بعدد الأسئلة (حتى 10)، وإلا يبقى الشريط */
function stars() {
  var hud = document.querySelector("#dots .hud");
  if (!hud || hud.querySelector(".zf-stars")) return;
  var q = hud.querySelector(".hq"), bar = hud.querySelector(".hp i");
  var t = q && +(q.textContent.match(/(\d+)\s*$/) || [])[1];
  if (!bar || !(t > 1 && t <= 10)) return;
  var done = Math.round(parseFloat(bar.style.width || "0") / 100 * t), row = document.createElement("div"), h = "";
  for (var i = 0; i < t; i++) h += '<img alt="" src="../images/zad/' + (i < done ? "i_star" : "i_star0") + '.webp">';
  row.className = "zf-stars"; row.setAttribute("aria-hidden", "true"); row.innerHTML = h;
  hud.classList.add("zf-has"); hud.appendChild(row);
}

/* مكافأة الإجابة الصحيحة: علامة ونجوم فوق الزر، طبقة لا تلمس اللعبة. لا مؤثرات مع الآيات والأدعية */
var CALM = /^(ayahend|duaend|duawhen|whichsurah)$/;
function cheer(btn) {
  var r = btn.getBoundingClientRect();
  if (!r.width) return;
  var box = document.createElement("div");
  box.className = "zf-cheer"; box.setAttribute("aria-hidden", "true");
  box.style.left = r.left + r.width / 2 + "px"; box.style.top = r.top + r.height / 2 + "px";
  var h = '<img class="c" alt="" src="../images/zad/u_check.webp" style="margin-left:' + (r.width / 2 - 26) + 'px;margin-top:' + (-r.height / 2 + 4) + 'px">';
  for (var i = 0; i < 6; i++) {
    var a = i / 6 * Math.PI * 2;
    h += '<img class="s" alt="" src="../images/zad/i_star.webp" style="--x:' + Math.round(Math.cos(a) * Math.min(r.width / 2 + 24, 110)) + 'px;--y:' + Math.round(Math.sin(a) * (r.height / 2 + 34)) + 'px">';
  }
  box.innerHTML = h; document.body.appendChild(box);
  setTimeout(function () { box.remove(); }, 900);
}

function watchStage(stage, id) {
  if (current && current.stage === stage) { current.set(id); return; }
  if (current) current.stop();
  var body = document.body, tries = 0;
  var calm = false;
  var hudWatch = new MutationObserver(stars);
  var dots = document.getElementById("dots");
  if (dots) hudWatch.observe(dots, { childList: true });
  stars();
  function set(gid) {
    calm = CALM.test(gid);
    body.classList.add("znl");
    body.setAttribute("data-znl", scene(gid));
  }
  var answers = new MutationObserver(function (list) {
    list.forEach(function (r) {
      var el = r.target;
      if (el.tagName !== "BUTTON") return;
      var had = " " + (r.oldValue || "") + " ";
      if (el.classList.contains("ok") && had.indexOf(" ok ") < 0) { owl("owl-success"); if (!calm) cheer(el); }
      else if ((el.classList.contains("no") || el.classList.contains("tg-no")) && had.indexOf(" no ") < 0 && had.indexOf(" tg-no ") < 0) owl("owl-encouraging");
    });
  });
  answers.observe(stage, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
  var leave = new MutationObserver(function () {
    if (!stage.isConnected && tries++ >= 0) stop();
  });
  leave.observe(document.getElementById("app") || body, { childList: true, subtree: true });
  function stop() {
    answers.disconnect(); leave.disconnect(); hudWatch.disconnect();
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
