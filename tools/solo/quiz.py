#!/usr/bin/env python3
"""آزمون مستقل و تک‌فایلِ هر درس (برای فرستادن بعد از فیلم) + کارنامهٔ تصویری با کد کنترل.
سؤال‌ها همان آزمون پایانی برنامهٔ درس است (games/<world>/<sub>/data.js). بدون اینترنت و بدون هیچ نشانه‌ای از سایت.
python3 tools/solo/quiz.py riazi5-p86|motaleat5-d10 [خروجی.html]"""
import base64, json, os, re, sys

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
G = os.path.join(R, 'games')
HERE = os.path.dirname(os.path.abspath(__file__))
SCHOOL, TEACHER = 'دبستان حکمت، گنبدکاووس', 'مهدی شریفیان'
CFG = {
    'riazi5-p86': dict(world='riazi5', sub='d86', color='#2b59c3', light='#eef3ff',
                       title='نسبت‌های مساوی — تمرین صفحه‌های ۸۶ و ۸۷', course='ریاضی پنجم'),
    'motaleat5-d10': dict(world='motaleat5', sub='d10', color='#2e7d32', light='#edf7ee',
                          title='درس ۱۰: کشور ما چگونه اداره می‌شود؟', course='مطالعات اجتماعی پنجم'),
}

def rd(p): return open(p, encoding='utf-8').read()
def b64(p, mime): return 'data:%s;base64,%s' % (mime, base64.b64encode(open(p, 'rb').read()).decode())

def build(key, out=None):
    c = CFG[key]
    t = rd(os.path.join(G, c['world'], c['sub'], 'data.js'))
    D = json.loads(t[t.index('OLOOM.data(') + 11:t.rindex(');')])
    qz = dict(key=key, title=c['title'], course=c['course'], color=c['color'], school=SCHOOL, teacher=TEACHER, quiz=D['quiz'])
    assets = {k: b64(os.path.join(G, c['world'], 'audio', k + '.mp3'), 'audio/mpeg') for k in ('ok', 'no')}
    font = b64(os.path.join(R, 'assets/fonts/vazirmatn-100-900.woff2'), 'font/woff2')
    css = rd(os.path.join(HERE, 'quiz.css')).replace('--c: #2b59c3; --cl: #eef3ff;', '--c: %s; --cl: %s;' % (c['color'], c['light']))
    js = rd(os.path.join(HERE, 'quiz.js'))
    page = '''<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="%(color)s">
<title>آزمون — %(title)s | %(course)s</title>
<style>
@font-face { font-family: Vazirmatn; src: url(%(font)s) format('woff2'); font-weight: 100 900; font-display: swap; }
%(css)s
</style>
</head>
<body>
<header class="qz-top"><h1>آزمون: %(title)s</h1><small>%(course)s — %(school)s</small></header>
<main id="qz"><noscript><p class="qz-card">برای دادن آزمون، جاوااسکریپت مرورگر را روشن کنید.</p></noscript></main>
<footer class="qz-ft">%(school)s — آموزگار: %(teacher)s — سال تحصیلی ۱۴۰۵–۱۴۰۶</footer>
<script>window.QZ=%(qz)s;window.QZ_ASSETS=%(assets)s;</script>
<script>
%(js)s
</script>
</body>
</html>
''' % dict(color=c['color'], title=c['title'], course=c['course'], school=SCHOOL, teacher=TEACHER, font=font, css=css,
           qz=json.dumps(qz, ensure_ascii=False), assets=json.dumps(assets), js=js.replace('</script', '<\\/script'))
    bad = re.findall(r'.{20}(?:حکیم|[Hh]akim|HAKIM|https?://(?!www\.w3)).{20}', re.sub(r'data:[^)"\']+', 'D', page))
    assert not bad, bad
    out = os.path.join(R, out or '.drive-export/solo/%s-azmoon.html' % key)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(page)
    print('ok', out, '%.0f KB' % (os.path.getsize(out) / 1e3), len(D['quiz']), 'questions')

if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
