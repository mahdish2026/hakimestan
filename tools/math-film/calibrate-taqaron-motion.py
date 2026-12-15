#!/usr/bin/env python3
"""Create conservative, approximate Vosk timing anchors for taqaron.

Inputs are a `qa-asr.py` report and runtime-collected needles from
`collect-needles.cjs taqaron`. This never changes audio or text and does not
certify listening, pronunciation, visual quality, or AV synchronization.
"""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_OUTPUT = ROOT / 'tools/math-film/review/chapter4-taqaron-motion-calibration.json'
MIN_SIMILARITY = 0.82
MAX_SHIFT_SECONDS = 5.0
FLAG_TOLERANCE_SECONDS = 1.5


def load_data_js(path):
    source = path.read_text(encoding='utf8')
    return json.loads(source.split('MATHFILM.data(', 1)[1].rsplit(');', 1)[0])


def classify(cue, end, fraction, offset, anchors):
    """Compare a planned cue with exact or neighboring approximate ASR words."""
    planned = cue + fraction * (end - cue)
    exact = next((anchor for anchor in anchors if anchor[0] == offset), None)
    if exact:
        delta = planned - exact[1]
        return 'matched', round(delta, 3), abs(delta) > FLAG_TOLERANCE_SECONDS, [exact[1], exact[2]]
    before = [anchor for anchor in anchors if anchor[0] < offset]
    after = [anchor for anchor in anchors if anchor[0] > offset]
    if not before or not after:
        return 'unresolved', None, False, None
    lo, hi = before[-1][1], after[0][1]
    bounded = lo - 0.5 <= planned <= hi + 0.5
    return 'bounded', [round(lo, 2), round(hi, 2)], not bounded, [round(lo, 2), round(hi, 2)]


def audit_needles(data, report_by_scene, needles, motion_times):
    scene_by_id = {scene['id']: scene for scene in data['scenes']}
    timeline_by_id = {item['id']: item for item in data['timeline']}
    counts = Counter()
    review = []
    for item in needles:
        scene_id, beat, needle = item['scene'], item['beat'], item['needle']
        scene = scene_by_id[scene_id]
        timeline = timeline_by_id[scene_id]
        asr = report_by_scene[scene_id]
        spoken = [part['s'] for part in scene['beats'] if 's' in part]
        text = spoken[beat]
        offset = text.find(needle)
        if offset < 0:
            raise ValueError(f'Animation phrase is absent from narration: {scene_id}/{beat}: {needle}')
        fraction = motion_times.get(scene_id, {}).get(str(beat), {}).get(needle, offset / max(1, len(text)))
        status, detail, flag, asr_window = classify(
            timeline['cues'][beat], timeline['ends'][beat], fraction, offset,
            asr['beat_times'][beat].get('anchors', []))
        counts[status] += 1
        counts['flags'] += int(flag)
        if flag or status == 'unresolved':
            planned = timeline['cues'][beat] + fraction * (timeline['ends'][beat] - timeline['cues'][beat])
            review.append({
                'scene': scene_id,
                'beat': beat,
                'phrase': needle,
                'status': status,
                'flag': flag,
                'animationCueSeconds': round(planned, 2),
                'asrEvidenceSeconds': asr_window,
                'asrDeltaSeconds': detail if status == 'matched' else None,
                'asrSimilarity': asr['ratio'],
                'reason': ('Exact word start differs from the animation estimate by more than 1.5 seconds.'
                           if status == 'matched' else
                           'The estimate falls outside the neighboring ASR word window.'
                           if status == 'bounded' and flag else
                           'No exact or two-sided ASR timing evidence; keep this cue approximate.'
                           if status == 'unresolved' else '')
            })
    return {'matched': counts['matched'], 'bounded': counts['bounded'],
            'unresolved': counts['unresolved'], 'flags': counts['flags']}, review


def calibrate(data, report, raw_needles, output_path):
    report_by_scene = {}
    for row in report.get('scenes', []):
        if row.get('film') == 'taqaron':
            if row['scene'] in report_by_scene:
                raise ValueError(f'Duplicate ASR report for taqaron/{row["scene"]}')
            report_by_scene[row['scene']] = row
    scene_by_id = {scene['id']: scene for scene in data['scenes']}
    timeline_by_id = {item['id']: item for item in data['timeline']}
    if set(report_by_scene) != set(scene_by_id):
        raise ValueError('ASR report must contain exactly the current 26 taqaron scenes')

    audio_info = {}
    for scene_id in scene_by_id:
        audio_path = ROOT / 'games/math-film/taqaron/a' / f'{scene_id}.mp3'
        if not audio_path.is_file():
            raise FileNotFoundError(audio_path)
        audio_info[scene_id] = {
            'sha256': hashlib.sha256(audio_path.read_bytes()).hexdigest(),
            'asrSimilarity': report_by_scene[scene_id]['ratio']
        }

    # Refuse to silently reuse anchors after any source audio has changed.
    previous = json.loads(output_path.read_text(encoding='utf8')) if output_path.exists() else None
    if previous:
        old_hashes = {key: value['sha256'] for key, value in previous.get('sceneAudio', {}).items()}
        new_hashes = {key: value['sha256'] for key, value in audio_info.items()}
        if old_hashes and old_hashes != new_hashes:
            changed = sorted(key for key in set(old_hashes) | set(new_hashes)
                             if old_hashes.get(key) != new_hashes.get(key))
            raise ValueError('Audio changed since the saved calibration; rerun review explicitly: ' + ', '.join(changed))

    unique = {}
    for item in raw_needles:
        if item.get('film') != 'taqaron':
            continue
        key = (item['scene'], int(item['beat']), item['needle'])
        unique.setdefault(key, {'film': 'taqaron', 'scene': key[0], 'beat': key[1], 'needle': key[2]})
    needles = [unique[key] for key in sorted(unique)]
    if not needles:
        raise ValueError('No runtime-collected taqaron animation phrases were provided')
    for item in needles:
        if item['scene'] not in scene_by_id or item['scene'] not in report_by_scene:
            raise ValueError(f'Unknown scene in collected phrase: {item}')
        if item['beat'] < 0 or item['beat'] >= len(report_by_scene[item['scene']]['beat_times']):
            raise ValueError(f'Out-of-range spoken beat in collected phrase: {item}')

    old_map = previous.get('motionTimes', {}) if previous else {}
    new_map = {}
    skipped = Counter()
    for item in needles:
        scene_id, beat, phrase = item['scene'], item['beat'], item['needle']
        scene = scene_by_id[scene_id]
        timeline = timeline_by_id[scene_id]
        asr = report_by_scene[scene_id]
        text = [part['s'] for part in scene['beats'] if 's' in part][beat]
        offset = text.find(phrase)
        if offset < 0:
            raise ValueError(f'Animation phrase is absent from narration: {scene_id}/{beat}: {phrase}')
        if phrase in scene.get('motionTimes', {}).get(str(beat), {}):
            skipped['existingSceneAnchor'] += 1
            continue
        if phrase in old_map.get(scene_id, {}).get(str(beat), {}):
            skipped['retainedCalibration'] += 1
            continue
        if asr['ratio'] < MIN_SIMILARITY:
            skipped['belowSimilarityThreshold'] += 1
            continue
        exact = [anchor for anchor in asr['beat_times'][beat].get('anchors', []) if anchor[0] == offset]
        if not exact:
            skipped['noExactWordStart'] += 1
            continue
        cue, end = timeline['cues'][beat], timeline['ends'][beat]
        actual = exact[0][1]
        fallback = cue + offset / max(1, len(text)) * (end - cue)
        if end <= cue or not cue <= actual <= end:
            skipped['outsideDeclaredBeat'] += 1
            continue
        if abs(actual - fallback) > MAX_SHIFT_SECONDS:
            skipped['moreThanFiveSecondsFromFallback'] += 1
            continue
        fraction = round((actual - cue) / (end - cue), 5)
        new_map.setdefault(scene_id, {}).setdefault(str(beat), {})[phrase] = fraction

    merged_map = json.loads(json.dumps(old_map, ensure_ascii=False))
    for scene_id, beats in new_map.items():
        for beat, phrases in beats.items():
            merged_map.setdefault(scene_id, {}).setdefault(beat, {}).update(phrases)

    # Evaluate the current version before applying this run, then the proposed one.
    existing_map = {scene_id: scene.get('motionTimes', {}) for scene_id, scene in scene_by_id.items()}
    before_counts, _ = audit_needles(data, report_by_scene, needles, existing_map)
    after_map = {scene_id: json.loads(json.dumps(scene.get('motionTimes', {}), ensure_ascii=False))
                 for scene_id, scene in scene_by_id.items()}
    for scene_id, beats in merged_map.items():
        for beat, phrases in beats.items():
            after_map.setdefault(scene_id, {}).setdefault(beat, {}).update(phrases)
    after_counts, review = audit_needles(data, report_by_scene, needles, after_map)

    scene_anchor_keys = {
        (scene['id'], str(beat), phrase)
        for scene in scene_by_id.values()
        for beat, phrases in scene.get('motionTimes', {}).items()
        for phrase in phrases
    }
    calibration_keys = {
        (scene_id, str(beat), phrase)
        for scene_id, beats in old_map.items()
        for beat, phrases in beats.items()
        for phrase in phrases
    }
    manual_anchor_count = len(scene_anchor_keys - calibration_keys)
    initial = previous.get('summary', {}).get('initialAuditBefore', before_counts) if previous else before_counts
    initial_raw = previous.get('summary', {}).get('initialRawRuntimeCalls', len(raw_needles)) if previous else len(raw_needles)
    initial_unique = previous.get('summary', {}).get('initialUniqueRuntimePhrases', len(needles)) if previous else len(needles)
    initial_calibration_anchors = (previous.get('summary', {}).get('initialCalibrationAnchorCount',
                                  previous.get('summary', {}).get('totalCalibrationAnchors', 0))
                                   if previous else sum(len(phrases) for beats in new_map.values() for phrases in beats.values()))
    summary = {
        'sceneCount': len(scene_by_id),
        'rawRuntimeCalls': len(raw_needles),
        'uniqueRuntimePhrases': len(needles),
        'initialRawRuntimeCalls': initial_raw,
        'initialUniqueRuntimePhrases': initial_unique,
        'initialAuditBefore': initial,
        'currentAuditBefore': before_counts,
        'auditWithCalibration': after_counts,
        'addedAnchorsThisRun': sum(len(phrases) for beats in new_map.values() for phrases in beats.values()),
        'initialCalibrationAnchorCount': initial_calibration_anchors,
        'totalCalibrationAnchors': sum(len(phrases) for beats in merged_map.values() for phrases in beats.values()),
        'scenesWithCalibration': len(merged_map),
        'retainedPreExistingSceneAnchors': manual_anchor_count,
        'skipped': dict(sorted(skipped.items())),
        'asrSimilarityRange': [min(row['ratio'] for row in report_by_scene.values()),
                               max(row['ratio'] for row in report_by_scene.values())],
        'humanReviewCueCount': len(review)
    }
    result = {
        'warning': ('Approximate offline Vosk word-start anchors only. This is not human listening, '
                    'pronunciation approval, a visual review, or AV synchronization certification.'),
        'source': {
            'audioDirectory': 'games/math-film/taqaron/a',
            'animationNeedles': 'Runtime-collected K.when phrases from games/math-film/taqaron/anim.js',
            'asrReport': 'qa-asr.py output; exact normalized word-start anchors only',
            'similarityThreshold': MIN_SIMILARITY,
            'maximumShiftFromCharacterRatioSeconds': MAX_SHIFT_SECONDS,
            'fractionDigits': 5,
            'preExistingAnchorsArePreserved': True
        },
        'summary': summary,
        'sceneAudio': audio_info,
        'motionTimes': merged_map,
        'humanReviewCues': review
    }
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--report', required=True, help='JSON from qa-asr.py --film taqaron')
    parser.add_argument('--needles', required=True, help='runtime output from collect-needles.cjs taqaron')
    parser.add_argument('--output', default=str(DEFAULT_OUTPUT))
    args = parser.parse_args()
    data = load_data_js(ROOT / 'games/math-film/taqaron/data.js')
    report = json.loads(Path(args.report).read_text(encoding='utf8'))
    raw_needles = json.loads(Path(args.needles).read_text(encoding='utf8'))
    result = calibrate(data, report, raw_needles, Path(args.output))
    print(json.dumps({'summary': result['summary'], 'humanReviewCues': result['humanReviewCues'],
                      'warning': result['warning']}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
