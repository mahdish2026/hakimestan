const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
// All fourteen stations (including the former eye, ear, pulley and incline apps) share the lab guide,
// so one user-initiated read-aloud control on Hakim's guide message covers every station.
const html = fs.readFileSync(path.join(root, 'games/lab2d.html'), 'utf8');
const controls = html.match(/<button\b[^>]*data-hk-read-aloud="#[^"]+"[^>]*>[\s\S]*?<\/button>/g) || [];
assert.equal(controls.length, 1, 'lab2d: expected one user-initiated read-aloud control');
assert.match(controls[0], /data-hk-read-aloud="#lab-guide-message"/, "lab2d: control should read Hakim's current guide message");
assert.match(controls[0], /aria-controls="lab-guide-message"/);
assert.match(controls[0], /aria-pressed="false"/);
assert.match(controls[0], /aria-label="[^"]*صدای حکیم"/);
assert.match(controls[0], /\shidden(?:\s|>)/, 'lab2d: the control stays hidden unless the current message has a prepared clip');
assert.match(html, /id="lab-guide-message"/, 'lab2d: narration source must exist');
assert.match(html, /<script src="\.\.\/js\/hakim-read-aloud\.js" defer><\/script>/);
assert.match(html, /HakimReadAloud\.refresh\(\)/, 'lab2d: the guide is rebuilt per station, so controls must be re-bound');
assert.match(html, /hk-read-aloud\[hidden\][^}]*display:none/, 'lab2d: hidden controls must stay hidden');

console.log('Lab 2D narration: accessible, user-triggered read-aloud control (prepared clips only, no browser TTS) is wired into the shared lab guide.');
assert.doesNotMatch(html, /speechSynthesis|SpeechSynthesisUtterance/, 'lab2d: browser speech synthesis reads Persian as Arabic and must not be used');
