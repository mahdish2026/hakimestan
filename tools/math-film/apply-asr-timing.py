#!/usr/bin/env python3
"""Apply high-confidence exact-word ASR timing anchors to draft animations.

Inputs: qa-asr.py's JSON report and a browser-collected JSON array of
{film, scene, beat, needle} records. This is approximate machine alignment,
not evidence of listening or final AV review. Only exact matched starts inside
a beat, within five seconds of the former estimate, are used. Existing timing
anchors are preserved and are never silently overwritten.
"""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DRAFTS = {'morakab': 'morakab-25-26', 'morakab27': 'morakab-27', 'morakab28': 'morakab-28',
          'morakab29': 'morakab-29', 'olgo30': 'olgo30', 'olgo32': 'olgo32',
          'olgo34': 'olgo34', 'morur135': 'morur135', 'morur137': 'morur137'}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--report', required=True)
    ap.add_argument('--needles', required=True)
    args = ap.parse_args()
    report = json.loads(Path(args.report).read_text(encoding='utf8'))
    needles = json.loads(Path(args.needles).read_text(encoding='utf8'))
    indexed = {(r['film'], r['scene']): r for r in report['scenes']}
    count = 0
    for film, draft_name in DRAFTS.items():
        path = ROOT / 'games/math-film' / film / 'data.js'
        source = path.read_text(encoding='utf8')
        pre, suffix = source.split('MATHFILM.data(', 1)
        data = json.loads(suffix.rsplit(');', 1)[0])
        by_id = {s['id']: (s, t) for s, t in zip(data['scenes'], data['timeline'])}
        for needle in needles:
            if needle['film'] != film or needle['scene'] not in by_id:
                continue
            scene, timeline = by_id[needle['scene']]
            asr = indexed.get((film, scene['id']))
            beat = needle['beat']
            if not asr or asr['ratio'] < .82 or beat >= len(timeline['cues']):
                continue
            sentences = [b['s'] for b in scene['beats'] if 's' in b]
            text = sentences[beat]
            offset = text.find(needle['needle'])
            if offset < 0:
                continue
            anchors = [a for a in asr['beat_times'][beat]['anchors'] if a[0] == offset]
            if not anchors:
                continue
            start, end = timeline['cues'][beat], timeline['ends'][beat]
            actual = anchors[0][1]
            old = start + offset / max(1, len(text)) * (end - start)
            if end <= start or not (start <= actual <= end) or abs(actual - old) > 5:
                continue
            frac = round((actual - start) / (end - start), 5)
            # Hand-calibrated anchors (or anchors from a newer report) take precedence.
            timings = scene.setdefault('motionTimes', {}).setdefault(str(beat), {})
            if needle['needle'] not in timings:
                timings[needle['needle']] = frac
                count += 1
        path.write_text(pre + 'MATHFILM.data(' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ');\n', encoding='utf8')
        draft = ROOT / 'tools/math-film/drafts' / (draft_name + '.json')
        d = json.loads(draft.read_text(encoding='utf8'))
        d['scenes'] = data['scenes']
        draft.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
    print(f'Applied {count} approximate exact-word anchors; manual AV review still required.')


if __name__ == '__main__':
    main()
