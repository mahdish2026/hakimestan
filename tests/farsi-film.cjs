// فیلم حل تمرین فارسی پنجم (games/farsi-film-<id>.html): هر فیلمِ tools/farsi-film/<id>.json باید کامل به سایت وصل باشد
// و از رندر مشترک رسانهٔ مرکزی/متن مرجعِ سمت راست استفاده کند (موتور جدا: games/farsi-film/engine.{js,css}).
// Run with: node tests/farsi-film.cjs
const assert = require('node:assert/strict'), crypto = require('node:crypto'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { JSDOM } = require('jsdom');
const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const exists = (f) => fs.existsSync(path.join(root, f));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const allIds = fs.readdirSync(path.join(root, 'tools/farsi-film')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();
const onlyFilm = process.env.FILM_TEST_ONLY;
const ids = onlyFilm ? allIds.filter((id) => id === onlyFilm) : allIds;
const bismPath = 'games/quran5-bagh/audio/afasy/L01-0.mp3';
const afasyBism = fs.readFileSync(path.join(root, bismPath));
const afasyBismHash = crypto.createHash('sha256').update(afasyBism).digest('hex');
const filmEngine = read('games/farsi-film/engine.js');
const filmCssShared = read('games/farsi-film/engine.css');
const cameraMotionBlock = filmEngine.match(/var artCameraMotion = \{([\s\S]*?)\n    \};/);
const cameraMotionNames = new Set(cameraMotionBlock ? [...cameraMotionBlock[1].matchAll(/^\s*(?:'([^']+)'|([a-z][a-z0-9-]*))\s*:/gm)].map((m) => m[1] || m[2]) : []);
const bismBuild = read('tools/farsi-film/build.py');
assert.ok(ids.length >= 1, 'farsi films found');
assert.ok(filmEngine.includes('var artTokenMotion = {') && filmEngine.includes('eio(sceneProgress(tl, t))') && filmEngine.includes('artTokenMotion[motion]'), 'all lesson-art paths use scene-eased, subject-specific motion profiles');
assert.ok(cameraMotionBlock && filmEngine.includes('artCameraMotion[motion]') && filmEngine.includes('img.style.transformOrigin = camera.origin') && filmEngine.includes('camera.panX * (p - .5)'), 'each film scene uses a subject-directed camera move synced to narration progress');
assert.ok(filmEngine.includes('function sceneMotionSeed(sc)') && filmEngine.includes('ambientX * envelope') && filmEngine.includes('clock * .14') && filmEngine.includes('--mf-light-drift-x'), 'camera sway and soft light use a unique, pause-safe scene phase');
assert.ok(filmEngine.includes('var drop = clamp((progress - .2) / .44)') && filmEngine.includes('fallingNut.style.animation = \'none\''), 'the walnut falls once along its own narrated scene instead of looping');
assert.ok(filmCssShared.includes('.mf-art-glass::before') && filmCssShared.includes('@keyframes mfButterflyWing') && filmCssShared.includes('animation-play-state: paused;') && filmCssShared.includes('prefers-reduced-motion: reduce'), 'soft light, independent wingbeats, playback pauses and reduced-motion are supported');
assert.ok(filmEngine.includes('function butterflyHtml(className, sc)') && filmEngine.includes('mf-art-wing-vein') && filmCssShared.includes('.mf-story-art::after'), 'scene art gets detailed, color-matched butterfly wings and a polished inner frame');
assert.ok(filmEngine.includes('--mf-frame-glow-color') && filmCssShared.includes('var(--mf-frame-glow, .16)'), 'frame lighting is softly animated and scene-color matched');
for (const id of allIds) {
  const source = JSON.parse(read(`tools/farsi-film/${id}.json`));
  source.scenes.forEach((scene) => assert.ok(cameraMotionNames.has(scene.art && scene.art.motion), `${id}/${scene.id}: film camera profile covers source motion`));
}
assert.ok(filmEngine.includes('var glyphs = {') && filmEngine.includes('explore:') && filmEngine.includes('garden:') && filmEngine.includes('butterfly:') && filmEngine.includes('hospital:') && filmEngine.includes('pass:'), 'lesson motion tokens use recognizable subject-specific illustrations');
assert.ok(filmCssShared.includes('@keyframes mfMotionTrackDrift') && filmCssShared.includes('@keyframes mfMotionTokenPulse') && filmCssShared.includes('@keyframes mfTokenHalo') && filmEngine.includes('mf-motion-halo') && filmCssShared.includes('.mf-motion-token.mf-motion-butterfly-token circle') && filmCssShared.includes('animation-play-state: paused;'), 'shared lesson art has flowing paths, luminous moving markers, themed colors and playback-safe motion accents');
const bismFn = filmEngine.match(/function bismAudio\(\) \{([\s\S]*?)\n  \}/);
assert.ok(bismFn, 'the film player has an explicit bismillah audio source');
assert.match(bismFn[1], /src:\s*'a\/s00\.mp3'/, 'the player starts from each film’s local bismillah track');
assert.doesNotMatch(bismFn[1], /D\.bism/, 'lesson data cannot override the required Afasy recitation');
assert.match(bismBuild, /def install_bism\(A\):[\s\S]*?shutil\.copyfile\(BISM_AUDIO, target\)/, 'the build copies the canonical Afasy file byte-for-byte');
assert.doesNotMatch(bismBuild, /bism-00/, 'the bismillah is never synthesized through the Persian TTS pipeline');

// سرویس‌ورکر را در یک جعبهٔ شنی بار می‌کنیم تا الگوی صدای کش‌دار (Range) را واقعاً بسنجیم.
const ctx = { self: { registration: { scope: 'https://example.org/' }, addEventListener: () => {} }, URL, Request, Response, console: { log() {}, warn() {} }, setTimeout, clearTimeout, Map, caches: {}, fetch: async () => new Response('') };
vm.createContext(ctx); vm.runInContext(read('sw.js'), ctx);
const sw = read('sw.js'), sitemap = read('sitemap.xml'), teacher = read('panels/teacher.html'), family = read('js/hakim-family.js'),
  masir = read('masir-yadgiri.html'), farsi = read('farsi.html'), videos = read('videos.html'), judges = read('judges.html'),
  readme = read('README.md'), agents = read('AGENTS.md'), tpl = read('tools/farsi-film/page.tpl'), build = read('tools/farsi-film/build.py');

for (const id of ids) {
  const L = JSON.parse(read(`tools/farsi-film/${id}.json`)), gid = `farsi-film-${id}`, page = `games/${gid}.html`;
  assert.equal(L.id, id); assert.equal(L.gameId, gid, `${id}: gameId is farsi-film-<id>`);

  // ---- صفحه و پوستهٔ فارسی: قاب رسانهٔ مرکزی و ستون مرجع سمت راست ----
  assert.ok(exists(page), `${page} exists`);
  const html = read(page);
  for (const css of ['riazi5/engine.css', '../css/hakim-worlds.css', 'farsi-film/engine.css']) assert.ok(html.includes(`href="${css}"`), `${id}: loads ${css}`);
  assert.ok(html.includes('تصویر، روایت و پویانماییِ هر بخش در قاب بزرگ مرکزی است؛ متن مرجع کتاب و نکته‌ها در ستون سمت راست می‌آیند.'), `${id}: generated page explains the central media and right-hand reference layout`);
  assert.ok(html.includes(`data-film="${id}"`) && html.includes(`<script src="farsi-film/${id}/data.js"></script>`), `${id}: page loads its data.js`);
  assert.ok(html.includes(`FARSIFILM.start({ gameId: '${gid}' })`), `${id}: engine started with its gameId`);
  assert.ok(/<!-- hakim-csp:start -->/.test(html) && /<!-- hakim-meta:start -->/.test(html) && html.includes(`hakimistan.ir/${page}`), `${id}: CSP and meta layers`);
  assert.ok(!/unsafe-eval/.test(html), `${id}: CSP must not allow unsafe-eval`);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${id}: exactly one <h1>`);
  assert.ok(tpl.split('{{ID}}').length > 1);

  // ---- داده، صدا و برش‌ها ----
  const data = read(`games/farsi-film/${id}/data.js`);
  assert.ok(data.startsWith(`/* generated by tools/farsi-film/build.py from tools/farsi-film/${id}.json`), `${id}: data.js is generated`);
  const D = JSON.parse(data.slice(data.indexOf('FARSIFILM.data(') + 15, data.lastIndexOf(');')));
  assert.deepEqual(D.scenes.map((s) => s.id), L.scenes.map((s) => s.id), `${id}: data.js is up to date with ${id}.json (run build.py build ${id})`);
  assert.deepEqual(D.timeline.map((t) => t.id), L.scenes.map((s) => s.id), `${id}: one timeline entry per scene`);
  assert.deepEqual(D.scenes, L.scenes, `${id}: compiled scene copy exactly matches its source JSON`);
  assert.equal(!!(L.bism && typeof L.bism === 'object' && 'src' in L.bism), false, `${id}: source data cannot select a custom bismillah recording`);
  assert.ok(new RegExp(`'${id}':\\s*\\{`).test(build), `${id}: book crops listed in build.py CROPS`);
  const imgs = new Set(), artFiles = new Set();
  const artKinds = new Set(['theatre','water','sprout','garden','rose','walnut','hospital','study','wisdom','lake','seasons','listening','mountain','rocks','night','coast','henhouse','poem','mentor','language']);
  const artMotions = new Set(['explore','lake','growth','listen','garden','butterfly','walnut','hospital','study','wisdom','mentor','firefly','gourd','ping','clue','seasons','anthem','language','calligraphy','poem','pass','stones','encircle','heroes','kindness','home','word','coast','d09-walk','d09-shelf','d09-reveal','d09-evidence','d09-expand','d09-flight','d09-dawn','d09-chorus','d10-observe','d10-studio','d10-deer','d10-legacy','d10-evidence','d10-clues','d10-words','d10-stage']);
  const emotions = new Set(['proud','wonder','thoughtful','gratitude','curious','concern','courage','joy']);
  const figureTypes = new Set(['chain','pairs','geo','grid','pie','bar','shapes','rects','tbl','dots','storyboard']);
  L.scenes.forEach((s, i) => {
    assert.ok(exists(`games/farsi-film/${id}/a/${s.id}.mp3`), `${id}/${s.id}.mp3 narration present`);
    assert.ok(ctx.isPhase5Audio(new URL(`https://example.org/games/farsi-film/${id}/a/${s.id}.mp3`)), `${id}/${s.id}.mp3 is cached for offline playback (sw.js Range allowlist)`);
    if (s.img) imgs.add(s.img);
    assert.ok(s.art && /^[a-z0-9][a-z0-9-]*\.jpg$/.test(s.art.file || ''), `${id}/${s.id}: source scene has a valid art file`);
    assert.ok(artKinds.has(s.art.kind) && artMotions.has(s.art.motion) && emotions.has(s.emotion), `${id}/${s.id}: source declares supported art, motion and emotion`);
    assert.ok(cameraMotionNames.has(s.art.motion), `${id}/${s.id}: source motion has its own camera profile`);
    assert.ok(typeof s.art.caption === 'string' && s.art.caption.trim(), `${id}/${s.id}: source art has a scene-specific caption`);
    artFiles.add(s.art.file);
    if (!s.card) {
      assert.ok(s.fig && figureTypes.has(s.fig.t), `${id}/${s.id}: teaching scene has a supported source figure`);
      assert.equal(s.animateSteps, true, `${id}/${s.id}: teaching figure and board steps are explicitly animated`);
      if (s.fig.t === 'pairs') assert.ok(s.fig.pairs.length >= 2 && s.fig.pairs.every((pair) => Array.isArray(pair) && pair.length === 2), `${id}/${s.id}: pair diagram has complete word pairs`);
    }
    const said = s.beats.filter((b) => 's' in b).map((b) => b.s).join(' ');
    // «آفرین» به‌تنهایی (= تشویق)؛ امّا «آفرینش» و «می‌آفریند» بخشی از متن کتاب‌اند و اشکالی ندارند
    assert.doesNotMatch(said, /(?:^|[\s«»،؛:!?.\-])آفرین(?:[\s«»،؛:!?.\-]|$)|درست گفتی|پله‌پله/, `${id}/${s.id}: no praise lines or step-by-step add-ons`);
    assert.ok(s.beats.some((b) => 's' in b), `${id}/${s.id}: every section is narrated`);
    if (i === 0) assert.ok(s.card, `${id}: opens with the lesson card (after the film-owned bismillah section added by the engine)`);
  });
  imgs.forEach((n) => assert.ok(exists(`games/farsi-film/${id}/img/${n}.jpg`), `${id}: crop ${n}.jpg present`));
  for (const name of artFiles) {
    const asset = `games/farsi-film/${id}/img/${name}`;
    assert.ok(exists(asset) && fs.statSync(path.join(root, asset)).size > 50000, `${id}: source art ${name} is a full-size image`);
    assert.ok(sw.includes(`'./${asset}'`), `${id}: source art ${name} is precached for offline use`);
  }
  L.scenes.forEach((s) => {
    const f = path.join(root, `games/farsi-film/${id}/a/${s.id}.mp3`);
    assert.ok(fs.statSync(f).size > 1000, `${id}/${s.id}.mp3 is a real audio file`);
  });
  assert.ok(D.bism && D.bism.src === 'a/s00.mp3' && exists(`games/farsi-film/${id}/a/s00.mp3`), `${id}: the film owns its own bismillah audio`);
  if (['d07', 'd08', 'd16', 'd17'].includes(id)) {
    assert.ok(sw.includes(`'./games/farsi-film/${id}/a/s00.mp3'`), `${id}: its opening audio is precached for offline playback`);
    L.scenes.forEach((scene) => {
      assert.ok(sw.includes(`'./games/farsi-film/${id}/a/${scene.id}.mp3'`), `${id}/${scene.id}.mp3 narration is precached for offline playback`);
    });
    const offlineCrops = new Set(imgs);
    L.scenes.forEach((scene) => (scene.extraImgs || []).forEach((image) => offlineCrops.add(image.file)));
    offlineCrops.forEach((name) => {
      const asset = `games/farsi-film/${id}/img/${name}.jpg`;
      assert.ok(exists(asset), `${id}: crop ${name}.jpg exists`);
      assert.ok(sw.includes(`'./${asset}'`), `${id}: crop ${name}.jpg is precached for offline use`);
    });
  }
  const bismTrack = fs.readFileSync(path.join(root, `games/farsi-film/${id}/a/s00.mp3`));
  assert.equal(crypto.createHash('sha256').update(bismTrack).digest('hex'), afasyBismHash, `${id}: opening audio is byte-identical to Mishary Alafasy's canonical recitation`);
  assert.ok(D.bism.adur > 5.8 && D.bism.adur < 6.3, `${id}: bismillah timing matches the real recitation (not the old short TTS clip)`);
  assert.ok(ctx.isPhase5Audio(new URL(`https://example.org/${bismPath}`)), `${id}: canonical Afasy audio is covered by the service-worker audio cache`);
  assert.ok(ctx.isPhase5Audio(new URL(`https://example.org/games/farsi-film/${id}/a/s00.mp3`)), `${id}: its local recitation copy is covered by the service-worker audio cache`);
  const last = L.scenes[L.scenes.length - 1];
  assert.ok(last.card && /مهدی شریفیان/.test(last.beats.map((b) => b.say || b.s || '').join(' ')), `${id}: ends with the summary card signed by the teacher`);
  assert.doesNotMatch(JSON.stringify(L), /بازی بعد|آزمون بعد/, `${id}: does not send the student to another game or quiz`);

  // ---- متن کتاب عیناً نقل شده باشد ----
  const said = JSON.stringify(L);
  assert.ok(said.includes(L.title) || said.includes(L.cardTitle || ''), `${id}: the current film's lesson title is narrated`);

  // ---- وصل به سایت ----
  assert.ok(sw.includes(`'./${page}',`) && sw.includes(`'./games/farsi-film/${id}/data.js',`), `${id}: page and data.js precached in sw.js`);
  assert.ok(sitemap.includes(`<loc>https://hakimistan.ir/${page}</loc>`), `${id}: in sitemap.xml`);
  if (id === 'd13') assert.ok(sitemap.includes(`<loc>https://hakimistan.ir/${page}</loc><lastmod>2026-12-16</lastmod>`), 'd13: sitemap lastmod is 2026-12-16');
  if (id === 'd17') assert.ok(sitemap.includes(`<loc>https://hakimistan.ir/${page}</loc><lastmod>2026-12-17</lastmod>`), 'd17: sitemap lastmod is 2026-12-17');
  assert.ok(new RegExp(`'${gid}':'[^']+'`).test(teacher), `${id}: GAME_NAMES in teacher panel`);
  assert.ok(teacher.includes(`<option value="${gid}">`), `${id}: results filter option in teacher panel`);
  assert.ok(teacher.includes(`'${page}':`), `${id}: PAGE_NAMES (visit stats) in teacher panel`);
  const entry = new RegExp(`\\{ id: '${gid}', [^}]*href: '${esc(page)}', keys: \\['hakim\\.farsifilm\\.v1'\\], film: '${id}' \\}`);
  assert.match(family, entry, `${id}: GAMES entry with film:'${id}' in js/hakim-family.js (passport)`);
  assert.match(masir, entry, `${id}: same GAMES entry in masir-yadgiri.html`);
  assert.ok(masir.includes(`href: '${page}' }`), `${id}: linked from the learning calendar (MONTHS)`);
  const questions = L.scenes.filter((s) => !s.card).length;
  assert.match(farsi, new RegExp(`<a href="${esc(page)}" class="film-card[^"]*"[^>]*data-film="${id}" data-total="${questions}"`), `${id}: separate film card in farsi.html with data-total=${questions}`);
  assert.ok(farsi.includes(`data-book="farsiFilm"`), `${id}: farsi.html reads the film progress (data-book="farsiFilm")`);
  assert.ok(!videos.includes(`id:'${gid}'`) && !videos.includes(page), `${id}: NOT in videos.html (the films page is only for real video files, not programs)`);
  assert.ok(judges.includes(`<a href="${page}">`), `${id}: linked from judges.html`);
  assert.ok(readme.includes(`| \`${gid}.html\` |`), `${id}: README.md line`);
  assert.ok(agents.includes(`\`${id}\``), `${id}: listed among existing films in AGENTS.md`);
}

// ---- فیلم فارسی از فیلم ریاضی جداست: کلید پیشرفت جدا و شمار مهرها هماهنگ ----
{
  assert.ok(family.includes("'hakim.farsifilm.v1'") && family.includes("'hakim.mathfilm.v1'"), 'the Persian and math films use different progress keys');
  assert.ok(!/hakim\.mathfilm\.v1[^\n]*farsi-film/.test(family), 'the Persian film must not be registered under the math film key');
  const famIds = [...family.matchAll(/\{ id: '([a-z0-9-]+)', title:/g)].map((m) => m[1]);
  const masIds = [...masir.matchAll(/\{ id: '([a-z0-9-]+)', title:/g)].map((m) => m[1]);
  assert.deepEqual(famIds, masIds, 'the family catalogue mirrors the passport list, in the same order');
  assert.equal(new Set(famIds).size, famIds.length, 'no duplicate ids in the catalogue');
  // موتور فارسی جدا است و کلید پیشرفت خودش را دارد
  const eng = read('games/farsi-film/engine.js');
  assert.ok(exists('games/farsi-film/engine.css'), 'the Persian engine skin exists');
  assert.ok(eng.includes("'hakim.farsifilm.v1'"), 'the Persian engine saves under hakim.farsifilm.v1');
  assert.ok(!eng.includes('hakim.mathfilm.v1'), 'the Persian engine never touches the math film key');
  assert.match(eng, /function storyArt\(sc\) \{ return sc && sc\.art \? sc\.art : null; \}/, 'scene-specific illustration data is read from the source JSON');
  assert.ok(eng.includes("case 'pairs': return figPairs(f, prog)") && eng.includes('function figPairs(f, prog)'), 'paired vocabulary diagrams are connected to the renderer');
  assert.ok(eng.includes('function sceneProgress(tl, tt)') && eng.includes('function updateStoryMotion(sc, tl)') && eng.includes('getPointAtLength'), 'art camera and path animation follow scene playback progress');
  assert.ok(eng.includes('data-motion='), 'the selected scene motion motif is exposed to the art layer');
  assert.ok(filmEngine.includes('var routes = {') && filmEngine.includes("if (motion === 'gourd')") && filmEngine.includes("if (motion === 'ping')") && filmEngine.includes("if (motion === 'clue')"), 'all five lessons’ source-declared motion families have a renderer');
  assert.ok(eng.includes('function artMood(sc)') && eng.includes('function storyMotionHtml(sc, art)'), 'scene emotion and motion overlays are data-driven');
  assert.ok(eng.includes("case 'pairs': return figPairs(f, prog)") && read('games/farsi-film/engine.css').includes('.mf-pair-row.active rect'), 'paired vocabulary figures have an animated, styled active state');
  // درس اول با هنر تازه و موشن، بدون حذف برش‌های خود کتاب
  if (ids.includes('d01')) {
    const artFiles = ['art-theatre.jpg', 'art-sprout.jpg', 'art-hush.jpg', 'art-lake-reader.jpg', 'art-seasons.jpg'];
    const filmCss = read('games/farsi-film/engine.css');
    artFiles.forEach((name) => {
      const asset = `games/farsi-film/d01/img/${name}`;
      assert.ok(exists(asset), `d01: generated story art ${name} is present`);
      assert.ok(fs.statSync(path.join(root, asset)).size > 50000, `d01: ${name} is a full image asset`);
      assert.ok(sw.includes(`'./${asset}'`), `d01: ${name} is precached for offline playback`);
    });
    assert.ok(filmCss.includes('@keyframes mfArtDrift') && filmCss.includes('@keyframes mfRipple') && filmCss.includes('@keyframes mfButterfly') && filmCss.includes('@keyframes mfD01ButterflyWingLeft') && filmCss.includes('@keyframes mfD01BirdWingLeft') && filmCss.includes('@keyframes mfD01CanopySway') && filmCss.includes('@keyframes mfD01SunHalo') && filmCss.includes('@keyframes mfD01WaterGlint'), 'd01: story motion layers flutter, sway and shimmer in a restrained way');
    assert.ok(filmCss.includes('.stage.mf-playing .mf-d01-storyboard .mf-d01-ambient { animation-play-state: running; }') && filmCss.includes('.stage .mf-d01-storyboard .mf-d01-ambient { animation-play-state: paused; }'), 'd01: ambient micro-motion pauses with the film and resumes only during narration');
    assert.match(filmCss, /prefers-reduced-motion:\s*reduce[\s\S]*mf-hero-img[\s\S]*mf-story-image/, 'd01: new animations respect reduced-motion preference');
    assert.ok(eng.includes('function poemIndex') && eng.includes("ul.classList.toggle('mf-poem'") && filmCss.includes('.stage .mf-reference-panel .mf-reference-list li.mf-verse-now'), 'd01: the one-take poem highlights each verse in sync in the right-hand reference column');
    assert.ok(eng.includes("clamp((t - a) / Math.max(0.1, e2 - a))"), 'd01: one-take verse progress uses the original audio cue start');

    const lesson = JSON.parse(read('tools/farsi-film/d01.json'));
    const sourceScene = (id) => lesson.scenes.find((s) => s.id === id);
    const storyScenes = lesson.scenes.filter((s) => !s.card);
    const storyIds = ['d01-gratitude','d01-wonder','d01-compare','d01-observe','d01-why','d01-water','d01-worldbook','d01-sprout','d01-butterfly-rain','d01-quiet-world','d01-wind-web-dew','d01-night-day','d01-true-observation','d01-false-sprout','d01-silent-creations','d01-knowledge','d01-theatre-world','d01-thinking-stop','d01-world-page','d01-opposites','d01-words-in-life','d01-antonym-pairs','d01-lake-look','d01-lake-links','d01-choose-theme','d01-share-story','d01-poem-seasons','d01-autumn-winter','d01-spring-homecoming','d01-flower-smile','d01-falling-leaves'];
    assert.equal(storyScenes.length, 31, 'd01: every instructional scene gets a visual-story board');
    assert.deepEqual(storyScenes.map((s) => s.fig && s.fig.scene), storyIds, 'd01: each storyboard keeps a unique, scene-specific event');
    assert.ok(storyScenes.every((s) => s.fig.t === 'storyboard' && s.fig.wide && s.fig.guide && ['chain','pairs'].includes(s.fig.guide.t) && s.animateSteps), 'd01: each moving storyboard keeps its instructional chain or pair diagram');
    assert.equal(storyScenes.filter((s) => s.fig.guide.t === 'chain').length, 28, 'd01: concept chains remain alongside the new story events');
    assert.equal(storyScenes.filter((s) => s.fig.guide.t === 'pairs').length, 3, 'd01: the three vocabulary-pair charts remain alongside the new story events');
    assert.deepEqual(sourceScene('s21').fig.guide.pairs, [['زشت','زیبا'],['گُل','خار'],['خوب','بد'],['بالا','پایین']], 'd01: preserves every textbook antonym pair');
    assert.deepEqual(sourceScene('s23').fig.guide.pairs, [['کوتاه','بلند'],['تاریک','روشن'],['گرما','سرما']], 'd01: preserves the exercise answers in its pair diagram');
    const rendererDom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    rendererDom.window.eval(eng);
    rendererDom.window.FARSIFILM.data({ id: 'd01' });
    storyScenes.forEach((s) => {
      const image = rendererDom.window.FARSIFILM._figStoryboard(s.fig, 0);
      assert.ok(image.includes('class="mf-d01-storyboard"') && image.includes(`data-story="${s.fig.scene}"`), `d01/${s.id}: scene renders its own illustration`);
      const svgDom = new JSDOM(image, { contentType: 'image/svg+xml' });
      assert.ok(svgDom.window.document.querySelector('.mf-d01-storyboard'), `d01/${s.id}: SVG parses as a valid storyboard`);
      assert.ok(svgDom.window.document.querySelector('.mf-d01-guide-bg'), `d01/${s.id}: the scene keeps its instructional diagram band`);
      assert.ok(svgDom.window.document.querySelector(s.fig.guide.t === 'pairs' ? '.mf-d01-guide-pair' : '.mf-d01-guide-node'), `d01/${s.id}: the appropriate diagram nodes render`);
      svgDom.window.close();
    });
    const pairFigure = sourceScene('s21').fig;
    const pairStart = new JSDOM(rendererDom.window.FARSIFILM._figStoryboard(pairFigure, 0.01), { contentType: 'image/svg+xml' });
    const pairEnd = new JSDOM(rendererDom.window.FARSIFILM._figStoryboard(pairFigure, 0.99), { contentType: 'image/svg+xml' });
    assert.ok(pairStart.window.document.querySelector('.mf-d01-guide-pair.active').textContent.includes('زشت') && pairEnd.window.document.querySelector('.mf-d01-guide-pair.active').textContent.includes('پایین'), 'd01: instructional diagram focus advances with narration progress');
    pairStart.window.close(); pairEnd.window.close();
    const natureMotion = new JSDOM(rendererDom.window.FARSIFILM._figStoryboard(sourceScene('s02').fig, 0), { contentType: 'image/svg+xml' });
    assert.ok(natureMotion.window.document.querySelector('.mf-d01-wingbeat .mf-d01-butterfly-wing-left.mf-d01-ambient') && natureMotion.window.document.querySelector('.mf-d01-wingbeat .mf-d01-butterfly-wing-right') && natureMotion.window.document.querySelector('.mf-d01-canopy.mf-d01-ambient') && natureMotion.window.document.querySelector('.mf-d01-cloud-body.mf-d01-ambient') && natureMotion.window.document.querySelector('.mf-d01-sun-halo.mf-d01-ambient'), 'd01: nature scenes isolate pause-safe wing, foliage, cloud and sunlight motion');
    natureMotion.window.close();
    const waterScene = storyScenes.find((s) => s.fig.scene === 'd01-water');
    const waterMotion = new JSDOM(rendererDom.window.FARSIFILM._figStoryboard(waterScene.fig, 0), { contentType: 'image/svg+xml' });
    assert.ok(waterMotion.window.document.querySelector('.mf-d01-water-glint.mf-d01-ambient'), 'd01: flowing-water scene includes a restrained, playback-synced shimmer');
    waterMotion.window.close();
    rendererDom.window.close();
    assert.ok(eng.includes('function updateD01BoardMotion(sc, tl)') && eng.includes('var raw = reduced() ? 1 : sceneProgress(tl, t), p = eio(raw)') && eng.includes('motion.roll') && eng.includes('follow(\'mf-d01-water-route\'') && eng.includes('mf-d01-sprout-stalk'), 'd01: eased narration progress drives water, plant growth and natural object motion');
    assert.equal(sourceScene('s09').art.file, 'art-sprout.jpg', 'd01: sprout illustration follows the plant passage in source data');
    assert.equal(sourceScene('s10').art.file, 'art-hush.jpg', 'd01: quiet-creations illustration follows its reading in source data');
    assert.equal(sourceScene('s24').art.file, 'art-lake-reader.jpg', 'd01: image-reading scenes use the new lakeside illustration');
    assert.equal(sourceScene('s28').art.file, 'art-seasons.jpg', 'd01: the memorized poem uses its seasonal illustration');
    const live = read('games/farsi-film/d01/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    for (const sid of ['s14','s15','s16','s17','s18','s19','s20','s21','s23','s24','s25','s26','s27','s31','s32']) {
      const questionScene = sourceScene(sid), pauseIndex = questionScene.beats.findIndex((b) => 'pause' in b), cue = runtime.timeline.find((t) => t.id === sid);
      assert.ok(pauseIndex > 0 && questionScene.beats.slice(pauseIndex + 1).some((b) => 's' in b), `d01/${sid}: asks first, holds for thinking, then narrates the answer`);
      assert.equal(cue.pauses.length, 1, `d01/${sid}: the player receives one real question stop`);
      assert.equal(cue.pauses[0].q, questionScene.beats[pauseIndex].pause, `d01/${sid}: the visible pause uses the textbook prompt`);
    }
    const poem = lesson.scenes.find((s) => s.id === 's28');
    const spokenPoem = poem.beats.filter((b) => 's' in b);
    assert.equal(spokenPoem.length, 1, 'd01: the full memorized poem is one continuous narration take');
    assert.equal(spokenPoem[0].b.length, 10, 'd01: all ten couplets remain on the poem board');
    assert.equal((spokenPoem[0].say.match(/نارْوَن/g) || []).length, 2, 'd01: both spoken occurrences carry the corrected pronunciation');
    assert.ok(spokenPoem[0].s.includes('نارون') && !spokenPoem[0].s.includes('نارْوَن'), 'd01: written poem text keeps the book spelling');
    for (const sid of ['s28', 's29', 's30']) {
      const scene = lesson.scenes.find((s) => s.id === sid), track = runtime.timeline.find((x) => x.id === sid);
      assert.ok(scene.externalAudio && scene.beats.filter((b) => 's' in b).length === 1, `d01/${sid}: single-take audio is explicit in source data`);
      assert.ok(exists(`games/farsi-film/d01/a/${sid}.mp3`), `d01/${sid}.mp3: new single-take narration is present`);
      assert.equal(track.cues.length, 1, `d01/${sid}: one narration cue matches the one-take clip`);
    }
    assert.ok(build.includes("b.get('say', b['s'])") && build.includes("if sc.get('externalAudio')") && build.includes('def sync(fid):'), 'd01: build tool keeps pronunciation text and syncs one-take audio');
  }
  if (ids.some((id) => ['d02','d03','d04','d05','d06','d08'].includes(id))) {
    const lessonIds = ['d02','d03','d04','d05','d06','d08'].filter((id) => ids.includes(id));
    const rendererDom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    rendererDom.window.eval(eng);
    for (const id of lessonIds) {
      const lesson = JSON.parse(read(`tools/farsi-film/${id}.json`)), live = read(`games/farsi-film/${id}/data.js`);
      const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
      const teaching = lesson.scenes.filter((s) => !s.card), sceneIds = teaching.map((s) => `${id}-${s.id}`);
      assert.ok(teaching.every((s) => s.fig && s.fig.t === 'storyboard' && s.fig.scene === `${id}-${s.id}` && s.fig.wide && s.fig.tall && s.animateSteps), `${id}: every teaching scene has its own wide, animated narrative storyboard`);
      assert.deepEqual(teaching.map((s) => s.fig.scene), sceneIds, `${id}: storyboard IDs cover the teaching scenes in book order`);
      assert.ok(teaching.every((s) => s.fig.guide && ['chain','pairs'].includes(s.fig.guide.t)), `${id}: the existing instructional chain/pairs are retained under each story frame`);
      assert.deepEqual(runtime.scenes, lesson.scenes, `${id}: generated runtime carries all storyboards and preserved diagrams`);
      assert.deepEqual(runtime.timeline.map((t) => t.id), lesson.scenes.map((s) => s.id), `${id}: storyboard conversion preserves every audio timeline slot`);
      rendererDom.window.FARSIFILM.data({ id });
      for (const s of teaching) {
        const image = rendererDom.window.FARSIFILM._figStoryboard(s.fig, 0);
        const svgDom = new JSDOM(image, { contentType: 'image/svg+xml' });
        const board = svgDom.window.document.querySelector('.mf-lesson-storyboard');
        assert.ok(board && board.getAttribute('data-story') === s.fig.scene, `${id}/${s.id}: renders the correct scene-specific narrative board`);
        assert.ok(board.querySelector('.mf-ls-route, .mf-ls-reveal[data-mf-reveal]'), `${id}/${s.id}: contains story action synchronized to the narration progress`);
        assert.ok(svgDom.window.document.querySelector('.mf-d01-guide-bg'), `${id}/${s.id}: the original teaching diagram remains on the shared board`);
        assert.ok(svgDom.window.document.querySelector(s.fig.guide.t === 'pairs' ? '.mf-d01-guide-pair' : '.mf-d01-guide-node'), `${id}/${s.id}: the retained ${s.fig.guide.t} guide renders`);
        svgDom.window.close();
      }
    }
    rendererDom.window.close();
    for (const id of lessonIds) {
      const live = read(`games/farsi-film/${id}/data.js`);
      const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
      const runtimeDom = new JSDOM(read(`games/farsi-film-${id}.html`), { url: `https://example.org/games/farsi-film-${id}.html`, runScripts: 'outside-only', pretendToBeVisual: true });
      const win = runtimeDom.window;
      win.requestAnimationFrame = () => 1;
      win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      function MockAudio() { this.paused = true; this.error = null; this.ended = false; this.readyState = 0; this.currentTime = 0; this.playbackRate = 1; }
      MockAudio.prototype.addEventListener = function () {};
      MockAudio.prototype.pause = function () { this.paused = true; };
      MockAudio.prototype.play = function () { this.paused = false; return Promise.resolve(); };
      MockAudio.prototype.load = function () {};
      win.Audio = MockAudio;
      win.SVGElement.prototype.getTotalLength = function () { return 100; };
      win.SVGElement.prototype.getPointAtLength = function (length) { return { x: length, y: length / 2 }; };
      win.eval(eng);
      win.eval(live);
      win.FARSIFILM.start({ gameId: runtime.gameId });
      const debug = win.FARSIFILM._debug;
      const animated = runtime.scenes.find((s) => !s.card && win.FARSIFILM._figStoryboard(s.fig, 0).includes('data-mf-path='));
      assert.ok(debug && animated, `${id}: live player exposes a narrated storyboard scene for motion testing`);
      const sceneIndex = debug.scenes.findIndex((s) => s.id === animated.id), track = runtime.timeline.find((t) => t.id === animated.id);
      assert.ok(sceneIndex >= 0 && track && track.cues.length && track.ends.length, `${id}/${animated.id}: live narration timeline is available to the player`);
      const finishAt = track.cues[0] + (track.ends[track.ends.length - 1] - track.cues[0]) * .95;
      debug.at(sceneIndex, track.cues[0]);
      const tokenStart = win.document.querySelector('.mf-ls-mover[data-mf-path]');
      const routeSelector = tokenStart && '.' + tokenStart.getAttribute('data-mf-path');
      const routeStart = routeSelector && win.document.querySelector('.mf-lesson-storyboard ' + routeSelector);
      assert.ok(tokenStart && routeStart, `${id}/${animated.id}: live scene renders its moving story token and route`);
      const startOpacity = Number(tokenStart.style.opacity || 0), startOffset = Number(routeStart.style.strokeDashoffset || 0);
      debug.at(sceneIndex, finishAt);
      const tokenFinish = win.document.querySelector('.mf-ls-mover[data-mf-path]');
      const routeFinish = routeSelector && win.document.querySelector('.mf-lesson-storyboard ' + routeSelector);
      assert.ok(Number(tokenFinish.style.opacity) > startOpacity, `${id}/${animated.id}: the story token appears as its narration advances`);
      assert.ok(Number(routeFinish.style.strokeDashoffset) < startOffset, `${id}/${animated.id}: the story route draws as its narration advances`);
      if (id === 'd08') {
        const rockIndex = debug.scenes.findIndex((s) => s.id === 's04'), rockTrack = runtime.timeline.find((t) => t.id === 's04');
        const rollAt = rockTrack.cues[0] + (rockTrack.ends[0] - rockTrack.cues[0]) * .72;
        debug.at(rockIndex, rollAt);
        const rollingRock = win.document.querySelector('.d08-s04-rock-one[data-mf-path]');
        assert.ok(rollingRock && (rollingRock.getAttribute('transform') || '').includes('rotate('), 'd08/s04: the boulder rotates as the narrated downhill roll advances');
      }
      runtimeDom.window.close();
    }
    assert.ok(eng.includes('function figLessonStoryboard(did, story, f, prog)') && eng.includes('function updateLessonStoryboard(sc, tl)') && eng.includes("sceneProgress(tl, t), progress = eio(raw)"), 'D02–D06 and D08 story frames are driven by their own narration timeline');
    assert.ok(eng.includes('data-mf-path=') && eng.includes('data-mf-reveal=') && eng.includes('mf-ls-mover'), 'storyboard tokens travel along per-scene SVG paths and reveals are timed to the narration');
    assert.ok(filmCssShared.includes('.mf-lesson-storyboard .mf-ls-route') && filmCssShared.includes('@keyframes mfLessonWing'), 'narrative storyboards receive visible paths and restrained butterfly motion');
    assert.ok(filmCssShared.includes('html[data-theme="night"] .stage .mf-reference-panel { background: #fffaf0;') && filmCssShared.includes('html[data-theme="night"] .stage .mf-reference-panel .mf-reference-list li { color: #344548; background: #fff;') && filmCssShared.includes('html[data-theme="night"] .mf-op { color: #72dce5;'), 'night mode keeps the right-hand book-reference column on a deliberately light paper surface with dark readable text');
    const d02 = JSON.parse(read('tools/farsi-film/d02.json'));
    const d06 = JSON.parse(read('tools/farsi-film/d06.json'));
    const d08 = JSON.parse(read('tools/farsi-film/d08.json'));
    assert.deepEqual(d02.scenes.find((s) => s.id === 's03').fig.guide.nodes, ['دریا','خشکی','درختان','انسان','خورشید','ماه و ستاره','شب و روز'], 'D02: preserves all seven poetic images in its instructional chain');
    assert.deepEqual(d06.scenes.find((s) => s.id === 's05').fig.guide.pairs[0], ['زبان فارسی','پیوند مردم سراسر میهن'], 'D06: keeps the language exercise pair diagram beside the story');
    assert.deepEqual(d08.scenes.find((s) => s.id === 's07').fig.guide.pairs[1], ['حرکت هنگام غروب بود','نادرست؛ عبارتِ کتاب از سپیده\u200cدم می‌گوید'], 'D08: keeps textbook true/false evidence beside the narrative scene');
  }
  if (ids.includes('d02')) {
    const lesson = JSON.parse(read('tools/farsi-film/d02.json'));
    const live = read('games/farsi-film/d02/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    const filmCssD02 = read('games/farsi-film/engine.css');
    const scene = (id) => lesson.scenes.find((s) => s.id === id);
    const voice = (id) => scene(id).beats.find((b) => 'say' in b).say;
    assert.equal(lesson.title, 'فضل خدا');
    assert.equal(lesson.scenes.length, 10, 'd02: ten scenes cover the poem, exercises, reading and story');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 8, 'd02: progress counts the eight instructional sections, not its two title cards');
    assert.ok(scene('s01').card && scene('s10').card, 'd02: the film opens and closes on cards');
    assert.equal(scene('s10').beats[0].v, 's', 'd02: the closing narration switches from the opening card to its summary board');
    const stateDom = new JSDOM('<!doctype html><html><head><meta name="theme-color"></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    stateDom.window.eval(eng);
    const finalScene = runtime.scenes.find((s) => s.id === 's10');
    assert.equal(stateDom.window.FARSIFILM._stateAt(finalScene, 0).view, 'card', 'd02: the closing card is visible before the narration');
    const finalBoard = stateDom.window.FARSIFILM._stateAt(finalScene, 1);
    assert.equal(finalBoard.view, 'solve', 'd02: the final narration changes the view to the summary board');
    assert.equal(finalBoard.lines.length, 7, 'd02: the summary board includes all key learnings and the teacher credit');
    stateDom.window.close();
    for (const id of ['s02','s03','s04','s05','s06','s07','s08','s09','s10']) {
      assert.ok(scene(id).animateSteps, `d02/${id}: board line follows the narration progress`);
      assert.ok(scene(id).externalAudio && scene(id).beats.filter((b) => 's' in b).length === 1, `d02/${id}: one continuous, same-speaker take is declared`);
      assert.equal(runtime.timeline.find((x) => x.id === id).cues.length, 1, `d02/${id}: timeline has one cue for its take`);
    }
    assert.ok(voice('s02').includes('فضلِ خدای را') && voice('s02').includes('هزار') && voice('s02').includes('نعمت‌ها بی‌شمارند'), 'd02: the opening couplet is interpreted, not merely read aloud');
    assert.ok(voice('s03').includes('بحر یعنی دریا') && voice('s03').includes('انجم یعنی ستارگان') && voice('s03').includes('خاکِ مرده'), 'd02: archaic vocabulary and the nature metaphor are explained');
    assert.ok(voice('s05').includes('شاهد') && voice('s05').includes('بلبل') && voice('s05').includes('زمستان و بهار'), 'd02: exercise answers are justified with textual evidence');
    assert.ok(voice('s06').includes('سرعت، مکث، آهنگ و احساس') && voice('s07').includes('اندیشیدن') && voice('s07').includes('یافتن') && voice('s07').includes('خواندن'), 'd02: reading tone and the three book steps are taught');
    assert.ok(voice('s08').includes('خودپسندی') && voice('s08').includes('غرور') && voice('s09').includes('زنجیرهٔ گفت‌وگوها'), 'd02: the butterfly story follows the change in emotion and the cooperation chain');
    assert.ok(voice('s10').includes('عقلش به چشمش است') && voice('s10').includes('زود قضاوت'), 'd02: the proverb is selected and explained from the story');
    const d02Art = ['art-garden.jpg', 'art-butterfly.jpg', 'art-walnut.jpg'];
    d02Art.forEach((name) => {
      const asset = `games/farsi-film/d02/img/${name}`;
      assert.ok(exists(asset) && fs.statSync(path.join(root, asset)).size > 50000, `d02: generated art ${name} is present and full size`);
      assert.ok(sw.includes(`'./${asset}'`), `d02: ${name} is precached offline`);
    });
    assert.ok(eng.includes("function figChain(f, prog)") && eng.includes("case 'chain': return figChain(f, prog)"), 'd02: sequential cause-and-effect diagrams use the shared Persian renderer');
    assert.ok(filmCssD02.includes('.mf-guided-now') && filmCssD02.includes('.mf-chain-node.active') && filmCssD02.includes('@keyframes mfPetalFall') && filmCssD02.includes('@keyframes mfWalnutDrop'), 'd02: highlighted board steps, cause-chain and story motion are styled');
    assert.match(filmCssD02, /prefers-reduced-motion:\s*reduce[\s\S]*mf-art-petal[\s\S]*mf-chain-node/ , 'd02: new motion observes reduced-motion preference');
  }
  if (ids.includes('d03')) {
    const lesson = JSON.parse(read('tools/farsi-film/d03.json'));
    const live = read('games/farsi-film/d03/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    const filmCssD03 = read('games/farsi-film/engine.css');
    const scene = (id) => lesson.scenes.find((s) => s.id === id);
    const voice = (id) => scene(id).beats.find((b) => 'say' in b).say;
    assert.equal(lesson.title, 'رازی و ساخت بیمارستان');
    assert.deepEqual(lesson.pages, [26, 33], 'd03: uses the assigned textbook pages 26–33');
    assert.equal(lesson.scenes.length, 10, 'd03: ten scenes cover the story, biography, exercises, vocabulary and poem');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 8, 'd03: the passport counts eight instructional sections');
    assert.ok(scene('s01').card && scene('s10').card, 'd03: title and summary bookend the lesson');
    for (const id of ['s02','s03','s04','s05','s06','s07','s08','s09','s10']) {
      assert.ok(scene(id).externalAudio && scene(id).beats.filter((b) => 's' in b).length === 1, `d03/${id}: one continuous narration take is declared`);
      assert.equal(runtime.timeline.find((x) => x.id === id).cues.length, 1, `d03/${id}: timeline cue matches the continuous take`);
    }
    assert.ok(voice('s02').includes('هرکس گفت جای آن نزدیک خانهٔ خودش باشد') && voice('s03').includes('چند محل') && voice('s04').includes('هوای پاکیزه‌تری'), 'd03: the hospital-site story follows the book’s disagreement, test and inference');
    assert.ok(voice('s05').includes('کارگاه زرگری') && voice('s05').includes('با دقت گوش می‌داد') && voice('s05').includes('به آسانی از آن نمی‌گذشت'), 'd03: Razi’s biography and persistence are grounded in p. 29');
    assert.ok(voice('s06').includes('نادرست') && voice('s06').includes('درست است') && voice('s06').includes('تا چیزی را نمی‌فهمید') && voice('s06').includes('ترتیب رویدادها'), 'd03: p. 30 answers include textual evidence and event ordering');
    assert.equal(scene('s06').beats[0].b[4], 'شماره‌ها به ترتیب: ۱، ۲، ۳، ۵، ۴', 'd03: the textbook’s five event statements are numbered in the correct order');
    assert.ok(voice('s07').includes('زرگر') && voice('s07').includes('رفتگر') && voice('s07').includes('پروردگار') && voice('s07').includes('روزگار') && voice('s07').includes('آموزگار'), 'd03: vocabulary work follows the examples and prompts on p. 31');
    assert.equal(scene('s07').beats[0].b[1], 'رفت + گر = رفتگر؛ پاک‌کردن کوچه و خیابان', 'd03: the written example keeps the book spelling «رفتگر»');
    const poem = scene('s08'), poemBeat = poem.beats.find((b) => 's' in b);
    assert.equal(poem.poemVoice, true);
    assert.equal(poemBeat.b.length, 10, 'd03: all five couplets remain on the board');
    assert.ok(poem.name.includes('خرد رهنمای') && poemBeat.say.includes('خرد رهنمای و خرد دلگشای') && poemBeat.b.includes('خرد رهنمای و خرد دلگشای'), 'd03: p. 32 spelling is exactly «خرد رهنمای و خرد دلگشای» in title, voice and board');
    assert.doesNotMatch(JSON.stringify(poem), /خرد راهنمای/, 'd03: the incorrect transcription «راهنمای» is absent from the poem');
    assert.ok(voice('s09').includes('بلندی، فکری و دانشی') && voice('s09').includes('ویرگول') && voice('s09').includes('آسیب نادانی'), 'd03: answers to both p. 33 reading questions explain meaning and punctuation');
    assert.ok(voice('s10').includes('مشاهده و مقایسه') && voice('s10').includes('پاسخ را با دلیل'), 'd03: closing summary reinforces evidence-based answers');
    const stateDomD03 = new JSDOM('<!doctype html><html><head><meta name="theme-color"></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    stateDomD03.window.eval(eng);
    const ending = runtime.scenes.find((s) => s.id === 's10');
    assert.equal(stateDomD03.window.FARSIFILM._stateAt(ending, 0).view, 'card', 'd03: the ending opens on its title card');
    const summaryBoard = stateDomD03.window.FARSIFILM._stateAt(ending, 1);
    assert.equal(summaryBoard.view, 'solve', 'd03: the final narration transitions to a summary board');
    assert.equal(summaryBoard.lines.length, 6, 'd03: the summary board includes the lesson’s takeaways and teacher credit');
    stateDomD03.window.close();
    const d03Art = ['art-hospital.jpg', 'art-razi-study.jpg', 'art-wisdom.jpg'];
    d03Art.forEach((name) => {
      const asset = `games/farsi-film/d03/img/${name}`;
      assert.ok(exists(asset) && fs.statSync(path.join(root, asset)).size > 50000, `d03: generated art ${name} is present and full size`);
      assert.ok(sw.includes(`'./${asset}'`), `d03: ${name} is precached offline`);
    });
    for (const name of ['q33.jpg','q34.jpg','q35.jpg','q36.jpg','q37.jpg','q38.jpg','q39.jpg','q40.jpg']) {
      assert.ok(sw.includes(`'./games/farsi-film/d03/img/${name}'`), `d03: book crop ${name} is precached for offline use`);
    }
    assert.deepEqual(['s03','s05','s08'].map((id) => scene(id).art.file), ['art-hospital.jpg','art-razi-study.jpg','art-wisdom.jpg'], 'd03: the hospital, Razi and wisdom art are paired in source scene data');
    assert.ok(eng.includes("function figChain") && eng.includes("case 'chain': return figChain"), 'd03: cause and evidence chains render as a sequential diagram');
    assert.ok(filmCssD03.includes('@keyframes mfAirflow') && filmCssD03.includes('@keyframes mfWisdomGlow') && filmCssD03.includes('.mf-chain-node.active'), 'd03: atmospheric motion, wisdom glow and guided diagram states are styled');
    assert.match(filmCssD03, /prefers-reduced-motion:\s*reduce[\s\S]*mf-art-airflow[\s\S]*mf-art-wisdom-glow[\s\S]*mf-chain-node/, 'd03: motion honors reduced-motion preference');
  }
  if (ids.includes('d04')) {
    const lesson = JSON.parse(read('tools/farsi-film/d04.json'));
    const live = read('games/farsi-film/d04/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    const filmCssD04 = read('games/farsi-film/engine.css');
    const scene = (id) => lesson.scenes.find((s) => s.id === id);
    const voice = (id) => scene(id).beats.find((b) => 'say' in b).say;
    assert.equal(lesson.title, 'بازرگان و پسران');
    assert.deepEqual(lesson.pages, [34, 38], 'd04: covers the assigned textbook pages 34–38');
    assert.equal(lesson.scenes.length, 10, 'd04: ten scenes cover the fable, questions, listening and closing');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 8, 'd04: eight instructional sections count toward progress');
    assert.ok(scene('s01').card && scene('s10').card, 'd04: title and summary bookend the film');
    for (const id of ['s02','s03','s04','s05','s06','s07','s08','s09','s10']) {
      assert.ok(scene(id).externalAudio && scene(id).beats.filter((b) => 's' in b).length === 1, `d04/${id}: one continuous narration take is declared`);
      assert.equal(runtime.timeline.find((x) => x.id === id).cues.length, 1, `d04/${id}: one timeline cue matches its narration`);
    }
    assert.ok(voice('s02').includes('زندگیِ راحت') && voice('s02').includes('پاداشِ نیکِ آخرت') && voice('s02').includes('به دیگران ببخش'), 'd04: the three goals and three means follow p. 35');
    assert.ok(voice('s03').includes('اندک‌اندک') && voice('s03').includes('تهیدست') && voice('s04').includes('فروغ آتش') && voice('s05').includes('دانه تا در خاک پنهان'), 'd04: the mountain, fire and seed comparisons are explained from the text');
    assert.ok(voice('s06').includes('نادرست است') && voice('s06').includes('درست است') && voice('s07').includes('پاداش نیک آخرت') && voice('s07').includes('کوشیدن') && voice('s07').includes('کوشش'), 'd04: p. 36–37 answers and the small word-stem note are present');
    assert.ok(voice('s08').includes('شنیدن با گوش دادن فرق دارد') && voice('s08').includes('آگاهانه') && voice('s08').includes('تمرین'), 'd04: the listening skill uses the textbook distinction');
    assert.ok(scene('s09').resource.some((r) => r.url === 'https://www.roshd.ir/503-4-1'), 'd04: the p. 38 QR destination is linked directly');
    assert.ok(scene('s09').resource.some((r) => r.url === 'https://media.roshd.ir/sounds/4300'), 'd04: the official Roshd listening-audio record is linked too');
    assert.ok(voice('s09').includes('شبی سرد') && voice('s09').includes('کرم شب‌تابی دیدند') && voice('s09').includes('با او بدرفتاری کردند') && voice('s09').includes('کلیله و دمنه') && voice('s09').includes('آب در هاون کوبیدن') && voice('s09').includes('تخم افکندن در شوره‌زار'), 'd04: the listening tale and answers follow the published lesson text');
    const listeningBoard = scene('s09').beats[0].b.join(' ');
    assert.ok(listeningBoard.includes('مکان: کوه') && listeningBoard.includes('زمان: شب') && listeningBoard.includes('پرهایش را کندند') && listeningBoard.includes('۳)') && listeningBoard.includes('۶)'), 'd04: the six-cell story table and all six listening answers are on the board');
    assert.ok(scene('s02').resource.some((r) => r.url === 'https://www.roshd.ir/503-4'), 'd04: the lesson-cover QR is linked too');
    const stateDomD04 = new JSDOM('<!doctype html><html><head><meta name="theme-color"></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    stateDomD04.window.eval(eng);
    const ending = runtime.scenes.find((s) => s.id === 's10');
    assert.equal(stateDomD04.window.FARSIFILM._stateAt(ending, 0).view, 'card', 'd04: the ending begins as a summary card');
    const summaryBoard = stateDomD04.window.FARSIFILM._stateAt(ending, 1);
    assert.equal(summaryBoard.view, 'card', 'd04: the closing narration remains on its summary card');
    assert.equal(summaryBoard.lines.length, 6, 'd04: the summary card lists the lesson’s takeaways and teacher credit');
    stateDomD04.window.close();
    for (const name of ['art-merchant.jpg', 'art-seed.jpg', 'art-firefly.jpg']) {
      const asset = `games/farsi-film/d04/img/${name}`;
      assert.ok(exists(asset) && fs.statSync(path.join(root, asset)).size > 50000, `d04: generated art ${name} is present and full size`);
      assert.ok(sw.includes(`'./${asset}'`), `d04: ${name} is precached offline`);
    }
    for (const name of ['q42.jpg','q43.jpg','q44.jpg','q45.jpg']) assert.ok(sw.includes(`'./games/farsi-film/d04/img/${name}'`), `d04: book crop ${name} is precached`);
    assert.equal(scene('s09').art.file, 'art-firefly.jpg', 'd04: the listening-tale illustration is paired in source scene data');
    assert.ok(eng.includes('function resourceHtml') && eng.includes('rel="noopener noreferrer"') && eng.includes('class="mf-resource"'), 'd04: safe, clickable official resource links are supported');
    assert.ok(filmCssD04.includes('.mf-resource:focus-visible') && filmCssD04.includes('@media (prefers-reduced-motion: reduce)'), 'd04: the official resource link is keyboard-visible and existing motion respects reduced-motion');
  }
  if (ids.includes('d05')) {
    const lesson = JSON.parse(read('tools/farsi-film/d05.json'));
    const live = read('games/farsi-film/d05/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    const filmCssD05 = read('games/farsi-film/engine.css');
    const scene = (id) => lesson.scenes.find((s) => s.id === id);
    const voice = (id) => scene(id).beats.find((b) => 'say' in b).say;
    assert.equal(lesson.title, 'چنار و کدوبُن');
    assert.deepEqual(lesson.pages, [39, 46], 'd05: covers printed pages 39–46');
    assert.equal(lesson.scenes.length, 11, 'd05: title, nine teaching sections and summary card');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 9, 'd05: nine teaching sections count toward film progress');
    assert.ok(scene('s01').card && scene('s11').card, 'd05: opening and closing cards bookend the film');
    for (const id of ['s02','s03','s04','s05','s06','s07','s08','s09','s10']) {
      assert.ok(scene(id).externalAudio && scene(id).beats.filter((b) => 's' in b).length === 1, `d05/${id}: one continuous narration take is declared`);
      assert.equal(runtime.timeline.find((x) => x.id === id).cues.length, 1, `d05/${id}: one timeline cue matches its take`);
      const voiceParts = scene(id).beats[0].sayParts || [voice(id)];
      assert.ok(voiceParts.every((part) => part.length <= 1500), `d05/${id}: each narration part fits the speech-generation limit`);
      assert.equal(voiceParts.join(' '), voice(id), `d05/${id}: source chunks reconstruct the complete spoken text`);
    }
    assert.ok(voice('s02').includes('در مدّت بیست روز') && voice('s02').includes('از تنه‌ی درخت پیچ خورد') && !voice('s02').includes('از تندی رشد') && voice('s02').includes('باد مهرگان') && voice('s02').includes('نامرد و مرد کیست') && voice('s02').includes('ناصرخسرو'), 'd05: the poem preserves its source wording, central couplet and attribution');
    for (const q of ['کدوبُن، در کنار چنار رویید.', 'بوته‌ی کدو پس از بیست روز محصول می‌دهد.', 'باد مهرگان، کدو و چنار را از بین می‌برد.', 'در این داستان درخت چنار و بوته‌ی کدو، هر کدام چقدر عمر داشتند؟', 'چرا کدو پس از شنیدن سخن چنار، به او خندید؟', 'به نظر کدو، کاهلی چنار چه بوده است؟', 'چنار قضاوت در مورد خود و بوته‌ی کدو را به چه زمانی موکول کرد؟ چرا؟']) assert.ok(voice('s03').includes(q), `d05: page 40 question is read in full: ${q}`);
    assert.ok(voice('s03').includes('نادرست') && voice('s03').includes('دویست سال و بیشتر') && voice('s03').includes('وزیدن باد مهرگان'), 'd05: page 40 true/false and reading questions are answered from the poem');
    assert.ok(voice('s04').includes('سَروبُن') && voice('s04').includes('چناربُن') && voice('s04').includes('صحنه‌پردازی') && voice('s04').includes('نقد و بررسی'), 'd05: vocabulary prompts and all four play-design steps are covered');
    assert.ok(voice('s05').includes('در روزگاران قدیم در کشور چین') && voice('s05').includes('جارچیان') && voice('s05').includes('بعد از یک سال') && voice('s05').includes('بچّه‌ها از همه جا برای گرفتن دانه‌های گل به قصر امپراتور هجوم آوردند'), 'd05: pages 42–43 retain the complete book wording for Ping and the seed contest');
    assert.ok(voice('s06').includes('هیچ جوانه‌ای در گلدان او نرویید') && voice('s06').includes('جلوی درِ خانه') && voice('s06').includes('دانه‌های گل را پرورش بدهد') && voice('s06').includes('دانه‌ها رشد نکردند'), 'd05: page 43 follows Ping’s attempts through his friend’s remark, with the book’s plural');
    assert.ok(voice('s07').includes('پدر پینگ') && voice('s07').includes('چرا با گلدان خالی آمده‌ای؟') && voice('s07').includes('یک سال از آن مواظبت کردم'), 'd05: the full page 44 palace scene and Ping’s answer are present');
    assert.ok(voice('s08').includes('دانه‌هایی را از کجا آورده‌اید') && voice('s08').includes('دانه‌هایی را که من به شما داده بودم، پخته بود') && voice('s08').includes('درستکاری و شجاعتش') && voice('s08').includes('نورا حق‌پرست') && !voice('s08').includes('دانه‌های این گل‌ها') && !voice('s08').includes('زر'), 'd05: page 45 completes the story with the exact seed wording and credits, without duplicating the next tale');
    const p45Questions = ['امپراتور در چه فصلی دانه‌ی گل‌ها را به بچّه‌ها داد؟ از کجا فهمیدید؟', 'با وجود اینکه گلدان‌ها، پُر از گل‌های خوش‌بو و زیبا بودند، چرا امپراتور خوشحال نبود؟', 'دلیل نگرانی پینگ چه بود؟', 'پینگ چه کارهایی انجام داد تا دانه‌ها به خوبی رشد کنند؟ به ترتیب بیان کنید.', 'با توجّه به متن، جمله‌ها را به ترتیب رویدادها شماره‌گذاری کنید.', 'فکر می‌کنید اگر این مسابقه در زمان ما برگزار می‌شد و پینگ هر هفته، تصویر گلدان دیگر شرکت‌کننده‌ها را در تلویزیون و شبکه‌های اجتماعی می‌دید، چه تصمیمی می‌گرفت؟ چرا؟'];
    p45Questions.forEach((q) => assert.ok(voice('s09').includes(q), `d05: page 45 question is read in full: ${q}`));
    for (const statement of ['امپراتور، دانه‌های مخصوصی را برای کاشتن و پرورش دادن زیباترین گل به بچّه‌ها داد.', 'امپراتور، شجاعت و راست‌گویی پینگ را تحسین کرد.', 'امپراتور می‌خواست جانشینی برای خود انتخاب کند.', 'همه‌ی بچّه‌ها به جز پینگ، با گلدان‌های زیبا در قصر جمع شدند.', 'همه‌ی مردم چین به گل‌ها و گیاهان علاقه‌ی زیادی داشتند.']) assert.ok(voice('s09').includes(statement), `d05: page 45 ordering statement is read in full: ${statement}`);
    assert.ok(scene('s09').animateSteps && scene('s09').beats[0].sayParts.length === 3, 'd05: the six-question section is staged in guided steps and split into three TTS-safe takes');
    assert.deepEqual(scene('s09').fig.guide.nodes, ['بهار؟','دانهٔ پخته','نگرانی','مراقبت','ترتیب','درستکاری'], 'd05: each of the six complete questions remains as a guide step under its story scene');
    assert.deepEqual(scene('s09').fig.guide.seq, [0,1,2,3,4,5]);
    for (const [id, mood] of [['s02','thoughtful'],['s03','curious'],['s05','wonder'],['s06','concern'],['s07','courage'],['s08','joy'],['s09','thoughtful'],['s10','curious']]) assert.equal(scene(id).emotion, mood, `d05/${id}: narrative emotion is explicit`);
    assert.ok(voice('s09').includes('فصلِ دادن دانه‌ها صریحاً نام برده نشده') && voice('s09').includes('دانه‌هایی را که من به شما داده بودم، پخته بود') && voice('s09').includes('شماره‌های جمله‌ها در ترتیب فهرست کتاب: پنج، سه، یک، چهار، دو') && voice('s09').includes('پاداش او برای درستکاری و شجاعت بود، نه ظاهرِ گل'), 'd05: all six complete page 45 questions get source-based answers, with the corrected event order and inference qualified');
    assert.ok(voice('s10').includes('آن را بِبُرد') && voice('s10').includes('ریشه‌ی فلان درخت') && voice('s10').includes('محمّد عوفی'), 'd05: page 46 tale and attribution are retained');
    assert.ok(voice('s10').includes('پیام این حکایت، با کدام یک از مثل‌های زیر، ارتباط دارد، دلیل انتخاب خود را توضیح دهید.'), 'd05: the full page 46 proverb question is read');
    for (const option of ['دروغ‌گو، دشمن خداست', 'نابرده رنج، گنج میسّر نمی‌شود', 'بار کج به منزل نمی‌رسد', 'پیش غازی و معلّق‌بازی']) assert.ok(voice('s10').includes(option), `d05: page 46 proverb choice is read in full: ${option}`);
    assert.ok(voice('s10').includes('پیش غازی و معلّق‌بازی') && voice('s10').includes('حاکم با زیرکی سرنخ را دنبال کرد'), 'd05: a sample choice is explained with a reason');
    const stateDomD05 = new JSDOM('<!doctype html><html><head><meta name="theme-color"></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    stateDomD05.window.eval(eng);
    const ending = runtime.scenes.find((s) => s.id === 's11');
    assert.equal(stateDomD05.window.FARSIFILM._stateAt(ending, 0).view, 'card', 'd05: closing summary begins on its title card');
    assert.equal(stateDomD05.window.FARSIFILM._stateAt(ending, 1).view, 'card', 'd05: the summary remains a card while the sign-off is spoken');
    assert.ok(stateDomD05.window.FARSIFILM._stateAt(ending, 1).lines.some((line) => line.t.includes('مهدی شریفیان')), 'd05: closing card includes teacher credit');
    stateDomD05.window.close();
    for (const name of ['art-gourd.jpg', 'art-empty-pot.jpg', 'art-cunning.jpg']) {
      const asset = `games/farsi-film/d05/img/${name}`;
      assert.ok(exists(asset) && fs.statSync(path.join(root, asset)).size > 50000, `d05: generated illustration ${name} is present`);
      assert.ok(sw.includes(`'./${asset}'`), `d05: ${name} is precached offline`);
    }
    for (const name of ['q46.jpg','q47.jpg','q48.jpg','q49.jpg','q50.jpg','q51.jpg','q52.jpg','q53.jpg']) {
      assert.ok(sw.includes(`'./games/farsi-film/d05/img/${name}'`), `d05: crop ${name} is precached`);
    }
    assert.deepEqual(['s04','s07','s10'].map((id) => scene(id).art.file), ['art-gourd.jpg','art-empty-pot.jpg','art-cunning.jpg'], 'd05: poem, story and anecdote art are paired in source scene data');
    assert.ok(eng.includes('function storyMotionHtml(sc, art)') && eng.includes('function followArtPath') && eng.includes('getPointAtLength') && eng.includes('function updateStoryMotion') && eng.includes("ul.classList.toggle('mf-guided-steps'") && filmCssD05.includes('.mf-reference-list li.mf-guided-now'), 'd05: illustrated gourd, Ping and clue paths move with narration; guided answer steps highlight in the right-hand reference column');
    assert.ok(build.includes('def external_sources') && build.includes('def assemble_external_audio') && build.includes('sayParts'), 'd05: raw TTS chunks assemble into one timeline-ready scene track');
    assert.ok(eng.includes("stage.classList.add('mf-playing')") && eng.includes("stage.classList.remove('mf-playing')") && eng.includes('clock += dt * RATE'), 'd05: scene motion follows play/pause and playback speed');
    assert.ok(filmCssD05.includes('.mf-art-emotion small') && filmCssD05.includes('.mf-vine-progress') && filmCssD05.includes('.mf-ping-progress') && filmCssD05.includes('.mf-clue-progress'), 'd05: emotion labels and story-specific motion paths are visibly styled');
    assert.ok(filmCssD05.includes('.stage:not(.mf-playing)') && filmCssD05.includes('.stage.mf-playing') && filmCssD05.includes('@media (prefers-reduced-motion: reduce)'), 'd05: movement pauses with the film and respects reduced-motion');
  }
  if (ids.includes('d06')) {
    const lesson = JSON.parse(read('tools/farsi-film/d06.json'));
    const live = read('games/farsi-film/d06/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    const scene = (id) => lesson.scenes.find((s) => s.id === id);
    const voice = (id) => scene(id).beats.filter((b) => 'say' in b).map((b) => b.say).join(' ');
    assert.equal(lesson.title, 'سرود ملی');
    assert.equal(lesson.cardTitle, 'درس ششم: سرود ملی');
    assert.deepEqual(lesson.pages, [48, 54], 'd06: uses printed textbook pages 48–54');
    assert.equal(lesson.scenes.length, 12, 'd06: title, ten instructional sections and summary card');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 10, 'd06: the passport counts ten instructional sections');
    assert.ok(scene('s01').card && scene('s12').card, 'd06: title and summary bookend the film');
    const d06Css = read('games/farsi-film/engine.css');
    for (const motion of ['anthem','language','calligraphy','poem']) {
      assert.ok(eng.includes(`${motion}: 'M`) && d06Css.includes(`.mf-motion-${motion}-progress`), `d06: ${motion} has a supported animated story path`);
    }
    assert.ok(eng.includes('mf-d06-note') && eng.includes('mf-d06-language-ribbon') && eng.includes('mf-d06-poem-petal') && d06Css.includes('@keyframes mfD06Ribbon') && d06Css.includes('@keyframes mfD06Petal'), 'd06: anthem, Persian-language and poem scenes have dedicated motion details');
    assert.ok(d06Css.includes('.stage:not(.mf-playing)') && d06Css.includes('@media (prefers-reduced-motion: reduce)'), 'd06: animation follows play/pause and respects reduced-motion');
    for (const id of lesson.scenes.map((s) => s.id)) {
      const sc = scene(id), tl = runtime.timeline.find((x) => x.id === id);
      const spoken = sc.beats.filter((b) => 's' in b);
      assert.ok(sc.externalAudio, `d06/${id}: the prebuilt narration track is declared`);
      assert.ok(spoken.every((b) => (b.say || b.s).length <= 1500), `d06/${id}: each narration take fits the speech-generation limit`);
      if (sc.externalAudioParts) assert.equal(tl.cues.length, spoken.length, `d06/${id}: each separate answer take has its own board cue`);
      else assert.equal(spoken.length, 1, `d06/${id}: continuous narration uses one spoken beat`);
      assert.equal(tl.cues.length, spoken.length, `d06/${id}: timeline cue count matches spoken beats`);
      assert.equal(tl.ends.length, spoken.length, `d06/${id}: every spoken beat has an end time`);
      assert.ok(Math.abs(tl.cues[0] - 0.5) < 0.01, `d06/${id}: narration starts after the synchronized half-second lead-in`);
      assert.ok(tl.cues.every((cue, i) => i === 0 || cue > tl.cues[i - 1]), `d06/${id}: narration cues are strictly ordered`);
      assert.ok(tl.ends.every((end, i) => end > tl.cues[i] && (i === tl.ends.length - 1 || end < tl.cues[i + 1])), `d06/${id}: each board cue spans only its own narration beat`);
    }
    assert.ok(voice('s02').includes('سر زد از افق، مهر خاوران') && voice('s02').includes('به اهتزاز در آمد') && voice('s02').includes('پاینده، مانی و جاودان') && voice('s02').includes('بهمن، فرِّ ایمان ماست. پیامت ای امام') && !voice('s02').includes('فروغ ایمان ماست') && scene('s02').beats[0].b.includes('بهمن، فرِّ ایمان ماست. پیامت ای امام') && scene('s02').beats[0].b.includes('پاینده، مانی و جاودان') && voice('s02').includes('گردن‌آویز طلا') && voice('s02').includes('پیروزی او را تبریک می‌گفتند'), 'd06: p. 48 keeps the anthem’s exact «فرِّ ایمان» wording on speech and board, plus the athlete’s story');
    assert.ok(voice('s03').includes('خلاصهٔ افتخارات، عظمت‌ها و خواسته‌های یک ملت') && voice('s03').includes('گذشته‌ها، آرزوها، پیروزی‌ها و اعتقادات') && voice('s03').includes('از این کلمه‌ها چه می‌فهمیم؟') && scene('s03').beats[0].b.includes('و جمهوری اسلامی ایران'), 'd06: p. 49 explains the anthem as a mirror, keeps its question, and displays the full keyword list');
    assert.ok(voice('s04').includes('پایندگی و جاودانگی ملّت و کشور') && voice('s04').includes('خوشا مرز ایران عنبر نسیم') && voice('s04').includes('به باغ اندرون، لاله و سنبل است') && voice('s04').includes('پرچم هر کشور نشانهٔ استقلال آن کشور است') && voice('s04').includes('در مسابقات ورزشی، سرود ملی کشورِ برنده نواخته می‌شود') && voice('s04').includes('منظور نویسنده از «کار» چیست؟') && voice('s04').includes('برای آزادی و استقلال یک کشور چه کارهایی باید انجام داد؟'), 'd06: p. 50 prose, the complete «خوشا مرز ایران» poem, statements and comprehension prompts are read');
    assert.equal(scene('s04').beats.length, 4, 'd06: p. 50 prose, poem, true-false answers and comprehension answers have aligned cues');
    assert.ok(scene('s04').externalAudioParts, 'd06: each page-50 sub-section has its own narration take');
    assert.ok(voice('s04').includes('می‌درخشد. در آینده نیز') && !voice('s04').includes('می‌درخشد، در آینده نیز'), 'd06: p. 50 keeps the printed full stop and separate sentences');
    assert.deepEqual(scene('s04').beats[0].b, ['سرود ملی کشورمان با دعا برای پایندگی و جاودانگی ملّت و کشور پایان می‌یابد.','کشوری که با تاریخ کهن و افتخارات بزرگ خود در جهان می‌درخشد.','در آینده نیز به یاری خدا، با گام‌های استوار فرزندان خویش، به سوی سازندگی و سربلندی به پیش خواهد رفت.'], 'd06: the three p. 50 prose lines preserve the printed full stop and separate sentences');
    assert.deepEqual(scene('s04').beats[1].b, ['خوشا مرز ایران عنبر نسیم','که خاکش گرامی‌تر از زر و سیم','هوایش موافق به هر آدمی','زمینش سراسر پر از خرمی','همه بوستانش سراسر گل است','به باغ اندرون، لاله و سنبل است'], 'd06: every printed line of «خوشا مرز ایران» is displayed while read');
    assert.equal(scene('s04').beats[2].b.length, 3, 'd06: all three true-false answers are displayed');
    assert.equal(scene('s04').beats[3].b.length, 4, 'd06: all four suggested comprehension answers remain on the board');
    assert.ok(scene('s04').beats[3].b.every((line) => line.includes('پاسخ پیشنهادی:')), 'd06: p. 50 comprehension answers are labeled as suggestions, not a printed answer key');
    assert.ok(!voice('s04').includes('پرسش ۵') && !voice('s04').includes('پرسش پنج') && !voice('s10').includes('پرسش ۵') && !voice('s10').includes('پرسش پنج'), 'd06: the dotted fifth row on p. 50 is not invented as a question');
    assert.ok(!scene('s04').poemVoice, 'd06: mixed prose, poem and exercise narration does not falsely claim poem-only timing');
    assert.ok(voice('s05').includes('زبان فارسی، زبان ملی کشور ماست') && voice('s05').includes('وحدت و یکپارچگی') && voice('s05').includes('هر یک از زبان‌های مادری و محلی وطن ما، گنجینه‌ای باارزش هستند') && scene('s05').beats[0].b.some((line) => line.includes('گنجینه‌ای باارزش')), 'd06: p. 51 preserves the Persian-language section and the singular «گنجینه‌ای باارزش» wording');
    assert.ok(voice('s06').includes('یک، اندیشیدن') && voice('s06').includes('دو، یافتن') && voice('s06').includes('سه، شناختن') && voice('s06').includes('بار دیگر شعر را نزد خود بخوانیم') && !voice('s06').includes('از بر بخوانیم') && voice('s06').includes('چهار، خواندن'), 'd06: all four textbook steps, including the printed «نزد خود بخوانیم», are taught');
    assert.deepEqual(scene('s07').beats[0].b, ['ای ایران، ای مرز پرگهر','ای خاکت سرچشمهٔ هنر','دور از تو اندیشهٔ بدان','پاینده مانی تو جاودان','ای دشمن، ار تو سنگ خاره‌ای، من آهنم','جان من فدای خاک پاک میهنم','مهر تو چون شد پیشه‌ام','دور از تو نیست اندیشه‌ام','در راه تو، کی ارزشی دارد این جان ما؟','پاینده باد خاک ایران ما'], 'd06: page 52 preserves all ten printed lines of «ای ایران»');
    assert.deepEqual(scene('s08').beats[0].b, ['سنگ کوهت دُرّ و گوهر است','خاک دشتت بهتر از زر است','مهرت از دل، کی برون کنم؟','برگو، بی‌مهر تو چون کنم؟','تا گردش زمین و دور آسمان پاست','نور ایزدی همیشه رهنمای ماست','مهر تو چون شد پیشه‌ام','دور از تو نیست اندیشه‌ام','در راه تو، کی ارزشی دارد این جان ما؟','پاینده باد خاک ایران ما'], 'd06: page 53 preserves all ten printed lines of the poem continuation');
    assert.deepEqual(scene('s09').beats[0].b, ['ایران، ای خرّم‌بهشت من','روشن از تو سرنوشت من','گر آتش بارد به پیکرم','جز مهر تو در دل نپرورم','از آب و خاک و مهر تو سرشته شد گلم','مهر اگر برون رود گلی شود دلم','مهر تو چون شد پیشه‌ام','دور از تو نیست اندیشه‌ام','در راه تو، کی ارزشی دارد این جان ما؟','پاینده باد خاک ایران ما'], 'd06: page 54 preserves all ten printed lines, including «سرشته شد گلم»');
    assert.ok(voice('s07').includes('ای ایران، ای مرز پرگهر') && voice('s07').includes('پاینده باد خاک ایران ما'), 'd06: poem opening and refrain follow the book wording');
    assert.ok(voice('s08').includes('سنگ کوهت دُرّ و گوهر است') && voice('s08').includes('نور ایزدی همیشه رهنمای ماست') && voice('s08').includes('تا گردش زمین و دور آسمان پاست') && !voice('s08').includes('به‌پاست'), 'd06: p. 53 keeps the mountain, plain, guidance and exact «پاست» wording');
    assert.ok(voice('s09').includes('از آب و خاک و مهر تو سرشته شد گِلم') && voice('s09').includes('مهر اگر برون رود گِلی شود دلم') && voice('s09').includes('پاینده باد خاک ایران ما') && !voice('s09').includes('سرشته شدم'), 'd06: p. 54 keeps the exact printed line «سرشته شد گلم» in the complete final poem');
    assert.ok(scene('s07').poemVoice && scene('s08').poemVoice && scene('s09').poemVoice, 'd06: the three poem-only takes highlight their verses in time');
    assert.equal(scene('s10').beats.length, 5, 'd06: all five page-50 answer sections stay distinct for cue alignment');
    assert.ok(scene('s10').beats[0].b[1].includes('ملّت و کشورمان'), 'd06: the page-50 true/false board retains «ملّت و کشورمان» exactly');
    assert.ok(scene('s10').beats.slice(1).every((b) => Array.isArray(b.b) && Array.isArray(b.a) && b.a.join(' ').length > b.b.join(' ').length && b.a[0].startsWith('پاسخ پیشنهادی:')), 'd06: every page-50 comprehension prompt displays a labeled suggested answer, not a keyword or answer key');
    assert.ok(scene('s10').beats[4].a.join(' ').includes('باید با همکاری، ازخودگذشتگی و ایثار') && scene('s10').beats[4].a.join(' ').includes('فداکاری و سخت‌کوشی'), 'd06: the national-freedom answer is a complete, writable sentence');
    assert.equal(scene('s11').beats.length, 2, 'd06: both page-54 comprehension answers have separate cues');
    assert.ok(scene('s11').beats.every((b) => Array.isArray(b.a) && b.a.join(' ').length > b.b.join(' ').length), 'd06: page-54 answers are fully written on the board');
    assert.ok(scene('s11').beats[1].a.join(' ').includes('پاسخِ دیگری هم با دلیل از شعر پذیرفتنی است') && scene('s11').beats[1].a.join(' ').includes('حسین گل‌گلاب') && voice('s11').includes('در متن شعر، «خاک ایران» به چه چیزهایی تشبیه شده است؟') && voice('s11').includes('کدام بندِ شعر، قشنگ‌تر از بقیه بود، چرا؟') && voice('s11').includes('پاسخ استنباطی از شعر:') && voice('s11').includes('نه کلید چاپی کتاب'), 'd06: open-ended answer guidance, both textbook questions and poet attribution stay visible and narrated');
    const stateDomD06 = new JSDOM('<!doctype html><html><head><meta name="theme-color"></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    stateDomD06.window.eval(eng);
    const proseState50 = stateDomD06.window.FARSIFILM._stateAt(scene('s04'), 1);
    assert.equal(proseState50.lines.length, 3, 'd06: the full page-50 prose is rendered at its own narration cue');
    const poemState50 = stateDomD06.window.FARSIFILM._stateAt(scene('s04'), 2);
    assert.deepEqual(Array.from(poemState50.lines.slice(-6), (line) => line.t), ['خوشا مرز ایران عنبر نسیم','که خاکش گرامی‌تر از زر و سیم','هوایش موافق به هر آدمی','زمینش سراسر پر از خرمی','همه بوستانش سراسر گل است','به باغ اندرون، لاله و سنبل است'], 'd06: all six p. 50 poem lines render on the board at their narration cue');
    const answerState04 = stateDomD06.window.FARSIFILM._stateAt(scene('s04'), 4);
    assert.ok(answerState04.lines.some((line) => line.t.includes('برای آزادی و استقلال یک کشور چه کارهایی باید انجام داد؟') && line.t.includes('باید همکاری کرد')), 'd06: page-50 answers reach the player state in full');
    const answerState50 = stateDomD06.window.FARSIFILM._stateAt(scene('s10'), 5);
    assert.ok(answerState50.lines.some((line) => line.ans && line.t.includes('باید با همکاری، ازخودگذشتگی و ایثار') && line.t.includes('فداکاری و سخت‌کوشی')), 'd06: the player state actually renders the full page-50 answer line');
    const answerState54 = stateDomD06.window.FARSIFILM._stateAt(scene('s11'), 2);
    assert.ok(answerState54.lines.some((line) => line.ans && line.t.includes('پاسخ نمونه:') && line.t.includes('ارزش و زیبایی سرزمینم را نشان می‌دهد')), 'd06: the player state actually renders the complete page-54 model answer');
    const ending = runtime.scenes.find((s) => s.id === 's12');
    assert.equal(stateDomD06.window.FARSIFILM._stateAt(ending, 0).view, 'card', 'd06: summary opens on its title card');
    const endState = stateDomD06.window.FARSIFILM._stateAt(ending, 1);
    assert.equal(endState.view, 'card', 'd06: summary narration stays on the closing card');
    assert.ok(endState.lines.some((line) => line.t.includes('مهدی شریفیان')), 'd06: the closing card includes the teacher credit');
    stateDomD06.window.close();
    for (const name of ['art-anthem.jpg','art-language.jpg','art-iran-poem.jpg']) {
      const asset = `games/farsi-film/d06/img/${name}`;
      assert.ok(exists(asset) && fs.statSync(path.join(root, asset)).size > 50000, `d06: generated illustration ${name} is present and full size`);
      assert.ok(sw.includes(`'./${asset}'`), `d06: ${name} is precached for offline use`);
    }
    for (const name of ['q54.jpg','q55.jpg','q56.jpg','q57.jpg','q58.jpg','q59.jpg','q60.jpg']) assert.ok(sw.includes(`'./games/farsi-film/d06/img/${name}'`), `d06: book crop ${name} is precached`);
    assert.ok(lesson.scenes.filter((s) => !s.card).every((s) => s.fig && s.animateSteps), 'd06: every teaching section has an animated instructional figure');
  }
  if (ids.includes('d08')) {
    const lesson = JSON.parse(read('tools/farsi-film/d08.json'));
    const live = read('games/farsi-film/d08/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    const scene = (sid) => lesson.scenes.find((s) => s.id === sid);
    const voice = (sid) => scene(sid).beats.filter((b) => 'say' in b).map((b) => b.say).join(' ');
    assert.equal(lesson.title, 'دفاع از میهن');
    assert.deepEqual(lesson.pages, [57, 68], 'd08: uses printed textbook pages 57–68');
    assert.equal(lesson.scenes.length, 15, 'd08: title, thirteen teaching sections and summary card');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 13, 'd08: thirteen teaching sections count toward progress');
    assert.ok(scene('s01').card && scene('s15').card, 'd08: opening and signed summary cards bookend the film');
    const cropPage = new Map();
    lesson.scenes.forEach((sc) => {
      if (sc.img) cropPage.set(sc.img, sc.page);
      (sc.extraImgs || []).forEach((img) => cropPage.set(img.file, img.page));
    });
    for (let page = 57, crop = 61; page <= 68; page++, crop++) {
      assert.equal(cropPage.get(`q${crop}`), page, `d08: q${crop} is presented with its printed page ${page}`);
    }
    assert.deepEqual(scene('s03').bookPages, [58,59], 'd08: the dawn evidence on p. 59 is shown with the p. 58 passage');
    assert.deepEqual(scene('s04').bookPages, [59,60], 'd08: the p. 59 continuation and p. 60 illustration are both available in the story scene');
    assert.deepEqual(scene('s11').bookPages, [64,65], 'd08: the p. 65 visit to scholars is shown with Rais Ali’s life story');
    assert.deepEqual(scene('s12').bookPages, [65,66,67], 'd08: the p. 65 occupation, p. 66 battle and p. 67 letter are shown together');
    assert.equal(scene('s11').art.file, 'art-raisali-coast.jpg', 'd08: childhood scene uses coastal upbringing art');
    assert.equal(scene('s12').art.file, 'art-raisali-v2.jpg', 'd08: captured officer scene uses the water-giving illustration');
    assert.equal(scene('s13').art.file, 'art-raisali-coast.jpg', 'd08: page-67 life questions use the coastal upbringing illustration');
    assert.equal(scene('s05').art.file, 'art-encirclement-v1.jpg', 'd08: the night ambush uses its own scene-specific illustration');
    assert.ok(eng.includes('function bookThumbs(sc)') && eng.includes('data-book-image=') && eng.includes('openZoom(button.getAttribute(\'data-book-image\'))'), 'd08: multiple printed-page crops can be opened individually from one scene');
    const d08Renderer = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    d08Renderer.window.eval(eng);
    d08Renderer.window.FARSIFILM.data({ id: 'd08' });
    const d08Frames = {};
    for (const sid of ['s02','s03','s04','s05']) {
      const image = d08Renderer.window.FARSIFILM._figStoryboard(scene(sid).fig, .65);
      d08Frames[sid] = new JSDOM(image, { contentType: 'image/svg+xml' });
      assert.ok(d08Frames[sid].window.document.querySelector('.mf-lesson-storyboard-d08'), `d08/${sid}: scene-specific battlefield SVG parses`);
    }
    const frame02 = d08Frames.s02.window.document;
    assert.ok(frame02.querySelector('.mf-d08-ariobarzan') && frame02.querySelector('.mf-d08-persian') && frame02.querySelector('.mf-d08-macedonian') && frame02.querySelector('.d08-s02-army-path'), 'd08/s02: Ariobarzan holds the high pass above Alexander’s advancing column');
    const frame03 = d08Frames.s03.window.document;
    assert.ok(frame03.querySelector('#mfD08DawnSky') && frame03.querySelector('.mf-d08-s03-sunrise[data-mf-reveal]') && frame03.querySelector('.d08-s03-ascent-path') && frame03.querySelector('.d08-s03-column-path'), 'd08/s03: dawn, the narrow approach and the defenders’ ascent are staged together');
    const frame04 = d08Frames.s04.window.document;
    assert.ok(frame04.querySelector('.d08-s04-army-in-path') && frame04.querySelector('.d08-s04-rock-one-path') && frame04.querySelector('.d08-s04-rock-two-path') && frame04.querySelector('.d08-s04-retreat-path'), 'd08/s04: the first attack enters the gorge, rocks block it, and the column retreats');
    assert.deepEqual([...frame04.querySelectorAll('.mf-d08-rolling-rock[data-mf-spin]')].map((rock) => Number(rock.getAttribute('data-mf-spin'))), [540, -420], 'd08/s04: boulders roll along their narrated downhill routes');
    const frame05 = d08Frames.s05.window.document;
    assert.ok(frame05.querySelector('.mf-d08-captive-guide') && frame05.querySelector('.d08-s05-hidden-path') && frame05.querySelector('.d08-s05-west-flank-path') && frame05.querySelector('.d08-s05-east-flank-path') && frame05.querySelector('.mf-d08-s05-defender'), 'd08/s05: the captured guide reveals the night trail as forces close in on defenders who stand firm');
    Object.values(d08Frames).forEach((frame) => frame.window.close());
    d08Renderer.window.close();
    for (const [sid, text] of [
      ['s02','فردوسی'], ['s02','کوروش'], ['s03','سپیده‌دم'], ['s04','اسدالله شعبانی'],
      ['s06','حسن باقری'], ['s07','درست‌ونادرست'], ['s08','تخت‌جمشید'], ['s10','ایران‌دوست'],
      ['s11','اسب‌سواری'], ['s11','از نشست‌وبرخاست با آنان چیزهای زیادی آموخت'],
      ['s12','هندوانهٔ قرمز دل روزه‌داران را خنک می‌کرد'], ['s12','پرچم انگلیس را بر بام امیریه دید'],
      ['s12','رفتار جوانمردانه'], ['s13','پنج فرسخی بوشهر'],
      ['s13','منبع معتبر'], ['s14','علی‌اکبر دهخدا'], ['s14','میهن‌دوستی، نشانهٔ ایمان است'],
      ['s15','مهدی شریفیان']
    ]) assert.ok(voice(sid).includes(text), `d08/${sid}: expected book fact or answer is present: ${text}`);
    assert.ok(scene('s13').beats[0].b.length >= 6 && scene('s13').beats[0].a.length >= 2, 'd08: all six p. 67 questions include evidence and research guidance');
    assert.ok(scene('s14').beats[0].b.join(' ').includes('وطن‌داری آموز از ماکیان'), 'd08: page-68 anecdote keeps the quoted couplet on the board');
    for (const sid of lesson.scenes.map((s) => s.id)) {
      const sc = scene(sid), tl = runtime.timeline.find((x) => x.id === sid);
      assert.ok(sc.externalAudio, `d08/${sid}: one prepared narration take is declared`);
      assert.equal(sc.beats.filter((b) => 's' in b).length, 1, `d08/${sid}: narration remains a single continuous take`);
      assert.equal(tl.cues.length, 1, `d08/${sid}: one timeline cue matches the take`);
      assert.equal(tl.ends.length, 1, `d08/${sid}: narration has one ending cue`);
      assert.ok(Math.abs(tl.cues[0] - 0.5) < 0.01 && tl.ends[0] > tl.cues[0], `d08/${sid}: board timing follows the real take`);
    }
    for (const motion of ['pass','stones','encircle','heroes','kindness','home','word','coast']) {
      assert.ok(eng.includes(`${motion}: 'M`) && read('games/farsi-film/engine.css').includes(`.mf-motion-${motion}-progress`), `d08: ${motion} has an animated story path`);
    }
    const d08Art = ['art-pass-v2.jpg','art-rocks-v2.jpg','art-encirclement-v1.jpg','art-raisali-coast.jpg','art-raisali-v2.jpg','art-vatan-dosti.jpg'];
    for (const name of d08Art) {
      const asset = `games/farsi-film/d08/img/${name}`;
      assert.ok(exists(asset) && fs.statSync(path.join(root, asset)).size > 50000, `d08: full-size illustration ${name} is present`);
      assert.ok(sw.includes(`'./${asset}'`), `d08: ${name} is precached offline`);
    }
    for (let page = 61; page <= 72; page++) {
      const name = `q${page}.jpg`;
      assert.ok(sw.includes(`'./games/farsi-film/d08/img/${name}'`), `d08: printed-page crop ${name} is precached`);
    }
    const stateDomD08 = new JSDOM('<!doctype html><html><head><meta name="theme-color"></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    stateDomD08.window.eval(eng);
    const ending = runtime.scenes.find((s) => s.id === 's15');
    const endState = stateDomD08.window.FARSIFILM._stateAt(ending, 1);
    assert.equal(endState.view, 'card', 'd08: signed summary remains on the closing card');
    assert.ok(endState.lines.some((line) => line.t.includes('مهدی شریفیان')), 'd08: closing card includes teacher credit');
    stateDomD08.window.close();
  }
  if (ids.includes('d09')) {
    const lesson = JSON.parse(read('tools/farsi-film/d09.json'));
    const live = read('games/farsi-film/d09/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    const scene = (sid) => lesson.scenes.find((s) => s.id === sid);
    const voice = (sid) => scene(sid).beats.filter((b) => 'say' in b).map((b) => b.say).join(' ');
    const track = (sid) => runtime.timeline.find((t) => t.id === sid);
    assert.equal(lesson.title, 'نام‌آوران دیروز، امروز، فردا');
    assert.deepEqual(lesson.pages, [70,77], 'd09: uses printed textbook pages 70–77, not the PDF index');
    assert.equal(lesson.scenes.length, 9, 'd09: opening, seven teaching sections and signed summary');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 7, 'd09: progress counts seven teaching sections');
    assert.ok(scene('s01').card && scene('s09').card, 'd09: title and signed summary cards bookend the film');
    const cropPage = new Map();
    lesson.scenes.forEach((sc) => {
      if (sc.img) cropPage.set(sc.img, sc.page);
      (sc.extraImgs || []).forEach((img) => cropPage.set(img.file, img.page));
    });
    for (let page = 70, crop = 73; page <= 77; page++, crop++) {
      assert.equal(cropPage.get(`q${crop}`), page, `d09: q${crop} is shown with printed page ${page}`);
    }
    assert.deepEqual(scene('s02').bookPages, [70,71], 'd09: the opening bookstore passage follows p. 70–71');
    assert.deepEqual(scene('s03').bookPages, [71,72], 'd09: shelf, book and historical figures follow p. 71–72');
    assert.deepEqual(scene('s04').bookPages, [73,74], 'd09: story ending and exercises follow p. 73–74');
    assert.deepEqual(scene('s05').bookPages, [74,75], 'd09: language examples and sentence expansion follow p. 74–75');
    assert.deepEqual(scene('s06').bookPages, [75], 'd09: listening instructions and nine questions stay on p. 75');
    assert.deepEqual(scene('s07').bookPages, [76], 'd09: complete poem is shown on p. 76');
    assert.deepEqual(scene('s08').bookPages, [77], 'd09: reading and comprehension follow p. 77');
    assert.ok(scene('s03').externalAudio && !scene('s03').externalAudioParts && scene('s03').beats.filter((b) => 's' in b).length === 1, 'd09/s03: the story remains one continuous take');
    assert.ok(scene('s04').externalAudio && scene('s04').externalAudioParts && scene('s04').beats.filter((b) => 's' in b).length === 2, 'd09/s04: the story/true-false and comprehension cues use two aligned takes');
    const takes = lesson.scenes.flatMap((sc) => sc.beats.filter((b) => 's' in b));
    assert.equal(takes.length, 10, 'd09: nine scenes produce ten narration takes because s04 has two parts');
    assert.ok(lesson.scenes.every((sc) => sc.externalAudio), 'd09: each scene uses its prepared narration take');
    assert.ok(takes.every((b) => typeof b.say === 'string' && b.say.length <= 1500), 'd09: every prepared narration take stays within the speech-generation limit');
    assert.equal(scene('s02').beats[0].sayParts.length, 4, 'd09/s02: long source narration is split into four buildable source-aligned takes');
    assert.equal(scene('s02').beats[0].sayParts.join(''), voice('s02'), 'd09/s02: audio chunks preserve the complete source wording verbatim');
    assert.ok(voice('s02').includes('بعد از ظهر یکی از روزهای پایانیِ فروردین') && voice('s02').includes('نه، مزاحمتان نمی‌شویم'), 'd09: opening prose preserves the printed spring and bookstore dialogue');
    assert.ok(voice('s03').includes('چهره‌های رشید و دلاورانِ دورانِ هشت سال دفاعِ مقدس') && voice('s03').includes('شهید مجید شهریاری') && voice('s03').includes('بقیه را بگذار برای بعد'), 'd09: book title, historical figures and the page-72 scene ending are narrated');
    assert.ok(voice('s04').includes('مصطفی به مادرش می‌گفت: مامانی') && voice('s04').includes('حتی اگر جلسه بود') && voice('s04').includes('بر سر خواندن کتاب، کشمکشی پدید نیاید'), 'd09: p. 73 story and exact comprehension quotation are retained');
    assert.ok(voice('s05').includes('مردی تقریباً پنجاه‌ساله و فردی خوش‌اخلاق و بسیار محترم بود') && voice('s05').includes('کتاب‌ها را که منظم و خوش‌نما چیده شده بودند') && voice('s05').includes('دو پاسخِ نمونه، نه یگانه'), 'd09: all printed language comparisons and open sample answers are represented');
    assert.ok(scene('s06').resource[0].url === 'https://www.roshd.ir/503-9-1' && voice('s06').includes('پاسخِ ساختگی نمی‌سازیم'), 'd09: the p. 75 official QR link is preserved and story-dependent answers are not guessed');
    assert.ok(scene('s07').poemVoice && scene('s07').name.includes('هوشنگ ابتهاج') && scene('s07').name.includes('سایه'), 'd09: complete poem scene credits Houshang Ebtehaj (Sayeh)');
    assert.deepEqual(scene('s07').beats[0].b, [
      'ایران، ای سرای امید','بر بامت سپیده دمید','بنگر کزین رهِ پرخون','خورشیدِ خجسته رسید',
      'اگرچه دل‌ها پرخون است','شکوهِ شادی افزون است','سپیدهٔ ما گلگون است','که دستِ دشمن در خون است',
      'ای ایران، غمت مرساد','جاویدان، شکوهِ تو باد','راهِ ما راهِ حق، راهِ بهروزی است','اتحاد، اتفاق، رمزِ پیروزی است',
      'صلح و آزادی','جاودانه در جهان، خوش باد','یادگارِ خونِ عاشقان، ای بهار','ای بهارِ تازه، جاودان در این چمن شکفته باد'
    ], 'd09: the sixteen printed poem lines are complete, ordered and spelled as on p. 76');
    assert.ok(voice('s08').includes('اتحاد، اتفاق، رمزِ پیروزی است') && voice('s08').includes('هم‌صدا (هم‌نوا، هم‌آوا)'), 'd09: p. 77 model answer and group-reading instruction are narrated');
    assert.equal(track('s03').cues.length, 1, 'd09/s03: one continuous story take maps to one cue');
    assert.equal(track('s04').cues.length, 2, 'd09/s04: two separate takes map to two timeline cues');
    assert.equal(track('s04').ends.length, 2, 'd09/s04: both aligned takes have distinct ending cues');
    assert.ok(Math.abs(track('s04').cues[0] - 0.5) < 0.01 && track('s04').cues[1] > track('s04').ends[0], 'd09/s04: the second board beat starts after the first narration take');
    assert.ok(eng.includes('function figStoryboard(f, prog)') && eng.includes('function updateD09BoardMotion(sc, tl)'), 'd09: the storyboard figures have a scene-synchronous renderer');
    assert.ok(eng.includes("followArtPath(art, 'mf-d09-art-progress'") && read('games/farsi-film/engine.css').includes('.mf-d09-art-progress'), 'd09: gold progress strokes and moving tokens follow the same art path');
    for (const name of ['art-bookshop.jpg','art-namavaran.jpg','art-language.jpg','art-fox-flight.jpg','art-omid.jpg']) {
      const asset = `games/farsi-film/d09/img/${name}`;
      assert.ok(exists(asset) && fs.statSync(path.join(root, asset)).size > 50000, `d09: full-size illustration ${name} is present`);
      assert.ok(sw.includes(`'./${asset}'`), `d09: ${name} is precached for offline playback`);
    }
    for (let page = 73; page <= 80; page++) assert.ok(sw.includes(`'./games/farsi-film/d09/img/q${page}.jpg'`), `d09: q${page}.jpg is precached`);
    const liveDomD09 = new JSDOM(read('games/farsi-film-d09.html'), { url: 'https://example.org/games/farsi-film-d09.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const liveWinD09 = liveDomD09.window;
    liveWinD09.requestAnimationFrame = () => 1;
    liveWinD09.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    function MockAudioD09() { this.paused = true; this.error = null; this.ended = false; this.readyState = 0; this.currentTime = 0; this.playbackRate = 1; }
    MockAudioD09.prototype.addEventListener = function () {};
    MockAudioD09.prototype.pause = function () { this.paused = true; };
    MockAudioD09.prototype.play = function () { this.paused = false; return Promise.resolve(); };
    MockAudioD09.prototype.load = function () {};
    liveWinD09.Audio = MockAudioD09;
    liveWinD09.SVGElement.prototype.getTotalLength = function () { return 100; };
    liveWinD09.SVGElement.prototype.getPointAtLength = function (length) { return { x: length, y: length / 2 }; };
    liveWinD09.eval(eng);
    liveWinD09.eval(live);
    liveWinD09.FARSIFILM.start({ gameId: runtime.gameId });
    const liveDebugD09 = liveWinD09.FARSIFILM._debug, liveSceneIndexD09 = liveDebugD09.scenes.findIndex((s) => s.id === 's02'), liveTrackD09 = track('s02');
    const liveFinishD09 = liveTrackD09.cues[0] + (liveTrackD09.ends[liveTrackD09.ends.length - 1] - liveTrackD09.cues[0]) * .95;
    liveDebugD09.at(liveSceneIndexD09, liveTrackD09.cues[0]);
    const walkerStartD09 = liveWinD09.document.querySelector('.mf-d09-walker-one'), doorStartD09 = liveWinD09.document.querySelector('.mf-d09-door'), pathStartD09 = liveWinD09.document.querySelector('.mf-d09-walk-path');
    assert.ok(walkerStartD09 && doorStartD09 && pathStartD09, 'd09/s02: live player renders the walk, shop door and narration route');
    const transformStartD09 = walkerStartD09.getAttribute('transform'), offsetStartD09 = Number(pathStartD09.style.strokeDashoffset || 0);
    liveDebugD09.at(liveSceneIndexD09, liveFinishD09);
    const walkerFinishD09 = liveWinD09.document.querySelector('.mf-d09-walker-one'), doorFinishD09 = liveWinD09.document.querySelector('.mf-d09-door'), pathFinishD09 = liveWinD09.document.querySelector('.mf-d09-walk-path');
    assert.notEqual(walkerFinishD09.getAttribute('transform'), transformStartD09, 'd09/s02: the children move as the narration progresses');
    assert.ok(Number(pathFinishD09.style.strokeDashoffset) < offsetStartD09, 'd09/s02: the route draws with the narration');
    assert.notEqual(doorFinishD09.getAttribute('transform'), doorStartD09.getAttribute('transform'), 'd09/s02: the bookshop door opens at the narrated arrival');
    liveDomD09.window.close();
    const stateDomD09 = new JSDOM('<!doctype html><html><head><meta name="theme-color"></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    stateDomD09.window.eval(eng);
    const poemState = stateDomD09.window.FARSIFILM._stateAt(scene('s07'), 1);
    assert.deepEqual(Array.from(poemState.lines, (line) => line.t), scene('s07').beats[0].b, 'd09: all poem lines reach the film board at the poem cue');
    const summary = stateDomD09.window.FARSIFILM._stateAt(scene('s09'), 1);
    assert.equal(summary.view, 'card', 'd09: signed closing summary stays on the ending card');
    assert.ok(summary.lines.some((line) => line.t.includes('مهدی شریفیان')), 'd09: closing card includes the teacher credit');
    stateDomD09.window.close();
  }
  if (ids.includes('d10')) {
    const lesson = JSON.parse(read('tools/farsi-film/d10.json'));
    const live = read('games/farsi-film/d10/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    const scene = (sid) => lesson.scenes.find((s) => s.id === sid);
    const voice = (sid) => scene(sid).beats.filter((b) => 'say' in b).map((b) => b.say).join(' ');
    const track = (sid) => runtime.timeline.find((t) => t.id === sid);
    assert.equal(lesson.title, 'نام نیکو');
    assert.equal(lesson.cardTitle, 'درس دهم: نام نیکو');
    assert.deepEqual(lesson.pages, [78,82], 'd10: uses printed textbook pages 78–82');
    assert.equal(lesson.scenes.length, 10, 'd10: opening card, eight teaching sections and signed summary');
    const teaching = lesson.scenes.filter((s) => !s.card);
    assert.equal(teaching.length, 8, 'd10: progress counts eight teaching sections');
    assert.ok(scene('s01').card && scene('s10').card, 'd10: title and signed summary bookend the film');
    assert.deepEqual(teaching.map((s) => s.fig.scene), ['observe','studio','deer','legacy','evidence','clues','words','stage'], 'd10: every instructional storyboard follows the textbook sequence');
    const cropPage = new Map();
    lesson.scenes.forEach((sc) => {
      if (sc.img) cropPage.set(sc.img, sc.page);
      (sc.extraImgs || []).forEach((img) => cropPage.set(img.file, img.page));
    });
    for (let page = 78, crop = 81; page <= 82; page++, crop++) {
      assert.equal(cropPage.get(`q${crop}`), page, `d10: q${crop} is paired with printed page ${page}`);
    }
    assert.deepEqual(scene('s02').bookPages, [78], 'd10: the curious opening follows p. 78');
    assert.deepEqual(scene('s03').bookPages, [79,80], 'd10: the workshop spans pp. 79–80');
    assert.deepEqual(scene('s04').bookPages, [79,80], 'd10: the deer exercise follows the printed workshop passage');
    assert.deepEqual(scene('s05').bookPages, [80,81], 'd10: Farshchian’s legacy and the poem follow pp. 80–81');
    assert.deepEqual(scene('s06').bookPages, [81], 'd10: true/false statements stay on p. 81');
    assert.deepEqual(scene('s07').bookPages, [81], 'd10: comprehension questions stay on p. 81');
    assert.deepEqual(scene('s08').bookPages, [82], 'd10: vocabulary follows p. 82');
    assert.deepEqual(scene('s09').bookPages, [82], 'd10: the group performance follows p. 82');
    assert.ok(voice('s03').includes('استاد امامی') && voice('s03').includes('رنگ') && voice('s03').includes('قلم'), 'd10: the source names the mentor and describes learning in his workshop');
    assert.ok(voice('s04').includes('آهویی را در خیال') && voice('s04').includes('همه را ذهنی کشیده'), 'd10: the deer is imagined from several angles, not copied from a model');
    assert.ok(voice('s05').includes('عصر عاشورا') && voice('s05').includes('نام نیکو گر بماند ز آدمی') && voice('s05').includes('نام نیکِ رفتگان ضایع مکن'), 'd10: the attributed painting and both printed Saadi couplets are narrated');
    assert.ok(voice('s06').includes('سه:') && voice('s06').includes('نادرست است') && voice('s06').includes('این استاد امامی بود که استعدادِ محمود را دریافت'), 'd10: the false statement is corrected with the book’s distinction between the mentor and Mahmoud’s father');
    assert.equal(scene('s07').beats[0].b.length, 5, 'd10: p. 81 has four book questions plus a clearly marked suggested prompt');
    assert.ok(voice('s07').includes('برای شمارهٔ پنج در کتاب پرسشی نوشته نشده است') && voice('s07').includes('این یک پاسخِ نمونه است'), 'd10: the film does not present the suggested fifth prompt as a printed question');
    assert.equal(scene('s08').beats[0].b.length, 4, 'd10: all four printed vocabulary combinations are covered');
    assert.equal(scene('s09').beats[0].b.length, 4, 'd10: the four performance steps remain in order');
    const takes = lesson.scenes.flatMap((sc) => sc.beats.filter((b) => 's' in b));
    assert.equal(takes.length, 10, 'd10: ten scenes have ten prepared narration takes');
    assert.ok(lesson.scenes.every((sc) => sc.externalAudio), 'd10: each scene uses its prepared voice track');
    assert.ok(takes.every((b) => typeof b.say === 'string' && b.say.length <= 1500), 'd10: each take remains within the speech-generation limit');
    assert.ok(scene('s06').externalAudio && scene('s07').externalAudio && !scene('s06').externalAudioParts && !scene('s07').externalAudioParts, 'd10: the long exercise sections use one aligned recording each');
    for (const sc of lesson.scenes) {
      const spoken = sc.beats.filter((b) => 's' in b), tl = track(sc.id);
      assert.equal(tl.cues.length, spoken.length, `d10/${sc.id}: each narration take has a timeline cue`);
      assert.equal(tl.ends.length, spoken.length, `d10/${sc.id}: each take has an ending cue`);
      assert.ok(Math.abs(tl.cues[0] - .5) < .01 && tl.ends[0] > tl.cues[0], `d10/${sc.id}: narration follows the half-second visual lead-in`);
    }
    const d10Css = read('games/farsi-film/engine.css');
    assert.ok(eng.includes('function figD10Storyboard(f, prog)') && eng.includes('function updateD10BoardMotion(sc, tl)') && eng.includes('updateD10BoardMotion(sc, tl)'), 'd10: the dedicated storyboard renderer updates on the film timeline');
    assert.ok(d10Css.includes('.stage .mf-d10-storyboard .mf-d10-progress') && d10Css.includes('@media (prefers-reduced-motion: reduce)'), 'd10: storyboard motion is styled and reduced-motion remains supported');
    assert.equal(scene('s04').art.file, 'art-deer-sketch.jpg', 'd10/s04: the new deer-sketch illustration is used');
    assert.ok(sw.includes("'./games/farsi-film/d10/img/art-deer-sketch.jpg'"), 'd10/s04: the new illustration is precached offline');
    assert.ok(eng.includes('mf-d10-sketch-overlay') && d10Css.includes('@keyframes mfD10SketchDraw') && d10Css.includes('@keyframes mfD10SketchSpark'), 'd10/s04: the new sketch-line and spark animations are wired');
    const rendererD10 = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    rendererD10.window.eval(eng);
    rendererD10.window.FARSIFILM.data({ id: 'd10' });
    const tokenClasses = { observe: 'mf-d10-observe-pencil', studio: 'mf-d10-studio-brush', deer: 'mf-d10-deer-pencil', legacy: 'mf-d10-legacy-star', evidence: 'mf-d10-loupe', clues: 'mf-d10-clues-token', words: 'mf-d10-word-token', stage: 'mf-d10-stage-token' };
    for (const sc of teaching) {
      const image = rendererD10.window.FARSIFILM._figStoryboard(sc.fig, .45);
      const svgDom = new JSDOM(image, { contentType: 'image/svg+xml' });
      const board = svgDom.window.document.querySelector('.mf-d10-storyboard');
      assert.ok(board && board.getAttribute('data-story') === sc.fig.scene, `d10/${sc.id}: renders the matching scene-specific storyboard`);
      assert.ok(board.querySelector('.mf-d10-path') && board.querySelector('.mf-d10-progress'), `d10/${sc.id}: the visual route and its narration-progress stroke are present`);
      assert.ok(board.querySelector('.' + tokenClasses[sc.fig.scene]), `d10/${sc.id}: the storyboard has its moving subject`);
      svgDom.window.close();
    }
    rendererD10.window.close();
    const liveDomD10 = new JSDOM(read('games/farsi-film-d10.html'), { url: 'https://example.org/games/farsi-film-d10.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const liveWinD10 = liveDomD10.window;
    liveWinD10.requestAnimationFrame = () => 1;
    liveWinD10.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    function MockAudioD10() { this.paused = true; this.error = null; this.ended = false; this.readyState = 0; this.currentTime = 0; this.playbackRate = 1; }
    MockAudioD10.prototype.addEventListener = function () {};
    MockAudioD10.prototype.pause = function () { this.paused = true; };
    MockAudioD10.prototype.play = function () { this.paused = false; return Promise.resolve(); };
    MockAudioD10.prototype.load = function () {};
    liveWinD10.Audio = MockAudioD10;
    liveWinD10.SVGElement.prototype.getTotalLength = function () { return 100; };
    liveWinD10.SVGElement.prototype.getPointAtLength = function (length) { return { x: length, y: length / 2 }; };
    liveWinD10.eval(eng);
    liveWinD10.eval(live);
    liveWinD10.FARSIFILM.start({ gameId: runtime.gameId });
    const debugD10 = liveWinD10.FARSIFILM._debug;
    for (const sc of teaching) {
      const index = debugD10.scenes.findIndex((x) => x.id === sc.id), tl = track(sc.id);
      const finish = tl.cues[0] + (tl.ends[tl.ends.length - 1] - tl.cues[0]) * .95;
      debugD10.at(index, tl.cues[0]);
      const boardStart = liveWinD10.document.querySelector('.mf-d10-storyboard');
      const pathStart = boardStart && boardStart.querySelector('.mf-d10-' + sc.fig.scene + '-progress');
      const tokenStart = boardStart && boardStart.querySelector('.' + tokenClasses[sc.fig.scene]);
      assert.ok(pathStart && tokenStart, `d10/${sc.id}: live player renders its route and moving subject`);
      const offsetStart = Number(pathStart.style.strokeDashoffset || 0), transformStart = tokenStart.getAttribute('transform');
      debugD10.at(index, finish);
      const boardFinish = liveWinD10.document.querySelector('.mf-d10-storyboard');
      const pathFinish = boardFinish && boardFinish.querySelector('.mf-d10-' + sc.fig.scene + '-progress');
      const tokenFinish = boardFinish && boardFinish.querySelector('.' + tokenClasses[sc.fig.scene]);
      assert.ok(Number(pathFinish.style.strokeDashoffset) < offsetStart, `d10/${sc.id}: route progress advances with narration`);
      assert.notEqual(tokenFinish.getAttribute('transform'), transformStart, `d10/${sc.id}: the moving subject follows narration progress`);
    }
    const deerIndex = debugD10.scenes.findIndex((x) => x.id === 's04'), deerTrack = track('s04');
    debugD10.at(deerIndex, deerTrack.cues[0]);
    const deerFirst = liveWinD10.document.querySelector('.mf-d10-deer-card.card-0');
    debugD10.at(deerIndex, deerTrack.cues[0] + (deerTrack.ends[0] - deerTrack.cues[0]) * .95);
    const deerLast = liveWinD10.document.querySelector('.mf-d10-deer-card.card-3');
    assert.ok(deerFirst && deerLast && deerFirst.style.filter && deerLast.style.filter, 'd10/s04: the highlighted deer angle follows the narrated comparison');
    liveDomD10.window.close();
  }
  if (ids.includes('d11')) {
    const lesson = JSON.parse(read('tools/farsi-film/d11.json'));
    const live = read('games/farsi-film/d11/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    const scene = (sid) => lesson.scenes.find((s) => s.id === sid);
    const voice = (sid) => scene(sid).beats.filter((b) => 's' in b).map((b) => b.say || b.s).join(' ');
    const track = (sid) => runtime.timeline.find((t) => t.id === sid);
    assert.equal(lesson.title, 'نخست خردمندان');
    assert.equal(lesson.cardTitle, 'درس یازدهم: نخست خردمندان');
    assert.deepEqual(lesson.pages, [83,88], 'd11: uses printed textbook pages 83–88');
    assert.equal(lesson.scenes.length, 10, 'd11: opening card, eight teaching sections and signed summary');
    const teaching = lesson.scenes.filter((s) => !s.card);
    assert.equal(teaching.length, 8, 'd11: progress counts eight instructional sections');
    assert.ok(scene('s01').card && scene('s10').card, 'd11: title and signed summary bookend the film');
    assert.ok(teaching.every((s) => s.fig && ['chain','pairs'].includes(s.fig.t) && s.animateSteps), 'd11: every teaching scene has an animated lesson diagram');
    assert.deepEqual(teaching.map((s) => s.fig.t), ['chain','chain','chain','chain','pairs','pairs','chain','chain'], 'd11: cause, evidence and comparison figures follow the lesson sequence');
    const cropPage = new Map();
    lesson.scenes.forEach((sc) => {
      if (sc.img) cropPage.set(sc.img, sc.page);
      (sc.extraImgs || []).forEach((img) => cropPage.set(img.file, img.page));
    });
    for (let page = 83, crop = 86; page <= 88; page++, crop++) {
      assert.equal(cropPage.get(`q${crop}`), page, `d11: q${crop} is paired with printed page ${page}`);
      assert.ok(exists(`games/farsi-film/d11/img/q${crop}.jpg`), `d11: printed-page crop q${crop} exists`);
      assert.ok(sw.includes(`'./games/farsi-film/d11/img/q${crop}.jpg'`), `d11: q${crop} is precached for offline use`);
    }
    assert.deepEqual(scene('s02').bookPages, [83], 'd11: the Mongol-era opening is shown with p. 83');
    assert.deepEqual(scene('s03').bookPages, [84], 'd11: the pen and political strategy follow p. 84');
    assert.deepEqual(scene('s04').bookPages, [85], 'd11: the basin demonstration follows p. 85');
    assert.deepEqual(scene('s05').bookPages, [85,86], 'd11: the observatory passage and p. 86 continuation stay together');
    assert.deepEqual(scene('s06').bookPages, [86], 'd11: Nizam al-Mulk and the Nizamiyyas stay on p. 86');
    assert.deepEqual(scene('s07').bookPages, [86], 'd11: all true/false statements stay on p. 86');
    assert.deepEqual(scene('s08').bookPages, [87], 'd11: the four comprehension questions and vocabulary stay on p. 87');
    assert.deepEqual(scene('s09').bookPages, [87,88], 'd11: vocabulary and five-step poetry reading use pp. 87–88');
    assert.ok(voice('s02').includes('چهل سال') && voice('s02').includes('هلاکوخان') && voice('s02').includes('شمشیر، قلم و دینار'), 'd11: the opening preserves the book’s historical setting and three needs');
    assert.ok(voice('s03').includes('قلم که کارسازتر است') && voice('s03').includes('به درون حکومت مغول') && voice('s03').includes('مشاور خود کرد'), 'd11: the pen’s role and Tusi’s entry into Hulegu’s court are narrated');
    assert.ok(voice('s04').includes('تَشتی فراهم آورد') && voice('s04').includes('از بالای قلعه') && voice('s04').includes('چون از پیش می‌دانستم') && voice('s04').includes('پیش‌بینی کنیم'), 'd11: the falling basin demonstrates prediction without harm');
    assert.ok(voice('s05').includes('رصدخانه‌ای بزرگ در مَراغه') && voice('s05').includes('چهارصد هزار جلد') && voice('s05').includes('نسخه‌برداری') && voice('s05').includes('کتاب‌ها را می‌سوزاندند'), 'd11: the observatory, library and preservation of books are explicit');
    assert.ok(voice('s06').includes('دوازده شهر مهم') && voice('s06').includes('نِظامیه') && voice('s06').includes('سعدی') && voice('s06').includes('در شهر ری رصدخانه‌ای ساخت'), 'd11: the p. 86 comparison attributes Nizamiyyas and Ray observatory to Nizam al-Mulk');
    assert.ok(voice('s07').includes('قلم از همه کارسازتر است') && voice('s07').includes('سعدی را یکی از دانش‌آموختگان') && voice('s07').includes('رصدخانهٔ شهر ری را خواجه نظام‌الملک ساخته است'), 'd11: all three true/false answers use evidence and the correct observatory attribution');
    assert.equal(scene('s07').beats[0].b.length, 6, 'd11: the three statements and their evidence are visible on the board');
    assert.ok(voice('s08').includes('شمشیر به توان دفاع') && voice('s08').includes('نسخه‌برداری و گردآوری کتاب‌ها') && voice('s08').includes('پرسش چهارم نظرخواهانه است') && voice('s08').includes('پاسخ نمونه') && voice('s08').includes('مورد پنجم صفحه خالی است'), 'd11: four printed comprehension answers, a qualified sample opinion and the blank fifth line are distinguished');
    assert.equal(scene('s08').beats[0].b.length, 6, 'd11: the four p. 87 answers and blank fifth line remain visible');
    assert.ok(voice('s09').includes('خانمان‌سوز') && voice('s09').includes('درهم فشرد') && voice('s09').includes('کارسازتر') && voice('s09').includes('برخاستند') && voice('s09').includes('مهیب'), 'd11: all five marked vocabulary examples on p. 87 are handled');
    assert.ok(voice('s09').includes('نخست، آرام و بی‌صدا') && voice('s09').includes('سپس لحن و آهنگ مناسب') && voice('s09').includes('شخصیت‌ها و رویدادها') && voice('s09').includes('شعر را رسا و با سرعت مناسب') && voice('s09').includes('حرکت دست و سر و حالت چهره'), 'd11: the five textbook poetry-reading steps remain in order');
    assert.equal(scene('s09').beats[0].b.length, 7, 'd11: vocabulary examples and all five poetry-reading stages appear on the board');
    const takes = lesson.scenes.flatMap((sc) => sc.beats.filter((b) => 's' in b));
    assert.equal(takes.length, 10, 'd11: ten scenes have ten prepared narration takes');
    assert.ok(lesson.scenes.every((sc) => sc.externalAudio), 'd11: all scenes use the same prepared narrator');
    assert.ok(takes.every((b) => typeof b.say === 'string' && b.say.length <= 1500), 'd11: each narration take fits the speech-generation limit');
    for (const sc of lesson.scenes) {
      const spoken = sc.beats.filter((b) => 's' in b), tl = track(sc.id);
      assert.equal(spoken.length, 1, `d11/${sc.id}: each scene uses one continuous narration take`);
      assert.equal(tl.cues.length, 1, `d11/${sc.id}: one timeline cue matches its prepared take`);
      assert.equal(tl.ends.length, 1, `d11/${sc.id}: the take has one ending cue`);
      assert.ok(Math.abs(tl.cues[0] - .5) < .01 && tl.ends[0] > tl.cues[0], `d11/${sc.id}: the board follows the narration after its half-second lead-in`);
    }
    for (const name of ['art-city.jpg','art-ink.jpg','art-court.jpg','art-basin.jpg','art-basin-drop.jpg','art-observatory.jpg']) {
      const asset = `games/farsi-film/d11/img/${name}`;
      assert.ok(exists(asset) && fs.statSync(path.join(root, asset)).size > 50000, `d11: full-size illustration ${name} is present`);
      assert.ok(sw.includes(`'./${asset}'`), `d11: ${name} is precached for offline playback`);
    }
    assert.equal(scene('s04').art.file, 'art-basin-drop.jpg', 'd11/s04: the new safe basin illustration is used');
    assert.ok(eng.includes('mf-d11-basin-overlay') && read('games/farsi-film/engine.css').includes('@keyframes mfD11BasinDrop') && read('games/farsi-film/engine.css').includes('@keyframes mfD11Ripple'), 'd11/s04: the new basin-drop and ripple animations are wired');
    const stateDomD11 = new JSDOM('<!doctype html><html><head><meta name="theme-color"></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    stateDomD11.window.eval(eng);
    const summaryState = stateDomD11.window.FARSIFILM._stateAt(scene('s10'), 1);
    assert.equal(summaryState.view, 'card', 'd11: the signed summary remains on its ending card');
    assert.ok(summaryState.lines.some((line) => line.t.includes('مهدی شریفیان')), 'd11: the closing card includes the teacher credit');
    stateDomD11.window.close();
    const liveDomD11 = new JSDOM(read('games/farsi-film-d11.html'), { url: 'https://example.org/games/farsi-film-d11.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const liveWinD11 = liveDomD11.window;
    liveWinD11.requestAnimationFrame = () => 1;
    liveWinD11.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    function MockAudioD11() { this.paused = true; this.error = null; this.ended = false; this.readyState = 0; this.currentTime = 0; this.playbackRate = 1; }
    MockAudioD11.prototype.addEventListener = function () {};
    MockAudioD11.prototype.pause = function () { this.paused = true; };
    MockAudioD11.prototype.play = function () { this.paused = false; return Promise.resolve(); };
    MockAudioD11.prototype.load = function () {};
    liveWinD11.Audio = MockAudioD11;
    liveWinD11.eval(eng);
    liveWinD11.eval(live);
    liveWinD11.FARSIFILM.start({ gameId: runtime.gameId });
    const debugD11 = liveWinD11.FARSIFILM._debug;
    for (const sc of teaching) {
      const index = debugD11.scenes.findIndex((x) => x.id === sc.id), tl = track(sc.id);
      debugD11.at(index, tl.cues[0]);
      const svg = liveWinD11.document.querySelector('.mf-band svg');
      const selector = sc.fig.t === 'chain' ? '.mf-chain-node' : '.mf-pair-row';
      assert.ok(svg && svg.querySelectorAll(selector).length >= 2, `d11/${sc.id}: the lesson diagram renders in the live player`);
      assert.ok(svg.querySelector(selector + '.active'), `d11/${sc.id}: a diagram step is highlighted with narration`);
    }
    liveDomD11.window.close();
  }
  if (ids.includes('d12')) {
    const lesson = JSON.parse(read('tools/farsi-film/d12.json'));
    const live = read('games/farsi-film/d12/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    const scene = (sid) => lesson.scenes.find((s) => s.id === sid);
    const voice = (sid) => scene(sid).beats.filter((b) => 's' in b).map((b) => b.say || b.s).join(' ');
    const track = (sid) => runtime.timeline.find((t) => t.id === sid);
    assert.equal(lesson.title, 'فرهنگ بومی (۲)', 'd12: the main lesson title matches the printed title');
    assert.equal(lesson.cardTitle, 'درس دوازدهم: فرهنگ بومی (۲)', 'd12: the opening card uses the main title');
    assert.equal(lesson.descName, 'درس دوازدهم «فرهنگ بومی (۲)»؛ بخش خواندنی «فردوسی، فرزند ایران»', 'd12: metadata distinguishes the reading section from the lesson title');
    assert.equal(runtime.title, lesson.title, 'd12: generated player title follows the source title');
    assert.equal(runtime.cardTitle, lesson.cardTitle, 'd12: generated opening-card title follows the source title');
    assert.ok(scene('s01').beats[0].s.includes('عنوان صفحهٔ آغاز درس دوازدهم، «فرهنگ بومی ۲» است') && voice('s01').includes('عنوان صفحهٔ آغاز درس دوازدهم، «فرهنگ بومیِ دو» است') && voice('s01').includes('بخش خواندنی آن «فردوسی، فرزند ایران» نام دارد'), 'd12: narration distinguishes the main title from the reading section');
    const d12Page = read('games/farsi-film-d12.html');
    assert.ok(d12Page.includes('<title>فیلم حل تمرین: فرهنگ بومی (۲) | فارسی پنجم</title>') && d12Page.includes('بخش خواندنی «فردوسی، فرزند ایران»'), 'd12: page title and description distinguish lesson and reading section');
    assert.deepEqual(lesson.pages, [89,96], 'd12: covers the culture-writing pages, Zal and Simorgh, and the page-96 anecdote');
    assert.equal(lesson.scenes.length, 10, 'd12: title card, eight teaching sections, and signed summary');
    const teaching = lesson.scenes.filter((s) => !s.card);
    assert.equal(teaching.length, 8, 'd12: progress counts eight instructional sections');
    assert.ok(scene('s01').card && scene('s10').card, 'd12: full lesson title and signed summary bookend the film');
    assert.ok(teaching.every((s) => s.fig && ['chain','pairs'].includes(s.fig.t) && s.animateSteps), 'd12: every teaching section has an animated diagram');
    assert.deepEqual(teaching.map((s) => s.fig.t), ['chain','chain','chain','chain','chain','chain','pairs','pairs'], 'd12: story sequence, comparison, and proverb choice use matching diagrams');
    const cropPage = new Map();
    lesson.scenes.forEach((sc) => {
      if (sc.img) cropPage.set(sc.img, sc.page);
      (sc.extraImgs || []).forEach((img) => cropPage.set(img.file, img.page));
    });
    for (let page = 89, crop = 92; page <= 96; page++, crop++) {
      assert.equal(cropPage.get(`q${crop}`), page, `d12: q${crop} is paired with printed page ${page}`);
      assert.ok(exists(`games/farsi-film/d12/img/q${crop}.jpg`), `d12: printed-page crop q${crop} exists`);
      assert.ok(sw.includes(`'./games/farsi-film/d12/img/q${crop}.jpg'`), `d12: q${crop} is precached for offline use`);
    }
    assert.equal(cropPage.get('q97'), 94, 'd12: p. 94 continuation is shown with its correct printed page');
    assert.equal(cropPage.get('q98'), 95, 'd12: the reunion and comprehension questions use p. 95');
    assert.equal(cropPage.get('q99'), 96, 'd12: the Avicenna anecdote and proverb choices use p. 96');
    assert.deepEqual(scene('s02').bookPages, [89,90], 'd12: free culture writing and blank exercise templates stay together');
    for (const [sid, pages] of Object.entries({ s03:[91], s04:[92], s05:[93], s06:[94], s07:[95], s08:[95], s09:[96] })) {
      assert.deepEqual(scene(sid).bookPages, pages, `d12/${sid}: narrative and exercises follow the correct printed page`);
    }
    assert.ok(voice('s02').includes('پاسخ آماده‌ای برای همهٔ شهرها') && voice('s02').includes('پیشنهاد ما برای انجام فعالیت است؛ پاسخ چاپ‌شدهٔ کتاب نیست'), 'd12: the local-culture activity is open-ended and no invented response is presented as textbook text');
    assert.ok(voice('s03').includes('نزدیک سی سال') && voice('s03').includes('دایه‌ای شجاع') && voice('s03').includes('موی پیران سپید'), 'd12: the Ferdowsi introduction, the brave nurse, and Zal’s white hair are narrated');
    assert.ok(voice('s04').includes('با خشم فرمان داد') && voice('s04').includes('کوه بلند البرز'), 'd12: Sam’s action and the Alborz setting follow the story');
    assert.ok(voice('s05').includes('نام او را «دستان» گذاشت') && voice('s05').includes('پناه‌دهنده'), 'd12: Simorgh rescues Zal, names him Dastan, and raises him');
    assert.ok(voice('s06').includes('کاروانیان') && voice('s06').includes('خواب') && voice('s06').includes('موبدان'), 'd12: the travelers, Sam’s dream, and the wise men’s advice remain in the account');
    assert.ok(voice('s07').includes('یکی از پرهای بال خود') && voice('s07').includes('نام او را «زال» گذاشت'), 'd12: Simorgh gives a feather and Sam names the returned youth Zal');
    assert.ok(voice('s08').includes('یک: چرا کودک را بر دامنهٔ البرز گذاشتند؟') && voice('s08').includes('شبکهٔ خبری') && voice('s08').includes('پاسخ نمونه'), 'd12: the open news-reporting prompt receives a clearly labeled sample answer');
    assert.ok(voice('s09').includes('چهار مقاله') && voice('s09').includes('هَریسه') && voice('s09').includes('یک ماه کاملاً بهبود یافت') && voice('s09').includes('هر سخن جایی و هر نکته مکانی دارد'), 'd12: the page-96 anecdote, recovery, source, and suitable proverb are covered');
    assert.equal(scene('s09').beats[0].b.length, 7, 'd12: all five printed proverb choices and the reason for the answer appear on the board');
    for (const proverb of ['قدر عافیت','بخور بخواب','بخور تا توانی','هر سخن جایی','عقل سالم']) {
      assert.ok(scene('s09').beats[0].b.some((line) => line.includes(proverb)), `d12: printed proverb choice “${proverb}” is represented`);
    }
    const takes = lesson.scenes.flatMap((sc) => sc.beats.filter((b) => 's' in b));
    assert.equal(takes.length, 10, 'd12: ten scenes have ten prepared narration takes');
    assert.ok(lesson.scenes.every((sc) => sc.externalAudio), 'd12: all scenes use the same prepared narrator');
    assert.ok(takes.every((b) => typeof b.say === 'string' && b.say.length <= 1500), 'd12: every narration take fits the speech-generation limit');
    for (const sc of lesson.scenes) {
      const spoken = sc.beats.filter((b) => 's' in b), tl = track(sc.id);
      assert.equal(spoken.length, 1, `d12/${sc.id}: one continuous narration take per scene`);
      assert.equal(tl.cues.length, 1, `d12/${sc.id}: one timeline cue matches its take`);
      assert.equal(tl.ends.length, 1, `d12/${sc.id}: one ending cue matches its take`);
      assert.ok(Math.abs(tl.cues[0] - .5) < .01 && tl.ends[0] > tl.cues[0], `d12/${sc.id}: the board follows the narration after the lead-in`);
    }
    const expectedArt = ['art-culture.jpg','art-zal.jpg','art-simorgh-nest.jpg','art-reunion.jpg','art-avicenna.jpg'];
    assert.deepEqual([...new Set(lesson.scenes.map((s) => s.art.file))].sort(), expectedArt.slice().sort(), 'd12: five custom illustrations cover all scene art');
    for (const name of expectedArt) {
      const asset = `games/farsi-film/d12/img/${name}`;
      assert.ok(exists(asset) && fs.statSync(path.join(root, asset)).size > 50000, `d12: full-size illustration ${name} is present`);
      assert.ok(sw.includes(`'./${asset}'`), `d12: ${name} is precached for offline use`);
    }
    assert.equal(scene('s05').art.file, 'art-simorgh-nest.jpg', 'd12/s05: the new Simorgh-nest illustration is used');
    assert.ok(eng.includes('mf-d12-simorgh-overlay') && read('games/farsi-film/engine.css').includes('@keyframes mfD12FeatherFloat') && read('games/farsi-film/engine.css').includes('@keyframes mfD12NestGlow'), 'd12/s05: the new feather and nest-glow animations are wired');
    const stateDomD12 = new JSDOM('<!doctype html><html><head><meta name="theme-color"></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    stateDomD12.window.eval(eng);
    const summaryState = stateDomD12.window.FARSIFILM._stateAt(scene('s10'), 1);
    assert.equal(summaryState.view, 'card', 'd12: the signed summary remains on its ending card');
    assert.ok(summaryState.lines.some((line) => line.t.includes('مهدی شریفیان')), 'd12: the closing card includes the teacher credit');
    stateDomD12.window.close();
    const liveDomD12 = new JSDOM(read('games/farsi-film-d12.html'), { url: 'https://example.org/games/farsi-film-d12.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const liveWinD12 = liveDomD12.window;
    liveWinD12.requestAnimationFrame = () => 1;
    liveWinD12.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    function MockAudioD12() { this.paused = true; this.error = null; this.ended = false; this.readyState = 0; this.currentTime = 0; this.playbackRate = 1; }
    MockAudioD12.prototype.addEventListener = function () {};
    MockAudioD12.prototype.pause = function () { this.paused = true; };
    MockAudioD12.prototype.play = function () { this.paused = false; return Promise.resolve(); };
    MockAudioD12.prototype.load = function () {};
    liveWinD12.Audio = MockAudioD12;
    liveWinD12.eval(eng);
    liveWinD12.eval(live);
    liveWinD12.FARSIFILM.start({ gameId: runtime.gameId });
    const debugD12 = liveWinD12.FARSIFILM._debug;
    for (const sc of teaching) {
      const index = debugD12.scenes.findIndex((x) => x.id === sc.id), tl = track(sc.id);
      debugD12.at(index, tl.cues[0]);
      const svg = liveWinD12.document.querySelector('.mf-band svg');
      const selector = sc.fig.t === 'chain' ? '.mf-chain-node' : '.mf-pair-row';
      assert.ok(svg && svg.querySelectorAll(selector).length >= 2, `d12/${sc.id}: the lesson diagram renders in the live player`);
      assert.ok(svg.querySelector(selector + '.active'), `d12/${sc.id}: a diagram step is highlighted with narration`);
    }
    liveDomD12.window.close();
  }
  if (ids.includes('d13')) {
    const lesson = JSON.parse(read('tools/farsi-film/d13.json'));
    const live = read('games/farsi-film/d13/data.js');
    const runtime = JSON.parse(live.slice(live.indexOf('FARSIFILM.data(') + 15, live.lastIndexOf(');')));
    const scene = (sid) => lesson.scenes.find((s) => s.id === sid);
    const voice = (sid) => scene(sid).beats.filter((b) => 's' in b).map((b) => b.say || b.s).join(' ');
    const track = (sid) => runtime.timeline.find((t) => t.id === sid);
    assert.equal(lesson.title, 'روزی که باران می‌بارید', 'd13: the main lesson title is exact');
    assert.equal(lesson.cardTitle, 'درس سیزدهم: روزی که باران می‌بارید', 'd13: the opening card identifies the lesson');
    assert.deepEqual(lesson.pages, [98,105], 'd13: covers printed pages 98–105');
    assert.equal(runtime.title, lesson.title, 'd13: generated player title follows the source title');
    assert.deepEqual(lesson.scenes.map((s) => s.id), ['s01','s02','s03','s04','s05','s06','s07','s08','s09','s10'], 'd13: ten ordered scenes');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 8, 'd13: passport progress counts eight instructional sections');
    assert.ok(scene('s01').card && scene('s10').card, 'd13: opening title and signed summary bookend the lesson');
    const teaching = lesson.scenes.filter((s) => !s.card);
    assert.ok(teaching.every((s) => s.fig && ['chain','pairs'].includes(s.fig.t) && s.animateSteps), 'd13: every instructional section has a timed diagram');
    assert.deepEqual(teaching.map((s) => s.fig.t), ['chain','chain','chain','pairs','chain','chain','chain','pairs'], 'd13: diagrams match the story, exercises, image-reading and poem questions');
    const cropPage = new Map();
    lesson.scenes.forEach((sc) => {
      if (sc.img) cropPage.set(sc.img, sc.page);
      (sc.extraImgs || []).forEach((img) => cropPage.set(img.file, img.page));
    });
    for (const [crop, page] of Object.entries({ q100:98, q101:99, q102:100, q103:101, q104:102, q105:103, q106:104, q107:105, q108:103, q109:103 })) {
      assert.equal(cropPage.get(crop), page, `d13: ${crop} is paired with printed page ${page}`);
      assert.ok(exists(`games/farsi-film/d13/img/${crop}.jpg`), `d13: printed-page crop ${crop} exists`);
      assert.ok(sw.includes(`'./games/farsi-film/d13/img/${crop}.jpg'`), `d13: ${crop} is precached for offline use`);
    }
    assert.deepEqual(scene('s02').bookPages, [98], 'd13: the opening story follows p. 98');
    assert.deepEqual(scene('s03').bookPages, [99], 'd13: the first encounter follows p. 99');
    assert.deepEqual(scene('s04').bookPages, [100,101], 'd13: the return in the rain and calligraphy gift cover pp. 100–101');
    assert.deepEqual(scene('s05').bookPages, [102], 'd13: all written comprehension exercises are on p. 102');
    assert.deepEqual(scene('s06').bookPages, [102], 'd13: word study is on p. 102');
    assert.deepEqual(scene('s07').bookPages, [103], 'd13: four-step image-reading is on p. 103');
    assert.deepEqual(scene('s08').bookPages, [104,105], 'd13: the complete poem spans pp. 104–105');
    assert.deepEqual(scene('s09').bookPages, [105], 'd13: the poem-reading questions are on p. 105');
    assert.ok(voice('s02').includes('قاب‌های کوچک و بزرگ، چوبی و فلزی') && voice('s02').includes('باغ و بوستان، دشت و کوهستان'), 'd13: Hope’s work in the frame shop and the landscapes follow the printed story');
    assert.ok(voice('s03').includes('مغازه چیزی کم دارد') && voice('s03').includes('مرد بلندقد و عینکی'), 'd13: the passerby’s first visit and unanswered message are narrated');
    assert.ok(voice('s04').includes('یک عصر بارانی') && voice('s04').includes('یا صاحب‌الزمان') && voice('s04').includes('تابلو را به مغازه هدیه کرد') && voice('s04').includes('متوجه رفتن مرد نشدند') && voice('s04').includes('چه چیزی کم بود: تابلوی خوش‌نویسی'), 'd13: the rainy-day gift resolves the story with text-supported details');
    assert.equal(scene('s05').beats[0].b.length, 8, 'd13: the board includes all three true/false statements and five textbook questions');
    assert.ok(voice('s05').includes('سه گزارهٔ درست‌ونادرست') && voice('s05').includes('صبح ذکر نشده') && voice('s05').includes('چیزی نفروختم') && voice('s05').includes('تابلوی خوش‌نویسی‌شده') && voice('s05').includes('غرق تماشای نوشته') && voice('s05').includes('پدربزرگ! پدربزرگ! همان مرد.'), 'd13: answers to the statements and four comprehension questions use textual evidence');
    assert.ok(voice('s05').includes('پرسش پنج نظرخواهانه است') && voice('s05').includes('پاسخ نمونه') && voice('s05').includes('این پاسخ نمونه است؛ دلیل دیگری هم می‌توان گفت'), 'd13: the open opinion answer is explicitly a non-exclusive example');
    assert.equal(scene('s05').fig.pairs.length, 5, 'd13: all five questions are represented in the paired evidence diagram');
    assert.ok(voice('s06').includes('بخش «نویس»') && voice('s06').includes('خوش‌نویس') && voice('s06').includes('داستان‌نویس') && voice('s06').includes('نمایشنامه‌نویس') && voice('s06').includes('برنامه‌نویس'), 'd13: the «نویس» word-family exercise is taught with all examples');
    assert.ok(voice('s07').includes('یک: خوب دیدن') && voice('s07').includes('دو: اندیشیدن') && voice('s07').includes('سه: یافتن') && voice('s07').includes('چهار: گفتن') && voice('s07').includes('پاسخ نمونه‌اند'), 'd13: all four image-reading steps and the open-answer guidance are explicit');
    assert.ok(scene('s07').extraImgs.length === 2 && voice('s07').includes('تصویر بالایی') && voice('s07').includes('تصویر پایینی'), 'd13: both p. 103 landscapes are shown and compared');
    const poem = scene('s08'), poemBeat = poem.beats.find((b) => 's' in b);
    assert.equal(poem.poemVoice, true, 'd13: the poem-only narration is marked for verse timing');
    assert.equal(poemBeat.b.length, 10, 'd13: all ten displayed poem rows are present');
    assert.ok(poemBeat.b.every((row) => row.split(' / ').every((half) => poemBeat.say.includes(half))), 'd13: every printed hemistich is also spoken in the complete poem narration');
    assert.deepEqual(poemBeat.b, [
      'بال در بال پرستوهای خوب / می‌رسد آخر، سوار سبزپوش',
      'جامه‌ای از عطر نرگس‌ها به تن / شالی از پروازها بر روی دوش',
      'پیش پای او به رسم پیشواز / ابر با رنگین‌کمان پل می‌زند',
      'باغبان هم، باغبان نو بهار / بر سر هر شاخه‌ای گل می‌زند',
      'تا می‌آید، پرده‌ها از خانه‌ها / باز توی کوچه‌ها سرک می‌کشند',
      'مرغ‌های خسته و پر بسته هم / از میان پرده‌ها پر می‌کشند',
      'در فضای باغ‌ها پر می‌شود / باز هم فوّارهٔ گنجشک‌ها',
      'هر کجا سرگرم صحبت می‌شوند / شاخه‌ها دربارهٔ گنجشک‌ها',
      'باز می‌پیچد میان خانه‌ها / بوی اسفند و گلاب و بوی عود',
      'می‌رسد فصل بهاری جاودان / فصلی از عطر و گل و شعر و سرود'
    ], 'd13: the complete textbook poem is preserved in printed order');
    assert.ok(lesson.summary.includes('بیوک ملکی') && voice('s09').includes('سوار سبزپوش') && voice('s09').includes('فوّارهٔ گنجشک‌ها') && voice('s09').includes('گروه‌های دونفره') && voice('s09').includes('هم‌صدا و هم‌آوا'), 'd13: the poet is credited and all p. 105 reading/comprehension prompts are addressed');
    const takes = lesson.scenes.flatMap((sc) => sc.beats.filter((b) => 's' in b));
    assert.equal(takes.length, 10, 'd13: ten scenes have ten prepared narration takes');
    assert.ok(lesson.scenes.every((sc) => sc.externalAudio), 'd13: every scene uses the selected prepared speaker');
    assert.ok(takes.every((b) => typeof b.say === 'string' && b.say.length <= 1500), 'd13: each narration take stays within the speech-generation limit');
    for (const sc of lesson.scenes) {
      const tl = track(sc.id);
      assert.equal(sc.beats.filter((b) => 's' in b).length, 1, `d13/${sc.id}: one continuous take per scene`);
      assert.equal(tl.cues.length, 1, `d13/${sc.id}: one cue matches its take`);
      assert.equal(tl.ends.length, 1, `d13/${sc.id}: one end cue matches its take`);
      assert.ok(Math.abs(tl.cues[0] - .5) < .01 && tl.ends[0] > tl.cues[0], `d13/${sc.id}: the board follows the narration after its lead-in`);
    }
    assert.deepEqual([...new Set(lesson.scenes.map((s) => s.art.file))].sort(), ['art-rain.jpg','art-shop.jpg','art-spring.jpg','art-visitor-message.jpg'], 'd13: four custom illustrations cover the lesson');
    assert.equal(scene('s03').art.file, 'art-visitor-message.jpg', 'd13/s03: the new visitor-message illustration is used');
    assert.ok(exists('games/farsi-film/d13/img/art-visitor-message.jpg') && fs.statSync(path.join(root, 'games/farsi-film/d13/img/art-visitor-message.jpg')).size > 50000, 'd13/s03: the full-size visitor-message illustration is present');
    assert.ok(sw.includes("'./games/farsi-film/d13/img/art-visitor-message.jpg'"), 'd13/s03: the new illustration is precached offline');
    assert.ok(eng.includes('mf-d13-message-overlay') && read('games/farsi-film/engine.css').includes('@keyframes mfD13MessageFloat') && read('games/farsi-film/engine.css').includes('@keyframes mfD13EmptyGlow'), 'd13/s03: the message and empty-frame animations are wired');
    assert.ok(filmCssShared.includes('.stage .mf-media-layout.has-graphic') && filmCssShared.includes('.stage .mf-reference-panel ul.mf-reference-list') && filmCssShared.includes('.stage .ol-hk.mf-narrator-dock'), 'all lessons use a central media canvas, a readable right-hand reference column and an in-canvas narrator');
    const stateDomD13 = new JSDOM('<!doctype html><html><head><meta name="theme-color"></head><body></body></html>', { url: 'https://example.org/', runScripts: 'outside-only' });
    stateDomD13.window.eval(read('games/farsi-film/engine.js'));
    const summaryState = stateDomD13.window.FARSIFILM._stateAt(scene('s10'), 1);
    assert.equal(summaryState.view, 'card', 'd13: the signed summary remains on its ending card');
    assert.ok(summaryState.lines.some((line) => line.t.includes('مهدی شریفیان')), 'd13: the closing card includes the teacher credit');
    stateDomD13.window.close();
    const liveDomD13 = new JSDOM(read('games/farsi-film-d13.html'), { url: 'https://example.org/games/farsi-film-d13.html', runScripts: 'outside-only', pretendToBeVisual: true });
    const liveWinD13 = liveDomD13.window;
    liveWinD13.requestAnimationFrame = () => 1;
    liveWinD13.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    function MockAudioD13() { this.paused = true; this.error = null; this.ended = false; this.readyState = 0; this.currentTime = 0; this.playbackRate = 1; }
    MockAudioD13.prototype.addEventListener = function () {};
    MockAudioD13.prototype.pause = function () { this.paused = true; };
    MockAudioD13.prototype.play = function () { this.paused = false; return Promise.resolve(); };
    MockAudioD13.prototype.load = function () {};
    liveWinD13.Audio = MockAudioD13;
    liveWinD13.eval(read('games/farsi-film/engine.js'));
    liveWinD13.eval(live);
    liveWinD13.FARSIFILM.start({ gameId: runtime.gameId });
    const debugD13 = liveWinD13.FARSIFILM._debug;
    for (const sc of teaching) {
      const index = debugD13.scenes.findIndex((x) => x.id === sc.id), tl = track(sc.id);
      debugD13.at(index, tl.cues[0]);
      const svg = liveWinD13.document.querySelector('.mf-band svg');
      const selector = sc.fig.t === 'chain' ? '.mf-chain-node' : '.mf-pair-row';
      assert.ok(svg && svg.querySelectorAll(selector).length >= 2, `d13/${sc.id}: the lesson diagram renders in the live player`);
      assert.ok(svg.querySelector(selector + '.active'), `d13/${sc.id}: a diagram step is highlighted with narration`);
    }
    const storyIndex = debugD13.scenes.findIndex((s) => s.id === 's04');
    debugD13.at(storyIndex, track('s04').cues[0]);
    const artCenter = liveWinD13.document.querySelector('.mf-mp');
    const referenceSide = liveWinD13.document.querySelector('.mf-reference-panel');
    assert.ok(artCenter.querySelector('.mf-story-art') && artCenter.querySelector('.mf-media-diagram') && !referenceSide.querySelector('.mf-story-art'), 'd13: the scene illustration and animated diagram are central; the right column is reserved for reference text');
    const summaryIndex = debugD13.scenes.findIndex((s) => s.id === 's10');
    debugD13.at(summaryIndex, track('s10').cues[0]);
    const summaryPanel = liveWinD13.document.querySelector('.mf-mp');
    const summarySide = liveWinD13.document.querySelector('.mf-reference-panel');
    assert.ok(summaryPanel.querySelector('.mf-story-art') && summarySide.querySelector('.mf-ref-line') && !summarySide.querySelector('.mf-story-art'), 'd13: the ending illustration stays central while the signed recap moves to the right reference column');
    const poemIndex = debugD13.scenes.findIndex((s) => s.id === 's08'), poemTrack = track('s08');
    debugD13.at(poemIndex, poemTrack.cues[0]);
    assert.ok(liveWinD13.document.querySelector('.mf-reference-list .mf-verse-now').textContent.includes('پرستوهای خوب'), 'd13: live poem highlighting starts at its first couplet in the right-hand reference column');
    debugD13.at(poemIndex, poemTrack.cues[0] + (poemTrack.ends[0] - poemTrack.cues[0]) * .99);
    assert.ok(liveWinD13.document.querySelector('.mf-reference-list .mf-verse-now').textContent.includes('عطر و گل و شعر و سرود'), 'd13: live poem highlighting reaches its final couplet with the selected narration');
    liveDomD13.window.close();
  }

  if (ids.includes('d14')) {
    const lesson = JSON.parse(read('tools/farsi-film/d14.json'));
    assert.equal(lesson.title, 'شجاعت', 'd14: lesson title is Courage');
    assert.deepEqual(lesson.pages, [106,110], 'd14: covers printed pages 106–110');
    assert.deepEqual(lesson.scenes.map((s) => s.id), ['s01','s02','s03','s04','s05','s06','s07','s08','s09','s10'], 'd14: ten ordered scenes');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 8, 'd14: eight instructional sections count toward progress');
    assert.deepEqual([...new Set(lesson.scenes.map((s) => s.art.file))].sort(), ['art-coin-listening.jpg','art-false-fear-light.jpg','art-moral-courage.jpg','art-rescue.jpg'], 'd14: the lesson uses its four reviewed Iranian illustrations');
    assert.equal(lesson.scenes.find((s) => s.id === 's05').art.file, 'art-false-fear-light.jpg', 'd14/s05: the new lamplight illustration is used');
    assert.ok(exists('games/farsi-film/d14/img/art-false-fear-light.jpg') && fs.statSync(path.join(root, 'games/farsi-film/d14/img/art-false-fear-light.jpg')).size > 50000, 'd14/s05: the full-size lamplight illustration is present');
    assert.ok(sw.includes("'./games/farsi-film/d14/img/art-false-fear-light.jpg'"), 'd14/s05: the new illustration is precached offline');
    assert.ok(eng.includes('mf-d14-light-overlay') && read('games/farsi-film/engine.css').includes('@keyframes mfD14LampGlow') && read('games/farsi-film/engine.css').includes('@keyframes mfD14ShadowReveal'), 'd14/s05: the lamp-glow and shadow-reveal animations are wired');
    const classroomScenes = ['s06','s07','s08','s10'].map((id) => lesson.scenes.find((s) => s.id === id));
    assert.ok(classroomScenes.every((s) => s.art.file === 'art-moral-courage.jpg' && /کلاس دخترانهٔ ایرانی/.test(s.art.caption) && /دانش‌آموزان دختر/.test(s.art.caption)), 'd14: classroom scenes explicitly stay in a girls-only Iranian school');
    assert.match(lesson.scenes.find((s) => s.id === 's01').art.caption, /آتش‌نشانی ایرانی.*پوشش کامل/, 'd14: rescue artwork is culturally Iranian and modest');
    assert.match(lesson.scenes.find((s) => s.id === 's05').art.caption, /پسربچهٔ ایرانی/, 'd14: the home illustration identifies its Iranian setting');
    assert.match(lesson.scenes.find((s) => s.id === 's09').art.caption, /دادگاه ایرانی.*قاضی.*قالی.*«آه»/, 'd14: the listening artwork reflects the judge, woodcutter and idle follower in the coin-sound story');
    const listening = lesson.scenes.find((s) => s.id === 's09');
    assert.ok(listening.externalAudio, 'd14: the listening section is a prepared prompt, not a locally invented story');
    assert.deepEqual(listening.resource.map((r) => r.url), ['https://www.roshd.ir/503-14-1','https://media.roshd.ir/sounds/4302'], 'd14: both official listening links are present');
    assert.ok(!listening.beats.some((b) => Array.isArray(b.a) && b.a.length), 'd14: no answers are fabricated for the ten unreviewed listening questions');
    assert.ok(listening.beats.some((b) => (b.b || []).some((line) => line.includes('حدس زده'))), 'd14: listening answers explicitly remain open until the official recording is reviewed');
    assert.equal(listening.beats.filter((b) => 's' in b).length, 1, 'd14: the audio scene only speaks the listening prompt');
    const d14Audio = [...sw.matchAll(/'\.\/games\/farsi-film\/d14\/a\/([^']+)'/g)].map((m) => m[1]);
    assert.deepEqual(d14Audio, Array.from({ length: 10 }, (_, i) => `s${String(i + 1).padStart(2, '0')}.mp3`), 'd14: service worker lists only the ten actual lesson takes (s01–s10), not s00');
  }


  if (ids.includes('d15')) {
    const lesson = JSON.parse(read('tools/farsi-film/d15.json'));
    assert.equal(lesson.title, 'کاجستان', 'd15: lesson title is Kajestan');
    assert.deepEqual(lesson.pages, [111,120], 'd15: covers printed pages 111–120');
    assert.deepEqual(lesson.scenes.map((s) => s.id), ['s01','s02','s03','s04','s05','s06','s07','s08','s09','s10'], 'd15: ten ordered scenes');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 8, 'd15: eight instructional sections count toward progress');
    assert.deepEqual([...new Set(lesson.scenes.map((s) => s.art.file))].sort(), ['art-kajestan-seedlings-rain.jpg','art-kajestan-storm.jpg','art-life-grandfather.jpg','art-life-journey.jpg','art-life-reflection.jpg','art-saadi-hikayat.jpg'], 'd15: six original lesson illustrations are used');
    assert.equal(lesson.scenes.find((s) => s.id === 's04').art.file, 'art-kajestan-seedlings-rain.jpg', 'd15/s04: the new rainy-seedlings illustration is used');
    assert.ok(exists('games/farsi-film/d15/img/art-kajestan-seedlings-rain.jpg') && fs.statSync(path.join(root, 'games/farsi-film/d15/img/art-kajestan-seedlings-rain.jpg')).size > 50000, 'd15/s04: the full-size rainy-seedlings illustration is present');
    assert.ok(sw.includes("'./games/farsi-film/d15/img/art-kajestan-seedlings-rain.jpg'"), 'd15/s04: the new illustration is precached offline');
    assert.ok(eng.includes('mf-d15-rain-overlay') && read('games/farsi-film/engine.css').includes('@keyframes mfD15RainFall') && read('games/farsi-film/engine.css').includes('@keyframes mfD15RootGlow'), 'd15/s04: the rainfall and root-glow animations are wired');
    const poemWork = lesson.scenes.find((s) => s.id === 's03');
    assert.match(poemWork.beats[0].s, /سه گزارهٔ صفحهٔ صدوسیزده.*پرسش چهارم باز است/);
    assert.match(poemWork.beats[0].s, /پرسش پنجمی چاپ نشده/);
    assert.equal(lesson.scenes.find((s) => s.id === 's04').name, 'واژه‌آموزی: چو و چون', 'd15: language study follows the poem work');
    const firstStory = lesson.scenes.find((s) => s.id === 's05'), secondStory = lesson.scenes.find((s) => s.id === 's06');
    assert.deepEqual(firstStory.bookPages, [114,115,116], 'd15: first story segment ends on the violinist at p.116');
    assert.deepEqual(secondStory.bookPages, [116,117,118], 'd15: second story segment continues from the shared p.116 crop');
    assert.equal(firstStory.extraImgs.at(-1).file, 'q120');
    assert.equal(secondStory.img, 'q120');
    assert.match(secondStory.beats[0].s, /لاک‌پشت.*تخت می‌پرسد.*تخت می‌گوید کمی استراحت/);
    assert.doesNotMatch(secondStory.beats[0].s, /درخت می‌پرسد|با درخت سخن می‌گوید/, 'd15: p.117 says the boy speaks with the bed, not a tree');
    assert.match(lesson.scenes.find((s) => s.id === 's07').beats[0].s, /شخصیت اصلی پسرک است/);
    assert.match(lesson.scenes.find((s) => s.id === 's09').beats[0].s, /قدر عافیت کسی داند/);
    const d15Audio = [...sw.matchAll(/'\.\/games\/farsi-film\/d15\/a\/([^']+)'/g)].map((m) => m[1]);
    assert.deepEqual(d15Audio, Array.from({ length: 10 }, (_, i) => `s${String(i + 1).padStart(2, '0')}.mp3`), 'd15: service worker lists only the ten actual lesson takes (s01–s10), not s00');
  }

  if (ids.includes('d07')) {
    const lesson = JSON.parse(read('tools/farsi-film/d07.json'));
    assert.equal(lesson.title, 'فرهنگ بومی (۱)', 'd07: the free lesson uses the verified local-culture title');
    assert.deepEqual(lesson.pages, [55,56], 'd07: covers printed pages 55–56');
    assert.equal(lesson.scenes.length, 10, 'd07: ten scenes');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 8, 'd07: eight instructional sections');
    assert.deepEqual([...new Set(lesson.scenes.flatMap((s) => [s.img, ...(s.extraImgs || []).map((x) => x.file)]).filter(Boolean))].sort(), ['q125','q126'], 'd07: the only textbook crops are the two verified blank activity pages');
    const d07CropPages = new Map();
    lesson.scenes.forEach((s) => { if (s.img) d07CropPages.set(s.img, s.page); (s.extraImgs || []).forEach((x) => d07CropPages.set(x.file, x.page)); });
    assert.equal(d07CropPages.get('q125'), 55); assert.equal(d07CropPages.get('q126'), 56);
    assert.deepEqual([...new Set(lesson.scenes.map((s) => s.art.file))].sort(), ['art-local-conversation.jpg','art-local-notes.jpg','art-local-review.jpg','art-local-study.jpg','art-local-writing.jpg'], 'd07: five original process illustrations, not cultural examples');
    assert.match(lesson.scenes[1].beats[0].s, /کتاب یک متن یا موضوع آماده تعیین نکرده است/);
    assert.match(lesson.scenes[6].beats[0].s, /جمله‌های تمرین چاپ نشده‌اند.*جملهٔ آماده یا پاسخ‌نامه نمی‌سازیم/);
    assert.match(lesson.scenes[7].beats[0].s, /نه پرسش‌های ازپیش‌چاپ‌شده/);
    assert.match(lesson.scenes[9].beats[0].s, /هیچ نمونهٔ فرهنگیِ ساختگی/);
    const d07Audio = [...sw.matchAll(/'\.\/games\/farsi-film\/d07\/a\/([^']+)'/g)].map((m) => m[1]);
    assert.deepEqual(d07Audio, ['s00.mp3', ...Array.from({ length: 10 }, (_, i) => `s${String(i + 1).padStart(2, '0')}.mp3`)], 'd07: bismillah and ten prepared narration takes are precached; free writing has no invented text or key');
  }

  if (ids.includes('d16')) {
    const lesson = JSON.parse(read('tools/farsi-film/d16.json'));
    assert.equal(lesson.title, 'وقتی بوعلی کودک بود', 'd16: verified lesson title');
    assert.deepEqual(lesson.pages, [122,129], 'd16: covers printed pages 122–129');
    assert.equal(lesson.scenes.length, 10, 'd16: ten scenes');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 8, 'd16: eight instructional sections');
    assert.deepEqual([...new Set(lesson.scenes.map((s) => s.art.file))].sort(), ['art-avicenna-inquiry.jpg','art-avicenna-mother.jpg','art-avicenna-observation.jpg','art-avicenna-study-light.jpg','art-spring-stone.jpg'], 'd16: five original story/poem illustrations');
    assert.equal(lesson.scenes.find((s) => s.id === 's04').art.file, 'art-avicenna-study-light.jpg', 'd16/s04: the new lamplit-study illustration is used');
    assert.ok(exists('games/farsi-film/d16/img/art-avicenna-study-light.jpg') && fs.statSync(path.join(root, 'games/farsi-film/d16/img/art-avicenna-study-light.jpg')).size > 50000, 'd16/s04: the full-size lamplit-study illustration is present');
    assert.ok(sw.includes("'./games/farsi-film/d16/img/art-avicenna-study-light.jpg'"), 'd16/s04: the new illustration is precached offline');
    assert.ok(eng.includes('mf-d16-study-overlay') && read('games/farsi-film/engine.css').includes('@keyframes mfD16PageTurn') && read('games/farsi-film/engine.css').includes('@keyframes mfD16IdeaGlow'), 'd16/s04: the page-turn and idea-glow animations are wired');
    const all = JSON.stringify(lesson);
    const d16CropPages = new Map();
    lesson.scenes.forEach((s) => { if (s.img) d16CropPages.set(s.img, s.page); (s.extraImgs || []).forEach((x) => d16CropPages.set(x.file, x.page)); });
    for (let page = 122; page <= 129; page++) assert.equal(d16CropPages.get(`q${page + 5}`), page, `d16: q${page + 5} is paired with printed page ${page}`);
    assert.match(lesson.scenes[1].beats[0].s, /با کاهش، تغییر و افزایش.*مرد هزار ساله.*رضا حجّت/);
    assert.match(lesson.scenes[2].beats[0].s, /نادرست.*درست.*درست/);
    assert.match(lesson.scenes[3].beats[0].s, /چهار پرسش چاپی.*پرسش پنجم در کتاب چاپ نشده است/);
    assert.match(lesson.scenes[5].beats[0].s, /پنج گام تصویرخوانی/);
    assert.match(lesson.scenes[6].beats[0].s, /چشمه و سنگ.*محمّدتقی بهار/);
    assert.match(lesson.scenes[7].beats[0].s, /دو پرسش خوانش و فهم.*پاسخِ نمونه/);
    assert.match(lesson.scenes[8].beats[0].s, /خط خالی وجود دارد؛ فیلم برای آن پرسش تازه‌ای نمی‌سازد/);
  }

  if (ids.includes('d17')) {
    const lesson = JSON.parse(read('tools/farsi-film/d17.json'));
    assert.equal(lesson.title, 'کار و تلاش', 'd17: verified lesson title');
    assert.deepEqual(lesson.pages, [130,140], 'd17: covers printed pages 130–140');
    assert.equal(lesson.scenes.length, 10, 'd17: ten scenes');
    assert.equal(lesson.scenes.filter((s) => !s.card).length, 8, 'd17: eight instructional sections');
    assert.deepEqual([...new Set(lesson.scenes.map((s) => s.art.file))].sort(), ['art-biruni-learning.jpg','art-biruni-question.jpg','art-niayesh-garden.jpg','art-solomon-ant.jpg','art-young-pilgrim-honesty.jpg'], 'd17: five original lesson illustrations');
    assert.equal(lesson.scenes.find((s) => s.id === 's08').art.file, 'art-young-pilgrim-honesty.jpg', 'd17/s08: the new honest-encounter illustration is used');
    assert.ok(exists('games/farsi-film/d17/img/art-young-pilgrim-honesty.jpg') && fs.statSync(path.join(root, 'games/farsi-film/d17/img/art-young-pilgrim-honesty.jpg')).size > 50000, 'd17/s08: the full-size honest-encounter illustration is present');
    assert.ok(sw.includes("'./games/farsi-film/d17/img/art-young-pilgrim-honesty.jpg'"), 'd17/s08: the new illustration is precached offline');
    assert.ok(eng.includes('mf-d17-honesty-overlay') && read('games/farsi-film/engine.css').includes('@keyframes mfD17CoinReturn') && read('games/farsi-film/engine.css').includes('@keyframes mfD17HonestyGlow'), 'd17/s08: the returning-coin and honesty-glow animations are wired');
    const d17CropPages = new Map();
    lesson.scenes.forEach((s) => { if (s.img) d17CropPages.set(s.img, s.page); (s.extraImgs || []).forEach((x) => d17CropPages.set(x.file, x.page)); });
    for (let page = 130; page <= 140; page++) assert.equal(d17CropPages.get(`q${page + 5}`), page, `d17: q${page + 5} is paired with printed page ${page}`);
    assert.match(lesson.scenes[1].beats[0].s, /پروین اعتصامی.*قناعت.*امید/);
    assert.match(lesson.scenes[2].beats[0].s, /درست، نادرست، درست.*پرسش پنجمی چاپ نشده است/);
    assert.match(lesson.scenes[3].beats[0].s, /ترتیب واژه‌ها دگرگون می‌شود/);
    assert.match(lesson.scenes[4].beats[0].s, /چهار گام چاپی/);
    assert.match(lesson.scenes[5].beats[0].s, /۴۰۹ قمری.*اسفندیار معتمدی/);
    assert.match(lesson.scenes[6].beats[0].s, /شش پرسش دارد.*پاسخ‌های دو تا چهار باز و نمونه‌اند/);
    assert.match(lesson.scenes[7].beats[0].s, /پنجاه دینار.*راستی، راه نجات است/);
    assert.match(lesson.scenes[8].beats[0].s, /صفحه.*جداگانه.*نیایش.*دو بیت/);
    assert.ok(lesson.scenes.every((scene) => scene.animateSteps), 'd17: every scene, including the opening and closing cards, advances its text with the narration');
    for (const scene of lesson.scenes) {
      const beat = scene.beats.find((candidate) => 's' in candidate);
      assert.ok(beat && Array.isArray(beat.stepAnchors), `d17/${scene.id}: narrated step anchors are present`);
      assert.equal(beat.stepAnchors.length, beat.b.length, `d17/${scene.id}: one speech anchor per displayed line`);
      let cursor = -1;
      for (const anchor of beat.stepAnchors) {
        const at = beat.say.indexOf(anchor, cursor + 1);
        assert.ok(at > cursor, `d17/${scene.id}: anchor “${anchor}” occurs in spoken order`);
        cursor = at;
      }
      if (scene.fig) {
        assert.equal(beat.figAnchors.length, scene.fig.seq.length, `d17/${scene.id}: one audio anchor per diagram step`);
        cursor = -1;
        for (const anchor of beat.figAnchors) {
          const at = beat.say.indexOf(anchor, cursor + 1);
          assert.ok(at > cursor, `d17/${scene.id}: diagram anchor “${anchor}” occurs in spoken order`);
          cursor = at;
        }
      }
    }
    assert.ok(filmEngine.includes('function stepCuesFromAnchors(beat)') && filmEngine.includes('boardStepIndex(st.lines.map(function (l) { return l.t; }), scenePrg, st.stepCues)') && filmEngine.includes('progressAtCues(visualProgress, st.figCues)'), 'd17: captions and active diagram steps follow spoken-script anchors rather than label length');
  }

  assert.ok(!videos.includes('sec-farsi-films'), 'videos.html has no Persian films section (programs are not video files)');
  assert.ok(agents.includes('tools/farsi-film/build.py') && agents.includes('tests/farsi-film.cjs'), 'AGENTS.md documents the build tool and the test');
}

// بازطراحی مشترک را در خودِ پخش‌کننده برای هر ۱۷ فیلم می‌سنجیم: رسانه در قاب مرکزی، متن مرجع در راست.
for (const id of allIds) {
  const page = `games/farsi-film-${id}.html`, data = read(`games/farsi-film/${id}/data.js`);
  const runtime = JSON.parse(data.slice(data.indexOf('FARSIFILM.data(') + 15, data.lastIndexOf(');')));
  const dom = new JSDOM(read(page), { url: `https://example.org/${page}`, runScripts: 'outside-only', pretendToBeVisual: true });
  const win = dom.window;
  win.requestAnimationFrame = () => 1;
  let prefersReducedMotion = false;
  win.matchMedia = () => ({ matches: prefersReducedMotion, addEventListener() {}, removeEventListener() {} });
  win.scrollTo = () => {};
  let viewport = { width: 1280, height: 900 };
  Object.defineProperty(win, 'innerHeight', { configurable: true, get: () => viewport.height });
  Object.defineProperty(win.HTMLElement.prototype, 'clientWidth', { configurable: true, get() { return this.id === 'p-lesson' ? viewport.width : 0; } });
  function LayoutAudio() { this.paused = true; this.error = null; this.ended = false; this.readyState = 0; this.currentTime = 0; this.playbackRate = 1; }
  LayoutAudio.prototype.addEventListener = function () {};
  LayoutAudio.prototype.pause = function () { this.paused = true; };
  LayoutAudio.prototype.play = function () { this.paused = false; return Promise.resolve(); };
  LayoutAudio.prototype.load = function () {};
  win.Audio = LayoutAudio;
  win.eval(read('games/farsi-film/engine.js'));
  win.eval(data);
  win.FARSIFILM.start({ gameId: runtime.gameId });
  const transcriptButton = win.document.querySelector('#olTranscriptBtn');
  const transcriptPanel = win.document.querySelector('#olTranscript');
  assert.ok(transcriptButton && transcriptPanel && transcriptPanel.hidden, `${id}: the optional transcript starts closed`);
  assert.equal(transcriptButton.getAttribute('aria-expanded'), 'false', `${id}: transcript disclosure exposes its collapsed state`);
  const debug = win.FARSIFILM._debug;
  const sceneIndex = debug.scenes.findIndex((scene) => !scene.card);
  const scene = debug.scenes[sceneIndex], track = runtime.timeline.find((entry) => entry.id === scene.id);
  const bookmarkButton = win.document.querySelector('#olMarkBtn');
  const reviewButton = win.document.querySelector('#olReviewBtn');
  const markCount = win.document.querySelector('#olMarkCount');
  const markStatus = win.document.querySelector('#olMarkStatus');
  const studyNotes = win.document.querySelector('#olStudyNotes');
  const studyNoteInput = win.document.querySelector('#olStudyNoteInput');
  const studyNoteCount = win.document.querySelector('#olStudyNoteCount');
  const studyNoteClear = win.document.querySelector('#olStudyNoteClear');
  const studyNoteStatus = win.document.querySelector('#olStudyNoteStatus');
  assert.ok(bookmarkButton && reviewButton && markCount && markStatus, `${id}: local review bookmarks are available`);
  assert.ok(studyNotes && studyNoteInput && studyNoteCount && studyNoteClear && studyNoteStatus, `${id}: per-scene study notes are available`);
  assert.equal(studyNotes.open, false, `${id}: the optional notebook starts collapsed`);
  assert.equal(studyNoteInput.maxLength, 1000, `${id}: local notes have a safe, bounded length`);
  assert.equal(studyNoteStatus.getAttribute('role'), 'status', `${id}: notebook actions are announced accessibly`);
  assert.equal(markStatus.getAttribute('role'), 'status', `${id}: bookmark changes are announced accessibly`);
  assert.equal(bookmarkButton.disabled, true, `${id}: title/bismillah cards cannot be marked as lesson sections`);
  assert.equal(reviewButton.disabled, true, `${id}: review navigation is disabled when no section is marked`);
  assert.equal(markCount.textContent, '۰', `${id}: empty review count uses Persian digits`);
  debug.at(sceneIndex, track.cues[0]);
  assert.equal(bookmarkButton.disabled, false, `${id}/${scene.id}: instructional scenes can be marked`);
  assert.equal(studyNoteInput.disabled, false, `${id}/${scene.id}: this scene accepts a personal note`);
  assert.ok(win.document.querySelector('#olStudyNoteLabel').textContent.includes(scene.name), `${id}/${scene.id}: the notebook names its active scene`);
  bookmarkButton.click();
  assert.equal(bookmarkButton.getAttribute('aria-pressed'), 'true', `${id}/${scene.id}: bookmark toggle exposes its selected state`);
  assert.match(markStatus.textContent, /در همین دستگاه ذخیره شد/, `${id}/${scene.id}: the local-only scope is communicated to the learner`);
  assert.ok(win.document.querySelectorAll('.ol-sc')[sceneIndex].classList.contains('marked'), `${id}/${scene.id}: marked scenes show a star in the lesson list`);
  let persistedMarks = JSON.parse(win.localStorage.getItem('hakim.farsifilm.v1'))[id].marked;
  assert.equal(persistedMarks[scene.id], 1, `${id}/${scene.id}: review mark is saved locally under its film`);
  bookmarkButton.click();
  assert.equal(bookmarkButton.getAttribute('aria-pressed'), 'false', `${id}/${scene.id}: a mark can be removed`);
  assert.equal(reviewButton.disabled, true, `${id}/${scene.id}: removing the last mark disables review navigation`);
  assert.equal(markCount.textContent, '۰', `${id}: removing the last mark updates the count`);
  bookmarkButton.click();
  const nextReviewIndex = debug.scenes.findIndex((candidate, i) => i > sceneIndex && !candidate.card);
  if (nextReviewIndex >= 0) {
    const nextReviewScene = debug.scenes[nextReviewIndex], nextReviewTrack = runtime.timeline.find((entry) => entry.id === nextReviewScene.id);
    debug.at(nextReviewIndex, nextReviewTrack.cues[0]);
    bookmarkButton.click();
    assert.equal(markCount.textContent, '۲', `${id}: multiple marked sections are counted`);
    persistedMarks = JSON.parse(win.localStorage.getItem('hakim.farsifilm.v1'))[id].marked;
    assert.equal(persistedMarks[scene.id], 1, `${id}: the first review mark remains saved`);
    assert.equal(persistedMarks[nextReviewScene.id], 1, `${id}: a second review mark is saved independently`);
    debug.at(sceneIndex, track.cues[0]);
    debug.play();
    reviewButton.click();
    assert.equal(debug.state().id, nextReviewScene.id, `${id}: review navigation moves to the next marked section in book order`);
    assert.equal(debug.state().playing, true, `${id}: review navigation preserves active playback`);
    debug.pause();
    reviewButton.click();
    assert.equal(debug.state().id, scene.id, `${id}: review navigation wraps to the first mark`);
    assert.equal(debug.state().playing, false, `${id}: review navigation does not start paused playback`);
    const firstNote = 'یادداشتِ شخصی برای ' + scene.name;
    studyNotes.open = true;
    studyNoteInput.value = firstNote;
    studyNoteInput.dispatchEvent(new win.Event('input', { bubbles: true }));
    assert.equal(JSON.parse(win.localStorage.getItem('hakim.farsifilm.v1'))[id].notes[scene.id], firstNote, `${id}/${scene.id}: notes autosave locally for the active scene`);
    assert.equal(studyNoteClear.disabled, false, `${id}/${scene.id}: saved notes can be cleared`);
    const persianNoteLength = String(firstNote.length).replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
    assert.equal(studyNoteCount.textContent, `${persianNoteLength} / ۱۰۰۰ نویسه`, `${id}/${scene.id}: the character count updates as the learner writes`);
    debug.at(nextReviewIndex, nextReviewTrack.cues[0]);
    assert.equal(studyNoteInput.value, '', `${id}/${nextReviewScene.id}: another scene starts with its own note, not the previous one`);
    const secondNote = 'یادداشتِ بخش دوم';
    studyNoteInput.value = secondNote;
    studyNoteInput.dispatchEvent(new win.Event('input', { bubbles: true }));
    assert.equal(JSON.parse(win.localStorage.getItem('hakim.farsifilm.v1'))[id].notes[nextReviewScene.id], secondNote, `${id}/${nextReviewScene.id}: each scene saves an independent note`);
    debug.at(sceneIndex, track.cues[0]);
    assert.equal(studyNoteInput.value, firstNote, `${id}/${scene.id}: returning to a scene restores its saved note`);
    if (id === 'd01') {
      const restoredDom = new JSDOM(read(page), { url: `https://example.org/${page}`, runScripts: 'outside-only', pretendToBeVisual: true });
      const restoredWin = restoredDom.window;
      restoredWin.requestAnimationFrame = () => 1;
      restoredWin.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      restoredWin.scrollTo = () => {};
      restoredWin.Audio = LayoutAudio;
      restoredWin.localStorage.setItem('hakim.farsifilm.v1', win.localStorage.getItem('hakim.farsifilm.v1'));
      restoredWin.eval(read('games/farsi-film/engine.js'));
      restoredWin.eval(data);
      restoredWin.FARSIFILM.start({ gameId: runtime.gameId });
      const restoredDebug = restoredWin.FARSIFILM._debug;
      const restoredSceneIndex = restoredDebug.scenes.findIndex((candidate) => candidate.id === scene.id);
      const restoredNextIndex = restoredDebug.scenes.findIndex((candidate) => candidate.id === nextReviewScene.id);
      assert.ok(restoredWin.document.querySelectorAll('.ol-sc')[restoredSceneIndex].classList.contains('marked'), 'd01: review marks survive a page reload');
      assert.ok(restoredWin.document.querySelectorAll('.ol-sc')[restoredNextIndex].classList.contains('marked'), 'd01: all marked sections are restored on reload');
      assert.equal(restoredWin.document.querySelector('#olMarkCount').textContent, '۲', 'd01: restored review count matches saved local marks');
      assert.equal(restoredWin.document.querySelector('#olReviewBtn').disabled, false, 'd01: review navigation is available after reload');
      assert.equal(restoredWin.document.querySelector('#olStudyNoteInput').value, secondNote, 'd01: the note for the last saved scene is restored after reload');
      restoredDebug.at(restoredSceneIndex, track.cues[0]);
      assert.equal(restoredWin.document.querySelector('#olStudyNoteInput').value, firstNote, 'd01: a different scene restores its own note after reload');
      restoredWin.document.querySelector('#olStudyNoteClear').click();
      const notesAfterClear = JSON.parse(restoredWin.localStorage.getItem('hakim.farsifilm.v1')).d01.notes;
      assert.equal(notesAfterClear[scene.id], undefined, 'd01: clearing removes only the active scene note');
      assert.equal(notesAfterClear[nextReviewScene.id], secondNote, 'd01: clearing one note preserves notes for other scenes');
      assert.equal(restoredWin.document.querySelector('#olStudyNoteCount').textContent, '۰ / ۱۰۰۰ نویسه', 'd01: clearing resets the character count');
      assert.match(restoredWin.document.querySelector('#olStudyNoteStatus').textContent, /پاک شد/, 'd01: clearing announces the result accessibly');
      restoredDom.window.close();
    }
  }
  debug.at(sceneIndex, track.cues[0]);
  const storyFrame = win.document.querySelector('.mf-story-art');
  assert.ok(storyFrame.style.getPropertyValue('--mf-frame-glow') && storyFrame.style.getPropertyValue('--mf-frame-glow-color'), `${id}: the art frame receives its scene-matched glow`);
  const cameraStart = win.document.querySelector('.mf-story-image').style.transform;
  const lightStart = win.document.querySelector('.mf-art-glass').style.getPropertyValue('--mf-light-drift-x');
  const cameraEndAt = track.cues[0] + (track.ends[track.ends.length - 1] - track.cues[0]) * .82;
  debug.at(sceneIndex, cameraEndAt);
  const cameraEndImage = win.document.querySelector('.mf-story-image');
  assert.notEqual(cameraEndImage.style.transform, cameraStart, `${id}: subject-directed camera travel advances with its spoken scene`);
  assert.ok(cameraEndImage.style.transform.includes('rotate('), `${id}: a restrained camera settle adds depth to the pan`);
  assert.notEqual(win.document.querySelector('.mf-art-glass').style.getPropertyValue('--mf-light-drift-x'), lightStart, `${id}: soft reflected light shifts with the scene`);
  prefersReducedMotion = true;
  debug.at(sceneIndex, track.cues[0]);
  const reducedStart = win.document.querySelector('.mf-story-image').style.transform;
  debug.at(sceneIndex, cameraEndAt);
  assert.equal(win.document.querySelector('.mf-story-image').style.transform, reducedStart, `${id}: reduced-motion keeps the camera still`);
  prefersReducedMotion = false;
  debug.at(sceneIndex, track.cues[0]);
  const canvas = win.document.querySelector('.mf-mp'), references = win.document.querySelector('.mf-reference-panel');
  assert.ok(canvas.querySelector('.mf-story-art'), `${id}: a scene illustration is rendered in the central media canvas`);
  assert.equal(!!canvas.querySelector('.mf-media-diagram'), !!scene.fig, `${id}: its scene-specific animated diagram is central when defined`);
  assert.ok(!references.querySelector('.mf-story-art, .mf-media-diagram'), `${id}: reference text stays on the right, not mixed into the media canvas`);
  assert.ok(references.querySelector('.mf-reference-list li'), `${id}: the right-hand reference column contains the active lesson text`);
  assert.equal(references.style.left, '820px', `${id}: the text-reference column is positioned on the right side of the stage`);
  assert.equal(canvas.style.left, '36px', `${id}: the image/narrative canvas takes the central-left media area`);
  assert.equal(win.document.querySelector('.mf-narrator-dock').style.left, '572px', `${id}: the animated narrator is docked over the central media`);
  assert.match(references.querySelector('.mf-ref-page').textContent, /کتاب فارسی پنجم/, `${id}: source-page context is labeled in the reference column`);
  for (const [width, height] of [[360,640],[390,844],[844,390],[768,1024],[1024,768],[1440,900]]) {
    viewport = { width, height };
    win.dispatchEvent(new win.Event('resize'));
    const expected = Math.max(Math.min(width, 1176, (height - 200) * 16 / 9) / 1280, Math.min(width, 1176) / 1280 * .62);
    const actual = Number(win.document.querySelector('#olStage').style.transform.match(/scale\(([^)]+)\)/)[1]);
    const holder = win.document.querySelector('#olHolder');
    assert.ok(Math.abs(actual - expected) < .0001, `${id}: stage scaling is stable at ${width}×${height}`);
    assert.ok(Number.parseFloat(holder.style.width) <= width + 1 && Number.parseFloat(holder.style.height) <= height + 1, `${id}: central media and right reference column stay inside ${width}×${height}`);
  }
  if (id === 'd17') {
    const toPersianDigits = (text) => text.replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
    for (const narrationScene of runtime.scenes) {
      const beat = narrationScene.beats.find((candidate) => 's' in candidate);
      const track = runtime.timeline.find((entry) => entry.id === narrationScene.id);
      const positions = beat.stepAnchors.map((anchor) => beat.say.indexOf(anchor));
      const sceneIndex = debug.scenes.findIndex((candidate) => candidate.id === narrationScene.id);
      for (let i = 0; i < beat.b.length; i++) {
        const progress = i === 0 ? 0 : positions[i] / beat.say.length;
        const next = i + 1 < positions.length ? positions[i + 1] / beat.say.length : 1;
        const epsilon = Math.min(.0001, Math.max(.00001, (next - progress) / 4));
        debug.at(sceneIndex, track.cues[0] + (track.ends[0] - track.cues[0]) * (progress + epsilon));
        assert.equal(win.document.querySelector('#olSub').textContent, toPersianDigits(beat.b[i]), `d17/${narrationScene.id}: subtitle switches at its spoken phrase anchor`);
        assert.ok(references.querySelector('.mf-guided-now'), `d17/${narrationScene.id}: the matching reference line is highlighted`);
      }
      if (narrationScene.fig) {
        for (let i = 0; i < beat.figAnchors.length; i++) {
          const progress = i === 0 ? 0 : beat.say.indexOf(beat.figAnchors[i]) / beat.say.length;
          const next = i + 1 < beat.figAnchors.length ? beat.say.indexOf(beat.figAnchors[i + 1]) / beat.say.length : 1;
          const epsilon = Math.min(.0001, Math.max(.00001, (next - progress) / 4));
          debug.at(sceneIndex, track.cues[0] + (track.ends[0] - track.cues[0]) * (progress + epsilon));
          const activeIndex = narrationScene.fig.seq[i];
          const activeText = narrationScene.fig.t === 'chain'
            ? win.document.querySelector('.mf-chain-node.active text:not(.mf-chain-num)')
            : win.document.querySelector('.mf-pair-row.active .mf-pair-right');
          const expectedText = narrationScene.fig.t === 'chain'
            ? narrationScene.fig.nodes[activeIndex]
            : narrationScene.fig.pairs[activeIndex][0];
          assert.equal(activeText && activeText.textContent, expectedText, `d17/${narrationScene.id}: diagram highlights the item at its spoken phrase anchor`);
        }
      }
    }
  }
  const walnutIndex = debug.scenes.findIndex((candidate) => candidate.art && candidate.art.kind === 'walnut');
  if (walnutIndex >= 0) {
    const walnutScene = debug.scenes[walnutIndex], walnutTrack = runtime.timeline.find((entry) => entry.id === walnutScene.id);
    debug.at(walnutIndex, walnutTrack.cues[0]);
    const nutStart = win.document.querySelector('.mf-art-walnut-drop').style.transform;
    debug.at(walnutIndex, walnutTrack.ends[walnutTrack.ends.length - 1]);
    const nut = win.document.querySelector('.mf-art-walnut-drop');
    assert.notEqual(nut.style.transform, nutStart, `${id}: walnut falls and settles once as its narrated event advances`);
    assert.equal(nut.style.animation, 'none', `${id}: the walnut animation is progress-driven, not an endless loop`);
  }
  const expectedTranscriptFor = (selectedScene, selectedTrack) => {
    const entries = [];
    let spoken = 0;
    for (const beat of selectedScene.beats || []) {
      if (!Object.prototype.hasOwnProperty.call(beat, 's')) continue;
      const text = String(beat.say || (Array.isArray(beat.sayParts) && beat.sayParts.length ? beat.sayParts.join(' ') : beat.s) || '').trim();
      if (text) entries.push({ text, time: selectedTrack.cues[spoken] });
      spoken++;
    }
    return entries;
  };
  debug.at(sceneIndex, track.cues[0]);
  transcriptButton.click();
  assert.equal(transcriptPanel.hidden, false, `${id}: transcript opens on demand`);
  assert.equal(transcriptButton.getAttribute('aria-expanded'), 'true', `${id}: transcript button announces its expanded state`);
  assert.equal(win.document.activeElement.id, 'olTranscriptHeading', `${id}: opening the transcript moves focus to its heading`);
  assert.ok(win.document.querySelector('#olTranscriptHeading').textContent.includes(scene.name), `${id}: transcript heading names the active scene`);
  let transcriptRows = [...win.document.querySelectorAll('.mf-transcript-item')];
  let expectedTranscript = expectedTranscriptFor(scene, track);
  assert.equal(transcriptRows.length, expectedTranscript.length, `${id}/${scene.id}: one transcript paragraph per narrated cue`);
  for (let i = 0; i < transcriptRows.length; i++) {
    assert.equal(transcriptRows[i].querySelector('.mf-transcript-text').textContent, expectedTranscript[i].text, `${id}/${scene.id}: transcript preserves the complete spoken text for cue ${i + 1}`);
    assert.equal(Number(transcriptRows[i].getAttribute('data-transcript-time')), expectedTranscript[i].time, `${id}/${scene.id}: paragraph links to its audio cue`);
  }
  assert.equal(transcriptRows[0].getAttribute('aria-current'), 'location', `${id}/${scene.id}: the currently narrated paragraph is identified accessibly`);
  const nextSceneIndex = debug.scenes.findIndex((candidate, i) => i !== sceneIndex && !candidate.card);
  if (nextSceneIndex >= 0) {
    const nextScene = debug.scenes[nextSceneIndex], nextTrack = runtime.timeline.find((entry) => entry.id === nextScene.id);
    debug.at(nextSceneIndex, nextTrack.cues[0]);
    const nextTranscript = expectedTranscriptFor(nextScene, nextTrack);
    assert.ok(win.document.querySelector('#olTranscriptHeading').textContent.includes(nextScene.name), `${id}: open transcript follows scene changes`);
    assert.equal(win.document.querySelectorAll('.mf-transcript-item').length, nextTranscript.length, `${id}/${nextScene.id}: transcript refreshes for the new scene`);
    assert.equal(win.document.querySelector('.mf-transcript-text').textContent, nextTranscript[0].text, `${id}/${nextScene.id}: refreshed transcript content matches its narration`);
    debug.at(sceneIndex, track.cues[0]);
  }
  const transcriptTargets = id === 'd05' ? ['s05', 's09'] : id === 'd09' ? ['s02'] : id === 'd06' ? ['s04'] : id === 'd01' ? ['s14'] : [];
  for (const targetId of transcriptTargets) {
    const targetScene = runtime.scenes.find((candidate) => candidate.id === targetId);
    const targetIndex = debug.scenes.findIndex((candidate) => candidate.id === targetId);
    const targetTrack = runtime.timeline.find((entry) => entry.id === targetId);
    debug.at(targetIndex, targetTrack.cues[0]);
    const targetTranscript = expectedTranscriptFor(targetScene, targetTrack);
    const targetRows = [...win.document.querySelectorAll('.mf-transcript-item')];
    assert.equal(targetRows.length, targetTranscript.length, `${id}/${targetId}: transcript paragraphs cover all narrated beats, including pauses and split takes`);
    for (let i = 0; i < targetRows.length; i++) {
      assert.equal(targetRows[i].querySelector('.mf-transcript-text').textContent, targetTranscript[i].text, `${id}/${targetId}: full narration, not only the summary, is transcribed`);
      assert.equal(Number(targetRows[i].getAttribute('data-transcript-time')), targetTranscript[i].time, `${id}/${targetId}: each narration paragraph uses its cue time`);
    }
    const splitBeat = targetScene.beats.find((beat) => Array.isArray(beat.sayParts) && beat.sayParts.length > 1);
    if (splitBeat) {
      const splitIndex = targetTranscript.findIndex((entry) => entry.text === splitBeat.say.trim());
      assert.equal(targetRows[splitIndex].querySelectorAll('.mf-transcript-part').length, splitBeat.sayParts.length, `${id}/${targetId}: separate narration takes remain readable as paragraph breaks`);
    }
  }
  debug.at(sceneIndex, track.cues[0]);
  transcriptRows = [...win.document.querySelectorAll('.mf-transcript-item')];
  expectedTranscript = expectedTranscriptFor(scene, track);
  const pausedTarget = Number(transcriptRows[0].getAttribute('data-transcript-time'));
  transcriptRows[0].click();
  assert.equal(debug.state().playing, false, `${id}: transcript seeking does not start paused playback`);
  assert.ok(Math.abs(debug.state().t - pausedTarget) < .0001, `${id}: selecting a transcript paragraph seeks to its cue`);
  const playingIndex = expectedTranscript.length > 1 ? 1 : 0;
  debug.play();
  transcriptRows[playingIndex].click();
  assert.equal(debug.state().playing, true, `${id}: transcript seeking preserves active playback`);
  assert.ok(Math.abs(debug.state().t - expectedTranscript[playingIndex].time) < .0001, `${id}: active playback seeks to the selected cue`);
  assert.equal(transcriptRows[playingIndex].getAttribute('aria-current'), 'location', `${id}: current transcript highlight follows seeking`);
  debug.pause();
  win.document.querySelector('#olTranscriptClose').click();
  assert.equal(transcriptPanel.hidden, true, `${id}: close button hides the transcript`);
  assert.equal(transcriptButton.getAttribute('aria-expanded'), 'false', `${id}: close button updates disclosure state`);
  assert.equal(win.document.activeElement, transcriptButton, `${id}: closing restores focus to the transcript control`);
  transcriptButton.click();
  transcriptPanel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  assert.equal(transcriptPanel.hidden, true, `${id}: Escape closes the transcript`);
  assert.equal(win.document.activeElement, transcriptButton, `${id}: Escape restores focus to the transcript control`);
  if (id === 'd05') {
    const flowerIndex = debug.scenes.findIndex((candidate) => candidate.id === 's05');
    const flowerTrack = runtime.timeline.find((entry) => entry.id === 's05');
    debug.at(flowerIndex, flowerTrack.cues[0]);
    const flowers = [...win.document.querySelectorAll('.mf-ls-blossom')];
    assert.equal(flowers.length, 3, 'd05/s05: all three narrated flowers render');
    assert.ok(flowers.every((flower) => /^translate\(-?\d+(?:\.\d+)? -?\d+(?:\.\d+)?\) scale\(-?\d+(?:\.\d+)?\)$/.test(flower.getAttribute('transform') || '')), 'd05/s05: flower transforms use numeric SVG coordinates');
  }
  if (id === 'd17') {
    const pageForFile = new Map();
    for (const sourceScene of runtime.scenes) {
      if (sourceScene.img) pageForFile.set(sourceScene.img, sourceScene.page);
      (sourceScene.extraImgs || []).forEach((image) => pageForFile.set(image.file, image.page));
    }
    for (const sourceScene of runtime.scenes.filter((candidate) => (candidate.extraImgs || []).length)) {
      const sceneIndex = debug.scenes.findIndex((candidate) => candidate.id === sourceScene.id);
      const sceneTrack = runtime.timeline.find((entry) => entry.id === sourceScene.id);
      debug.at(sceneIndex, sceneTrack.cues[0]);
      const thumbs = [...win.document.querySelectorAll('.mf-story-book')];
      const pages = thumbs.map((button) => pageForFile.get(button.getAttribute('data-book-image')));
      assert.deepEqual(pages, [...pages].sort((a, b) => a - b), `d17/${sourceScene.id}: book thumbnails follow ascending printed-page order`);
      const leftPositions = thumbs.map((button) => Number.parseFloat(button.style.left));
      for (let i = 1; i < leftPositions.length; i++) assert.ok(leftPositions[i - 1] > leftPositions[i], `d17/${sourceScene.id}: page order runs right-to-left for Persian reading`);
    }
  }
  dom.window.close();
}
console.log(`PASS: ${ids.length} persian films (${ids.join(', ')}) fully wired: page/player, data, narration, crops, offline audio, sw, sitemap, teacher panel, passport, calendar, school page, judges, README (and kept out of videos.html).`);
