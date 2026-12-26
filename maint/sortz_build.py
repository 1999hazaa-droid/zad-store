"""يبني صفحة تجربة واحدة قائمة بذاتها لـ«الساخن والبارد» (الصور والأصوات داخلها): python3 maint/sortz_build.py . out.html"""
import base64, json, pathlib, re, sys
root, out = pathlib.Path(sys.argv[1]), sys.argv[2]
GAME = sys.argv[3] if len(sys.argv) > 3 else "hotcold"
TITLE = "الكائنات الحية وغير الحية" if GAME == "life" else "الساخن والبارد"
js = (root / "games/sortz.js").read_text(encoding="utf-8")
if GAME == "life": js += (root / "games/sortz_life.js").read_text(encoding="utf-8")
names = set(re.findall(r'"((?:x_|i_|1f|26|27|2b)[0-9a-z_]+)"', js)) | {"2b50"}
uri = lambda p, m: "data:%s;base64,%s" % (m, base64.b64encode(p.read_bytes()).decode())
img = {n: uri(root / f"images/zad/{n}.webp", "image/webp") for n in sorted(names) if (root / f"images/zad/{n}.webp").exists()}
for o in ("welcome", "success", "encouraging"):
    img["owl:" + o] = uri(root / f"images/owl/sm/owl-{o}.webp", "image/webp")
says = set(re.findall(r'"((?:cl|fr|nm|ob|tn)\.[a-z]+)"', js))
files = ["s/chime.mp3", "s/boing.mp3", "gen_mumtaz.mp3", "gen_ahsanta.mp3", "gen_raee.mp3"] + [f"v/{s}.mp3" for s in sorted(says)]
snd = {f: uri(root / "games/audio" / f, "audio/mpeg") for f in files}
shell = """<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>صنّف واكتشف مع زاد: الساخن والبارد</title>
<meta name="claude:search" content="لعبة تعليمية عربية للأطفال: يسحب الطفل الصور ثلاثية الأبعاد إلى مجموعة الساخن أو البارد. مراحل من عمر سنة إلى الصف الرابع. Arabic drag and drop sorting game, hot and cold.">
<style>html,body{margin:0;padding:0;background:#f5f3ff;font-family:-apple-system,"Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif;color:#2b1b5e}
#bar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;background:#5b21b6;color:#fff;font-weight:800;font-size:15px}
#bar button{font-family:inherit;border:0;border-radius:12px;background:#fff;color:#5b21b6;font-weight:800;min-height:36px;padding:0 14px}
#stage{padding:4px}.menu{max-width:560px;margin:0 auto;text-align:center;padding:8px}.menu img{width:120px}.menu h2{margin:4px 0 2px;font-size:20px}.menu p{margin:8px 0 4px;font-weight:700}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.grid.g4{grid-template-columns:repeat(4,1fr)}
.grid button{font-family:inherit;min-height:54px;border:3px solid #ddd6fe;border-radius:16px;background:#fff;color:#2b1b5e;font-weight:800;font-size:15px}
.grid button.on{border-color:#7c3aed;background:#ede9fe}</style></head><body>
<div id="bar"><span>صنّف واكتشف مع زاد</span><button id="home" hidden>رجوع</button></div><main id="stage"></main>
<script>__JS__</script>
<script>(function(){
var IMG=__IMG__,SND=__SND__,KEY="zs_hotcold_demo",stage=document.getElementById("stage"),home=document.getElementById("home"),mem={};
function load(){try{return JSON.parse(localStorage.getItem(KEY))||mem}catch(e){return mem}}
function save(v){mem=v;try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}}
function stars(n){var h='<span class="zso-stars">';for(var i=0;i<3;i++)h+='<img class="'+(i<n?"":"off")+'" src="'+IMG["2b50"]+'" alt="">';return h+"</span>"}
function menu(){home.hidden=true;var d=load(),S=ZSORT.STAGES;
  stage.innerHTML='<div class="menu"><img alt="" src="'+IMG["owl:welcome"]+'"><h2>الساخن والبارد</h2><p>الأعمار</p><div class="grid" data-g="a"></div><p>الصفوف</p><div class="grid g4" data-g="g"></div></div>';
  Object.keys(S).forEach(function(k){var b=document.createElement("button");b.dataset.stage=k;var best=d[k]?Object.keys(d[k]).length:0;b.innerHTML=S[k].name+(best?"<br><small>"+best+" من 3 مستويات ⭐</small>":"");b.onclick=function(){levels(k)};stage.querySelector('[data-g="'+k[0]+'"]').appendChild(b)})}
function levels(k){home.hidden=false;var d=load()[k]||{};
  stage.innerHTML='<div class="menu"><img alt="" src="'+IMG["owl:welcome"]+'"><h2>'+ZSORT.STAGES[k].name+'</h2><div class="grid"></div></div>';
  [1,2,3].forEach(function(l){var b=document.createElement("button");b.dataset.level=l;b.innerHTML="المستوى "+l+"<br><small>"+(d[l]?"⭐".repeat(d[l]):"جديد")+"</small>";b.onclick=function(){go(k,l)};stage.querySelector(".grid").appendChild(b)})}
function go(k,l){home.hidden=false;ZSORT.play(stage,{stage:k,level:l,img:function(n){return IMG[n]},sound:function(p){return SND[p]},done:function(first,n){
  var st=first/n>=.9?3:first/n>=.65?2:1,d=load();d[k]=d[k]||{};d[k][l]=Math.max(d[k][l]||0,st);save(d);
  var w=document.createElement("div");w.className="zso-win";w.innerHTML='<img alt="" src="'+IMG["owl:success"]+'">'+stars(st)+'<button class="zso-btn">'+(l<3?"المستوى التالي":"مرحلة أخرى")+'</button><button class="zso-btn alt">العب مرة أخرى</button>';
  var box=stage.querySelector(".zso");box.style.flexDirection="column";box.innerHTML="";box.appendChild(w);var bs=w.querySelectorAll("button");bs[0].onclick=function(){l<3?go(k,l+1):menu()};bs[1].onclick=function(){go(k,l)}}})}
home.onclick=menu;menu();
})();</script></body></html>"""
if GAME == "life": shell = shell.replace("zs_hotcold_demo", "zs_life_demo").replace("S=ZSORT.STAGES", "S=ZSORT.LIFE").replace("ZSORT.STAGES[k]", "ZSORT.LIFE[k]").replace("ZSORT.play(stage,{", "ZSORT.play(stage,{stages:ZSORT.LIFE,")
shell = shell.replace("الساخن والبارد", TITLE)
if GAME == "life": shell = shell.replace("مجموعة الساخن أو البارد", "مجموعة الحي أو غير الحي").replace("hot and cold", "living and non-living")
html = shell.replace("__IMG__", json.dumps(img)).replace("__SND__", json.dumps(snd)).replace("__JS__", js.replace("</script", "<\\/script"))
pathlib.Path(out).write_text(html, encoding="utf-8")
print(out, len(html), len(img), "صورة", len(snd), "صوت")
