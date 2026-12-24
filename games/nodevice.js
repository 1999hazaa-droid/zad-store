/* «لا صوت للجهاز في أي لعبة»: games/?zdv=0 تطفئ صوت الجهاز، و ?zdv=1 تعيده.
   منشورة للزوار (LIVE=true) بموافقة المالك. تسجيلات الموقع ومقاطع «هلا» تعمل كما هي؛ ما ليس له تسجيل يبقى صامتًا. */
(function () {
  "use strict";
  var LIVE = true, off = LIVE;
  try {
    var m = location.search.match(/[?&]zdv=([01])/);
    if (m) sessionStorage.setItem("zdv", m[1]);
    var v = sessionStorage.getItem("zdv");
    if (v !== null) off = v === "0";
  } catch (e) { off = LIVE || /[?&]zdv=0/.test(location.search); }
  var S = window.speechSynthesis;
  if (!off || !S) return;
  /* لا ننطق شيئًا، لكن ننهي النداء حتى لا تتعلّق لعبة تنتظر انتهاء الكلام */
  S.speak = function (u) { setTimeout(function () { if (u && typeof u.onend === "function") u.onend({}); }, 400); };
})();
