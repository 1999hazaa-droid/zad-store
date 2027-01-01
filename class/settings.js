/* فصلي مع زاد — إعدادات صاحب المنصة ووضع المعاينة. يُحمَّل قبل بقية الملفات.
   الإعدادات على هذا الجهاز فقط (لا قاعدة بيانات). المعاينة (?preview=1) لا تكتب على بيانات الجهاز ولا تتصل بالفصل الجماعي. */
(function () {
  "use strict";
  var W = window, D = document, KEY = "zad_class_settings", PREV = "zad_class_settings_prev";
  var q = new URLSearchParams(location.search), preview = q.get("preview") === "1";
  if (preview) {            // كل كتابة تبقى في الذاكرة وتختفي بإغلاق المعاينة
    var mem = {}, P = Storage.prototype, get = P.getItem, set = P.setItem, del = P.removeItem;
    P.getItem = function (k) { if (this !== W.localStorage) return get.call(this, k); return k in mem ? mem[k] : get.call(this, k); };
    P.setItem = function (k, v) { if (this !== W.localStorage) return set.call(this, k, v); mem[k] = String(v); };
    P.removeItem = function (k) { if (this !== W.localStorage) return del.call(this, k); mem[k] = null; };
    P.clear = function () { mem = {}; };
    /* تنقل داخلي في المعاينة، دون إضافة خطوات إلى سجل «رجوع» في الصفحة الأم */
    var stack = [], H = W.history, rep = H.replaceState.bind(H);
    H.pushState = function (st, t, u) { stack.push(H.state); rep(st, t, u); };
    H.back = function () { setTimeout(function () { if (!stack.length) return; rep(stack.pop(), ""); W.dispatchEvent(new PopStateEvent("popstate", { state: H.state })); }, 0); };
    D.documentElement.classList.add("cfg-preview");
  }
  var DEF = { title: "فصلي مع زاد", welcome: "أهلًا بكم في فصلي", side: false,
    room: { posters: true, clock: true, owl: true }, modes: { lesson: true, group: true, library: true, records: true },
    board: { color: "#1b1b1b", size: 6, tools: { erase: true, shape: true, text: true, cards: true, pics: true, select: true } },
    hide: { lessons: [], acts: [] } };
  function merge(d, x) {
    if (Array.isArray(d)) return Array.isArray(x) ? x.filter(function (v) { return typeof v === "string"; }) : d.slice();
    if (d && typeof d === "object") { var o = {}; for (var k in d) o[k] = merge(d[k], x && typeof x === "object" ? x[k] : undefined); return o; }
    return typeof x === typeof d ? x : d;
  }
  function read() { try { return merge(DEF, JSON.parse(localStorage.getItem(KEY))); } catch (e) { return merge(DEF, null); } }
  /* يحفظ النسخة السابقة ليمكن التراجع؛ يعيد false إذا لم يُحفظ */
  function save(c) {
    try { var old = localStorage.getItem(KEY); localStorage.setItem(PREV, old === null ? "{}" : old); localStorage.setItem(KEY, JSON.stringify(merge(DEF, c))); return true; } catch (e) { return false; }
  }
  function undo() { try { var p = localStorage.getItem(PREV); if (p === null) return false; var now = localStorage.getItem(KEY) || "{}"; localStorage.setItem(KEY, p); localStorage.setItem(PREV, now); return true; } catch (e) { return false; } }
  W.ZadCfg = { get: read, save: save, undo: undo, defaults: function () { return merge(DEF, null); }, preview: preview,
    canUndo: function () { try { return localStorage.getItem(PREV) !== null; } catch (e) { return false; } } };

  var c = read(), root = D.documentElement;
  ["posters", "clock", "owl"].forEach(function (k) { if (!c.room[k]) root.classList.add("cfg-no-" + k); });
  ["lesson", "group", "library", "records"].forEach(function (k) { if (!c.modes[k]) root.classList.add("cfg-no-" + k); });
  var h1 = D.querySelector(".cl-top h1"); if (h1) h1.textContent = c.title.trim() || DEF.title; D.title = h1 ? h1.textContent : D.title;

  W.addEventListener("load", function () {
    if (preview) {
      var id = q.get("lesson"), les = null;
      if (id === "draft") { try { les = JSON.parse(sessionStorage.getItem("zad_preview_draft")); } catch (e) { les = null; } }
      else if (id) les = W.ZadLessons.list.concat(W.ZadLibrary.mine()).filter(function (x) { return x.id === id; })[0];
      if (les) W.ZadLibrary.replay(les);
      var act = q.get("act"); if (act) W.ZadLessonUI.preview(act);
    } else if (q.get("admin") === "1") {
      var css = D.createElement("link"); css.rel = "stylesheet"; css.href = "admin.css?v=1"; D.head.appendChild(css);
      var s = D.createElement("script"); s.src = "admin.js?v=1"; D.body.appendChild(s);
    }
  });
})();
