#!/usr/bin/env python3
"""Split batched TTS takes into one mp3 per item, at the pauses between paragraphs.

Each take (raw/<prefix><i>.wav) is the speech of clips[i]['text'] = items joined by blank lines,
and clips[i]['keys'] lists one key per item. Cuts are chosen among the silences by dynamic
programming so that every item gets a speaking rate close to the take's average (chars weighted,
punctuation counted as pause time), with a bonus for longer silences.

usage:  tools/voice-split.py CLIPS.json RAW_DIR PREFIX OUT_DIR [--only 0,1,2] [--lufs -18]
needs:  numpy, soundfile, and an ffmpeg binary (env FFMPEG, default 'ffmpeg')
prints: per take, the silence used at each cut and the min/max speaking rate (spread < 1.35 is healthy;
        a one-sentence mis-cut shows as an adjacent fast/slow pair).
"""
import argparse, functools, json, os, re, subprocess, sys
import numpy as np, soundfile as sf

FF = os.environ.get('FFMPEG', 'ffmpeg')
sys.setrecursionlimit(10000)


def weight(t, kp=3.0):
    ch = len(re.sub(r'[\s«»"]', '', t))
    return ch + kp * len(re.findall(r'[.!؟?:؛…]', t)) + kp * 0.5 * len(re.findall(r'[،,]', t))


def min_sil_cs():
    """کوتاه‌ترین سکوت قابل‌قبول برای برش (سانتی‌ثانیه). بعضی صداها مکث بندها را کوتاه می‌خوانند."""
    return max(1, int(round(float(os.environ.get('MIN_SIL', '0.18')) * 100)))


def cuts_for(wav, texts):
    a, sr = sf.read(wav)
    if a.ndim > 1: a = a.mean(1)
    h = int(sr * 0.01); n = len(a) // h
    db = 20 * np.log10(np.sqrt((a[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9)
    sil = db < np.percentile(db, 90) - 35
    runs, s = [], None
    for k, v in enumerate(sil):
        if v and s is None: s = k
        if not v and s is not None: runs.append((s, k)); s = None
    if s is not None: runs.append((s, n))
    start = runs[0][1] if runs and runs[0][0] == 0 else 0
    end = runs[-1][0] if runs and runs[-1][1] == n else n
    inner = [(s, e) for s, e in runs if s > start and e < end and e - s >= min_sil_cs()]
    w = np.array([weight(t) for t in texts]); N = len(w)
    L = np.array([(e - s) / 100 for s, e in inner]); P = np.array([(s + e) / 2 for s, e in inner]); M = len(inner)
    r0 = (end - start) / 100 / w.sum()

    @functools.lru_cache(None)
    def f(j, m):
        pos = start if m < 0 else P[m]
        if j == N - 1:
            d = (end - pos) / 100
            return (-abs(np.log(max(d, 1e-3) / (r0 * w[j]))) * 10, ())
        best = (-1e9, ())
        for m2 in range(m + 1, M):
            d = (P[m2] - pos) / 100
            if d < 0.4 * r0 * w[j]: continue
            if d > 2.2 * r0 * w[j]: break
            v, path = f(j + 1, m2)
            v += -abs(np.log(d / (r0 * w[j]))) * 10 + 2.0 * L[m2]
            if v > best[0]: best = (v, (m2,) + path)
        return best

    _, path = f(0, -1)
    if len(path) != N - 1:
        raise SystemExit(f'{wav}: could not place {N - 1} cuts (found {len(path)})')
    bounds = [start] + [P[m] for m in path] + [end]
    rates = [(bounds[j + 1] - bounds[j]) / 100 / w[j] for j in range(N)]
    return [(bounds[j] / 100, bounds[j + 1] / 100) for j in range(N)], [L[m] for m in path], rates, (end - start) / 100


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('clips'); ap.add_argument('raw'); ap.add_argument('prefix'); ap.add_argument('out')
    ap.add_argument('--only', default=''); ap.add_argument('--lufs', type=float, default=-18)
    ap.add_argument('--dry', action='store_true')
    o = ap.parse_args()
    clips = json.load(open(o.clips)); os.makedirs(o.out, exist_ok=True)
    only = {int(x) for x in o.only.split(',') if x != ''}
    trim = ('silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12,areverse,'
            'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.25,areverse,afade=t=in:d=0.02')
    bad = 0
    for i, c in enumerate(clips):
        if only and i not in only: continue
        wav = os.path.join(o.raw, f'{o.prefix}{i}.wav')
        texts = c['text'].split('\n\n'); assert len(texts) == len(c['keys']), (i, len(texts), len(c['keys']))
        segs, sils, rates, dur = cuts_for(wav, texts)
        spread = max(rates) / min(rates)
        rate_all = dur / sum(weight(t) for t in texts)
        flag = '' if spread < 1.35 and 0.06 < rate_all < 0.16 else '  <-- CHECK'
        bad += bool(flag)
        print(f'{o.prefix}{i}: {len(texts)} items, {dur:.0f}s, rate {rate_all:.3f}, '
              f'cut silences {min(sils) if sils else 0:.2f}..{max(sils) if sils else 0:.2f}s, spread {spread:.2f}{flag}')
        if o.dry: continue
        r = subprocess.run([FF, '-hide_banner', '-i', wav, '-af', f'loudnorm=I={o.lufs}:TP=-2:LRA=11:print_format=json',
                            '-f', 'null', '-'], capture_output=True, text=True).stderr
        j = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
        norm = (f"loudnorm=I={o.lufs}:TP=-2:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
                f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
        tmp = wav[:-4] + '-n.wav'
        subprocess.run([FF, '-y', '-loglevel', 'error', '-i', wav, '-af', norm, '-ar', '24000', '-ac', '1', tmp], check=True)
        for j, (k, (a, b)) in enumerate(zip(c['keys'], segs)):
            last = j == len(segs) - 1  # the last item runs to the end of the take (its tail fades below the silence gate)
            subprocess.run([FF, '-y', '-loglevel', 'error', '-ss', f'{a:.2f}'] + ([] if last else ['-to', f'{b:.2f}']) + ['-i', tmp, '-af', trim,
                            '-ar', '24000', '-ac', '1', '-b:a', '40k', '-map_metadata', '-1',
                            os.path.join(o.out, k + '.mp3')], check=True)
    if bad: print(f'{bad} take(s) need a look')


if __name__ == '__main__':
    main()
