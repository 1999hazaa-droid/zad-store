import base64,sys,os
R=sys.argv[1]
def u(p,m): return "data:%s;base64,%s"%(m,base64.b64encode(open(os.path.join(R,p),'rb').read()).decode())
o='images/owl/owl-%s.webp'
A={k:u(o%n,'image/webp') for k,n in [('welcome','welcome'),('success','success'),('encourage','encouraging'),('face','face')]}
for n in [0,1,2,5,7,9,11,17,22,23,24,26]: A['lt%d'%n]=u('games/audio/v/lt.%d.mp3'%n,'audio/mpeg')
A['good']=u('games/audio/gen_mumtaz.mp3','audio/mpeg');A['retry']=u('games/audio/gen_retry.mp3','audio/mpeg')
import json
font="".join("@font-face{font-family:Cairo;font-weight:%d;src:url(%s) format('woff')}"%(w,u('fonts/cairo-%s.woff'%n,'font/woff')) for w,n in [(400,'regular'),(700,'bold')])
html='''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<title>تتبّع الحروف — تجربة زاد</title>
<meta name="claude:search" content="لعبة أطفال لتتبّع الحروف العربية بالإصبع من نقطة البداية على خط متقطع، بثلاثة مستويات وشهادة في النهاية.">
<style>'''+font+open(os.path.join(R,'games/touch/trace.css')).read()+'''</style></head><body><div id="zt"></div><script>'''+open(os.path.join(R,'games/touch/trace.js')).read()+'''
ZadTrace(document.getElementById("zt"),'''+json.dumps(A)+''');</script></body></html>'''
open(sys.argv[2],'w').write(html);print(len(html))
