/* غرفة «فصلي مع زاد»: ألواح CSS ثلاثية الأبعاد. كل المقاسات تُحسب من الشاشة،
   وارتفاع الأثاث محدود حسابيًا كي لا يحجب السبورة في المنظر الأمامي.
   السبورة التفاعلية تُضاف لاحقًا داخل #board. */
(function () {
  "use strict";
  var D = document, stage = D.getElementById("stage"), world = D.getElementById("world");
  var cfg = window.ZadCfg ? window.ZadCfg.get() : null;
  var MAP_IMG = '<img src="../images/class/oman-map.webp" alt="خريطة سلطنة عُمان">';
  var side = /[?&]view=side\b/.test(location.search) || !!(cfg && cfg.side);
  function welcome(b) { if (cfg && cfg.welcome.trim()) b.firstChild.textContent = cfg.welcome; }

  function el(parent, cls, w, h, tf, html) {
    var e = D.createElement("div"); e.className = cls;
    e.style.width = w + "px"; e.style.height = h + "px";
    if (tf) e.style.transform = tf;
    if (html) e.innerHTML = html;
    parent.appendChild(e); return e;
  }
  function at(parent, cls, x, y, w, h, html) {
    var e = el(parent, cls, w, h, "", html); e.style.left = x + "px"; e.style.top = y + "px"; return e;
  }
  function t3(x, y, z, r) { return "translate3d(" + x + "px," + y + "px," + z + "px)" + (r ? " " + r : ""); }

  /* الوضع الطولي (المنظر الأمامي): صورة الفصل المعتمدة، وفوقها السبورة والعلم والخريطة واللوحة والبومة.
     المقاسات بإحداثيات الصورة 720×1280، والسبورة تبقى كاملة العرض على كل شاشة. */
  function photo(W, H) {
    var s = Math.min(Math.max(W / 720, H / 1280), W / 680), x = (W - 720 * s) / 2;
    stage.style.perspective = stage.style.webkitPerspective = "none";
    world.style.transform = "none"; world.innerHTML = "";
    var im = D.createElement("img"); im.src = "../images/class/room-portrait.webp"; im.alt = ""; im.className = "p photo";
    im.style.left = x + "px"; im.style.width = 720 * s + "px"; im.style.height = 1280 * s + "px"; world.appendChild(im);
    function box(cls, l, t, w, h, html) { return at(world, cls, x + l * s, t * s, w * s, h * s, html); }
    function frame(cls, l, html) {
      var f = box("frame " + cls, l, 128, 128, 118, html);
      f.style.fontSize = Math.max(11, 21 * s) + "px"; f.style.borderWidth = Math.max(3, 6 * s) + "px";
    }
    /* نافذتان على جانبي الجدار (الصورة المعتمدة بلا نوافذ) */
    [46, 592].forEach(function (l) { box("win", l, 128, 82, 118).style.borderWidth = Math.max(3, 6 * s) + "px"; });
    frame("map", 136, MAP_IMG);
    box("flag", 274, 143, 172, 87).id = "flag";
    frame("", 456, "<b>حروفي</b>أ ب ت");
    var b = box("board over", 34, 271, 654, 304, "<span>أهلًا بكم في فصلي</span>");
    b.id = "board"; welcome(b); b.style.fontSize = Math.max(16, 40 * s) + "px";
    var td = box("tdesk obj", 326, 612, 108, 78, "<i></i><b></b>"); td.setAttribute("aria-label", "مكتب المعلم");
    var o = D.createElement("img"); o.src = "../images/owl/owl-explaining.webp"; o.alt = "بومة زاد"; o.className = "p owl obj";
    o.style.left = x + 244 * s + "px"; o.style.top = 598 * s + "px"; o.style.width = o.style.height = 92 * s + "px"; world.appendChild(o);
    D.documentElement.setAttribute("data-room", "photo");
  }

  function build() {
    var W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return;
    var port = H > W, low = !port && H < 450;
    if (port && !side) { photo(W, H); return; }
    var P = Math.max(W, H) * 1.1;               // بُعد الكاميرا
    var k = port ? 0.88 : 0.76;                  // تصغير الجدار الخلفي
    var depth = P / k - P, near = P * 0.52;
    /* مستطيلات على الشاشة */
    var L = port ? W * 0.05 : W * (1 - k) / 2, R = W - L, T = H * 0.02;
    var B = port ? H * 0.64 : H * (low ? 0.74 : 0.72);          // خط التقاء الجدار بالأرض
    var bw = port ? W * 0.9 : low ? W * 0.47 : Math.min((R - L) * 0.72, H * 0.58 * 1.65);
    var bh = port ? Math.min(bw * 0.78, H * 0.38) : H * (low ? 0.62 : 0.56);
    var by = port ? H * 0.17 : H * (low ? 0.04 : 0.08), bx = (W - bw) / 2;
    var ox = W / 2, oy = by + bh * 0.4;
    function ux(x) { return ox + (x - ox) / k; }   // من الشاشة إلى إحداثيات الجدار الخلفي
    function uy(y) { return oy + (y - oy) / k; }
    var x0 = ux(L), x1 = ux(R), y0 = uy(T), yf = uy(B), rw = x1 - x0, rh = yf - y0, len = depth + near;

    stage.style.perspective = P + "px"; stage.style.webkitPerspective = P + "px";
    stage.style.perspectiveOrigin = ox + "px " + oy + "px"; stage.style.webkitPerspectiveOrigin = ox + "px " + oy + "px";
    world.style.transformOrigin = ox + "px " + oy + "px " + (-depth / 2) + "px";
    world.style.transform = side ? t3(0, 0, -P * (port ? 0.22 : 0.1)) + " rotateY(" + (port ? 18 : 22) + "deg)" : "none";
    world.innerHTML = "";

    var floor = el(world, "p floor side", rw, len, t3(x0, yf, -depth, "rotateX(90deg)"));
    var ceil = el(world, "p ceil side", rw, len, t3(x0, y0, near, "rotateX(-90deg)"));
    [0.22, 0.62].forEach(function (f) { at(ceil, "lamp", rw * f, len * 0.6, rw * 0.16, len * 0.06); });
    var back = el(world, "p wall", rw, rh, t3(x0, y0, -depth));
    /* الجدار الأيسر يبدأ خارج حافة الشاشة بقليل: إن امتد أكثر لا يرسمه المتصفح فتختفي نوافذه */
    var M = W * 0.02, ln = port ? near : Math.max(0, Math.min(near, P * (1 - (ox - x0) / (ox + M)))), llen = depth + ln;
    var lw = el(world, "p lwall side", llen, rh, t3(x0, y0, ln, "rotateY(90deg)"));
    var rwl = el(world, "p rwall side", len, rh, t3(x1, y0, -depth, "rotateY(-90deg)"));
    [back, lw, rwl].forEach(function (w) { el(w, "band", 0, 0).removeAttribute("style"); });

    /* نوافذ على الجدار الأيسر (x يبدأ من جهة المشاهد) */
    [[0.3, 0.28], [0.68, 0.24]].forEach(function (f) { at(lw, "win", llen * f[0], rh * 0.18, llen * f[1], rh * 0.46); });
    at(lw, "sun", llen * 0.3, 0, llen * 0.5, rh);

    /* الجدار الخلفي: السبورة والعلم والخريطة واللوحات */
    function wx(x) { return ux(x) - x0; } function wy(y) { return uy(y) - y0; }
    function px(v) { return v / k; }
    function frame(x, y, w, h, cls, html) {
      var f = at(back, "frame " + cls, wx(x), wy(y), px(w), px(h), html);
      var fs = Math.max(12, Math.min(w * 0.14, h * 0.17, 22));
      f.style.fontSize = px(fs) + "px"; f.style.borderWidth = px(4) + "px"; return f;
    }
    function flag(x, y, w) { at(back, "flag", wx(x), wy(y), px(w), px(w * 0.504)).id = "flag"; }
    function clock(x, y, r) { at(back, "clock", wx(x - r), wy(y - r), px(r * 2), px(r * 2)).style.borderWidth = px(r * 0.16) + "px"; }
    var MAP = MAP_IMG, LET = "<b>حروفي</b>أ ب ت";
    if (port) {
      var zh = by - T - 16, fw = W * 0.25, mw = W * 0.27, mh = Math.min(zh * 0.7, mw);
      flag(W / 2 - fw / 2, T + 10, fw);
      frame(L + 8, T + 10, mw, mh, "map", MAP);
      frame(R - 8 - mw, T + 10, mw, mh, "", LET);
      if (zh > fw * 0.57 + 44) clock(W / 2, T + 10 + fw * 0.57 + 24, 16);
    } else {
      var gap = bx - L - 16;
      if (gap >= 56) {
        var gw = Math.min(gap, W * 0.16), gh = Math.min(gw * 0.85, bh * 0.4);
        flag(bx + bw + 8, by + 4, gw);
        clock(bx + bw + 8 + gw / 2, by + 4 + gw * 0.57 + 30, Math.min(20, gw * 0.18));
        frame(bx - 8 - gw, by + 4, gw, gh, "map", MAP);
        frame(bx - 8 - gw, by + gh + 16, gw, gh, "", LET);
      }
    }
    var b = at(back, "board", wx(bx), wy(by), px(bw), px(bh), "<span>أهلًا بكم في فصلي</span>");
    b.id = "board"; welcome(b); b.style.borderWidth = px(Math.max(5, bw * 0.01)) + "px"; b.style.fontSize = px(Math.max(16, bw * 0.055)) + "px";
    at(back, "tray", wx(bx + bw * 0.25), wy(by + bh - 2), px(bw * 0.5), px(8));

    /* لوحتان على الجدار الأيمن (x يبدأ من الجدار الخلفي) */
    if (!port) [["أرقامي", "١ ٢ ٣", 0.06], ["قيمنا", "احترام", 0.52]].forEach(function (p) {
      var f = at(rwl, "frame", depth * p[2], rh * 0.24, depth * 0.38, rh * 0.3, "<b>" + p[0] + "</b>" + p[1]);
      f.style.fontSize = Math.max(16, rh * 0.06) + "px"; f.style.borderWidth = "6px";
    });

    /* الأثاث: أقصى ارتفاع عند عمق z حتى لا يعلو أسفل السبورة على الشاشة */
    var limit = by + bh + Math.max(10, H * 0.03);
    function maxH(z) { return yf - (oy + (limit - oy) * (P - z) / P); }
    function sx(x, z) { return ox + (x - ox) / (P / (P - z)); }   // موضع أفقي على الشاشة -> عالم

    function desk(cx, z, w, h, cls) {          // cls: طاولة طالب أو مكتب المعلم
      h = Math.min(h, maxH(z + w * 0.3)); if (h < 14) return;
      var g = el(world, "p " + cls, 0, 0, t3(cx, yf, z)); g.style.transformStyle = "preserve-3d";
      var d = w * 0.52, top = -h;
      el(g, "p shadow", w * 1.15, d * 1.4, t3(-w * 0.575, -1, -d * 0.7, "rotateX(90deg)"));
      el(g, "p top obj", w, d, t3(-w / 2, top, -d / 2, "rotateX(90deg)"));
      el(g, "p front obj", w, h * 0.14, t3(-w / 2, top, d / 2));
      if (cls === "teacher") el(g, "p front obj", w * 0.92, h * 0.8, t3(-w * 0.46, top + h * 0.14, d * 0.42));
      else [-0.46, 0.4].forEach(function (f) {
        el(g, "p leg obj", w * 0.06, h * 0.86, t3(w * f, top + h * 0.14, d * 0.4));
        el(g, "p leg obj", w * 0.06, h * 0.86, t3(w * f, top + h * 0.14, -d * 0.4));
      });
    }
    function chair(cx, z, w, h) {
      h = Math.min(h, maxH(z)); if (h < 14) return;
      var g = el(world, "p chair", 0, 0, t3(cx, yf, z)); g.style.transformStyle = "preserve-3d";
      el(g, "p back obj", w, h * 0.42, t3(-w / 2, -h, 0));
      el(g, "p seat obj", w, w * 0.7, t3(-w / 2, -h * 0.48, -w * 0.7, "rotateX(90deg)"));
      [-0.42, 0.34].forEach(function (f) { el(g, "p leg obj", w * 0.08, h * 0.72, t3(w * f, -h * 0.72, 1)); });
    }
    /* صفوف الطاولات: [العمق على الشاشة z، مواضع الأعمدة، عرض الطاولة على الشاشة] */
    var rows = port
      ? [[-depth * 0.1, [0.39, 0.6], W * 0.17], [near * 0.3, W > 600 ? [0.36, 0.78] : [0.24, 0.76], W * (W > 600 ? 0.24 : 0.28)]]
      : low ? [[-depth * 0.2, [0.28, 0.48, 0.68], W * 0.13]]
            : [[-depth * 0.4, [0.28, 0.47, 0.66], W * 0.12], [near * 0.15, [0.25, 0.47, 0.69], W * 0.15]];
    rows.forEach(function (r) {
      var z = r[0], s = P / (P - z), w = r[2] / s;
      r[1].forEach(function (c) {
        var x = sx(W * c, z);
        desk(x, z, w, w * 0.62, "desk");
        chair(x, z + w * 0.62, w * 0.56, w * 0.66);
      });
    });
    /* مكتب المعلم في المقدمة قرب السبورة، والبومة بجانبه */
    var tz = -depth * (port ? 0.72 : 0.68), ts = P / (P - tz);
    var tw = (port ? W * 0.28 : Math.max(W * 0.13, 110)) / ts;
    desk(sx(port ? W * 0.82 : W * 0.85, tz), tz, tw, tw * 0.6, "teacher");
    var wide = port && W > 600, oz = wide ? near * 0.3 : port ? tz : -depth * 0.15, ow = (wide ? W * 0.22 : port ? W * 0.24 : low ? H * 0.3 : Math.min(W * 0.14, H * 0.3)) / (P / (P - oz));
    ow = Math.min(ow, maxH(oz));
    if (ow > 30) {
      var ox2 = sx(port ? W * 0.14 : W * 0.1, oz);
      var im = D.createElement("img"); im.src = "../images/owl/owl-explaining.webp"; im.alt = "بومة زاد";
      im.className = "p owl obj"; im.style.width = im.style.height = ow + "px";
      im.style.transform = t3(ox2 - ow / 2, yf - ow * 0.96, oz); world.appendChild(im);
    }
    D.documentElement.setAttribute("data-room", side ? "side" : "front");
  }

  var btn = D.getElementById("view");
  function label() { btn.textContent = side ? "منظر أمامي" : "منظر جانبي"; btn.setAttribute("aria-pressed", side); }
  btn.addEventListener("click", function () { side = !side; label(); build(); });
  var timer; window.addEventListener("resize", function () { clearTimeout(timer); timer = setTimeout(build, 150); });
  label(); build();
})();
