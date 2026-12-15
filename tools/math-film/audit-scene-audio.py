#!/usr/bin/env python3
"""Check nine chapter-one films for undecodable audio and long internal silence.

Requires ffmpeg (or --ffmpeg to point at its binary). A clean report does not
prove the words, voice, pronunciation or audiovisual alignment are correct.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
IDS = ('morakab', 'morakab27', 'morakab28', 'morakab29', 'olgo30', 'olgo32', 'olgo34', 'morur135', 'morur137')


def internal_overlaps(silences, cues, ends, minimum=2.0):
    """Report silence overlapping a single declared speech interval by >= minimum."""
    issues = []
    for start, stop in silences:
        for index, (cue, end) in enumerate(zip(cues, ends)):
            overlap = min(stop, end) - max(start, cue)
            if overlap >= minimum:
                issues.append({'beat': index, 'start': round(start, 2), 'end': round(stop, 2),
                               'overlap': round(overlap, 2)})
    return issues


def audit(item, ffmpeg, threshold):
    film, tl = item
    path = ROOT / 'games/math-film' / film / 'a' / (tl['id'] + '.mp3')
    proc = subprocess.run([ffmpeg, '-hide_banner', '-nostats', '-i', str(path),
                           '-af', f'silencedetect=noise=-45dB:d={threshold}', '-f', 'null', '-'],
                          capture_output=True, text=True)
    if proc.returncode:
        return {'film': film, 'scene': tl['id'], 'error': 'audio decode failed'}
    start, silences = None, []
    for line in proc.stderr.splitlines():
        a = re.search(r'silence_start: ([\d.]+)', line)
        b = re.search(r'silence_end: ([\d.]+)', line)
        if a:
            start = float(a.group(1))
        if b and start is not None:
            silences.append((start, float(b.group(1))))
            start = None
    # If ffmpeg stops in silence without an end event, treat it as ending at
    # the declared audio duration, rather than discarding it.
    if start is not None:
        silences.append((start, tl['adur']))
    issues = internal_overlaps(silences, tl['cues'], tl['ends'], threshold)
    return {'film': film, 'scene': tl['id'], 'silences': issues}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--ffmpeg', default='ffmpeg')
    ap.add_argument('--threshold', type=float, default=2.0)
    args = ap.parse_args()
    if args.threshold <= 0:
        ap.error('--threshold must be positive')
    items = []
    for film in IDS:
        source = (ROOT / 'games/math-film' / film / 'data.js').read_text(encoding='utf8')
        data = json.loads(source.split('MATHFILM.data(', 1)[1].rsplit(');', 1)[0])
        items.extend((film, timeline) for timeline in data['timeline'])
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda item: audit(item, args.ffmpeg, args.threshold), items))
    flags = [x for x in results if x.get('error') or x.get('silences')]
    print(json.dumps({'scenes': len(results), 'flagged': flags,
                      'warning': 'Silence detection does not verify speech content, voice or AV synchronization.'},
                     ensure_ascii=False, indent=2))
    if flags:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
