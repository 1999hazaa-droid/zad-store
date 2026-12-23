/* خمس ألعاب زاد الجديدة لعمر سنة إلى سنتين: لمس وسحب بسيط، بلا مؤقت ولا خسارة.
   ملف مستقل يسجّل نفسه عبر window.ZEXT. معاينة قبل النشر: تظهر فقط مع ?zb1=1 (و ?zb1=0 يطفئها). */
(function () {
"use strict";
var on = false;
try { var q = location.search; if (/[?&]zb1=1/.test(q)) sessionStorage.setItem("zb1", "1"); if (/[?&]zb1=0/.test(q)) sessionStorage.removeItem("zb1"); on = sessionStorage.getItem("zb1") === "1"; } catch (e) { on = /[?&]zb1=1/.test(location.search); }
if (!on) return;
(window.ZEXT = window.ZEXT || []).push(function (A) {
const {D,S,Vt,X,O,R,tgs,tgok,tgim,tgend,tgboom,zfx,w,G,Ft}=A;
const m=(a,n)=>w([...a]).slice(0,n),y=s=>document.querySelector(s),
tgnm=k=>["apple","banana","orange","grape","strawberry","watermelon"].includes(k)?()=>S("frn."+k):()=>S("nm."+k),
tgsd=k=>()=>Vt(k),tgpre=()=>{};
const zbOwl=m=>`<button class="tgb zby-owl" aria-label="بومة زاد: أعد التعليمة">${tgim("owl/owl-"+(m||"welcome")+".webp")}</button>`,
zbSay=(t,f)=>{const o=t.querySelector(".zby-owl");o&&(o.onclick=()=>{Ft();tgok(t,o);tgs(f)});O(()=>tgs(f));setTimeout(()=>{t.isConnected&&tgs(f)},350)},
zbCheer=t=>{const i=t.querySelector(".zby-owl img");i&&(i.src="../images/owl/owl-success.webp")},
zbStar=el=>{const s=document.createElement("span");s.className="zby-star";s.innerHTML=tgim("zad/i_star.webp");el.appendChild(s);setTimeout(()=>s.remove(),900)},
zbNext=(t,go)=>setTimeout(()=>{t.isConnected&&go()},1500);
/* سحب متسامح: لمسة واحدة تكفي، والإفلات قرب المكان يكفي، ولا شيء يحدث عند الخطأ إلا الرجوع بهدوء */
function zbDrag(el,target,done){el.style.touchAction="none";let x0,y0,on=!1;
el.onpointerdown=e=>{if(el.dataset.in)return;e.preventDefault();Ft();on=!0;x0=e.clientX;y0=e.clientY;try{el.setPointerCapture(e.pointerId)}catch{}el.style.transition="none"};
el.onpointermove=e=>{on&&(el.style.transform=`translate(${e.clientX-x0}px,${e.clientY-y0}px) scale(1.1)`)};
const end=e=>{if(!on)return;on=!1;const tap=Math.hypot(e.clientX-x0,e.clientY-y0)<16,r=target.getBoundingClientRect(),near=Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2))<Math.max(r.width,r.height)*.9;el.style.transition="transform .45s cubic-bezier(.3,1.2,.5,1),opacity .2s .35s";
if(e.type==="pointerup"&&(tap||near)){el.dataset.in=1;el.style.transform="";const a=el.getBoundingClientRect();el.style.transform=`translate(${r.left+r.width/2-a.left-a.width/2}px,${r.top+r.height/2-a.top-a.height/2}px) scale(.85)`;done()}else el.style.transform=""};
el.onpointerup=end;el.onpointercancel=end;el.onclick=e=>{!e.detail&&!el.dataset.in&&(el.dataset.in=1,el.style.opacity=0,done())}}

/* ١) فقاعات زاد: داخل كل فقاعة صديق، المسها ليخرج ويُعرّف بنفسه */
function zbBubbles(t){const P=m(["cat","dog","duck","chick","frog","rabbit","cow","sheep"],8);let w0=0,n=0;tgpre("pop");
function wave(){const g=P.slice(w0*4,w0*4+4);if(!g.length)return tgend(t,8,"أحسنت! خرج كل الأصدقاء",300);let left=g.length;X(8,n);
t.innerHTML=`${R}<div class="tg tg-scene zby zby-bubbles">${g.map((k,i)=>`<button class="tgb zby-bub p${i} zc${i}" data-k="${k}" aria-label="فقاعة">${tgim(k)}<i></i></button>`).join("")}${zbOwl()}</div>`;
zbSay(t,()=>S("q.bub"));
t.querySelectorAll(".zby-bub").forEach(b=>b.onclick=()=>{if(b.classList.contains("free"))return;Ft();b.classList.add("free");zfx("pop",.7);zbStar(b);tgboom(b,8);A.snd.ok();n++;left--;X(8,n);tgs(()=>G(250),tgsd(b.dataset.k),tgnm(b.dataset.k)).then(()=>{!left&&b.isConnected&&(zbCheer(t),zbNext(t,()=>{w0++;wave()}))})})}wave()}

/* ٢) أين اختبأ؟ غطاء كبير واحد وطرف صديق يطل منه، المس الغطاء (لا خيار خاطئ) */
function zbPeek(t){const P=m(["cat","dog","rabbit","duck","sheep"],5),C=m(["zad/x_box.webp","zad/1f333.webp","zad/i_cloud.webp","zad/1f9fa.webp","zad/1f6aa.webp"],5);let i=0;tgpre("sparkle");
function show(){if(i>=P.length)return tgend(t,P.length,"وجدت كل الأصدقاء!",300);X(P.length,i);const k=P[i];
t.innerHTML=`${R}<div class="tg tg-scene zby zby-peek"><button class="tgb zby-hide" aria-label="الغطاء"><span class="zby-who">${tgim(k)}</span><span class="zby-cover">${tgim(C[i])}</span></button>${zbOwl()}</div>`;
zbSay(t,()=>S("where."+k));const b=y(".zby-hide");
b.onclick=()=>{if(b.classList.contains("open"))return;Ft();b.classList.add("open");zfx("sparkle",.6);A.snd.ok();tgboom(b,16);zbCheer(t);tgs(()=>G(300),tgsd(k),tgnm(k)).then(()=>{b.isConnected&&zbNext(t,()=>{i++;show()})})}}show()}

/* ٣) صندوق الأشكال: أشكال كبيرة مجسمة، كل شكل إلى ظله */
function zbShapes(t){const SH={circle:"zad/26bd.webp",star:"zad/i_star.webp",heart:"zad/i_heart.webp"},K0=Object.keys(SH),RD=[m(K0,2),m(K0,3),m(K0,3)];let r=0;tgpre("chime","pop");
function show(){if(r>=RD.length)return tgend(t,RD.length,"الأشكال كلها في الصندوق!",300);X(RD.length,r);const g=RD[r];let left=g.length;
t.innerHTML=`${R}<div class="tg zby zby-shapes n${g.length}"><div class="zby-box">${g.map(k=>`<span class="zby-hole" data-k="${k}">${tgim(SH[k])}</span>`).join("")}</div><div class="zby-tray">${w(g).map(k=>`<button class="tgb zby-shape" data-k="${k}" aria-label="شكل">${tgim(SH[k])}</button>`).join("")}</div>${zbOwl()}</div>`;
zbSay(t,()=>S("shape.q"));
t.querySelectorAll(".zby-shape").forEach(el=>{const h=t.querySelector(`.zby-hole[data-k="${el.dataset.k}"]`);zbDrag(el,h,()=>{setTimeout(()=>{el.style.visibility="hidden";h.classList.add("full");zbStar(h)},420);zfx("chime",.55);A.snd.ok();tgs(()=>S("shn."+el.dataset.k)).then(()=>{!--left&&el.isConnected&&(zbCheer(t),tgboom(t.querySelector(".zby-box"),24),zbNext(t,()=>{r++;show()}))})})})}show()}

/* ٤) أصوات من حولي: أربع صور كبيرة من الحيوانات والأشياء، المس واسمع */
function zbSounds(t){const I={cow:["1f404","cow","nm.cow"],cat:["1f431","cat","nm.cat"],duck:["1f986","duck","nm.duck"],rooster:["1f413","rooster","nm.rooster"],car:["1f697","car","tn.car"],train:["1f682","train","tn.train"],plane:["2708","plane","tn.plane"],rain:["1f327","rain","snd.rain"]},
PG=[["cow","car","cat","train"],["duck","plane","rooster","rain"]];let pg=0;tgpre("car","train");
function show(){if(pg>=PG.length)return tgend(t,8,"سمعت أصواتًا كثيرة!",300);const g=PG[pg];let left=g.length;X(8,pg*4);
t.innerHTML=`${R}<div class="tg zby zby-sounds"><div class="zby-grid">${g.map((k,i)=>`<button class="tgb zby-tile zc${i}" data-k="${k}" aria-label="اسمع">${tgim("zad/"+I[k][0]+".webp")}</button>`).join("")}</div><button class="tgb tg-next" aria-label="التالي" hidden><img src="../images/zad/left.svg" alt="" width="76" height="76"></button>${zbOwl()}</div>`;
zbSay(t,()=>S("q.tap"));const nx=y(".zby-sounds .tg-next");nx.onclick=()=>{pg++;show()};
t.querySelectorAll(".zby-tile").forEach(b=>b.onclick=()=>{Ft();tgok(t,b);A.snd.ok();const[,snd,v]=I[b.dataset.k];tgs(()=>Vt(snd),()=>S(v));if(!b.dataset.d){b.dataset.d=1;b.classList.add("seen");zbStar(b);X(8,pg*4+4-(--left));left||(nx.hidden=!1,zbCheer(t))}})}show()}

/* ٥) سلة فواكه زاد: فاكهة كبيرة واحدة على الشجرة، المسها أو اسحبها إلى السلة */
function zbFruit(t){const F0=m(["apple","banana","orange","grape","strawberry","watermelon"],6);let i=0;tgpre("pop");
t.innerHTML=`${R}<div class="tg tg-scene zby zby-fruit"><div class="zby-tree">${tgim("tree")}</div><div class="zby-slot"></div><div class="zby-bask"><div class="zby-pile"></div>${tgim("basket")}</div>${zbOwl()}</div>`;
const slot=y(".zby-slot"),bk=y(".zby-bask"),pile=y(".zby-pile");zbSay(t,()=>S("q.basket"));X(F0.length,0);
function show(){if(!t.isConnected)return;if(i>=F0.length)return zbCheer(t),tgboom(bk,36),tgend(t,F0.length,"امتلأت السلة بالفواكه!",1200);const k=F0[i];
slot.innerHTML=`<button class="tgb zby-fr" aria-label="فاكهة">${tgim(k)}</button>`;const f=slot.firstElementChild;
zbDrag(f,bk,()=>{setTimeout(()=>{f.remove();pile.insertAdjacentHTML("beforeend",`<span>${tgim(k)}</span>`);tgok(t,bk);zbStar(bk)},420);zfx("pop",.6);A.snd.ok();i++;X(F0.length,i);tgs(tgnm(k)).then(()=>{setTimeout(show,500)})})}show()}

const Z5=[["z1_bubbles","فقاعات زاد","المس الفقاعة ليخرج صديقك",["#06B6D4","#0E7490"],zbBubbles,"zad/1fae7.webp"],["z1_peek","من اختبأ هنا؟","المس الغطاء وشاهد المفاجأة",["#22C55E","#15803D"],zbPeek,"zad/x_box.webp"],["z1_shapes","صندوق الأشكال","ضع كل شكل في مكانه",["#8B5CF6","#6D28D9"],zbShapes,"zad/i_heart.webp"],["z1_sounds","أصوات من حولي","المس الصورة واسمع صوتها",["#F59E0B","#B45309"],zbSounds,"zad/1f682.webp"],["z1_fruit","سلة فواكه زاد","اقطف الفاكهة إلى السلة",["#EC4899","#BE185D"],zbFruit,"zad/1f353.webp"]];
const ids=[];
Z5.forEach(([id,n,d,c,f,img])=>{if(!A.reg(D(id,"⭐",n,d,c,f),"a2"))return;ids.push(id);A.ZGI[id]=img;A.ZA1.add(id);A.ZST.add(id)});
ids.length&&(A.ZCAT.a2.cats.unshift(["zadnew","جديد زاد","خمس ألعاب لمس للصغار",["zad/2b50.webp"],ids]),A.ZHA.a2&&(A.ZHA.a2.zadnew="a2_bubbles"));
});
})();
