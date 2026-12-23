/* زاد — خمس ألعاب للصف الثالث فقط: أكاديمية عالم الرياضيات، محرر اللغة، رحلة حول العالم، مهندس العلوم، استراتيجية زاد.
   ملف مستقل يسجّل نفسه عبر window.ZEXT (يستدعيه games.js قبل الإقلاع).
   معاينة قبل النشر: تظهر فقط مع ?zg3=1 (و ?zg3=0 يطفئها). لا يغيّر شيئًا للزوار وهي مطفأة.
   المحتوى كله في DATA، وتعدّله لوحة التحكم (جدول game_content)؛ المراحل والصعوبة من game_meta. */
(function () {
"use strict";
var LIVE = false;
var on = (function () {
  try {
    var q = new URLSearchParams(location.search).get("zg3");
    if (q !== null) sessionStorage.setItem("zg3", q);
    var v = sessionStorage.getItem("zg3");
    return LIVE ? v !== "0" : v === "1";
  } catch (e) { return LIVE; }
})();

/* ===================== المحتوى ===================== */
var DATA = {
/* خطوة المسألة: "سؤال الخطوة | العدد | العملية | العدد | الشرح" */
g3z_math: {
  1: [
    { text: "في مكتبة الصف 245 كتابًا، استعار الطلاب منها 120 كتابًا، ثم أعادوا 35 كتابًا. كم كتابًا في المكتبة الآن؟",
      steps: ["كم كتابًا بقي بعد الاستعارة؟ | 245 | − | 120 | نطرح الكتب المستعارة من كل الكتب", "كم كتابًا صار بعد الإعادة؟ | 125 | + | 35 | نجمع الكتب التي عادت"] },
    { text: "جمع سالم 138 صدفة من الشاطئ، وجمعت مريم 154 صدفة. أعطيا المعلمة 90 صدفة. كم صدفة بقيت معهما؟",
      steps: ["كم صدفة جمعا معًا؟ | 138 | + | 154 | نجمع ما جمعه الاثنان", "كم بقي بعد إعطاء المعلمة؟ | 292 | − | 90 | نطرح ما أعطياه"] },
    { text: "قطع القطار 320 كيلومترًا يوم الأحد و 215 كيلومترًا يوم الإثنين. طول الرحلة كلها 700 كيلومتر. كم بقي؟",
      steps: ["كم قطع في اليومين؟ | 320 | + | 215 | نجمع مسافة اليومين", "كم بقي من الرحلة؟ | 700 | − | 535 | نطرح المقطوع من طول الرحلة"] },
    { text: "في المزرعة 460 نخلة. زرع أبو خالد 45 نخلة جديدة، ثم نقل 100 نخلة إلى مزرعة أخرى. كم نخلة بقيت؟",
      steps: ["كم نخلة صارت بعد الزراعة؟ | 460 | + | 45 | نضيف النخل الجديد", "كم بقي بعد النقل؟ | 505 | − | 100 | نطرح المنقول"] }
  ],
  2: [
    { text: "اشترت المعلمة 6 علب ألوان، في كل علبة 8 أقلام. أعطت الطلاب 30 قلمًا. كم قلمًا بقي؟",
      steps: ["كم قلمًا في العلب كلها؟ | 6 | × | 8 | عدد العلب مضروبًا في أقلام العلبة", "كم قلمًا بقي؟ | 48 | − | 30 | نطرح ما أعطته"] },
    { text: "في كل صندوق 9 تفاحات، وعندنا 7 صناديق، ثم اشترينا 12 تفاحة أخرى. كم تفاحة عندنا؟",
      steps: ["كم تفاحة في الصناديق؟ | 7 | × | 9 | عدد الصناديق مضروبًا في تفاحات الصندوق", "كم صار العدد؟ | 63 | + | 12 | نضيف التفاحات الجديدة"] },
    { text: "تقرأ هند 10 صفحات كل يوم لمدة 5 أيام. عدد صفحات القصة 80 صفحة. كم صفحة بقيت؟",
      steps: ["كم صفحة قرأت؟ | 5 | × | 10 | عدد الأيام مضروبًا في صفحات اليوم", "كم صفحة بقيت؟ | 80 | − | 50 | نطرح المقروء من صفحات القصة"] },
    { text: "في القاعة 8 صفوف من الكراسي، في كل صف 6 كراسي. جلس عليها 39 طالبًا. كم كرسيًا بقي فارغًا؟",
      steps: ["كم كرسيًا في القاعة؟ | 8 | × | 6 | عدد الصفوف مضروبًا في كراسي الصف", "كم كرسيًا فارغًا؟ | 48 | − | 39 | نطرح الجالسين"] }
  ],
  3: [
    { text: "عند المخبز 50 خبزة، باع منها 14 خبزة، ثم وزّع الباقي على 4 أسر بالتساوي. ثم أكلت كل أسرة 3 خبزات. كم خبزة بقيت عند كل أسرة؟",
      steps: ["كم خبزة بقيت بعد البيع؟ | 50 | − | 14 | نطرح المباع", "كم أخذت كل أسرة؟ | 36 | ÷ | 4 | نقسم الباقي على الأسر", "كم بقي عند كل أسرة؟ | 9 | − | 3 | نطرح ما أكلته"] },
    { text: "مع كل طالب من 5 طلاب 6 بالونات. ثم طارت 6 بالونات. وُزّع الباقي على 3 طاولات بالتساوي. كم بالونًا على كل طاولة؟",
      steps: ["كم بالونًا مع الطلاب؟ | 5 | × | 6 | عدد الطلاب مضروبًا في بالونات الطالب", "كم بقي بعد ما طار؟ | 30 | − | 6 | نطرح البالونات الطائرة", "كم على كل طاولة؟ | 24 | ÷ | 3 | نقسم الباقي على الطاولات"] },
    { text: "زرع الطلاب 4 صفوف في كل صف 7 شتلات، ثم زرعوا 8 شتلات أخرى. وزّعوا الشتلات على 6 أحواض بالتساوي. كم شتلة في كل حوض؟",
      steps: ["كم شتلة في الصفوف؟ | 4 | × | 7 | عدد الصفوف مضروبًا في شتلات الصف", "كم صارت كلها؟ | 28 | + | 8 | نضيف الشتلات الأخرى", "كم في كل حوض؟ | 36 | ÷ | 6 | نقسم على الأحواض"] },
    { text: "اشترى والد ليلى 3 أكياس تمر، في كل كيس 20 تمرة. قسّم التمر على 5 ضيوف بالتساوي، وأكل كل ضيف 4 تمرات. كم تمرة بقيت مع كل ضيف؟",
      steps: ["كم تمرة اشترى؟ | 3 | × | 20 | عدد الأكياس مضروبًا في تمر الكيس", "كم نصيب كل ضيف؟ | 60 | ÷ | 5 | نقسم على الضيوف", "كم بقي مع كل ضيف؟ | 12 | − | 4 | نطرح ما أكله"] }
  ]
},
g3z_edit: {
  /* المرحلة ١: مصلّح الحروف — "الخطأ=الصواب" والفرق بينهما حرف واحد (تبديل أو حذف أو إضافة) */
  1: [
    { text: "ذهب سالم إلي المدرسه في الصباح الباكر.", fix: ["إلي=إلى", "المدرسه=المدرسة"] },
    { text: "هاذا كتابي الجديد وفيه صور جميله عن البحر.", fix: ["هاذا=هذا", "جميله=جميلة"] },
    { text: "الطالبتان يكتبان الدرس ثم قرأ كل واحده قصة.", fix: ["يكتبان=تكتبان", "قرأ=قرأت", "واحده=واحدة"] },
    { text: "ذهبنا الى الحديقه ورأينا الاشجار الخضراء.", fix: ["الى=إلى", "الحديقه=الحديقة", "الاشجار=الأشجار"] }
  ],
  /* المرحلة ٢: علامات الترقيم — ضع العلامة بين قوسين [ ] */
  2: [
    { text: "استيقظ خالد مبكرًا[،] ثم غسل وجهه[.] هل تناولتَ فطورك[؟]" },
    { text: "ما أجمل السماء[!] نرى فيها القمر[،] والنجوم[،] والغيوم[.]" },
    { text: "قالت المعلمة[:] اقرؤوا الدرس[.] متى ستقرؤونه[؟]" },
    { text: "يا لها من حديقة رائعة[!] فيها وردٌ[،] وريحانٌ[،] ونخيلٌ[.] أين تقع[؟]" }
  ],
  /* المرحلة ٣: مصنع الجمل — في كل عمود الخيارات مفصولة بـ / وبعد الصحيح * */
  3: [
    { goal: "ولدان يلعبان بالكرة", img: "26bd", cols: ["الولدُ/الولدانِ*/الأولادُ", "يلعبُ/يلعبانِ*/يلعبونَ", "بالكرةِ*/بالكتابِ/بالقلمِ"], why: "الفاعل مثنى، فيكون الفعل: يلعبانِ" },
    { goal: "بنت تقرأ قصة", img: "1f4d6", cols: ["البنتُ*/البنتانِ/البناتُ", "يقرأُ/تقرأُ*/تقرآنِ", "الكرةَ/القصةَ*/الماءَ"], why: "الفاعل مؤنث مفرد، فيبدأ الفعل بالتاء: تقرأ" },
    { goal: "المعلمون يشرحون الدرس", img: "1f4da", cols: ["المعلمُ/المعلمانِ/المعلمونَ*", "يشرحُ/تشرحُ/يشرحونَ*", "الدرسَ*/الكرةَ/البحرَ"], why: "الفاعل جمع مذكر، فيكون الفعل: يشرحون" },
    { goal: "الأمهات يزرعن الزهور", img: "1f337", cols: ["الأمُّ/الأمهاتُ*/الأمّانِ", "تزرعُ/يزرعنَ*/تزرعونَ", "الزهورَ*/الكتبَ/السيارةَ"], why: "الفاعل جمع مؤنث، فيكون الفعل: يزرعنَ" }
  ]
},
/* رحلة حول العالم: لكل محطة حقائق للاستكشاف، ثم حقيبة، ثم سؤال. الحقائق "صورة|عنوان|المعلومة"، الحقيبة "صورة|اسم|1 أو 0|السبب" */
g3z_world: {
  1: [
    { name: "الصحراء", place: "الربع الخالي", bg: "desert", facts: ["2600|المناخ|حارّة وجافة، والمطر فيها قليل جدًا", "1f5fa|التضاريس|رمال تتحرك مع الرياح وتصنع كثبانًا", "1f42a|الكائنات|الجمل يخزّن الدهن في سنامه ويتحمّل العطش"],
      pack: ["x_sunhat|قبعة|1|تحمي الرأس من الشمس", "x_water|ماء|1|ضروري في الحر", "x_sunglasses|نظارة شمسية|1|تحمي العين", "x_mittens|قفازات صوف|0|لا حاجة لها في الحر", "x_jacket|معطف ثقيل|0|يزيد الحر", "x_umbrella|مظلة مطر|0|المطر نادر هنا"],
      q: "لماذا يعيش الجمل في الصحراء بسهولة؟", right: "لأنه يتحمّل العطش ويخزّن الدهن", wrong: ["لأنه يحب الثلج", "لأنه يعيش تحت الماء"], why: "سنام الجمل يخزّن الدهن، وجسمه يحفظ الماء." },
    { name: "القطب الجنوبي", place: "أنتاركتيكا", bg: "polar", facts: ["x_snowflake|المناخ|أبرد مكان على الأرض، يغطيه الجليد", "1f427|الكائنات|البطريق طائر لا يطير لكنه سباح ماهر", "1f319|الليل والنهار|يمر عليها شهور من الضوء وشهور من الظلام"],
      pack: ["x_jacket|معطف دافئ|1|يحمي من البرد الشديد", "x_mittens|قفازات|1|تدفئ اليدين", "x_scarf|وشاح|1|يدفئ الرقبة", "x_icecream|مثلجات|0|لا تدفئك في البرد", "x_dress|ثوب خفيف|0|لا يحمي من البرد", "x_sunhat|قبعة قش|0|لا تدفئ"],
      q: "كيف يبقى البطريق دافئًا؟", right: "بريش كثيف وطبقة دهن تحت جلده", wrong: ["يلبس معطفًا", "يعيش داخل النار"], why: "الريش والدهن يحفظان حرارة جسمه." }
  ],
  2: [
    { name: "الغابة المطيرة", place: "الأمازون", bg: "forest", facts: ["1f327|المناخ|دافئة ورطبة وتمطر كثيرًا طوال السنة", "1f333|النباتات|أشجار عالية جدًا تحجب ضوء الشمس عن الأرض", "1f435|الكائنات|القرود تقفز بين الأغصان وتأكل الثمار"],
      pack: ["x_umbrella|مظلة|1|المطر كثير", "1f455|قميص خفيف|1|الجو دافئ رطب", "x_water|ماء نظيف|1|للشرب", "x_mittens|قفازات صوف|0|الجو دافئ", "x_snowman|رجل ثلج|0|لا ثلج هنا", "x_scarf|وشاح صوف|0|الجو دافئ"],
      q: "لماذا تكثر النباتات في الغابة المطيرة؟", right: "لكثرة المطر والدفء", wrong: ["لشدة البرد", "لأنها رمال جافة"], why: "الماء والدفء يساعدان النبات على النمو." },
    { name: "المحيط", place: "بحر العرب", bg: "ocean", facts: ["1f4a7|المياه|ماء البحر مالح، والمحيطات تغطي معظم الأرض", "1f422|الكائنات|السلاحف الخضراء تضع بيضها على شاطئ رأس الحد في عُمان", "1f42c|الثدييات|الدلفين يتنفس الهواء من فوق سطح الماء"],
      pack: ["x_shoes|حذاء للشاطئ|1|يحمي القدمين", "x_water|ماء للشرب|1|ماء البحر مالح لا يُشرب", "x_sunhat|قبعة|1|تحمي من الشمس", "x_mittens|قفازات صوف|0|الجو دافئ", "x_hammer|مطرقة|0|لا تنفع في الرحلة", "x_spoon|ملعقة كبيرة|0|لا تحتاجها"],
      q: "لماذا لا نشرب من ماء البحر؟", right: "لأنه مالح يزيد العطش", wrong: ["لأنه حلو جدًا", "لأنه ساخن دائمًا"], why: "ملح البحر يجعل الجسم يحتاج ماءً أكثر." }
  ],
  3: [
    { name: "الجبال", place: "الجبل الأخضر", bg: "mountain", facts: ["1f4a8|المناخ|كلما ارتفعنا في الجبل صار الجو أبرد", "1f339|الزراعة|يُزرع فيه الورد والرمان في المدرجات", "1f985|الكائنات|النسر يحلّق عاليًا ويرى فريسته من بعيد"],
      pack: ["x_shoes|حذاء متين|1|للمشي على الصخور", "x_jacket|سترة|1|الجو أبرد في الأعلى", "1f9ed|بوصلة|1|تساعدنا في معرفة الاتجاه", "x_icecream|مثلجات|0|تذوب ولا تنفع", "1f388|بالونات|0|لا تنفع في الرحلة", "x_wcan|مرشة سقي|0|لسنا نزرع اليوم"],
      q: "ما فائدة المدرجات في الجبال؟", right: "تحفظ التربة والماء على المنحدر", wrong: ["تجعل الجبل أعلى", "تمنع الشمس"], why: "المدرجات تمنع انجراف التربة وتسهّل السقي." },
    { name: "السافانا", place: "أفريقيا", bg: "savanna", facts: ["2600|المناخ|دافئة، لها موسم مطر وموسم جفاف", "1f992|الكائنات|الزرافة طويلة الرقبة تأكل أوراق الأشجار العالية", "1f418|الفيلة|الفيل يستعمل خرطومه للشرب وحمل الأشياء"],
      pack: ["x_sunhat|قبعة|1|الشمس قوية", "x_water|ماء|1|في موسم الجفاف", "1f52d|منظار|1|لنشاهد الحيوانات من بعيد وبأمان", "x_mittens|قفازات|0|الجو دافئ", "x_snowman|رجل ثلج|0|لا ثلج هنا", "x_bed|سرير كبير|0|ثقيل على الرحلة"],
      q: "لماذا تنفع رقبة الزرافة الطويلة؟", right: "لتأكل الأوراق من أعلى الأشجار", wrong: ["لتسبح في المحيط", "لتحفر في الثلج"], why: "الرقبة الطويلة تصل إلى طعام لا يصل إليه غيرها." }
  ]
},
g3z_lab: {
  /* المرحلة ١: حالات المادة */
  1: [
    { task: "اجعل الماء صلبًا (ثلجًا)", start: 25, target: "solid", why: "عندما يبرد الماء إلى صفر أو أقل يتجمد ويصير صلبًا. هذا التجمّد." },
    { task: "أذِب الثلج ليصير ماءً", start: -10, target: "liquid", why: "الحرارة تذيب الثلج فيصير سائلًا. هذا الانصهار." },
    { task: "حوّل الماء إلى بخار", start: 30, target: "gas", why: "عند 100 درجة يغلي الماء ويصير بخارًا. هذا التبخر." },
    { task: "برّد البخار حتى يعود ماءً", start: 120, target: "liquid", why: "حين يبرد البخار يتكثّف ويصير قطرات ماء. هذا التكثف." }
  ],
  /* المرحلة ٢: القوة والحركة: المسافة = قوة الدفع × نعومة السطح */
  2: [
    { task: "ادفع الصندوق على الخشب حتى يقف داخل المنطقة الذهبية", surface: "wood", zone: [52, 66], why: "دفعة أقوى تحرّك الصندوق مسافة أطول." },
    { task: "الأرض جليد، انتبه! أوقف الصندوق في المنطقة", surface: "ice", zone: [66, 74], why: "الجليد أملس، فيقلّ الاحتكاك وينزلق الصندوق أبعد." },
    { task: "الأرض سجاد، أوصل الصندوق إلى المنطقة", surface: "carpet", zone: [46, 56], why: "السجاد خشن، فيزيد الاحتكاك ويوقف الصندوق أسرع." },
    { task: "قوة الدفع ثابتة (6). اختر السطح الذي يوصل الصندوق", surface: "pick", force: 6, zone: [50, 60], why: "السطح يغيّر المسافة: الخشب بين الجليد والسجاد." }
  ],
  /* المرحلة ٣: الطاقة */
  3: [
    { kind: "circuit", task: "أضئ المصباح: أكمل الدائرة ثم أغلق المفتاح", parts: ["x_coin|عملة معدنية|1", "x_nail|مسمار حديد|1", "x_leaf|ورقة شجر|0", "x_spoon|ملعقة خشب|0", "1f511|مفتاح معدني|1", "x_stone|حجر جاف|0"], why: "المعادن توصل الكهرباء، أما الخشب والحجر وورق الشجر الجاف فلا توصلها." },
    { kind: "choice", task: "ليلة عاصفة بلا شمس. ما الذي يولّد الكهرباء؟", img: "x_wind", opts: ["طاحونة الهواء", "اللوح الشمسي", "الشمعة"], why: "الرياح تدير الطاحونة فتولّد كهرباء، واللوح الشمسي يحتاج ضوء الشمس." },
    { kind: "choice", task: "عندما تشغّل المروحة، تتحول الكهرباء إلى…", img: "1f4a8", opts: ["حركة", "صوت فقط", "ثلج"], why: "محرك المروحة يحوّل الكهرباء إلى حركة." },
    { kind: "circuit", task: "أنر المصباح من جديد بقطعتين توصلان الكهرباء", parts: ["1f511|مفتاح معدني|1", "x_pbottle|زجاجة بلاستيك|0", "x_coin|عملة معدنية|1", "x_paper|ورقة|0", "x_spoon|ملعقة خشب|0", "x_nail|مسمار حديد|1"], why: "المعادن موصلة، أما البلاستيك والورق والخشب فهي عوازل." }
  ]
},
/* استراتيجية زاد: البطاقة "صورة|الاسم|التكلفة|ما تحتاجه|ما تعطيه|سبب الحاجة" والرموز مفصولة بفاصلة */
g3z_plan: {
  1: [
    { title: "ازرع بذرة", goal: "نبتة خضراء", img: "1f331", unit: "خطوات", budget: 6, goals: "sprout",
      cards: ["x_flowerpot|أحضر أصيصًا|1||pot|", "x_soil|املأه بالتراب|1|pot|soil|التراب يوضع داخل الأصيص أولًا", "x_seed|ازرع البذرة|1|soil|seed|البذرة تحتاج ترابًا", "x_wcan|اسقِ الماء|1|seed|water|لا نسقي قبل أن نزرع البذرة", "2600|ضعه في الشمس|1|water|sprout|تنمو البذرة بعد السقي", "1f36a|كُل بسكويت|1||snack|", "26bd|العب بالكرة|1||play|"],
      why: "الترتيب مهم: أصيص ثم تراب ثم بذرة ثم ماء ثم شمس." },
    { title: "حقيبة المدرسة", goal: "حقيبة جاهزة للغد", img: "1f392", unit: "دقائق", budget: 15, goals: "books,pens,water,ready",
      cards: ["1f4c5|راجع جدول الغد|3||schedule|", "1f4da|ضع الكتب|4|schedule|books|لن تعرف الكتب المطلوبة قبل مراجعة الجدول", "x_bucket|رتّب الحقيبة|2||empty|", "270f|ضع الأقلام|2||pens|", "x_water|عبّئ الماء|3||water|", "i_bag|أغلق الحقيبة|1|books,pens,water|ready|الحقيبة تُغلق بعد وضع كل الأشياء", "1f3ae|العب لعبة إلكترونية|8||game|"],
      why: "نراجع الجدول أولًا، ثم نضع الحاجات، ثم نغلق الحقيبة." }
  ],
  2: [
    { title: "إفطار المدرسة", goal: "إفطار صحي بعشرين نقطة", img: "1f34e", unit: "نقاط", budget: 20, goals: "wash,fruit,bread,drink,packed",
      cards: ["x_water|اغسل يديك|1||wash|", "1f34e|تفاحة|5|wash|fruit|نغسل أيدينا قبل لمس الأكل", "1f35e|خبز بالجبن|8|wash|bread|نغسل أيدينا قبل لمس الأكل", "1f95b|حليب|6|wash|drink|نغسل أيدينا أولًا", "1f36b|شوكولاتة كبيرة|12||sweet|", "1f36c|حلوى|7||sweet|", "x_box|ضع الأكل في العلبة|0|fruit,bread,drink|packed|العلبة تُملأ بعد تجهيز الأكل"],
      why: "الإفطار الصحي فيه فاكهة وخبز وحليب، والحلوى تزيد النقاط." },
    { title: "يوم العلوم", goal: "مشروع جاهز للعرض", img: "1f52c", unit: "دقائق", budget: 30, goals: "shown",
      cards: ["1f914|اختر سؤالًا|3||question|", "1f4d6|اقرأ عنه|8|question|read|تقرأ بعد أن تعرف سؤالك", "1f52c|نفّذ التجربة|10|read|exp|التجربة تحتاج معرفة أولًا", "1f4cb|سجّل النتائج|4|exp|notes|لا توجد نتائج قبل التجربة", "1f3a8|ارسم لوحة|5|notes|poster|اللوحة تعرض نتائجك", "1f5e3|اعرض المشروع|0|poster|shown|لا عرض قبل اللوحة", "1f3ae|العب قليلًا|10||game|", "x_bed|نم ساعة|20||sleep|"],
      why: "سؤال ثم قراءة ثم تجربة ثم تسجيل ثم لوحة ثم عرض." }
  ],
  3: [
    { title: "أنقِذ الماء في الحديقة", goal: "حديقة مسقية بماء قليل", img: "1f337", unit: "نقاط", budget: 14, goals: "watered,saved",
      cards: ["1f50d|افحص التربة|2||checked|", "x_wcan|املأ مرشة صغيرة|3|checked|can|نعرف أولًا أين تحتاج التربة ماء", "x_bucket|افتح الخرطوم طوال اليوم|12||watered|", "1f33c|اسقِ الجذور مساءً|5|can|watered|السقي يحتاج مرشة مملوءة", "1f333|ضع قشًا حول النبات|4|watered|saved|القش يحفظ رطوبة التربة بعد السقي", "1f36c|اشترِ حلوى|3||sweet|", "26c8|انتظر المطر|9||wait|"],
      why: "الخرطوم طوال اليوم يهدر الماء، والمرشة مساءً ثم القش يوفّران." },
    { title: "رحلة ميدانية", goal: "وصلنا ومعنا ما نحتاج", img: "1f68c", unit: "نقاط", budget: 18, goals: "arrived,water,food",
      cards: ["270d|وقّع ولي الأمر|2||permit|", "x_water|جهّز الماء|3||water|", "1f35e|جهّز وجبة|5||food|", "1f68c|اركب الحافلة|4|permit,water,food|bus|لا نركب قبل الإذن وتجهيز الماء والوجبة", "1f6b6|امشِ إلى المكان|12|permit|arrived|المشي يحتاج إذنًا أيضًا", "1f4da|ادخل المكتبة العامة مع المعلم|2|bus|arrived|ندخل بعد الوصول بالحافلة", "1f3ae|اشترِ لعبة|9||toy|"],
      why: "الإذن والماء والوجبة أولًا، ثم الحافلة، ثم الدخول. المشي مكلف." }
  ]
}
};

/* ===================== فحص المحتوى (تستعمله اللعبة ولوحة التحكم) ===================== */
var MIN = { g3z_math: 2, g3z_edit: 2, g3z_world: 1, g3z_lab: 2, g3z_plan: 1 };
var PUSH = { ice: 12, wood: 10, carpet: 8 };
var dist = function (force, surface) { return force * PUSH[surface]; };
var isImg = function (s) { return !s || /^[\w-]{1,40}$/.test(s) || /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/library\/[\w\/.-]+$/.test(s); };
var bad = function (s) { return !s || !String(s).trim(); };
var OPS = { "+": "+", "−": "−", "-": "−", "×": "×", "*": "×", "x": "×", "÷": "÷", "/": "÷" };
var parts = function (line) { return String(line).split("|").map(function (x) { return x.trim(); }); };
var numsOf = function (t) { return (String(t).match(/\d+/g) || []).map(Number); };
var calc = function (a, op, b) { return op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : b ? a / b : NaN; };
function mathSteps(it) {
  var have = numsOf(it.text), out = [];
  for (var i = 0; i < (it.steps || []).length; i++) {
    var p = parts(it.steps[i]), a = Number(p[1]), op = OPS[p[2]], b = Number(p[3]);
    if (bad(p[0]) || !op || !p[1] || !p[3]) return "خطوة " + (i + 1) + ": اكتبها هكذا: السؤال | العدد | العملية | العدد | الشرح";
    if (have.indexOf(a) < 0 || have.indexOf(b) < 0) return "خطوة " + (i + 1) + ": العددان يجب أن يكونا من المسألة أو من ناتج خطوة سابقة";
    var r = calc(a, op, b);
    if (!(r >= 0) || Math.floor(r) !== r || r > 9999) return "خطوة " + (i + 1) + ": الناتج يجب أن يكون عددًا صحيحًا موجبًا";
    have.push(r); out.push({ ask: p[0], a: a, op: op, b: b, r: r, why: p[4] || "" });
  }
  return out;
}
function fixList(it) {
  var words = String(it.text).split(/\s+/).map(strip), out = {};
  for (var i = 0; i < (it.fix || []).length; i++) {
    var m = String(it.fix[i]).split("="), w = (m[0] || "").trim(), r = (m[1] || "").split("/")[0].trim();
    if (!w || !r) return "الخطأ " + (i + 1) + ": اكتبه هكذا: الخطأ=الصواب";
    if (words.indexOf(w) < 0) return "الكلمة «" + w + "» غير موجودة في النص";
    if (!oneEdit(w, r)) return "«" + w + "»: التصحيح يغيّر حرفًا واحدًا (تبديل أو حذف أو إضافة)";
    out[w] = r;
  }
  return out;
}
/* الحرف مع حركاته */
function lettersOf(w) { return String(w).match(/[^\u064B-\u065F\u0670][\u064B-\u065F\u0670]*/g) || []; }
function oneEdit(a, b) {
  var x = lettersOf(a), y = lettersOf(b), i = 0, j = 0;
  if (a === b || Math.abs(x.length - y.length) > 1) return false;
  while (i < x.length && i < y.length && x[i] === y[i]) i++;
  while (j < x.length - i && j < y.length - i && x[x.length - 1 - j] === y[y.length - 1 - j]) j++;
  return x.length - i - j <= 1 && y.length - i - j <= 1;
}
/* حروف تتشابه فيخطئ فيها الأطفال: منها تُبنى خيارات التصحيح */
var ALIKE = [["ه", "ة", "ت"], ["ا", "أ", "إ", "آ"], ["ي", "ى", "ئ"], ["ت", "ي", "ن"], ["ذ", "ز", "د"], ["و", "ؤ", "ء"]];
function trayFor(word, right, at, kind) {
  var x = lettersOf(word), y = lettersOf(right), want = null;
  for (var k = 0; k < y.length; k++) {
    var t = x.slice();
    if (kind === "swap") t[at] = y[k]; else t.splice(kind === "after" ? at + 1 : at, 0, y[k]);
    if (t.join("") === right) { want = y[k]; break; }
  }
  var pool = want ? [want] : [];
  ALIKE.filter(function (g) { return g.indexOf(x[at]) >= 0 || g.indexOf(want) >= 0; }).forEach(function (g) { pool = pool.concat(g); });
  pool = pool.concat(["ا", "ة", "ت", "ن", "ي", "و"]);
  return pool.filter(function (c, n) { return pool.indexOf(c) === n && !(kind === "swap" && c === x[at]); }).slice(0, 5);
}
function strip(w) { return String(w).replace(/[.،؟!:]+$/g, ""); }
var MARKS = [".", "،", "؟", "!", ":"];
var tokens = function (t) { return String(t).split(/(\[[^\]]*\])/).filter(function (x) { return x !== ""; }); };
function colsOf(it) {
  return (it.cols || []).map(function (c) {
    var o = String(c).split("/").map(function (x) { x = x.trim(); return { t: x.replace(/\*$/, ""), ok: /\*$/.test(x) }; }).filter(function (x) { return x.t; });
    return o;
  });
}
var cardsOf = function (it) {
  return (it.cards || []).map(function (l, i) {
    var p = parts(l), list = function (s) { return String(s || "").split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean); };
    return { i: i, img: p[0], name: p[1], cost: Number(p[2]) || 0, need: list(p[3]), give: list(p[4]), why: p[5] || "" };
  });
};
/* أقل تكلفة تحقق الأهداف (بحث كامل؛ البطاقات قليلة) */
function cheapest(it) {
  var cards = cardsOf(it), goals = String(it.goals || "").split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
  var best = Infinity, seen = {};
  (function go(used, has, cost) {
    if (cost > it.budget || cost >= best) return;
    if (goals.every(function (g) { return has[g]; })) { best = cost; return; }
    if (seen[used] !== undefined && seen[used] <= cost) return;
    seen[used] = cost;
    cards.forEach(function (c) {
      if (used & (1 << c.i)) return;
      if (!c.need.every(function (n) { return has[n]; })) return;
      var h = Object.assign({}, has); c.give.forEach(function (g) { h[g] = 1; });
      go(used | (1 << c.i), h, cost + c.cost);
    });
  })(0, {}, 0);
  return goals.length ? best : Infinity;
}
function check(id, s, it) {
  if (!it || typeof it !== "object") return "عنصر فارغ";
  if (!isImg(it.img)) return "صورة غير مقبولة";
  if (it.snd && !/^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/library\/[\w\/.-]+$/.test(it.snd)) return "رابط الصوت غير مقبول";
  if (id === "g3z_math") {
    if (bad(it.text)) return "اكتب نص المسألة";
    if (!it.steps || it.steps.length < 1 || it.steps.length > 3) return "من خطوة إلى ٣ خطوات";
    var m = mathSteps(it); return typeof m === "string" ? m : null;
  }
  if (id === "g3z_edit") {
    if (s === 1) { if (bad(it.text) || !it.fix || !it.fix.length) return "اكتب النص والأخطاء"; var f = fixList(it); return typeof f === "string" ? f : null; }
    if (s === 2) {
      var marks = tokens(it.text).filter(function (x) { return x[0] === "["; });
      if (!marks.length) return "ضع العلامة المطلوبة بين قوسين، مثل [؟]";
      return marks.every(function (x) { return MARKS.indexOf(x.slice(1, -1)) >= 0; }) ? null : "العلامات المسموحة: . ، ؟ ! :";
    }
    var cols = colsOf(it);
    if (bad(it.goal) || cols.length < 2 || cols.length > 3) return "اكتب الهدف وعمودين أو ثلاثة";
    return cols.every(function (c) { return c.length >= 2 && c.filter(function (x) { return x.ok; }).length === 1; }) ? null : "في كل عمود خياران على الأقل، وصحيح واحد بعده *";
  }
  if (id === "g3z_world") {
    if (bad(it.name) || bad(it.q) || bad(it.right) || !it.wrong || it.wrong.length < 1) return "أكمل اسم المحطة والسؤال والإجابات";
    if (!it.facts || it.facts.length < 2 || !it.facts.every(function (l) { var p = parts(l); return isImg(p[0]) && p[1] && p[2]; })) return "حقيقتان على الأقل: صورة|عنوان|معلومة";
    var k = (it.pack || []).map(parts);
    if (k.length < 3 || !k.every(function (p) { return p[0] && isImg(p[0]) && p[1] && (p[2] === "1" || p[2] === "0"); })) return "أغراض الحقيبة: صورة|اسم|1 أو 0|السبب";
    return k.some(function (p) { return p[2] === "1"; }) && k.some(function (p) { return p[2] === "0"; }) ? null : "ضع أغراضًا مناسبة وأخرى غير مناسبة";
  }
  if (id === "g3z_lab") {
    if (bad(it.task)) return "اكتب المطلوب";
    if (s === 1) return ["solid", "liquid", "gas"].indexOf(it.target) >= 0 && isFinite(+it.start) && +it.start >= -20 && +it.start <= 120 && stateOf(+it.start) !== it.target ? null : "الحالة المطلوبة يجب أن تختلف عن حالة البداية (-20 إلى 120)";
    if (s === 2) {
      var z = it.zone || [];
      if (!(+z[0] < +z[1])) return "حدود المنطقة غير صحيحة";
      var reach = function (f, sf) { var d = dist(f, sf); return d >= +z[0] && d <= +z[1]; };
      if (it.surface === "pick") return +it.force >= 1 && +it.force <= 10 && ["ice", "wood", "carpet"].some(function (x) { return reach(+it.force, x); }) ? null : "لا يوجد سطح يوصل الصندوق بهذه القوة";
      if (!PUSH[it.surface]) return "السطح: جليد أو خشب أو سجاد";
      return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].some(function (f) { return reach(f, it.surface); }) ? null : "لا توجد قوة دفع توصل إلى هذه المنطقة";
    }
    if (it.kind === "circuit") {
      var pr = (it.parts || []).map(parts);
      return pr.length >= 3 && pr.every(function (p) { return p[0] && isImg(p[0]) && p[1]; }) && pr.filter(function (p) { return p[2] === "1"; }).length >= 2 && pr.some(function (p) { return p[2] !== "1"; }) ? null : "القطع: صورة|اسم|1 أو 0، اثنتان موصلتان وواحدة عازلة على الأقل";
    }
    return it.opts && it.opts.length >= 2 && it.opts.every(function (x) { return !bad(x); }) ? null : "خياران على الأقل، الأول هو الصحيح";
  }
  if (id === "g3z_plan") {
    if (bad(it.title) || bad(it.goal) || !(+it.budget > 0)) return "أكمل العنوان والهدف والحد الأقصى";
    var cs = cardsOf(it);
    if (cs.length < 3 || cs.length > 10 || !cs.every(function (c) { return c.name && isImg(c.img) && c.cost >= 0; })) return "من ٣ إلى ١٠ بطاقات: صورة|اسم|تكلفة|يحتاج|يعطي|السبب";
    return cheapest(it) !== Infinity ? null : "لا توجد خطة تحقق الأهداف ضمن الحد";
  }
  return "لعبة غير معروفة";
}
function stateOf(t) { return t <= 0 ? "solid" : t >= 100 ? "gas" : "liquid"; }
/* محتوى لوحة التحكم: {s1:[..], s2:[..], s3:[..]}؛ المرحلة غير الصالحة تبقى على الأصل */
function merged(id, saved) {
  var out = {};
  [1, 2, 3].forEach(function (s) {
    var rows = saved && saved["s" + s];
    out[s] = Array.isArray(rows) && rows.length >= MIN[id] && rows.every(function (r) { return !check(id, s, r); }) ? rows : DATA[id][s];
  });
  return out;
}
window.ZAD3G_ADM = { data: DATA, min: MIN, check: check, merged: merged, cheapest: cheapest, isImg: isImg };
if (!on) return;

/* ===================== التسجيل والمحرّك ===================== */
(window.ZEXT = window.ZEXT || []).push(function (A) {
var K = A.K, w = A.w, G = A.G;
var clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };
var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
var src = function (k) { return /^https:/.test(k) ? k : "../images/zad/" + k + ".webp"; };
var img = function (k, cls) { return k ? '<img class="' + (cls || "g3i") + '" src="' + esc(src(k)) + '" alt="" draggable="false" decoding="async">' : ""; };
var owl = function (n) { return '<img class="g3-owl" src="../images/owl/sm/owl-' + n + '.webp" alt="بومة زاد" draggable="false">'; };
/* الصوت بلا توليد مدفوع: صوت مرفوع من اللوحة، وإلا مقطع «هلا» المخزّن إن سبق توليده، وإلا صوت الجهاز */
var audio = null, turn = 0, clips = {};
var muted = function () { try { return localStorage.getItem("hg_vmute") === "1"; } catch (e) { return false; } };
var spoken = function (t) { return String(t || "").replace(/<[^>]*>/g, " ").replace(/×/g, " ضرب ").replace(/÷/g, " على ").replace(/\+/g, " زائد ").replace(/−/g, " ناقص ").replace(/[«»"()]/g, " ").replace(/\s+/g, " ").trim(); };
var hush = function () { turn++; try { audio && audio.pause(); } catch (e) { /* */ } try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* */ } };
var play = function (url) { try { audio = audio || new Audio(); audio.src = url; var p = audio.play(); p && p.catch && p.catch(function () {}); } catch (e) { /* */ } };
var device = function (text) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  try {
    var u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().filter(function (x) { return /^ar/i.test(x.lang); })[0];
    u.lang = v ? v.lang : "ar-SA"; if (v) u.voice = v; u.rate = 0.85;
    speechSynthesis.speak(u);
  } catch (e) { /* */ }
};
var stored = function (text) {
  if (!A.db || !window.crypto || !crypto.subtle || text.length > 88) return Promise.resolve(null);
  if (!clips[text]) clips[text] = crypto.subtle.digest("SHA-256", new TextEncoder().encode("hala1|" + text)).then(function (b) {
    var h = Array.prototype.slice.call(new Uint8Array(b), 0, 12).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
    var u = A.db.url + "/storage/v1/object/public/wiam/" + h + ".mp3";
    return fetch(u, { method: "HEAD" }).then(function (r) { return r.ok ? u : null; });
  }).catch(function () { return null; });
  return clips[text];
};
var speak = function (text, snd) {
  hush(); if (muted()) return;
  if (snd) return play(snd);
  var t = spoken(text), mine = turn;
  stored(t).then(function (u) { if (mine !== turn || muted()) return; u ? play(u) : device(t); });
};
/* فتح صوت الجهاز على الآيفون من داخل أول ضغطة */
var unlocked = false;
var unlock = function () { if (unlocked) return; unlocked = true; try { window.speechSynthesis && speechSynthesis.speak(new SpeechSynthesisUtterance("")); } catch (e) { /* */ } };
var cache = {};
function load(id) {
  if (cache[id]) return cache[id];
  var db = A.db;
  if (!db || !db.url) return Promise.resolve(merged(id, null));
  var c = new AbortController(), tm = setTimeout(function () { c.abort(); }, 1500);
  cache[id] = fetch(db.url + "/rest/v1/game_content?select=data&game_id=eq." + id, { headers: { apikey: db.key, Authorization: "Bearer " + db.key }, signal: c.signal })
    .then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) { clearTimeout(tm); return merged(id, rows[0] && rows[0].data); })
    .catch(function () { delete cache[id]; return merged(id, null); });
  return cache[id];
}
var cfg = function (id) {
  var m = A.meta(id) || {};
  return { stages: clamp(m.stages || 3, 1, 3), diff: clamp(m.diff || 2, 1, 3) };
};

/* ---------- خريطة المراحل والشارات وحفظ التقدّم ---------- */
function adventure(t, spec) {
  var c = cfg(spec.id), key = A.vt("hg_g3_" + spec.id), st = { done: {}, cur: null };
  try { var s = JSON.parse(localStorage.getItem(key) || "null"); if (s && s.done) st = s; } catch (e) { /* */ }
  var keep = function () { try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) { /* */ } };
  var data = null;
  var box = function (html) { hush(); t.innerHTML = A.R + '<div class="g3z ' + spec.id + '" dir="rtl">' + html + "</div>"; var r = t.querySelector(".g3z"); r.addEventListener("click", unlock, true); return r; };
  var count = function (s) { var n = data[s].length; return clamp(spec.count ? spec.count(c.diff, n) : c.diff + 1, 1, n); };

  function map() {
    if (!t.isConnected) return;
    var done = 0, cards = "";
    for (var s = 1; s <= c.stages; s++) {
      var d = st.done[s], locked = s > 1 && !st.done[s - 1], half = st.cur && st.cur.s === s && st.cur.i > 0;
      if (d) done++;
      cards += '<button type="button" class="g3-stage' + (d ? " done" : "") + (locked ? " lock" : "") + '" data-s="' + s + '"' + (locked ? " disabled" : "") + '>' +
        '<span class="g3-medal">' + img(locked ? "i_lock" : d ? "i_trophy" : spec.pics[s - 1], "g3i") + "</span>" +
        "<b>" + s + ". " + spec.stages[s - 1] + "</b><small>" + (d ? "شارة «" + spec.badges[s - 1] + "» " + "★★★".slice(0, d) : locked ? "أكمل المرحلة السابقة" : half ? "تابع من حيث توقفت" : "ابدأ") + "</small></button>";
    }
    var root = box('<div class="g3-head">' + owl("welcome") + "<p>" + spec.intro + '</p><button type="button" class="g3-say" aria-label="استمع">🔊</button></div><div class="g3-stages">' + cards + "</div>" +
      (done >= c.stages ? '<button type="button" class="g3-go g3-fin">إنهاء المغامرة</button>' : ""));
    A.X(0, 0);
    root.querySelector(".g3-say").onclick = function () { speak(spec.intro); };
    A.O(function () { speak(spec.intro); });
    root.querySelectorAll(".g3-stage").forEach(function (b) { b.onclick = function () { A.Ft(); run(+b.dataset.s); }; });
    var fin = root.querySelector(".g3-fin");
    if (fin) fin.onclick = function () {
      A.Ft();
      var total = 0, sum = 0;
      for (var s = 1; s <= c.stages; s++) { total += 3; sum += st.done[s] || 0; }
      A.tgend(t, total, "", 300, sum);
    };
  }

  function run(s) {
    var n = count(s), list;
    if (st.cur && st.cur.s === s && st.cur.i < n && st.cur.ids) list = st.cur.ids.filter(function (j) { return data[s][j]; });
    var i = 0, first = 0;
    if (list && list.length === n) { i = st.cur.i; first = st.cur.first || 0; }
    else list = w(data[s].map(function (_, j) { return j; })).slice(0, n);
    var save = function () { st.cur = { s: s, i: i, first: first, ids: list }; keep(); };
    function round() {
      if (!t.isConnected) return;
      if (i >= n) return badge(s, first, n);
      save(); A.X(n, i);
      var item = data[s][list[i]], miss = 0, finished = false, hintFn = null, line = "";
      var dots = ""; for (var k = 0; k < n; k++) dots += '<i class="' + (k < i ? "done" : k === i ? "now" : "") + '"></i>';
      var root = box('<div class="g3-bar"><button type="button" class="g3-back">المراحل</button><span class="g3-dots">' + dots + '</span><button type="button" class="g3-hint">تلميح</button></div>' +
        '<div class="g3-head">' + owl("explaining") + '<p class="g3-q" aria-live="polite"></p><button type="button" class="g3-say" aria-label="أعد السماع">🔊</button></div><div class="g3-body"></div><div class="g3-fb" role="status"></div>');
      var q = root.querySelector(".g3-q"), fb = root.querySelector(".g3-fb"), pose = root.querySelector(".g3-owl"), hintBtn = root.querySelector(".g3-hint");
      var setPose = function (p) { pose.src = "../images/owl/sm/owl-" + p + ".webp"; };
      var api = {
        s: s, item: item, diff: c.diff, body: root.querySelector(".g3-body"),
        alive: function () { return root.isConnected; },
        /* show: يعرض السؤال؛ aloud: ينطقه تلقائيًا (نقتصر على التعليمات القصيرة) */
        ask: function (text, aloud) {
          q.textContent = text; line = text;
          if (aloud !== false) setTimeout(function () { root.isConnected && !finished && speak(text, item.snd); }, 300);
        },
        listen: function (text) { line = text; },
        hint: function (fn) { hintFn = fn; },
        note: function (text, cls) { fb.className = "g3-fb " + (cls || ""); fb.textContent = text || ""; },
        wrong: function (el, text) {
          miss++; A.snd.bad(); setPose("encouraging");
          if (el) { el.classList.add("no"); setTimeout(function () { el.classList.remove("no"); }, 500); }
          api.note(text || "لا بأس، جرّب مرة أخرى", "no");
          if (miss >= 4 - c.diff && hintFn) api.note((text ? text + " — " : "") + "انظر التلميح المضيء", "no"), hintFn(false);
        },
        good: function (text) { A.snd.ok(); setPose("success"); api.note(text, "ok"); },
        done: function (why, clean) {
          if (finished) return; finished = true;
          if (miss === 0 && clean !== false) first++;
          A.snd.ok(); A.zfx("chime"); setPose("success"); hintBtn.disabled = true;
          fb.className = "g3-fb ok";
          fb.innerHTML = '<span><b>أحسنت!</b> ' + esc(why || "") + '</span><div><button type="button" class="g3-hear">🔊 الشرح</button><button type="button" class="g3-go g3-next">التالي</button></div>';
          fb.querySelector(".g3-hear").onclick = function () { speak(why); };
          fb.querySelector(".g3-next").onclick = function () { A.Ft(); i++; if (i < n) round(); else badge(s, first, n); };
          A.tgboom(fb);
          fb.scrollIntoView && fb.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
      };
      root.querySelector(".g3-back").onclick = function () { A.Ft(); map(); };
      root.querySelector(".g3-say").onclick = function () { speak(line, item.snd); };
      A.O(function () { speak(line, item.snd); });
      hintBtn.onclick = function () { A.Ft(); miss++; hintFn && hintFn(true); };
      spec.round(api);
    }
    round();
  }

  function badge(s, first, n) {
    if (!t.isConnected) return;
    var stars = first >= n ? 3 : first >= Math.ceil(n / 2) ? 2 : 1;
    st.done[s] = Math.max(stars, st.done[s] || 0); st.cur = null; keep();
    var more = s < c.stages;
    var root = box('<div class="g3-badge">' + owl("success") + '<span class="g3-medal big">' + img("i_trophy") + "</span><h3>شارة «" + spec.badges[s - 1] + "»</h3><p class=\"g3-stars\">" + "★★★".slice(0, stars) + "<span>" + "★★★".slice(stars) + "</span></p><p>أكملت مرحلة " + spec.stages[s - 1] + '</p><div class="g3-row">' +
      (more ? '<button type="button" class="g3-go g3-nx">المرحلة التالية</button>' : '<button type="button" class="g3-go g3-nx">إلى الخريطة</button>') +
      '<button type="button" class="g3-alt g3-map">خريطة المراحل</button></div></div>');
    A.X(0, 0); A.zfx("chime"); A.tgboom(root.querySelector(".g3-medal"), 24);
    speak("أحسنت! حصلت على شارة " + spec.badges[s - 1]);
    root.querySelector(".g3-nx").onclick = function () { A.Ft(); more ? run(s + 1) : map(); };
    root.querySelector(".g3-map").onclick = function () { A.Ft(); map(); };
  }

  box('<p class="g3-load">لحظة…</p>');
  load(spec.id).then(function (d) { if (t.isConnected) { data = d; map(); } });
}
var el = function (cls, html, label) { var b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html; if (label) b.setAttribute("aria-label", label); return b; };

/* ================= ١) أكاديمية عالم الرياضيات: ابنِ خطوات الحل ================= */
function math(api) {
  var it = api.item, steps = mathSteps(it), k = 0, have = numsOf(it.text).filter(function (x, i, a) { return a.indexOf(x) === i; }), eq = { a: null, op: null, b: null }, typed = "", phase = "eq";
  api.ask("اقرأ المسألة، ثم ابنِ خطوات حلها", api.item.snd ? true : api.s === 1);
  api.listen(it.text);
  api.body.innerHTML = '<div class="g3-story">' + (it.img ? img(it.img) : "") + "<p>" + esc(it.text).replace(/\d+/g, "<mark>$&</mark>") + '</p><button type="button" class="g3-say2">🔊 اسمع المسألة</button></div>' +
    '<ol class="g3-done"></ol><p class="g3-step"></p><div class="g3-eq" dir="ltr"></div><div class="g3-chips" dir="ltr"></div><div class="g3-ops" dir="ltr"></div><div class="g3-pad" dir="ltr" hidden></div>';
  var $ = function (q) { return api.body.querySelector(q); };
  $(".g3-say2").onclick = function () { speak(it.text, it.snd); };
  var keys = $(".g3-pad");
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "مسح", "0", "تحقق"].forEach(function (d) {
    var b = el("g3-key" + (d === "تحقق" ? " ok" : ""), d);
    b.onclick = function () {
      A.Ft();
      if (d === "مسح") typed = typed.slice(0, -1);
      else if (d === "تحقق") return answer(b);
      else if (typed.length < 4) typed += d;
      draw();
    };
    keys.appendChild(b);
  });
  function draw() {
    var s = steps[k];
    $(".g3-step").textContent = "الخطوة " + (k + 1) + " من " + steps.length + ": " + s.ask;
    $(".g3-eq").innerHTML = '<button type="button" class="g3-slot" data-x="a">' + (eq.a === null ? "□" : eq.a) + '</button><b class="g3-slot op">' + (eq.op || "○") + '</b><button type="button" class="g3-slot" data-x="b">' + (eq.b === null ? "□" : eq.b) + '</button><b>=</b><b class="g3-res">' + (phase === "num" ? typed || "?" : "?") + "</b>";
    api.body.querySelectorAll("button.g3-slot").forEach(function (b) { b.onclick = function () { if (phase !== "eq") return; eq[b.dataset.x] = null; draw(); }; });
    var chips = $(".g3-chips"); chips.innerHTML = "";
    have.forEach(function (n) {
      var b = el("g3-chip", String(n), "العدد " + n);
      b.onclick = function () { A.Ft(); if (phase !== "eq") return; if (eq.a === null) eq.a = n; else eq.b = n; draw(); test(); };
      chips.appendChild(b);
    });
    var ops = $(".g3-ops"); ops.innerHTML = "";
    ["+", "−", "×", "÷"].forEach(function (o) {
      var b = el("g3-opb" + (eq.op === o ? " sel" : ""), o, { "+": "جمع", "−": "طرح", "×": "ضرب", "÷": "قسمة" }[o]);
      b.dataset.o = o;
      b.onclick = function () { A.Ft(); if (phase !== "eq") return; eq.op = o; draw(); test(); };
      ops.appendChild(b);
    });
    keys.hidden = phase !== "num";
    chips.hidden = ops.hidden = phase === "num";
  }
  function test() {
    var s = steps[k];
    if (eq.a === null || eq.b === null || !eq.op) return;
    var same = eq.a === s.a && eq.b === s.b, swap = eq.a === s.b && eq.b === s.a && (s.op === "+" || s.op === "×");
    if (eq.op === s.op && (same || swap)) { phase = "num"; typed = ""; api.note("معادلة صحيحة! احسب الناتج", "ok"); draw(); }
    else {
      var why = eq.op !== s.op ? "فكّر: ماذا تطلب الخطوة، أن نجمع أم نطرح أم نضرب أم نقسم؟" : "العملية صحيحة، لكن راجع الأعداد وترتيبها";
      api.wrong($(".g3-eq"), why);
      var keepOp = eq.op === s.op ? eq.op : null;
      setTimeout(function () { if (api.alive() && phase === "eq") { eq = { a: null, op: keepOp, b: null }; draw(); } }, 900);
    }
  }
  function answer(btn) {
    var s = steps[k];
    if (!typed) return;
    if (Number(typed) !== s.r) { api.wrong(btn, "راجع حسابك: " + eq.a + " " + s.op + " " + eq.b); typed = ""; return draw(); }
    var li = document.createElement("li");
    li.innerHTML = "<span>" + esc(s.ask) + '</span><b dir="ltr">' + s.a + " " + s.op + " " + s.b + " = " + s.r + "</b><small>" + esc(s.why) + "</small>";
    $(".g3-done").appendChild(li);
    have.push(s.r); k++; eq = { a: null, op: null, b: null }; typed = ""; phase = "eq";
    if (k >= steps.length) {
      $(".g3-step").textContent = "حللت المسألة! راجع خطوات الحل في الأعلى";
      $(".g3-eq").innerHTML = ""; $(".g3-chips").hidden = $(".g3-ops").hidden = keys.hidden = true;
      return api.done("الإجابة: " + s.r);
    }
    api.good("صحيح! استعمل الناتج في الخطوة التالية"); draw();
  }
  api.hint(function () {
    var s = steps[k]; if (!s) return;
    if (phase === "num") return api.note("احسب بهدوء: " + (s.op === "×" ? "اجمع " + s.a + " مكررًا " + s.b + " مرات" : s.op === "÷" ? "كم مرة نجد " + s.b + " في " + s.a + "؟" : "ابدأ بالآحاد ثم العشرات"), "no");
    var b = api.body.querySelector('.g3-opb[data-o="' + s.op + '"]');
    if (eq.op === s.op) { api.body.querySelectorAll(".g3-chip").forEach(function (c) { if (+c.textContent === s.a || +c.textContent === s.b) c.classList.add("lit"); }); api.note("الأعداد المضيئة هي المطلوبة", "no"); }
    else if (b) { b.classList.add("lit"); api.note("العملية المناسبة مضيئة", "no"); }
  });
  draw();
}

/* ================= ٢) محرر اللغة ================= */
function edit(api) {
  return api.s === 1 ? editWords(api) : api.s === 2 ? editMarks(api) : editBuild(api);
}
function paper(title, inner) { return '<div class="g3-paper"><div class="g3-mast">' + img("270f") + "<b>" + title + "</b></div>" + inner + "</div>"; }
function editWords(api) {
  var it = api.item, fix = fixList(it), left = Object.keys(fix).length, open = null, at = -1;
  api.ask("أنت المحرر: المس الكلمة الخطأ ثم أصلح حرفها", true);
  api.body.innerHTML = paper("صحيفة الصف", '<p class="g3-text">' + String(it.text).split(/\s+/).map(function (x) {
    var core = strip(x), tail = x.slice(core.length);
    return '<button type="button" class="g3-word" data-w="' + esc(core) + '">' + esc(core) + "</button>" + esc(tail);
  }).join(" ") + '</p><p class="g3-left"></p>') + '<div class="g3-desk" hidden></div><button type="button" class="g3-say2">🔊 اسمع النص</button>';
  var desk = api.body.querySelector(".g3-desk"), lf = api.body.querySelector(".g3-left");
  var count = function () { lf.textContent = left ? "أخطاء باقية: " + left : "صار النص سليمًا"; };
  api.body.querySelector(".g3-say2").onclick = function () {
    speak(String(it.text).split(/\s+/).map(function (x) { var c = strip(x); return fix[c] ? fix[c] + x.slice(c.length) : x; }).join(" "), it.snd);
  };
  /* مكتب التصحيح: حروف الكلمة، ثم ماذا نفعل بالحرف المختار */
  function show() {
    var word = open.dataset.w, ls = lettersOf(word);
    desk.hidden = false;
    desk.innerHTML = '<p>المس الحرف الذي يحتاج إلى إصلاح</p><div class="g3-letters">' + ls.map(function (c, i) {
      return '<button type="button" class="g3-let' + (i === at ? " sel" : "") + '" data-i="' + i + '">' + c + "</button>";
    }).join("") + '</div><div class="g3-acts"></div><div class="g3-fixes"></div>';
    desk.querySelectorAll(".g3-let").forEach(function (b) { b.onclick = function () { A.Ft(); at = +b.dataset.i; show(); }; });
    if (at < 0) return;
    var acts = desk.querySelector(".g3-acts");
    [["swap", "بدّله"], ["del", "احذفه"], ["after", "أضف بعده"]].concat(at === 0 ? [["before", "أضف قبله"]] : []).forEach(function (a) {
      var b = el("g3-act", a[1]); b.dataset.a = a[0];
      b.onclick = function () {
        A.Ft();
        desk.querySelectorAll(".g3-act").forEach(function (x) { x.classList.toggle("sel", x === b); });
        if (a[0] === "del") { var t = ls.slice(); t.splice(at, 1); return apply(t.join(""), b); }
        var tray = desk.querySelector(".g3-fixes"); tray.innerHTML = "";
        w(trayFor(word, fix[word], at, a[0])).forEach(function (c) {
          var o = el("g3-chip", c);
          o.onclick = function () {
            A.Ft();
            var t = ls.slice();
            if (a[0] === "swap") t[at] = c; else t.splice(a[0] === "after" ? at + 1 : at, 0, c);
            apply(t.join(""), o);
          };
          tray.appendChild(o);
        });
      };
      acts.appendChild(b);
    });
  }
  function apply(result, btn) {
    var word = open.dataset.w;
    if (result !== fix[word]) return api.wrong(btn, "لم تصبح الكلمة صحيحة بعد، انظر إلى أولها وآخرها وهمزتها");
    open.textContent = result; open.classList.remove("sel"); open.classList.add("fixed"); open = null; desk.hidden = true; desk.innerHTML = ""; left--; count();
    if (!left) return api.done("أصلحت كل الأخطاء، وصارت صفحتك جاهزة للنشر");
    api.good("تصحيح صحيح");
  }
  api.body.querySelectorAll(".g3-word").forEach(function (b) {
    b.onclick = function () {
      A.Ft();
      if (b.classList.contains("fixed")) return;
      if (!fix[b.dataset.w]) return api.wrong(b, "هذه الكلمة صحيحة، ابحث عن غيرها");
      if (open) open.classList.remove("sel");
      open = b; at = -1; b.classList.add("sel"); b.classList.remove("lit"); api.note(""); show();
    };
  });
  count();
  api.hint(function () {
    if (!open) {
      var b = Array.prototype.filter.call(api.body.querySelectorAll(".g3-word"), function (x) { return fix[x.dataset.w] && !x.classList.contains("fixed"); })[0];
      return b && b.classList.add("lit");
    }
    var x = lettersOf(open.dataset.w), y = lettersOf(fix[open.dataset.w]), i = 0;
    while (i < x.length - 1 && x[i] === y[i]) i++;
    var l = desk.querySelectorAll(".g3-let")[i]; l && l.classList.add("lit");
  });
}
var RULE = { ".": "النقطة في آخر الجملة التامة", "،": "الفاصلة تفصل بين أجزاء الجملة", "؟": "علامة الاستفهام بعد السؤال", "!": "علامة التعجب بعد الإعجاب أو الدهشة", ":": "النقطتان بعد كلمة قال وقبل الكلام" };
var NAME = { ".": "نقطة", "،": "فاصلة", "؟": "استفهام", "!": "تعجب", ":": "نقطتان" };
function editMarks(api) {
  var it = api.item, toks = tokens(it.text), left = 0, sel = null;
  api.ask("المس الدائرة، ثم اختر علامة الترقيم", true);
  var html = toks.map(function (x) {
    if (x[0] !== "[") return "<span>" + esc(x) + "</span>";
    left++;
    return '<button type="button" class="g3-gap" data-m="' + esc(x.slice(1, -1)) + '" aria-label="ضع علامة"></button>';
  }).join("");
  api.body.innerHTML = paper("ضع علامات الترقيم", '<p class="g3-text">' + html + "</p>") + '<button type="button" class="g3-say2">🔊 اسمع النص</button><div class="g3-tray">' +
    MARKS.map(function (m) { return '<button type="button" class="g3-mark" data-m="' + m + '"><b>' + m + "</b><small>" + NAME[m] + "</small></button>"; }).join("") + "</div>";
  api.body.querySelector(".g3-say2").onclick = function () { speak(String(it.text).replace(/\[([^\]]*)\]/g, "$1"), it.snd); };
  var gaps = Array.prototype.slice.call(api.body.querySelectorAll(".g3-gap"));
  var pick = function (g) { if (sel) sel.classList.remove("sel"); sel = g; g && g.classList.add("sel"); };
  gaps.forEach(function (g) { g.onclick = function () { A.Ft(); if (!g.classList.contains("fixed")) pick(g); }; });
  pick(gaps[0]);
  api.body.querySelectorAll(".g3-mark").forEach(function (b) {
    b.onclick = function () {
      A.Ft();
      if (!sel) return api.note("المس دائرة أولًا");
      if (b.dataset.m !== sel.dataset.m) return api.wrong(b, RULE[sel.dataset.m]);
      sel.textContent = sel.dataset.m; sel.classList.remove("sel"); sel.classList.add("fixed"); left--;
      var nx = gaps.filter(function (g) { return !g.classList.contains("fixed"); })[0];
      sel = null; pick(nx);
      if (!left) return api.done("علامات الترقيم تجعل المعنى واضحًا");
      api.good("علامة صحيحة: " + NAME[b.dataset.m]);
    };
  });
  api.hint(function () {
    if (!sel) return;
    api.note(RULE[sel.dataset.m], "no");
  });
}
function editBuild(api) {
  var it = api.item, cols = colsOf(it), pick = [];
  api.ask("اختر من كل عمود لتبني جملة سليمة", true);
  api.body.innerHTML = '<div class="g3-goal">' + img(it.img) + "<b>" + esc(it.goal) + '</b></div><div class="g3-paper"><p class="g3-text g3-live">…</p></div><div class="g3-cols"></div><button type="button" class="g3-go g3-pub">انشر الجملة</button>';
  var host = api.body.querySelector(".g3-cols"), live = api.body.querySelector(".g3-live"), groups = [];
  var draw = function () { live.textContent = cols.map(function (c, j) { return pick[j] ? pick[j].t : "…"; }).join(" "); };
  cols.forEach(function (c, j) {
    var col = document.createElement("div"); col.className = "g3-col"; groups.push(col);
    w(c.slice()).forEach(function (o) {
      var b = el("g3-chip", esc(o.t));
      b.onclick = function () {
        A.Ft(); pick[j] = o;
        col.querySelectorAll(".g3-chip").forEach(function (x) { x.classList.toggle("sel", x === b); x.classList.remove("no", "lit"); });
        draw();
      };
      b.g3ok = o.ok; col.appendChild(b);
    });
    host.appendChild(col);
  });
  api.body.querySelector(".g3-pub").onclick = function () {
    A.Ft();
    if (cols.some(function (_, j) { return !pick[j]; })) return api.note("اختر من كل عمود");
    var wrongCols = groups.filter(function (_, j) { return !pick[j].ok; });
    if (wrongCols.length) {
      wrongCols.forEach(function (g) { var x = g.querySelector(".sel"); x && x.classList.add("bad"); setTimeout(function () { x && x.classList.remove("bad"); }, 1200); });
      return api.wrong(null, "اقرأ الجملة: هل الفعل يوافق الفاعل، وهل تطابق الصورة؟");
    }
    speak(live.textContent);
    this.disabled = true;
    api.done(it.why || "جملة سليمة");
  };
  api.hint(function () {
    for (var j = 0; j < groups.length; j++) if (!pick[j] || !pick[j].ok) {
      groups[j].querySelectorAll(".g3-chip").forEach(function (b) { if (b.g3ok) b.classList.add("lit"); });
      return;
    }
  });
}

/* ================= ٣) رحلة حول العالم ================= */
function world(api) {
  var it = api.item, seen = 0, facts = it.facts.map(parts);
  api.ask("المس الأماكن المضيئة لتستكشف " + it.name, true);
  api.body.innerHTML = '<div class="g3-scene ' + esc(it.bg || "desert") + '"><span class="g3-place">' + esc(it.name) + (it.place ? " · " + esc(it.place) : "") + "</span></div>" +
    '<div class="g3-factbox" aria-live="polite"></div><button type="button" class="g3-go g3-nextp" hidden>جهّز حقيبتك</button>';
  var scene = api.body.querySelector(".g3-scene"), fbox = api.body.querySelector(".g3-factbox"), next = api.body.querySelector(".g3-nextp");
  facts.forEach(function (f, j) {
    var b = el("g3-spot p" + j, img(f[0]) + "<small>" + esc(f[1]) + "</small>", f[1]);
    b.onclick = function () {
      A.Ft();
      if (!b.classList.contains("seen")) { b.classList.add("seen"); seen++; A.zfx("pop", 0.5); }
      fbox.innerHTML = "<b>" + esc(f[1]) + ":</b> " + esc(f[2]) + ' <button type="button" class="g3-hear">🔊</button>';
      fbox.querySelector(".g3-hear").onclick = function () { speak(f[2]); };
      if (seen === facts.length) next.hidden = false;
    };
    scene.appendChild(b);
  });
  api.hint(function () { var b = api.body.querySelector(".g3-spot:not(.seen)"); b && b.classList.add("lit"); });
  next.onclick = function () { A.Ft(); pack(); };
  function pack() {
    var items = it.pack.map(parts), need = items.filter(function (p) { return p[2] === "1"; }).length, chosen = [];
    api.ask("ضع في الحقيبة ما يناسب هذا المكان: " + need + " أشياء", true);
    api.body.innerHTML = '<div class="g3-bag">' + img("i_bag") + '<div class="g3-in"></div></div><div class="g3-items"></div><button type="button" class="g3-go g3-close">أغلق الحقيبة</button>';
    var host = api.body.querySelector(".g3-items"), inbag = api.body.querySelector(".g3-in"), btns = [];
    w(items.slice()).forEach(function (p) {
      var b = el("g3-item", img(p[0]) + "<small>" + esc(p[1]) + "</small>", p[1]); b.p = p; btns.push(b);
      b.onclick = function () {
        A.Ft();
        var at = chosen.indexOf(p);
        if (at >= 0) { chosen.splice(at, 1); b.classList.remove("sel"); }
        else { if (chosen.length >= need) return api.note("الحقيبة امتلأت، أخرج شيئًا أولًا"); chosen.push(p); b.classList.add("sel"); A.zfx("pop", 0.4); }
        b.classList.remove("bad", "lit");
        inbag.innerHTML = chosen.map(function (x) { return img(x[0]); }).join("");
      };
      host.appendChild(b);
    });
    api.body.querySelector(".g3-close").onclick = function () {
      A.Ft();
      if (chosen.length < need) return api.note("بقي مكان في حقيبتك");
      var wr = btns.filter(function (b) { return b.classList.contains("sel") && b.p[2] !== "1"; });
      if (wr.length) { wr.forEach(function (b) { b.classList.add("bad"); }); return api.wrong(null, wr[0].p[1] + ": " + (wr[0].p[3] || "لا يناسب المكان")); }
      api.good("حقيبة ممتازة! " + chosen.map(function (x) { return x[1]; }).join("، ")); quiz();
    };
    api.hint(function () { var b = btns.filter(function (x) { return x.p[2] === "1" && !x.classList.contains("sel"); })[0]; b && b.classList.add("lit"); });
  }
  function quiz() {
    api.ask(it.q, true);
    api.body.innerHTML = '<div class="g3-opts"></div>';
    var host = api.body.querySelector(".g3-opts"), good = null;
    w([it.right].concat(it.wrong)).forEach(function (o) {
      var b = el("g3-opt", esc(o));
      if (o === it.right) good = b;
      b.onclick = function () {
        A.Ft();
        if (o !== it.right) return api.wrong(b, "ارجع إلى ما استكشفته");
        b.classList.add("ok"); host.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
        host.insertAdjacentHTML("afterend", '<div class="g3-stamp">' + img("1f5fa") + "<b>ختم " + esc(it.name) + "</b></div>");
        api.done(it.why);
      };
      host.appendChild(b);
    });
    api.hint(function () { good.classList.add("lit"); });
  }
}

/* ================= ٤) مهندس العلوم ================= */
var SNAME = { solid: "صلب (ثلج)", liquid: "سائل (ماء)", gas: "غاز (بخار)" };
var SURF = { ice: "جليد", wood: "خشب", carpet: "سجاد" };
function lab(api) { return api.s === 1 ? labHeat(api) : api.s === 2 ? labPush(api) : api.item.kind === "circuit" ? labCircuit(api) : labChoice(api); }
function labHeat(api) {
  var it = api.item, T = +it.start;
  api.ask(it.task, true);
  api.body.innerHTML = '<div class="g3-beaker"><div class="g3-mat"></div><b class="g3-state"></b></div><div class="g3-therm"><button type="button" class="g3-temp" data-d="-10">برّد</button><input type="range" min="-20" max="120" step="5" aria-label="درجة الحرارة"><button type="button" class="g3-temp" data-d="10">سخّن</button></div><p class="g3-deg"></p><button type="button" class="g3-go g3-try">جرّب</button>';
  var $ = function (q) { return api.body.querySelector(q); }, r = $("input");
  r.value = T;
  var draw = function () {
    var s = stateOf(T), m = $(".g3-mat");
    if (m.dataset.s !== s) {
      m.dataset.s = s; m.className = "g3-mat " + s;
      var n = s === "solid" ? 4 : s === "gas" ? 9 : 6, h = "";
      for (var i = 0; i < n; i++) h += '<i style="--i:' + i + '"></i>';
      m.innerHTML = h;
    }
    $(".g3-state").textContent = SNAME[s];
    $(".g3-deg").textContent = "الحرارة: " + T + "°";
  };
  r.oninput = function () { T = +r.value; draw(); };
  api.body.querySelectorAll(".g3-temp").forEach(function (b) { b.onclick = function () { A.Ft(); T = clamp(T + +b.dataset.d, -20, 120); r.value = T; draw(); }; });
  $(".g3-try").onclick = function () {
    A.Ft();
    if (stateOf(T) !== it.target) return api.wrong($(".g3-beaker"), "المادة الآن " + SNAME[stateOf(T)] + "، غيّر الحرارة");
    this.disabled = true; r.disabled = true;
    api.done(it.why);
  };
  api.hint(function () { api.note(it.target === "solid" ? "الماء يتجمد عند 0 أو أقل" : it.target === "gas" ? "الماء يغلي عند 100" : "الماء سائل بين 0 و 100", "no"); });
  draw();
}
function labPush(api) {
  var it = api.item, force = it.surface === "pick" ? +it.force : 3, surf = it.surface === "pick" ? null : it.surface, busy = false, tries = 0;
  api.ask(it.task, true);
  api.body.innerHTML = '<div class="g3-track" dir="ltr"><span class="g3-zone" style="left:' + (+it.zone[0]) + "%;width:" + (it.zone[1] - it.zone[0]) + '%"></span><span class="g3-box">' + img("x_box") + "</span></div>" +
    (it.surface === "pick" ? '<div class="g3-surfs">' + Object.keys(SURF).map(function (k) { return '<button type="button" class="g3-chip" data-k="' + k + '">' + SURF[k] + "</button>"; }).join("") + "</div><p class=\"g3-deg\">قوة الدفع: " + force + "</p>"
      : '<p class="g3-deg">السطح: ' + SURF[surf] + '</p><label class="g3-force">قوة الدفع <output>3</output><input type="range" min="1" max="10" value="3"></label>') +
    '<button type="button" class="g3-go g3-push">ادفع</button>';
  var $ = function (q) { return api.body.querySelector(q); }, track = $(".g3-track"), bx = $(".g3-box");
  var paint = function () { track.className = "g3-track " + (surf || "wood"); };
  var r = $("input"); if (r) r.oninput = function () { force = +r.value; $("output").textContent = force; reset(); };
  var reset = function () { bx.style.transition = "none"; bx.style.left = "0%"; };
  api.body.querySelectorAll(".g3-surfs .g3-chip").forEach(function (b) {
    b.onclick = function () { A.Ft(); surf = b.dataset.k; api.body.querySelectorAll(".g3-surfs .g3-chip").forEach(function (x) { x.classList.toggle("sel", x === b); }); paint(); reset(); };
  });
  $(".g3-push").onclick = function () {
    A.Ft();
    if (busy) return;
    if (!surf) return api.note("اختر السطح أولًا");
    busy = true; tries++; reset(); bx.offsetWidth;
    var d = dist(force, surf);
    bx.style.transition = "left 1.3s cubic-bezier(.2,.7,.3,1)"; bx.style.left = Math.min(d, 100) + "%";
    A.zfx("pop", 0.5);
    var btn = this;
    setTimeout(function () {
      if (!api.alive()) return;
      busy = false;
      if (d >= +it.zone[0] && d <= +it.zone[1]) { btn.disabled = true; return api.done(it.why + " (محاولاتك: " + tries + ")"); }
      api.wrong(bx, d < +it.zone[0] ? "وقف قبل المنطقة: " + (it.surface === "pick" ? "سطح أملس أكثر" : "ادفع أقوى") : "تجاوز المنطقة: " + (it.surface === "pick" ? "سطح أخشن" : "ادفع أخف"));
    }, 1450);
  };
  api.hint(function () {
    if (it.surface === "pick") return api.note("الجليد أملس، والسجاد خشن، والخشب بينهما", "no");
    var good = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(function (f) { var d = dist(f, surf); return d >= +it.zone[0] && d <= +it.zone[1]; });
    api.note("جرّب قوة " + (good[0] > 1 ? "أكبر من " + (good[0] - 1) : "صغيرة") + " وأقل من " + (good[good.length - 1] + 2), "no");
  });
  paint();
}
function labCircuit(api) {
  var it = api.item, list = it.parts.map(parts), gaps = [null, null], shut = false;
  api.ask(it.task, true);
  api.body.innerHTML = '<div class="g3-circuit" dir="ltr"><span class="g3-bat"><i class="g3-cell"></i><small>بطارية</small></span><button type="button" class="g3-hole" data-g="0" aria-label="فراغ"></button><span class="g3-bulb">' + img("1f4a1") + '</span><button type="button" class="g3-hole" data-g="1" aria-label="فراغ"></button></div>' +
    '<button type="button" class="g3-switch" aria-pressed="false">أغلق المفتاح</button><div class="g3-items"></div>';
  var $ = function (q) { return api.body.querySelector(q); }, holes = api.body.querySelectorAll(".g3-hole"), host = $(".g3-items"), circ = $(".g3-circuit");
  var draw = function () {
    holes.forEach(function (h, j) { h.innerHTML = gaps[j] ? img(gaps[j][0]) + "<small>" + esc(gaps[j][1]) + "</small>" : "<b>+</b>"; });
    host.querySelectorAll(".g3-item").forEach(function (b) { b.classList.toggle("used", gaps.indexOf(b.p) >= 0); });
  };
  var off = function () { shut = false; circ.classList.remove("lit"); $(".g3-switch").textContent = "أغلق المفتاح"; };
  w(list.slice()).forEach(function (p) {
    var b = el("g3-item", img(p[0]) + "<small>" + esc(p[1]) + "</small>", p[1]); b.p = p;
    b.onclick = function () {
      A.Ft(); if (b.classList.contains("used")) return;
      var j = gaps.indexOf(null); if (j < 0) return api.note("المس قطعة في الدائرة لإزالتها");
      gaps[j] = p; off(); draw();
    };
    host.appendChild(b);
  });
  holes.forEach(function (h) { h.onclick = function () { A.Ft(); gaps[+h.dataset.g] = null; off(); draw(); }; });
  $(".g3-switch").onclick = function () {
    A.Ft(); if (shut) return;
    if (gaps[0] === null || gaps[1] === null) return api.wrong(circ, "الدائرة مفتوحة: املأ الفراغين");
    var ins = gaps.filter(function (p) { return p[2] !== "1"; })[0];
    if (ins) return api.wrong(circ, "المصباح لم يضئ: " + ins[1] + " لا يوصل الكهرباء");
    shut = true; circ.classList.add("lit"); this.textContent = "المصباح مضيء"; this.disabled = true; A.zfx("chime");
    api.done(it.why);
  };
  api.hint(function () { var b = Array.prototype.filter.call(host.querySelectorAll(".g3-item"), function (x) { return x.p[2] === "1" && !x.classList.contains("used"); })[0]; b && b.classList.add("lit"); });
  draw();
}
function labChoice(api) {
  var it = api.item, good = null;
  api.ask(it.task, true);
  api.body.innerHTML = (it.img ? '<div class="g3-goal">' + img(it.img) + "</div>" : "") + '<div class="g3-opts"></div>';
  var host = api.body.querySelector(".g3-opts");
  w(it.opts.slice()).forEach(function (o) {
    var b = el("g3-opt", esc(o));
    if (o === it.opts[0]) good = b;
    b.onclick = function () {
      A.Ft();
      if (o !== it.opts[0]) return api.wrong(b, "فكّر: من أين تأتي الطاقة هنا؟");
      b.classList.add("ok"); host.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
      api.done(it.why);
    };
    host.appendChild(b);
  });
  api.hint(function () { good.classList.add("lit"); });
}

/* ================= ٥) استراتيجية زاد: خطّط ثم نفّذ ثم قيّم ================= */
function plan(api) {
  var it = api.item, cards = cardsOf(it), goals = String(it.goals).split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean), min = cheapest(it), queue = [], running = false, runs = 0;
  api.ask("رتّب خطتك ببطاقات الخطوات، ثم اضغط «نفّذ»", true);
  api.listen(it.title + ". المطلوب: " + it.goal);
  api.body.innerHTML = '<div class="g3-goal">' + img(it.img) + "<div><b>" + esc(it.title) + "</b><small>المطلوب: " + esc(it.goal) + '</small></div></div><div class="g3-meter"><span></span><i></i></div><ol class="g3-plan"></ol><div class="g3-deck"></div><div class="g3-row"><button type="button" class="g3-go g3-runp">نفّذ الخطة</button><button type="button" class="g3-alt g3-clear">امسح الخطة</button></div>';
  var unit = it.unit ? "ال" + String(it.unit).replace(/^ال/, "") : "التكلفة";
  var $ = function (q) { return api.body.querySelector(q); }, deck = $(".g3-deck"), list = $(".g3-plan"), meter = $(".g3-meter span"), bar = $(".g3-meter i");
  var spend = function (n) { meter.textContent = unit + ": " + n + " من " + it.budget; bar.style.setProperty("--p", Math.min(100, n / it.budget * 100) + "%"); bar.classList.toggle("over", n > it.budget); };
  var total = function () { return queue.reduce(function (s, c) { return s + c.cost; }, 0); };
  var draw = function () {
    list.innerHTML = "";
    queue.forEach(function (c, j) {
      var li = document.createElement("li");
      var b = el("g3-step-card", "<em>" + (j + 1) + "</em>" + img(c.img) + "<span>" + esc(c.name) + "</span><small>إزالة</small>", "أزل " + c.name);
      b.onclick = function () { if (running) return; A.Ft(); queue.splice(j, 1); api.note(""); draw(); };
      li.appendChild(b); list.appendChild(li);
    });
    if (!queue.length) list.innerHTML = '<li class="empty">المس البطاقات بالترتيب</li>';
    deck.querySelectorAll(".g3-card").forEach(function (b) { b.disabled = queue.indexOf(b.c) >= 0; b.classList.remove("lit"); });
    spend(total());
  };
  w(cards.slice()).forEach(function (c) {
    var b = el("g3-card", img(c.img) + "<span>" + esc(c.name) + "</span><small>" + esc(unit) + ": " + c.cost + "</small>", c.name); b.c = c;
    b.onclick = function () { if (running) return; A.Ft(); A.zfx("pop", 0.4); queue.push(c); api.note(""); draw(); };
    deck.appendChild(b);
  });
  $(".g3-clear").onclick = function () { if (running) return; A.Ft(); queue = []; api.note(""); draw(); };
  $(".g3-runp").onclick = function () {
    A.Ft();
    if (running) return;
    if (!queue.length) return api.note("أضف خطوة على الأقل");
    running = true; runs++;
    var has = {}, cost = 0, j = 0, items = list.querySelectorAll(".g3-step-card"), btn = this;
    items.forEach(function (x) { x.classList.remove("ok", "bad"); });
    var fail = function (el_, msg) { running = false; el_ && el_.classList.add("bad"); api.wrong(null, msg); };
    (function step() {
      if (!api.alive()) return;
      if (j >= queue.length) {
        var missing = goals.filter(function (g) { return !has[g]; });
        if (missing.length) return fail(null, "انتهت الخطة ولم يكتمل الهدف، تنقصك خطوة");
        running = false;
        if (cost > min) {
          api.note("خطتك نجحت بتكلفة " + cost + ". توجد خطة أقل (" + min + ")، احذف ما لا تحتاجه", "ok");
          var go = el("g3-alt g3-keep", "أقبل خطتي وأتابع");
          go.onclick = function () { A.Ft(); btn.disabled = true; api.done(it.why, false); };
          return api.body.querySelector(".g3-row").querySelector(".g3-keep") || api.body.querySelector(".g3-row").appendChild(go);
        }
        btn.disabled = true;
        var keepb = api.body.querySelector(".g3-keep"); keepb && keepb.remove();
        return api.done("خطة ممتازة بأقل تكلفة. " + it.why, runs === 1);
      }
      var c = queue[j], lack = c.need.filter(function (n) { return !has[n]; });
      cost += c.cost; spend(cost);
      if (lack.length) return fail(items[j], "الخطوة " + (j + 1) + " لا تنفع الآن: " + (c.why || "تنقصها خطوة قبلها"));
      if (cost > it.budget) return fail(items[j], "تجاوزت الحد: " + cost + " من " + it.budget + ". احذف ما لا يفيد الهدف");
      c.give.forEach(function (g) { has[g] = 1; });
      items[j].classList.add("ok"); A.zfx("pop", 0.35); j++;
      setTimeout(step, 550);
    })();
  };
  api.hint(function () {
    var has = {}; queue.forEach(function (c) { c.give.forEach(function (g) { has[g] = 1; }); });
    var useful = {}, want = goals.slice();
    for (var n = 0; n < 40 && want.length; n++) {
      var g = want.shift();
      cards.filter(function (c) { return c.give.indexOf(g) >= 0; }).sort(function (a, b) { return a.cost - b.cost; }).slice(0, 1).forEach(function (c) { useful[c.i] = c; want = want.concat(c.need); });
    }
    var next = Object.keys(useful).map(function (k) { return useful[k]; }).filter(function (c) { return queue.indexOf(c) < 0 && c.need.every(function (x) { return has[x]; }); })[0];
    if (!next) return api.note("راجع ترتيب خطتك من البداية", "no");
    deck.querySelectorAll(".g3-card").forEach(function (b) { b.classList.toggle("lit", b.c === next); });
    api.note("البطاقة المضيئة مفيدة الآن", "no");
  });
  draw();
}

/* ================= التسجيل ================= */
var SPECS = [
  { id: "g3z_math", e: "🔢", t: "أكاديمية عالم الرياضيات", s: "ابنِ خطوات الحل", col: ["#7C3AED", "#4C1D95"], pic: "i_numbers",
    intro: "مسائل من عدة خطوات. ابنِ كل خطوة بالأعداد والعملية، ثم احسب.", end: "تخرّجت من أكاديمية الرياضيات!",
    stages: ["الجمع والطرح", "الضرب", "القسمة"], badges: ["جامع ماهر", "بطل الضرب", "عالم الرياضيات"], pics: ["u_plus", "u_times", "u_divide"], round: math,
    count: function (diff, n) { return diff + 1; } },
  { id: "g3z_edit", e: "✏️", t: "محرر اللغة", s: "صحّح ورقّم وابنِ", col: ["#F59E0B", "#92400E"], pic: "270f",
    intro: "أنت محرر الصحيفة. أصلح الحروف، وضع علامات الترقيم، وابنِ الجمل.", end: "صحيفتك جاهزة للنشر!",
    stages: ["مصلّح الحروف", "علامات الترقيم", "مصنع الجمل"], badges: ["عين المحرر", "سيد الترقيم", "رئيس التحرير"], pics: ["i_search", "270d", "i_board"], round: edit },
  { id: "g3z_world", e: "🌍", t: "رحلة حول العالم", s: "استكشف وجهّز حقيبتك", col: ["#0EA5E9", "#075985"], pic: "1f310",
    intro: "سافر بين بيئات العالم. استكشف كل محطة، وجهّز حقيبتك، واجمع أختام جوازك.", end: "طفت حول العالم!",
    stages: ["الصحراء والقطب", "الغابة والمحيط", "الجبال والسافانا"], badges: ["رحّالة", "مستكشف البيئات", "جغرافي زاد"], pics: ["1f42a", "1f42c", "1f992"], round: world,
    count: function (diff, n) { return n; } },
  { id: "g3z_lab", e: "🔬", t: "مهندس العلوم", s: "جرّب بأمان", col: ["#10B981", "#065F46"], pic: "1f52c",
    intro: "مختبر آمن. غيّر الحرارة، وادفع الصندوق، ووصّل الدائرة، ثم لاحظ ماذا يحدث.", end: "أنت مهندس علوم!",
    stages: ["حالات المادة", "القوة والحركة", "الطاقة"], badges: ["خبير المادة", "مهندس الحركة", "مهندس الطاقة"], pics: ["x_ice", "1f4a8", "1f4a1"], round: lab },
  { id: "g3z_plan", e: "🧭", t: "استراتيجية زاد", s: "خطّط ثم قيّم", col: ["#6D28D9", "#B45309"], pic: "1f9ed",
    intro: "فكّر قبل أن تبدأ. رتّب خطتك، ثم نفّذها، وأصلح ما لا ينجح.", end: "خططك ذكية!",
    stages: ["خطوة بخطوة", "بحساب", "قرار حكيم"], badges: ["مخطط", "مدبّر", "قائد الاستراتيجية"], pics: ["1f331", "1f4cb", "1f3af"], round: plan,
    count: function (diff, n) { return diff === 1 ? 1 : n; } }
];
var D = A.D, ids = [];
SPECS.forEach(function (spec) {
  var g = D(spec.id, spec.e, spec.t, spec.s, spec.col, function (t) { adventure(t, spec); });
  if (!A.reg(g, "g3")) return;
  ids.push(g.id); A.ZGI[g.id] = "zad/" + spec.pic + ".webp";
});
if (!ids.length) return;
var st = A.st.find(function (s) { return s.id === "g3"; });
st.games = ids.concat(st.games || []);
A.ZCAT.g3.cats.unshift(["g3new", "مغامرات الصف الثالث", "خمس مغامرات مع بومة زاد", ["zad/i_map.webp"], ids.slice()]);
});
})();
