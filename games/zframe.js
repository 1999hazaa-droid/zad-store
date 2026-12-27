/* ===== «الشكل الجديد»: الإطار المشترك لكل الألعاب.
   منشور للزوار (LIVE=true) بموافقة المالك؛ games/?zlk=0 تعيد السابق في متصفح واحد، وللتراجع الكامل LIVE=false.
   شكل فقط: خلفية وبطاقات وأزرار وتقدّم ووضعيات البومة المعتمدة. لا يغيّر سؤالًا ولا مستوى ولا نجمة ولا طريقة لعب. ===== */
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
/* «بصمة ألعاب زاد» المرحلة ١: مفعّلة للزوار (B1=true)، تُلغى للتبويب بـ ?zb1=0 */
var B1 = true;
try {
  var q = location.search.match(/[?&]zb1=([01])/);
  if (q) sessionStorage.setItem("zb1", q[1]);
  var sv = sessionStorage.getItem("zb1");
  if (sv !== null) B1 = sv === "1";
} catch (e) { B1 = B1 || /[?&]zb1=1/.test(location.search); }
if (B1) { window.ZB1 = true; document.body.classList.add("zb1"); }
/* المرحلة ٢: الجوال العرضي، مفعّلة للزوار (B2=true)، تُلغى للتبويب بـ ?zb2=0 */
var B2 = true;
try {
  var q2 = location.search.match(/[?&]zb2=([01])/);
  if (q2) sessionStorage.setItem("zb2", q2[1]);
  var s2 = sessionStorage.getItem("zb2");
  if (s2 !== null) B2 = s2 === "1";
} catch (e) { B2 = B2 || /[?&]zb2=1/.test(location.search); }
if (B2) document.body.classList.add("zb2");
/* المرحلة ٤: المغامرات، مفعّلة للزوار (B4=true)، تُلغى للتبويب بـ ?zb4=0 */
var B4 = true;
try {
  var q4 = location.search.match(/[?&]zb4=([01])/);
  if (q4) sessionStorage.setItem("zb4", q4[1]);
  var s4 = sessionStorage.getItem("zb4");
  if (s4 !== null) B4 = s4 === "1";
} catch (e) { B4 = B4 || /[?&]zb4=1/.test(location.search); }
if (B4) document.body.classList.add("zbf4");
/* المرحلة ٣: الرسوم المجسمة، مفعّلة للزوار (B3=true)، تُلغى للتبويب بـ ?zb3=0 */
var B3 = true;
try {
  var q3 = location.search.match(/[?&]zb3=([01])/);
  if (q3) sessionStorage.setItem("zb3", q3[1]);
  var s3 = sessionStorage.getItem("zb3");
  if (s3 !== null) B3 = s3 === "1";
} catch (e) { B3 = B3 || /[?&]zb3=1/.test(location.search); }
if (B3) {
  document.body.classList.add("zb3");
  /* لمعة فوق الأشكال الهندسية: نسخة شفافة من الشكل نفسه، فلا يتغير لونه ولا حدوده ولا لمسه */
  var NS = "http://www.w3.org/2000/svg", defs = document.createElementNS(NS, "svg");
  defs.setAttribute("width", "0"); defs.setAttribute("height", "0"); defs.setAttribute("aria-hidden", "true");
  defs.style.position = "absolute";
  defs.innerHTML = '<defs><linearGradient id="zgl" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient></defs>';
  document.body.appendChild(defs);
  var SHAPES = "#stage .tg-shp, #stage .sortp .pc svg";
  var gloss = function () {
    Array.prototype.forEach.call(document.querySelectorAll(SHAPES), function (sv) {
      if (sv.getAttribute("data-zgl") || (sv.closest(".tg-sl:not(.in)"))) return;
      sv.setAttribute("data-zgl", "1");
      Array.prototype.slice.call(sv.querySelectorAll("path,circle,rect,polygon,ellipse")).forEach(function (el) {
        var c = el.cloneNode(false);
        c.removeAttribute("id"); c.removeAttribute("class");
        c.setAttribute("style", "fill:url(#zgl);stroke:none;pointer-events:none");
        el.parentNode.insertBefore(c, el.nextSibling);
      });
    });
  };
  new MutationObserver(gloss).observe(document.getElementById("app") || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  gloss();
}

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

/* المرحلة ٢: ألعاب الأسئلة. صورة معتمدة من كلمة في نص السؤال وحده (لا من الإجابات)، في ألعاب العلوم والقصص والمواقف والعربية فقط */
var PICS = " k6_g2food k6_g2org k6_g2wtr k6_g3eat k6_g3eng k6_g3flw k6_g3hab k6_g3mat k6_g3sun k6_g3sys k6_g3sch k6_g3rec k6_g4adp k6_g4cls k6_g4dig k6_g4eng k6_g4lgt k6_g4mat k6_g4res k6_g4resp k6_g4skm k6_g4snd k6_g4spc k6_g4web k6_g4wth k6_g3exp k6_g4exs k6_g3inf k6_g4prd k6_g2pred k6_g1coop k6_g2res k6_g2rsp k6_g2solv k6_g2story k6_g3dec k6_g3read k6_g3sit k6_g4cnf k6_g4coo k6_g4sit k6_g4feel k6_g4bud k6_g4dec2 k6_g4main k6_g4read k5_story k6_sit k6_x_sol k6_readq k6_g3main k6_g4end k6_g2logic k6_g3logic k6_g3out k6_g4logic k6_g4rid k6_g4ded k6_g1riddle k6_g1air k6_g1alive k6_g1beh k6_g2mat k6_g2saf k6_g3hyg k6_g3rsp k6_g3safe k6_g4elc k6_g4food k6_g4resp2 k6_g4tec fem plural opp missing k6_g2ant k6_g2syn k6_g2err k6_g2okay k6_g2punc k6_g4pun k6_g2cls k6_g3nv k6_g3wt k6_g3dual k6_g3fill k6_g3gerr k6_g3spell k6_g3msw k6_g3rel2 k6_g4ant k6_g4ge k6_g4sgp k6_g4spell k6_g4ten k6_g4voc k6_g4rel2 k6_g1sent k6_g1harak k6_g1madd k6_g2dual k6_g2ta k6_g4kinds k5_wordpick k6_dict k5_rhyme ";
var WORDS = {"جمل":"1f42a","سمكة":"1f41f","قرد":"1f435","أسد":"1f981","فيل":"1f418","بقرة":"1f404","خروف":"1f411","دجاجة":"1f414","ديك":"1f413","حصان":"1f434","أرنب":"1f430","قطة":"1f431","كلب":"1f436","نحلة":"1f41d","فراشة":"1f98b","ضفدع":"1f438","نسر":"1f985","بطريق":"1f427","سلحفاة":"1f422","دلفين":"1f42c","حوت":"1f40b","عنكبوت":"1f577","نبات":"x_plant","نبتة":"x_plant","شجرة":"1f333","زهرة":"1f337","بذرة":"x_seed","شمس":"2600","قمر":"1f319","أرض":"x_earth","ماء":"x_water","ثلج":"x_ice","رياح":"x_wind","كتاب":"1f4d6","قلم":"270f","سيارة":"1f697","طائرة":"2708","قطار":"1f682","حافلة":"1f68c","دراجة":"1f6b2","طبيب":"x_doctor","معلم":"x_teacher","معلمة":"x_teacher","شرطي":"x_police","فلاح":"x_farmer","حليب":"1f95b","عسل":"1f36f","خبز":"1f35e","تفاحة":"1f34e","موز":"1f34c","جزر":"1f955","أسنان":"1f9b7","قلب":"i_heart","دماغ":"1f9e0","عين":"x_eye","أنف":"x_nose","حقيبة":"1f392","مسجد":"1f54c","نار":"1f525","صابون":"1f9fc"};
function wordArt(text) {
  var list = text.replace(/[\u064B-\u0652\u0670\u0640]/g, "").match(/[\u0621-\u064A]+/g) || [];
  for (var i = 0; i < list.length; i++) {
    var w = list[i], forms = [w, w.replace(/^[وف]/, "")];
    forms.push(forms[1].replace(/^(ال|بال|كال|لل)/, ""), w.replace(/^(ال|بال|كال|لل|وال|فال)/, ""));
    for (var j = 0; j < forms.length; j++) if (Object.prototype.hasOwnProperty.call(WORDS, forms[j])) return WORDS[forms[j]];
  }
  return "";
}
function picture(stage, id) {
  if (PICS.indexOf(" " + id + " ") < 0) return;
  var card = stage.querySelector(".tg.tg-g1t");
  if (!card || card.dataset.zfq) return;
  card.dataset.zfq = "1";
  var box = card.querySelector(".g1sent");
  if (!box || card.querySelector(".tg-top img") || box.textContent.length > 60) return;
  var code = wordArt(box.textContent);
  if (!code) return;
  var img = document.createElement("img");
  img.className = "zf-pic"; img.alt = ""; img.setAttribute("aria-hidden", "true");
  img.src = "../images/zad/" + code + ".webp";
  card.insertBefore(img, card.firstChild);
}

/* احتفال الأطفال العُمانيين في ألعاب الأسئلة */
var KIDS = ["boy-joy-160", "girl1-joy-160"], turn = 0;
function kid() {
  if (document.querySelector(".zf-kid")) return;
  var img = document.createElement("img");
  img.className = "zf-kid"; img.alt = ""; img.setAttribute("aria-hidden", "true");
  img.src = "chars/poses/" + KIDS[turn++ % 2] + ".png";
  document.body.appendChild(img);
  setTimeout(function () { img.remove(); }, 1300);
}

/* «اسقِ الزهرة»: أصيص زاد المعتمد مكان الأصيص المرسوم. الساق والزهرة وألوانها كما هي */
function pots(stage) {
  Array.prototype.forEach.call(stage.querySelectorAll(".zfl-pot svg:not([data-zf])"), function (svg) {
    var drop = svg.querySelector(".nd"), img = document.createElementNS("http://www.w3.org/2000/svg", "image");
    if (!drop) return;
    svg.setAttribute("data-zf", "1");
    /* في المستوى الذي يسمّي لون الأصيص يُلوَّن بصورة جاهزة (مرشحات CSS لا تعمل داخل SVG على الآيفون) */
    var rim = svg.querySelector(":scope > rect"), plain = !rim || rim.getAttribute("fill").toUpperCase() === "#C45F2C";
    var tint = plain ? "" : "_" + "rbyp".charAt(+svg.parentNode.getAttribute("data-c"));
    var at = { href: "../images/zad/x_potonly" + tint + ".webp", x: 15, y: 115, width: 70, height: 55 };
    for (var k in at) img.setAttribute(k, at[k]);
    svg.insertBefore(img, drop);
    Array.prototype.forEach.call(svg.querySelectorAll(':scope > rect, :scope > ellipse, :scope > path[d^="M22 128"]'), function (e) { e.style.display = "none"; });
  });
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
  var gidNow = id;
  var cards = new MutationObserver(function () { picture(stage, gidNow); pots(stage); });
  cards.observe(stage, { childList: true, subtree: true });
  function set(gid) {
    gidNow = gid;
    picture(stage, gid);
    calm = CALM.test(gid);
    body.classList.add("znl");
    body.setAttribute("data-znl", scene(gid));
  }
  var answers = new MutationObserver(function (list) {
    list.forEach(function (r) {
      var el = r.target;
      if (el.tagName !== "BUTTON") return;
      var had = " " + (r.oldValue || "") + " ";
      if (el.classList.contains("ok") && had.indexOf(" ok ") < 0) { owl("owl-success"); if (!calm) { cheer(el); if (el.closest(".tg-g1t,.tg-st") || el.classList.contains("txt") || PICS.indexOf(" " + gidNow + " ") >= 0) kid(); } }
      else if ((el.classList.contains("no") || el.classList.contains("tg-no")) && had.indexOf(" no ") < 0 && had.indexOf(" tg-no ") < 0) owl("owl-encouraging");
    });
  });
  answers.observe(stage, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
  var leave = new MutationObserver(function () {
    if (!stage.isConnected && tries++ >= 0) stop();
  });
  leave.observe(document.getElementById("app") || body, { childList: true, subtree: true });
  function stop() {
    answers.disconnect(); leave.disconnect(); hudWatch.disconnect(); cards.disconnect();
    if (current && current.stage === stage) { current = null; body.classList.remove("znl"); body.removeAttribute("data-znl"); }
  }
  current = { stage: stage, set: set, stop: stop };
  set(id);
}

/* شاشتا التعريف («ابدأ اللعب» والمغامرة) تظهران قبل تشغيل اللعبة: نلبسها الإطار من أول ظهور */
new MutationObserver(function () {
  var intro = document.querySelector("#stage > .advst, #stage .zst-go, #stage .lvpick");
  if (!intro) return;
  var stage = intro.closest("#stage");
  if (!current || current.stage !== stage) watchStage(stage, (location.hash.match(/g=(\w+)/) || [])[1] || "adv");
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
