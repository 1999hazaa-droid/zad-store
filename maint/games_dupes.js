#!/usr/bin/env node
/* فحص تكرار الألعاب: node maint/games_dupes.js — يفشل (رمز 1) إذا ظهرت لعبتان متكرّرتان في العمر أو الصف نفسه.
   التكرار: العنوان نفسه، أو 60% فأكثر من الأسئلة النصّية بإجاباتها نفسها. يشغَّل بعد إضافة أي لعبة إلى games/games.js. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const P=()=>{const c={};return new Proxy(function(){},{get(t,k){if(k===Symbol.toPrimitive)return()=>'';if(k==='then')return;if(k===Symbol.iterator)return function*(){};if(k==='length')return 0;return c[k]||(c[k]=P())},set(t,k,v){c[k]=v;return true},apply:()=>P(),construct:()=>P()})};
const store={},ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},key:i=>Object.keys(store)[i],get length(){return Object.keys(store).length}};
const ctx={console,localStorage:ls,sessionStorage:ls,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},requestAnimationFrame:()=>0,cancelAnimationFrame(){},devicePixelRatio:1,
  location:{hash:'',search:'?zgm=1',href:'http://x/games/',pathname:'/games/',replace(){},assign(){}},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),Storage:function(){},fetch:()=>new Promise(()=>{}),addEventListener(){},removeEventListener(){},dispatchEvent(){},scrollTo(){},innerWidth:390,innerHeight:800,URL,URLSearchParams,TextEncoder,atob,btoa,performance:{now:()=>0}};
for(const k of 'document navigator history Audio Image speechSynthesis SpeechSynthesisUtterance CustomEvent Event MutationObserver ResizeObserver IntersectionObserver Blob getComputedStyle crypto'.split(' '))ctx[k]=P();
ctx.window=ctx.self=ctx;vm.createContext(ctx);
const hook=`globalThis.__D={K,st,zstg};zsay=t=>{globalThis.__said.push(t);return Promise.resolve()};
tgRounds=(t,n,m,mk)=>{globalThis.__cap={n,mk}};k=(t,n,mk)=>{globalThis.__cap={n,mk:i=>{const r=mk(i);return{top:r.html,say:[()=>zsay(r.say||'')],opts:[{h:String(r.ans??''),ok:true}]}}}};globalThis.__zl=zl;`;
const src=fs.readFileSync(path.join(__dirname,'..','games','games.js'),'utf8').replace('window.ZREG={all:',()=>hook+'window.ZREG={all:');
vm.runInContext(src,ctx);
const {K,st,zstg}=ctx.__D,strip=h=>String(h??'').replace(/<img[^>]*src="([^"]+)"[^>]*>/g,' $1 ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const el=P(),pool={};
for(const g of K){const s=new Set();for(const L of[1,2,3])for(let n=0;n<25;n++){ctx.__cap=null;Object.assign(ctx.__zl,{l:L,done:true,m:0,pre:0});try{g.run(el)}catch{}const c=ctx.__cap;if(!c)continue;
  for(let i=0;i<c.n;i++){try{const r=c.mk(i,L);ctx.__said=[];(r.say||[]).forEach(f=>f&&f());const text=(strip(r.top)+' '+ctx.__said.join(' ')).trim(),ok=r.opts.filter(o=>o.ok).map(o=>strip(o.h)).join('/');
    if(/[\u0621-\u064A0-9].*[\u0621-\u064A0-9]/.test(text.replace(/\S+\.webp/g,'')))s.add((strip(r.top)||ctx.__said.join(' '))+'>'+ok)}catch{}}}pool[g.id]=s}
/* أزواج رُوجعت يدويًا: متشابهة في بعض الأسئلة لكنها ليست نسخة واحدة */
const OK=new Set(['k6_g1prev|k6_g2prev','mul4|k6_g3mul','div4|k6_g3div']);
let bad=0;const seen=new Set();
for(const x of st){const ids=zstg(x.id);for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){const [i,j]=[ids[a],ids[b]].sort(),key=i+'|'+j;if(seen.has(key)||OK.has(key))continue;
  const A=pool[i],B=pool[j],t=id=>K.find(g=>g.id===id).t,same=t(i)===t(j);let n=0;for(const q of A)n+=B.has(q);const m=Math.min(A.size,B.size),r=m>=5?n/m:0;
  if(same||r>=.6){seen.add(key);bad++;console.log(`مكرّر في ${x.id}: ${i} «${t(i)}» و ${j} «${t(j)}» — ${same?'العنوان نفسه':Math.round(r*100)+'% من الأسئلة'}`)}}}
console.log(bad?`${bad} تكرار. اعتمد لعبة واحدة وأضف سطرًا إلى ZMRG في games/games.js، أو راجع الزوج وأضفه إلى OK.`:'لا تكرار.');
process.exit(bad?1:0);
