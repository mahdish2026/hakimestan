#!/usr/bin/env python3
"""مدرسهٔ علوم — ساخت oloom.html از روی قالب motaleat.html.

استایل، انتخاب‌گر تم، ردیاب بازدید و بلوک‌های hakim-* از motaleat.html می‌آیند؛
سربرگ (آزمایشگاه متحرک)، ۱۲ کارت درس و اسکریپت پیشرفت این‌جا ساخته می‌شوند.
هر درسی که games/oloom5-dNN.html دارد، کارت فعال (لینک) می‌گیرد و بقیه «به‌زودی» می‌مانند.

python3 tools/oloom5/school.py
"""
import os, re, html

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FA = str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹')
fa = lambda x: str(x).translate(FA)

# درس‌ها به ترتیب کتاب: (عنوان، صفحهٔ شروع، صفحهٔ پایان، دو موضوع، توضیح، نماد جلد، رنگ)
LESSONS = [
    ('زنگ علوم', 1, 6, ('مشاهده و پیش‌بینی', 'آزمایش فرفره'),
     'مثل یک دانشمند کار کن: مسابقهٔ فرفره‌های کاغذی را ببین، پیش‌بینی کن، فرفره بساز، زمان فرود را سه بار اندازه بگیر و دربارهٔ پهنای بال، طول بال و دانه‌های افرا نتیجه بگیر.',
     'spin', ('#1f5694', '#a9cfff')),
    ('مادّه تغییر می‌کند', 7, 16, ('تغییر مادّه', 'آزمایش'),
     'بادبادک بساز، قند را بکوب و حل کن و روی شعله ببین، آهن را زنگ‌زده کن و بفهم کدام تغییرها فیزیکی و کدام شیمیایی‌اند؛ با صفحه‌های کتاب، هفت بازی و آزمایش و آزمون پایانی.',
     'flask', ('#17663f', '#9fe0b8')),
    ('رنگین کمان', 17, 24, ('نور', 'رنگ‌ها'),
     'با آب‌فشان، آینه در ظرف آب، لولهٔ خودکار و منشور رنگین‌کمان بساز؛ با لیوان آب و ذرّه‌بین روزنامه بخوان، کانون ذرّه‌بین را پیدا کن، تصویر شعلهٔ شمع را روی کاغذ بینداز و کاربرد عدسی‌ها را بشناس.',
     'rainbow', ('#683b8c', '#dcc4ff')),
    ('برگی از تاریخ زمین', 25, 34, ('سنگ‌ها', 'فسیل'),
     'اثر دستت را روی گل بگذار و صاحب اثرها را پیدا کن، ردّ پای دایناسور را اندازه بگیر، مثل زمین‌شناس در لیوان خاک حفّاری کن، لایه‌های رسوبی را بخوان، ساخته شدن فسیل را با ماشین زمان ببین و بفهم فسیل‌ها دربارهٔ گذشتهٔ زمین چه می‌گویند.',
     'rock', ('#7a4f0e', '#ffd98a')),
    ('حرکت بدن', 35, 44, ('اسکلت', 'ماهیچه'),
     'با مقوّا و نخ مدل دست بساز و ببین کدام ماهیچه ساعد را خم و کدام راست می‌کند، ماهیچه‌های با اراده و بی‌اراده را جدا کن، اسکلت و مفصل‌ها و ستون مهره‌ها را بشناس، از استخوان‌هایت مراقبت کن و راه فرمان مغز تا ماهیچه را دنبال کن.',
     'bone', ('#be185d', '#fbcfe8')),
    ('چه خبر؟ (۱)', 45, 52, ('چشم', 'گوش'),
     'بخش‌های کرهٔ چشم را پیدا کن و راه نور را تا مغز دنبال کن، تنگ و گشاد شدن مردمک را در نور و تاریکی ببین، فاصلهٔ خواندن روزنامه را برای چشم نزدیک‌بین و دوربین اندازه بگیر، با لیوان صدای دوستت را بلندتر بشنو، سفر صدا را در گوش بچین و راه‌های مراقبت از چشم و گوش را یاد بگیر.',
     'eye', ('#1f5694', '#a9cfff')),
    ('چه خبر؟ (۲)', 53, 62, ('زبان و بینی', 'پوست'),
     'نان و شیر را روی زبان آزمایش کن و راه مزه را تا مغز بچین، با چشم و بینی بستهٔ دوستت خوردنی‌ها را حدس بزن و جدول را پر کن، سفر ذرّه‌های بودار تا مغز و بوهای خطر را بشناس، بخش‌های پوست را روی برش پیدا کن، با گیره‌ها حسّاس‌ترین بخش دست را کشف کن و راه‌های مراقبت از پوست را یاد بگیر.',
     'brain', ('#17663f', '#9fe0b8')),
    ('کارها آسان می‌شود (۱)', 63, 68, ('ماشین ساده', 'اهرم'),
     'فراز و نوید را روی الاکلنگ به تعادل برسان، با خط‌کش و عروسک‌ها کاوش کن، با دیلم سنگ بزرگ را بلند کن، با گیره‌ها رابطهٔ فاصله و تعداد را کشف کن، جرم مدادتراش و پاک‌کن را با ترازوی گیره‌ای اندازه بگیر، سه قسمت اهرم را پیدا کن و ابزارها را در سه گروه اهرم بچین.',
     'lever', ('#683b8c', '#dcc4ff')),
    ('کارها آسان می‌شود (۲)', 69, 78, ('ماشین ساده', 'قرقره و سطح شیب‌دار'),
     'کیسهٔ کتاب را با کش یک بار مستقیم و یک بار روی سطح شیب‌دار بالا ببر و طول کش را مقایسه کن، ارتفاع شیب را عوض کن، برای کامیون جادهٔ کوهستان بساز، با چاقو و قاشق و گوه سیب و تنهٔ درخت را بشکاف، درِ پیچ‌دار را ببند و کاغذ را دور مداد بپیچ، با قرقره پرچم را بالا ببر، با چرخ و محور سطل را از چاه بکش و شش ماشین ساده را در کارگاه پیدا کن.',
     'pulley', ('#7a4f0e', '#ffd98a')),
    ('خاک با ارزش', 79, 88, ('خاک', 'فرسایش'),
     'پیش‌بینی کن کدام سنگ‌ها در قوطی خرد می‌شوند، گلدان لوبیا را با گلوله‌های رُسی بچین و چهار هفته آب بده، آب بطری و شکاف سنگ را یخ بزن، با ذرّه‌بین سه خاک را ببین و ته‌نشین شدنشان را مقایسه کن، برگ‌ها را گیاخاک کن، نفوذ آب را در سه خاک اندازه بگیر و نمودارش را ببین، روی تپّهٔ شخم‌خورده باران بباران و نگهبان خاک شو.',
     'soil', ('#be185d', '#fbcfe8')),
    ('بکارید و بخورید', 89, 98, ('آب و خاک', 'نور و هوا'),
     'سرنخ شمعدانی‌های پژمرده را پیدا کن، هر سه روز به گلدان عدس آب بده و گلدان بی‌آب را ببین، با آب مقطّر و معمولی و شور آزمایش کن و میانگین و نمودار ستونی بکش، گیاهان شورپسند را جدا کن، عدس را در رس و ماسه و خاک باغچه بکار، درِ ظرف را ببند، با جعبه آزمایش نور طرّاحی کن، برای هر زمین راه‌حل پیدا کن و نهال بکار.',
     'seed', ('#1f5694', '#a9cfff')),
    ('از ریشه تا برگ', 99, 104, ('گیاه', 'برگ و ریشه'),
     'دانهٔ گندم را جوانه بزن و تارهای کشنده را با ذرّه‌بین ببین، گیاه را با خاک و بی‌خاک جابه‌جا کن، جعفری را در آب قند بگذار و مزه‌اش را بچش، آب را در رگبرگ چنار و ذرّت دنبال کن، گل‌های سفید را مطابق سفارش رنگی کن، روزنه‌های برگ تره را زیر میکروسکوپ پیدا کن، روی برگ وازلین بمال و سفر قطرهٔ آب را از خاک تا روزنه بچین.',
     'leaf', ('#17663f', '#9fe0b8')),
]

COVERS = {
    'spin': '<path d="M40 44V24"/><path d="M40 24 28 12l-4 4 12 10M40 24l12-12 4 4-12 10"/><path d="M37 34h6"/><g class="cover-move"><path d="M8 8v30M4 34l4 4 4-4" stroke-dasharray="3 3"/></g><path d="M64 38q4-12 12-14" /><circle cx="76" cy="24" r="2" fill="currentColor"/>',
    'flask': '<path d="M34 6h12M37 6v12L26 38q-1 4 3 4h22q4 0 3-4L43 18V6"/><path d="M30 32h20"/><g class="cover-move"><circle cx="38" cy="28" r="1.6"/><circle cx="43" cy="24" r="1.2"/></g>',
    'rainbow': '<path d="M14 40a26 26 0 0 1 52 0"/><path d="M22 40a18 18 0 0 1 36 0"/><path d="M30 40a10 10 0 0 1 20 0"/>',
    'rock': '<path d="M8 40h64M12 32h56M16 24h48"/><path d="M34 30q4-6 8 0q-4 4-8 0z"/>',
    'bone': '<path d="M24 23h32"/><circle cx="20" cy="19" r="4"/><circle cx="20" cy="27" r="4"/><circle cx="60" cy="19" r="4"/><circle cx="60" cy="27" r="4"/>',
    'brain': '<path d="M40 10c-8-4-18 2-16 10-6 4-4 14 4 14 2 6 10 6 12 0 2 6 10 6 12 0 8 0 10-10 4-14 2-8-8-14-16-10z"/><path d="M40 10v24"/>',
    'eye': '<path d="M14 23q26-22 52 0q-26 22-52 0z"/><circle cx="40" cy="23" r="7"/><circle cx="40" cy="23" r="2" fill="currentColor"/>',
    'lever': '<path d="M10 22l60 10"/><path d="M36 38l4-10 4 10z"/><rect x="12" y="12" width="10" height="8"/>',
    'pulley': '<circle cx="40" cy="12" r="7"/><path d="M33 12v26M47 12v18"/><rect x="42" y="30" width="10" height="8"/>',
    'soil': '<path d="M8 30h64"/><path d="M14 36h4M30 38h4M50 36h4M62 40h4"/><path d="M40 30V16M40 22l-6-4M40 18l6-4"/>',
    'seed': '<ellipse cx="40" cy="32" rx="8" ry="6"/><path d="M40 26v-12M40 18q-8-6-12 0M40 16q8-6 12 0"/>',
    'leaf': '<path d="M40 40V22"/><path d="M40 24q-16-2-16-16 16 2 16 16z"/><path d="M40 24q16-2 16-16-16 2-16 16z"/><path d="M40 40l-8 4M40 40l8 4"/>',
}

DRAWING = '''<svg class="school-drawing lab-drawing" id="labDrawing" viewBox="0 0 360 200" fill="none" aria-hidden="true" focusable="false">
        <!-- میز آزمایشگاه: فرفره‌های کاغذی می‌چرخند و فرود می‌آیند، ارلن حباب می‌زند، کرنومتر می‌شمارد -->
        <rect x="18" y="160" width="324" height="12" rx="4" fill="#c79a6a" stroke="#8a6238" stroke-width="1.5"/>
        <path d="M34 172v22M326 172v22" stroke="#8a6238" stroke-width="4" stroke-linecap="round"/>
        <g class="lab-board"><rect x="36" y="16" width="150" height="96" rx="8" fill="#1f4d3a" stroke="#8a6238" stroke-width="4"/>
          <text class="lab-label" x="111" y="44" text-anchor="middle" fill="#fff">پیش‌بینی ← آزمایش ← نتیجه</text>
          <path d="M56 60h90M56 74h70M56 88h80" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 5"/></g>
        <g transform="translate(230 30)"><g class="lab-spin"><g class="lab-spin-r">
          <path d="M0 0-16-14-12-18 0-4M0 0 16-14 12-18 0-4" fill="#ff8fb8" stroke="#a3245a" stroke-width="1.4" stroke-linejoin="round"/>
          <rect x="-3" y="0" width="6" height="22" fill="#fff" stroke="#a3245a" stroke-width="1.4"/><rect x="-4" y="18" width="8" height="4" fill="#9aa4b2"/></g></g></g>
        <g transform="translate(290 46)"><g class="lab-spin s2"><g class="lab-spin-r">
          <path d="M0 0-11-12-8-15 0-4M0 0 11-12 8-15 0-4" fill="#7fb2ff" stroke="#1f5694" stroke-width="1.4" stroke-linejoin="round"/>
          <rect x="-3" y="0" width="6" height="22" fill="#fff" stroke="#1f5694" stroke-width="1.4"/><rect x="-4" y="18" width="8" height="4" fill="#9aa4b2"/></g></g></g>
        <g transform="translate(66 118)">
          <path d="M8 0h16M11 0v12L0 36q-1 6 5 6h22q6 0 5-6L21 12V0" fill="#e9fbff" stroke="#2b6f8a" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M3 30h26l2 6q0 6-5 6H6q-5 0-5-6z" fill="#7ee0c3"/>
          <g class="lab-bubbles" fill="#fff" stroke="#2b6f8a" stroke-width=".8"><circle cx="13" cy="28" r="2"/><circle cx="19" cy="31" r="1.5"/><circle cx="16" cy="24" r="1.2"/></g>
        </g>
        <g transform="translate(150 140)"><circle r="16" fill="#fffaf0" stroke="#2b59c3" stroke-width="2"/><path d="M-4-20h8M0-16v-4" stroke="#2b59c3" stroke-width="2" stroke-linecap="round"/>
          <g class="lab-hand"><path d="M0 0V-11" stroke="#c25a48" stroke-width="2" stroke-linecap="round"/></g><circle r="1.8" fill="#2b59c3"/></g>
        <g transform="translate(206 150)"><path d="M0 10h40" stroke="#2b59c3" stroke-width="2"/><path d="M0 4v6M10 7v3M20 4v6M30 7v3M40 4v6" stroke="#2b59c3" stroke-width="1.4"/></g>
      </svg>'''

DRAW_CSS = '''
/* ── مدرسهٔ علوم: سربرگ آزمایشگاه و کارت‌های درس ── */
.lab-drawing { overflow:visible; }
.lab-label { font:800 11px Vazirmatn,Tahoma,sans-serif; direction:rtl; unicode-bidi:plaintext; }
.atlas-total { margin:10px 0 0; color:#ffe2a1; font-weight:700; font-size:.9rem; }
.atlas-total[hidden] { display:none; }
.oloom-card { --chalk:#1f5694; --pastel:#a9cfff; }
.game-card.is-soon { opacity:.72; cursor:default; }
.game-card.is-soon:hover { transform:none; }
.game-card.is-soon .card-cta .arrow { background:var(--muted); }
@media (prefers-reduced-motion:no-preference) {
  .lab-spin { animation:lab-fall 4.6s cubic-bezier(.45,.05,.55,.95) infinite; }
  .lab-spin.s2 { animation-duration:3.4s; animation-delay:-1.2s; }
  .lab-spin-r { animation:lab-turn .5s linear infinite; transform-box:fill-box; transform-origin:50% 0; }
  @keyframes lab-fall { 0% { transform:translateY(-6px); opacity:0; } 8% { opacity:1; } 82% { transform:translateY(96px); opacity:1; } 100% { transform:translateY(96px); opacity:0; } }
  @keyframes lab-turn { 0% { transform:scaleX(1); } 50% { transform:scaleX(-1); } 100% { transform:scaleX(1); } }
  .lab-bubbles circle { animation:lab-bub 2.4s ease-in infinite; }
  .lab-bubbles circle:nth-child(2) { animation-delay:-.8s; }
  .lab-bubbles circle:nth-child(3) { animation-delay:-1.6s; }
  @keyframes lab-bub { from { transform:translateY(0); opacity:1; } to { transform:translateY(-30px); opacity:0; } }
  .lab-hand { transform-box:view-box; transform-origin:150px 140px; animation:lab-tick 6s steps(12) infinite; }
  @keyframes lab-tick { to { transform:rotate(360deg); } }
}
'''


def card(n, L, live):
    title, p0, p1, topics, desc, cov, (chalk, pastel) = L
    nn = '%02d' % n
    stamp = 'درس ' + fa(n)
    pages = 'صفحه‌های ' + fa(p0) + ' تا ' + fa(p1)
    if not desc:
        desc = 'درس ' + fa(n) + ' علوم پنجم (' + pages + ' کتاب) به همین شکل می‌آید: فیلم درس با صدای حکیم و مکث برای فکر کردن، بازی و آزمایش، پاسخ پرسش‌های کتاب و آزمون پایانی با گواهی‌نامه.'
    cover = '<div class="lesson-cover" aria-hidden="true"><svg viewBox="0 0 80 46" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + COVERS[cov] + '</svg></div><span class="lesson-stamp" aria-hidden="true">' + stamp + '</span>'
    icon = '<div class="card-icon" aria-hidden="true">' + fa(n) + '</div>'
    style = ' style="--chalk:%s;--pastel:%s"' % (chalk, pastel)
    tags = ('<div class="card-tags">\n          <div class="topic-row">' + ''.join('<span class="topic">' + html.escape(t) + '</span>' for t in topics) + '</div>\n'
            '          <div class="trip-progress" aria-hidden="true"><span class="tp-bar"><i></i></span><span class="tp-txt">' + ('درس هنوز شروع نشده؛ آزمایشگاه منتظر توست!' if live else 'به‌زودی…') + '</span></div>\n'
            '          <span class="tag">📖 ' + pages + '</span><span class="tag">🏆 گواهی‌نامه</span>\n        </div>')
    info = '<div class="card-info">\n            <h2 class="card-name">' + html.escape(title) + '</h2>\n            <p class="card-desc">' + html.escape(desc) + '</p>\n          </div>'
    top = '<div class="card-top">' + cover + '\n          ' + icon + '\n          ' + info + '\n        </div>'
    if live:
        return ('      <a href="games/oloom5-d%s.html" class="game-card oloom-card" data-game="oloom5-d%s" data-lesson="%d"%s aria-label="ورود به درس %s: %s؛ %s کتاب علوم پنجم">\n        %s\n        %s\n        <span class="card-cta"><span class="cta-text">ورود به درس %s</span> <span class="arrow" aria-hidden="true">←</span></span>\n      </a>\n'
                % (nn, nn, n, style, fa(n), html.escape(title), pages, top, tags, fa(n)))
    return ('      <div class="game-card oloom-card is-soon" data-lesson="%d"%s aria-label="درس %s: %s — به‌زودی">\n        %s\n        %s\n        <span class="card-cta"><span class="cta-text">به‌زودی</span> <span class="arrow" aria-hidden="true">⏳</span></span>\n      </div>\n'
            % (n, style, fa(n), html.escape(title), top, tags))


PROGRESS_JS = '''<script>
/* ── مدرسهٔ علوم: پیشرفت هر درس از ذخیرهٔ همین دستگاه (hakim.oloom5.v1) ──
   هر درس خودش pct (۰ تا ۱۰۰) را حساب می‌کند: فیلم، ستاره‌های بازی و بهترین نمرهٔ آزمون. */
(function () {
  'use strict';
  var FA = '۰۱۲۳۴۵۶۷۸۹';
  function fa(n) { return String(n).replace(/\\d/g, function (d) { return FA[d]; }); }
  var store = {};
  try { store = JSON.parse(localStorage.getItem('hakim.oloom5.v1') || '{}') || {}; } catch (e) {}
  var lessons = store.lessons || {}, sum = 0, count = 0;
  Array.prototype.forEach.call(document.querySelectorAll('.game-card[data-lesson]'), function (card) {
    var n = card.getAttribute('data-lesson'), r = lessons[n] || {}, pct = Math.max(0, Math.min(100, Number(r.pct) || 0));
    count++; sum += pct;
    if (card.classList.contains('is-soon')) return;
    var box = card.querySelector('.trip-progress'), bar = box.querySelector('.tp-bar i'), txt = box.querySelector('.tp-txt'), label = '';
    var q = r.quiz || {};
    if (pct >= 100) label = 'درس کامل شد! آزمون ' + fa(q.best || 0) + ' از ' + fa(q.tot || 0);
    else if (pct > 0) label = fa(Math.round(pct)) + '٪ از درس' + (q.tot ? '، آزمون ' + fa(q.best || 0) + ' از ' + fa(q.tot) : '');
    if (label) {
      txt.textContent = label;
      card.setAttribute('aria-label', card.getAttribute('aria-label') + ' — ' + label);
      if (pct < 100) card.querySelector('.cta-text').textContent = 'ادامهٔ درس ' + fa(n);
    }
    box.classList.toggle('is-done', pct >= 100);
    requestAnimationFrame(function () { requestAnimationFrame(function () { bar.style.width = Math.round(pct) + '%'; }); });
  });
  var total = document.getElementById('atlasTotal');
  if (total && count && sum > 0) {
    total.textContent = '🧳 تا این‌جا ' + fa(Math.round(sum / count)) + '٪ از کل سفر علوم را رفته‌ای.';
    total.hidden = false;
  }
})();
</script>
'''


def main():
    src = open(os.path.join(ROOT, 'motaleat.html'), encoding='utf-8').read()
    out = src
    rep = lambda a, b, cnt=1: (out.count(a) == cnt) or (_ for _ in ()).throw(AssertionError(a[:80]))
    def sub(a, b, cnt=1):
        nonlocal out
        assert out.count(a) == cnt, (a[:90], out.count(a))
        out = out.replace(a, b)

    desc = 'مدرسهٔ علوم حکیمستان — درس به درس علوم تجربی پایهٔ پنجم: فیلم هر درس با صدای حکیم و مکث برای فکر کردن، آزمایش و بازی، پاسخ پرسش‌های کتاب و آزمون پایانی با گواهی‌نامه.'
    m = re.search(r'<meta name="description" content="([^"]*)">', out); old_desc = m.group(1)
    out = out.replace(old_desc, desc)
    sub('مدرسه مطالعات | حکیمستان', 'مدرسه علوم | حکیمستان', out.count('مدرسه مطالعات | حکیمستان'))
    sub('https://hakimistan.ir/motaleat.html', 'https://hakimistan.ir/oloom.html', out.count('https://hakimistan.ir/motaleat.html'))
    # سربرگ
    a = out.index('<span class="board-label">'); b = out.index('<p class="atlas-total"')
    out = out[:a] + ('<span class="board-label"><svg class="class-bell" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 17h14l-2-4v-3a5 5 0 0 0-10 0v3zm5 2a2 2 0 0 0 4 0M12 3V1M3 6l-2-2m20 2 2-2"/></svg> زنگ علوم · پایهٔ پنجم</span>\n'
                     '        <h1 class="page-title"><span class="board-title-ink">مدرسه علوم</span></h1>\n'
                     '        <p class="page-subtitle">روپوش آزمایشگاه را بپوش! درس به درس کتاب علوم پنجم را با فیلم و صدای حکیم ببین، آزمایش کن، بازی کن و در آزمون پایانی گواهی‌نامه بگیر.</p>\n        ') + out[b:]
    a = out.index('<svg class="school-drawing atlas-drawing"'); b = out.index('</svg>\n    </header>') + len('</svg>')
    out = out[:a] + DRAWING + out[b:]
    # کارت‌ها
    a = out.index('<div class="lesson-heading" id="lessonList">'); b = out.index('    </main>')
    head = out[a:out.index('</div>', a) + 6].replace('سفر امروزت را به ترتیب کتاب انتخاب کن', 'درس امروزت را به ترتیب کتاب انتخاب کن')
    cards = ''.join(card(i + 1, L, os.path.exists(os.path.join(ROOT, 'games', 'oloom5-d%02d.html' % (i + 1))))
                    for i, L in enumerate(LESSONS))
    out = out[:a] + head + '\n' + cards + out[b:]
    # اسکریپت پیشرفت
    a = out.index('<script>\n/* ── مدرسهٔ مطالعات: پیشرفت'); b = out.index('</script>\n', a) + len('</script>\n')
    out = out[:a] + PROGRESS_JS + out[b:]
    sub('/* ── انتخاب‌گر تم مدرسهٔ مطالعات ──', '/* ── انتخاب‌گر تم مدرسهٔ علوم ──')
    # استایل: ویژهٔ نقشهٔ مطالعات حذف نمی‌شود (بی‌اثر است)، فقط استایل علوم افزوده می‌شود
    # حذف استایل‌های ویژهٔ نقشهٔ اطلس مطالعات (سبک نگه داشتن صفحه)
    st0 = out.index('<style>'); st1 = out.index('</style>', st0)
    css = out[st0:st1]
    junk = re.compile(r'atlas-|camel|ship-|pin-|compass|hamdeli-card|iran-card|jahan-card|safar-card|kohan-card')
    css = '\n'.join(l for l in css.split('\n') if not junk.search(l))
    css = css.replace('مدرسهٔ مطالعات — تختهٔ اطلس، نقشهٔ سفر متحرک و نوار پیشرفت هر سفر', 'مدرسه — تخته، سربرگ متحرک و نوار پیشرفت هر کارت')
    out = out[:st0] + css + out[st1:]
    sub('</style>\n\n  <!-- Hakim Character -->', DRAW_CSS + '</style>\n\n  <!-- Hakim Character -->')
    assert 'مطالعات' not in re.sub(r'<style>[\s\S]*?</style>', '', out), [l for l in out.split('\n') if 'مطالعات' in l and '{' not in l][:5]
    open(os.path.join(ROOT, 'oloom.html'), 'w', encoding='utf-8').write(out)
    print('wrote oloom.html,', sum(os.path.exists(os.path.join(ROOT, 'games', 'oloom5-d%02d.html' % (i + 1))) for i in range(12)), 'live lessons')


if __name__ == '__main__':
    main()
