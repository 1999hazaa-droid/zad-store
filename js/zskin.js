/* زاد التعليمية — تفعيل نظام التصميم الموحّد (css/zad-frame.css القسم 4 + js/zshell.js) على صفحات zad-ui.
   يُحمَّل متزامنًا في <head> قبل أي محتوى. صفحات المتجر يفعّلها js/zad-theme.js بنفس المنطق.
   مفعّل للجميع (LIVE)؛ ?zx=0 يوقفه في هذا المتصفح و?zx=1 يعيده. */
(function () {
  var d = document.documentElement, on = false, LIVE = true;
  try {
    var q = location.search, L = localStorage;
    if (/[?&]zx=1\b/.test(q)) { L.setItem("zad-zx", "1"); L.removeItem("zad-zx-off"); }
    if (/[?&]zx=0\b/.test(q)) { L.removeItem("zad-zx"); L.setItem("zad-zx-off", "1"); }
    on = LIVE ? L.getItem("zad-zx-off") !== "1" : L.getItem("zad-zx") === "1";
  } catch (e) { on = LIVE; }
  if (!on) return;
  var base = "/zad-store/";
  try { base = new URL(document.currentScript.src).pathname.replace(/js\/zskin\.js$/, ""); } catch (e) { /* */ }
  if (!d.getAttribute("data-zf")) d.setAttribute("data-zf", "z");
  d.setAttribute("data-zx", "");
  if (!document.querySelector('link[href*="zad-frame.css"]')) {
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = base + "css/zad-frame.css?v=28"; l.setAttribute("blocking", "render"); document.head.appendChild(l);
  }
  var s = document.createElement("script"); s.src = base + "js/zshell.js?v=12"; s.defer = true; document.head.appendChild(s);
})();
/* الواجهة الترحيبية الموحّدة (css/zhero.css + js/zhero.js). ZH_LIVE يفعّلها للجميع؛ ?zh=1 يفعّلها في هذا المتصفح للمعاينة و?zh=0 يوقفها. */
(function(){var d=document.documentElement,ZH_LIVE=true,on=ZH_LIVE;try{var q=location.search,L=localStorage;if(/[?&]zh=1\b/.test(q)){L.setItem("zad-zh","1");L.removeItem("zad-zh-off")}if(/[?&]zh=0\b/.test(q)){L.removeItem("zad-zh");L.setItem("zad-zh-off","1")}on=ZH_LIVE?L.getItem("zad-zh-off")!=="1":L.getItem("zad-zh")==="1"}catch(e){}if(!on||d.hasAttribute("data-zh"))return;var b="/zad-store/";try{var c=document.currentScript;if(c&&c.src)b=new URL(c.src).pathname.replace(/js\/[^\/]+$/,"")}catch(e){}d.setAttribute("data-zh","0");var l=document.createElement("link");l.rel="stylesheet";l.href=b+"css/zhero.css?v=4";l.setAttribute("blocking","render");document.head.appendChild(l);var s=document.createElement("script");s.src=b+"js/zhero.js?v=2";document.head.appendChild(s)})();
/* رسومات زاد الموحّدة (js/zicons.js) بدل الرموز التعبيرية والأيقونات القديمة. ZI_LIVE=false: معاينة فقط؛ ?zi=1 يفعّلها في هذا المتصفح و?zi=0 يوقفها. */
(function(){var ZI_LIVE=false,on=ZI_LIVE;try{var q=location.search,L=localStorage;if(/[?&]zi=1\b/.test(q)){L.setItem("zad-zi","1");L.removeItem("zad-zi-off")}if(/[?&]zi=0\b/.test(q)){L.removeItem("zad-zi");L.setItem("zad-zi-off","1")}on=ZI_LIVE?L.getItem("zad-zi-off")!=="1":L.getItem("zad-zi")==="1"}catch(e){}if(!on||window.ZI)return;var b="/zad-store/";try{var c=document.currentScript;if(c&&c.src)b=new URL(c.src).pathname.replace(/js\/[^\/]+$/,"")}catch(e){}var s=document.createElement("script");s.src=b+"js/zicons.js?v=6";s.defer=true;document.head.appendChild(s)})();
