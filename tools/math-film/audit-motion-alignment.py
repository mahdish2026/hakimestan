#!/usr/bin/env python3
"""Compare animation phrase cues with approximate ASR word timings.

Run qa-asr.py and collect-needles.cjs first. For chapter four:
  python tools/math-film/qa-asr.py --film taqaron --model /path/to/model --output .cache/taqaron-asr.json
  node tools/math-film/collect-needles.cjs taqaron
  python tools/math-film/audit-motion-alignment.py --report .cache/taqaron-asr.json --needles .cache/taqaron-needles.json
This is an approximate review aid, not an AV or publication approval. Missing
recognition is reported rather than silently treated as a match.
"""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FILMS = {'morakab', 'morakab27', 'morakab28', 'morakab29', 'olgo30', 'olgo32', 'olgo34', 'morur135', 'morur137', 'taqaron'}


def assess(cue, end, fraction, offset, anchors, tolerance=1.5):
    """Offsets are character positions in the beat; times are approximate seconds."""
    planned = cue + fraction * (end - cue)
    exact = next((a for a in anchors if a[0] == offset), None)
    if exact:
        return 'matched', round(planned - exact[1], 3), abs(planned - exact[1]) > tolerance
    before = [a for a in anchors if a[0] < offset]
    after = [a for a in anchors if a[0] > offset]
    if not before or not after:
        return 'unresolved', None, False
    lo, hi = before[-1][1], after[0][1]
    return 'bounded', (lo, hi), not (lo - .5 <= planned <= hi + .5)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--report', required=True)
    parser.add_argument('--needles', required=True)
    args = parser.parse_args()
    report = json.loads(Path(args.report).read_text(encoding='utf8'))
    needles = json.loads(Path(args.needles).read_text(encoding='utf8'))
    reports = {(r['film'], r['scene']): r for r in report['scenes']}
    counts = {'matched': 0, 'bounded': 0, 'unresolved': 0, 'flags': 0}
    results, data_cache = [], {}
    unique = sorted({(n['film'], n['scene'], n['beat'], n['needle']) for n in needles if n['film'] in FILMS})
    for film, scene_id, beat, needle in unique:
        if film not in data_cache:
            source = (ROOT / 'games/math-film' / film / 'data.js').read_text(encoding='utf8')
            data_cache[film] = json.loads(source.split('MATHFILM.data(', 1)[1].rsplit(');', 1)[0])
        data = data_cache[film]
        scene = next(s for s in data['scenes'] if s['id'] == scene_id)
        timeline = next(t for t in data['timeline'] if t['id'] == scene_id)
        text = [b['s'] for b in scene['beats'] if 's' in b][beat]
        offset = text.find(needle)
        if offset < 0:
            raise ValueError(f'Unknown phrase {film}/{scene_id}/{beat}: {needle}')
        row = reports.get((film, scene_id))
        if not row or beat >= len(row['beat_times']):
            status, info, flag = 'unresolved', None, False
        else:
            fraction = scene.get('motionTimes', {}).get(str(beat), {}).get(needle, offset / len(text))
            status, info, flag = assess(timeline['cues'][beat], timeline['ends'][beat], fraction, offset,
                                        row['beat_times'][beat].get('anchors', []))
        counts[status] += 1
        counts['flags'] += int(flag)
        if flag or status == 'unresolved':
            results.append({'film': film, 'scene': scene_id, 'beat': beat, 'needle': needle,
                            'status': status, 'detail': info, 'flag': flag})
    print(json.dumps({'counts': counts, 'review': results,
                      'warning': 'Approximate ASR only; listening and AV review remain necessary.'},
                     ensure_ascii=False, indent=2))
    if counts['flags'] or counts['unresolved']:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
