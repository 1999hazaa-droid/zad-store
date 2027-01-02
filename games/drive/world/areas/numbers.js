/* جزيرة الأرقام: ماء ونخيل ومكعبات. المهمات: العد والتسلسل، ثم النمط أو المجموع. */
ZW.areas.numbers = {
  theme: function (T) {
    var trunk = [], leaf = [], cube = [[], [], []], isle = [], i;
    for (i = 0; i < 10; i++) [-1, 1].forEach(function (s) {
      var x = s * (8 + (i % 3)), z = i * 9.6 + (s > 0 ? 4 : 0);
      isle.push({ x: x, y: 0, z: z }); trunk.push({ x: x, y: 1.4, z: z }); leaf.push({ x: x, y: 2.9, z: z });
      cube[i % 3].push({ x: s * 5.9, y: 0.45, z: z + 4 });
    });
    var crown = new T.ConeGeometry(1.5, 0.7, 7), base = new T.CylinderGeometry(2.1, 2.4, 0.2, 14), box = new T.BoxGeometry(0.8, 0.8, 0.8);
    return { sky: 0x9BE3F7, ground: 0x37B4E0, shoulder: 0xF6DFA0, nature: false, hills: [0x6CC95B, 0xF2CE7E], decor: [
      { geo: base, color: 0xF6DFA0, items: isle },
      { geo: new T.CylinderGeometry(0.16, 0.28, 2.8, 7), color: 0x9A6233, items: trunk },
      { geo: crown, color: 0x2FA06B, items: leaf },
      { geo: box, color: 0xFF5A5F, items: cube[0] }, { geo: box.clone(), color: 0xFFC700, items: cube[1] }, { geo: box.clone(), color: 0x6A35C2, items: cube[2] }
    ] };
  },
  missions: function (level, Z) {
    var N = function (a) { return a.map(Z.num); };
    if (level === 0) return [
      { type: "order", seq: N([1, 2, 3]), extra: N([1, 2, 3]), title: "عُدّ: واحد، اثنان، ثلاثة", start: "مرّ على 1 ثم 2 ثم 3.", hint: "انظر أي عدد ينقص في الأعلى.", peek: true, copy: true },
      { type: "collect", need: 3, count: true, title: "اجمع ٣ تفاحات", start: "مرّ على التفاح 🍎", good: [Z.img("1f34e")], bad: [Z.img("1f34c"), Z.img("1f353")], hint: "التفاحة الحمراء فقط." }
    ];
    var end = level === 1 ? 5 : level === 2 ? 10 : 0, out = [];
    if (level < 3) out.push({ type: "order", seq: N(Z.range(1, level === 1 ? 5 : 7)), extra: N(Z.range(1, end)), ltr: true, title: "الأرقام بالترتيب", start: "ابدأ من 1 ثم التالي.", hint: "أي عدد يأتي بعد الأخير؟", peek: true, copy: level === 1 });
    else {
      var step = level === 3 ? Z.pick([2, 5, 10]) : Z.pick([3, 4, 6, 9]), seq = Z.range(1, 5).map(function (k) { return k * step; });
      out.push({ type: "order", seq: N(seq), extra: N(seq.concat(seq.map(function (v) { return v + 1; }), seq.map(function (v) { return v - 1; }))), ltr: true,
        title: "اقفز " + step + " في كل مرة", start: "ابدأ من " + step + " وزد " + step + ".", hint: "أضف " + step + " إلى آخر عدد.", peek: true });
    }
    if (level === 1) out.push({ type: "collect", need: 5, count: true, title: "اجمع ٥ موزات", start: "عُدّ معي وأنت تجمع.", good: [Z.img("1f34c")], bad: [Z.img("1f34e"), Z.img("1f353")], hint: "الموز فقط." });
    else if (level === 2) {
      var s = [Z.shape("circle", "#1E6FE0", "الدائرة"), Z.shape("square", "#E53935", "المربع"), Z.shape("triangle", "#2E9E47", "المثلث")], p = Z.shuffle(s);
      out.push({ type: "order", seq: [p[1], p[0], p[1]], lead: [p[0], p[1], p[0]], extra: s, ltr: true, title: "أكمل النمط", start: "ماذا يأتي بعد ذلك؟", hint: "شكلان يتكرران بالدور." });
    } else {
      var total = level === 3 ? 10 + Z.rnd(11) : 60 + Z.rnd(41);
      out.push({ type: "sum", total: total, values: level === 3 ? [1, 2, 3, 4, 5, 6] : [5, 8, 10, 15, 20, 25, 1, 2, 3], title: "اجمع حتى " + total, start: "مرّ على أعداد مجموعها " + total + ".", hint: "هذا العدد أكبر من الباقي." });
    }
    return out;
  }
};
