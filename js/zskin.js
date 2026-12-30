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
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = base + "css/zad-frame.css?v=32"; l.setAttribute("blocking", "render"); document.head.appendChild(l);
  }
  var s = document.createElement("script"); s.src = base + "js/zshell.js?v=13"; s.defer = true; document.head.appendChild(s);
})();
/* الواجهة الترحيبية الموحّدة (css/zhero.css + js/zhero.js). ZH_LIVE يفعّلها للجميع؛ ?zh=1 يفعّلها في هذا المتصفح للمعاينة و?zh=0 يوقفها. */
(function(){var d=document.documentElement,ZH_LIVE=true,on=ZH_LIVE;try{var q=location.search,L=localStorage;if(/[?&]zh=1\b/.test(q)){L.setItem("zad-zh","1");L.removeItem("zad-zh-off")}if(/[?&]zh=0\b/.test(q)){L.removeItem("zad-zh");L.setItem("zad-zh-off","1")}on=ZH_LIVE?L.getItem("zad-zh-off")!=="1":L.getItem("zad-zh")==="1"}catch(e){}if(!on||d.hasAttribute("data-zh"))return;var b="/zad-store/";try{var c=document.currentScript;if(c&&c.src)b=new URL(c.src).pathname.replace(/js\/[^\/]+$/,"")}catch(e){}d.setAttribute("data-zh","0");var l=document.createElement("link");l.rel="stylesheet";l.href=b+"css/zhero.css?v=5";l.setAttribute("blocking","render");document.head.appendChild(l);var s=document.createElement("script");s.src=b+"js/zhero.js?v=2";document.head.appendChild(s)})();
/* رسومات زاد الموحّدة (js/zicons.js) بدل الرموز التعبيرية والأيقونات القديمة. ZI_LIVE=true: مفعّلة للجميع؛ ?zi=0 يوقفها في هذا المتصفح و?zi=1 يعيدها. */
(function(){var ZI_LIVE=true,on=ZI_LIVE;try{var q=location.search,L=localStorage;if(/[?&]zi=1\b/.test(q)){L.setItem("zad-zi","1");L.removeItem("zad-zi-off")}if(/[?&]zi=0\b/.test(q)){L.removeItem("zad-zi");L.setItem("zad-zi-off","1")}on=(ZI_LIVE?L.getItem("zad-zi-off")!=="1":L.getItem("zad-zi")==="1")||!!sessionStorage.getItem("zad-zi-try")}catch(e){}if(!on||window.ZI)return;var b="/zad-store/";try{var c=document.currentScript;if(c&&c.src)b=new URL(c.src).pathname.replace(/js\/[^\/]+$/,"")}catch(e){}var s=document.createElement("script");s.src=b+"js/zicons.js?v=9";s.defer=true;document.head.appendChild(s)})();
/* التصميم المصغّر الموحّد (css/zad-compact.css). ZC_LIVE يفعّله للجميع؛ ?zc=1 للمعاينة و?zc=0 للإيقاف. */
(function(){var d=document.documentElement,ZC_LIVE=true,on=ZC_LIVE;try{var q=location.search,L=localStorage;if(/[?&]zc=1\b/.test(q))L.setItem("zad-zc","1");if(/[?&]zc=0\b/.test(q))L.setItem("zad-zc","0");var v=L.getItem("zad-zc");on=v?v==="1":ZC_LIVE}catch(e){}if(!on||d.getAttribute("data-zf")==="games"||d.hasAttribute("data-zc"))return;var b="/zad-store/";try{var c=document.currentScript;if(c&&c.src)b=new URL(c.src).pathname.replace(/js\/[^\/]+$/,"")}catch(e){}d.setAttribute("data-zc","");var l=document.createElement("link");l.rel="stylesheet";l.href=b+"css/zad-compact.css?v=1";l.setAttribute("blocking","render");document.head.appendChild(l)})();
/* معيار زاد لبقية الصفحات (css/zad-ds-site.css). منشور للزوار (الدفعة الأولى). ?ds=0 يوقفه في اللسان. للتراجع: DS_LIVE=false. */
(function(){var DS_LIVE=true,on=DS_LIVE;try{if(/[?&]ds=1\b/.test(location.search))sessionStorage.setItem("zad-ds","1");if(/[?&]ds=0\b/.test(location.search))sessionStorage.setItem("zad-ds","0");var v=sessionStorage.getItem("zad-ds");if(v)on=v==="1"}catch(e){}var d=document.documentElement;if(!on||d.hasAttribute("data-zds4"))return;var b="/zad-store/";try{var c=document.currentScript;if(c&&c.src)b=new URL(c.src).pathname.replace(/js\/[^\/]+$/,"")}catch(e){}d.setAttribute("data-zds4","");var l=document.createElement("link");l.rel="stylesheet";l.href=b+"css/zad-ds-site.css?v=1";l.setAttribute("blocking","render");document.head.appendChild(l);
/* الدفعة الثانية: منشورة. للتراجع عنها وحدها: احذف السطر التالي. */{d.setAttribute("data-zds5","");var n=document.createElement("link");n.rel="stylesheet";n.href=b+"css/zad-ds-next.css?v=1";n.setAttribute("blocking","render");document.head.appendChild(n)}})();
/* الشريط العلوي الموحّد (js/zbar.js). ?ztb=0 يعيد الرؤوس السابقة. */
(function(){if(window.__zbar||document.querySelector('script[src*="zbar.js"]'))return;var b="/zad-store/";try{var c=document.currentScript;if(c&&c.src)b=new URL(c.src).pathname.replace(/js\/[^\/]+$/,"")}catch(e){}var s=document.createElement("script");s.src=b+"js/zbar.js?v=8";document.head.appendChild(s)})();

/* معاينة الهوية الرسمية الجديدة (لا تعمل إلا بعد ?zn=1): انظر js/zad-next.js */
(function(){try{if(!/[?&]zn=1\b/.test(location.search)&&localStorage.getItem("zad-zn")!=="1")return;var c=document.currentScript,s=document.createElement("script");s.src=(c&&c.src?c.src.replace(/[^\/]+$/,""):"/zad-store/js/")+"zad-next.js?v=4";document.head.appendChild(s)}catch(e){}})();
