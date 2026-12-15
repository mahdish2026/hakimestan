#!/usr/bin/env python3
"""Decode and measure scene audio for current math-film bundles.

This measures PCM signal properties and silence overlap only. It cannot verify
words, pronunciation, voice quality, or audiovisual synchronization.
Example:
  python tools/math-film/audit-film-audio-signal.py --film tarkib95 \
    --ffmpeg /path/to/ffmpeg --output tools/math-film/review/tarkib95-audio-signal.json
"""
import argparse
from array import array
import hashlib
import json
import math
import re
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
FILMS = ('taqaron', 'makhlut66-preview', 'tarkib95')
SAMPLE_RATE = 24_000
FRAME_MS = 20
LOW_LEVEL_DBFS = -45.0
NEAR_FULL_SCALE_SAMPLE_THRESHOLD = 0.999
DEFAULT_SPEECH_SILENCE_SECONDS = 2.0
DURATION_TOLERANCE_SECONDS = 0.2


def load_data(film):
    path = ROOT / 'games/math-film' / film / 'data.js'
    source = path.read_text(encoding='utf8')
    return json.loads(source.split('MATHFILM.data(', 1)[1].rsplit(');', 1)[0])


def decode_float_pcm(path, ffmpeg, sample_rate=SAMPLE_RATE):
    command = [ffmpeg, '-hide_banner', '-v', 'error', '-i', str(path), '-map', '0:a:0',
               '-vn', '-ac', '1', '-ar', str(sample_rate), '-acodec', 'pcm_f32le', '-f', 'f32le', '-']
    process = subprocess.run(command, capture_output=True)
    if process.returncode:
        message = process.stderr.decode('utf8', errors='replace').strip()
        raise RuntimeError(message or 'ffmpeg could not decode the audio')
    if len(process.stdout) % 4:
        raise RuntimeError('ffmpeg returned a partial float32 sample')
    samples = array('f')
    samples.frombytes(process.stdout)
    if sys.byteorder != 'little':
        samples.byteswap()
    if not samples:
        raise RuntimeError('audio decoded to zero samples')
    return samples


def dbfs(value):
    return 20 * math.log10(value) if value > 0 else float('-inf')


def measure_true_peak(path, ffmpeg):
    """Use ffmpeg's EBU-R128 oversampled true-peak meter for a scene."""
    command = [ffmpeg, '-hide_banner', '-nostats', '-loglevel', 'info', '-i', str(path),
               '-map', '0:a:0', '-vn', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-']
    process = subprocess.run(command, capture_output=True, text=True)
    if process.returncode:
        raise RuntimeError(process.stderr.strip() or 'ffmpeg could not measure true peak')
    match = re.search(r'True peak:\s*Peak:\s*(-?(?:\d+(?:\.\d*)?|\.\d+)|-inf)\s*dBFS', process.stderr)
    if not match:
        raise RuntimeError('ffmpeg true-peak summary missing')
    return float(match.group(1)) if match.group(1) != '-inf' else float('-inf')


def low_level_runs(samples, sample_rate=SAMPLE_RATE, frame_ms=FRAME_MS, threshold_dbfs=LOW_LEVEL_DBFS):
    """Return contiguous 20 ms RMS runs below the chosen dBFS threshold."""
    frame_size = max(1, round(sample_rate * frame_ms / 1000))
    limit = 10 ** (threshold_dbfs / 20)
    runs, start = [], None
    for index in range(0, len(samples), frame_size):
        stop = min(index + frame_size, len(samples))
        frame = samples[index:stop]
        rms = math.sqrt(sum(value * value for value in frame) / len(frame))
        if rms <= limit:
            if start is None:
                start = index
        elif start is not None:
            runs.append((start / sample_rate, index / sample_rate))
            start = None
    if start is not None:
        runs.append((start / sample_rate, len(samples) / sample_rate))
    return runs


def silence_overlaps(runs, cues, ends, minimum=DEFAULT_SPEECH_SILENCE_SECONDS):
    issues = []
    for start, stop in runs:
        for beat, (cue, end) in enumerate(zip(cues, ends)):
            overlap = min(stop, end) - max(start, cue)
            if overlap >= minimum:
                issues.append({'beat': beat, 'silenceStartSeconds': round(start, 2),
                               'silenceEndSeconds': round(stop, 2), 'speechOverlapSeconds': round(overlap, 2)})
    return issues


def measure_scene(film, scene, timeline, ffmpeg, speech_silence_seconds=DEFAULT_SPEECH_SILENCE_SECONDS):
    audio_path = ROOT / 'games/math-film' / film / 'a' / f"{scene['id']}.mp3"
    if not audio_path.is_file():
        return {'film': film, 'scene': scene['id'], 'error': f'missing audio: {audio_path.relative_to(ROOT)}'}
    try:
        samples = decode_float_pcm(audio_path, ffmpeg)
        true_peak = measure_true_peak(audio_path, ffmpeg)
    except (OSError, RuntimeError) as error:
        return {'film': film, 'scene': scene['id'], 'error': str(error)}

    peak_index = max(range(len(samples)), key=lambda index: abs(samples[index]))
    peak = abs(samples[peak_index])
    rms = math.sqrt(sum(value * value for value in samples) / len(samples))
    near_full_scale_count = sum(abs(value) >= NEAR_FULL_SCALE_SAMPLE_THRESHOLD for value in samples)
    duration = len(samples) / SAMPLE_RATE
    runs = low_level_runs(samples)
    longest = max(runs, key=lambda run: run[1] - run[0], default=None)
    overlap_flags = silence_overlaps(runs, timeline['cues'], timeline['ends'], speech_silence_seconds)
    max_overlap = max((flag['speechOverlapSeconds'] for flag in silence_overlaps(
        runs, timeline['cues'], timeline['ends'], minimum=0.0)), default=0.0)
    delta = duration - timeline['adur']
    return {
        'film': film,
        'scene': scene['id'],
        'audioPath': audio_path.relative_to(ROOT).as_posix(),
        'audioBytes': audio_path.stat().st_size,
        'audioSha256': hashlib.sha256(audio_path.read_bytes()).hexdigest(),
        'decodedPcm': {'sampleRateHz': SAMPLE_RATE, 'channels': 1, 'durationSeconds': round(duration, 3)},
        'declaredAudioDurationSeconds': timeline['adur'],
        'durationDeltaSeconds': round(delta, 3),
        'samplePeakDbfs': round(dbfs(peak), 2) if peak else None,
        'truePeakDbfs': round(true_peak, 2) if math.isfinite(true_peak) else None,
        'peakSampleSeconds': round(peak_index / SAMPLE_RATE, 4),
        'wholeFileRmsDbfs': round(dbfs(rms), 2) if rms else None,
        'samplesAtOrAbove0_999': near_full_scale_count,
        'lowLevelSilence': {
            'method': f'{FRAME_MS} ms PCM RMS frames at or below {LOW_LEVEL_DBFS:g} dBFS',
            'runCount': len(runs),
            'longestRunSeconds': round(longest[1] - longest[0], 2) if longest else 0.0,
            'longestRunStartEndSeconds': [round(longest[0], 2), round(longest[1], 2)] if longest else None,
            'maxOverlapWithDeclaredSpeechIntervalSeconds': round(max_overlap, 2),
            'speechOverlapFlagsAtOrAboveThreshold': overlap_flags,
            'speechSilenceThresholdSeconds': speech_silence_seconds
        }
    }


def audit(films, ffmpeg, speech_silence_seconds=DEFAULT_SPEECH_SILENCE_SECONDS):
    results = []
    for film in films:
        data = load_data(film)
        scenes = {scene['id']: scene for scene in data['scenes']}
        timelines = {item['id']: item for item in data['timeline']}
        if set(scenes) != set(timelines):
            raise ValueError(f'{film}: scene and timeline IDs differ')
        for scene_id in scenes:
            results.append(measure_scene(film, scenes[scene_id], timelines[scene_id], ffmpeg,
                                         speech_silence_seconds))
    summary = {
        'filmCount': len(films),
        'sceneCount': len(results),
        'decodeErrors': sum('error' in row for row in results),
        'durationMismatches': sum('durationDeltaSeconds' in row and
                                  abs(row['durationDeltaSeconds']) > DURATION_TOLERANCE_SECONDS for row in results),
        'speechSilenceFlags': sum(len(row.get('lowLevelSilence', {}).get('speechOverlapFlagsAtOrAboveThreshold', []))
                                  for row in results),
        'scenesWithSamplesAtOrAbove0_999': sum(row.get('samplesAtOrAbove0_999', 0) > 0 for row in results),
        'scenesWithTruePeakAtOrAbove0dBfs': sum(row.get('truePeakDbfs') is not None and row['truePeakDbfs'] >= 0 for row in results),
        'durationToleranceSeconds': DURATION_TOLERANCE_SECONDS,
        'speechSilenceThresholdSeconds': speech_silence_seconds
    }
    signal_review_cues = [
        {'film': row['film'], 'scene': row['scene'], 'audioPath': row['audioPath'],
         'peakSampleSeconds': row['peakSampleSeconds'], 'samplePeakDbfs': row['samplePeakDbfs'],
         'truePeakDbfs': row.get('truePeakDbfs'), 'samplesAtOrAbove0_999': row['samplesAtOrAbove0_999'],
         'purpose': 'listen for possible audible distortion; decoded sample and true peaks alone do not prove clipping'}
        for row in results if row.get('samplesAtOrAbove0_999', 0) > 0 or
        (row.get('truePeakDbfs') is not None and row['truePeakDbfs'] >= 0)
    ]
    return {
        'warning': ('Decoded-signal diagnostics only; they do not confirm spoken words, pronunciation, '
                    'voice quality, or audiovisual synchronization.'),
        'method': 'ffmpeg decode to mono float32 PCM at 24 kHz; sample peak, EBU-R128 oversampled true peak, whole-file RMS and 20 ms low-level runs',
        'thresholds': {'lowLevelDbfs': LOW_LEVEL_DBFS,
                      'nearFullScaleSampleThreshold': NEAR_FULL_SCALE_SAMPLE_THRESHOLD,
                      'truePeakReviewThresholdDbfs': 0.0},
        'summary': summary,
        'signalReviewCues': signal_review_cues,
        'scenes': results
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--film', action='append', choices=FILMS,
                        help='film to audit (repeatable; default: all supported films)')
    parser.add_argument('--ffmpeg', default='ffmpeg', help='ffmpeg executable or imageio-ffmpeg binary path')
    parser.add_argument('--output', required=True, help='JSON output path')
    parser.add_argument('--speech-silence-threshold', type=float, default=DEFAULT_SPEECH_SILENCE_SECONDS)
    args = parser.parse_args()
    if args.speech_silence_threshold <= 0:
        parser.error('--speech-silence-threshold must be positive')
    films = args.film or FILMS
    report = audit(films, args.ffmpeg, args.speech_silence_threshold)
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    print(json.dumps({'summary': report['summary'], 'warning': report['warning']}, ensure_ascii=False, indent=2))
    if (report['summary']['decodeErrors'] or report['summary']['durationMismatches'] or
            report['summary']['speechSilenceFlags'] or report['summary']['scenesWithSamplesAtOrAbove0_999'] or
            report['summary']['scenesWithTruePeakAtOrAbove0dBfs']):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
