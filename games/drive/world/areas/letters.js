/* وادي الحروف: جبال وصخور. المهمات: تكوين كلمة بجمع حروفها بالترتيب. */
ZW.areas.letters = {
  theme: function (T) {
    var m1 = [], m2 = [], snow = [], rock = [[], []], i;
    for (i = 0; i < 9; i++) [-1, 1].forEach(function (s) {
      var x = s * (11 + (i % 3) * 1.2), z = i * 10.6 + (s > 0 ? 5 : 0);
      (i % 2 ? m1 : m2).push({ x: x, y: 3, z: z }); snow.push({ x: x, y: 5.3, z: z });
      rock[i % 2].push({ x: s * 6, y: 0.5, z: z + 4 });
    });
    var peak = new T.ConeGeometry(4, 6, 7), stone = new T.DodecahedronGeometry ? new T.DodecahedronGeometry(0.6) : new T.SphereGeometry(0.6, 6, 5);
    return { sky: 0xFFD9B0, ground: 0x9CCB6B, shoulder: 0xF2D7B6, nature: false, hills: [0xA68BD8, 0x8E6BD1], decor: [
      { geo: peak, color: 0x8E6BD1, items: m1 }, { geo: peak.clone(), color: 0x6FAF73, items: m2 },
      { geo: new T.ConeGeometry(0.95, 1.42, 7), color: 0xffffff, items: snow },
      { geo: stone, color: 0xC9B8EA, items: rock[0] }, { geo: new T.BoxGeometry(0.8, 1, 0.8), color: 0xFFC700, items: rock[1] }
    ] };
  },
  missions: function (level, Z) {
    var words = level === 4
      ? [["مدرسة", "1f392"], ["مكتبة", "i_books"], ["سلحفاة", "1f422"], ["برتقالة", "1f34a"], ["فراشة", "1f98b"], ["صاروخ", "1f680"]]
      : [["جمل", "1f42a"], ["فيل", "1f418"], ["قمر", "1f319"], ["شمس", "2600"], ["قطة", "1f431"], ["كلب", "1f436"], ["سمكة", "1f41f"]];
    var alphabet = "ابتجحدرسشصعفقكلمنهوي".split("");
    return Z.shuffle(words).slice(0, 2).map(function (w) {
      var letters = w[0].split("");
      return { type: "order", seq: letters.map(Z.text), extra: alphabet.concat(letters).map(Z.text), picture: Z.img(w[1], w[0]),
        copy: level === 2, peek: level === 3,
        title: level === 4 ? "تهجَّ اسم الصورة" : "كوّن كلمة: " + w[0], start: "اجمع الحروف بالترتيب من اليمين.",
        hint: level === 2 ? "انظر إلى الحرف التالي في الأعلى." : "قل الكلمة ببطء، ما الصوت التالي؟", word: w[0] };
    });
  }
};
