#!/usr/bin/env python3
"""نسخهٔ مستقل و تک‌فایلِ یک درس برای درایو — بدون هیچ پیوند، نام، نشانه یا شخصیتی از سایت.
همهٔ css/js/فونت/صدا/تصویر درون همان یک فایل html است و بدون اینترنت کار می‌کند؛ هیچ داده‌ای به جایی فرستاده نمی‌شود.
python3 tools/solo/bundle.py riazi5-p86|motaleat5-d10 [خروجی.html]"""
import base64, json, os, re, sys

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
G = os.path.join(R, 'games')
HERE = os.path.dirname(os.path.abspath(__file__))
MIME = {'.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml'}

LESSONS = {
    'riazi5-p86': dict(
        world='riazi5', sub='d86', theme='#2b59c3', badge='➗',
        title='نسبت‌های مساوی — تمرین صفحه‌های ۸۶ و ۸۷ | ریاضی پنجم',
        h1='نسبت‌های مساوی — تمرین صفحه‌های ۸۶ و ۸۷',
        small='ریاضی پنجم، فصل ۳: نسبت، تناسب و درصد — دبستان حکمت',
        ans='پاسخ درست همهٔ پرسش‌های کتاب',
        out='.drive-export/solo/riazi5-p86.html'),
    'motaleat5-d10': dict(
        world='motaleat5', sub='d10', theme='#2e7d32', badge='🏛️',
        title='درس ۱۰: کشور ما چگونه اداره می‌شود؟ | مطالعات اجتماعی پنجم',
        h1='درس ۱۰: کشور ما چگونه اداره می‌شود؟',
        small='مطالعات اجتماعی پنجم، فصل ۲: سرزمین ما — دبستان حکمت',
        ans='پاسخ کامل فعّالیت‌های ۱ تا ۵ و کاربرگهٔ ۹',
        out='.drive-export/solo/motaleat5-d10.html'),
}

def rd(p): return open(p, encoding='utf-8').read()
def uri(p): return 'data:%s;base64,%s' % (MIME[os.path.splitext(p)[1]], base64.b64encode(open(p, 'rb').read()).decode())

def strip_comments(s, word='حکیم'):
    """کامنت‌هایی که نام سایت/شخصیت در آن‌هاست حذف می‌شوند."""
    return re.sub(r'/\*(?:(?!\*/)[\s\S])*?\*/', lambda m: '' if re.search(word + r'|[Hh]akim|HAKIM|oloom5|tools/', m.group(0)) else m.group(0), s)

def engine(world):
    s = rd(os.path.join(G, world, 'engine.js'))
    s = strip_comments(s)
    rep = [
        (r"'hakim\.", "'dars."),
        (r'HAKIM_ASSETS', 'LESSON_ASSETS'),
        (r'var HC = function \(\) \{ return G\.HakimCompanion; \};', 'var HC = function () { return null; };'),
        (r'\s*try \{ HC\(\) && HC\(\)\.mount\(.*?\); \} catch \(e\) \{\}\n', '\n'),
        (r'function report\(o\) \{.*\n', 'function report() {}\n'),
        (r'function reportStage\(o\) \{.*\n', 'function reportStage() {}\n'),
        (r'G\.HakimStudent', 'G.SOLO.student'),
        (r'G\.HakimWorlds', 'G.SOLO'),
        (r'G\.HakimCert', 'G.SOLO.cert'),
        (r'G\.HakimEndSong', 'G.SOLO.song'),
        (r'HakimEndSongStop', 'songStop'),
        (r'G\.Hakim && G\.Hakim\.renderFace', 'G.SOLO.face'),
        (r'G\.Hakim\.renderFace', 'G.SOLO.face'),
        (r'<b>حکیم</b>', '<b>راوی درس</b>'),
        (r'«پاسخ حکیم»', '«پاسخ»'),
        (r' و نتیجه برای آموزگار فرستاده می‌شود\.', '.'),
        (r'نتیجه برای آموزگار فرستاده شد\. ', ''),
        (r"program: '[^']*',\s*", ''),
        (r"number: 'HK-", "number: 'DH-"),
        (r"var TZ = G\.OloomTazhib;", "var TZ = null;"),
        (r"\s*if \(!TZ \|\| !sheet\) return;[\s\S]*?\n    \}\n  \}", "\n  }"),
        (r"data-hk-face", "data-face"),
    ]
    for a, b in rep:
        s2 = re.sub(a, b, s)
        s = s2
    return s

def css_inline(path, keep=r'vazirmatn|amiri|nastaliq'):
    s, d = rd(path), os.path.dirname(path)
    def font(m):
        f = os.path.normpath(os.path.join(d, m.group(2)))
        return 'url(%s)' % uri(f) if re.search(keep, f) else 'url(data:font/woff2;base64,)'
    s = re.sub(r"url\((['\"]?)([^)'\"]+\.woff2)\1\)", font, s)
    s = strip_comments(s)
    s = s.replace("'🧑‍🔬 پاسخ حکیم: '", "'✅ پاسخ: '")
    s = re.sub(r',?\s*#hkCompanion|,?\s*\.hk-companion|,?\s*\.hakim-a11y-btn|,?\s*\.hw-celebrate', '', s)
    # قاعده‌های حباب/پنل شخصیت سایت (در این نسخه وجود ندارد) کامل حذف می‌شوند
    s = re.sub(r'(?<=[{}\n])[^{}@]*(?:hakim|hk-|hkCompanion)[^{}]*\{[^{}]*\}', '', s)
    return s

PAGE = '''<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="{theme}">
<title>{title}</title>
<style>
{css}
</style>
</head>
<body>
<header class="topbar">
  <div class="topbar-inner">
    <div class="brand">
      <span class="brand-badge" aria-hidden="true">{badge}</span>
      <span class="brand-text">
        <h1>{h1}</h1>
        <small>{small}</small>
      </span>
    </div>
    <nav class="top-nav" aria-label="ناوبری درس">
      <button type="button" id="certNavBtn">🏆 گواهی‌نامه</button>
      <button type="button" id="soundBtn" aria-pressed="true">🔊 صدای بازی: روشن</button>
      <button type="button" id="helpBtn" aria-label="راهنمای درس">؟ راهنما</button>
    </nav>
  </div>
</header>

<main id="main" tabindex="-1">
  <noscript><p class="ol-card">برای دیدن درس، جاوااسکریپت مرورگر را روشن کنید.</p></noscript>
</main>

<footer class="site-footer">دبستان حکمت، گنبدکاووس — آموزگار: مهدی شریفیان — سال تحصیلی ۱۴۰۵–۱۴۰۶</footer>

<dialog id="helpDialog" aria-labelledby="helpDialogTitle">
  <div class="dlg-head">
    <h2 id="helpDialogTitle">راهنمای درس</h2>
    <button type="button" id="closeHelpBtn" aria-label="بستن راهنما">✕</button>
  </div>
  <p><b>🎬 فیلم درس:</b> درس صفحه به صفحه، درست مثل کتاب، توضیح داده می‌شود. سر هر پرسش، فیلم صبر می‌کند تا فکر کنی و جواب را بگویی؛ بعد «ادامه» را بزن. با دکمه‌های → و ← بخش قبل و بعد را ببین یا از فهرست بخش‌ها، هر قسمتی را دوباره ببین.</p>
  <p><b>🎮 بازی‌ها:</b> آنچه در فیلم دیدی را خودت انجام بده. هر بازی تا سه ستاره دارد و می‌توانی دوباره بازی کنی.</p>
  <p><b>✍ پاسخ‌ها:</b> {ans}؛ اول خودت فکر کن، بعد پاسخ را ببین و در کتابت بنویس.</p>
  <p><b>🏆 آزمون پایانی:</b> همهٔ سؤال‌ها را جواب بده تا گواهی‌نامه‌ات ساخته شود و آن را چاپ کنی. پیشرفتت فقط روی همین دستگاه ذخیره می‌ماند.</p>
</dialog>

<script>window.LESSON_ASSETS={assets};</script>
<script>
{js}
</script>
</body>
</html>
'''

def build(key, out=None):
    c = LESSONS[key]
    w, sub = c['world'], c['sub']
    css = css_inline(os.path.join(G, w, 'engine.css')) + '\n' + rd(os.path.join(HERE, 'solo.css'))
    assets = {}
    for d in (sub + '/a', sub + '/img', 'audio'):
        for f in sorted(os.listdir(os.path.join(G, w, d))):
            assets['%s/%s/%s' % (w, d, f)] = uri(os.path.join(G, w, d, f))
    assets['shared/bismillah.mp3'] = uri(os.path.join(G, 'quran5-bagh/audio/afasy/L01-0.mp3'))
    data = rd(os.path.join(G, w, sub, 'data.js')).replace('quran5-bagh/audio/afasy/L01-0.mp3', 'shared/bismillah.mp3')
    lesson = strip_comments(rd(os.path.join(G, w, sub, 'lesson.js')))
    js = '\n'.join([rd(os.path.join(HERE, 'solo.js')), engine(w), data, lesson, "OLOOM.start({ gameId: '%s' });" % key]).replace('</script', '<\\/script')
    page = PAGE.format(css=css, js=js, assets=json.dumps(assets, separators=(',', ':')), **{k: v for k, v in c.items() if k not in ('out',)})
    bad = [m.group(0) for m in re.finditer(r'.{30}(?:حکیم|[Hh]akim|HAKIM|hakimistan|script\.google|oloom5/).{30}', page)]
    assert not bad, bad[:8]
    left = re.findall(r'(?:src|href)="(?!data:|#)([^"]+)"', re.sub(r'<script>[\s\S]*?</script>', '', page))
    assert not left, left
    out = os.path.join(R, out or c['out'])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(page)
    print('ok', out, '%.1f MB' % (os.path.getsize(out) / 1e6), len(assets), 'assets')

if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
