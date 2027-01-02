/* حديقة المعرفة: أشجار وحيوانات وألوان وأشكال. المهمات: المطابقة ثم التصنيف. */
ZW.areas.garden = {
  theme: function (T) {
    var big = [], stem = [], cap = [[], []], i;
    for (i = 0; i < 12; i++) [-1, 1].forEach(function (s) {
      var x = s * (6.4 + (i % 2) * 0.5), z = i * 8 + (s > 0 ? 4 : 0);
      stem.push({ x: x, y: 0.5, z: z }); cap[i % 2].push({ x: x, y: 1.05, z: z });
      if (i % 2) big.push({ x: s * 5.35, y: 1.2, z: z + 3 });
    });
    var dome = new T.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    return { sky: 0xAEE6FF, ground: 0x7FD05A, shoulder: 0xF3E3B5, nature: true, decor: [
      { geo: new T.CylinderGeometry(0.16, 0.2, 1, 8), color: 0xFFF1D6, items: stem },
      { geo: dome, color: 0xFF5A5F, items: cap[0] },
      { geo: dome.clone(), color: 0xFFB020, items: cap[1] },
      { geo: new T.SphereGeometry(0.3, 10, 8), color: 0xFF6FB1, items: big }
    ] };
  },
  missions: function (level, Z) {
    var colors = [Z.color("#E53935", "الأحمر"), Z.color("#1E6FE0", "الأزرق"), Z.color("#FFC700", "الأصفر"), Z.color("#2E9E47", "الأخضر"), Z.color("#6A35C2", "البنفسجي"), Z.color("#F97316", "البرتقالي")];
    var shapes = [Z.shape("circle", "#1E6FE0", "الدائرة"), Z.shape("square", "#E53935", "المربع"), Z.shape("triangle", "#2E9E47", "المثلث"), Z.shape("star", "#F5A300", "النجمة"), Z.shape("heart", "#EC4899", "القلب")];
    var animals = [Z.img("1f431", "قطة"), Z.img("1f436", "كلب"), Z.img("1f418", "فيل"), Z.img("1f430", "أرنب"), Z.img("1f434", "حصان"), Z.img("1f42a", "جمل"), Z.img("1f414", "دجاجة")];
    var set = level === 0 ? colors.slice(0, 3) : level === 1 ? animals : level === 2 ? shapes : colors.concat(shapes);
    var seq = Z.shuffle(set).slice(0, level === 0 ? 3 : 4);
    var first = { type: "order", target: true, seq: seq, extra: set, title: level === 0 ? "أين هذا اللون؟" : "طابق الصورة", start: "مرّ على ما يشبه الصورة.", hint: "انظر إلى الصورة في الأعلى." };
    var fruit = [Z.img("1f34e"), Z.img("1f34c"), Z.img("1f353"), Z.img("1f347"), Z.img("1f34a")];
    var flowers = [Z.img("1f338"), Z.img("1f33b"), Z.img("1f337"), Z.img("1f339")];
    var birds = [Z.img("1f414"), Z.img("1f426"), Z.img("1f986"), Z.img("1f99a"), Z.img("1f427")];
    var notBirds = [Z.img("1f431"), Z.img("1f418"), Z.img("1f430"), Z.img("1f41f"), Z.img("1f438"), Z.img("1f98b")];
    var second;
    if (level === 0) second = { type: "collect", need: 3, title: "اجمع الأزهار", start: "مرّ على الأزهار 🌸", good: flowers, bad: animals.slice(0, 3), hint: "نجمع الأزهار فقط." };
    else if (level < 3) second = { type: "collect", need: level === 1 ? 4 : 5, title: "اجمع الفواكه", start: "الفواكه فقط في السلة.", good: fruit, bad: animals.slice(0, 5), hint: "هل هذه فاكهة نأكلها؟" };
    else second = { type: "collect", need: 5, title: "اجمع الطيور فقط", start: "للطيور ريش وجناحان.", good: birds, bad: notBirds, hint: "الطائر له ريش ومنقار." };
    return [first, second];
  }
};
