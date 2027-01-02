/* مدينة زاد: مبانٍ وأعمدة إنارة. المهمات: إشارة المرور (قف وانطلق)، ثم جمع حمولة بعدد محدد. */
ZW.areas.city = {
  theme: function (T, Z) {
    var colors = [0xFF8A65, 0x7E57C2, 0x4FC3F7, 0xFFD54F], b = [[], [], [], []], win = [], roof = [], pole = [], lamp = [], i;
    for (i = 0; i < 16; i++) [-1, 1].forEach(function (s) {
      var h = 2.6 + ((i * 7 + (s > 0 ? 3 : 0)) % 5) * 0.8, x = s * (8.2 + (i % 3) * 0.5), z = i * 6;
      b[(i + (s > 0 ? 2 : 0)) % 4].push({ x: x, y: h / 2, z: z, s: 1, h: h });
      for (var f = 1; f < h - 0.4; f += 1) [-0.6, 0.6].forEach(function (d) { win.push({ x: x - s * 1.31, y: f, z: z + d }); });
      roof.push({ x: x, y: h + 0.1, z: z });
    });
    for (i = 0; i < 8; i++) [-1, 1].forEach(function (s) { pole.push({ x: s * 5.9, y: 1.4, z: i * 12 + 3 }); lamp.push({ x: s * 5.75, y: 2.85, z: i * 12 + 3 }); });
    var decor = [];
    /* ارتفاعان للمباني: قاعدة موحدة وطابق إضافي حسب الارتفاع */
    b.forEach(function (list, k) {
      var tall = list.filter(function (x) { return x.h > 4; }), low = list.filter(function (x) { return x.h <= 4; });
      decor.push({ geo: new T.BoxGeometry(2.6, 5.2, 3.6), color: colors[k], items: tall.map(function (x) { return { x: x.x, y: 2.6, z: x.z }; }) });
      decor.push({ geo: new T.BoxGeometry(2.6, 3.4, 3.6), color: colors[k], items: low.map(function (x) { return { x: x.x, y: 1.7, z: x.z }; }) });
    });
    decor.push({ geo: new T.BoxGeometry(0.06, 0.5, 0.55), color: 0xE8F6FF, items: win.filter(function (w) { return w.y < 3; }) });
    decor.push({ geo: new T.CylinderGeometry(0.07, 0.09, 2.8, 6), color: 0x565A78, items: pole });
    decor.push({ geo: new T.SphereGeometry(0.24, 10, 8), color: 0xFFF3B0, items: lamp });
    return { sky: 0xB8E2FF, ground: 0xC5CBDA, shoulder: 0xE6E8F0, nature: false, hills: [0x9DB4D8, 0x8AA3CC], decor: decor };
  },
  missions: function (level, Z) {
    var need = [2, 3, 4, 5, 6][level];
    var load = Z.pick([["1f392", "حقائب", "الحقائب"], ["i_books", "كتبًا", "الكتب"], ["1f388", "بالونات", "البالونات"]]);
    return [
      { type: "lights", need: level < 2 ? 2 : 3, title: "إشارة المرور", start: "الأحمر قف ✋ والأخضر انطلق ▲", hint: "" },
      { type: "collect", need: need, count: true, title: "اجمع " + need + " " + load[1], start: "مرّ بالسيارة على " + load[2] + ".",
        good: [Z.img(load[0])], bad: [Z.img("1f697"), Z.img("1f68c"), Z.img("1f6b2")], hint: "ابحث عن " + load[2] + " فقط." }
    ];
  }
};
