#!/usr/bin/env python3
"""Flag possible negation reversals in a qa-asr.py report for manual listening.

Recognition mistakes are common; a flag is not proof that the narration is wrong.
Usage: python tools/math-film/audit-asr-negation.py --report .cache/chapter1-asr-current.json
"""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def suspicious(change):
    """Find Persian not/positive reversals, including joined and split forms."""
    expected = change.get('expected', '').replace('\u200c', ' ').strip()
    recognized = change.get('recognized', '').replace('\u200c', ' ').strip()
    pairs = {('نمی', 'می'), ('می', 'نمی'), ('نیست', 'است'), ('است', 'نیست'),
             ('نه', ''), ('', 'نه'), ('ندارد', 'دارد'), ('دارد', 'ندارد'),
             ('ندارند', 'دارند'), ('دارند', 'ندارند')}
    return (expected, recognized) in pairs


def was_confirmed(row, confirmation, audio_sha256):
    """Only suppress the exact recognized span on the exact reviewed audio."""
    time = row.get('seconds')
    old_time = confirmation.get('seconds')
    return (all(row.get(k) == confirmation.get(k) for k in ('film', 'scene', 'expected', 'recognized'))
            and time is not None and old_time is not None and abs(time - old_time) <= .5
            and audio_sha256 == confirmation.get('audio_sha256'))


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--report', required=True)
    ap.add_argument('--reviews', help='Optional JSON confirmations tied to exact audio hashes')
    args = ap.parse_args()
    report = json.load(open(args.report, encoding='utf8'))
    found = [{'film': s['film'], 'scene': s['scene'], 'seconds': c.get('at'),
              'expected': c['expected'], 'recognized': c['recognized']}
             for s in report['scenes'] for c in s['changes'] if suspicious(c)]
    confirmations = json.loads(Path(args.reviews).read_text(encoding='utf8'))['confirmed'] if args.reviews else []
    pending, confirmed = [], []
    for row in found:
        path = ROOT / 'games/math-film' / row['film'] / 'a' / (row['scene'] + '.mp3')
        digest = hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None
        if digest and any(was_confirmed(row, c, digest) for c in confirmations):
            confirmed.append(row)
        else:
            pending.append(row)
    print(json.dumps({'warning': 'Recognition is approximate; listen before making changes.',
                      'confirmed_snippets': confirmed, 'review': pending}, ensure_ascii=False, indent=2))
    if pending:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
