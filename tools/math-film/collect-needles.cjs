/* Collect animation cue phrases in the browser for approximate ASR timing audits.
   Serve the repository on localhost:8000 and set CHROME_PATH; optional BASE_URL and OUTPUT.
   Optional positional film IDs limit the run, e.g. `node tools/math-film/collect-needles.cjs taqaron`. */
'use strict';
const fs = require('node:fs');
const pup = require('puppeteer-core');
const defaultIds = ['yadavari', 'miliard', 'morakab', 'morakab27', 'morakab28', 'morakab29', 'olgo30', 'olgo32', 'olgo34', 'morur135', 'morur137'];
const knownIds = new Set([...defaultIds, 'taqaron']);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : defaultIds;
if (ids.some(id => !knownIds.has(id)) || new Set(ids).size !== ids.length) throw Error(`Unknown or duplicate film ID: ${ids.join(', ')}`);
const base = process.env.BASE_URL || 'http://localhost:8000/';
(async () => {
  if (!process.env.CHROME_PATH) throw Error('Set CHROME_PATH to a Chromium executable');
  const browser = await pup.launch({executablePath: process.env.CHROME_PATH, args: ['--no-sandbox', '--disable-gpu']});
  const all = [];
  try {
    for (const film of ids) {
      const page = await browser.newPage();
      try {
        await page.setBypassServiceWorker(true);
        await page.goto(`${base}games/math-film-${film}.html`, {waitUntil: 'domcontentloaded'});
        await page.waitForFunction(() => window.MATHFILM?._debug && window.MATHFILM_KIT);
        await page.evaluate(() => {
          window.__filmNeedles = [];
          window.__missingFilmNeedles = [];
          const original = MATHFILM_KIT.when;
          MATHFILM_KIT.when = function (cx, beat, needle, off) {
            const text = cx.scene.beats.filter(b => 's' in b)[beat]?.s || '';
            if (!text.includes(needle)) {
              window.__missingFilmNeedles.push({scene: cx.scene.id, beat, needle});
            }
            const fraction = original(cx, beat, needle, off);
            window.__filmNeedles.push({scene: cx.scene.id, beat, needle});
            return fraction;
          };
        });
        const count = await page.evaluate(() => MATHFILM._debug.scenes.length);
        for (let i = 1; i < count; i++) {
          await page.evaluate(index => MATHFILM._debug.at(index, 0.6), i);
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
        }
        const missing = await page.evaluate(() => window.__missingFilmNeedles);
        if (missing.length) throw Error(`${film}: missing animation cues: ${JSON.stringify(missing)}`);
        all.push(...(await page.evaluate(() => window.__filmNeedles)).map(v => ({film, ...v})));
      } finally { await page.close(); }
    }
    const defaultOutput = ids.length === 1 ? `.cache/${ids[0]}-needles.json` : '.cache/chapter1-needles.json';
    const output = process.env.OUTPUT || defaultOutput;
    fs.mkdirSync(require('node:path').dirname(output), {recursive: true});
    fs.writeFileSync(output, JSON.stringify(all, null, 2) + '\n');
    console.log(`Collected ${all.length} phrase calls into ${output}; not an AV review.`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
