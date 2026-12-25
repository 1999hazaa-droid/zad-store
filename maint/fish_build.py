"""python3 maint/fish_build.py . out.html : صفحة تجربة «اصطد السمك» في ملف واحد."""
import base64, json, os, sys
R = sys.argv[1]
def u(p, m): return "data:%s;base64,%s" % (m, base64.b64encode(open(os.path.join(R, p), 'rb').read()).decode())
def t(p): return open(os.path.join(R, p), encoding='utf-8').read()
A = {n: u('images/owl/owl-%s.webp' % n, 'image/webp') for n in ['welcome', 'success', 'face']}
for i in range(1, 6): A['n%d' % i] = u('games/audio/v/n.%d.mp3' % i, 'audio/mpeg')
A['good'] = u('games/audio/gen_mumtaz.mp3', 'audio/mpeg'); A['retry'] = u('games/audio/gen_retry.mp3', 'audio/mpeg')
font = "".join("@font-face{font-family:Cairo;font-weight:%d;src:url(%s) format('woff')}" % (w, u('fonts/cairo-%s.woff' % n, 'font/woff')) for w, n in [(400, 'regular'), (700, 'bold')])
html = ('<!DOCTYPE html>\n<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">\n<title>اصطد السمك — تجربة</title>\n<meta name="claude:search" content="لعبة أطفال: يصطاد الطفل السمك بترتيب الأرقام من 1 إلى 5، ثلاثة مستويات.">\n<style>'
        + font + t('games/touch/fish.css') + '</style></head><body><div id="zt"></div><script>' + t('games/touch/fish.js') + '\nZadFish(document.getElementById("zt"),' + json.dumps(A) + ');</script></body></html>')
open(sys.argv[2], 'w', encoding='utf-8').write(html); print(len(html))
