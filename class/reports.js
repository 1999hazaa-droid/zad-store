/* فصلي مع زاد — التقييم والتقارير (المرحلة السابعة).
   على هذا الجهاز فقط: لا قاعدة بيانات، ولا أسماء أطفال («الطفل ١» و«الطفل ٢»…)، ولا ترتيب بين الأطفال.
   مشاهدة الدرس لا تُعدّ إتقانًا: المهارة تُحسب من إجابات المحاولة الأولى، ومن أكثر من مرة. */
(function () {
  "use strict";
  var D = document, W = window, Z, KEY = "zad_class_scores", KID = "zad_class_learner", SKIP = "zad_class_skip";
  var SUBJECT = { arabic: "العربية", math: "الرياضيات", science: "العلوم", skills: "المهارات" };
  var ACT = { letters: ["arabic", "الحروف"], words: ["arabic", "الكلمات"], count: ["math", "العد"], math: ["math", "الحساب"], match: ["arabic", "القراءة"], sort: ["skills", "التصنيف"] };

  function h(tag, attrs, kids) {
    var e = D.createElement(tag);
    for (var k in attrs || {}) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function btn(cls, label, fn) { var b = h("button", { type: "button", "class": cls, text: label }); b.addEventListener("click", fn); return b; }
  function d(n) { return String(n).replace(/\d/g, function (x) { return "٠١٢٣٤٥٦٧٨٩"[x]; }); }
  function day(t) { return new Date(t).toLocaleDateString("ar-OM", { day: "numeric", month: "long" }); }

  /* null = البيانات موجودة لكنها لا تُقرأ: نقول ذلك ولا نعرض أصفارًا */
  function read(key) {
    var raw; try { raw = localStorage.getItem(key); } catch (e) { return null; }
    if (raw === null) return [];
    try { var l = JSON.parse(raw); return Array.isArray(l) ? l : null; } catch (e) { return null; }
  }
  function write(key, l) { try { localStorage.setItem(key, JSON.stringify(l)); return true; } catch (e) { return false; } }
  function kid() { var k = 1; try { k = +localStorage.getItem(KID) || 1; } catch (e) { /* */ } return k >= 1 && k <= 4 ? k : 1; }
  function setKid(k) { try { localStorage.setItem(KID, k); } catch (e) { /* */ } }
  function kidChips(onchange) {
    var box = h("div", { "class": "ls-chips zr-kids", role: "group", "aria-label": "من يتعلم؟" });
    [1, 2, 3, 4].forEach(function (n) {
      var b = btn("ls-chip", "الطفل " + d(n), function () { setKid(n); [].forEach.call(box.children, function (c, i) { c.setAttribute("aria-pressed", i + 1 === n); }); if (onchange) onchange(); });
      b.setAttribute("aria-pressed", kid() === n); box.appendChild(b);
    });
    return box;
  }

  /* ───── تسجيل محاولة نشاط أو درس ───── */
  function start(meta) {
    var act = meta.act && ACT[meta.act];
    var run = { id: "r" + Date.now() + Math.random().toString(36).slice(2, 5), at: Date.now(), kid: kid(), level: meta.level, src: meta.act ? "act" : "lesson", ref: meta.act || meta.ref,
      title: meta.title, subject: act ? act[0] : meta.subject, topic: (act ? act[1] : meta.topic) || "", total: 0, first: 0, done: false, wrong: [], seen: {} };
    function save() {
      if (!run.total && !run.done) return true;
      var l = read(KEY); if (l === null) return false;       // لا نكتب فوق سجل لا نستطيع قراءته
      var copy = {}; for (var k in run) if (k !== "seen") copy[k] = run[k];
      l = l.filter(function (x) { return x.id !== run.id; }); l.unshift(copy);
      return write(KEY, l.slice(0, 300));
    }
    return {
      answer: function (key, firstTry, q, right) {
        if (run.seen[key]) return; run.seen[key] = 1; run.total++;
        if (firstTry) run.first++; else if (run.level !== "a" && run.wrong.length < 12) run.wrong.push({ q: q, right: right });
        save();
      },
      finish: function (done) { if (done !== false) run.done = true; return save(); },
      data: run
    };
  }
  /* تغذية راجعة مناسبة للعمر: الصغار تشجيع دون أرقام، والأكبر عدد الإجابات من أول محاولة وما يُراجَع */
  function summary(r) {
    var x = r.data, out = [];
    if (!x.total) return null;
    var good = x.first / x.total;
    if (x.level === "a") out.push(h("p", { text: "⭐ شاركتَ ولعبتَ. أحسنت!" }));
    else if (x.level === "b") out.push(h("p", { "class": "zr-stars", text: good >= 0.8 ? "⭐⭐⭐ رائع!" : good >= 0.5 ? "⭐⭐ أحسنت، استمر!" : "⭐ محاولة طيبة، نتدرّب مرة أخرى" }));
    else {
      out.push(h("p", { text: "من أول محاولة: " + d(x.first) + " من " + d(x.total) }));
      out.push(h("p", { text: good >= 0.8 ? "عمل متقن ⭐" : good >= 0.5 ? "أحسنت، وقليل من التدريب يكفي" : "لا بأس، كل محاولة تعلّمنا" }));
    }
    if (x.wrong.length && x.level !== "a") out.push(h("ul", { "class": "zr-wrong" }, x.wrong.slice(0, 5).map(function (w) { return h("li", { text: "راجع: " + w.q + " ← " + w.right }); })));
    return h("div", { "class": "zr-summary" }, out);
  }

  /* ───── الحساب ───── */
  function skills(runs) {
    var map = {};
    runs.forEach(function (r) {
      if (r.level === "a" || !r.total) return;
      var k = r.subject + "|" + r.topic, s = map[k] || (map[k] = { subject: r.subject, topic: r.topic || SUBJECT[r.subject], total: 0, first: 0, times: 0, level: r.level, at: 0 });
      s.total += r.total; s.first += r.first; s.times++; if (r.at > s.at) { s.at = r.at; s.level = r.level; }
    });
    return Object.keys(map).map(function (k) {
      var s = map[k]; s.pct = Math.round(100 * s.first / s.total);
      s.state = s.total < 5 || s.times < 2 ? "few" : s.pct >= 80 ? "good" : s.pct < 55 ? "need" : "mid";
      return s;
    }).sort(function (a, b) { return a.pct - b.pct; });
  }
  var STATE = { good: "أتقنها", mid: "يتعلمها", need: "تحتاج تدريبًا", few: "البيانات لا تكفي للحكم" };

  function bars(rows, max) {            // رسم أعمدة أفقية بسيط
    return h("div", { "class": "zr-bars" }, rows.map(function (r) {
      var fill = h("i"); fill.style.width = (max ? Math.round(100 * r[1] / max) : 0) + "%"; if (r[3]) fill.className = r[3];
      return h("div", { "class": "zr-bar" }, [h("span", { text: r[0] }), h("div", {}, [fill]), h("b", { text: r[2] })]);
    }));
  }
  function stat(n, label) { return h("div", { "class": "zr-stat" }, [h("b", { text: d(n) }), h("small", { text: label })]); }
  function card(title, kids) { return h("section", { "class": "zr-card" }, [h("h3", { text: title })].concat(kids)); }
  function note(t) { return h("p", { "class": "lb-note", text: t }); }
  function library() { var off = W.ZadCfg ? W.ZadCfg.get().hide.lessons : []; return W.ZadLessons.list.filter(function (l) { return off.indexOf(l.id) < 0; }); }

  /* توصيات من مكتبة الدروس، مع سبب كل منها، ويمكن تجاهلها */
  function recommend(sk, runs, lessonsDone, level) {
    var skip = read(SKIP) || [], out = [], used = {};
    function add(les, why) { if (!used[les.id] && skip.indexOf(les.id) < 0 && out.length < 3) { used[les.id] = 1; out.push({ les: les, why: why }); } }
    var order = { a: 0, b: 1, c: 2, d: 3 };
    sk.filter(function (s) { return s.state === "need" || s.state === "mid"; }).forEach(function (s) {
      var near = library().filter(function (l) { return l.subject === s.subject && Math.abs(order[l.level] - order[s.level]) <= 1; });
      near.sort(function (a, b) { return (b.topic === s.topic) - (a.topic === s.topic) || Math.abs(order[a.level] - order[s.level]) - Math.abs(order[b.level] - order[s.level]); });
      if (near[0]) add(near[0], "لأن «" + s.topic + "» " + (s.state === "need" ? "تحتاج تدريبًا" : "ما زالت قيد التعلم") + ": " + d(s.first) + " من " + d(s.total) + " من أول محاولة");
    });
    if (level) library().filter(function (l) { return l.level === level && !lessonsDone[l.id]; }).forEach(function (l) { add(l, "لم يجرّبه بعد، ويناسب مستواه الأخير"); });
    return out;
  }
  function skipIt(id) { var l = read(SKIP) || []; l.push(id); return write(SKIP, l); }

  /* ───── تقرير الطفل (ولي الأمر) ───── */
  function child(box, ctx) {
    var all = read(KEY), sessions = read("zad_class_sessions");
    box.textContent = ""; box.appendChild(kidChips(function () { child(box, ctx); }));
    if (all === null || sessions === null) { box.appendChild(h("p", { "class": "zr-error", role: "alert", text: "تعذّرت قراءة بيانات التقدم على هذا الجهاز. لم نغيّر شيئًا." })); return; }
    var k = kid(), runs = all.filter(function (r) { return r.kid === k; }), done = {}, lessons = [];
    sessions.filter(function (s) { return s.type === "solo" && (s.kid || 1) === k; }).forEach(function (s) {
      s.lessons.forEach(function (l) { if (l.done.length >= l.steps) { if (!done[l.id]) lessons.push(l); done[l.id] = 1; } });
    });
    var finished = runs.filter(function (r) { return r.done; });
    if (!runs.length && !lessons.length) { box.appendChild(note("لا بيانات بعد لهذا الطفل. تظهر هنا بعد أن يحل أنشطة في «الفصل الفردي» أو في دروس المكتبة.")); return; }
    var sk = skills(runs), good = sk.filter(function (s) { return s.state === "good"; }), need = sk.filter(function (s) { return s.state === "need"; });
    box.appendChild(h("div", { "class": "zr-stats" }, [stat(lessons.length, "دروس أكملها"), stat(finished.length, "أنشطة أنجزها"), stat(good.length, "مهارات أتقنها"), stat(need.length, "تحتاج تدريبًا")]));
    var level = (runs[0] && runs[0].level) || (lessons[0] && lessons[0].les.level) || "";
    if (level === "a") box.appendChild(note("١–٣ سنوات: نتابع المشاركة والإنجاز، دون درجات."));
    if (level !== "a" || sk.length) {
      box.appendChild(card("نقاط القوة وما يحتاج دعمًا", sk.length ? [bars(sk.map(function (s) { return [s.topic, s.state === "few" ? 0 : s.pct, s.state === "few" ? STATE.few : STATE[s.state] + " " + d(s.pct) + "٪", s.state]; }), 100),
        note("النسبة: الإجابات الصحيحة من أول محاولة. نحكم بعد مرتين وخمس إجابات على الأقل.")] : [note("لا إجابات مسجلة بعد.")]));
    }
    var weeks = [3, 2, 1, 0].map(function (w) {
      var from = Date.now() - (w + 1) * 7 * 864e5, to = Date.now() - w * 7 * 864e5;
      var in_ = finished.filter(function (r) { return r.at > from && r.at <= to; });
      var t = 0, f = 0; in_.forEach(function (r) { if (r.level !== "a") { t += r.total; f += r.first; } });
      return { label: ["آخر ٧ أيام", "قبل أسبوع", "قبل أسبوعين", "قبل ٣ أسابيع"][w], n: in_.length, pct: t ? Math.round(100 * f / t) : null };
    });
    var top = Math.max.apply(null, weeks.map(function (w) { return w.n; }));
    box.appendChild(card("تقدمه عبر الزمن", [bars(weeks.map(function (w) { return [w.label, w.n, d(w.n) + (w.n && w.pct !== null ? " · " + d(w.pct) + "٪" : "")]; }), top), note("عدد الأنشطة المنجزة كل أسبوع، ونسبة أول محاولة.")]));
    var subs = Object.keys(SUBJECT).map(function (s) { return [SUBJECT[s], finished.filter(function (r) { return r.subject === s; }).length]; }).filter(function (x) { return x[1]; });
    if (subs.length) box.appendChild(card("توزيع الأنشطة على المواد", [bars(subs.map(function (x) { return [x[0], x[1], d(x[1])]; }), Math.max.apply(null, subs.map(function (x) { return x[1]; })))]));
    var rec = recommend(sk, runs, done, level);
    box.appendChild(card("اقتراحات", rec.length ? rec.map(function (r) {
      return h("div", { "class": "zs-card zr-rec" }, [h("div", {}, [h("b", { text: r.les.title }), h("small", { text: r.why })]), h("span", { "class": "zs-acts" }, [
        btn("ls-chip", "افتح الدرس", function () { ctx.replay(r.les); }), btn("ls-chip", "تجاهل", function () { if (skipIt(r.les.id)) child(box, ctx); })])]);
    }).concat([btn("ls-link", "اختر غيرها من المكتبة", ctx.library)]) : [note("لا اقتراحات الآن."), btn("ls-link", "افتح المكتبة", ctx.library)]));
    box.appendChild(card("آخر ما شارك فيه", runs.slice(0, 8).map(function (r) {
      return h("div", { "class": "zr-last" }, [h("b", { text: r.title }), h("small", { text: day(r.at) + " · " + (r.done ? "أنجزه" : "لم يكمله") + (r.level !== "a" && r.total ? " · " + d(r.first) + " من " + d(r.total) : "") })]);
    })));
    box.appendChild(btn("ls-chip danger", "امسح تقدم الطفل " + d(k), function () {
      ctx.confirm("تمسح نتائج أنشطة الطفل " + d(k) + " من هذا الجهاز؟ لا يمكن استرجاعها.", "امسح", function () { write(KEY, (read(KEY) || []).filter(function (r) { return r.kid !== k; })); child(box, ctx); });
    }));
  }

  /* ───── تقرير المعلم: ملخص الفصول المحفوظة على جهازه، بأعداد دون أسماء ───── */
  function teacher(box, ctx) {
    var sessions = read("zad_class_sessions");
    box.textContent = "";
    if (sessions === null) { box.appendChild(h("p", { "class": "zr-error", role: "alert", text: "تعذّرت قراءة سجل الجلسات على هذا الجهاز. لم نغيّر شيئًا." })); return; }
    var groups = sessions.filter(function (s) { return s.type === "group"; });
    if (!groups.length) { box.appendChild(note("لا فصول جماعية محفوظة على هذا الجهاز بعد.")); return; }
    var questions = [], lessons = {}, students = 0;
    groups.forEach(function (s) {
      students = Math.max(students, s.students || 0);
      s.lessons.forEach(function (l) { lessons[l.id] = l.les; });
      s.results.forEach(function (r) {
        var answered = r.counts.reduce(function (a, b) { return a + b; }, 0);
        if (r.answer >= 0 && answered) questions.push({ q: r.q, right: r.counts[r.answer], of: answered, pct: Math.round(100 * r.counts[r.answer] / answered), answer: r.choices[r.answer], topic: r.topic || "أسئلة المعلم", lesson: r.lesson, at: s.start });
      });
    });
    var right = 0, of = 0, topics = {};
    questions.forEach(function (q) { right += q.right; of += q.of; var t = topics[q.topic] || (topics[q.topic] = [0, 0]); t[0] += q.right; t[1] += q.of; });
    box.appendChild(h("div", { "class": "zr-stats" }, [stat(groups.length, "فصول"), stat(students, "أكبر عدد طلاب"), stat(questions.length, "أسئلة أُجيبت"), h("div", { "class": "zr-stat" }, [h("b", { text: of ? d(Math.round(100 * right / of)) + "٪" : "—" }), h("small", { text: "إجابات صحيحة" })])]));
    if (!questions.length) { box.appendChild(note("لا إجابات لها إجابة صحيحة بعد.")); return; }
    var names = Object.keys(topics);
    box.appendChild(card("أداء الفصل حسب الموضوع", [bars(names.map(function (n) { var p = Math.round(100 * topics[n][0] / topics[n][1]); return [n, p, d(p) + "٪", p >= 80 ? "good" : p < 55 ? "need" : "mid"]; }), 100)]));
    var hard = questions.filter(function (q) { return q.pct < 60; }).sort(function (a, b) { return a.pct - b.pct; }).slice(0, 8);
    box.appendChild(card("يحتاج إعادة شرح", hard.length ? hard.map(function (q) {
      var les = q.lesson && lessons[q.lesson];
      return h("div", { "class": "zs-card zr-hard" }, [h("div", {}, [h("b", { text: q.q }), h("small", { text: q.topic + " · " + day(q.at) + " · أصاب " + d(q.right) + " من " + d(q.of) + (q.answer ? " · الصحيح: " + q.answer : "") })]),
        les ? btn("ls-chip", "أعد شرحه", function () { ctx.replay(les); }) : null]);
    }) : [note("لا سؤال أصاب فيه أقل من ٦ من كل ١٠.")]));
    box.appendChild(note("لا يظهر تقدم كل طالب على حدة: الطلاب يدخلون باسم مؤقت يُمحى عند انتهاء الفصل. ذلك يحتاج حسابات وصلاحيات جديدة."));
  }

  W.ZadReports = { start: start, summary: summary, kid: kid, kidChips: kidChips, skills: skills, child: child, teacher: teacher };
})();
