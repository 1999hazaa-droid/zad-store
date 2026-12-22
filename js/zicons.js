/* زاد التعليمية — مكتبة الرسومات الموحّدة (أيقونات واجهة ثلاثية الأبعاد بنمط الشريط السفلي).
   - ZI.LIB: الرسومات المعتمدة فقط (images/ill/ + images/zad/*.svg + وجه البومة). لا رسومات من خارج المنصة.
   - ZI.MAP: كل رمز تعبيري (Emoji) يُستخدم أيقونةً ← الرسمة المعتمدة التي تحل محله.
   - يستبدل الرموز في عناصر الواجهة فقط (عناوين، أزرار، روابط، بطاقات، قوائم)، ولا يلمس محتوى الأسئلة والقصص والألعاب
     ولا حقول الإدخال ولا نصوص رسائل واتساب. النص الأصلي يبقى للقارئ الصوتي عبر alt عند الحاجة.
   - رموز التقييم والعلامات النصية (★ ☆ ♥ ✓ ✔ ✕ ← →) تبقى نصًا لأنها جزء من الكتابة وليست أيقونات.
   - مرحلة المعاينة: لا تحمّله أي صفحة حية؛ تحقنه أدوات maint/icons-preview.html و maint/icon-audit.html فقط.
   - إعدادات لوحة التحكم (لاحقًا): window.ZI_OVERRIDE = {"🎮":"blocks"} يغيّر رسمة رمز دون تعديل الملف. */
(function () {
  "use strict";
  if (window.ZI && window.ZI.ready) return;
  var D = document;
  var BASE = "/zad-store/";
  try { BASE = new URL(D.currentScript.src).pathname.replace(/js\/zicons\.js$/, ""); } catch (e) { /* */ }

  /* الرسومات المعتمدة: المفتاح ← [المسار من جذر الموقع، الاسم العربي] */
  var LIB = {
    home: ["images/ill/home.svg", "الرئيسية"], blocks: ["images/ill/blocks.svg", "الألعاب"], books: ["images/ill/books.svg", "الكتب"],
    book: ["images/ill/book.svg", "كتاب"], notebook: ["images/ill/notebook.svg", "دفتر"], target: ["images/ill/target.svg", "الهدف"],
    star: ["images/ill/star.svg", "نجمة"], star0: ["images/ill/star0.svg", "نجمة فارغة"], bag: ["images/ill/bag.svg", "حقيبة"],
    balloon: ["images/ill/balloon.svg", "بالون"], bell: ["images/ill/bell.svg", "جرس"], board: ["images/ill/board.svg", "سبورة"],
    bottle: ["images/ill/bottle.svg", "رضّاعة"], brain: ["images/ill/brain.svg", "تفكير"], brush: ["images/ill/brush.svg", "فرشاة"],
    bulb: ["images/ill/bulb.svg", "فكرة"], cap: ["images/ill/cap.svg", "قبعة التخرج"], cart: ["images/ill/cart.svg", "السلة"],
    castle: ["images/ill/castle.svg", "قلعة"], chair: ["images/ill/chair.svg", "كرسي"], chart: ["images/ill/chart.svg", "تقدّم"],
    clock: ["images/ill/clock.svg", "وقت"], cloud: ["images/ill/cloud.svg", "سحابة"], desk: ["images/ill/desk.svg", "طاولة"],
    eraser: ["images/ill/eraser.svg", "ممحاة"], globe: ["images/ill/globe.svg", "العالم"], heart: ["images/ill/heart.svg", "قلب"],
    island: ["images/ill/island.svg", "جزيرة"], lamp: ["images/ill/lamp.svg", "مصباح"], laptop: ["images/ill/laptop.svg", "حاسوب"],
    lock: ["images/ill/lock.svg", "مقفل"], map: ["images/ill/map.svg", "خريطة"], microscope: ["images/ill/microscope.svg", "علوم"],
    music: ["images/ill/music.svg", "أناشيد"], n1: ["images/ill/n1.svg", "١"], n2: ["images/ill/n2.svg", "٢"], n3: ["images/ill/n3.svg", "٣"],
    n4: ["images/ill/n4.svg", "٤"], numbers: ["images/ill/numbers.svg", "أرقام"], ok: ["images/ill/ok.svg", "تم"],
    palette: ["images/ill/palette.svg", "ألوان"], pen: ["images/ill/pen.svg", "قلم"], pencil: ["images/ill/pencil.svg", "قلم رصاص"],
    pencils: ["images/ill/pencils.svg", "أقلام تلوين"], puzzle: ["images/ill/puzzle.svg", "أحجية"], rocket: ["images/ill/rocket.svg", "انطلاق"],
    ruler: ["images/ill/ruler.svg", "مسطرة"], scissors: ["images/ill/scissors.svg", "مقص"], search: ["images/ill/search.svg", "بحث"],
    smile: ["images/ill/smile.svg", "ابتسامة"], sound: ["images/ill/sound.svg", "صوت"], sparkle: ["images/ill/sparkle.svg", "تألّق"],
    sprout: ["images/ill/sprout.svg", "نموّ"], tablet: ["images/ill/tablet.svg", "جهاز لوحي"], teddy: ["images/ill/teddy.svg", "دمية"],
    tools: ["images/ill/tools.svg", "أدوات"], tree: ["images/ill/tree.svg", "شجرة"], trophy: ["images/ill/trophy.svg", "إنجاز"],
    owl: ["images/owl/owl-face.webp", "بومة زاد"],
    /* رموز وظيفية بنفس الهوية (images/zad) */
    plus: ["images/zad/plus.svg", "إضافة"], minus: ["images/zad/minus.svg", "طرح"], question: ["images/zad/question.svg", "سؤال"],
    exclaim: ["images/zad/exclaim.svg", "تنبيه"], info: ["images/zad/info.svg", "معلومة"], link: ["images/zad/link.svg", "رابط"],
    printer: ["images/zad/printer.svg", "طباعة"], save: ["images/zad/save.svg", "حفظ"], trash: ["images/zad/trash.svg", "حذف"],
    refresh: ["images/zad/refresh.svg", "تحديث"], repeat: ["images/zad/repeat.svg", "إعادة"], down: ["images/zad/down.svg", "تنزيل"],
    up: ["images/zad/up.svg", "رفع"], person: ["images/zad/person.svg", "الحساب"], letters: ["images/zad/letters.svg", "حروف"],
    abc: ["images/zad/abc.svg", "حروف"], check: ["images/zad/check.svg", "صحيح"], cross: ["images/zad/cross.svg", "خطأ"],
    inbox: ["images/zad/inbox.svg", "الوارد"], glowstar: ["images/zad/glowstar.svg", "مميّز"], times: ["images/zad/times.svg", "ضرب"],
    divide: ["images/zad/divide.svg", "قسمة"]
  };

  /* الرمز ← المفتاح. مفاتيح بلا محدد التنويع (FE0F). */
  var MAP = {
    "🏠": "home", "🏡": "home", "🎮": "blocks", "🕹": "blocks", "🎲": "blocks", "🧱": "blocks",
    "📚": "books", "📖": "book", "📘": "book", "📗": "book", "📕": "book", "📙": "book",
    "📝": "notebook", "📒": "notebook", "📓": "notebook", "📔": "notebook", "🗒": "notebook", "📄": "notebook", "📃": "notebook", "📑": "notebook", "📋": "notebook", "🗂": "notebook", "📁": "notebook", "📂": "notebook",
    "🎯": "target", "⭐": "star", "🌟": "star", "🎒": "bag", "🎈": "balloon", "🔔": "bell",
    "🍼": "bottle", "🧠": "brain", "🖌": "brush", "💡": "bulb", "🎓": "cap", "🛒": "cart", "🛍": "cart", "🏰": "castle", "🏯": "castle",
    "🪑": "chair", "📊": "chart", "📈": "chart", "⏰": "clock", "⏱": "clock", "⏳": "clock", "⌛": "clock", "🕐": "clock", "☁": "cloud",
    "🌍": "globe", "🌎": "globe", "🌏": "globe", "🌐": "globe", "❤": "heart", "💛": "heart", "💜": "heart", "💙": "heart", "🧡": "heart", "💚": "heart",
    "🏝": "island", "🌴": "island", "💻": "laptop", "🖥": "laptop", "🔒": "lock", "🔐": "lock", "🗺": "map", "🧭": "map",
    "🔬": "microscope", "🧪": "microscope", "⚗": "microscope", "🎵": "music", "🎶": "music", "🎼": "music",
    "1⃣": "n1", "2⃣": "n2", "3⃣": "n3", "4⃣": "n4", "🔢": "numbers", "🎨": "palette", "✍": "pen", "🖊": "pen", "🖋": "pen",
    "✏": "pencil", "✎": "pencil", "🖍": "pencils", "🧩": "puzzle", "🚀": "rocket", "📏": "ruler", "📐": "ruler", "✂": "scissors",
    "🔍": "search", "🔎": "search", "😊": "smile", "🙂": "smile", "😀": "smile", "😃": "smile", "😄": "smile",
    "✨": "sparkle", "💫": "sparkle", "🌱": "sprout", "🌿": "sprout", "📱": "tablet", "📲": "tablet", "🧸": "teddy",
    "🛠": "tools", "🔧": "tools", "🔨": "tools", "⚙": "tools", "🌳": "tree", "🌲": "tree", "🏆": "trophy", "🏅": "trophy", "🥇": "trophy", "🎖": "trophy",
    "🔊": "sound", "🔉": "sound", "🔈": "sound", "🎧": "sound", "🗣": "sound", "📢": "sound", "📣": "sound", "🦉": "owl",
    "➕": "plus", "➖": "minus", "❓": "question", "❔": "question", "❗": "exclaim", "⚠": "exclaim", "ℹ": "info", "🔗": "link",
    "🖨": "printer", "💾": "save", "🗑": "trash", "🔄": "refresh", "🔃": "refresh", "🔁": "repeat", "⬇": "down", "📥": "inbox", "⬆": "up",
    "👤": "person", "🔤": "letters", "🔠": "abc", "✅": "check", "❌": "cross", "✖": "cross", "🏫": "board"
  };

  /* مناطق المحتوى التي لا تُلمس: أسئلة وإجابات اللعب، القصص، القاموس، المحرر، حقول الإدخال، ورسائل الدردشة. */
  var SKIP = "script,style,noscript,textarea,input,select,option,code,pre,svg,title,[contenteditable],[data-zi-skip]," +
    ".stage,.zstage,.qz-q,.qz-opts,.opts,.opt,.choices,.answer,.answers,.question,.qtext,.story-text,.reader,.rd-page,.page-text," +
    ".lyrics,.word-ex,.ex,.wa-msg," +
    /* أجزاء تعمل عليها مهام أخرى الآن: الشريط السفلي والتذييل ونافذة المساعد */
    ".ztab,#zshell-tab,.zsf,.zfo,footer,#footer,#zas-p,#zas-btn";
  var RE = /(?:[0-9]\uFE0F?\u20E3|[\u2139\u2190-\u21FF\u2300-\u23FF\u2600-\u27BF\u2B50\u2605\u2606\u2665]\uFE0F?|[\uD83C-\uD83E][\uDC00-\uDFFF]\uFE0F?)/g;
  var OVR = {};
  function k(s) { return s.replace(/\uFE0F/g, ""); }
  function pick(e) { var key = OVR[k(e)] || MAP[k(e)]; return key && LIB[key] ? key : null; }

  var css = D.createElement("style");
  css.textContent = "img.zic3{display:inline-block;width:1.3em;height:1.3em;vertical-align:-.3em;object-fit:contain;flex:none;margin:0 .05em}" +
    "button img.zic3:only-child,a img.zic3:only-child{width:1.5em;height:1.5em;vertical-align:middle}" +
    "h1 img.zic3,h2 img.zic3{width:1.15em;height:1.15em}" +
    "[class*=ico]>img.zic3:only-child,[class*=emo]>img.zic3:only-child,.wi>img.zic3:only-child{width:100%;height:100%;max-width:56px;max-height:56px}";
  (D.head || D.documentElement).appendChild(css);

  var stat = { done: 0, keys: {}, miss: {} };
  /* أيقونات قديمة مسطّحة (خطية) لها مقابل معتمد بنفس المعنى. ما ليس له مقابل دقيق يبقى كما هو ويُذكر في الحصر. */
  var IMGSWAP = { "dig/dg_tablet.svg": "tablet", "dig/dg_phone.svg": "tablet", "dig/dg_laptop.svg": "laptop", "dig/dg_desktop.svg": "laptop",
    "dig/dg_screen.svg": "laptop", "dig/dg_pencil.svg": "pencil", "dig/dg_printer.svg": "printer", "dig/dg_pw.svg": "lock",
    "dig/dg_goal.svg": "target", "dig/dg_repeat.svg": "repeat", "dig/dg_up.svg": "up" };
  /* مربعات أقسام المتجر: رسم خطي داخل .tile-img ← رسمة معتمدة (البصمة = بداية أول مسار). */
  var TILE = [["M12 3a9 9", "palette"], ["M3 5.5c3", "book"], ["M2.5 9.5", "cap"], ["M7 9h6", "board"], ["M6.5 3.5", "notebook"]];
  function img(key, cls) { var i = D.createElement("img"); i.className = cls; i.src = BASE + LIB[key][0]; i.alt = ""; i.setAttribute("aria-hidden", "true"); i.decoding = "async"; i.setAttribute("data-zi", key); stat.done++; stat.keys[key] = (stat.keys[key] || 0) + 1; return i; }
  function swapImgs(r) {
    if (!r.querySelectorAll) return;
    r.querySelectorAll('img[src*="images/dig/"]').forEach(function (e) {
      var m = (e.getAttribute("src") || "").match(/dig\/dg_[a-z]+\.svg/); var key = m && IMGSWAP[m[0]]; if (!key) return;
      e.src = BASE + LIB[key][0]; e.setAttribute("data-zi", key); stat.done++; stat.keys[key] = (stat.keys[key] || 0) + 1;
    });
    r.querySelectorAll(".tile-img > svg").forEach(function (s) {
      var h = s.innerHTML, key = null; TILE.forEach(function (x) { if (!key && h.indexOf(x[0]) >= 0) key = x[1]; }); if (!key) return;
      s.parentNode.classList.add("zt3"); s.parentNode.replaceChild(img(key, "zic3t"), s);
    });
  }

  function fix(n) {
    var t = n.nodeValue; if (!t) return; RE.lastIndex = 0; if (!RE.test(t)) return; RE.lastIndex = 0;
    var p = n.parentNode; if (!p || p.nodeType !== 1 || (p.closest && p.closest(SKIP))) return;
    var out = D.createDocumentFragment(), last = 0, m, hit = 0;
    var only = t.replace(RE, "").trim() === "";
    while ((m = RE.exec(t))) {
      var key = pick(m[0]);
      if (!key) { if (/[\uD800-\uDBFF]|[\u2600-\u27BF]/.test(m[0])) stat.miss[k(m[0])] = (stat.miss[k(m[0])] || 0) + 1; continue; }
      hit = 1;
      if (m.index > last) out.appendChild(D.createTextNode(t.slice(last, m.index)));
      var i = D.createElement("img"); i.className = "zic3"; i.src = BASE + LIB[key][0]; i.decoding = "async"; i.loading = "lazy";
      i.width = 24; i.height = 24; i.setAttribute("data-zi", key);
      var labelled = p.closest && p.closest("[aria-label]");
      if (only && !labelled) { i.alt = LIB[key][1]; } else { i.alt = ""; i.setAttribute("aria-hidden", "true"); }
      out.appendChild(i); last = m.index + m[0].length; stat.done++; stat.keys[key] = (stat.keys[key] || 0) + 1;
    }
    RE.lastIndex = 0; if (!hit) return;
    if (last < t.length) out.appendChild(D.createTextNode(t.slice(last)));
    p.replaceChild(out, n);
  }
  function walk(r) {
    if (!r) return; var w = D.createTreeWalker(r, NodeFilter.SHOW_TEXT, null), a = [], n;
    while ((n = w.nextNode())) a.push(n); a.forEach(fix);
  }
  function go() {
    OVR = window.ZI_OVERRIDE || {};
    walk(D.body); swapImgs(D.body);
    var q = 0, mo = new MutationObserver(function () {
      if (q) return; q = 1;
      requestAnimationFrame(function () { q = 0; mo.disconnect(); walk(D.body); swapImgs(D.body); mo.observe(D.body, { childList: true, subtree: true, characterData: true }); });
    });
    mo.observe(D.body, { childList: true, subtree: true, characterData: true });
  }
  window.ZI = { ready: 1, LIB: LIB, MAP: MAP, BASE: BASE, stat: stat, walk: walk, key: pick };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", go); else go();
})();
