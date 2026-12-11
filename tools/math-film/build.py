#!/usr/bin/env python3
"""فیلم‌های حل تمرین ریاضی پنجم (games/math-film-<id>.html) — سازندهٔ برش‌های کتاب، صدا، زمان‌بندی و صفحه.

  python3 tools/math-film/build.py crops darsad   # برش پرسش‌های کتاب → games/math-film/darsad/img/qNN.jpg
  python3 tools/math-film/build.py prep   darsad  # دسته‌های گفتار برای TTS → WORK/darsad/batches.json و b<i>.txt
  python3 tools/math-film/build.py split  darsad  # WORK/darsad/raw/b<i>.wav → یک wav برای هر جمله (items/)
  python3 tools/math-film/build.py build  darsad  # صدای هر صحنه (a/sNN.mp3) + data.js + صفحهٔ games/math-film-darsad.html
  python3 tools/math-film/build.py page   darsad  # فقط صفحه

منبع هر فیلم: tools/math-film/<id>.json — عمومی است (صاحب پروژه خواسته که حل گام‌به‌گام فیلم‌ها در سایت باز باشد).
هر صحنه = یک پرسش کتاب؛ beats جمله‌های گوینده‌اند و هر جمله کارهای تخته را همراه دارد:
  b: سطر تخته، a: سطر جواب (پررنگ)، f: تغییر شکل، v: "s" (رفتن از کارت پرسش به تخته)، clr: پاک کردن تخته؛
  {"pause": "..."}: فیلم واقعاً می‌ایستد تا بچه فکر کند و «ادامه» را بزند.
گوینده: صدای مصنوعی مرد فارسی (fa-IR) — همان گویندهٔ حکیم؛ هر جمله یک قطعه، پس زمان‌بندی دقیق است.
صدا یک بار ساخته می‌شود (هر بار ساختن دوباره، تاریخچهٔ گیت را سنگین می‌کند): mp3 تک‌کاناله 32k.
WORK پیش‌فرض: .drive-export/math-film (در گیت نیست).
"""
import importlib.util, json, os, re, subprocess, sys
import imageio_ffmpeg

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
GAME = os.path.join(ROOT, 'games', 'math-film')
WORK = os.path.abspath(os.environ.get('MATHFILM_WORK', os.path.join(ROOT, '.drive-export', 'math-film')))
FF = os.environ.get('FFMPEG') or imageio_ffmpeg.get_ffmpeg_exe()
os.environ['FFMPEG'] = FF
LEAD, TAIL, GAP, PGAP, SR, KBPS = 0.5, 1.2, 0.45, 0.9, 24000, '32k'
BATCH = int(os.environ.get('BATCH', 1450))
BOOK = os.path.join(ROOT, 'books', 'riazi-5.pdf')
PAGE_OFFSET = -11          # شمارهٔ صفحهٔ کتاب ریاضی + PAGE_OFFSET = شمارهٔ صفحه در PDF (از صفر)

# برش پرسش‌ها از صفحه‌های کتاب: (صفحه، x0, y0, x1, y1) به پیکسل تصویر ۱۱۰dpi (پهنای صفحه ۸۸۸)
CROPS = {
    'darsad': {
        'q01': (93, 150, 290, 760, 620), 'q02': (93, 120, 735, 800, 1045),
        'q03': (94, 230, 130, 800, 335), 'q04': (94, 160, 500, 790, 1090),
        'q05': (95, 120, 405, 800, 505), 'q06': (95, 120, 520, 800, 625),
        'q07': (95, 120, 770, 800, 885), 'q08': (95, 120, 920, 800, 1085),
        'q09': (96, 100, 125, 800, 250), 'q10': (96, 270, 295, 800, 450),
        'q11': (96, 120, 640, 800, 675), 'q12': (96, 100, 725, 800, 795),
        'q13': (96, 100, 850, 800, 1075), 'q14': (97, 130, 185, 800, 250),
        'q15': (97, 140, 320, 800, 470), 'q16': (97, 120, 530, 800, 675),
        'q17': (97, 180, 685, 800, 725), 'q18': (97, 280, 770, 800, 810),
        'q19': (97, 130, 855, 800, 920), 'q20': (97, 130, 980, 800, 1045),
    },
    'morur3': {
        'q01': (98, 110, 385, 800, 425), 'q02': (98, 110, 465, 800, 510),
        'q03': (98, 110, 538, 800, 605), 'q04': (98, 110, 670, 800, 715),
        'q05': (98, 110, 755, 800, 800), 'q06': (98, 110, 885, 800, 930),
        'q07': (99, 120, 205, 805, 525), 'q08': (99, 120, 565, 805, 705, [(126, 655, 400, 705)]),
        'q09': (99, 55, 668, 805, 915, [(420, 668, 805, 710)]), 'q10': (99, 120, 930, 805, 1060),
        'q11': (100, 100, 125, 800, 235), 'q12': (100, 100, 280, 800, 390),
        'q13': (100, 100, 425, 800, 550), 'q14': (100, 100, 595, 800, 890),
        'q15': (100, 100, 975, 800, 1090), 'q16': (101, 120, 130, 820, 185),
        'q17': (101, 120, 315, 820, 375), 'q18': (101, 120, 455, 820, 495),
        'q19': (101, 120, 555, 820, 595), 'q20': (101, 120, 740, 820, 1000),
    },
    'markazi': {
        'q01': (110, 100, 262, 790, 432), 'q02': (110, 100, 440, 790, 765),
        'q03': (110, 100, 770, 790, 1090), 'q04': (111, 115, 185, 805, 545),
        'q05': (111, 115, 635, 805, 852), 'q06': (111, 115, 868, 805, 1088),
        'q07': (112, 105, 228, 785, 365), 'q08': (112, 95, 548, 785, 735),
        'q11': (112, 95, 895, 785, 1085),
    },
    'ashari': {
        'q01': (130, 100, 330, 790, 395), 'f01': (130, 125, 425, 770, 860),
        'q02': (130, 100, 900, 790, 1075), 'q03': (131, 100, 125, 790, 215),
        'f03': (131, 100, 222, 790, 500), 'q04': (131, 100, 650, 790, 822),
        'q05': (131, 100, 835, 790, 1092), 'q06': (132, 100, 195, 790, 250),
        'q07': (133, 100, 125, 790, 400), 'q08': (133, 100, 430, 790, 555),
        'q09': (133, 100, 700, 800, 1095), 'q10': (134, 90, 125, 790, 355),
        'q11': (134, 70, 410, 800, 1090), 'f11': (134, 70, 800, 800, 1085),
        'q12': (135, 100, 125, 790, 565), 'q13': (135, 100, 590, 790, 880),
        'q14': (136, 90, 180, 790, 450), 'f14': (136, 100, 520, 790, 805),
        'q15': (136, 75, 815, 795, 1095), 'q16': (137, 100, 180, 790, 450),
        'q17': (137, 90, 470, 815, 630), 'f17': (137, 100, 620, 790, 990),
        'q18': (138, 40, 130, 845, 430), 'q19': (138, 100, 455, 790, 870),
        'q20': (138, 100, 880, 790, 1070),
    },
    'jamashari': {
        'f01': (139, 100, 290, 800, 565), 'q01': (139, 100, 295, 800, 390),
        'f02': (139, 100, 565, 800, 745), 'q02': (139, 100, 568, 800, 625),
        'f03': (139, 100, 735, 800, 1095), 'q03': (139, 100, 738, 800, 830),
        'q04': (140, 100, 120, 780, 220), 'f04': (140, 185, 232, 695, 655),
        'f05': (140, 100, 690, 780, 1095), 'q05': (140, 100, 695, 780, 760),
        'q06': (141, 110, 180, 790, 250), 'f06': (141, 110, 255, 790, 530),
        'f08': (141, 110, 575, 790, 684, [(300, 680, 600, 690)]), 'f09': (141, 110, 755, 790, 910, [(300, 755, 780, 761), (300, 904, 780, 916)]),
        'f10': (141, 110, 880, 790, 1085), 'f11': (142, 100, 135, 790, 370),
        'f12': (142, 100, 375, 790, 640), 'f13': (142, 100, 645, 790, 860),
        'f14': (142, 100, 860, 800, 1108),
    },
    'tafriq': {
        'f01': (143, 100, 295, 800, 560), 'q01': (143, 100, 300, 800, 420),
        'f02': (143, 100, 585, 800, 760), 'q02': (143, 100, 590, 800, 640),
        'f03': (143, 100, 770, 800, 1090), 'q03': (143, 100, 775, 800, 870),
        'f04': (144, 100, 120, 800, 268), 'f05': (144, 100, 305, 800, 460),
        'q06': (144, 100, 500, 800, 610), 'f06': (144, 175, 645, 372, 833),
        'f06b': (144, 503, 645, 700, 833), 'f06c': (144, 175, 881, 372, 1069),
        'f06d': (144, 503, 881, 700, 1069), 'f07': (145, 100, 195, 800, 368),
        'q07': (145, 100, 195, 800, 235), 'f08': (145, 100, 382, 800, 585),
        'f09': (145, 100, 608, 800, 752), 'f10': (146, 100, 195, 800, 345),
        'f11': (146, 100, 388, 800, 545), 'f12': (146, 100, 585, 800, 780),
        'q13': (146, 100, 835, 800, 905), 'f13': (146, 100, 900, 800, 1060),
    },
    'hajm': {
        'f01': (170, 100, 300, 790, 525), 'f02': (170, 100, 545, 790, 705), 'f03': (170, 100, 735, 790, 865),
        'f04': (170, 100, 875, 790, 1085), 'f05': (171, 120, 200, 790, 640), 'f06': (171, 150, 690, 790, 1010),
        'f07': (172, 100, 110, 790, 780), 'f08': (172, 100, 780, 790, 1060), 'f09': (173, 140, 180, 790, 380),
        'f10': (173, 120, 410, 790, 590), 'f11': (173, 120, 740, 790, 1070), 'f12': (174, 100, 120, 790, 320),
        'f13': (174, 100, 325, 790, 560), 'f14': (174, 100, 770, 790, 1085), 'f15': (175, 80, 168, 800, 300),
        'f16': (175, 120, 340, 800, 735), 'f17': (175, 120, 780, 800, 1015), 'f18': (176, 100, 130, 790, 500),
        'f19': (176, 130, 530, 790, 820), 'f20': (176, 100, 840, 790, 920),
    },
    'ganjayesh': {
        'f01': (177, 40, 315, 850, 560), 'f02': (177, 110, 650, 850, 880), 'f03': (177, 90, 890, 850, 1090),
        'f04': (178, 110, 145, 850, 430), 'f05': (178, 100, 690, 850, 910), 'f06': (178, 70, 930, 850, 1100),
        'f07': (178, 95, 1090, 850, 1180), 'f08': (179, 105, 135, 850, 405), 'f09': (179, 95, 415, 850, 470),
        'f10': (179, 60, 490, 850, 830), 'f11': (179, 115, 830, 790, 1080),
        'f12': (180, 95, 125, 810, 460), 'f13': (180, 80, 480, 850, 1080),
        'f14': (181, 95, 155, 850, 310), 'f15': (181, 230, 330, 820, 425), 'f16': (181, 105, 465, 690, 625),
        'f17': (181, 100, 630, 850, 725), 'f18': (181, 100, 730, 850, 825),
        'f19': (181, 100, 830, 850, 925), 'f20': (181, 100, 905, 850, 1020),
    },
    'morur6': {
        'f01': (182, 160, 300, 756, 428), 'f02': (182, 160, 378, 756, 458),
        'f03': (182, 160, 468, 756, 535), 'f04': (182, 160, 688, 764, 1207),
        'f05': (183, 107, 119, 787, 306), 'f06': (183, 107, 244, 787, 489),
        'f07': (183, 107, 504, 802, 764), 'f08': (183, 107, 724, 802, 901),
        'f09': (183, 107, 978, 458, 1097), 'f10': (184, 107, 84, 787, 512),
        'f11': (184, 107, 446, 764, 1054),
    },
    'dadasara': {
        'f01': (186, 115, 283, 264, 455), 'f02': (186, 88, 630, 730, 958),
        'f03': (187, 132, 160, 785, 402), 'f04': (187, 80, 560, 785, 938),
        'f05': (188, 55, 132, 770, 632), 'f06': (189, 118, 178, 800, 840),
        'f07': (190, 72, 155, 760, 710), 'f08': (191, 140, 645, 800, 900),
        'f09': (192, 95, 132, 770, 648),
    },
    'miangin': {
        'f01': (193, 270, 370, 780, 590), 'f02': (193, 90, 820, 690, 1080),
        'f03': (194, 110, 300, 730, 545), 'f04': (194, 100, 780, 780, 1095),
        'f05': (194, 95, 570, 820, 710), 'f06': (195, 115, 145, 810, 480),
        'f07': (195, 120, 490, 800, 700), 'f08': (195, 55, 700, 455, 1110),
        'f09': (196, 90, 290, 820, 780),
    },
    'mohit': {
        'f01': (165, 5, 290, 820, 580), 'f02': (165, 120, 585, 820, 805), 'f03': (165, 120, 825, 820, 1090),
        'f04': (166, 70, 125, 820, 330), 'f05': (166, 70, 340, 820, 590), 'f06': (166, 100, 645, 820, 830),
        'f07': (167, 110, 190, 820, 500), 'f08': (167, 180, 530, 820, 800), 'f09': (167, 180, 860, 820, 1050),
        'f10': (168, 70, 120, 820, 455), 'f11': (168, 100, 655, 820, 875), 'f12': (168, 100, 880, 820, 1092),
        'f13': (169, 100, 195, 820, 265), 'f14': (169, 90, 310, 820, 512), 'f15': (169, 110, 511, 820, 790),
        'f16': (169, 100, 835, 820, 940), 'f17': (169, 100, 965, 820, 1090),
    },
    'lozi': {
        'f01': (158, 100, 330, 790, 790), 'f02': (158, 100, 795, 790, 1090),
        'f03': (159, 115, 120, 790, 680), 'f04': (159, 75, 700, 790, 1092),
        'f05': (160, 100, 120, 790, 760), 'f06': (160, 100, 755, 790, 1092),
        'f07': (161, 110, 180, 790, 440), 'f08': (161, 110, 618, 790, 945),
        'f09': (162, 100, 120, 790, 810), 'f10': (163, 115, 180, 800, 535),
        'f11': (163, 115, 655, 800, 1092), 'f12': (164, 100, 125, 800, 205),
        'f13': (164, 100, 225, 800, 330), 'f14': (164, 30, 380, 800, 605),
        'f15': (164, 100, 612, 800, 898), 'f16': (164, 100, 905, 800, 1088),
    },
    'morur5': {
        'q01': (153, 135, 335, 790, 395), 'q02': (153, 135, 422, 790, 482), 'q03': (153, 135, 510, 790, 568),
        'f04': (153, 115, 785, 800, 955), 'f05': (153, 115, 962, 800, 1092),
        'f06': (154, 100, 125, 800, 368), 'f07': (154, 100, 395, 800, 512), 'f08': (154, 100, 522, 800, 652),
        'f09': (154, 100, 678, 800, 810), 'f10': (154, 100, 838, 800, 962), 'f11': (154, 100, 982, 800, 1082),
        'f13': (155, 120, 185, 800, 640), 'f14': (155, 120, 700, 800, 785), 'f15': (155, 120, 825, 800, 1085),
    },
    'zarbashari': {
        'f01': (147, 100, 360, 800, 650), 'q01': (147, 100, 360, 800, 432),
        'q02': (147, 336, 675, 800, 832), 'f02': (147, 100, 870, 800, 1085),
        'f03': (148, 100, 122, 800, 312), 'f04': (148, 100, 315, 800, 530),
        'q05': (148, 100, 535, 800, 605), 'f05': (148, 100, 603, 800, 935),
        'f06': (149, 100, 180, 800, 345), 'q07': (149, 100, 505, 800, 605),
        'f07': (149, 100, 618, 800, 790), 'f08': (150, 100, 180, 800, 465),
        'f09': (150, 100, 620, 800, 878), 'q09': (150, 100, 622, 800, 664),
        'f10': (150, 100, 893, 800, 1078), 'f11': (151, 100, 120, 800, 340),
        'f12': (151, 100, 395, 800, 665), 'q12': (151, 100, 395, 800, 640),
        'f13': (151, 100, 695, 800, 1085), 'q13': (151, 100, 695, 800, 1085),
        'f14b': (152, 285, 120, 800, 372), 'q14': (152, 285, 120, 800, 222),
        'f14': (152, 150, 398, 350, 608), 'f15': (152, 100, 670, 800, 878),
        'q15': (152, 100, 672, 800, 742), 'f16': (152, 100, 912, 800, 1078),
    },
    'morur4': {
        'q01': (124, 150, 283, 790, 323), 'q02': (124, 150, 363, 790, 403),
        'q03': (124, 150, 445, 790, 487), 'q04': (124, 100, 660, 790, 1095),
        'q05': (125, 120, 130, 800, 440), 'q06': (125, 120, 470, 800, 745),
        'q07': (125, 120, 780, 800, 1100), 'q08': (126, 100, 125, 790, 222),
        'q09': (126, 100, 243, 790, 282), 'q10': (126, 100, 493, 790, 532),
        'q11a': (127, 130, 285, 780, 615), 'q11b': (127, 130, 740, 780, 1085), 'q12': (128, 95, 175, 775, 545),
        'q16': (128, 95, 650, 780, 1095),
    },
    'chandzeli': {
        'q01': (118, 100, 225, 790, 715), 'q02': (118, 100, 785, 790, 1090),
        'q03': (119, 125, 125, 790, 450), 'q04': (119, 150, 480, 780, 715),
        'q05': (120, 100, 200, 790, 415), 'q06': (120, 100, 440, 790, 765),
        'q07': (120, 100, 800, 790, 1090), 'q08': (121, 120, 130, 790, 345),
        'q09': (121, 120, 355, 790, 650), 'q10': (121, 110, 795, 790, 1090),
        'q11': (122, 100, 125, 790, 320), 'q12': (122, 100, 335, 790, 530),
        'q13': (122, 100, 870, 775, 1090), 'q14': (123, 120, 135, 790, 440),
        'q15': (123, 120, 460, 790, 805), 'q16': (123, 120, 830, 790, 930),
        'q17': (123, 120, 935, 790, 1040),
    },
    'zavieh': {
        'q01': (113, 100, 205, 790, 500), 'q02': (113, 115, 565, 790, 1085),
        'q03': (114, 100, 175, 790, 300), 'q04': (114, 100, 340, 790, 530),
        'q05': (114, 100, 550, 790, 595), 'q06': (114, 100, 625, 790, 720),
        'q07': (114, 100, 815, 790, 1090), 'q08': (115, 120, 120, 790, 232),
        'q09': (115, 120, 255, 790, 718), 'q10': (115, 120, 860, 790, 1100),
        'q11': (116, 100, 195, 790, 425), 'q12': (116, 100, 450, 790, 745),
        'q13': (116, 100, 800, 790, 1088), 'q14': (117, 120, 130, 790, 590),
        'q15': (117, 120, 595, 790, 1090),
    },
    'taqaron': {
        'f01': (103, 150, 430, 775, 990),
        'q02': (104, 100, 140, 800, 370), 'q03': (104, 95, 495, 800, 1080),
        'q04': (105, 130, 125, 800, 285), 'q05': (105, 120, 330, 800, 495),
        'q06': (105, 120, 515, 800, 860), 'q07': (105, 120, 870, 800, 1060),
        'q08': (106, 100, 190, 800, 500), 'q09': (106, 100, 530, 780, 700),
        'q10': (106, 100, 715, 780, 875), 'q11': (106, 100, 885, 780, 1085),
        'q12': (107, 125, 130, 790, 350), 'q13': (107, 120, 465, 810, 720),
        'q14': (107, 130, 745, 810, 895), 'q15': (107, 130, 930, 810, 1080),
        'q16': (108, 100, 190, 800, 335), 'q17': (108, 100, 350, 800, 500),
        'q18': (108, 100, 520, 800, 725), 'q19': (108, 100, 740, 800, 915),
        'q20': (108, 100, 925, 800, 1090), 'q21': (109, 120, 185, 800, 555), 'f21': (109, 165, 220, 730, 555),
        'q22': (109, 120, 565, 800, 730), 'f22': (109, 125, 565, 500, 730),
        'q23': (109, 120, 740, 800, 775), 'q24': (109, 120, 870, 800, 1085),
    }
}

# مختصات مطالعات نیز روی تصویر ۱۱۰dpi و شمارهٔ چاپی است؛ اندیس PDF پنج صفحه جلوتر است.
SOCIAL_CROPS = {'ertebat': {
    'q01': (2, 75, 335, 795, 415),
    'q03': (3, 100, 177, 807, 665), 'q04': (3, 90, 878, 810, 1040),
    'q05': (4, 58, 903, 808, 1098), 'q06': (5, 95, 105, 812, 420),
    'q07': (5, 80, 458, 825, 544),
    'q08': (5, 95, 548, 810, 695), 'q09': (5, 95, 548, 810, 808),
    'q10': (5, 95, 548, 810, 922), 'q11': (5, 95, 548, 810, 1040),
    'q12': (6, 75, 112, 808, 271), 'q13': (6, 75, 112, 808, 330),
    'q14': (6, 75, 112, 808, 389), 'q15': (6, 75, 112, 808, 438),
    'q16': (6, 80, 852, 785, 982), 'q17': (6, 80, 976, 785, 1017),
    'q18': (21, 70, 145, 810, 906), 'q19': (21, 365, 948, 810, 1000),
    'q20': (20, 145, 335, 753, 409),
}, 'ehsasat': {
    'q01': (7, 100, 396, 810, 892), 'q02': (7, 95, 1003, 810, 1085),
    'q03': (8, 110, 450, 775, 628), 'q04': (8, 110, 625, 775, 746),
    'q05': (8, 110, 746, 775, 870), 'q06': (8, 110, 870, 775, 1010),
    'q07': (8, 95, 1013, 786, 1047), 'q08': (20, 145, 410, 755, 498),
    'q09': (9, 330, 105, 810, 203), 'q10': (9, 100, 518, 808, 645),
    'q11': (9, 340, 733, 645, 826), 'q12': (10, 78, 529, 785, 812),
    'q13': (10, 78, 529, 785, 812), 'q14': (10, 78, 529, 785, 812),
    'q15': (10, 78, 529, 785, 812), 'q16': (10, 78, 529, 785, 812),
    'q17': (10, 78, 529, 785, 812), 'q18': (22, 75, 225, 790, 920),
    'q19': (22, 225, 943, 795, 986), 'q20': (22, 220, 992, 795, 1039),
    'q21': (11, 430, 300, 656, 361),
}, 'hamdeli': {
    'q01': (12, 90, 539, 790, 833), 'q02': (12, 125, 837, 790, 1125),
    'q03': (13, 115, 85, 805, 340), 'q04': (13, 115, 345, 805, 580),
    'q05': (13, 115, 582, 805, 820), 'q06': (15, 100, 911, 810, 993),
    'q07': (15, 95, 910, 812, 1087),
}, 'goruh': {
    'q01': (16, 70, 258, 835, 951), 'q02': (17, 100, 145, 810, 341),
    'q03': (17, 100, 341, 810, 375), 'q04': (17, 100, 374, 810, 413),
    'q05': (17, 400, 504, 640, 595), 'q06': (17, 100, 860, 811, 1005),
    'q07': (17, 100, 994, 811, 1097), 'q08': (18, 80, 829, 790, 923),
    'q09': (18, 80, 923, 790, 986), 'q10': (18, 80, 988, 790, 1085),
    'q11': (19, 100, 886, 810, 963), 'q12': (19, 100, 960, 810, 997),
    'q13': (19, 100, 994, 810, 1033), 'q14': (19, 100, 1025, 810, 1060),
    'q15': (20, 145, 495, 755, 592), 'q16': (20, 145, 592, 755, 688),
    'q17': (20, 145, 718, 700, 1075),
}}
CROPS.update(SOCIAL_CROPS)

_spec = importlib.util.spec_from_file_location('vsplit', os.path.join(ROOT, 'tools', 'voice-split.py'))
vsplit = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(vsplit)


def run(args, check=True):
    r = subprocess.run([FF, '-hide_banner', '-nostdin', '-y', '-loglevel', 'error'] + args, capture_output=True, text=True)
    if check and r.returncode: raise SystemExit(r.stderr[-1500:])
    return r


def duration(path):
    r = subprocess.run([FF, '-hide_banner', '-i', path, '-f', 'null', '-'], capture_output=True, text=True).stderr
    h, m, s = re.findall(r'time=(\d+):(\d+):([\d.]+)', r)[-1]
    return int(h) * 3600 + int(m) * 60 + float(s)


def load(fid):
    folder = 'motaleat-film' if fid in SOCIAL_CROPS else 'math-film'
    return json.load(open(os.path.join(ROOT, 'tools', folder, fid + '.json'), encoding='utf-8'))


def fa(s): return str(s).translate(str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹'))


def items_of(L):
    out = []
    for sc in L['scenes']:
        k = 0
        for b in sc['beats']:
            if 's' in b: out.append(('%s-%02d' % (sc['id'], k), b['s'])); k += 1
    return out


def crops(fid):
    import fitz
    d = fitz.open(os.path.join(ROOT, 'books', 'motaleat-5.pdf') if fid in SOCIAL_CROPS else BOOK); out = os.path.join(GAME, fid, 'img'); os.makedirs(out, exist_ok=True)
    k = 72 / 110
    for name, spec in CROPS[fid].items():
        p, x0, y0, x1, y1 = spec[:5]
        pg = d[p + (5 if fid in SOCIAL_CROPS else PAGE_OFFSET)]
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
    for key, text in items_of(L):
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


def build(fid):
    L = load(fid); d = os.path.join(WORK, fid); it = os.path.join(d, 'items')
    out = os.path.join(GAME, fid); A = os.path.join(out, 'a'); os.makedirs(A, exist_ok=True)
    tl = []
    for sc in L['scenes']:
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
    if L.get('subject'): data['subject'] = L['subject']
    data['scenes'] = [{k: v for k, v in s.items()} for s in L['scenes']]
    data['timeline'] = tl
    source_dir = 'motaleat-film' if fid in SOCIAL_CROPS else 'math-film'
    js = ('/* generated by tools/math-film/build.py from tools/%s/%s.json — do not edit */\n'
          'MATHFILM.data(%s);\n' % (source_dir, fid, json.dumps(data, ensure_ascii=False, separators=(',', ':'))))
    open(os.path.join(out, 'data.js'), 'w', encoding='utf-8').write(js)
    total = sum(s['dur'] for s in tl)
    size = sum(os.path.getsize(os.path.join(A, f)) for f in os.listdir(A))
    print('  data.js written, narration %d:%02d, audio %.1f MB' % (total // 60, total % 60, size / 1e6))
    page(fid)


def page(fid):
    L = load(fid)
    p0, p1 = L['pages']
    pages = 'صفحه‌های %s تا %s' % (fa(p0), fa(p1))
    title = 'فیلم حل تمرین: %s | ریاضی پنجم' % L['title']
    desc = 'فیلم حل قدم‌به‌قدم همهٔ پرسش‌های %s ریاضی پنجم (%s کتاب) به ترتیب کتاب؛ با صدای گوینده، نوشتن راه‌حل روی تخته و مکث برای فکر کردن. آموزگار: مهدی شریفیان.' % (L.get('descName') or 'درس «%s»' % L['title'], pages)
    tpl = open(os.path.join(HERE, 'page.tpl'), encoding='utf-8').read()
    html = (tpl.replace('{{ID}}', fid).replace('{{GAMEID}}', L['gameId']).replace('{{TITLE}}', title)
            .replace('{{DESC}}', desc).replace('{{LESSON}}', L['title']).replace('{{PAGES}}', pages)
            .replace('{{CHAPTER}}', L['chapter']))
    if L.get('subject'):
        title = 'فیلم آموزش و حل فعالیت‌ها: %s | %s' % (L['title'], L['subject'])
        desc = L['summary'] + ' آموزگار: مهدی شریفیان.'
        html = (tpl.replace('{{ID}}', fid).replace('{{GAMEID}}', L['gameId']).replace('{{TITLE}}', title)
                .replace('{{DESC}}', desc).replace('{{LESSON}}', L['title']).replace('{{PAGES}}', pages)
                .replace('{{CHAPTER}}', L['chapter']))
        html = html.replace('math-film-' + fid + '.html', L['gameId'] + '.html')
        html = html.replace('ریاضی پنجم', L['subject']).replace('../math-learning.html', '../motaleat.html')
        html = html.replace('مدرسهٔ ریاضی', 'مدرسهٔ مطالعات').replace('➗', '🌍')
        html = html.replace('قدم‌به‌قدم ', '').replace('فیلم حل تمرین', 'فیلم آموزش و حل فعالیت‌ها')
        html = html.replace('دبستان حکمت، گنبدکاووس — آموزگار: مهدی شریفیان — سال تحصیلی ۱۴۰۵–۱۴۰۶', 'آموزگار: مهدی شریفیان | دبستان حکمت، گنبدکاووس • سال تحصیلی ۱۴۰۵–۱۴۰۶')
    if L.get('anim'):   # فیلم پویانمایی‌دار: جعبه‌ابزار مشترک و پویانمایی صحنه‌های همین فیلم
        tag = '<script src="math-film/%s/data.js"></script>' % fid
        html = html.replace(tag, tag + '\n<script src="math-film/anim-kit.js"></script>\n<script src="math-film/%s/anim.js"></script>' % fid, 1)
        html = html.replace('قدم‌به‌قدم روی تابلو حل می‌شوند.', 'با تصویرهای رنگی و پویانمایی، قدم‌به‌قدم روی تابلو حل می‌شوند؛ تصویر کوچک صفحهٔ کتاب کنار تابلو است.')
        html = html.replace('نوشتن راه‌حل روی تخته و مکث برای فکر کردن', 'تصویرهای رنگی و پویانمایی هر پرسش، و مکث برای فکر کردن')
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
    if len(sys.argv) != 3 or sys.argv[1] not in ('crops', 'prep', 'split', 'build', 'page'):
        raise SystemExit(__doc__)
    globals()[sys.argv[1]](sys.argv[2])
