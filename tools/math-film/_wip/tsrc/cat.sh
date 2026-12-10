#!/bin/sh
cd "$(dirname "$0")" && cat h.js h2.js s1.js s2.js s3.js s4.js > ../../../../games/math-film/tafriq/anim.js && node --check ../../../../games/math-film/tafriq/anim.js && echo OK
