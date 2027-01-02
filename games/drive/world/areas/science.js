/* عالم العلوم: سماء وكواكب وقباب. المهمات: الاستكشاف ثم سؤال قصير، ثم تصنيف علمي. */
ZW.areas.science = {
  theme: function (T) {
    var dome = [], ant = [], ball = [], p = [[], [], []], ring = [], i;
    for (i = 0; i < 8; i++) [-1, 1].forEach(function (s) {
      var z = i * 12 + (s > 0 ? 6 : 0);
      dome.push({ x: s * 8.5, y: 0, z: z }); ant.push({ x: s * 6, y: 1, z: z + 5 }); ball.push({ x: s * 6, y: 2.1, z: z + 5 });
      p[i % 3].push({ x: s * (7 + (i % 3) * 2), y: 5 + (i % 2) * 1.6, z: z + 2, s: 0.7 + (i % 3) * 0.3 });
      if (i % 3 === 1) ring.push({ x: s * 9, y: 6.6, z: z + 2, s: 1 });
    });
    var globe = new T.SphereGeometry(0.8, 14, 10), torus = new T.CylinderGeometry(1.6, 1.6, 0.08, 24, 1, true);
    return { sky: 0x4A3A9E, ground: 0x4E8F9C, shoulder: 0xBFD8E8, nature: false, hills: [0x3E6F86, 0x55639B], decor: [
      { geo: new T.SphereGeometry(2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), color: 0xE8F2FF, items: dome },
      { geo: new T.CylinderGeometry(0.08, 0.08, 2, 6), color: 0xffffff, items: ant },
      { geo: new T.SphereGeometry(0.22, 10, 8), color: 0xFFC700, items: ball },
      { geo: globe, color: 0xFF8A65, items: p[0] }, { geo: globe.clone(), color: 0x7ED6C1, items: p[1] }, { geo: globe.clone(), color: 0xFFD54F, items: p[2] },
      { geo: torus, color: 0xffffff, items: ring }
    ] };
  },
  missions: function (level, Z) {
    function t(v, n, f, tag) { return { v: v, n: n, f: f, tag: tag }; }
    var sets = level < 3 ? [
      { q: "أيّها يطير؟", yes: [t("1f426", "طائر", "الطائر يطير بجناحيه."), t("1f98b", "فراشة", "الفراشة تطير بين الأزهار."), t("1f41d", "نحلة", "النحلة تطير وتصنع العسل.")],
        no: [t("1f41f", "سمكة", "السمكة تسبح في الماء."), t("1f422", "سلحفاة", "السلحفاة تمشي ببطء."), t("1f333", "شجرة", "الشجرة تثبت في الأرض.")] },
      { q: "أيّها يعيش في الماء؟", yes: [t("1f41f", "سمكة", "السمكة تعيش في الماء."), t("1f419", "أخطبوط", "الأخطبوط يعيش في البحر."), t("1f42c", "دلفين", "الدلفين يعيش في البحر.")],
        no: [t("1f418", "فيل", "الفيل يعيش على الأرض."), t("1f431", "قطة", "القطة تعيش على الأرض."), t("1f42a", "جمل", "الجمل يعيش في الصحراء.")] }
    ] : [
      { q: "أيّها من الثدييات؟", yes: [t("1f40b", "حوت", "الحوت من الثدييات: يتنفس الهواء ويرضع صغيره."), t("1f42c", "دلفين", "الدلفين من الثدييات ويتنفس الهواء.")],
        no: [t("1f41f", "سمكة", "السمكة تتنفس بالخياشيم."), t("1f422", "سلحفاة", "السلحفاة من الزواحف وتبيض."), t("1f99a", "طاووس", "الطاووس من الطيور وله ريش."), t("1f438", "ضفدع", "الضفدع من البرمائيات.")] },
      { q: "أيّها يصنع غذاءه من ضوء الشمس؟", yes: [t("1f333", "شجرة", "الشجرة تصنع غذاءها في أوراقها من ضوء الشمس."), t("1f33b", "دوار الشمس", "النبات يصنع غذاءه من ضوء الشمس.")],
        no: [t("1f418", "فيل", "الفيل يأكل النبات."), t("1f41d", "نحلة", "النحلة تتغذى من رحيق الأزهار."), t("1f431", "قطة", "القطة تأكل طعامها."), t("1f42a", "جمل", "الجمل يأكل النبات.")] }
    ];
    var s = Z.pick(sets), answer = Z.pick(s.yes), things = Z.shuffle([answer].concat(Z.shuffle(s.no).slice(0, level === 0 ? 1 : 2)));
    var explore = { type: "explore", things: things, ask: level === 0 ? null : { q: s.q, a: answer }, title: "استكشف الطبيعة", start: "مرّ على ❓ لتكتشف.", hint: "" };
    var living = [Z.img("1f431"), Z.img("1f333"), Z.img("1f338"), Z.img("1f426"), Z.img("1f41f"), Z.img("1f98b")];
    var thing = [Z.img("x_stone"), Z.img("1f697"), Z.img("26bd"), Z.img("i_chair"), Z.img("i_book")];
    var day = [Z.img("2600"), Z.img("1f319")];
    var second = level === 0
      ? { type: "order", target: true, seq: Z.shuffle(day.concat(day)).slice(0, 3), extra: day, title: "شمس أم قمر؟", start: "مرّ على ما يشبه الصورة.", hint: "انظر إلى الصورة في الأعلى." }
      : { type: "collect", need: level === 1 ? 3 : 5, title: "اجمع الكائنات الحية", start: "الحيّ ينمو ويحتاج إلى الماء.", good: living, bad: thing, hint: "هل ينمو هذا ويشرب؟" };
    return [explore, second];
  }
};
