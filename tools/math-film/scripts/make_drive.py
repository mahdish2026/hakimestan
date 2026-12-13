#!/usr/bin/env python3
"""بستهٔ درایوی تک‌فایلی فیلم حل تمرین — همه‌چیز (js/css/فونت/صدا/تصویر) درون یک HTML با base64.
  python3 tools/math-film/scripts/make_drive.py tarkib95 dars-darsad-j2.html

ورودی‌ها: games/math-film/<fid>/{data.js,anim.js,a/*.mp3,img/*.jpg}، games/math-film/{engine.js,engine.css,anim-kit.js}،
          games/riazi5/engine.css، ../css/hakim-worlds.css، ../assets/fonts/*.woff2 و قلم تلاوت afasy.
خروجی:   drive/<name> — کاملاً آفلاین (file:// هم کار می‌کند)؛ به سایت وصل نیست.
"""
import base64, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))

def rd(*p):
    return open(os.path.join(ROOT, *p), 'rb').read()

def uri(*p, mime='application/octet-stream'):
    return 'data:%s;base64,' % mime + base64.b64encode(rd(*p)).decode('ascii')

def process_css(css):
    # فونت‌ها و تصویرهای css → data URI
    def rep(m):
        u = m.group(1)
        if u.startswith('data:'):
            return m.group(0)
        full = os.path.normpath(os.path.join(ROOT, 'games', 'riazi5', u))
        rel = os.path.relpath(full, ROOT)
        mime = 'font/woff2' if rel.endswith('.woff2') else 'image/jpeg' if rel.endswith('.jpg') else 'image/png' if rel.endswith('.png') else 'image/svg+xml'
        return 'url(%s)' % uri(*rel.split('/'), mime=mime)
    return re.sub(r'url\(([^)]+)\)', rep, css)

def main(fid, out_name):
    MF = 'games/math-film'
    engine = rd(MF, 'engine.js').decode('utf-8')
    data = rd(MF, fid, 'data.js').decode('utf-8')
    kit = rd(MF, 'anim-kit.js').decode('utf-8')
    anim = rd(MF, fid, 'anim.js').decode('utf-8')
    css_riazi = process_css(rd('games', 'riazi5', 'engine.css').decode('utf-8'))
    css_world = rd('css', 'hakim-worlds.css').decode('utf-8')
    css_mf = rd(MF, 'engine.css').decode('utf-8')

    # دارایی‌ها: صداها + برش‌های کتاب + تلاوت بسم‌الله
    assets = {}
    a_dir = os.path.join(ROOT, MF, fid, 'a')
    for f in sorted(os.listdir(a_dir)):
        if f.endswith('.mp3'):
            assets['a/' + f] = uri(MF, fid, 'a', f, mime='audio/mpeg')
    i_dir = os.path.join(ROOT, MF, fid, 'img')
    for f in sorted(os.listdir(i_dir)):
        if f.endswith('.jpg'):
            assets['img/' + f] = uri(MF, fid, 'img', f, mime='image/jpeg')
    afasy = uri('games', 'quran5-bagh', 'audio', 'afasy', 'L01-0.mp3', mime='audio/mpeg')

    # engine: تلاوت درون‌بسته + گویندهٔ صدا/تصویر از MF_ASSETS
    engine = engine.replace("'quran5-bagh/audio/afasy/L01-0.mp3'", "'%s'" % afasy)
    assert afasy[:30] in engine, 'afasy uri not injected'
    e1 = "function audioUrl(i) { return TL[i].src || (BASE + 'a/' + TL[i].id + '.mp3'); }"
    e2 = "function imgSrc(s) { return s.img ? BASE + 'img/' + s.img + '.jpg' : ''; }"
    assert e1 in engine and e2 in engine, 'engine hooks not found'
    engine = engine.replace(e1, "function audioUrl(i) { return TL[i].src || (G.MF_ASSETS ? (G.MF_ASSETS['a/' + TL[i].id + '.mp3'] || '') : (BASE + 'a/' + TL[i].id + '.mp3')); }")
    engine = engine.replace(e2, "function imgSrc(s) { return s.img ? (G.MF_ASSETS ? (G.MF_ASSETS['img/' + s.img + '.jpg'] || '') : (BASE + 'img/' + s.img + '.jpg')) : ''; }")

    d = json.loads(re.search(r'MATHFILM\.data\((.*)\);\s*$', data, re.S).group(1))
    title = d['title']
    pages = ' و '.join('ص' + str(p) for p in d['pages'])

    assets_js = 'window.MF_ASSETS = {' + ','.join('%s:%s' % (json.dumps(k, ensure_ascii=False), json.dumps(v)) for k, v in assets.items()) + '};'

    html = f"""<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>فیلم تدریس: {title} — ریاضی پنجم — آموزگار: مهدی شریفیان</title>
<meta name="description" content="بستهٔ درایوی فیلم تدریس مجازی ریاضی پنجم ({pages} کتاب): کاملاً آفلاین، با صدا و تصویر درون‌بسته. آموزگار: مهدی شریفیان.">
<style>
{css_riazi}
</style>
<style>
{css_world}
</style>
<style>
{css_mf}
</style>
<style>
/* بستهٔ درایوی: فقط خود فیلم؛ بدون سربرگ و ناوبری سایت */
html, body {{ margin: 0; padding: 0; }}
#main {{ max-width: 1240px; margin: 0 auto; padding: 6px 10px 14px; }}
.drive-note {{ text-align: center; font-size: 13px; color: #5f6b7a; padding: 6px 0 2px; }}
</style>
</head>
<body data-world="riazi5">
<div id="main"><div class="drive-note">دبستان حکمت — آموزگار: مهدی شریفیان — فیلم تدریس مجازی ریاضی پنجم ({pages} کتاب درصدها) — نسخهٔ درایوی، آفلاین</div></div>
<script>
{assets_js}
</script>
<script>
{engine}
</script>
<script>
{data}
</script>
<script>
{kit}
</script>
<script>
{anim}
</script>
<script>
MATHFILM.start({{ gameId: {json.dumps(d['gameId'])} }});
</script>
</body>
</html>
"""
    out_dir = os.path.join(ROOT, 'drive')
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, out_name)
    open(out, 'w', encoding='utf-8').write(html)
    print('drive package → %s  (%.1f MB, %d audio, %d images)' % (out_name, len(html.encode('utf-8')) / 1e6, len(assets) - len([k for k in assets if k.startswith('img/')]), len([k for k in assets if k.startswith('img/')])))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'dars-darsad-j2.html')
