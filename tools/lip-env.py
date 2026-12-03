#!/usr/bin/env python3
"""پوشِ بلندیِ صدای قصه‌ها برای هم‌زمانیِ دهان شخصیت‌ها با گفتار (lip-sync).

برای هر فایل صدای قصه، بلندیِ صدا در قاب‌های ۵۰ میلی‌ثانیه‌ای اندازه گرفته و به رقم ۰ تا ۹ تبدیل می‌شود
(۰ = سکوت/دهان بسته، ۹ = بلندترین هجا/دهان کاملاً باز). خروجی یک فایل JS کوچک است که مرورگر هنگام «بخوان»
با currentTime صدا می‌خواند؛ بدون WebAudio (که در بعضی گوشی‌ها صدا را بی‌صدا می‌کند).

  python3 tools/lip-env.py shahr   →  games/shahr-ghesseha/lips.js   (فایل‌های sNN-S-L.mp3 قصه)
  python3 tools/lip-env.py mehr    →  games/hediyeh5-mehr/lips.js    (فایل‌های sNN-S.mp3 قصه)

ffmpeg از PATH یا بستهٔ imageio-ffmpeg گرفته می‌شود.
"""
import json
import os
import re
import shutil
import subprocess
import sys

import numpy as np

FPS = 20
SR = 16000
FLOOR_DB = -44.0  # زیر این، سکوت (دهان بسته)
GAMES = {
    'shahr': ('games/shahr-ghesseha', r'^s\d{2}-\d+-\d+\.mp3$', 'GhLips'),
    'mehr': ('games/hediyeh5-mehr', r'^s\d{2}-\d+\.mp3$', 'MehrLips'),
}


def ffmpeg_exe():
    exe = shutil.which('ffmpeg')
    if exe:
        return exe
    import imageio_ffmpeg  # noqa: WPS433
    return imageio_ffmpeg.get_ffmpeg_exe()


def envelope(path, exe):
    raw = subprocess.run([exe, '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    hop = SR // FPS
    n = max(1, int(np.ceil(len(x) / hop)))
    x = np.pad(x, (0, n * hop - len(x)))
    rms = np.sqrt(np.mean(x.reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    voiced = db[db > FLOOR_DB]
    top = float(np.percentile(voiced, 92)) if len(voiced) else FLOOR_DB + 20
    top = max(top, FLOOR_DB + 12)
    # بازهٔ ۲۶ دسی‌بل زیرِ بلندترین هجاها؛ توان ۱٫۴ فرق هجای باز و بسته را پررنگ‌تر می‌کند
    lo = max(FLOOR_DB, top - 26.0)
    lv = np.clip((db - lo) / (top - lo), 0, 1) ** 1.4
    q = np.rint(lv * 9).astype(int)
    q[db <= FLOOR_DB] = 0
    s = ''.join(str(v) for v in q).rstrip('0')
    return s or '0'


def main():
    which = sys.argv[1] if len(sys.argv) > 1 else 'shahr'
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    game, pat, glob = GAMES[which]
    adir = os.path.join(root, game, 'audio')
    exe = ffmpeg_exe()
    names = sorted(f for f in os.listdir(adir) if re.match(pat, f))
    d = {}
    for f in names:
        d[f[:-4]] = envelope(os.path.join(adir, f), exe)
    out = os.path.join(root, game, 'lips.js')
    body = json.dumps(d, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    with open(out, 'w', encoding='utf-8') as fh:
        fh.write('/* ساختهٔ tools/lip-env.py — پوش بلندیِ صدای قصه برای هم‌زمانیِ دهان (۲۰ قاب در ثانیه، ۰ تا ۹). دستی ویرایش نشود. */\n')
        fh.write('window.%s = { fps: %d, d: %s };\n' % (glob, FPS, body))
    print('%s: %d clips → %s (%d bytes)' % (which, len(d), os.path.relpath(out, root), os.path.getsize(out)))


if __name__ == '__main__':
    main()
