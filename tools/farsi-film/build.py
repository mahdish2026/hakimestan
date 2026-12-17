#!/usr/bin/env python3
"""فیلم‌های حل تمرین فارسی پنجم (games/farsi-film-<id>.html) — سازندهٔ برش‌های کتاب، صدا، زمان‌بندی و صفحه.

  python3 tools/farsi-film/build.py crops d01   # برش پرسش‌های کتاب → games/farsi-film/d01/img/qNN.jpg
  python3 tools/farsi-film/build.py prep   d01   # دسته‌های گفتار برای TTS → WORK/d01/batches.json و b<i>.txt
  python3 tools/farsi-film/build.py split  d01   # WORK/d01/raw/b<i>.wav → یک wav برای هر جمله (items/)
  python3 tools/farsi-film/build.py build  d01   # صدای هر صحنه (a/sNN.mp3) + data.js + صفحهٔ games/farsi-film-d01.html
  python3 tools/farsi-film/build.py sync   d01   # به‌روزرسانی داده/زمان‌بندی برای صوت‌های یک‌برداشتِ آماده

برای صحنهٔ externalAudio می‌توان sayParts را به برداشت‌های جدا تقسیم کرد؛ فایل‌ها در raw/ با نام <scene>-part-01.mp3 (یا پسوند a/b/c) قرار می‌گیرند و build/sync آن‌ها را با فاصلهٔ کوتاه به فایل صحنه می‌چسبانند. برای چند beat مستقل، externalAudioParts=true می‌گیرد و یک فایل <scene>-part-NN.mp3 برای هر beat گفتاری می‌خواند؛ cue تخته با همان برداشت هم‌زمان است. صحنهٔ تک‌برداشت از raw/<scene>.mp3 استفاده می‌کند.
  python3 tools/farsi-film/build.py page   d01   # فقط صفحه

منبع هر فیلم: tools/farsi-film/<id>.json — عمومی است (صاحب پروژه خواسته که حل گام‌به‌گام فیلم‌ها در سایت باز باشد).
هر صحنه = یک بند یا یک پرسش کتاب؛ beats جمله‌های گوینده‌اند و هر جمله، متن مرجعِ سمت راست و تصویر/پویانماییِ مرکز را هم‌گام می‌کند:
  b: نکته یا متنِ مرجع، a: پاسخ (برجسته در ستون راست)، f: تغییر شکلِ دیداری، v: "s" (رفتن از صفحهٔ کتاب به روایت)، clr: پاک کردن یادداشت‌های پیشین؛
  say: صورت گفتاری جدا از متن نمایشی (برای راهنمایی تلفظ)؛ externalAudio: صدای آماده در a/<scene>.mp3؛ externalAudioParts: یک فایل raw/<scene>-part-NN.mp3 برای هر beat گفتاری؛
  stepAnchors: عبارت‌های مرتب از say، به تعداد خطوط b؛ زیرنویسِ برداشتِ پیوسته را با متنِ روایت هم‌گام می‌کند، نه با طولِ خلاصه‌ها؛ art: تصویر داستانیِ همان صحنه (file/kind/caption/motion)، emotion: حال‌وهوای روایت؛ هر صحنهٔ آموزشی باید شکلِ هماهنگ (fig) و animateSteps هم داشته باشد؛ fig.guide در D01 نمودار آموزشی را کنار storyboard نگه می‌دارد؛
  {"pause": "..."}: فیلم واقعاً می‌ایستد تا بچه فکر کند و «ادامه» را بزند.
گویندهٔ متن درس: صدای مصنوعی مرد فارسی (fa-IR)؛ بسم‌اللهِ آغازین همیشه تلاوت واقعیِ مشاری العفاسی از `games/quran5-bagh/audio/afasy/L01-0.mp3` است و هرگز با TTS ساخته نمی‌شود. برداشت‌های جدا یا فایل یک‌برداشتِ آماده، بسته به نوع صحنه.
صدا یک بار ساخته می‌شود (هر بار ساختن دوباره، تاریخچهٔ گیت را سنگین می‌کند): mp3 تک‌کاناله 32k.
WORK پیش‌فرض: .drive-export/farsi-film (در گیت نیست).
"""
import importlib.util, json, os, re, shutil, subprocess, sys
import imageio_ffmpeg

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
GAME = os.path.join(ROOT, 'games', 'farsi-film')
WORK = os.environ.get('FARSIFILM_WORK', os.path.join(ROOT, '.drive-export', 'farsi-film'))
FF = os.environ.get('FFMPEG') or imageio_ffmpeg.get_ffmpeg_exe()
os.environ['FFMPEG'] = FF
LEAD, TAIL, GAP, PGAP, SR, KBPS = 0.5, 1.2, 0.45, 0.9, 24000, '32k'
BATCH = int(os.environ.get('BATCH', 1250))
BOOK = os.path.join(ROOT, 'books', 'farsi-5.pdf')
BISM_AUDIO = os.path.join(ROOT, 'games', 'quran5-bagh', 'audio', 'afasy', 'L01-0.mp3')
PAGE_OFFSET = -1          # شمارهٔ صفحهٔ کتاب فارسی + PAGE_OFFSET = شمارهٔ صفحه در PDF (از صفر)

# برش پرسش‌ها از صفحه‌های کتاب: (صفحه، x0, y0, x1, y1) به پیکسل تصویر ۱۱۰dpi (پهنای صفحه ۸۸۸)
# مختصات با .drive-export/farsi-film/grid.py (شبکهٔ مختصات) و تصویرهای برش‌شده بررسی شده است.
CROPS = {
    'd01': {
        # ستایش (ص ۸): شعر مولانا (پنج بیت)
        'q01': (8, 132, 288, 478, 782),
        # متن درس، ص ۱۰ تا ۱۳
        'q02': (10, 100, 281, 744, 483),    # بند ۱ (چهار سطر)
        'q03': (10, 100, 483, 744, 590),    # بند ۲ (آغاز)
        'q04': (11, 143, 212, 786, 412),    # بند ۳
        'q05': (11, 143, 407, 786, 555),    # بند ۴
        'q06': (11, 143, 553, 796, 751),    # بند ۵
        'q07': (12, 100, 125, 748, 284),    # بند ۶
        'q08': (12, 100, 281, 742, 482),    # بند ۷
        # نوشتهٔ «آفریده‌های ساکت خدا» (ص ۱۲ و ۱۳)
        'q09': (12, 100, 476, 742, 576),    # آغاز نوشته
        'q10': (12, 100, 574, 742, 922),    # ادامهٔ نوشته در ص ۱۲
        'q11': (13, 143, 126, 786, 345),    # ادامهٔ نوشته در ص ۱۳
        'q12': (13, 143, 345, 786, 552),    # پایان نوشته و منبع
        # تمرین‌ها: درست و نادرست (ص ۱۳)
        'q13': (13, 130, 628, 760, 806),
        # درک مطلب (ص ۱۴)
        'q14': (14, 190, 182, 782, 308),
        'q15': (14, 110, 320, 782, 436),
        # واژه‌آموزی (ص ۱۴)
        'q16': (14, 100, 496, 790, 680),
        'q17': (14, 110, 688, 782, 820),
        'q18': (14, 110, 830, 782, 1040),
        # تصویرخوانی و صندلی صمیمیت (ص ۱۵)
        'q19': (15, 166, 168, 714, 850),    # تصویر
        'q20': (15, 146, 888, 782, 1032),   # گام‌های چهارگانه
        # بخوان و حفظ کن: شعر (ص ۱۶ و ۱۷)
        'q21': (16, 158, 516, 762, 852),    # عنوان شعر و بیت‌های ۱ تا ۳
        'q22': (16, 176, 853, 746, 1006),   # بیت‌های ۴ تا ۶
        'q23': (17, 196, 176, 758, 462),    # بیت‌های ۷ تا ۱۰ و نام شاعر
        # خوانش و فهم (ص ۱۷)
        'q24': (17, 170, 536, 758, 628),
        'q25': (17, 296, 628, 758, 678),
    },
    'd02': {
        # شعر سعدی «فضل خدا» (ص ۱۸)
        'q26': (18, 75, 430, 820, 1080),
        # تمرین‌های درست/نادرست و درک مطلب (ص ۱۹)
        'q27': (19, 85, 160, 820, 1080),
        # دانش زبانی: لحن و آهنگ (ص ۲۰)
        'q28': (20, 100, 95, 820, 660),
        # شعرخوانی و صندلی صمیمیت (ص ۲۰)
        'q29': (20, 100, 620, 820, 1090),
        # داستان «راز گل سرخ» (ص ۲۱)
        'q30': (21, 65, 75, 825, 1080),
        # پرسش‌های درک و دریافت (ص ۲۳)
        'q31': (23, 80, 85, 825, 490),
        # حکایت «درخت گردکان» و پیوند آن با مثل‌ها (ص ۲۴)
        'q32': (24, 65, 285, 825, 1080),
    },
    'd03': {
        # داستان «رازی و ساخت بیمارستان» (ص ۲۶ تا ۲۹)
        'q33': (26, 75, 120, 820, 1060),  # آغاز ماجرا و اختلاف نظر مردم
        'q34': (27, 75, 95, 820, 1080),   # طرح آزمایش گوشت
        'q35': (28, 75, 85, 820, 1080),   # مشاهده و نتیجهٔ آزمایش
        'q36': (29, 75, 80, 820, 1100),   # زندگی و پشتکار زکریای رازی
        # درست‌ونادرست و درک مطلب (ص ۳۰)
        'q37': (30, 100, 100, 820, 1080),
        # واژه‌آموزی «گر» و «گار» (ص ۳۱)
        'q38': (31, 100, 100, 820, 1090),
        # شعر خرد فردوسی (ص ۳۲)
        'q39': (32, 80, 100, 820, 1100),
        # پرسش‌های خوانش و فهم (ص ۳۳)
        'q40': (33, 65, 720, 825, 1160),
    },
    'd04': {
        # روایت «بازرگان و پسران» (ص ۳۵ و ۳۶)
        'q42': (35, 75, 100, 820, 1125),
        'q43': (36, 75, 100, 820, 1125),
        # درک مطلب و دانش زبانی «خوب گوش دادن» (ص ۳۷)
        'q44': (37, 75, 100, 820, 1125),
        # QR، جدول شنیداری و پرسش‌های «کرم شب‌تاب» (ص ۳۸)
        'q45': (38, 75, 100, 820, 1125),
    },
    'd05': {
        # شعر «چنار و کدوبُن» (ص ۳۹)
        'q46': (39, 65, 80, 835, 1130),
        # درست‌ونادرست، درک مطلب و واژه‌آموزی (ص ۴۰)
        'q47': (40, 180, 100, 835, 1060),
        # راهنمای اجرای نمایش (ص ۴۱)
        'q48': (41, 65, 100, 835, 1125),
        # داستان «گلدان خالی» (ص ۴۲ تا ۴۵)
        'q49': (42, 65, 80, 830, 1130),
        'q50': (43, 75, 80, 830, 1125),
        'q51': (44, 65, 80, 830, 1125),
        # پایان داستان و پرسش‌های درک و دریافت (ص ۴۵)؛ حکایت «زیرکی» (ص ۴۶)
        'q52': (45, 100, 90, 835, 1110),
        'q53': (46, 65, 80, 835, 1125),
    },
    'd06': {
        # سرود ملی و روایت قهرمان (ص ۴۸)؛ همهٔ شماره‌ها چاپی‌اند، نه شمارهٔ فایل PDF
        'q54': (48, 0, 0, 888, 1160),
        # متنِ آیینهٔ سرود ملی (ص ۴۹)
        'q55': (49, 0, 0, 888, 1160),
        # شعر کوتاه، درست‌ونادرست و درک مطلب (ص ۵۰)
        'q56': (50, 0, 0, 888, 1160),
        # اهمیت زبان فارسی و چهار گام شعرخوانی (ص ۵۱)
        'q57': (51, 0, 0, 888, 1160),
        # «ای ایران» از بخش «بخوان و حفظ کن» (ص ۵۲ تا ۵۴)
        'q58': (52, 0, 0, 888, 1160),
        'q59': (53, 0, 0, 888, 1160),
        'q60': (54, 0, 0, 888, 1160),
    },
    'd07': {
        # درس آزاد «فرهنگ بومی (۱)»؛ صفحه‌ها متن ثابت ندارند (ص ۵۵ و ۵۶)
        'q125': (55, 0, 0, 888, 1160),
        'q126': (56, 0, 0, 888, 1160),
    },
    'd16': {
        # داستان «وقتی بوعلی کودک بود»، دانش زبانی و شعر «چشمه و سنگ» (ص ۱۲۲ تا ۱۲۹)
        'q127': (122, 0, 0, 888, 1160),
        'q128': (123, 0, 0, 888, 1160),
        'q129': (124, 0, 0, 888, 1160),
        'q130': (125, 0, 0, 888, 1160),
        'q131': (126, 0, 0, 888, 1160),
        'q132': (127, 0, 0, 888, 1160),
        'q133': (128, 0, 0, 888, 1160),
        'q134': (129, 0, 0, 888, 1160),
    },
    'd17': {
        # «کار و تلاش»، خواندنی‌ها، حکایت و نیایش (ص ۱۳۰ تا ۱۴۰)
        'q135': (130, 0, 0, 888, 1160),
        'q136': (131, 0, 0, 888, 1160),
        'q137': (132, 0, 0, 888, 1160),
        'q138': (133, 0, 0, 888, 1160),
        'q139': (134, 0, 0, 888, 1160),
        'q140': (135, 0, 0, 888, 1160),
        'q141': (136, 0, 0, 888, 1160),
        'q142': (137, 0, 0, 888, 1160),
        'q143': (138, 0, 0, 888, 1160),
        'q144': (139, 0, 0, 888, 1160),
        'q145': (140, 0, 0, 888, 1160),
    },
    'd08': {
        # درس «دفاع از میهن» و «رئیس‌علی» (صفحه‌های چاپی ۵۷ تا ۶۸)
        'q61': (57, 0, 0, 888, 1160),
        'q62': (58, 0, 0, 888, 1160),
        'q63': (59, 0, 0, 888, 1160),
        'q64': (60, 0, 0, 888, 1160),
        'q65': (61, 0, 0, 888, 1160),
        'q66': (62, 0, 0, 888, 1160),
        'q67': (63, 0, 0, 888, 1160),
        'q68': (64, 0, 0, 888, 1160),
        'q69': (65, 0, 0, 888, 1160),
        'q70': (66, 0, 0, 888, 1160),
        'q71': (67, 0, 0, 888, 1160),
        'q72': (68, 0, 0, 888, 1160),
    },
    'd09': {
        # درس «نام‌آوران دیروز، امروز، فردا» (صفحه‌های چاپی ۷۰ تا ۷۷)
        'q73': (70, 0, 0, 888, 1160),
        'q74': (71, 0, 0, 888, 1160),
        'q75': (72, 0, 0, 888, 1160),
        'q76': (73, 0, 0, 888, 1160),
        'q77': (74, 0, 0, 888, 1160),
        'q78': (75, 0, 0, 888, 1160),
        'q79': (76, 0, 0, 888, 1160),
        'q80': (77, 0, 0, 888, 1160),
    },
    'd10': {
        # درس «نام نیکو» (صفحه‌های چاپی ۷۸ تا ۸۲)
        'q81': (78, 0, 0, 888, 1160),
        'q82': (79, 0, 0, 888, 1160),
        'q83': (80, 0, 0, 888, 1160),
        'q84': (81, 0, 0, 888, 1160),
        'q85': (82, 0, 0, 888, 1160),
    },
    'd11': {
        # درس «نخست خردمندان» و تمرین‌هایش (صفحه‌های چاپی ۸۳ تا ۸۸)
        'q86': (83, 0, 0, 888, 1160),
        'q87': (84, 0, 0, 888, 1160),
        'q88': (85, 0, 0, 888, 1160),
        'q89': (86, 0, 0, 888, 1160),
        'q90': (87, 0, 0, 888, 1160),
        'q91': (88, 0, 0, 888, 1160),
    },
    'd12': {
        # درس آزاد «فرهنگ بومی (۲)» و خواندن/درک متن (صفحه‌های چاپی ۸۹ تا ۹۶)
        'q92': (89, 0, 0, 888, 1160),
        'q93': (90, 0, 0, 888, 1160),
        'q94': (91, 0, 0, 888, 1160),
        'q95': (92, 0, 0, 888, 1160),
        'q96': (93, 0, 0, 888, 1160),
        'q97': (94, 0, 0, 888, 1160),
        'q98': (95, 0, 0, 888, 1160),
        'q99': (96, 0, 0, 888, 1160),
    },
    'd13': {
        # «روزی که باران می‌بارید»، تصویرخوانی و شعر «بال در بال پرستوها» (ص ۹۸ تا ۱۰۵)
        'q100': (98, 0, 0, 888, 1160),
        'q101': (99, 0, 0, 888, 1160),
        'q102': (100, 0, 0, 888, 1160),
        'q103': (101, 0, 0, 888, 1160),
        'q104': (102, 0, 0, 888, 1160),
        'q105': (103, 0, 0, 888, 1160),
        'q106': (104, 0, 0, 888, 1160),
        'q107': (105, 0, 0, 888, 1160),
        # دو چشم‌انداز ص ۱۰۳ برای بزرگ‌نمایی و مقایسهٔ جداگانه
        'q108': (103, 222, 175, 734, 477),
        'q109': (103, 222, 522, 735, 828),
    },
    'd14': {
        # «شجاعت» و تمرین‌های آن (صفحه‌های چاپی ۱۰۶ تا ۱۱۰)
        'q110': (106, 0, 0, 888, 1160),
        'q111': (107, 0, 0, 888, 1160),
        'q112': (108, 0, 0, 888, 1160),
        'q113': (109, 0, 0, 888, 1160),
        'q114': (110, 0, 0, 888, 1160),
    },
    'd15': {
        # «کاجستان»، خواندن «زیر آسمان بزرگ» و حکایت «حکمت» (صفحه‌های چاپی ۱۱۱ تا ۱۲۰)
        'q115': (111, 0, 0, 888, 1160),
        'q116': (112, 0, 0, 888, 1160),
        'q117': (113, 0, 0, 888, 1160),
        'q118': (114, 0, 0, 888, 1160),
        'q119': (115, 0, 0, 888, 1160),
        'q120': (116, 0, 0, 888, 1160),
        'q121': (117, 0, 0, 888, 1160),
        'q122': (118, 0, 0, 888, 1160),
        'q123': (119, 0, 0, 888, 1160),
        'q124': (120, 0, 0, 888, 1160),
    }
}

def voice_splitter():
    """بارگذاری دیرهنگام: فقط مرحلهٔ split به numpy و soundfile نیاز دارد."""
    spec = importlib.util.spec_from_file_location('vsplit', os.path.join(ROOT, 'tools', 'voice-split.py'))
    module = importlib.util.module_from_spec(spec); spec.loader.exec_module(module)
    return module


def run(args, check=True):
    r = subprocess.run([FF, '-hide_banner', '-nostdin', '-y', '-loglevel', 'error'] + args, capture_output=True, text=True)
    if check and r.returncode: raise SystemExit(r.stderr[-1500:])
    return r


def duration(path):
    r = subprocess.run([FF, '-hide_banner', '-i', path, '-f', 'null', '-'], capture_output=True, text=True).stderr
    h, m, s = re.findall(r'time=(\d+):(\d+):([\d.]+)', r)[-1]
    return int(h) * 3600 + int(m) * 60 + float(s)


def install_bism(A):
    """هر درس نسخهٔ بایتیِ همان تلاوت Afasy را برای پخش آفلاین می‌گیرد؛ هرگز TTS نیست."""
    if not os.path.isfile(BISM_AUDIO): raise SystemExit('missing Afasy bismillah audio: ' + BISM_AUDIO)
    os.makedirs(A, exist_ok=True)
    target = os.path.join(A, 's00.mp3')
    shutil.copyfile(BISM_AUDIO, target)
    return duration(BISM_AUDIO)


def load(fid):
    return json.load(open(os.path.join(HERE, fid + '.json'), encoding='utf-8'))


ART_KINDS = {'theatre', 'water', 'sprout', 'garden', 'rose', 'walnut', 'hospital', 'study', 'wisdom', 'lake', 'seasons', 'listening', 'mountain', 'rocks', 'night', 'coast', 'henhouse', 'poem', 'mentor', 'language'}
ART_MOTIONS = {'explore', 'lake', 'growth', 'listen', 'garden', 'butterfly', 'walnut', 'hospital', 'study', 'wisdom', 'mentor', 'firefly', 'gourd', 'ping', 'clue', 'seasons', 'anthem', 'language', 'calligraphy', 'poem', 'pass', 'stones', 'encircle', 'heroes', 'kindness', 'home', 'word', 'coast', 'd09-walk', 'd09-shelf', 'd09-reveal', 'd09-evidence', 'd09-expand', 'd09-flight', 'd09-dawn', 'd09-chorus', 'd10-observe', 'd10-studio', 'd10-deer', 'd10-legacy', 'd10-evidence', 'd10-clues', 'd10-words', 'd10-stage'}
EMOTIONS = {'proud', 'wonder', 'thoughtful', 'gratitude', 'curious', 'concern', 'courage', 'joy'}
FIGURES = {'chain', 'pairs', 'geo', 'grid', 'pie', 'bar', 'shapes', 'rects', 'tbl', 'dots', 'storyboard'}
D01_STORY_SCENES = {
    'd01-gratitude', 'd01-wonder', 'd01-compare', 'd01-observe', 'd01-why', 'd01-water',
    'd01-worldbook', 'd01-sprout', 'd01-butterfly-rain', 'd01-quiet-world', 'd01-wind-web-dew',
    'd01-night-day', 'd01-true-observation', 'd01-false-sprout', 'd01-silent-creations',
    'd01-knowledge', 'd01-theatre-world', 'd01-thinking-stop', 'd01-world-page', 'd01-opposites',
    'd01-words-in-life', 'd01-antonym-pairs', 'd01-lake-look', 'd01-lake-links', 'd01-choose-theme',
    'd01-share-story', 'd01-poem-seasons', 'd01-autumn-winter', 'd01-spring-homecoming',
    'd01-flower-smile', 'd01-falling-leaves'
}


def validate_visual_source(L):
    """هنر، احساس و حرکت را از منبع همان صحنه می‌خواند و پیش از ساخت کامل‌بودنشان را می‌سنجد."""
    missing = []
    for sc in L.get('scenes', []):
        sid = sc.get('id', '<بدون شناسه>')
        for beat in sc.get('beats', []):
            spoken = beat.get('say', beat.get('s', ''))
            for field, expected in (('stepAnchors', len(beat.get('b', [])) if isinstance(beat.get('b'), list) else -1),
                                   ('figAnchors', len(sc.get('fig', {}).get('seq', [])) if isinstance(sc.get('fig'), dict) else -1)):
                if field not in beat: continue
                anchors = beat.get(field)
                if not isinstance(anchors, list) or expected < 1 or len(anchors) != expected:
                    missing.append('%s: %s باید با خط‌های متن/شکل متناظر باشد' % (sid, field))
                    continue
                cursor = -1
                for anchor in anchors:
                    at = spoken.find(anchor, cursor + 1) if isinstance(anchor, str) else -1
                    if at < 0:
                        missing.append('%s: %s باید عبارتِ مرتب و موجود در say باشد' % (sid, field))
                        break
                    cursor = at
        if L.get('id') in ('d07', 'd08', 'd09', 'd10', 'd11', 'd12', 'd13', 'd14', 'd15', 'd16', 'd17'):
            fid = L['id']
            refs = []
            if sc.get('img'):
                refs.append((sc['img'], sc.get('page')))
            extras = sc.get('extraImgs', [])
            if not isinstance(extras, list):
                missing.append('%s: extraImgs باید فهرست باشد' % sid)
                extras = []
            for ref in extras:
                if isinstance(ref, dict) and ref.get('file'):
                    refs.append((ref['file'], ref.get('page')))
                else:
                    missing.append('%s: extraImgs.file' % sid)
            mapped_pages = []
            for name, declared_page in refs:
                spec = CROPS.get(fid, {}).get(name)
                if not spec:
                    missing.append('%s: برش کتاب ناشناختهٔ %s' % (sid, name))
                    continue
                printed_page = spec[0]
                mapped_pages.append(printed_page)
                if declared_page is not None and declared_page != printed_page:
                    missing.append('%s: %s به صفحهٔ %s تعلق دارد، نه %s' % (sid, name, printed_page, declared_page))
                if not os.path.isfile(os.path.join(GAME, fid, 'img', name + '.jpg')):
                    missing.append('%s: برش گم‌شدهٔ %s.jpg' % (sid, name))
            if sc.get('bookPages') is not None:
                actual_pages = sorted(set(mapped_pages))
                if sorted(set(sc['bookPages'])) != actual_pages:
                    missing.append('%s: bookPages با برش‌های کتاب هم‌خوان نیست' % sid)
        art = sc.get('art')
        if not isinstance(art, dict):
            missing.append('%s: art' % sid)
            continue
        filename = art.get('file', '')
        if not re.fullmatch(r'[a-z0-9][a-z0-9-]*\.jpg', filename):
            missing.append('%s: art.file نامعتبر' % sid)
        elif not os.path.isfile(os.path.join(GAME, L['id'], 'img', filename)):
            missing.append('%s: تصویر گم‌شدهٔ %s' % (sid, filename))
        if art.get('kind') not in ART_KINDS: missing.append('%s: art.kind' % sid)
        if art.get('motion') not in ART_MOTIONS: missing.append('%s: art.motion' % sid)
        if not str(art.get('caption', '')).strip(): missing.append('%s: art.caption' % sid)
        if sc.get('emotion') not in EMOTIONS: missing.append('%s: emotion' % sid)
        if not sc.get('card'):
            fig = sc.get('fig')
            if not isinstance(fig, dict) or fig.get('t') not in FIGURES: missing.append('%s: fig' % sid)
            elif fig.get('t') == 'chain' and len(fig.get('nodes', [])) < 2: missing.append('%s: fig.nodes' % sid)
            elif fig.get('t') == 'pairs' and (len(fig.get('pairs', [])) < 2 or any(len(pair) != 2 for pair in fig.get('pairs', []))): missing.append('%s: fig.pairs' % sid)
            if L.get('id') == 'd01':
                if not isinstance(fig, dict) or fig.get('t') != 'storyboard' or fig.get('scene') not in D01_STORY_SCENES:
                    missing.append('%s: D01 needs a supported, scene-specific storyboard' % sid)
                guide = fig.get('guide') if isinstance(fig, dict) else None
                if not isinstance(guide, dict) or guide.get('t') not in ('chain', 'pairs'):
                    missing.append('%s: D01 needs its accompanying instructional diagram' % sid)
                else:
                    if guide['t'] == 'chain':
                        entries = guide.get('nodes')
                        if not isinstance(entries, list) or len(entries) < 2 or any(not str(x).strip() for x in entries):
                            missing.append('%s: D01 guide.nodes' % sid)
                    else:
                        entries = guide.get('pairs')
                        if not isinstance(entries, list) or len(entries) < 2 or any(not isinstance(pair, list) or len(pair) != 2 or any(not str(x).strip() for x in pair) for pair in entries):
                            missing.append('%s: D01 guide.pairs' % sid)
                    if isinstance(entries, list):
                        seq = guide.get('seq')
                        if not isinstance(seq, list) or len(seq) != len(entries) or any(not isinstance(i, int) or i < 0 or i >= len(entries) for i in seq):
                            missing.append('%s: D01 guide.seq must advance through its diagram' % sid)
            if not sc.get('animateSteps'): missing.append('%s: animateSteps' % sid)
    if missing:
        raise SystemExit('visual coverage incomplete for %s: %s' % (L.get('id', '?'), '; '.join(missing)))
    return sum(1 for sc in L.get('scenes', []) if sc.get('art'))


def fa(s): return str(s).translate(str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹'))


def speak(t):
    """جمله برای خواندن: نقطهٔ پایانیِ روشن تا مکثِ میانِ جمله‌ها را بسازد."""
    t = t.strip().replace(' / ', '، ')
    m = re.match(r'^(.*?)([»"]*)$', t, re.S)
    body, close = m.group(1), m.group(2)
    if body.endswith(':'): body = body[:-1]
    if body and body[-1] not in '.?!؟…': body += '.'
    return body + close


def items_of(L):
    out = []
    for sc in L['scenes']:
        k = 0
        for b in sc['beats']:
            if 's' in b: out.append(('%s-%02d' % (sc['id'], k), speak(b.get('say', b['s'])))); k += 1
    return out


def crops(fid):
    import fitz
    d = fitz.open(BOOK); out = os.path.join(GAME, fid, 'img'); os.makedirs(out, exist_ok=True)
    k = 72 / 110
    for name, spec in CROPS[fid].items():
        p, x0, y0, x1, y1 = spec[:5]
        pg = d[p + PAGE_OFFSET]
        pix = pg.get_pixmap(dpi=150, clip=fitz.Rect(x0 * k, y0 * k, x1 * k, y1 * k))
        # ششمین عضو (اختیاری): مستطیل‌هایی که با رنگ زمینهٔ صفحه پوشانده می‌شوند (تکهٔ پرسش دیگر در برش)
        for mx0, my0, mx1, my1 in (spec[5] if len(spec) > 5 else []):
            s = 150 / 110
            bg = pix.pixel(int((mx0 + 5 - x0) * s), int((my0 + 2 - y0) * s))   # رنگ زمینه کنار گوشهٔ مستطیل
            pix.set_rect(fitz.IRect(int((mx0 - x0) * s), int((my0 - y0) * s), int((mx1 - x0) * s), int((my1 - y0) * s)) + (pix.x, pix.y, pix.x, pix.y), bg)
        f = os.path.join(out, name + '.jpg')
        pix.save(f, jpg_quality=72)
        print('  %s  p%d  %dx%d  %d KB' % (name, p, pix.width, pix.height, os.path.getsize(f) // 1024))


def prep(fid):
    L = load(fid); d = os.path.join(WORK, fid); os.makedirs(os.path.join(d, 'raw'), exist_ok=True)
    batches, cur, size = [], [], 0
    items = items_of(L)
    for key, text in items:
        if cur and size + len(text) + 2 > BATCH: batches.append(cur); cur, size = [], 0
        cur.append((key, text)); size += len(text) + 2
    if cur: batches.append(cur)
    clips = [{'keys': [k for k, _ in b], 'text': '\n\n'.join(t for _, t in b)} for b in batches]
    json.dump(clips, open(os.path.join(d, 'batches.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for i, c in enumerate(clips):
        open(os.path.join(d, 'b%d.txt' % i), 'w', encoding='utf-8').write(c['text'])
        print('batch %d: %d items, %d chars → raw/b%d.wav' % (i, len(c['keys']), len(c['text']), i))


def split(fid):
    d = os.path.join(WORK, fid); clips = json.load(open(os.path.join(d, 'batches.json'), encoding='utf-8'))
    vsplit = voice_splitter()
    it = os.path.join(d, 'items'); os.makedirs(it, exist_ok=True)
    trim = ('silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05,areverse,'
            'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12,areverse,afade=t=in:d=0.02')
    only = [int(x) for x in os.environ.get('ONLY', '').split(',') if x]
    for i, c in enumerate(clips):
        if only and i not in only: continue
        wav = os.path.join(d, 'raw', 'b%d.wav' % i)
        if not os.path.exists(wav): print('b%d: missing' % i); continue
        texts = c['text'].split('\n\n')
        segs, sils, rates, dur = vsplit.cuts_for(wav, texts)
        spread = max(rates) / min(rates)
        print('b%d: %d items, %.0fs, cut silences %.2f..%.2fs, spread %.2f%s' % (
            i, len(texts), dur, min(sils) if sils else 0, max(sils) if sils else 0, spread, '' if spread < 1.45 else '  <-- CHECK'))
        r = subprocess.run([FF, '-hide_banner', '-i', wav, '-af', 'loudnorm=I=-17:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'],
                           capture_output=True, text=True).stderr
        j = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
        norm = ('loudnorm=I=-17:TP=-2:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true'
                % (j['input_i'], j['input_tp'], j['input_lra'], j['input_thresh'], j['target_offset']))
        tmp = wav[:-4] + '-n.wav'
        run(['-i', wav, '-af', norm, '-ar', str(SR), '-ac', '1', tmp])
        avg = sum(rates) / len(rates)
        for k, (key, (a, b)) in enumerate(zip(c['keys'], segs)):
            last = k == len(segs) - 1
            run(['-ss', '%.3f' % a] + ([] if last else ['-to', '%.3f' % b]) + ['-i', tmp, '-af', trim, '-ar', str(SR), '-ac', '1',
                os.path.join(it, key + '.wav')])
            if not .7 < rates[k] / avg < 1.35: print('   ? %s rate %.2f× avg: %s' % (key, rates[k] / avg, texts[k][:40]))


def external_sources(fid, sc):
    """برداشت‌های یک صحنهٔ externalAudio را از WORK/raw پیدا می‌کند."""
    raw = os.path.join(WORK, fid, 'raw')
    spoken = [b for b in sc.get('beats', []) if 's' in b]
    if sc.get('externalAudioParts'):
        # برداشت جدا برای هر beat؛ هر cue با همان بخشِ روی تخته هم‌زمان می‌شود.
        sources = []
        for i in range(len(spoken)):
            candidates = [
                os.path.join(raw, '%s-part-%02d.mp3' % (sc['id'], i + 1)),
                os.path.join(raw, '%s-%s.mp3' % (sc['id'], chr(ord('a') + i)))
            ]
            src = next((p for p in candidates if os.path.exists(p)), None)
            if not src: return []
            sources.append(src)
        return sources
    beat = spoken[0] if spoken else {}
    parts = beat.get('sayParts') or []
    if parts:
        sources = []
        for i in range(len(parts)):
            candidates = [
                os.path.join(raw, '%s-part-%02d.mp3' % (sc['id'], i + 1)),
                os.path.join(raw, '%s-%s.mp3' % (sc['id'], chr(ord('a') + i)))
            ]
            src = next((p for p in candidates if os.path.exists(p)), None)
            if not src: return []
            sources.append(src)
        return sources
    src = os.path.join(raw, sc['id'] + '.mp3')
    return [src] if os.path.exists(src) else []


def external_cues(sources, adur):
    """زمان‌بندی برداشت‌های جدا؛ cue هر برداشت به beat متناظر تعلق دارد.

    فایل ترکیبی با سکوت LEAD آغاز می‌شود؛ بنابراین شروع و پایان cueها با
    صدای واقعی و زمان‌بندیِ تخته، از جمله مکث GAP، دقیقاً هم‌مبدأ هستند.
    """
    cues, ends, cursor = [], [], LEAD
    for i, src in enumerate(sources):
        part = duration(src)
        cues.append(round(cursor, 3))
        cursor += part
        ends.append(round(cursor, 3))
        if i < len(sources) - 1: cursor += GAP
    if ends: ends[-1] = round(adur, 3)
    return cues, ends


def assemble_external_audio(fid, L=None, A=None):
    """برداشت‌های خامِ آماده را به MP3 تک‌کانالهٔ هم‌قالب صحنه تبدیل/متصل می‌کند."""
    L = L or load(fid)
    A = A or os.path.join(GAME, fid, 'a')
    os.makedirs(A, exist_ok=True)
    for sc in L['scenes']:
        if not sc.get('externalAudio'): continue
        sources = external_sources(fid, sc)
        if not sources: continue
        target = os.path.join(A, sc['id'] + '.mp3')
        # همهٔ external trackها یک سکوت آغازینِ ثابت دارند؛ cue=LEAD
        # پس از آن، هر برداشت دقیقاً روی beat و تختهٔ متناظر آغاز می‌شود.
        args, graph, labels = [], [
            'anullsrc=r=%d:cl=mono,atrim=duration=%.3f,aformat=sample_fmts=fltp:channel_layouts=mono,asetpts=PTS-STARTPTS[lead]' % (SR, LEAD)
        ], ['[lead]']
        for i, src in enumerate(sources):
            args += ['-i', src]
            graph.append('[%d:a]aresample=%d,aformat=sample_fmts=fltp:channel_layouts=mono,asetpts=PTS-STARTPTS[a%d]' % (i, SR, i))
            labels.append('[a%d]' % i)
            if i < len(sources) - 1:
                graph.append('anullsrc=r=%d:cl=mono,atrim=duration=%.3f,aformat=sample_fmts=fltp:channel_layouts=mono,asetpts=PTS-STARTPTS[z%d]' % (SR, GAP, i))
                labels.append('[z%d]' % i)
        graph.append('%sconcat=n=%d:v=0:a=1[out]' % (''.join(labels), len(labels)))
        args += ['-filter_complex', ';'.join(graph), '-map', '[out]', '-ar', str(SR), '-ac', '1',
                 '-c:a', 'libmp3lame', '-b:a', KBPS, '-map_metadata', '-1', target]
        run(args)
        print('  %s  assembled %d take(s) → %.2fs' % (sc['id'], len(sources), duration(target)))


def build(fid):
    L = load(fid); visual_scenes = validate_visual_source(L); d = os.path.join(WORK, fid); it = os.path.join(d, 'items')
    print('  visual source: %d/%d scenes have art, emotion and motion metadata' % (visual_scenes, len(L['scenes'])))
    out = os.path.join(GAME, fid); A = os.path.join(out, 'a'); os.makedirs(A, exist_ok=True)
    assemble_external_audio(fid, L, A)
    tl = []
    bism = None
    if L.get('bism'):
        adur = install_bism(A)
        bism = {'src': 'a/s00.mp3', 'adur': round(adur, 3)}
        print('  s00  %-30s %5.1fs  (تلاوت واقعیِ مشاری العفاسی)' % ('آغاز فیلم', adur))
    for sc in L['scenes']:
        if sc.get('externalAudio'):
            mp3 = os.path.join(A, sc['id'] + '.mp3')
            spoken = sum(1 for beat in sc['beats'] if 's' in beat)
            sources = external_sources(fid, sc)
            if not sources: raise SystemExit('missing raw narration for ' + sc['id'])
            if sc.get('externalAudioParts') and len(sources) != spoken:
                raise SystemExit('%s: expected one raw take per spoken beat (%d), found %d' % (sc['id'], spoken, len(sources)))
            if not sc.get('externalAudioParts') and spoken != 1:
                raise SystemExit('%s: externalAudio needs exactly one spoken beat' % sc['id'])
            if not os.path.exists(mp3): raise SystemExit('missing prebuilt narration ' + mp3)
            adur = duration(mp3)
            cues, ends = external_cues(sources, adur) if sc.get('externalAudioParts') else ([round(LEAD, 3)], [round(adur, 3)])
            tl.append({'id': sc['id'], 'adur': round(adur, 3), 'dur': round(adur + TAIL, 3),
                       'cues': cues, 'ends': ends, 'pauses': []})
            mode = '%d aligned narration takes' % len(sources) if sc.get('externalAudioParts') else '1 continuous take'
            print('  %s %-30s %5.1fs  %s, %d KB' % (sc['id'], sc['name'][:30], adur, mode, os.path.getsize(mp3) // 1024))
            continue
        pieces, cues, ends, pauses, t, k = [], [], [], [], 0.0, 0
        for bi, b in enumerate(sc['beats']):
            if 'pause' in b:
                pauses.append({'t': round(LEAD + t + 0.25, 3), 'q': b['pause'], 'k': k})
                pieces.append(('sil', PGAP)); t += PGAP
                continue
            if k: pieces.append(('sil', GAP)); t += GAP
            f = os.path.join(it, '%s-%02d.wav' % (sc['id'], k))
            if not os.path.exists(f):
                if not os.environ.get('PARTIAL'): raise SystemExit('missing narration item ' + f)
                # فقط برای آزمایش موتور پیش از آماده شدن همهٔ صداها: سکوت هم‌اندازهٔ جمله
                run(['-f', 'lavfi', '-i', 'anullsrc=r=%d:cl=mono' % SR, '-t', '%.2f' % (len(b['s']) / 12), f + '.tmp.wav'])
                f = f + '.tmp.wav'
            dd = duration(f)
            cues.append(round(LEAD + t, 3)); pieces.append(('wav', f)); t += dd; ends.append(round(LEAD + t, 3)); k += 1
        lst = os.path.join(d, 'cat-%s.txt' % sc['id']); lines = []
        sf = os.path.join(d, 'lead.wav')
        if not os.path.exists(sf): run(['-f', 'lavfi', '-i', 'anullsrc=r=%d:cl=mono' % SR, '-t', '%.3f' % LEAD, sf])
        lines.append("file '%s'" % sf)
        for kind, v in pieces:
            if kind == 'wav': lines.append("file '%s'" % v)
            else:
                sf = os.path.join(d, 'sil-%d.wav' % round(v * 1000))
                if not os.path.exists(sf): run(['-f', 'lavfi', '-i', 'anullsrc=r=%d:cl=mono' % SR, '-t', '%.3f' % v, sf])
                lines.append("file '%s'" % sf)
        open(lst, 'w').write('\n'.join(lines) + '\n')
        mp3 = os.path.join(A, sc['id'] + '.mp3')
        run(['-f', 'concat', '-safe', '0', '-i', lst, '-ar', str(SR), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', KBPS, '-map_metadata', '-1', mp3])
        adur = duration(mp3)
        tl.append({'id': sc['id'], 'adur': round(adur, 3), 'dur': round(adur + TAIL, 3), 'cues': cues, 'ends': ends, 'pauses': pauses})
        print('  %s %-30s %5.1fs  %d sentences, %d pauses, %d KB' % (sc['id'], sc['name'][:30], adur, len(cues), len(pauses), os.path.getsize(mp3) // 1024))
    data = {k: L[k] for k in ('id', 'gameId', 'title', 'chapter', 'pages', 'summary')}
    if L.get('cardTitle'): data['cardTitle'] = L['cardTitle']
    if bism: data['bism'] = bism
    data['scenes'] = [{k: v for k, v in s.items()} for s in L['scenes']]
    data['timeline'] = tl
    js = ('/* generated by tools/farsi-film/build.py from tools/farsi-film/%s.json — do not edit */\n'
          'FARSIFILM.data(%s);\n') % (fid, json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    open(os.path.join(out, 'data.js'), 'w', encoding='utf-8').write(js)
    total = sum(s['dur'] for s in tl)
    size = sum(os.path.getsize(os.path.join(A, f)) for f in os.listdir(A))
    print('  data.js written, narration %d:%02d, audio %.1f MB' % (total // 60, total % 60, size / 1e6))
    page(fid)


def sync(fid):
    """بازسازی data.js و cueها برای صحنه‌های دارای صدای آماده، تک‌برداشت یا چندبخشی."""
    L = load(fid); visual_scenes = validate_visual_source(L); out = os.path.join(GAME, fid); A = os.path.join(out, 'a')
    print('  visual source: %d/%d scenes have art, emotion and motion metadata' % (visual_scenes, len(L['scenes'])))
    assemble_external_audio(fid, L, A)
    bism = {'src': 'a/s00.mp3', 'adur': round(install_bism(A), 3)} if L.get('bism') else None
    path = os.path.join(out, 'data.js')
    oldjs = open(path, encoding='utf-8').read()
    start = oldjs.index('FARSIFILM.data(') + len('FARSIFILM.data(')
    end = oldjs.rfind(');')
    old = json.loads(oldjs[start:end])
    timeline = {x['id']: x for x in old['timeline']}
    for sc in L['scenes']:
        if not sc.get('externalAudio'): continue
        mp3 = os.path.join(A, sc['id'] + '.mp3')
        spoken = sum(1 for beat in sc['beats'] if 's' in beat)
        sources = external_sources(fid, sc)
        if not sources: raise SystemExit('missing raw narration for ' + sc['id'])
        if sc.get('externalAudioParts') and len(sources) != spoken:
            raise SystemExit('%s: expected one raw take per spoken beat (%d), found %d' % (sc['id'], spoken, len(sources)))
        if not sc.get('externalAudioParts') and spoken != 1:
            raise SystemExit('%s: externalAudio needs exactly one spoken beat' % sc['id'])
        if not os.path.exists(mp3): raise SystemExit('missing prebuilt narration ' + mp3)
        adur = duration(mp3)
        cues, ends = external_cues(sources, adur) if sc.get('externalAudioParts') else ([round(LEAD, 3)], [round(adur, 3)])
        timeline[sc['id']] = {'id': sc['id'], 'adur': round(adur, 3), 'dur': round(adur + TAIL, 3),
                              'cues': cues, 'ends': ends, 'pauses': []}
        print('  %s  %s  %.2fs' % (sc['id'], ('%d narration takes' % len(sources)) if sc.get('externalAudioParts') else 'one take', adur))
    data = {k: L[k] for k in ('id', 'gameId', 'title', 'chapter', 'pages', 'summary')}
    if L.get('cardTitle'): data['cardTitle'] = L['cardTitle']
    if bism: data['bism'] = bism
    data['scenes'] = [{k: v for k, v in s.items()} for s in L['scenes']]
    data['timeline'] = [timeline[s['id']] for s in L['scenes']]
    js = ('/* generated by tools/farsi-film/build.py from tools/farsi-film/%s.json — do not edit */\n'
          'FARSIFILM.data(%s);\n') % (fid, json.dumps(data, ensure_ascii=False, separators=(',', ':')))
    open(path, 'w', encoding='utf-8').write(js)
    total = sum(s['dur'] for s in data['timeline'])
    print('  data.js synchronized, narration %d:%02d' % (total // 60, total % 60))


def page(fid):
    L = load(fid)
    p0, p1 = L['pages']
    pages = 'صفحه‌های %s تا %s' % (fa(p0), fa(p1))
    title = 'فیلم حل تمرین: %s | فارسی پنجم' % L['title']
    desc = 'فیلم آموزش و حل تمرین‌های %s فارسی پنجم (%s کتاب) به ترتیب کتاب؛ با روایت صوتی، تصویر و پویانماییِ همگام و متن مرجع در ستون سمت راست. امکان توقف برای فکر کردن. آموزگار: مهدی شریفیان.' % (L.get('descName') or 'درس «%s»' % L['title'], pages)
    tpl = open(os.path.join(HERE, 'page.tpl'), encoding='utf-8').read()
    html = (tpl.replace('{{ID}}', fid).replace('{{GAMEID}}', L['gameId']).replace('{{TITLE}}', title)
            .replace('{{DESC}}', desc).replace('{{LESSON}}', L['title']).replace('{{PAGES}}', pages)
            .replace('{{CHAPTER}}', L['chapter']))
    f = os.path.join(ROOT, 'games', L['gameId'] + '.html')
    if os.path.exists(f):   # لایه‌های تزریقی (CSP، core، meta) را از نسخهٔ موجود نگه می‌داریم
        old = open(f, encoding='utf-8').read()
        for tag in ('hakim-csp', 'hakim-meta'):
            m = re.search(r'<!-- %s:start -->.*?<!-- %s:end -->\n?' % (tag, tag), old, re.S)
            if m and ('<!-- %s:start -->' % tag) not in html:
                anchor = '<meta charset="utf-8">\n' if tag == 'hakim-csp' else '</head>'
                html = html.replace(anchor, (anchor + m.group(0)) if tag == 'hakim-csp' else (m.group(0) + anchor), 1)
    open(f, 'w', encoding='utf-8').write(html)
    print('  page → %s' % os.path.relpath(f, ROOT))


if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] not in ('crops', 'prep', 'split', 'build', 'sync', 'page'):
        raise SystemExit(__doc__)
    globals()[sys.argv[1]](sys.argv[2])
