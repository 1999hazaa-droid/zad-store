/* زاد التعليمية — مكتبة الرسومات الموحّدة (أيقونات واجهة ثلاثية الأبعاد بنمط الشريط السفلي).
   - ZI.LIB: الرسومات المعتمدة فقط (images/ill/ + images/zad/*.svg + وجه البومة). لا رسومات من خارج المنصة.
   - ZI.MAP: كل رمز تعبيري (Emoji) يُستخدم أيقونةً ← الرسمة المعتمدة التي تحل محله.
   - يستبدل الرموز في عناصر الواجهة فقط (عناوين، أزرار، روابط، بطاقات، قوائم)، ولا يلمس محتوى الأسئلة والقصص والألعاب
     ولا حقول الإدخال ولا نصوص رسائل واتساب. النص الأصلي يبقى للقارئ الصوتي عبر alt عند الحاجة.
   - العلامات النصية (♥ ♡ ✓ ✔ ✕ ← →) تبقى نصًا لأنها جزء من الكتابة وليست أيقونات.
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
    abc: ["images/zad/abc.svg", "حروف"], abcen: ["images/zad/u_abc.webp", "الحروف الإنجليزية"], check: ["images/zad/check.svg", "صحيح"], cross: ["images/zad/cross.svg", "خطأ"],
    inbox: ["images/zad/inbox.svg", "الوارد"], glowstar: ["images/zad/glowstar.svg", "مميّز"], times: ["images/zad/times.svg", "ضرب"],
    divide: ["images/zad/divide.svg", "قسمة"], n10: ["images/zad/n10.svg", "١٠"]
  };

  /* الرمز ← المفتاح. مفاتيح بلا محدد التنويع (FE0F). */
  var MAP = {
    "🏠": "home", "🏡": "home", "🎮": "blocks", "🕹": "blocks", "🎲": "blocks", "🧱": "blocks",
    "📚": "books", "📖": "book", "📘": "book", "📗": "book", "📕": "book", "📙": "book",
    "📝": "notebook", "📒": "notebook", "📓": "notebook", "📔": "notebook", "🗒": "notebook", "📄": "notebook", "📃": "notebook", "📑": "notebook", "📋": "notebook", "🗂": "notebook", "📁": "notebook", "📂": "notebook",
    "🎯": "target", "⭐": "star", "🌟": "star", "★": "star", "☆": "star0", "🎒": "bag", "🎈": "balloon", "🔔": "bell",
    "🍼": "bottle", "🧠": "brain", "🖌": "brush", "💡": "bulb", "🎓": "cap", "🛒": "cart", "🛍": "cart", "🏰": "castle", "🏯": "castle",
    "🪑": "chair", "📊": "chart", "📈": "chart", "⏰": "clock", "⏱": "clock", "⏳": "clock", "⌛": "clock", "🕐": "clock", "☁": "cloud",
    "🌍": "globe", "🌎": "globe", "🌏": "globe", "🌐": "globe", "❤": "heart", "💛": "heart", "💜": "heart", "💙": "heart", "🧡": "heart", "💚": "heart",
    "🏝": "island", "🌴": "island", "💻": "laptop", "🖥": "laptop", "🔒": "lock", "🔐": "lock", "🗺": "map", "🧭": "map",
    "🔬": "microscope", "🧪": "microscope", "⚗": "microscope", "🎵": "music", "🎶": "music", "🎼": "music",
    "1⃣": "n1", "2⃣": "n2", "3⃣": "n3", "4⃣": "n4", "🔢": "numbers", "🔟": "n10", "🎨": "palette", "✍": "pen", "🖊": "pen", "🖋": "pen",
    "✏": "pencil", "✎": "pencil", "🖍": "pencils", "🧽": "eraser", "🧩": "puzzle", "🚀": "rocket", "📏": "ruler", "📐": "ruler", "✂": "scissors",
    "🔍": "search", "🔎": "search", "😊": "smile", "🙂": "smile", "😀": "smile", "😃": "smile", "😄": "smile",
    "✨": "sparkle", "💫": "sparkle", "🌱": "sprout", "🌿": "sprout", "📱": "tablet", "📲": "tablet", "🧸": "teddy",
    "🛠": "tools", "🔧": "tools", "🔨": "tools", "⚙": "tools", "🌳": "tree", "🌲": "tree", "🏆": "trophy", "🏅": "trophy", "🥇": "trophy", "🎖": "trophy",
    "🔊": "sound", "🔉": "sound", "🔈": "sound", "🎧": "sound", "🗣": "sound", "📢": "sound", "📣": "sound", "🦉": "owl",
    "➕": "plus", "➖": "minus", "❓": "question", "❔": "question", "❗": "exclaim", "⚠": "exclaim", "ℹ": "info", "🔗": "link",
    "🖨": "printer", "💾": "save", "🗑": "trash", "🔄": "refresh", "🔃": "refresh", "🔁": "repeat", "⬇": "down", "📥": "inbox", "⬆": "up",
    "👤": "person", "🔤": "letters", "🔠": "abcen", "🔡": "abcen", "✅": "check", "❌": "cross", "✖": "cross", "🏫": "board",
    "🆕": "sparkle", "📍": "map", "🏪": "cart", "👥": "person", "🛡": "lock", "🧾": "notebook", "📜": "notebook", "🕘": "clock"
  };

  /* أقسام لها رسمة خاصة (مربعات أقسام المتجر). المفتاح sec:<id> في لوحة التحكم يغيّر رسمتها. */
  var SEC = [["tile_color", /تلوين/, "pencils", "مربع قسم كتب التلوين"], ["tile_acts", /أنشطة|انشطة/, "book", "مربع قسم كتب الأنشطة"],
    ["tile_kids", /أطفال|اطفال/, "blocks", "مربع قسم الأطفال"], ["tile_grade", /صف|طلاب/, "cap", "مربع قسم الصفوف والطلاب"],
    ["tile_teacher", /معلم/, "board", "مربع قسم المعلم"], ["tile_packs", /حزم|توفير/, "bag", "مربع قسم الحزم والتوفير"]];
  /* لوحة التحكم تقرأ البيانات فقط دون أن تغيّر صفحتها */
  if (window.ZI_DATA_ONLY) { window.ZI_DATA = { LIB: LIB, MAP: MAP, SEC: SEC.map(function (x) { return [x[0], x[2], x[3]]; }), BASE: BASE }; return; }

  /* مناطق المحتوى التي لا تُلمس: أسئلة وإجابات اللعب، القصص، القاموس، المحرر، حقول الإدخال، ورسائل الدردشة. */
  var SKIP = "script,style,noscript,textarea,input,select,option,code,pre,svg,title,[contenteditable],[data-zi-skip]," +
    ".stage,.zstage,.qz-q,.qz-opts,.opts,.opt,.choices,.answer,.answers,.question,.qtext,.story-text,.reader,.rd-page,.page-text," +
    ".lyrics,.word-ex,.ex,.wa-msg," +
    /* أجزاء تعمل عليها مهام أخرى الآن: الشريط السفلي والتذييل ونافذة المساعد */
    ".ztab,#zshell-tab,.zsf,.zfo,footer,#footer,#zas-p,#zas-btn";
  var RE = /(?:[0-9]\uFE0F?\u20E3|[\u2139\u2190-\u21FF\u2300-\u23FF\u2600-\u27BF\u2B50\u2605\u2606\u2665]\uFE0F?|[\uD83C-\uD83E][\uDC00-\uDFFF]\uFE0F?)/g;
  var OVR = {}, OFF = {};

  /* احتياط: إن لم تكن للرمز رسمة واجهة، تُستخدم رسمته ثلاثية الأبعاد من مكتبة زاد (images/zad/<رمز>.webp) إن وُجدت. */
  var CP = "1f0cf 1f308 1f310 1f319 1f31b 1f327 1f331 1f333 1f334 1f337 1f338 1f339 1f33b 1f33c 1f33e 1f33f 1f346 1f347 1f349 1f34a 1f34b 1f34c 1f34e 1f34f 1f352 1f353 1f355 1f35e 1f36a 1f36b 1f36c 1f36f 1f37c 1f37d 1f382 1f383 1f388 1f389 1f392 1f3a8 1f3ad 1f3ae 1f3af 1f3b5 1f3ba 1f3c3 1f3c5 1f3c6 1f3d9 1f3dd 1f3e0 1f3e1 1f404 1f40a 1f40b 1f40d 1f411 1f413 1f414 1f418 1f419 1f41d 1f41f 1f422 1f423 1f425 1f426 1f427 1f428 1f42a 1f42c 1f42d 1f42f 1f430 1f431 1f432 1f434 1f435 1f436 1f437 1f438 1f439 1f43a 1f43b 1f43c 1f43e 1f43f 1f440 1f441 1f446 1f44f 1f451 1f455 1f463 1f464 1f468-1f469-1f467 1f469 1f4a1 1f4a7 1f4a8 1f4aa 1f4c5 1f4c6 1f4cb 1f4cf 1f4d6 1f4da 1f4ff 1f50d 1f511 1f525 1f52c 1f52d 1f54b 1f54c 1f552 1f55e 1f570 1f577 1f58c 1f590 1f5d3 1f5dd 1f5e3 1f5fa 1f604 1f60a 1f620 1f622 1f628 1f634 1f64f 1f680 1f681 1f682 1f68c 1f697 1f69c 1f6a2 1f6aa 1f6b2 1f6b6 1f6d2 1f914 1f927 1f932 1f941 1f952 1f955 1f95b 1f980 1f981 1f984 1f985 1f986 1f989 1f98a 1f98b 1f992 1f993 1f995 1f998 1f99a 1f9a0 1f9b4 1f9b7 1f9c0 1f9d2 1f9e0 1f9e9 1f9ed 1f9f0 1f9f8 1f9fa 1f9fc 1fa81 1faa5 1fabb 1fad0 1fae7 23f0 23f3 2600 2601 2696 26bd 26c8 2708 2709 270d 270f 2b50".split(" "), CPS = {};
  CP.forEach(function (c) { CPS[c] = 1; });
  function cp(e) { var a = [], s = k(e); for (var i = 0; i < s.length; i++) { var c = s.codePointAt(i); if (c > 0xffff) i++; if (c !== 0x200d) a.push(c.toString(16)); } return a.join("-"); }
  function k(s) { return s.replace(/\uFE0F/g, ""); }
  function pick(e) { var key = OVR[k(e)] || MAP[k(e)]; if (key && OFF[key]) return null; if (key && LIB[key]) return key; var c = cp(e); if (CPS[c]) { LIB["cp:" + c] = ["images/zad/" + c + ".webp", ""]; return "cp:" + c; } return null; }

  var css = D.createElement("style");
  css.textContent = "img.zic3{display:inline-block;width:1.3em;height:1.3em;vertical-align:-.3em;object-fit:contain;flex:none;margin:0 .05em}" +
    "button img.zic3:only-child,a img.zic3:only-child{width:1.5em;height:1.5em;vertical-align:middle}" +
    "h1 img.zic3,h2 img.zic3,h3 img.zic3{width:1.25em;height:1.25em;min-width:22px;min-height:22px}" +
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
      var h = s.innerHTML, key = null, a = s.closest("a,button"), lb = a ? a.textContent : "";
      /* اسم القسم أولًا كي لا تتكرر رسمة واحدة لقسمين */
      var sid = "";
      SEC.forEach(function (x) { if (!key && x[1].test(lb)) { sid = "sec:" + x[0]; key = OVR[sid] || x[2]; } });
      TILE.forEach(function (x) { if (!key && h.indexOf(x[0]) >= 0) key = x[1]; }); if (!key || OFF[key] || !LIB[key]) return;
      var ti = img(key, "zic3t"); if (sid) ti.setAttribute("data-zs", sid);
      s.parentNode.classList.add("zt3"); s.parentNode.replaceChild(ti, s);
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
      i.width = 24; i.height = 24; i.setAttribute("data-zi", key); i.setAttribute("data-zs", k(m[0]));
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
  /* اختيارات لوحة التحكم: نسخة محفوظة تُطبَّق فورًا، وتحديث صامت كل 15 دقيقة. معاينة لوحة التحكم (sessionStorage) فوقها. */
  var SBU = "https://zcnwzpevehudhnsuljdy.supabase.co", SBK = window.ATHR_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_BX7sdXrDSCMBBJVPGscMMg_jKbSmmam";
  function setOvr(o) {
    OVR = {}; OFF = {}; var m = (o && o.m) || {}, t = null;
    try { t = JSON.parse(sessionStorage.getItem("zad-zi-try") || "null"); } catch (e) { /* */ }
    Object.keys(m).forEach(function (x) { if (LIB[m[x]]) OVR[x] = m[x]; });
    ((o && o.off) || []).forEach(function (x) { if (x !== "owl") OFF[x] = 1; });
    if (t && typeof t === "object") { Object.keys(t.m || {}).forEach(function (x) { if (LIB[t.m[x]]) OVR[x] = t.m[x]; }); (t.off || []).forEach(function (x) { if (x !== "owl") OFF[x] = 1; }); (t.on || []).forEach(function (x) { delete OFF[x]; }); }
    var w = window.ZI_OVERRIDE || {}; Object.keys(w).forEach(function (x) { if (LIB[w[x]]) OVR[x] = w[x]; });
  }
  function repaint() {
    D.querySelectorAll("img[data-zs]").forEach(function (e) {
      var s = e.getAttribute("data-zs"), key;
      if (s.indexOf("sec:") === 0) { SEC.forEach(function (x) { if ("sec:" + x[0] === s) key = OVR[s] || x[2]; }); } else key = pick(s);
      if (key && LIB[key]) { if (e.getAttribute("data-zi") !== key) { e.src = BASE + LIB[key][0]; e.setAttribute("data-zi", key); if (e.alt) e.alt = LIB[key][1]; } }
      else if (s.indexOf("sec:") !== 0 && e.parentNode) e.parentNode.replaceChild(D.createTextNode(s), e); /* رسمة أُلغي اعتمادها: يعود الرمز */
    });
    walk(D.body);
  }
  function loadOvr() {
    var c = null; try { c = JSON.parse(localStorage.getItem("zad-zi-ovr") || "null"); } catch (e) { /* */ }
    setOvr(c);
    if (c && Date.now() - (c.t || 0) < 9e5 || !window.fetch) return;
    fetch(SBU + "/rest/v1/rpc/icon_overrides", { method: "POST", headers: { apikey: SBK, Authorization: "Bearer " + SBK, "Content-Type": "application/json" }, body: "{}" })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (o) {
        if (!o || typeof o !== "object") return; o.t = Date.now();
        try { localStorage.setItem("zad-zi-ovr", JSON.stringify(o)); } catch (e) { /* */ }
        if (!c || c.v !== o.v) { setOvr(o); repaint(); }
      }).catch(function () { /* */ });
  }
  function go() {
    loadOvr();
    walk(D.body); swapImgs(D.body);
    var q = 0, mo = new MutationObserver(function () {
      if (q) return; q = 1;
      setTimeout(function () { q = 0; mo.disconnect(); walk(D.body); swapImgs(D.body); mo.observe(D.body, { childList: true, subtree: true, characterData: true }); }, 30);
    });
    mo.observe(D.body, { childList: true, subtree: true, characterData: true });
  }
  window.ZI = { ready: 1, LIB: LIB, MAP: MAP, SEC: SEC, BASE: BASE, stat: stat, walk: walk, key: pick, ovr: function () { return OVR; }, reload: function () { try { localStorage.removeItem("zad-zi-ovr"); } catch (e) { /* */ } loadOvr(); repaint(); } };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", go); else go();
})();
