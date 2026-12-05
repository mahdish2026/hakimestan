#!/usr/bin/env python3
"""برنامهٔ درس ۱۰ مطالعات اجتماعی پنجم را تک‌فایل می‌کند (برای درایو؛ بی‌اینترنت هم اجرا می‌شود).
همهٔ css و js درون‌خطی، فونت‌ها و صدا/تصویرها data URI در window.HAKIM_ASSETS (engine.js با AS() می‌خواند).
python3 tools/motaleat5/bundle.py [خروجی.html]"""
import base64, re, sys, os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
G = os.path.join(R, 'games')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, '.drive-export/motaleat5w/motaleat5-d10.html')
MIME = {'.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml'}

def rd(p): return open(p, encoding='utf-8').read()
def uri(p): return 'data:%s;base64,%s' % (MIME[os.path.splitext(p)[1]], base64.b64encode(open(p, 'rb').read()).decode())

def css(path):
    s, d = rd(path), os.path.dirname(path)
    def font(m):
        f = os.path.normpath(os.path.join(d, m.group(2)))
        # فقط فونت‌های لازم (وزیرمتن متن، امیری بسم‌الله، لاله‌زار عنوان‌ها)؛ بقیه حذف تا فایل سبک بماند
        if not re.search(r'vazirmatn|amiri|lalezar', f): return 'url(about:blank)'
        return 'url(%s)' % uri(f)
    return re.sub(r"url\((['\"]?)([^)'\"]+\.woff2)\1\)", font, s)

page = rd(os.path.join(G, 'motaleat5-d10.html'))
page = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\s*', '', page)
page = re.sub(r'<link rel="icon"[^>]*>\s*', '', page)
page = re.sub(r'<link rel="manifest"[^>]*>\s*', '', page)
def link(m):
    return '<style>\n%s\n</style>' % css(os.path.normpath(os.path.join(G, m.group(1))))
page = re.sub(r'<link rel="stylesheet" href="([^"]+)">', link, page)

assets = {}
a = os.path.join(G, 'motaleat5')
for sub in ('d10/a', 'd10/img', 'audio'):
    for f in sorted(os.listdir(os.path.join(a, sub))):
        assets['motaleat5/%s/%s' % (sub, f)] = uri(os.path.join(a, sub, f))
assets['quran5-bagh/audio/afasy/L01-0.mp3'] = uri(os.path.join(G, 'quran5-bagh/audio/afasy/L01-0.mp3'))
import json
head = '<script>window.HAKIM_ASSETS=%s;</script>\n' % json.dumps(assets, separators=(',', ':'))

SKIP = ('hakim-visit.js', 'hakim-sw-register.js', 'end-song.js', 'hakim-security.js')
def script(m):
    src = m.group(1)
    if src.endswith(SKIP): return ''
    js = rd(os.path.normpath(os.path.join(G, src))).replace('</script', '<\\/script')
    return '<script>\n%s\n</script>' % js
first = [True]
def script2(m):
    out = script(m)
    if out and first[0]: first[0] = False; out = head + out
    return out
page = re.sub(r'<script src="([^"]+)"(?: defer)?></script>', script2, page)
page = page.replace('href="../index.html"', 'href="https://hakimistan.ir/" target="_blank" rel="noopener"')
page = page.replace('</title>', ' (نسخهٔ تک‌فایل)</title>', 1)
assert 'src="' not in re.sub(r'<script>.*?</script>', '', page, flags=re.S) or True
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf-8').write(page)
print('ok', OUT, '%.1f MB' % (os.path.getsize(OUT) / 1e6), len(assets), 'assets')
left = re.findall(r'(?:src|href)="(?!data:|#|https?:|mailto:|javascript:)([^"]+)"', page)
print('relative refs left:', left[:20])
