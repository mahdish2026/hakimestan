#!/usr/bin/env python3
"""ساخت دادهٔ انیمیشن صفحهٔ آغاز قلمستان (games/khat5-qalam/hero-script.js)

بیت آغازین «مخزن‌الاسرار» نظامی با قلم نستعلیقِ خودِ بازی (IranNastaliq، OFL)
با HarfBuzz چیده می‌شود (اتصال‌ها و پله‌پله‌شدن درست نستعلیق) و هر گلیف به یک
مسیر SVG تبدیل می‌شود. برای هر گلیف «رد قلم» هم ساخته می‌شود: چند نقطه از راست
به چپ روی خودِ مرکب، تا نوک قلم در انیمیشن دقیقاً روی نوشته حرکت کند.

نیازمندی‌ها (فقط برای سازنده، نه برای بازی):
    python3 -m venv /tmp/qv && /tmp/qv/bin/pip install fonttools brotli uharfbuzz
اجرا:
    /tmp/qv/bin/python tools/build-qalam-hero.py
"""
import io
import json
import os

import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.basePen import BasePen
from fontTools.pens.recordingPen import DecomposingRecordingPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(ROOT, 'games', 'khat5-qalam', 'qalam-nastaliq.woff2')
OUT = os.path.join(ROOT, 'games', 'khat5-qalam', 'hero-script.js')

LINES = ['ای نام تو بهترین سرآغاز', 'بی نام تو نامه کی کنم باز']
# کادر نوشتن روی کاغذِ تصویر (مختصات viewBox ‏460×280، داخل گروه کاغذ)
BOX = dict(x0=92, x1=368, y0=88, y1=220)
LINE_GAP = 6        # فاصلهٔ دو مصراع (واحد SVG)
DOT_MAX = 6.5       # کانتورِ آزادِ کوچک‌تر از این = نقطه
MAX_W = BOX['x1'] - BOX['x0']


class FlatPen(BasePen):
    """نقطه‌های روی خطِ کانتور (منحنی‌ها تکه‌تکه می‌شوند) برای ساختن رد قلم."""

    def __init__(self, glyphSet=None):
        super().__init__(glyphSet)
        self.pts = []
        self.cur = (0, 0)

    def _moveTo(self, p):
        self.cur = p
        self.pts.append(p)

    def _lineTo(self, p):
        x0, y0 = self.cur
        for i in range(1, 5):
            t = i / 4
            self.pts.append((x0 + (p[0] - x0) * t, y0 + (p[1] - y0) * t))
        self.cur = p

    def _curveToOne(self, p1, p2, p3):
        x0, y0 = self.cur
        for i in range(1, 9):
            t = i / 8
            mt = 1 - t
            x = mt ** 3 * x0 + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t ** 3 * p3[0]
            y = mt ** 3 * y0 + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t ** 3 * p3[1]
            self.pts.append((x, y))
        self.cur = p3

    def _qCurveToOne(self, p1, p2):
        x0, y0 = self.cur
        for i in range(1, 7):
            t = i / 6
            mt = 1 - t
            self.pts.append((mt * mt * x0 + 2 * mt * t * p1[0] + t * t * p2[0],
                             mt * mt * y0 + 2 * mt * t * p1[1] + t * t * p2[1]))
        self.cur = p2

    def _closePath(self):
        pass


def load_font():
    tt = TTFont(FONT)
    tt.flavor = None
    buf = io.BytesIO()
    tt.save(buf)
    data = buf.getvalue()
    return TTFont(io.BytesIO(data)), data


def shape(data, text):
    face = hb.Face(data)
    font = hb.Font(face)
    b = hb.Buffer()
    b.add_str(text)
    b.guess_segment_properties()
    b.direction = 'rtl'
    hb.shape(font, b, {})
    return b.glyph_infos, b.glyph_positions


def main():
    tt, data = load_font()
    gs = tt.getGlyphSet()
    order = tt.getGlyphOrder()
    cmap = tt.getBestCmap()
    space_gid = order.index(cmap[0x20]) if 0x20 in cmap else -1

    lines = []
    for text in LINES:
        infos, poss = shape(data, text)
        x = 0
        items = []
        for info, pos in zip(infos, poss):  # ترتیب دیداری چپ‌به‌راست
            items.append(dict(gid=info.codepoint, cluster=info.cluster, adv=pos.x_advance,
                              x=x + pos.x_offset, y=pos.y_offset))
            x += pos.x_advance
        # ترتیب نوشتن = ترتیب منطقی (راست به چپ)
        items.sort(key=lambda it: (it['cluster'], -it['x']))
        bounds = [None, None, None, None]
        for it in items:
            bp = BoundsPen(gs)
            gs[order[it['gid']]].draw(TransformPen(bp, (1, 0, 0, 1, it['x'], it['y'])))
            if bp.bounds:
                b = bp.bounds
                bounds = [b[0] if bounds[0] is None else min(bounds[0], b[0]),
                          b[1] if bounds[1] is None else min(bounds[1], b[1]),
                          b[2] if bounds[2] is None else max(bounds[2], b[2]),
                          b[3] if bounds[3] is None else max(bounds[3], b[3])]
        lines.append(dict(items=items, bounds=bounds))

    max_w = max(l['bounds'][2] - l['bounds'][0] for l in lines)
    tot_h = sum(l['bounds'][3] - l['bounds'][1] for l in lines)
    avail_h = (BOX['y1'] - BOX['y0']) - LINE_GAP * (len(lines) - 1)
    s = min(MAX_W / max_w, avail_h / tot_h)

    glyphs = []
    used_h = tot_h * s + LINE_GAP * (len(lines) - 1)
    top = BOX['y0'] + ((BOX['y1'] - BOX['y0']) - used_h) / 2
    for li, line in enumerate(lines):
        bx0, by0, bx1, by1 = line['bounds']
        w = (bx1 - bx0) * s
        ox = (BOX['x0'] + BOX['x1']) / 2 - w / 2 - bx0 * s
        oy = top + by1 * s            # محور y فونت رو به بالا، SVG رو به پایین
        top += (by1 - by0) * s + LINE_GAP
        gap = True
        word_glyphs, word_dots = [], []
        for it in line['items'] + [None]:
            if it is None or it['gid'] == space_gid:
                # نقطه‌ها پس از تمام شدن کلمه، مثل کار خوشنویس
                glyphs.extend(word_glyphs + word_dots)
                word_glyphs, word_dots = [], []
                gap = True
                continue
            m = (s, 0, 0, -s, ox + it['x'] * s, oy - it['y'] * s)
            rec = DecomposingRecordingPen(gs)
            gs[order[it['gid']]].draw(TransformPen(rec, m))
            contours, cur = [], []
            for op, args in rec.value:
                cur.append((op, args))
                if op in ('closePath', 'endPath'):
                    contours.append(cur)
                    cur = []
            if cur:
                contours.append(cur)
            if not contours:
                continue
            info = []
            for c in contours:
                fp = FlatPen(None)
                for op, a in c:
                    getattr(fp, op)(*a)
                xs = [q[0] for q in fp.pts]; ys = [q[1] for q in fp.pts]
                info.append(dict(c=c, pts=fp.pts, bb=(min(xs), min(ys), max(xs), max(ys))))
            def inside(a, b):
                return a[0] >= b[0] - .5 and a[1] >= b[1] - .5 and a[2] <= b[2] + .5 and a[3] <= b[3] + .5
            body, dots = [], []
            for ci in info:
                w_, h_ = ci['bb'][2] - ci['bb'][0], ci['bb'][3] - ci['bb'][1]
                small = max(w_, h_) < DOT_MAX
                held = any(o is not ci and inside(ci['bb'], o['bb']) and
                           (o['bb'][2] - o['bb'][0]) * (o['bb'][3] - o['bb'][1]) > w_ * h_ for o in info)
                (dots if small and not held and len(info) > 1 else body).append(ci)
            if not body:
                body, dots = dots, []
            def svg_d(cs):
                sp = SVGPathPen(None, ntos=lambda v: ('%.1f' % v).rstrip('0').rstrip('.'))
                for ci in cs:
                    for op, a in ci['c']:
                        getattr(sp, op)(*a)
                return sp.getCommands()
            def box(cs):
                return (min(ci['bb'][0] for ci in cs), min(ci['bb'][1] for ci in cs),
                        max(ci['bb'][2] for ci in cs), max(ci['bb'][3] for ci in cs))
            pts = [q for ci in body for q in ci['pts']]
            x0, y0, x1, y1 = box(body)
            # رد قلم: میانهٔ ارتفاع مرکب در چند برش عمودی، از راست به چپ
            n = max(2, min(7, int((x1 - x0) / 6) + 2))
            track = []
            for k in range(n):
                cx = x1 - (x1 - x0) * k / (n - 1)
                half = max(1.5, (x1 - x0) / (2 * n))
                ys = sorted(q[1] for q in pts if abs(q[0] - cx) <= half)
                cy = ys[len(ys) // 2] if ys else (y0 + y1) / 2
                track.append([round(cx, 1), round(cy, 1)])
            word_glyphs.append(dict(d=svg_d(body), b=[round(x0, 1), round(y0, 1), round(x1 - x0, 1), round(y1 - y0, 1)],
                                    t=track, l=li, g=1 if gap else 0))
            for dc in sorted(dots, key=lambda ci: -ci['bb'][2]):
                a0, b0, a1, b1 = dc['bb']
                word_dots.append(dict(d=svg_d([dc]), b=[round(a0, 1), round(b0, 1), round(a1 - a0, 1), round(b1 - b0, 1)],
                                      t=[[round((a0 + a1) / 2, 1), round((b0 + b1) / 2, 1)]], l=li, g=0, k=1))
            gap = False

    payload = dict(text=' / '.join(LINES), glyphs=glyphs)
    js = ('/* قلمستان — دادهٔ انیمیشن صفحهٔ آغاز (ساخته‌شده با tools/build-qalam-hero.py؛ دستی ویرایش نکنید)\n'
          '   بیت نظامی با قلم IranNastaliq (SIL OFL 1.1 — games/khat5-qalam/OFL.txt). */\n'
          'window.QalamHero = ' + json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + ';\n')
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(js)
    print('glyphs', len(glyphs), 'scale %.4f' % s, 'bytes', len(js.encode('utf-8')))


if __name__ == '__main__':
    main()
