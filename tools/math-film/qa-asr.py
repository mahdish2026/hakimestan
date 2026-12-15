#!/usr/bin/env python3
"""Approximate offline ASR audit; NOT a substitute for listening or AV review.

Requires vosk, imageio-ffmpeg and a Persian Vosk model. Example:
  python tools/math-film/qa-asr.py --model /path/to/model --output .cache/chapter1-asr.json
Use `--film taqaron` to audit chapter four without adding it to the default chapter-one sweep.
The model is external and is not distributed with the project; ASR is not human review.
"""
import argparse
import difflib
import json
import re
import subprocess
import unicodedata
from pathlib import Path

from vosk import Model, KaldiRecognizer, SetLogLevel
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[2]
IDS = ['morakab', 'morakab27', 'morakab28', 'morakab29', 'olgo30', 'olgo32', 'olgo34', 'morur135', 'morur137']
OPTIONAL_IDS = ['taqaron']  # Run explicitly with --film; keep the default chapter-one sweep unchanged.

def tokens(text):
    """Normalized tokens and character positions in the original sentence."""
    chars, positions = [], []
    for i, char in enumerate(text):
        for c in unicodedata.normalize('NFKC', char.translate(str.maketrans({'ي': 'ی', 'ك': 'ک', '\u200c': ' ' } ))):
            if unicodedata.category(c).startswith('M'):
                continue
            chars.append(c if c.isalnum() else ' ')
            positions.append(i)
    normalized = ''.join(chars)
    return [(m.group(), positions[m.start()]) for m in re.finditer(r'[^\W_]+', normalized, re.UNICODE)]

def words(text):
    return [word for word, _ in tokens(text)]

def recognize(model, ffmpeg, path):
    p = subprocess.Popen([ffmpeg, '-v', 'error', '-i', str(path), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'], stdout=subprocess.PIPE)
    rec = KaldiRecognizer(model, 16000)
    rec.SetWords(True)
    result = []
    while True:
        chunk = p.stdout.read(8000)
        if not chunk:
            break
        if rec.AcceptWaveform(chunk):
            result.append(json.loads(rec.Result()))
    result.append(json.loads(rec.FinalResult()))
    if p.wait() != 0:
        raise RuntimeError(f'ffmpeg failed: {path}')
    return [w for part in result for w in part.get('result', [])]

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--model', required=True)
    ap.add_argument('--output', required=True)
    ap.add_argument('--film', choices=IDS + OPTIONAL_IDS + ['yadavari', 'miliard'], help='limit the audit to one film')
    ap.add_argument('--scene', help='limit the audit to one scene ID')
    args = ap.parse_args()
    SetLogLevel(-1)
    model = Model(args.model)
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    reports = []
    for film in IDS + OPTIONAL_IDS + ['yadavari', 'miliard']:
        if not args.film and film in OPTIONAL_IDS + ['miliard']:
            continue
        if args.film and film != args.film:
            continue
        directory = ROOT / 'games/math-film' / film
        source = (directory / 'data.js').read_text(encoding='utf8')
        data = json.loads(source.split('MATHFILM.data(', 1)[1].rsplit(');', 1)[0])
        for scene, tl in zip(data['scenes'], data['timeline']):
            if args.scene and scene['id'] != args.scene:
                continue
            if film == 'yadavari' and not args.film and scene['id'] not in ('s10', 's12'):
                continue
            found = recognize(model, ffmpeg, directory / 'a' / (scene['id'] + '.mp3'))
            # Keep Vosk's original timestamp attached even when token normalization splits a word.
            actual = [(token, w['start'], w['end']) for w in found for token in words(w['word'])]
            expected = []
            for i, beat in enumerate(b for b in scene['beats'] if 's' in b):
                expected.extend((token, i, offset) for token, offset in tokens(beat['s']))
            match = difflib.SequenceMatcher(None, [x[0] for x in expected], [x[0] for x in actual], autojunk=False)
            changes = []
            for tag, i1, i2, j1, j2 in match.get_opcodes():
                if tag != 'equal':
                    changes.append({'kind': tag, 'expected': ' '.join(x[0] for x in expected[i1:i2]),
                                    'recognized': ' '.join(x[0] for x in actual[j1:j2]),
                                    'at': round(actual[j1][1], 2) if j1 < len(actual) else None})
            # First/last matched word of each beat, compared with its declared cue interval.
            ranges = [[] for _ in tl['cues']]
            for block in match.get_matching_blocks():
                for k in range(block.size):
                    beat = expected[block.a + k][1]
                    ranges[beat].append((expected[block.a + k][2], *actual[block.b + k]))
            beat_times = []
            for i, found_words in enumerate(ranges):
                beat_times.append({'cue': tl['cues'][i], 'end': tl['ends'][i],
                    'first_match': round(found_words[0][2], 2) if found_words else None,
                    'last_match': round(found_words[-1][3], 2) if found_words else None,
                    'matched_words': len(found_words),
                    'anchors': [[item[0], round(item[2], 2), round(item[3], 2)] for item in found_words]})
            timing_warnings = []
            for i, beat in enumerate(beat_times):
                if beat['first_match'] is None:
                    timing_warnings.append(f'beat {i}: no ASR match')
                elif beat['first_match'] - beat['cue'] > 3:
                    timing_warnings.append(f'beat {i}: first matched word more than 3s after cue')
                elif beat['last_match'] > beat['end'] + 1:
                    timing_warnings.append(f'beat {i}: matched word more than 1s after end')
            for change in changes:
                if change['kind'] == 'insert' and change['at'] is not None and change['at'] < 4 and len(change['recognized'].split()) >= 5:
                    timing_warnings.append('possible unexpected speech at start')
                    break
            report = {'film': film, 'scene': scene['id'], 'ratio': round(match.ratio(), 3),
                      'expected_words': len(expected), 'recognized_words': len(actual),
                      'beat_times': beat_times, 'timing_warnings': timing_warnings, 'changes': changes}
            reports.append(report)
            print(f"{film}/{scene['id']}: similarity {report['ratio']:.3f}, mismatched spans {len(changes)}, timing warnings {len(timing_warnings)}", flush=True)
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps({'warning': 'Approximate ASR only; manually verify all discrepancies and AV timing.', 'scenes': reports}, ensure_ascii=False, indent=2) + '\n', encoding='utf8')

if __name__ == '__main__':
    main()
