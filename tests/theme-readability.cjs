// Run with: node tests/theme-readability.cjs
// Focused contrast regressions for shared palettes, all Persian-school film cards, and lesson night/paper surfaces.
// Uses authored color tokens and actual dark component surfaces; it deliberately does not
// apply a global text-color rule, since several components are meant to stay paper-colored.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '');
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
let passed = 0;

function rule(source, selector, label = selector) {
  const clean = stripComments(source);
  const pattern = new RegExp('(?:^|\\n)\\s*' + escapeRegExp(selector) + '\\s*\\{([^{}]*)\\}', 'm');
  const match = clean.match(pattern);
  assert.ok(match, `missing CSS rule: ${label}`);
  return match[1];
}

function property(block, name, label = name) {
  const match = block.match(new RegExp('(?:^|[;\\n])\\s*' + escapeRegExp(name) + '\\s*:\\s*([^;]+)', 'i'));
  assert.ok(match, `missing CSS property ${label}`);
  return match[1].trim();
}

function hexProperty(block, name, label = name) {
  const value = property(block, name, label);
  const match = value.match(/#[\da-f]{3}(?:[\da-f]{3})?(?:[\da-f]{2})?/i);
  assert.ok(match, `${label} must be a hex color, got ${value}`);
  return match[0].toLowerCase();
}

function rgb(hex) {
  let value = hex.slice(1);
  if (value.length === 3) value = value.split('').map((ch) => ch + ch).join('');
  assert.equal(value.length, 6, `expected RGB hex, got ${hex}`);
  return [0, 2, 4].map((i) => Number.parseInt(value.slice(i, i + 2), 16));
}

function luminance(hex) {
  const channels = rgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground, background) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

function checkContrast(label, foreground, background, minimum = 4.5) {
  const ratio = contrast(foreground, background);
  assert.ok(ratio >= minimum, `${label}: ${foreground} on ${background} is ${ratio.toFixed(2)}:1 (needs ${minimum}:1)`);
  passed++;
  console.log(`  ✅ ${label}: ${ratio.toFixed(2)}:1`);
}

function check(label, condition) {
  assert.ok(condition, label);
  passed++;
  console.log(`  ✅ ${label}`);
}

function blendOver(foreground, background, alpha) {
  const fg = rgb(foreground), bg = rgb(background);
  return '#' + fg.map((value, index) => Math.round(value * alpha + bg[index] * (1 - alpha)).toString(16).padStart(2, '0')).join('');
}

console.log('1) Shared theme sheets (dark ocean, light sunny, and legacy night → light kashi)');
const themeScript = read('js/hakim-theme.js');
check('legacy night still maps to kashi instead of activating lesson-engine night selectors', /night\s*:\s*'kashi'/.test(themeScript));
for (const file of ['css/lobby.css', 'css/hakim-ui.css']) {
  const css = read(file);
  for (const [selector, label] of [[':root', 'base dark'], ['body[data-theme="ocean"]', 'ocean'], ['body[data-theme="sunny"]', 'sunny']]) {
    const palette = rule(css, selector, `${file} ${selector}`);
    const ink = hexProperty(palette, '--ink', `${file} ${label} ink`);
    const muted = hexProperty(palette, '--muted', `${file} ${label} muted`);
    const background = hexProperty(palette, '--bg', `${file} ${label} background`);
    checkContrast(`${file} ${label} main text`, ink, background);
    checkContrast(`${file} ${label} secondary text`, muted, background);
  }
  const kashi = rule(css, '[data-theme="kashi"]', `${file} kashi palette`);
  checkContrast(`${file} kashi text remains dark on its light surface`, hexProperty(kashi, '--ink'), hexProperty(kashi, '--bg'));
  check('kashi is explicitly light, not a blanket dark-text exception', /color-scheme\s*:\s*light/.test(kashi));
}

console.log('2) Persian/math school page palettes');
for (const file of ['farsi.html', 'math-learning.html']) {
  const css = read(file);
  for (const theme of ['night', 'ocean', 'forest', 'sunny']) {
    const palette = rule(css, `body[data-theme="${theme}"]`, `${file} ${theme} palette`);
    const ink = hexProperty(palette, '--ink', `${file} ${theme} ink`);
    const muted = hexProperty(palette, '--muted', `${file} ${theme} muted`);
    const page = hexProperty(palette, '--page', `${file} ${theme} page`);
    const surface = hexProperty(palette, '--surface', `${file} ${theme} card`);
    checkContrast(`${file} ${theme} main text/page`, ink, page);
    checkContrast(`${file} ${theme} secondary text/page`, muted, page);
    checkContrast(`${file} ${theme} main text/card`, ink, surface);
    checkContrast(`${file} ${theme} secondary text/card`, muted, surface);
  }
}

console.log('2b) All 17 Persian-school film-card accents in light and dark themes');
const schoolCss = read('farsi.html');
const shelfEyebrow = rule(schoolCss, '.film-shelf-eyebrow', 'film-shelf eyebrow contrast token');
check('film-shelf eyebrow blends its teal with theme ink instead of using a low-contrast raw teal',
  /color:\s*color-mix\(in srgb,var\(--teal\) 60%,var\(--ink\)\)/.test(shelfEyebrow));
const schoolRootPalette = rule(schoolCss, ':root');
const rootTeal = hexProperty(schoolRootPalette, '--teal');
for (const theme of ['modern', 'night', 'ocean', 'forest', 'sunny', 'sky', 'candy', 'shad', 'kashi']) {
  const palette = rule(schoolCss, theme === 'modern' ? ':root' : `body[data-theme="${theme}"]`, `${theme} school palette for shelf label`);
  const ink = hexProperty(palette, '--ink');
  const teal = (palette.match(/--teal\s*:\s*(#[\da-f]{3,6})/i) || [])[1] || rootTeal;
  const surface = hexProperty(palette, '--surface');
  checkContrast(`${theme} school film-shelf eyebrow`, blendOver(teal, ink, .6), surface);
}
const filmBaseRule = rule(schoolCss, '.film-card', 'school film-card base tokens');
const defaultFilmAccent = hexProperty(filmBaseRule, '--film-accent');
const defaultPosterLight = hexProperty(filmBaseRule, '--poster-light');
const darkFilmRule = rule(schoolCss, 'body:is([data-theme="night"],[data-theme="ocean"],[data-theme="forest"]) .film-card', 'dark film-card text-accent mapping');
check('each school film exposes a dedicated readable text-accent token in dark themes',
  /--film-text-accent\s*:\s*var\(--poster-light\)/.test(darkFilmRule));
for (const [selector, label] of [
  ['.film-kind', 'film eyebrow'],
  ['.film-tag-row span', 'film topic tags'],
  ['.film-progress.is-done .film-progress-copy', 'completed-film status'],
  ['.film-card-cta', 'film call to action']
]) {
  check(`${label} reads its color from the contrast-aware film text token`,
    /var\(--film-text-accent\)/.test(property(rule(schoolCss, selector), 'color')));
}
check('film topic-tag tint stays subtle enough to preserve readable small-label contrast',
  /background:\s*color-mix\(in srgb,var\(--film-text-accent\) 1%,var\(--surface\)\)/.test(rule(schoolCss, '.film-tag-row span')));
const cleanSchoolCss = stripComments(schoolCss);
for (let i = 1; i <= 17; i++) {
  const id = `d${String(i).padStart(2, '0')}`;
  const selector = `.film-card[data-film="${id}"]`;
  const cardMatch = cleanSchoolCss.match(new RegExp('(?:^|\\n)\\s*' + escapeRegExp(selector) + '\\s*\\{([^{}]*)\\}', 'm'));
  const card = cardMatch ? cardMatch[1] : '';
  const accent = (card.match(/--film-accent\s*:\s*(#[\da-f]{6})/i) || [])[1] || defaultFilmAccent;
  const posterLight = (card.match(/--poster-light\s*:\s*(#[\da-f]{6})/i) || [])[1] || defaultPosterLight;
  checkContrast(`${id} light-theme film label`, accent, '#fffdf8');
  const lightTagSurface = blendOver(accent, '#fffdf8', .01);
  checkContrast(`${id} light-theme topic-tag label`, accent, lightTagSurface);
  for (const theme of ['night', 'ocean', 'forest']) {
    const surface = hexProperty(rule(schoolCss, `body[data-theme="${theme}"]`), '--surface');
    checkContrast(`${id} ${theme}-theme film label`, posterLight, surface);
    checkContrast(`${id} ${theme}-theme topic-tag label`, posterLight, blendOver(posterLight, surface, .01));
  }
}

console.log('3) Lesson engine: night text, paper surfaces, and color-coded steps');
const riaziCss = read('games/riazi5/engine.css');
const olOomCss = read('games/oloom5/engine.css');
for (const [css, file, selector] of [
  [riaziCss, 'riazi5', 'html[data-theme="night"]'],
  [riaziCss, 'riazi5', 'html[data-theme="night"] body[data-world="riazi5"]'],
  [riaziCss, 'riazi5', 'html[data-theme="paper"]']
]) {
  const palette = rule(css, selector, `${file} ${selector}`);
  const ink = hexProperty(palette, '--ink', `${file} ${selector} ink`);
  const muted = hexProperty(palette, '--mut', `${file} ${selector} muted`);
  const page = hexProperty(palette, '--bg', `${file} ${selector} page`);
  const surface = hexProperty(palette, '--surface', `${file} ${selector} surface`);
  checkContrast(`${file} ${selector} main text/page`, ink, page);
  checkContrast(`${file} ${selector} secondary text/page`, muted, page);
  checkContrast(`${file} ${selector} main text/surface`, ink, surface);
  checkContrast(`${file} ${selector} secondary text/surface`, muted, surface);
}

const stRulePattern = /html\[data-theme="night"\]\s*\.st-q\s*,\s*html\[data-theme="night"\]\s*\.st-card\s*\{([^{}]*)\}/;
const stPalette = stripComments(riaziCss).match(stRulePattern);
const stPaletteSource = stripComments(olOomCss).match(stRulePattern);
assert.ok(stPalette && stPaletteSource, 'night step accent palettes exist in both engine source and generated fork');
const s1 = hexProperty(stPalette[1], '--s1', 'night step one accent');
const s2 = hexProperty(stPalette[1], '--s2', 'night step two accent');
check('riazi5 night step accents match the ol oom5 source',
  s1 === hexProperty(stPaletteSource[1], '--s1') && s2 === hexProperty(stPaletteSource[1], '--s2'));
const stepOne = property(rule(riaziCss, 'html[data-theme="night"] .st-step'), 'background');
const stepTwo = property(rule(riaziCss, 'html[data-theme="night"] .st-step.st-k2'), 'background');
function rgbaColor(value, label) {
  const match = value.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,?\s*([\d.]+)?\s*\)/i);
  assert.ok(match, `${label} must be an rgba color, got ${value}`);
  return { color: '#' + match.slice(1, 4).map((part) => Number(part).toString(16).padStart(2, '0')).join(''), alpha: match[4] === undefined ? 1 : Number(match[4]) };
}
const tintOne = rgbaColor(stepOne, 'night step one background');
const tintTwo = rgbaColor(stepTwo, 'night step two background');
for (const surface of [
  hexProperty(rule(riaziCss, 'html[data-theme="night"]'), '--surface'),
  hexProperty(rule(riaziCss, 'html[data-theme="night"] body[data-world="riazi5"]'), '--surface')
]) {
  checkContrast(`night step-one accent on its tinted surface (${surface})`, s1, blendOver(tintOne.color, surface, tintOne.alpha));
  checkContrast(`night step-two accent on its tinted surface (${surface})`, s2, blendOver(tintTwo.color, surface, tintTwo.alpha));
}
for (const accent of ['--s1', '--s2', '--s3', '--s4']) {
  checkContrast(`night active step keeps dark ink readable on ${accent}`, '#0d1424', hexProperty(stPalette[1], accent));
}
checkContrast('night gold page badge keeps intentional dark ink on a bright surface', '#241900', hexProperty(rule(riaziCss, 'html[data-theme="night"]'), '--y'));

console.log('4) Persian-film night tokens and bright book-colored scenes');
const filmCss = read('games/farsi-film/engine.css');
const filmBase = rule(filmCss, 'body[data-world="farsi5"]', 'Persian-film light/paper palette');
const filmNight = rule(filmCss, 'html[data-theme="night"] body[data-world="farsi5"]', 'scoped Persian-film night palette');
checkContrast('Persian-film light/paper main text', hexProperty(filmBase, '--ink'), hexProperty(filmBase, '--bg'));
checkContrast('Persian-film light/paper secondary text', hexProperty(filmBase, '--mut'), hexProperty(filmBase, '--bg'));
for (const surface of ['--bg', '--surface', '--surface-soft']) {
  const background = hexProperty(filmNight, surface, `Persian-film night ${surface}`);
  checkContrast(`Persian-film night main text/${surface}`, hexProperty(filmNight, '--ink'), background);
  checkContrast(`Persian-film night secondary text/${surface}`, hexProperty(filmNight, '--mut'), background);
}
checkContrast('Persian-film night accent remains bright on a dark card', hexProperty(filmNight, '--b'), hexProperty(filmNight, '--surface'));
const board = rule(filmCss, 'html[data-theme="night"] .stage .mf-bd li');
const answer = rule(filmCss, 'html[data-theme="night"] .stage .mf-bd li.ans');
checkContrast('night lesson board text', hexProperty(board, 'color'), hexProperty(board, 'background'));
checkContrast('night lesson answer text', hexProperty(answer, 'color'), hexProperty(answer, 'background'));
const referencePanel = rule(filmCss, 'html[data-theme="night"] .stage .mf-reference-panel');
const referenceLine = rule(filmCss, '.stage .mf-reference-panel .mf-reference-list li');
const referenceHeading = rule(filmCss, '.stage .mf-reference-panel .sh');
checkContrast('night reference prose on its intentionally paper-colored card', hexProperty(referenceLine, 'color'), hexProperty(referenceLine, 'background'));
checkContrast('night reference heading on the paper surface', hexProperty(referenceHeading, 'color'), hexProperty(referencePanel, 'background'));
check('the common Persian-film player puts story art in the central canvas and reference notes in a scrollable right column',
  filmCss.includes('.stage .mf-media-layout') && filmCss.includes('.stage .mf-reference-panel ul.mf-reference-list') &&
  filmCss.includes('overflow-y: auto') && read('games/farsi-film/engine.js').includes("$('.mf-story-art', panel)"));
check('the night-mode paper sidebar is scoped to the Persian-film night scene rather than changing light/paper surfaces globally',
  /html\[data-theme="night"\]\s+\.stage\s+\.mf-reference-panel/.test(stripComments(filmCss)) &&
  !/html\[data-theme="paper"\]\s+\.stage\s+\.mf-reference-panel/.test(stripComments(filmCss)));
check('Persian-film night variables are scoped to night only; light/paper palette is not globally overridden',
  /html\[data-theme="night"\]\s+body\[data-world="farsi5"\]/.test(stripComments(filmCss)) &&
  !/html\[data-theme="paper"\]\s+body\[data-world="farsi5"\]/.test(stripComments(filmCss)));

console.log('5) Independent game palettes and paper-colored exceptions');
const independentPalettes = [
  {
    file: 'games/math-olgoha.html',
    palettes: [
      { selector: ':root', label: 'math-olgoha light', surfaces: ['--paper', '#f5f3ff'] },
      { selector: 'body[data-theme="dark"]', label: 'math-olgoha night', surfaces: ['--paper', '#090d24'] }
    ]
  },
  {
    file: 'games/math-time-mission.html',
    palettes: [
      { selector: ':root', label: 'time mission light', surfaces: ['--page', '--surface', '--surface-soft'] },
      { selector: 'body[data-theme="dark"]', label: 'time mission night', surfaces: ['--page', '--surface', '--surface-soft'] }
    ]
  },
  ...[
    ['games/safar-ziarati/style.css', 'safar-ziarati'],
    ['games/shahr-ghesseha/style.css', 'shahr-ghesseha'],
    ['games/math-stats/style.css', 'math-stats'],
    ['games/math-measurement/style.css', 'math-measurement'],
    ['games/math-adad/style.css', 'math-adad']
  ].map(([file, label]) => ({
    file,
    palettes: [
      { selector: ':root', label: `${label} light`, surfaces: ['--bg', '--bg-2', '--surface', '--surface-soft'] },
      { selector: 'html[data-theme="night"]', label: `${label} night`, surfaces: ['--bg', '--bg-2', '--surface', '--surface-soft'] }
    ]
  }))
];
for (const profile of independentPalettes) {
  const css = read(profile.file);
  for (const paletteInfo of profile.palettes) {
    const palette = rule(css, paletteInfo.selector, `${profile.file} ${paletteInfo.selector}`);
    const ink = hexProperty(palette, '--ink', `${paletteInfo.label} ink`);
    const muted = hexProperty(palette, '--muted', `${paletteInfo.label} muted`);
    for (const surfaceName of paletteInfo.surfaces) {
      const surface = surfaceName.startsWith('#') ? surfaceName : hexProperty(palette, surfaceName, `${paletteInfo.label} ${surfaceName}`);
      checkContrast(`${paletteInfo.label} main text/${surfaceName}`, ink, surface);
      checkContrast(`${paletteInfo.label} secondary text/${surfaceName}`, muted, surface);
    }
  }
}

const shahrCss = read('games/shahr-ghesseha/style.css');
const shahrPaperNight = rule(shahrCss, 'html[data-theme="night"] .gh-bayt, html[data-theme="night"] .gh-poem, html[data-theme="night"] .gh-tfcard');
checkContrast('night poetry keeps dark ink on the book-paper surface', hexProperty(shahrPaperNight, 'color'), '#fffaf0');
check('night poetry is explicitly kept paper-colored, not swept into a global light-text override',
  shahrPaperNight.includes('color: #2a1f0a') && !/background\s*:\s*var\(--surface\)/.test(shahrPaperNight));
const narratorPaper = rule(shahrCss, '.gh-bub.nar .gh-bub-in');
checkContrast('night narrator text on its warm paper speech card', hexProperty(narratorPaper, 'color'), '#fffaf0');
const shahrNightPalette = rule(shahrCss, 'html[data-theme="night"]');
checkContrast('night music controls retain dark ink on the bright primary accent', '#1f1538', hexProperty(shahrNightPalette, '--primary'));
check('night music-control exceptions remain scoped to their own bright accent',
  /html\[data-theme="night"\] \.gh-mico \{ color: #1f1538; \}/.test(stripComments(shahrCss)) &&
  /html\[data-theme="night"\] \.gh-mparts button\.now \{ color: #1f1538; \}/.test(stripComments(shahrCss)));

const safarCss = read('games/safar-ziarati/style.css');
const safarCard = rule(safarCss, '.ar-card');
const safarCardNight = rule(safarCss, 'html[data-theme="night"] .ar-card, html[data-theme="night"] .ar-explain.bad');
checkContrast('night pilgrimage question cards keep dark text on their light reading surface', hexProperty(safarCard, 'color'), '#f8fafc');
check('night pilgrimage question cards stay deliberately light rather than inheriting a dark surface',
  safarCardNight.includes('background: #f8fafc'));

const statsCss = read('games/math-stats/style.css');
const statsChartNight = rule(statsCss, 'html[data-theme="night"] .aw-chart');
const statsChartNoteNight = rule(statsCss, 'html[data-theme="night"] .aw-chart figcaption small');
checkContrast('night statistics chart labels on the dark chart surface', hexProperty(statsChartNight, 'color'), '#111827');
checkContrast('night statistics chart caption on the dark chart surface', hexProperty(statsChartNoteNight, 'color'), '#111827');

const measureCss = read('games/math-measurement/style.css');
const cityNight = rule(measureCss, 'html[data-theme="night"]');
checkContrast('night selected city label remains readable on its bright map marker',
  blendOver('#0f172a', '#fde68a', .82), '#fde68a');
check('night measurement scene retains distinct dark map labels and bright selectable markers',
  measureCss.includes('.cy-label { fill: rgba(15, 23, 42, .82); }') &&
  measureCss.includes('.cy-lot:not(.is-locked):hover .cy-plate, .cy-lot.is-selected .cy-plate { fill: #fde68a;'));

const adadCss = read('games/math-adad/style.css');
const adadNight = rule(adadCss, 'html[data-theme="night"] .ak-root');
for (const token of ['--c0', '--c1', '--c2', '--c3']) {
  checkContrast(`night number-pattern label on ${token} swatch`, '#08111f', hexProperty(adadNight, token));
}
checkContrast('night arithmetic tally text on its bright bar', '#04201c', hexProperty(adadNight, '--c0'));
check('night number-pattern exceptions keep intentionally dark text only on bright data chips/bars',
  /html\[data-theme="night"\] \.ak-cls \{ color: #08111f; \}/.test(stripComments(adadCss)) &&
  /html\[data-theme="night"\] \.ak-bar-have \{ color: #04201c; \}/.test(stripComments(adadCss)));

console.log(`theme-readability: ${passed} contrast and theme-wiring checks passed.`);
