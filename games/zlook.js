/* ===== «الشكل الجديد» — نموذج واحد على لعبة «الجمع» للصف الأول.
   منشور للزوار (LIVE=true) بموافقة المالك؛ games/?zlk=0 تعيد السابق في متصفح واحد، وللتراجع الكامل LIVE=false.
   لا يغيّر الأسئلة ولا المستويات ولا النجوم: المحرّك القديم يعمل كما هو، وهذا الملف يغيّر الشكل
   ويضيف سحب العدد إلى الفراغ (اللمس يبقى يعمل). رسومات زاد المعتمدة فقط، بلا صوت جديد. ===== */
(function () {
"use strict";
var LIVE = true, on = LIVE;
try {
  var m = location.search.match(/[?&]zlk=([01])/);
  if (m) sessionStorage.setItem("zlk", m[1]);
  var v = sessionStorage.getItem("zlk");
  if (v !== null) on = v === "1";
} catch (e) { on = LIVE || /[?&]zlk=1/.test(location.search); }
if (!on) return;

var IMG = "../images/zad/";

function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

/* السحب: نسخة تتبع الإصبع، وتُقبل فوق الفراغ أو السلة. اللمس بلا سحب يمرّ لزر اللعبة كما هو */
function draggable(btn, targets) {
  var dragged = false;
  btn.addEventListener("click", function (e) { if (dragged) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  btn.addEventListener("pointerdown", function (e) {
    if (e.button > 0) return;
    var x0 = e.clientX, y0 = e.clientY, ghost = null, r = btn.getBoundingClientRect();
    dragged = false;
    function move(ev) {
      if (ev.pointerId !== e.pointerId) return;
      if (!ghost) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 10) return;
        dragged = true;
        ghost = el("div", "zlk-ghost", btn.innerHTML);
        ghost.style.width = r.width + "px"; ghost.style.height = r.height + "px";
        document.body.appendChild(ghost);
        btn.classList.add("zlk-lift");
      }
      ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
    }
    function up(ev) {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      if (!ghost) return;
      ghost.remove(); btn.classList.remove("zlk-lift");
      setTimeout(function () { dragged = false; }, 60);
      if (ev.type !== "pointerup") return;
      var hit = targets.some(function (t) {
        var b = t.getBoundingClientRect();
        return ev.clientX > b.left - 24 && ev.clientX < b.right + 24 && ev.clientY > b.top - 24 && ev.clientY < b.bottom + 24;
      });
      if (hit && btn.onclick) btn.onclick.call(btn);
    }
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  });
}

/* يلبس السؤال الحالي الشكل الجديد */
function dress(stage) {
  var eq = stage.querySelector(".eq"), box = stage.querySelector(".count-box"), opts = stage.querySelector("#opts");
  if (!eq || !box || !opts || stage.querySelector(".zlk-board") || eq.textContent.indexOf("+") < 0) return;
  var n = (eq.textContent.match(/\d+/g) || []).map(Number);
  if (n.length < 2 || !box.firstElementChild && !box.textContent.trim()) return;
  var a = n[0], b = n[1];
  var sample = box.firstElementChild || el("span", "", Array.from(box.textContent.trim())[0]);

  function group(count) {
    var g = el("div", "zlk-group");
    for (var i = 0; i < count; i++) { var item = el("span", "zlk-item"); item.appendChild(sample.cloneNode(true)); g.appendChild(item); }
    return g;
  }
  var board = el("div", "zlk-board");
  var groups = el("div", "zlk-groups");
  groups.appendChild(group(a)); groups.appendChild(el("b", "zlk-plus", "+")); groups.appendChild(group(b));
  var line = el("div", "zlk-eq", "<span>" + a + "</span><span>+</span><span>" + b + "</span><span>=</span>");
  var slot = el("span", "zlk-slot", ""); slot.setAttribute("aria-label", "مكان الجواب");
  line.appendChild(slot);
  /* زر إعادة السماع ينتقل إلى سطر المسألة حتى لا يغطي الأشياء المعدودة */
  var say = stage.querySelector(".zrp");
  if (say) { say.classList.add("zlk-say"); line.insertBefore(say, line.firstChild); }
  board.appendChild(groups); board.appendChild(line);

  var basket = el("div", "zlk-basket", '<img src="' + IMG + '1f9fa.webp" alt="سلة" draggable="false"><b hidden></b>');
  var how = el("p", "zlk-how", "اسحب العدد إلى الفراغ أو المسه");

  box.classList.add("zlk-old"); eq.classList.add("zlk-old");
  opts.parentNode.insertBefore(board, opts);
  opts.parentNode.insertBefore(basket, opts);
  opts.parentNode.insertBefore(how, opts);

  Array.prototype.forEach.call(opts.querySelectorAll(".opt"), function (btn) {
    draggable(btn, [slot, basket]);
    /* عند الصواب: يمتلئ الفراغ وتنتقل الأشياء إلى السلة */
    new MutationObserver(function () {
      if (!btn.classList.contains("ok") || slot.textContent) return;
      slot.textContent = String(a + b); slot.classList.add("full");
      /* نسخ من الأشياء تطير إلى السلة، والأصل يبقى ظاهرًا للعدّ */
      var to = basket.getBoundingClientRect();
      Array.prototype.forEach.call(board.querySelectorAll(".zlk-item"), function (it, i) {
        var f = it.getBoundingClientRect();
        var fly = it.cloneNode(true); fly.classList.add("zlk-fly");
        fly.style.left = f.left + "px"; fly.style.top = f.top + "px";
        document.body.appendChild(fly);
        setTimeout(function () {
          fly.style.transform = "translate(" + (to.left + to.width / 2 - f.left - f.width / 2) + "px," + (to.top + to.height / 2 - f.top - f.height / 2) + "px) scale(.35)";
          fly.style.opacity = "0";
        }, 30 + i * 45);
        setTimeout(function () { fly.remove(); }, 800 + i * 45);
      });
      var c = basket.querySelector("b"); c.textContent = String(a + b);
      setTimeout(function () { c.hidden = false; basket.classList.add("full"); }, 350);
    }).observe(btn, { attributes: true, attributeFilter: ["class"] });
  });
}

(window.ZEXT = window.ZEXT || []).push(function (A) {
  var game = A.K.find(function (x) { return x.id === "add"; });
  if (!game) return;
  var run = game.run;
  game.run = function (stage) {
    document.body.classList.add("zlk");
    var timer = 0;
    var watch = new MutationObserver(function () {
      /* الخروج من اللعبة يعيد الشكل العادي */
      if (!stage.isConnected) { document.body.classList.remove("zlk"); watch.disconnect(); return; }
      clearTimeout(timer); timer = setTimeout(function () { dress(stage); }, 0);
    });
    watch.observe(document.getElementById("app") || document.body, { childList: true, subtree: true });
    return run.apply(this, arguments);
  };
});
})();
