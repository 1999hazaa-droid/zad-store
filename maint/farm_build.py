"""python3 maint/farm_build.py . out.html : صفحة تجربة «المزرعة» في ملف واحد."""
import base64, json, os, sys
R = sys.argv[1]
def u(p, m): return "data:%s;base64,%s" % (m, base64.b64encode(open(os.path.join(R, p), 'rb').read()).decode())
def t(p): return open(os.path.join(R, p), encoding='utf-8').read()
A = {n: u('images/owl/owl-%s.webp' % n, 'image/webp') for n in ['welcome', 'success', 'face']}
IMG = dict(cow='1f404', sheep='1f411', horse='1f434', rooster='1f413', hen='1f414', duck='1f986', cat='1f431', dog='1f436')
for k, f in IMG.items():
    A['i_' + k] = u('images/zad/%s.webp' % f, 'image/webp')
    A['s_' + k] = u('games/audio/s/%s.mp3' % k, 'audio/mpeg')
    A['nm_' + k] = u('games/audio/v/nm.%s.mp3' % k, 'audio/mpeg')
A['farm'] = u('games/audio/v/farm.q.mp3', 'audio/mpeg'); A['who'] = u('games/audio/v/q.who.mp3', 'audio/mpeg')
A['good'] = u('games/audio/gen_mumtaz.mp3', 'audio/mpeg'); A['retry'] = u('games/audio/gen_retry.mp3', 'audio/mpeg')
font = "".join("@font-face{font-family:Cairo;font-weight:%d;src:url(%s) format('woff')}" % (w, u('fonts/cairo-%s.woff' % n, 'font/woff')) for w, n in [(400, 'regular'), (700, 'bold')])
html = ('<!DOCTYPE html>\n<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">\n<title>المزرعة — تجربة</title>\n<meta name="claude:search" content="لعبة أطفال: يلمس الطفل حيوان المزرعة فيتحرك ويصدر صوته، ثلاثة مستويات.">\n<style>'
        + font + t('games/touch/farm.css') + '</style></head><body><div id="zt"></div><script>' + t('games/touch/farm.js') + '\nZadFarm(document.getElementById("zt"),' + json.dumps(A) + ');</script></body></html>')
open(sys.argv[2], 'w', encoding='utf-8').write(html); print(len(html))
