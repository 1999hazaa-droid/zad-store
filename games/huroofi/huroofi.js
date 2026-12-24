/* «حروفي مع زاد»: سبورة زاد وتتبّع الحروف لعبة واحدة. هذه النسخة: أعمار 1–2 (رسم حر)، 3 (خطوط)، 4 (أشكال)، 5 (الحروف المفردة). */
(function () {
"use strict";
var LETTERS = [
 {c:"ا",n:"الألف",body:["M50 18 L50 66"],dots:[]},
 {c:"ب",n:"الباء",body:["M82 40 C86 62 72 66 50 66 C28 66 14 62 18 40"],dots:[{x:50,y:80}]},
 {c:"ت",n:"التاء",body:["M82 40 C86 62 72 66 50 66 C28 66 14 62 18 40"],dots:[{x:43,y:50},{x:57,y:50}]},
 {c:"ث",n:"الثاء",body:["M82 40 C86 62 72 66 50 66 C28 66 14 62 18 40"],dots:[{x:43,y:52},{x:57,y:52},{x:50,y:40}]},
 {c:"ج",n:"الجيم",body:["M30 42 C40 34 54 44 74 44 C50 48 30 60 30 72 C30 88 58 92 76 82"],dots:[{x:52,y:66}]},
 {c:"ح",n:"الحاء",body:["M30 42 C40 34 54 44 74 44 C50 48 30 60 30 72 C30 88 58 92 76 82"],dots:[]},
 {c:"خ",n:"الخاء",body:["M30 42 C40 34 54 44 74 44 C50 48 30 60 30 72 C30 88 58 92 76 82"],dots:[{x:52,y:28}]},
 {c:"د",n:"الدال",body:["M38 42 C52 50 64 58 64 62 C64 68 48 67 32 65"],dots:[]},
 {c:"ذ",n:"الذال",body:["M38 42 C52 50 64 58 64 62 C64 68 48 67 32 65"],dots:[{x:46,y:30}]},
 {c:"ر",n:"الراء",body:["M60 50 C66 66 56 80 34 84"],dots:[]},
 {c:"ز",n:"الزاي",body:["M60 50 C66 66 56 80 34 84"],dots:[{x:60,y:36}]},
 {c:"س",n:"السين",body:["M86 52 C88 66 74 68 72 54 C72 68 56 68 56 56 C60 70 56 84 36 84 C18 84 10 70 16 54"],dots:[]},
 {c:"ش",n:"الشين",body:["M86 52 C88 66 74 68 72 54 C72 68 56 68 56 56 C60 70 56 84 36 84 C18 84 10 70 16 54"],dots:[{x:64,y:42},{x:78,y:42},{x:71,y:30}]},
 {c:"ص",n:"الصاد",body:["M52 64 C62 48 74 42 82 46 C92 52 86 66 70 66 L52 64 C48 58 46 56 46 52 C50 70 46 84 30 84 C16 84 8 72 14 54"],dots:[]},
 {c:"ض",n:"الضاد",body:["M52 64 C62 48 74 42 82 46 C92 52 86 66 70 66 L52 64 C48 58 46 56 46 52 C50 70 46 84 30 84 C16 84 8 72 14 54"],dots:[{x:70,y:30}]},
 {c:"ط",n:"الطاء",body:["M34 66 C46 50 62 42 74 48 C86 56 74 66 56 66 L24 66","M44 16 L44 60"],dots:[]},
 {c:"ظ",n:"الظاء",body:["M34 66 C46 50 62 42 74 48 C86 56 74 66 56 66 L24 66","M44 16 L44 60"],dots:[{x:62,y:30}]},
 {c:"ع",n:"العين",body:["M66 36 C52 26 36 38 42 46 C46 52 60 50 70 46 C46 54 30 62 32 74 C36 90 62 90 78 82"],dots:[]},
 {c:"غ",n:"الغين",body:["M66 36 C52 26 36 38 42 46 C46 52 60 50 70 46 C46 54 30 62 32 74 C36 90 62 90 78 82"],dots:[{x:54,y:18}]},
 {c:"ف",n:"الفاء",body:["M72 54 C62 54 60 38 72 38 C82 38 84 52 78 60 C74 68 60 66 46 66 C24 66 14 64 18 48"],dots:[{x:72,y:25}]},
 {c:"ق",n:"القاف",body:["M72 54 C62 54 60 38 72 38 C84 38 84 56 76 64 C78 84 62 90 46 90 C26 90 18 76 24 58"],dots:[{x:65,y:25},{x:79,y:25}]},
 {c:"ك",n:"الكاف",body:["M74 18 L74 62 C72 68 60 66 48 66 C28 66 16 64 20 48","M56 34 C42 34 42 44 52 45 C60 46 56 54 42 54"],dots:[]},
 {c:"ل",n:"اللام",body:["M70 16 L70 66 C70 88 24 88 26 60"],dots:[]},
 {c:"م",n:"الميم",body:["M60 66 C48 64 50 48 62 48 C74 48 74 66 60 66 L46 66 C40 66 38 70 38 74 L38 92"],dots:[]},
 {c:"ن",n:"النون",body:["M76 48 C84 72 68 84 50 84 C30 84 18 72 24 52"],dots:[{x:50,y:54}]},
 {c:"ه",n:"الهاء",body:["M50 40 C62 50 70 66 52 66 C34 66 38 50 50 40"],dots:[]},
 {c:"و",n:"الواو",body:["M64 58 C54 66 40 60 42 48 C46 34 66 36 66 56 C68 76 54 86 30 88"],dots:[]},
 {c:"ي",n:"الياء",body:["M76 46 C64 38 50 48 62 56 C78 66 74 82 50 82 C30 82 18 72 22 56"],dots:[{x:44,y:93},{x:58,y:93}]}
];
var LETTER, idx = 1;
/* المساعدة تقل: نقاط ← نقطة البداية ← كتابة حرة */
var STAGES = [
  { title:"اكتب على النقاط",        dots:true,  start:true,  tol:7, need:.85 },
  { title:"ابدأ من النقطة الخضراء", dots:false, start:true,  tol:8, need:.80 },
  { title:"الآن اكتب وحدك",         dots:false, start:false, tol:9, need:.70 }
];
/* كل طفل يرى مستويات عمره فقط */
var ISO = LETTERS.map(function (l, i) { return {c:l.c, n:"حرف " + l.n, body:l.body, dots:l.dots, say:"lt" + i}; });
function item(n, body, say) { return {n:n, body:[body], dots:[], say:say}; }
var NUMS = [
 {c:"٠",n:"العدد صفر",body:["M50 40 L62 54 L50 68 L38 54 L50 40"],dots:[],say:null},
 {c:"١",n:"العدد واحد",body:["M48 22 L54 84"],dots:[],say:"n1"},
 {c:"٢",n:"العدد اثنان",body:["M68 22 C64 36 50 40 40 26 L46 84"],dots:[],say:"n2"},
 {c:"٣",n:"العدد ثلاثة",body:["M74 22 C72 36 60 38 57 24 C56 38 42 40 38 24 L44 84"],dots:[],say:"n3"},
 {c:"٤",n:"العدد أربعة",body:["M64 22 C42 24 36 48 58 52 C34 54 30 86 66 80"],dots:[],say:"n4"},
 {c:"٥",n:"العدد خمسة",body:["M50 28 C70 42 76 80 50 80 C24 80 30 42 50 28"],dots:[],say:"n5"},
 {c:"٦",n:"العدد ستة",body:["M34 24 L62 24 L62 84"],dots:[],say:"n6"},
 {c:"٧",n:"العدد سبعة",body:["M28 24 L50 84 L72 24"],dots:[],say:"n7"},
 {c:"٨",n:"العدد ثمانية",body:["M28 84 L50 24 L72 84"],dots:[],say:"n8"},
 {c:"٩",n:"العدد تسعة",body:["M64 38 C54 50 36 46 38 32 C42 18 64 20 64 38 L66 84"],dots:[],say:"n9"},
 {c:"١٠",n:"العدد عشرة",body:["M36 24 L42 84","M68 44 L80 58 L68 72 L56 58 L68 44"],dots:[],say:"n10"}
];
var FORMS = [
 [{p:"في أول الكلمة"},{p:"متصلًا في الوسط والآخر",body:["M84 66 L60 66 C54 66 52 62 52 54 L52 18"],dots:[]}],
 [{p:"في أول الكلمة",body:["M60 46 L60 56 C60 64 56 66 48 66 L26 66"],dots:[{x:56,y:80}]},{p:"في وسط الكلمة",body:["M80 66 L62 66 C56 66 52 62 52 46 L52 56 C52 64 46 66 40 66 L22 66"],dots:[{x:52,y:80}]},{p:"في آخر الكلمة",body:["M90 66 L84 66 C78 66 76 60 76 46 C76 62 68 68 52 68 L36 68 C20 68 14 60 18 46"],dots:[{x:48,y:82}]}],
 [{p:"في أول الكلمة",body:["M60 46 L60 56 C60 64 56 66 48 66 L26 66"],dots:[{x:50,y:32},{x:66,y:32}]},{p:"في وسط الكلمة",body:["M80 66 L62 66 C56 66 52 62 52 46 L52 56 C52 64 46 66 40 66 L22 66"],dots:[{x:45,y:32},{x:59,y:32}]},{p:"في آخر الكلمة",body:["M90 66 L84 66 C78 66 76 60 76 46 C76 62 68 68 52 68 L36 68 C20 68 14 60 18 46"],dots:[{x:41,y:52},{x:56,y:52}]}],
 [{p:"في أول الكلمة",body:["M60 46 L60 56 C60 64 56 66 48 66 L26 66"],dots:[{x:50,y:34},{x:66,y:34},{x:58,y:23}]},{p:"في وسط الكلمة",body:["M80 66 L62 66 C56 66 52 62 52 46 L52 56 C52 64 46 66 40 66 L22 66"],dots:[{x:45,y:34},{x:59,y:34},{x:52,y:23}]},{p:"في آخر الكلمة",body:["M90 66 L84 66 C78 66 76 60 76 46 C76 62 68 68 52 68 L36 68 C20 68 14 60 18 46"],dots:[{x:41,y:54},{x:56,y:54},{x:48,y:42}]}],
 [{p:"في أول الكلمة",body:["M32 44 C46 40 58 50 72 46 C62 54 52 66 40 66 L22 66"],dots:[{x:50,y:80}]},{p:"في وسط الكلمة",body:["M32 44 C46 40 58 50 70 46 L52 66","M82 66 L22 66"],dots:[{x:52,y:80}]},{p:"في آخر الكلمة",body:["M90 62 C84 58 78 52 72 46","M32 46 C46 40 58 48 72 46 C52 52 32 60 32 72 C32 88 60 92 78 82"],dots:[{x:52,y:66}]}],
 [{p:"في أول الكلمة",body:["M32 44 C46 40 58 50 72 46 C62 54 52 66 40 66 L22 66"],dots:[]},{p:"في وسط الكلمة",body:["M32 44 C46 40 58 50 70 46 L52 66","M82 66 L22 66"],dots:[]},{p:"في آخر الكلمة",body:["M90 62 C84 58 78 52 72 46","M32 46 C46 40 58 48 72 46 C52 52 32 60 32 72 C32 88 60 92 78 82"],dots:[]}],
 [{p:"في أول الكلمة",body:["M32 44 C46 40 58 50 72 46 C62 54 52 66 40 66 L22 66"],dots:[{x:52,y:28}]},{p:"في وسط الكلمة",body:["M32 44 C46 40 58 50 70 46 L52 66","M82 66 L22 66"],dots:[{x:52,y:28}]},{p:"في آخر الكلمة",body:["M90 62 C84 58 78 52 72 46","M32 46 C46 40 58 48 72 46 C52 52 32 60 32 72 C32 88 60 92 78 82"],dots:[{x:52,y:28}]}],
 [{p:"في أول الكلمة"},{p:"متصلًا في الوسط والآخر",body:["M86 66 L62 63","M44 40 C54 50 62 58 62 63 C60 68 48 67 32 65"],dots:[]}],
 [{p:"في أول الكلمة"},{p:"متصلًا في الوسط والآخر",body:["M86 66 L62 63","M44 40 C54 50 62 58 62 63 C60 68 48 67 32 65"],dots:[{x:50,y:28}]}],
 [{p:"في أول الكلمة"},{p:"متصلًا في الوسط والآخر",body:["M86 66 C74 66 62 62 60 50 C66 66 56 80 34 84"],dots:[]}],
 [{p:"في أول الكلمة"},{p:"متصلًا في الوسط والآخر",body:["M86 66 C74 66 62 62 60 50 C66 66 56 80 34 84"],dots:[{x:60,y:36}]}],
 [{p:"في أول الكلمة",body:["M82 48 C84 66 70 68 68 54 C68 68 54 68 54 54 C54 66 46 66 24 66"],dots:[]},{p:"في وسط الكلمة",body:["M90 66 L84 66 C78 66 76 62 76 50 C76 68 62 68 62 52 C62 68 48 68 48 50 C48 64 40 66 16 66"],dots:[]},{p:"في آخر الكلمة",body:["M94 66 L90 66 C84 66 84 62 84 52 C84 68 70 68 70 54 C70 68 56 68 56 54 C60 70 56 84 36 84 C18 84 10 70 16 54"],dots:[]}],
 [{p:"في أول الكلمة",body:["M82 48 C84 66 70 68 68 54 C68 68 54 68 54 54 C54 66 46 66 24 66"],dots:[{x:60,y:42},{x:74,y:42},{x:67,y:30}]},{p:"في وسط الكلمة",body:["M90 66 L84 66 C78 66 76 62 76 50 C76 68 62 68 62 52 C62 68 48 68 48 50 C48 64 40 66 16 66"],dots:[{x:56,y:40},{x:70,y:40},{x:63,y:28}]},{p:"في آخر الكلمة",body:["M94 66 L90 66 C84 66 84 62 84 52 C84 68 70 68 70 54 C70 68 56 68 56 54 C60 70 56 84 36 84 C18 84 10 70 16 54"],dots:[{x:62,y:40},{x:76,y:40},{x:69,y:28}]}],
 [{p:"في أول الكلمة",body:["M46 66 C54 52 68 42 78 48 C90 56 80 66 64 66 L46 66 C42 60 40 56 40 48 C40 62 34 66 20 66"],dots:[]},{p:"في وسط الكلمة",body:["M88 66 L58 66 C64 52 74 44 82 48 C92 56 82 66 68 66 L52 66 C46 60 44 56 44 48 C44 62 38 66 18 66"],dots:[]},{p:"في آخر الكلمة",body:["M92 66 L56 66 C62 52 74 44 82 48 C92 56 82 66 68 66 L56 66 C50 60 46 56 46 50 C50 70 46 84 30 84 C16 84 8 72 14 54"],dots:[]}],
 [{p:"في أول الكلمة",body:["M46 66 C54 52 68 42 78 48 C90 56 80 66 64 66 L46 66 C42 60 40 56 40 48 C40 62 34 66 20 66"],dots:[{x:64,y:30}]},{p:"في وسط الكلمة",body:["M88 66 L58 66 C64 52 74 44 82 48 C92 56 82 66 68 66 L52 66 C46 60 44 56 44 48 C44 62 38 66 18 66"],dots:[{x:68,y:30}]},{p:"في آخر الكلمة",body:["M92 66 L56 66 C62 52 74 44 82 48 C92 56 82 66 68 66 L56 66 C50 60 46 56 46 50 C50 70 46 84 30 84 C16 84 8 72 14 54"],dots:[{x:68,y:30}]}],
 [{p:"في أول الكلمة",body:["M28 66 C44 50 62 42 74 48 C86 56 74 66 56 66 L18 66","M40 16 L40 56"],dots:[]},{p:"في وسط الكلمة",body:["M90 66 L40 66 C52 50 66 42 76 48 C88 56 76 66 60 66 L14 66","M42 16 L42 64"],dots:[]},{p:"في آخر الكلمة",body:["M92 66 L34 66 C46 50 62 42 74 48 C86 56 74 66 56 66 L34 66","M36 16 L36 64"],dots:[]}],
 [{p:"في أول الكلمة",body:["M28 66 C44 50 62 42 74 48 C86 56 74 66 56 66 L18 66","M40 16 L40 56"],dots:[{x:62,y:30}]},{p:"في وسط الكلمة",body:["M90 66 L40 66 C52 50 66 42 76 48 C88 56 76 66 60 66 L14 66","M42 16 L42 64"],dots:[{x:66,y:30}]},{p:"في آخر الكلمة",body:["M92 66 L34 66 C46 50 62 42 74 48 C86 56 74 66 56 66 L34 66","M36 16 L36 64"],dots:[{x:62,y:30}]}],
 [{p:"في أول الكلمة",body:["M68 42 C54 34 42 46 50 58 C56 66 46 66 26 66"],dots:[]},{p:"في وسط الكلمة",body:["M84 66 L62 66 C48 56 40 50 46 47 C52 45 62 45 66 47 C70 50 60 60 52 66 L22 66"],dots:[]},{p:"في آخر الكلمة",body:["M90 66 L68 66 C54 56 46 49 54 47 C62 45 72 46 70 50 C66 56 58 62 48 66 C34 70 30 78 34 84 C42 94 66 92 78 84"],dots:[]}],
 [{p:"في أول الكلمة",body:["M68 42 C54 34 42 46 50 58 C56 66 46 66 26 66"],dots:[{x:56,y:22}]},{p:"في وسط الكلمة",body:["M84 66 L62 66 C48 56 40 50 46 47 C52 45 62 45 66 47 C70 50 60 60 52 66 L22 66"],dots:[{x:56,y:32}]},{p:"في آخر الكلمة",body:["M90 66 L68 66 C54 56 46 49 54 47 C62 45 72 46 70 50 C66 56 58 62 48 66 C34 70 30 78 34 84 C42 94 66 92 78 84"],dots:[{x:62,y:32}]}],
 [{p:"في أول الكلمة",body:["M66 66 C54 66 54 48 66 48 C78 48 78 66 66 66 L24 66"],dots:[{x:66,y:34}]},{p:"في وسط الكلمة",body:["M86 66 L62 66 C48 66 48 46 60 46 C72 46 72 66 60 66 L20 66"],dots:[{x:60,y:32}]},{p:"في آخر الكلمة",body:["M92 66 L76 66 C64 66 64 48 74 48 C86 48 86 66 72 66 L44 66 C24 66 14 64 18 48"],dots:[{x:75,y:34}]}],
 [{p:"في أول الكلمة",body:["M66 66 C54 66 54 48 66 48 C78 48 78 66 66 66 L24 66"],dots:[{x:59,y:34},{x:73,y:34}]},{p:"في وسط الكلمة",body:["M86 66 L62 66 C48 66 48 46 60 46 C72 46 72 66 60 66 L20 66"],dots:[{x:53,y:32},{x:67,y:32}]},{p:"في آخر الكلمة",body:["M92 66 L76 66 C64 66 64 48 74 48 C86 48 86 62 76 66 C78 84 62 90 46 90 C26 90 18 76 24 58"],dots:[{x:68,y:34},{x:82,y:34}]}],
 [{p:"في أول الكلمة",body:["M66 20 L46 40 L62 52 C70 60 66 66 56 66 L24 66"],dots:[]},{p:"في وسط الكلمة",body:["M66 20 L46 40 L62 52 C70 60 66 66 56 66","M88 66 L20 66"],dots:[]},{p:"في آخر الكلمة",body:["M94 66 C86 66 78 66 74 60","M74 18 L74 62 C72 68 60 66 48 66 C28 66 16 64 20 48","M56 34 C42 34 42 44 52 45 C60 46 56 54 42 54"],dots:[]}],
 [{p:"في أول الكلمة",body:["M62 16 L62 54 C62 64 56 66 46 66 L28 66"],dots:[]},{p:"في وسط الكلمة",body:["M82 66 L68 66 C62 66 58 62 58 54 L58 16 L58 54 C58 64 52 66 42 66 L22 66"],dots:[]},{p:"في آخر الكلمة",body:["M90 66 C78 66 72 62 70 52 L70 16 L70 66 C70 88 24 88 26 60"],dots:[]}],
 [{p:"في أول الكلمة",body:["M64 66 C52 66 52 50 64 50 C76 50 76 66 64 66 L28 66"],dots:[]},{p:"في وسط الكلمة",body:["M86 66 L64 66 C52 66 52 50 66 50 C78 50 76 66 62 66 L22 66"],dots:[]},{p:"في آخر الكلمة",body:["M90 66 L70 66 C58 66 56 50 68 50 C80 50 78 66 62 66 L46 66 C40 66 38 70 38 74 L38 92"],dots:[]}],
 [{p:"في أول الكلمة",body:["M60 46 L60 56 C60 64 56 66 48 66 L26 66"],dots:[{x:60,y:32}]},{p:"في وسط الكلمة",body:["M80 66 L62 66 C56 66 52 62 52 46 L52 56 C52 64 46 66 40 66 L22 66"],dots:[{x:52,y:32}]},{p:"في آخر الكلمة",body:["M90 62 C84 66 78 60 76 46 C84 72 68 84 50 84 C30 84 18 72 24 52"],dots:[{x:50,y:56}]}],
 [{p:"في أول الكلمة",body:["M46 34 C66 42 76 66 58 66 C44 66 40 54 52 50 C62 48 60 66 44 66 L24 66"],dots:[]},{p:"في وسط الكلمة",body:["M86 66 L60 66 C50 58 44 46 52 44 C60 44 58 58 56 66 C58 76 66 84 58 86 C48 86 50 74 56 66 L22 66"],dots:[]},{p:"في آخر الكلمة",body:["M86 66 L62 66 L56 44 C44 50 36 66 50 66 C56 66 60 66 66 66"],dots:[]}],
 [{p:"في أول الكلمة"},{p:"متصلًا في الوسط والآخر",body:["M88 66 L66 64","M64 58 C54 66 40 60 42 48 C46 34 66 36 66 56 C68 76 54 86 30 88"],dots:[]}],
 [{p:"في أول الكلمة",body:["M60 46 L60 56 C60 64 56 66 48 66 L26 66"],dots:[{x:46,y:80},{x:60,y:80}]},{p:"في وسط الكلمة",body:["M80 66 L62 66 C56 66 52 62 52 46 L52 56 C52 64 46 66 40 66 L22 66"],dots:[{x:45,y:80},{x:59,y:80}]},{p:"في آخر الكلمة",body:["M88 66 C80 66 78 56 66 54 C56 54 58 62 66 66 C80 74 72 86 52 86 C34 86 22 78 26 62"],dots:[{x:44,y:94},{x:58,y:94}]}]
];
/* الصف 1: لكل حرف أشكاله بالترتيب؛ group يجمعها تحت بطاقة واحدة */
var G1 = [];
FORMS.forEach(function (list, g) {
  var l = LETTERS[g];
  list.forEach(function (f, k) {
    G1.push({c:l.c, group:g, last:k === list.length - 1, n:l.n + " " + f.p, body:f.body || l.body, dots:f.body ? f.dots : l.dots, say:"lt" + g});
  });
});
var AGES = {
  "2": {label:"1–2 سنة", free:true},
  "3": {label:"3 سنوات", pick:"اختر خطًّا:", all:"كل الخطوط", word:"الخط", did:"رسم", ease:3, items:[
    item("الخط المستقيم", "M84 53 L16 53"), item("الخط النازل", "M50 20 L50 86"), item("الخط المائل", "M80 24 L20 82"),
    item("الخط المتعرج", "M88 40 L73 66 L58 40 L43 66 L28 40 L13 66"),
    item("الخط المتموج", "M88 53 C80 30 68 30 60 53 C52 76 40 76 32 53 C26 38 18 38 12 50")]},
  "4": {label:"4 سنوات", pick:"اختر شكلًا:", all:"كل الأشكال", word:"الشكل", did:"رسم", ease:2, items:[
    item("الدائرة", "M50 22 C32 22 18 36 18 54 C18 72 32 86 50 86 C68 86 82 72 82 54 C82 36 68 22 50 22", "shcircle"),
    item("المربع", "M78 26 L22 26 L22 82 L78 82 L78 26", "shsquare"),
    item("المثلث", "M50 20 L18 80 L82 80 L50 20", "shtriangle"),
    item("المستطيل", "M86 34 L14 34 L14 74 L86 74 L86 34", "shrect"),
    item("القلب", "M50 38 C40 18 14 26 18 48 C22 66 40 74 50 86 C60 74 78 66 82 48 C86 26 60 18 50 38", "shheart"),
    item("النجمة", "M50 18 L59 42 L85 43 L65 60 L72 85 L50 71 L28 85 L35 60 L15 43 L41 42 L50 18", "shstar")]},
  "5": {label:"5 سنوات", ruled:true, pick:"اختر حرفًا:", all:"كل الحروف", word:"الحرف", did:"كتب", ease:0, items:ISO},
  "6": {label:"6 سنوات", ruled:true, tabs:[["الحروف",0,28],["الأرقام",28,39]], pick:"اختر:", all:"كل الحروف والأرقام", word:"الخط", did:"كتب", ease:0, items:ISO.concat(NUMS)},
  "g1": {label:"الصف 1", ruled:true, grouped:true, pick:"اختر حرفًا:", all:"كل الحروف", word:"الحرف", did:"كتب", ease:0, items:G1}
};
/* الصفوف 2–4: كلمات وجمل على السطر */
function texts(list) { return list.map(function (t) { return {n:t, text:t, body:[], dots:[]}; }); }
AGES.g2 = {label:"الصف 2", text:true, pick:"اختر كلمة:", all:"كل الكلمات", word:"الكلمة", did:"كتب كلمة", items:texts(["باب","قلم","بيت","قمر","شمس","كتاب","زهرة","سمكة","عصفور","مدرسة"])};
AGES.g3 = {label:"الصف 3", text:true, list:true, pick:"اختر جملة:", all:"كل الجمل", word:"الجملة", did:"كتب جملة", items:texts(["العلمُ نورٌ.","أحبُّ مدرستي.","قرأتُ قصةً جميلةً.","تشرقُ الشمسُ صباحًا.","أساعدُ أمي في البيت.","أغسلُ يديَّ قبل الأكل."])};
AGES.g4 = {label:"الصف 4", text:true, list:true, pick:"اختر جملة:", all:"كل الجمل", word:"الجملة", did:"كتب جملة", items:texts(["هل قرأتَ قصةَ اليوم؟","ما أجملَ البحرَ في الصباح!","كم أحبُّ وطني عُمان!","في الحديقة أشجارٌ، وأزهارٌ، وعصافير.","أستيقظُ مبكرًا، ثم أذهبُ إلى مدرستي.","قال أبي: «النظافةُ من الإيمان»."])};
var COLORS = [["red","#EF4444","pop"],["orange","#F97316","boing"],["yellow","#FACC15","sparkle"],["green","#22C55E","chime"],["blue","#3B82F6","pop"],["purple","#7C3AED","sparkle"]];
var NS = "http://www.w3.org/2000/svg";

window.ZadHuroofi = function (root, A) {
  var age = "", name = "", stage = 0, stars = 0, timers = [], raf = 0;
  try { name = localStorage.getItem("zad_child_name") || ""; age = localStorage.getItem("zad_child_age") || ""; } catch (e) {}
  /* ملف الطفل في المنصة: يفتح مستويات عمره أو صفه باسمه */
  try {
    var kid = JSON.parse(localStorage.getItem("hg_kid:" + localStorage.getItem("hg_cur")) || "null");
    if (kid) {
      var from = kid.grade >= 1 && kid.grade <= 4 ? "g" + kid.grade : kid.age >= 1 ? String(Math.min(6, Math.max(2, kid.age))) : "";
      if (from) age = from;
      if (kid.n || kid.name) name = String(kid.n || kid.name).slice(0, 20);
    }
  } catch (e) {}
  if (!AGES[age]) age = "";
  var G;
  function key(i) { return age === "5" ? i : age + "-" + i; }
  var player = new Audio();
  function say(k) { if (!A[k]) return; try { player.src = A[k]; var p = player.play(); p && p.catch(function () {}); } catch (e) {} }
  function later(f, ms) { var t = setTimeout(f, ms * (window.ZAD_SPEED || 1)); timers.push(t); return t; }
  function show(html) {
    timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf);
    root.innerHTML = html; return root.firstElementChild;
  }
  function starRow() { return '<span class="on">' + "★".repeat(stars) + "</span>" + "★".repeat(3 - stars); }
  function confetti(box) {
    var C = ["#7C3AED","#FFC93C","#22B45E","#38BDF8","#FF7A59","#EC4899"];
    for (var i = 0; i < 30; i++) {
      var b = document.createElement("i"); b.className = "cf";
      b.style.cssText = "left:" + Math.random()*100 + "%;background:" + C[i%6] + ";animation-delay:" + Math.random()*.5 + "s;animation-duration:" + (1.4+Math.random()) + "s";
      box.appendChild(b);
    }
  }

  var got = {};
  try { got = JSON.parse(localStorage.getItem("zad_huroofi_done") || "{}") || {}; } catch (e) {}
  function pickAge() {
    var s = show('<section class="scr home center"><a class="out" href="../index.html">➜ الألعاب</a><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><h1>حروفي مع زاد</h1><p>كم عمر طفلك؟ أو في أي صف؟</p><div class="ages">' +
      ["2","3","4","5","6","g1","g2","g3","g4"].map(function (k) { return '<button data-a="' + k + '">' + AGES[k].label + '</button>'; }).join("") + '</div></section>');
    s.querySelectorAll(".ages button").forEach(function (b) { b.onclick = function () { age = b.dataset.a; try { localStorage.setItem("zad_child_age", age); } catch (e) {} home(); }; });
  }
  function icon(l) { return l.text || l.c || '<svg viewBox="6 12 88 82"><path d="' + l.body[0] + '"/></svg>'; }
  var tab = 0;
  function tiles() {
    var from = G.tabs ? G.tabs[tab][1] : 0, to = G.tabs ? G.tabs[tab][2] : G.items.length;
    return G.items.map(function (l, i) {
      if (i < from || i >= to || (G.grouped && i && G.items[i - 1].group === l.group)) return "";
      var last = i; while (G.grouped && !G.items[last].last) last++;
      return '<button data-i="' + i + '" class="' + (got[key(last)] ? "done" : "") + '" aria-label="' + (G.grouped ? l.c : l.n) + '">' + icon(l) + '</button>';
    }).join("");
  }
  function home() {
    if (!age) return pickAge();
    G = AGES[age];
    var s = show('<section class="scr home' + (G.free ? " center" : "") + '"><a class="out" href="../index.html">➜ الألعاب</a><div class="top-row"><img class="owl" src="' + A.welcome + '" alt="بومة زاد"><div><h1>حروفي مع زاد</h1><button class="age">' + G.label + ' ✎</button></div></div>' +
      (G.free ? '<button class="big go2">ابدأ الرسم</button>' :
      '<input id="nm" maxlength="20" placeholder="اسم الطفل" autocomplete="off" aria-label="اسم الطفل"><p class="hint">الاسم يبقى على هذا الجهاز فقط. ' + G.pick + '</p>' + (G.tabs ? '<div class="tabs">' + G.tabs.map(function (t, k) { return '<button data-t="' + k + '" class="' + (k === tab ? "on" : "") + '">' + t[0] + '</button>'; }).join("") + '</div>' : "") +
      '<div class="grid g' + age + (G.text ? (G.list ? " lines" : " words") : "") + (G.tabs ? " t" + tab : "") + '">' + tiles() + '</div>') + '</section>');
    s.querySelector(".age").onclick = pickAge;
    if (G.free) { s.querySelector(".go2").onclick = free; return; }
    var inp = s.querySelector("#nm"); inp.value = name;
    inp.oninput = function () { name = inp.value.trim(); try { localStorage.setItem("zad_child_name", name); } catch (e) {} };
    s.querySelectorAll(".grid button").forEach(function (b) { b.onclick = function () { open(+b.dataset.i); }; });
    s.querySelectorAll(".tabs button").forEach(function (b) { b.onclick = function () { tab = +b.dataset.t; home(); }; });
  }
  function open(i) { idx = i; LETTER = G.items[i]; stage = 0; stars = 0; if (G.text) textBoard(); else board(); }

  /* الصفوف 2–4: المساعدة تقل: فوق الكلمة ← نقطة البداية ← كتابة حرة من نموذج صغير */
  var TSTAGES = ["اكتب فوق الخط المنقّط", "ابدأ من النقطة الخضراء ثم اضغط ✓", "الآن اكتب وحدك ثم اضغط ✓"];
  function textBoard() {
    var st = stage, item = LETTER, done = false, strokes = [], cur = null, pid = null, lay = null, wait = 0;
    var s = show('<section class="scr play text"><header><button class="ic back" aria-label="رجوع">➜</button><div class="who"><b>' + G.label + '</b><div class="stars">' + starRow() + '</div></div><img class="buddy" src="' + A.face + '" alt="بومة زاد"></header>' +
      '<p class="msg">' + TSTAGES[st] + '</p><div class="board"><canvas aria-label="' + item.text + '"></canvas></div>' +
      '<nav><button class="tool wipe"><i>🧽</i>امسح</button><button class="tool again"><i>🔁</i>أعد</button>' + (st ? '<button class="tool ok"><i>✅</i>انتهيت</button>' : "") + '</nav></section>');
    var cv = s.querySelector("canvas"), box = s.querySelector(".board"), msg = s.querySelector(".msg"), buddy = s.querySelector(".buddy"), c = cv.getContext("2d");
    function font(ctx, fs) { ctx.font = fs + "px Amiri, serif"; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; }
    function layout(W, H) {
      var words = item.text.split(" "), top = st ? H * .2 : 0, fs, lines;
      for (fs = Math.min(170, H * .45); fs > 18; fs -= 2) {
        font(c, fs); lines = [""];
        words.forEach(function (w) { var l = lines[lines.length - 1], t = l ? l + " " + w : w; if (c.measureText(t).width <= W * .9 || !l) lines[lines.length - 1] = t; else lines.push(w); });
        if (lines.every(function (l) { return c.measureText(l).width <= W * .9; }) && lines.length * fs * 1.9 <= H - top) break;
      }
      var lh = fs * 1.9, y0 = top + (H - top - lines.length * lh) / 2;
      return {W:W, H:H, fs:fs, r:fs * .13, top:top, lines:lines.map(function (t, i) { var w = c.measureText(t).width; return {t:t, w:w, x0:(W - w) / 2, x1:(W + w) / 2, y:y0 + i * lh + fs * 1.2, a:y0 + i * lh, b:y0 + (i + 1) * lh}; })};
    }
    function draw() {
      var W = lay.W, H = lay.H, fs = lay.fs; c.clearRect(0, 0, W, H);
      lay.lines.forEach(function (l) {
        c.lineWidth = 1.5; c.setLineDash([]); c.strokeStyle = "#8B5CF6"; c.beginPath(); c.moveTo(0, l.y); c.lineTo(W, l.y); c.stroke();
        c.strokeStyle = "#D9CEF8"; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(0, l.y - fs * .6); c.lineTo(W, l.y - fs * .6); c.stroke(); c.setLineDash([]);
        font(c, fs);
        if (st === 0) { c.fillStyle = "#ECE6FF"; c.fillText(l.t, W / 2, l.y); c.strokeStyle = "#39209C"; c.lineWidth = 1; c.setLineDash([2, 4]); c.strokeText(l.t, W / 2, l.y); c.setLineDash([]); }
        if (st < 2) { var x = Math.min(W - 9, l.x1 + 6), y = l.y - fs * .35; c.fillStyle = "#22B45E"; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.fillStyle = "#FF7A59"; c.beginPath(); c.moveTo(x - 24, y); c.lineTo(x - 13, y - 6); c.lineTo(x - 13, y + 6); c.fill(); }
      });
      if (st) { var mf = Math.min(lay.top * .42, 34); font(c, mf); while (c.measureText(item.text).width > W * .94 && mf > 12) font(c, --mf); c.fillStyle = "#5427D5"; c.fillText(item.text, W / 2, lay.top * .65); }
      c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = Math.max(4, fs * .085); c.strokeStyle = done ? "#22B45E" : "#7C3AED";
      strokes.forEach(line(c));
    }
    function line(ctx) { return function (k) { ctx.beginPath(); ctx.moveTo(k[0].x, k[0].y); k.forEach(function (p) { ctx.lineTo(p.x + .01, p.y); }); ctx.stroke(); }; }
    function size() {
      var r = box.getBoundingClientRect(), W = cv.clientWidth, H = cv.clientHeight, d = window.devicePixelRatio || 1;
      if (!W || !H || (lay && lay.W === W && lay.H === H)) return;
      cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); strokes = []; lay = layout(W, H); draw();
    }
    /* قناع الحروف: fat لقياس خروج الحبر، وإلا لقياس التغطية */
    function mask(paint) { var m = document.createElement("canvas"); m.width = lay.W; m.height = lay.H; var x = m.getContext("2d", {willReadFrequently:true}); paint(x); return x.getImageData(0, 0, m.width, m.height).data; }
    function glyphs(fat) { return mask(function (x) { font(x, lay.fs); lay.lines.forEach(function (l) { x.fillText(l.t, lay.W / 2, l.y); if (fat) { x.lineWidth = fat; x.lineJoin = "round"; x.strokeText(l.t, lay.W / 2, l.y); } }); }); }
    function judge() {
      var pts = [].concat.apply([], strokes); if (!pts.length) return "more";
      var g = glyphs(), W = lay.W, H = lay.H, out = "ok";
      var near = glyphs(lay.r * (st === 0 ? 1.4 : 1.7)); /* هامش الخروج عن الحرف */
      lay.lines.forEach(function (l) {
        if (out !== "ok") return;
        var mine = strokes.filter(function (k) { var y = k.reduce(function (a, p) { return a + p.y; }, 0) / k.length; return y >= l.a && y < l.b; });
        var box = {x0:W, y0:H, x1:0, y1:0}, gb = {x0:W, y0:H, x1:0, y1:0}, area = 0, len = 0;
        function grow(o, x, y) { o.x0 = Math.min(o.x0, x); o.x1 = Math.max(o.x1, x); o.y0 = Math.min(o.y0, y); o.y1 = Math.max(o.y1, y); }
        for (var y = Math.max(0, l.a | 0); y < Math.min(H, l.b); y += 2) for (var x = 0; x < W; x += 2) if (g[(y * W + x) * 4 + 3] > 128) { area += 4; grow(gb, x, y); }
        mine.forEach(function (k) { k.forEach(function (p, i) { grow(box, p.x, p.y); if (i) len += Math.hypot(p.x - k[i-1].x, p.y - k[i-1].y); }); });
        var bone = area / (lay.fs * .07); /* طول تقريبي لخط الكلمة */
        if (!mine.length || len < bone * .3) { out = "more"; return; }
        if (len > bone * 2.2) { out = "extra"; return; }
        var use = mine;
        if (st > 0) { /* من النموذج: نقبل أي حجم قريب وأي موضع على السطر، ثم نقارن الشكل */
          var sx = (gb.x1 - gb.x0) / Math.max(1, box.x1 - box.x0), sy = (gb.y1 - gb.y0) / Math.max(1, box.y1 - box.y0);
          if (sx > 1.8 || sy > 1.8) { out = "more"; return; }
          use = mine.map(function (k) { return k.map(function (p) { return {x:gb.x0 + (p.x - box.x0) * sx, y:gb.y0 + (p.y - box.y0) * sy}; }); });
        }
        var ink = mask(function (x) { x.lineCap = "round"; x.lineJoin = "round"; x.lineWidth = lay.r * (st === 0 ? 1.7 : 2.4); use.forEach(line(x)); });
        var all = 0, hit = 0, cells = {}, size = Math.max(8, lay.fs * .2);
        for (var yy = Math.max(0, l.a | 0); yy < Math.min(H, l.b); yy += 2) for (var xx = 0; xx < W; xx += 2) { var j = (yy * W + xx) * 4 + 3; if (g[j] > 128) { all++; var key = (xx / size | 0) + ":" + (yy / size | 0), cl = cells[key] || (cells[key] = [0, 0]); cl[0]++; if (ink[j] > 0) { hit++; cl[1]++; } } }
        var parts = 0, filled = 0;
        for (var c2 in cells) if (cells[c2][0] >= size * size / 32) { parts++; if (cells[c2][1] / cells[c2][0] >= .5) filled++; }
        var n = 0, on = 0;
        use.forEach(function (k) { k.forEach(function (p) { n++; var px = Math.max(0, Math.min(W - 1, p.x | 0)), py = Math.max(0, Math.min(H - 1, p.y | 0)); if (near[(py * W + px) * 4 + 3] > 0) on++; }); });
        if (!all || hit / all < (st === 0 ? .72 : .7) || filled / parts < (st === 0 ? .86 : .8)) out = "more";
        else if (on / n < .75) out = "extra";
      });
      return out;
    }
    function result(asked) {
      var r = judge();
      if (r === "more") { if (asked || st === 0) msg.textContent = "جميل! أكمل " + G.word; return; }
      if (r === "extra") { msg.textContent = st ? "محاولة جميلة! امسح واكتبها مثل النموذج" : "محاولة جميلة! امسح واكتب فوق الخط"; return; }
      done = true; stars++; s.querySelector(".stars").innerHTML = starRow(); draw();
      msg.textContent = "أحسنت! نجمة لك"; s.classList.add("win"); buddy.src = A.success; confetti(s); say("good");
      later(function () { if (++stage < 3) textBoard(); else { got[key(idx)] = 1; try { localStorage.setItem("zad_huroofi_done", JSON.stringify(got)); } catch (e) {} cert(); } }, 2400);
    }
    function at(e) { var r = cv.getBoundingClientRect(); return {x:Math.max(0, Math.min(lay.W - 1, e.clientX - r.left)), y:Math.max(0, Math.min(lay.H - 1, e.clientY - r.top))}; }
    cv.addEventListener("pointerdown", function (e) { if (done || !lay || pid !== null) return; e.preventDefault(); clearTimeout(wait); pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (x) {} cur = [at(e)]; strokes.push(cur); draw(); });
    cv.addEventListener("pointermove", function (e) { if (e.pointerId !== pid) return; e.preventDefault(); var p = at(e), q = cur[cur.length - 1], n = Math.ceil(Math.hypot(p.x - q.x, p.y - q.y) / 4); for (var i = 1; i <= n; i++) cur.push({x:q.x + (p.x - q.x) * i / n, y:q.y + (p.y - q.y) * i / n}); draw(); });
    function up(e) { if (e.pointerId !== pid) return; pid = null; if (!done && st === 0) { clearTimeout(wait); wait = later(function () { if (!done && pid === null && cv.isConnected) result(); }, 900); } }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    function wipe() { if (done) return; clearTimeout(wait); strokes = []; pid = null; msg.textContent = TSTAGES[st]; draw(); }
    s.querySelector(".wipe").onclick = wipe;
    s.querySelector(".again").onclick = function () { if (done) return; if (st) { stage = 0; stars = 0; textBoard(); } else wipe(); };
    if (st) s.querySelector(".ok").onclick = function () { if (!done) result(true); };
    s.querySelector(".back").onclick = home;
    /* للاختبار: مقاطع أفقية من داخل الحروف بإحداثيات الشاشة */
    window.ZAD_RUNS = function () {
      var g = glyphs(), o = cv.getBoundingClientRect(), out = [], step = Math.max(2, Math.round(lay.r * .6));
      for (var y = 1; y < lay.H; y += step) for (var x = 0, a = -1; x <= lay.W; x++) { var on = x < lay.W && g[(y * lay.W + x) * 4 + 3] > 128; if (on && a < 0) a = x; if (!on && a >= 0) { out.push([[o.left + a, o.top + y], [o.left + x - 1, o.top + y]]); a = -1; } }
      return out;
    };
    var ready = function () { if (!s.isConnected) return; size(); later(function watch() { if (s.isConnected) { size(); later(watch, 500); } }, 500); };
    if (document.fonts && document.fonts.load) document.fonts.load("40px Amiri", item.text).then(ready, ready); else ready();
  }

  /* 1–2 سنة: رسم حر بالإصبع مع ألوان وأصوات */
  function free() {
    var color = COLORS[0];
    var s = show('<section class="scr play free"><header><button class="ic back" aria-label="رجوع">➜</button><div class="who"><b>ارسم كما تحب</b></div><img class="buddy" src="' + A.face + '" alt="بومة زاد"></header>' +
      '<div class="board"><svg aria-label="سبورة الرسم"></svg></div><nav class="colors">' +
      COLORS.map(function (c, i) { return '<button data-i="' + i + '" class="dot' + (i ? "" : " on") + '" style="background:' + c[1] + '" aria-label="لون"></button>'; }).join("") +
      '<button class="dot wipe" aria-label="امسح">🧽</button></nav></section>');
    var svg = s.querySelector("svg"), live = {};
    function xy(e) { var r = svg.getBoundingClientRect(); return (e.clientX - r.left).toFixed(0) + " " + (e.clientY - r.top).toFixed(0); }
    svg.addEventListener("pointerdown", function (e) {
      e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      var p = document.createElementNS(NS, "path"); p.setAttribute("class", "paint"); p.style.stroke = color[1]; p.setAttribute("d", "M" + xy(e) + " l.1 0"); svg.appendChild(p); live[e.pointerId] = p; say(color[2]);
    });
    svg.addEventListener("pointermove", function (e) { var p = live[e.pointerId]; if (p) p.setAttribute("d", p.getAttribute("d") + " L" + xy(e)); });
    function up(e) { delete live[e.pointerId]; }
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    s.querySelectorAll(".dot[data-i]").forEach(function (b) { b.onclick = function () { color = COLORS[+b.dataset.i]; s.querySelectorAll(".dot").forEach(function (d) { d.classList.remove("on"); }); b.classList.add("on"); say("col" + color[0]); }; });
    s.querySelector(".wipe").onclick = function () { svg.innerHTML = ""; live = {}; say("boing"); };
    s.querySelector(".back").onclick = home;
  }

  function board() {
    var S = Object.assign({}, STAGES[stage]); S.tol += G.ease; if (stage === 2 && G.ease) S.title = "الآن ارسم وحدك"; if (stage === 0 && G.ease) S.title = "ارسم على النقاط";
    var s = show('<section class="scr play"><header><button class="ic back" aria-label="رجوع">➜</button>' +
      '<div class="who"><b>' + LETTER.n + '</b><div class="stars">' + starRow() + '</div></div><img class="buddy" src="' + A.face + '" alt="بومة زاد"></header>' +
      '<p class="msg">' + S.title + '</p>' +
      '<div class="board"><svg viewBox="4 10 92 87" role="img" aria-label="سبورة ' + LETTER.n + '"></svg></div>' +
      '<nav><button class="tool wipe"><i>🧽</i>امسح</button><button class="tool again"><i>🔁</i>أعد</button>' + (LETTER.say ? '<button class="tool hear"><i>🔊</i>استمع</button>' : "") + '</nav></section>');
    var svg = s.querySelector("svg"), msg = s.querySelector(".msg"), buddy = s.querySelector(".buddy");
    function mk(tag, attr, parent) { var e = document.createElementNS(NS, tag); for (var k in attr) e.setAttribute(k, attr[k]); (parent || svg).appendChild(e); return e; }
    if (G.ruled) { /* سطرا الدفتر */
      mk("line", {x1:-100, x2:200, y1:40, y2:40, "class":"top"});
      mk("line", {x1:-100, x2:200, y1:66, y2:66, "class":"base"});
    }
    var paths = LETTER.body.map(function (def) {
      var m = mk("path", {d:def, "class":"model"}), len = m.getTotalLength(), l = [];
      for (var i = 0, n = Math.ceil(len / 2); i <= n; i++) l.push(m.getPointAtLength(len * i / n));
      if (!S.dots) m.style.display = "none";
      return {el:m, len:len, pts:l};
    });
    var pts = [].concat.apply([], paths.map(function (p) { return p.pts; }));
    if (S.dots) {
      paths.forEach(function (p) { var step = p.len / Math.max(4, Math.round(p.len / 6)); for (var d = 0; d <= p.len + .1; d += step) { var q = p.el.getPointAtLength(Math.min(d, p.len)); mk("circle", {cx:q.x, cy:q.y, r:1.1, "class":"pt"}); } });
      LETTER.dots.forEach(function (d) { mk("circle", {cx:d.x, cy:d.y, r:4, "class":"ring"}); });
    }
    if (stage === 2) { /* نموذج صغير للتذكير */
      var g = mk("g", {transform:"translate(5 11) scale(.2)"});
      LETTER.body.forEach(function (def) { mk("path", {d:def, "class":"mini"}, g); });
      LETTER.dots.forEach(function (d) { mk("circle", {cx:d.x, cy:d.y, r:6, "class":"minidot"}, g); });
    }
    LETTER.dots.forEach(function (d) { mk("circle", {cx:d.x, cy:d.y, r:0, "class":"dotpos"}); });
    var inkg = mk("g", {});
    if (S.start) paths.forEach(function (p, i) {
      var k = Math.min(5, p.pts.length - 3), a = p.pts[k], b = p.pts[k + 2];
      mk("path", {d:"M-2.6 -3 L3.4 0 L-2.6 3 Z", "class":"arrow", transform:"translate(" + a.x + " " + a.y + ") rotate(" + Math.atan2(b.y-a.y, b.x-a.x)*180/Math.PI + ")"});
      if (!i) mk("circle", {cx:p.pts[0].x, cy:p.pts[0].y, r:5, "class":"pulse"});
      mk("circle", {cx:p.pts[0].x, cy:p.pts[0].y, r:3.6, "class":"go"});
      if (paths.length > 1) mk("text", {x:p.pts[0].x, y:p.pts[0].y + 1.6, "class":"num"}).textContent = i + 1;
    });
    var hand = mk("text", {"class":"hand"}); hand.textContent = "👆";
    var strokes = [], cur = null, pid = null, done = false, wait = 0;

    function demo() {
      cancelAnimationFrame(raf); var t0 = performance.now(); hand.style.display = "block";
      var steps = paths.map(function (p) { return {ms:500 + p.len * 12, pts:p.pts}; }).concat(LETTER.dots.map(function (d) { return {ms:500, pts:[d]}; }));
      (function f(t) {
        var el = Math.max(0, t - t0), i = 0;
        while (i < steps.length && el > steps[i].ms) el -= steps[i++].ms;
        if (i === steps.length) { hand.style.display = "none"; return; }
        var p = steps[i].pts[Math.round(el / steps[i].ms * (steps[i].pts.length - 1))];
        hand.setAttribute("x", p.x); hand.setAttribute("y", p.y + 8);
        raf = requestAnimationFrame(f);
      })(t0);
    }
    function noDemo() { cancelAnimationFrame(raf); hand.style.display = "none"; }
    function at(e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function dist(a, b) { return Math.hypot(a.x-b.x, a.y-b.y); }
    function near(p, list) { var m = 1e9; for (var i = 0; i < list.length; i++) m = Math.min(m, dist(p, list[i])); return m; }
    function box(l) { var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; l.forEach(function (p) { x0=Math.min(x0,p.x); y0=Math.min(y0,p.y); x1=Math.max(x1,p.x); y1=Math.max(y1,p.y); }); return {x:(x0+x1)/2, y:(y0+y1)/2, w:x1-x0, h:y1-y0}; }
    /* توافق اتجاه القطعة مع أقرب اتجاه للخط (1 موازٍ، 0 متعامد) */
    function flow(m, ux, uy) {
      var best = 0, close = near(m, pts) + 2.5;
      paths.forEach(function (p) {
        for (var i = 1; i < p.pts.length; i++) {
          var a = p.pts[i-1], b = p.pts[i], d = dist(a, b); if (!d || dist(m, b) > close) continue;
          best = Math.max(best, Math.abs((ux * (b.x-a.x) + uy * (b.y-a.y)) / d));
        }
      });
      return best;
    }
    function judge() {
      /* النقطة ضربة صغيرة قرب موضعها، وكل نقطة تُحسب مرة واحدة؛ وما عداها هو جسم الحرف */
      var move = function (p) { return p; }, all = [].concat.apply([], strokes);
      var isDot = function (l) { var b = box(l); return b.w < 9 && b.h < 9; };
      if (stage === 2) { /* الكتابة الحرة: نقبل الحرف أينما كتبه على السبورة */
        var big = strokes.filter(function (l) { return !isDot(l); });
        if (!big.length) return "more";
        var from = box([].concat.apply([], big)), to = box(pts), fs = Math.max(from.w, from.h), ts = Math.max(to.w, to.h);
        if (fs < ts * .35) return "small";
        var k = ts / fs; move = function (p) { return {x:to.x + (p.x-from.x)*k, y:to.y + (p.y-from.y)*k}; };
      }
      var free = LETTER.dots.slice(), body = [], lines = [], stray = false;
      strokes.forEach(function (l) {
        if (isDot(l)) {
          var c = move(box(l)), best = -1, m = S.tol * 1.5;
          free.forEach(function (d, i) { if (dist(c, d) <= m) { m = dist(c, d); best = i; } });
          if (best >= 0) { free.splice(best, 1); return; }
          if (near(c, pts) > S.tol * .4) { stray = true; return; } /* نقطة ليست من الحرف */
        }
        var moved = l.map(move); lines.push(moved); body.push.apply(body, moved);
      });
      if (!body.length) return "more";
      var cov = pts.filter(function (p) { return near(p, body) <= S.tol; }).length / pts.length;
      var acc = body.filter(function (p) { return near(p, pts) <= S.tol * 1.3; }).length / body.length;
      if (cov < S.need) return "more";
      if (stray) return "stray";
      /* ضد الشخبطة: طول الحبر قريب من طول الحرف، واتجاهه مع اتجاه الخط */
      var total = paths.reduce(function (a, p) { return a + p.len; }, 0), used = 0, along = 0, chords = 0;
      lines.forEach(function (l) {
        for (var i = 1, a = l[0]; i < l.length; i++) {
          var b = l[i], d = dist(a, b); if (d < 4 && i < l.length - 1) continue;
          used += d;
          if (d >= 2) { along += d * flow({x:(a.x+b.x)/2, y:(a.y+b.y)/2}, (b.x-a.x)/d, (b.y-a.y)/d); chords += d; }
          a = b;
        }
      });
      if (acc < (stage === 2 ? .8 : .75) || used > total * (1.8 + .15 * G.ease) + 12 || (chords && along / chords < (stage === 2 ? .8 : .74) - .04 * G.ease)) return "extra";
      if (free.length) return "dot";
      return "ok";
    }
    function result() {
      var r = judge();
      if (r === "stray") { msg.textContent = "محاولة جميلة! فيه نقطة زائدة، امسح وجرّب"; return; }
      if (r === "more" || r === "small") { msg.textContent = "جميل! أكمل " + (LETTER.n.indexOf("العدد") === 0 ? "الرقم" : G.word); return; }
      if (r === "dot") { msg.textContent = LETTER.dots.length > 1 ? "رائع! أكمل نقاط الحرف" : "رائع! بقيت نقطة الحرف"; return; }
      if (r === "extra") { msg.textContent = "محاولة جميلة! امسح وجرّب مرة أخرى"; return; }
      done = true; stars++; s.querySelector(".stars").innerHTML = starRow();
      var first = strokes[0][0], wrongEnd = S.start && dist(first, paths[0].pts[paths[0].pts.length-1]) < dist(first, pts[0]) && dist(paths[0].pts[0], paths[0].pts[paths[0].pts.length-1]) > 12;
      msg.textContent = wrongEnd ? "أحسنت! المرة القادمة ابدأ من النقطة الخضراء" : "أحسنت! نجمة لك";
      s.classList.add("win"); buddy.src = A.success; confetti(s); say("good");
      later(function () { if (++stage < STAGES.length) board(); else { got[key(idx)] = 1; try { localStorage.setItem("zad_huroofi_done", JSON.stringify(got)); } catch (e) {} if (G.grouped && !LETTER.last) open(idx + 1); else cert(); } }, 2400);
    }
    function add(p) {
      var l = cur[cur.length-1];
      if (l && dist(l, p) < .6) return;
      cur.push({x:p.x, y:p.y});
      cur.el.setAttribute("d", "M" + cur.map(function (q) { return q.x.toFixed(1) + " " + q.y.toFixed(1); }).join(" L") + (cur.length === 1 ? " l.01 0" : ""));
    }
    svg.addEventListener("pointerdown", function (e) {
      if (done || pid !== null) return; e.preventDefault(); noDemo();
      clearTimeout(wait); pid = e.pointerId; try { svg.setPointerCapture(pid); } catch (x) {}
      cur = []; cur.el = mk("path", {"class":"ink"}, inkg); strokes.push(cur); add(at(e));
    });
    svg.addEventListener("pointermove", function (e) { if (e.pointerId === pid) { e.preventDefault(); add(at(e)); } });
    /* ننتظر قليلًا قبل الحكم حتى يضيف الطفل نقاطه أو خطه الثاني */
    function up(e) { if (e.pointerId !== pid) return; pid = null; if (!done) { clearTimeout(wait); wait = later(function () { if (!done && pid === null && svg.isConnected) result(); }, 900); } }
    svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    function wipe() { if (done) return; clearTimeout(wait); noDemo(); strokes = []; cur = null; pid = null; inkg.innerHTML = ""; msg.textContent = S.title; }
    s.querySelector(".wipe").onclick = wipe;
    s.querySelector(".again").onclick = function () { if (done) return; if (stage) { stage = 0; stars = 0; board(); } else { wipe(); demo(); } };
    if (LETTER.say) s.querySelector(".hear").onclick = function () { say(LETTER.say); };
    s.querySelector(".back").onclick = home;
    hand.style.display = "none";
    if (S.dots) later(demo, 500);
    later(function () { say(LETTER.say); }, 300);
  }

  function cert() {
    var s = show('<section class="scr cert"><div class="paper"><img src="' + A.success + '" alt="بومة زاد"><small>منصة زاد التعليمية</small><h1>شهادة حروفي مع زاد</h1><p>تُمنح إلى</p><h2></h2><p>لأنه ' + G.did + ' ' + (G.grouped ? "حرف " + LETTERS[LETTER.group].n + " بأشكاله في الكلمة" : LETTER.n) + ' بإصبعه وحده</p><div class="stars"><span class="on">★★★</span></div><time></time></div><p class="hint">الشهادة والاسم يبقيان على هذا الجهاز. صوّر الشاشة للاحتفاظ بها.</p><div class="two"><button class="big next">التالي</button><button class="big alt">' + G.all + '</button></div></section>');
    s.querySelector("h2").textContent = name || "بطل زاد";
    try { s.querySelector("time").textContent = new Date().toLocaleDateString("ar-OM-u-nu-latn"); } catch (e) {}
    confetti(s); s.querySelector(".next").onclick = function () { open((idx + 1) % G.items.length); }; s.querySelector(".alt").onclick = home;
  }
  home();
};
})();
