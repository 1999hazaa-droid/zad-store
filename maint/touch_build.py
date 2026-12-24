import base64,sys,os
R=sys.argv[1]
def u(p,m): return "data:%s;base64,%s"%(m,base64.b64encode(open(os.path.join(R,p),'rb').read()).decode())
o='images/owl/owl-%s.webp'
A={k:u(o%n,'image/webp') for k,n in [('welcome','welcome'),('success','success'),('face','face')]}
for n in range(28): A['lt%d'%n]=u('games/audio/v/lt.%d.mp3'%n,'audio/mpeg')
for k in ['red','orange','yellow','green','blue','purple']: A['col'+k]=u('games/audio/v/col.%s.mp3'%k,'audio/mpeg')
for k in ['circle','square','triangle','rect','heart','star']: A['sh'+k]=u('games/audio/v/shn.%s.mp3'%k,'audio/mpeg')
for k in ['pop','boing','sparkle','chime']: A[k]=u('games/audio/s/%s.mp3'%k,'audio/mpeg')
for n in range(1,11): A['n%d'%n]=u('games/audio/v/n.%d.mp3'%n,'audio/mpeg')
A['good']=u('games/audio/gen_mumtaz.mp3','audio/mpeg')
import json
font="".join("@font-face{font-family:Cairo;font-weight:%d;src:url(%s) format('woff')}"%(w,u('fonts/cairo-%s.woff'%n,'font/woff')) for w,n in [(400,'regular'),(700,'bold')])
font+="@font-face{font-family:Amiri;src:url(%s) format('woff')}"%u('fonts/amiri-regular.woff','font/woff')
html='''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<title>حروفي مع زاد — تجربة</title>
<meta name="claude:search" content="لعبة أطفال: سبورة يرسم عليها الطفل بإصبعه حسب عمره: رسم حر أو خطوط أو أشكال أو حروف وأرقام وكلمات وجمل، على النقاط ثم من نقطة البداية ثم وحده، ويمسح ويعيد، بهوية منصة زاد.">
<style>'''+font+open(os.path.join(R,'games/touch/huroofi.css')).read()+'''</style></head><body><div id="zt"></div><script>'''+open(os.path.join(R,'games/touch/huroofi.js')).read()+'''
ZadHuroofi(document.getElementById("zt"),'''+json.dumps(A)+''');</script></body></html>'''
open(sys.argv[2],'w').write(html);print(len(html))
