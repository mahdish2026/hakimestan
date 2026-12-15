#!/usr/bin/env python3
"""Offline ASR screening for the chapter-two preview; never a human AV review.

Example: python qa-preview.py --model /path/to/vosk-model --output /tmp/ch2-asr.json
Requires the same optional dependencies as ../qa-asr.py. The model is external.
Word timestamps are approximate and speech-recognition differences are not proof
of narration errors. Inspect the real audio before accepting or changing anchors.
"""
import argparse
import difflib
import importlib.util
import json
from pathlib import Path

import imageio_ffmpeg
from vosk import Model, SetLogLevel

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
spec=importlib.util.spec_from_file_location('film_qa',HERE.parent/'qa-asr.py')
qa=importlib.util.module_from_spec(spec)
spec.loader.exec_module(qa)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--model',required=True)
    parser.add_argument('--output',required=True)
    args=parser.parse_args()
    SetLogLevel(-1)
    model=Model(args.model)
    data=json.loads((HERE/'preview-data.json').read_text(encoding='utf8'))
    results=[]
    for scene in data['scenes']:
        path=ROOT/'games/math-film/kasr40-preview/a'/f"{scene['id']}.mp3"
        recognized=qa.recognize(model,imageio_ffmpeg.get_ffmpeg_exe(),path)
        actual=[(token,w['start'],w['end']) for w in recognized for token in qa.words(w['word'])]
        expected=[]
        for i,beat in enumerate(b for b in scene['beats'] if 's' in b):
            expected.extend((token,i,offset) for token,offset in qa.tokens(beat['s']))
        match=difflib.SequenceMatcher(None,[x[0] for x in expected],[x[0] for x in actual],autojunk=False)
        anchors=[]
        for block in match.get_matching_blocks():
            for k in range(block.size):
                e=expected[block.a+k];a=actual[block.b+k]
                anchors.append([e[1],e[2],round(a[1],2),e[0]])
        row={'id':scene['id'],'ratio':round(match.ratio(),3),'anchors':anchors,
             'recognized':' '.join(x[0] for x in actual)}
        results.append(row)
        print(scene['id'],row['ratio'],'matches',len(anchors),'/',len(expected),flush=True)
    Path(args.output).write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print('Approximate ASR only; listening and AV review remain necessary.')

if __name__=='__main__':
    main()
