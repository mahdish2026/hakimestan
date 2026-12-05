#!/usr/bin/env python3
"""ویدئوهای صحنه (film.cjs) را به هم می‌چسباند و روایت را دقیقاً با timeline (lead + صدای هر صحنه) روی آن می‌گذارد.
python3 tools/solo/mux.py riazi5/d86|motaleat5/d10 <filmDir> <out.mp4>"""
import json, os, subprocess, sys
import numpy as np, imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe()
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
G = os.path.join(R, 'games')
LS, fd, out = sys.argv[1], os.path.abspath(sys.argv[2]), os.path.abspath(sys.argv[3])
s = open(os.path.join(G, LS + '/data.js'), encoding='utf-8').read()
D = json.loads(s[s.index('OLOOM.data(') + 11:s.rindex(');')])
TL, SR = D['timeline'], 44100
def dec(p):
    raw = subprocess.run([FF, '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32)
parts, vids = [], []
for i, sc in enumerate(TL['scenes']):
    src = sc.get('src') or LS + '/a/%s.mp3' % sc['id']
    a = dec(os.path.join(G, src))
    v = os.path.join(fd, 's%d.mp4' % i); vids.append(v)
    # طول واقعی ویدئو (تعداد قاب ÷ fps) تا صدا و تصویر جابه‌جا نشوند
    n = int(round(sc['dur'] * 25)); L = int(round(n / 25 * SR))
    buf = np.zeros(L, np.float32); o = int(TL['lead'] * SR)
    k = min(len(a), L - o); buf[o:o + k] = a[:k]
    parts.append(buf)
aud = np.concatenate(parts)
wav = os.path.join(fd, 'narr.raw'); (np.clip(aud, -32768, 32767).astype(np.int16)).tofile(wav)
lst = os.path.join(fd, 'list.txt')
open(lst, 'w').write(''.join("file '%s'\n" % v for v in vids))
subprocess.run([FF, '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', wav,
                '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-shortest', '-movflags', '+faststart', out], check=True)
print('ok', out, '%.1f MB' % (os.path.getsize(out) / 1e6), '%.1f s' % (len(aud) / SR))
