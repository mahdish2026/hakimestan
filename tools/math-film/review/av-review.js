'use strict';
(() => {
  const STORE_KEY = 'hakim.mathfilm.av-review.v1';
  const STATUS_OPTIONS = [
    ['pending', 'هنوز بررسی نشده'],
    ['pass', 'درست؛ تأیید شد'],
    ['fix', 'نیازمند اصلاح'],
    ['unclear', 'نامشخص؛ بررسی بیشتر لازم است']
  ];
  const groupInfo = {
    tarkib95: { title: 'درصدها — tarkib95، صفحه‌های ۹۵–۹۶', subtitle: 'فیلم کامل ۱۴:۰۹ و پنج نقطهٔ محتوایی کلیدی' },
    p185forest: { title: 'پاسخ نمونهٔ فیلمی — حفظ جنگل‌ها، ص۱۸۵', subtitle: 'فیلم کوتاه تازه؛ روایت و پنج صحنه' },
    taqaron: { title: 'تقارن محوری — taqaron، صفحه‌های ۱۰۳–۱۰۹', subtitle: '۱۷ سرنخ حرکت، دو نقطهٔ پایانی s12 و یک نشانهٔ سیگنال s17' },
    makhlut66: { title: 'ضرب عددهای مخلوط — پیش‌نمایش صفحهٔ ۶۶', subtitle: 'سه نقطهٔ گفتار و حرکت در s01' }
  };
  const state = loadState();
  let items = [];
  let activeRequest = null;
  let requestSerial = 0;
  const frame = document.getElementById('film-player');
  const playerStatus = document.getElementById('player-status');
  const activeLabel = document.getElementById('active-label');
  const openTab = document.getElementById('open-player-tab');
  const saveStatus = document.getElementById('save-status');
  const groupContainer = document.getElementById('cue-groups');

  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      return parsed && parsed.entries && typeof parsed.entries === 'object' ? parsed.entries : {};
    } catch (_) {
      return {};
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ version: 1, entries: state }));
      saveStatus.textContent = 'نتیجه‌ها فقط در همین مرورگر ذخیره شدند.';
    } catch (_) {
      saveStatus.textContent = 'ذخیرهٔ محلی در این مرورگر در دسترس نیست؛ نتیجه را زودتر به JSON دریافت کنید.';
    }
    updateMetrics();
  }

  function formatSeconds(value) {
    const number = Number(value);
    return Number.isFinite(number) ? `${number.toFixed(number % 1 ? 2 : 0)} ثانیه` : '';
  }

  function makeItem(group, details) {
    return { group, ...details };
  }

  function buildTarkibItems() {
    const page = '../../../games/math-film-tarkib95.html';
    return [
      makeItem('tarkib95', {
        id: 'tarkib95-full', page, scene: 's00', seconds: 0,
        label: 'پخش پیوستهٔ کل فیلم — ۱۴:۰۹',
        phrase: 'تلفظ، وضوح گفتار، مکث‌ها و هم‌زمانی کلی تخته را از آغاز تا پایان بررسی کنید.',
        note: 'این مورد را فقط پس از تماشای پیوستهٔ تمام فیلم تأیید کنید.'
      }),
      makeItem('tarkib95', {
        id: 'tarkib95-s03', page, scene: 's03', seconds: 0,
        label: 's03 · کشاورزی و جنگل',
        phrase: 'کشاورزی ۴۲٪ = ۲۱٬۰۰۰ کیلومترمربع؛ جنگل ۱۶٪ = ۸٬۰۰۰ کیلومترمربع.',
        note: 'صحت گفتار و نمایش هم‌زمان درصدها و مقدارها.'
      }),
      makeItem('tarkib95', {
        id: 'tarkib95-s04', page, scene: 's04', seconds: 0,
        label: 's04 · سهم پول مریم',
        phrase: 'خرید کتاب ۱۰۰٬۰۰۰ ریال = ۲۰٪؛ مانده ۵۰٬۰۰۰ ریال.',
        note: 'صحت گفتار، مبلغ‌ها، جمع کل و حرکت تخته.'
      }),
      makeItem('tarkib95', {
        id: 'tarkib95-s05', page, scene: 's05', seconds: 0,
        label: 's05 · تخفیف مدیران',
        phrase: 'تخفیف و مبلغ پرداختی هر دو مدیر، از جمله عبارت «یک میلیون و ششصد هزار».',
        note: 'تلفظ عددها و تطبیق مبلغ روی تخته با صدای گوینده.'
      }),
      makeItem('tarkib95', {
        id: 'tarkib95-s07', page, scene: 's07', seconds: 0,
        label: 's07 · دو عدد و نسبت',
        phrase: 'دو عدد ۶۰۰ و ۴۰۰ با نسبت ۳:۲.',
        note: 'تطبیق عددها، نسبت و لحظهٔ نمایش با گفتار.'
      }),
      makeItem('tarkib95', {
        id: 'tarkib95-s10', page, scene: 's10', seconds: 0,
        label: 's10 · پایان فیلم',
        phrase: 'پایان‌بندی، جمع‌بندی و آخرین قاب.',
        note: 'برش پایانی، پایان صدا و ماندگاری قاب.'
      })
    ];
  }

  function buildForestItems() {
    const page = '../../../games/math-film-p185-forest.html';
    return [
      makeItem('p185forest', {
        id: 'p185-forest-full', page, scene: 's00', seconds: 0,
        label: 'پخش پیوستهٔ فیلم پاسخ نمونهٔ ص۱۸۵',
        phrase: 'پنج صحنه و کل روایت را پیوسته ببینید و بشنوید.',
        note: 'پاسخ باز و غیرانحصاری است؛ وضوح روایت، زمان‌بندی صحنه‌ها و پایان فیلم را بررسی کنید.'
      }),
      ...['s00', 's01', 's02', 's03', 's04'].map((scene, index) => makeItem('p185forest', {
        id: `p185-forest-${scene}`, page, scene, seconds: 0,
        label: `صحنهٔ ${index + 1} · ${['جنگل، خانهٔ زندگی', 'پیشگیری از آتش و زباله', 'مصرف مسئولانهٔ کاغذ', 'حفاظت از زیستگاه و گونه‌های بومی', 'جمع‌بندی'][index]}`,
        phrase: `صحت روایت و هماهنگی تصویر در ${['معرفی جنگل', 'پیشگیری و گزارش خطر', 'کاهش مصرف و بازیافت کاغذ', 'زیستگاه و برنامهٔ محلی', 'جمع‌بندی'][index]} را بررسی کنید.`,
        note: 'این بخش جزئی از یک پاسخ نمونه است، نه پاسخ رسمی یا تنها پاسخ درست.'
      }))
    ];
  }

  function buildTaqaronItems(report) {
    const page = '../../../games/math-film-taqaron.html';
    const cues = Array.isArray(report && report.humanReviewCues) ? report.humanReviewCues : [];
    const motion = cues.map((cue, index) => makeItem('taqaron', {
      id: `taqaron-motion-${cue.scene}-${cue.beat}-${index + 1}`,
      page,
      scene: cue.scene,
      seconds: cue.animationCueSeconds,
      label: `${cue.scene} · ${cue.phrase}`,
      phrase: `بررسی کنید حرکتِ «${cue.phrase}» با همان لحظهٔ گفتار هم‌زمان است یا نه.`,
      note: 'زمان تقریبی است؛ متن ASR یا اختلاف ماشینی به‌تنهایی اثبات خطا نیست.'
    }));
    motion.push(
      makeItem('taqaron', {
        id: 'taqaron-s12-regular-hexagon', page, scene: 's12', seconds: 72.23,
        label: 's12 · حدود ۷۲٫۲۳ ثانیه · شش‌ضلعی منتظم',
        phrase: 'آیا تغییر شکل به شش‌ضلعی منتظم با آغاز عبارت «شش‌ضلعیِ منتظم» هم‌زمان است؟',
        note: 'در خود پخش‌کنندهٔ فیلم، صدا و حرکت را با هم ببینید.'
      }),
      makeItem('taqaron', {
        id: 'taqaron-s12-six-axes', page, scene: 's12', seconds: 78.65,
        label: 's12 · حدود ۷۸٫۶۵ ثانیه · شش محور',
        phrase: 'آیا هر شش محور در زمان مناسبِ عبارت «شش خط تقارن» دیده می‌شوند؟',
        note: 'در خود پخش‌کنندهٔ فیلم، صدا و حرکت را با هم ببینید.'
      }),
      makeItem('taqaron', {
        id: 'taqaron-s17-audio-signal', page, scene: 's17', seconds: 2.3912,
        label: 's17 · حدود ۲٫۳۹ ثانیه · سرنخ سیگنال',
        phrase: 'آیا در این برش اعوجاجی واقعاً شنیده می‌شود؟',
        note: 'نمونهٔ PCM و true peak فقط سرنخ‌اند و به‌تنهایی کلیپ یا اعوجاج شنیدنی را ثابت نمی‌کنند.'
      })
    );
    return motion;
  }

  function buildMakhlutItems() {
    const page = '../chapter2/makhlut66/preview/index.html';
    return [
      makeItem('makhlut66', {
        id: 'makhlut66-s01-15-66', page, scene: 's01', seconds: 15.66,
        label: 's01 · حدود ۱۵٫۶۶ ثانیه · «سه و یک‌چهارم»',
        phrase: 'آیا «طول سه و یک‌چهارم متر» روشن و درست شنیده می‌شود؟',
        note: 'ASR آن را «سی و یک‌چهارم» گزارش کرده؛ خودِ برش را بشنوید و تصویر را ببینید.'
      }),
      makeItem('makhlut66', {
        id: 'makhlut66-s01-26-58', page, scene: 's01', seconds: 26.58,
        label: 's01 · حدود ۲۶٫۵۸ ثانیه · دو عدد مخلوط',
        phrase: 'آیا «دو و یک‌دوم ضربدر سه و یک‌چهارم» درست و واضح گفته می‌شود؟',
        note: 'این برش نیز فقط یک سرنخ برای شنیدن است؛ تشخیص ASR را قطعی نگیرید.'
      }),
      makeItem('makhlut66', {
        id: 'makhlut66-s01-118-08', page, scene: 's01', seconds: 118.08,
        label: 's01 · حدود ۱۱۸٫۰۸ ثانیه · شش مربع کامل',
        phrase: 'آیا نمایش شش مربع کامل با شروع عبارت «شش مربع کامل» هماهنگ است؟',
        note: 'به تصویر مستطیل و گفتار هم‌زمان توجه کنید.'
      })
    ];
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function getEntry(item) {
    const entry = state[item.id];
    if (entry && typeof entry === 'object') return entry;
    return { status: 'pending', note: '' };
  }

  function renderCard(item) {
    const card = createElement('article', 'cue-card');
    card.dataset.cueId = item.id;
    const meta = createElement('div', 'cue-meta');
    const tag = createElement('span', 'cue-tag', item.scene ? item.scene : 'کل فیلم');
    const time = createElement('span', '', item.seconds > 0 ? formatSeconds(item.seconds) : 'از آغاز');
    meta.append(tag, time);
    const heading = createElement('p', 'cue-copy', item.phrase);
    const note = createElement('p', 'cue-note', item.note);
    const actions = createElement('div', 'cue-actions');
    const loadButton = createElement('button', 'cue-open', 'بارگیری این برش در پخش‌کننده');
    loadButton.type = 'button';
    loadButton.addEventListener('click', () => openCue(item, card));

    const feedback = createElement('div', 'cue-feedback');
    const select = createElement('select', 'cue-state');
    select.setAttribute('aria-label', `وضعیت بازبینی: ${item.label}`);
    STATUS_OPTIONS.forEach(([value, label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      select.appendChild(option);
    });
    const entry = getEntry(item);
    select.value = STATUS_OPTIONS.some(([value]) => value === entry.status) ? entry.status : 'pending';
    select.addEventListener('change', () => {
      state[item.id] = { ...getEntry(item), status: select.value };
      saveState();
    });

    const text = document.createElement('textarea');
    text.setAttribute('aria-label', `یادداشت بازبین: ${item.label}`);
    text.placeholder = 'یادداشت اختیاری بازبین…';
    text.value = entry.note || '';
    text.addEventListener('input', () => {
      state[item.id] = { ...getEntry(item), note: text.value };
      saveState();
    });
    feedback.append(select, text);
    actions.append(loadButton);
    card.append(meta, heading, note, actions, feedback);
    return card;
  }

  function renderGroups() {
    groupContainer.replaceChildren();
    if (!items.length) {
      groupContainer.appendChild(createElement('p', 'empty', 'هنوز موردی برای نمایش بارگیری نشده است.'));
      return;
    }
    ['tarkib95', 'p185forest', 'taqaron', 'makhlut66'].forEach(groupId => {
      const groupItems = items.filter(item => item.group === groupId);
      if (!groupItems.length) return;
      const section = createElement('section', 'group');
      section.dataset.group = groupId;
      const title = createElement('div', 'group-title');
      const heading = createElement('h3', '', groupInfo[groupId].title);
      const subtitle = createElement('span', '', `${groupItems.length} مورد · ${groupInfo[groupId].subtitle}`);
      title.append(heading, subtitle);
      const list = createElement('div', 'cue-list');
      groupItems.forEach(item => list.appendChild(renderCard(item)));
      section.append(title, list);
      groupContainer.appendChild(section);
    });
    updateMetrics();
  }

  function updateMetrics() {
    const reviewed = items.filter(item => {
      const entry = getEntry(item);
      return entry.status && entry.status !== 'pending';
    }).length;
    document.getElementById('count-total').textContent = String(items.length);
    document.getElementById('count-reviewed').textContent = String(reviewed);
    document.getElementById('count-pending').textContent = String(Math.max(0, items.length - reviewed));
    document.getElementById('export-results').disabled = !items.length;
    document.getElementById('reset-results').disabled = !items.length || !Object.keys(state).length;
  }

  function showStatus(message) {
    playerStatus.textContent = message;
  }

  function absolutePage(item) {
    const url = new URL(item.page, document.baseURI);
    if (item.scene) url.hash = item.scene;
    else url.hash = '';
    return url;
  }

  function setActive(item, card) {
    document.querySelectorAll('.cue-card.is-active').forEach(node => node.classList.remove('is-active'));
    if (card) card.classList.add('is-active');
    activeLabel.textContent = item.label;
    const url = absolutePage(item);
    openTab.href = url.href;
    openTab.hidden = false;
  }

  function seekInFrame(item, serial, attempts = 0) {
    if (serial !== requestSerial) return;
    let child;
    try { child = frame.contentWindow; } catch (_) { child = null; }
    const forestPlayer = child && child.P185FOREST_REVIEW;
    if (forestPlayer) {
      Promise.resolve(forestPlayer.seek(item.scene, Number(item.seconds) || 0)).then(ok => {
        if (serial !== requestSerial) return;
        const current = forestPlayer.state();
        if (!ok || current.id !== item.scene) {
          showStatus(`صحنهٔ ${item.scene} در پخش‌کننده پیدا نشد.`);
          return;
        }
        showStatus(`صحنهٔ ${item.scene} در ${formatSeconds(item.seconds || 0)} آماده است؛ برای شنیدن، دکمهٔ پخش پاسخ را بزنید.`);
      }).catch(() => showStatus('بارگیری صدای پاسخ نمونه ناموفق بود.'));
      return;
    }
    const debug = child && child.MATHFILM && child.MATHFILM._debug;
    if (!debug || !Array.isArray(debug.scenes)) {
      if (attempts < 150) {
        window.setTimeout(() => seekInFrame(item, serial, attempts + 1), 100);
        return;
      }
      showStatus('پخش‌کننده آماده نشد. صفحه را باز کنید و دوباره تلاش کنید.');
      return;
    }
    const index = debug.scenes.findIndex(scene => scene.id === item.scene);
    if (index < 0) {
      showStatus(`صحنهٔ ${item.scene} در پخش‌کننده پیدا نشد.`);
      return;
    }
    try {
      debug.at(index, Number(item.seconds) || 0);
      const current = debug.state();
      if (current.id !== item.scene) throw new Error('scene mismatch');
      showStatus(`صحنهٔ ${item.scene} در ${formatSeconds(item.seconds || 0)} آماده است؛ برای شنیدن، پخش‌کنندهٔ داخل فیلم را بزنید.`);
    } catch (_) {
      showStatus('صحنه بارگیری شد، اما پرش به زمان دقیق موفق نشد؛ از نوار زمان خود فیلم استفاده کنید.');
    }
  }

  function openCue(item, card) {
    setActive(item, card);
    const url = absolutePage(item);
    const path = url.pathname;
    let currentPath = '';
    try { currentPath = new URL(frame.src).pathname; } catch (_) { /* about:blank */ }
    const serial = ++requestSerial;
    activeRequest = { item, serial };
    if (currentPath === path && frame.contentWindow) {
      showStatus('در حال آماده‌کردن همان فیلم در نقطهٔ انتخاب‌شده…');
      seekInFrame(item, serial);
      return;
    }
    showStatus('در حال بارگیری فیلم و آماده‌کردن برش…');
    frame.onload = () => {
      if (activeRequest && activeRequest.serial === serial) seekInFrame(item, serial);
    };
    frame.src = url.href;
  }

  function exportResults() {
    const exported = {
      schema: 'hakimestan-human-av-review',
      version: 1,
      exportedAt: new Date().toISOString(),
      notice: 'Human review results entered by the reviewer; not generated from browser or signal tests.',
      items: items.map(item => ({
        id: item.id,
        group: item.group,
        scene: item.scene,
        seconds: item.seconds,
        label: item.label,
        status: getEntry(item).status || 'pending',
        note: getEntry(item).note || ''
      }))
    };
    const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `hakimestan-av-review-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(href);
    saveStatus.textContent = 'فایل نتیجه‌ها ساخته شد؛ برای ثبت نهایی باید آن را در اختیار توسعه‌دهنده بگذارید.';
  }

  function resetResults() {
    if (!window.confirm('همهٔ وضعیت‌ها و یادداشت‌های ذخیره‌شده در همین مرورگر پاک شوند؟')) return;
    Object.keys(state).forEach(key => delete state[key]);
    try { localStorage.removeItem(STORE_KEY); } catch (_) { /* storage may be unavailable */ }
    renderGroups();
    saveStatus.textContent = 'نتیجه‌های محلی پاک شدند؛ موارد هنوز تأییدنشده‌اند.';
  }

  async function initialize() {
    document.getElementById('export-results').addEventListener('click', exportResults);
    document.getElementById('reset-results').addEventListener('click', resetResults);
    try {
      const response = await fetch('chapter4-taqaron-motion-calibration.json', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const report = await response.json();
      const taqaronItems = buildTaqaronItems(report);
      items = [...buildTarkibItems(), ...buildForestItems(), ...taqaronItems, ...buildMakhlutItems()];
      renderGroups();
      saveStatus.textContent = 'فهرست آماده است؛ نتیجه‌ها فقط به انتخاب بازبین ثبت می‌شوند.';
      if (taqaronItems.length !== 20) {
        saveStatus.textContent = `هشدار: به‌جای ۲۰ سرنخ taqaron، ${taqaronItems.length} مورد بارگیری شد؛ گزارش را بررسی کنید.`;
      }
    } catch (error) {
      items = [...buildTarkibItems(), ...buildForestItems(), ...buildMakhlutItems()];
      renderGroups();
      saveStatus.textContent = 'گزارش سرنخ‌های taqaron بارگیری نشد؛ بقیهٔ موارد آماده‌اند. راهنمای کامل را باز کنید.';
      console.error('Unable to load taqaron cue report:', error);
    }
  }

  initialize();
})();
