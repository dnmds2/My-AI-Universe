(() => {
  'use strict';

  // Hotspots are center X/Y and width/height in uncropped artwork percentages.
  const crew = [
    { id: 'claude', name: 'Claude', place: '光谱档案馆', tint: '#ffc17e', apps: ['claude'],
      spot: [36.9, 54.2, 23, 22], item: '全息书', effect: 'page',
      lights: [[38, 37, 15], [70, 77, 9], [5.7, 76, 12]] },
    { id: 'deepseek', name: 'DeepSeek', place: '深海研究站', tint: '#6dd6ff', apps: ['deepseek'],
      spot: [42, 43.4, 15.5, 16.5], item: '鲸鱼', effect: 'bubble', crop: 43,
      lights: [[79, 11, 21], [22, 35.5, 13], [96, 61, 11]] },
    { id: 'gemini', name: 'Gemini', place: '棱镜天文台', tint: '#c5adff', apps: ['gemini', 'antigravity'],
      spot: [33.5, 29, 11, 16], item: '棱镜星', effect: 'prism', crop: 54,
      lights: [[33.5, 29, 11], [86.5, 61, 15], [16.8, 57, 9]] },
    { id: 'glm', name: 'GLM', place: '云端棋室', tint: '#9dafff', apps: ['zcode', 'chatglm'],
      spot: [65.4, 84.3, 17.5, 12], item: '小猫', effect: 'sleep', crop: 53,
      lights: [[24.6, 32, 20], [28.2, 76, 17], [90, 9, 12]] },
    { id: 'gpt', name: 'GPT', place: '白龙实验室', tint: '#88ffe6', apps: ['gpt'],
      spot: [49.9, 50, 9, 12], item: '咖啡', effect: 'steam',
      lights: [[78.8, 72, 15], [12.5, 82, 13], [26, 30, 10]] },
    { id: 'grok', name: 'Grok', place: '霓虹街区', tint: '#ff95cb', apps: ['grok-desktop', 'grok-bot', 'grok'],
      spot: [26, 65, 20, 21], item: '电脑', effect: 'code',
      lights: [[26, 62, 13], [86, 65, 10], [78, 17, 12]] },
    { id: 'kimi', name: 'Kimi', place: '月光音乐厅', tint: '#d7c9ff', apps: ['kimi', 'kimi-code'],
      spot: [26.4, 46.5, 14, 10], item: '银笛', effect: 'music', crop: 55,
      lights: [[24.8, 39, 13], [31.8, 72, 13], [92, 55, 14]] },
    { id: 'qwen', name: 'Qwen', place: '空中茶室', tint: '#95f3ff', apps: ['qwen', 'qoder-cn'],
      spot: [37.9, 37.2, 22, 16], item: '折扇', effect: 'petal',
      lights: [[14.4, 49.5, 13], [22.8, 76, 15], [39.4, 32.4, 8]] },
  ];
  // Alternate compositions have their own object coordinates and portrait crops.
  const alternate = {
    claude: { place: '空中花园', item: '花洒', effect: 'water', spot: [18.5, 39.5, 22, 18], crop: 46,
      lights: [[13, 57, 14], [83.5, 5.6, 7], [22.5, 8, 9]] },
    deepseek: { place: '海底列车', item: '窗外的鲸鱼', effect: 'bubble', spot: [21, 49, 20, 20], crop: 52,
      lights: [[14.4, 8.6, 18], [5.2, 64, 10], [82, 36, 10]] },
    gemini: { place: '星空观测台', item: '星杖', effect: 'prism', spot: [12.2, 13.8, 14, 17], crop: 55,
      lights: [[7.7, 8, 7], [22.3, 9.4, 7], [22.4, 57, 17], [76.6, 8.4, 9]] },
    glm: { place: '云端猫舍', item: '小猫', effect: 'heart', spot: [42.1, 46.7, 12, 15], crop: 49,
      lights: [[79.4, 16.7, 10], [13, 11.2, 8], [7.3, 66.5, 7]] },
    gpt: { place: '白龙实验室', item: '机械兔', effect: 'bunny', spot: [36.7, 62, 19, 29], crop: 49,
      lights: [[32.4, 53, 11], [92.4, 47, 13], [87.4, 22, 7]] },
    grok: { place: '霓虹赛道', item: '赛车', effect: 'speed', spot: [13.5, 35, 19, 14], crop: 54,
      lights: [[10.3, 36, 13], [16, 82, 7], [91, 86, 11]] },
    kimi: { place: '月光电台', item: '黑胶唱盘', effect: 'music', spot: [24.5, 82, 30, 16], crop: 52,
      lights: [[24.4, 82, 19], [92.3, 71.5, 11], [81.3, 7, 12]] },
    qwen: { place: '云上画室', item: '锦鲤', effect: 'fish', spot: [14, 51, 18, 22], crop: 51,
      lights: [[16, 55, 13], [17.7, 26, 9], [74.4, 11, 12]] },
  };
  // IDs follow the same local allowlist as the other two worlds.
  const apps = {
    claude: ['Claude', 'claude.svg'], deepseek: ['DeepSeek Harness', 'deepseek.svg'],
    gemini: ['Gemini', 'gemini.svg'], gpt: ['ChatGPT', 'gpt.svg'],
    kimi: ['Kimi', 'kimi.svg'], qwen: ['千问', 'qwen.svg'],
    'grok-desktop': ['Grok 桌面端', 'grok.svg'], zcode: ['ZCode', 'Z'],
    antigravity: ['Antigravity', 'antigravity.svg', '#89e9ff'],
    chatglm: ['智谱清言', 'chatglm.svg', '#88ecff'],
    study: ['OpenCode', 'opencode.svg', '#a5f4ff'],
    vscode: ['VS Code', '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 8h20M9 11l-3 3 3 3m6-6 3 3-3 3"/></g>', '#86baff'],
    grok: ['Cursor', '<path d="m12 2 9 5v10l-9 5-9-5V7zm0 20 2-10 7-5M3 7l11 5"/>', '#ffc187'],
    'grok-bot': ['Grok Bot', '<rect x="3" y="6" width="18" height="14" rx="4"/><path d="M12 6V3M8 11v2m8-2v2m-6 3h4"/>', '#d6a5ff'],
    'kimi-code': ['Kimi Code', '<path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 3l-4 18"/>', '#8ce7ff'],
    'qoder-cn': ['Qoder CN', '<path d="M17 18a8 8 0 1 1 1-1m-6-5 9 9m-9-9h7"/>', '#f6b8ff'],
  };
  const icons = '../starry/icons/';
  const find = selector => document.querySelector(selector);
  const home = find('.home');
  const deck = find('.crew');
  const detail = find('.detail');
  const stage = find('.stage');
  const art = find('.artwork-frame');
  const skyline = find('.skyline');
  skyline.src = universe.picture('cyber', 'city');
  const object = find('.object');
  const spark = find('.spark');
  const back = find('.back');
  const pictureToggle = find('.picture-toggle');
  const pictureIndex = find('.picture-index');
  const toast = find('.toast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let current, pendingEntry, busy, toastTimer, warmTimer, preview;
  let lastBurst = -Infinity;

  function allowMotion() {
    return !paused && !document.hidden && !reduced.matches &&
      !document.body.classList.contains('is-returning-to-universe');
  }
  function updatePlayback() {
    document.body.classList.toggle('is-paused', !allowMotion());
    if (!allowMotion()) spark.replaceChildren();
  }
  window.livelyWallpaperPlaybackChanged = data => {
    try {
      const msg = typeof data === 'string' ? JSON.parse(data) : data;
      if (typeof msg?.IsPaused === 'boolean') paused = msg.IsPaused;
      updatePlayback();
    } catch { /* Ignore incomplete player events. */ }
  };
  document.addEventListener('visibilitychange', updatePlayback);
  reduced.addEventListener('change', updatePlayback);
  updatePlayback();

  function popup(message) {
    clearTimeout(toastTimer);
    toast.hidden = !message;
    toast.textContent = message;
    if (message) toastTimer = setTimeout(() => { toast.hidden = true; }, 3000);
  }

  async function launch(event) {
    const key = event.currentTarget;
    const id = key.dataset.app;
    if (key.disabled || key.closest('[hidden], [inert]') || !Object.hasOwn(apps, id)) return;
    const originScene = current;
    key.disabled = true;
    key.setAttribute('aria-busy', 'true');
    const minimum = new Promise(resolve => setTimeout(resolve, 730));
    try {
      const result = await universe.launch(id, apps[id][0]);
      if (originScene === current && result !== 'guide') {
        if (result === 'download') popup(universe.downloadMessage(apps[id][0]));
        key.classList.add('sent');
        setTimeout(() => key.classList.remove('sent'), 1200);
      }
    } catch (error) {
      if (originScene === current) popup(universe.problem(error, apps[id][0]));
    } finally {
      await minimum;
      key.removeAttribute('aria-busy');
      key.disabled = false;
    }
  }

  function appKey(id) {
    const [label, mark, color] = apps[id];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'launch';
    button.dataset.app = id;
    button.setAttribute('aria-label', '打开 ' + label);
    if (color) button.style.setProperty('--accent', color);
    if (mark === 'Z') button.innerHTML = '<span class="z" aria-hidden="true">Z</span>';
    else if (mark.startsWith('<')) button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + mark + '</svg>';
    else button.innerHTML = '<img alt="" draggable="false" src="' + icons + mark + '">';
    const text = document.createElement('span');
    text.textContent = label;
    button.append(text);
    button.addEventListener('click', launch);
    return button;
  }

  const preferenceKey = person => 'ai-universe.cyber.picture.' + person.id;
  function preferredPicture(person) {
    try { return localStorage.getItem(preferenceKey(person)) !== 'original'; }
    catch { return true; }
  }

  function updatePortrait(card, person, alt) {
    person.alt = alt;
    const portrait = card.querySelector('.photo img');
    const composition = alt && alternate[person.id] || person;
    card.style.setProperty('--face-x', (universe.illustrated ? (composition.crop ?? 50) : 50) + '%');
    const small = universe.picture('cyber', person.id, alt, true);
    const full = universe.picture('cyber', person.id, alt);
    portrait.onerror = () => {
      if (small !== full && portrait.getAttribute('src') === small) {
        portrait.src = full;
      } else if (alt) {
        person.single = true;
        updatePortrait(card, person, false);
      } else portrait.onerror = null;
    };
    portrait.src = small;
  }

  // Keep only the hovered full image warm. Small portraits use their own WebP files.
  function decodeScene(person, alt) {
    const source = universe.picture('cyber', person.id, alt);
    if (preview?.source === source) return preview;
    const image = new Image();
    image.src = source;
    preview = { source, image, alt, ready: image.decode().then(() => true, () => false) };
    return preview;
  }

  function applyPicture(entry, picture) {
    const { person, card } = entry;
    const composition = picture.alt && alternate[person.id] || person;
    entry.composition = composition;
    entry.alt = picture.alt;
    art.setAttribute('src', picture.source);
    const place = composition.place || person.place;
    art.alt = person.name + ' · ' + place;
    find('.district span').textContent = place;
    highlight(find('.stage .lighting'), composition.lights || []);
    object.setAttribute('aria-label', universe.illustrated ? '轻触' + (composition.item || person.item) : '点亮星座');
    ['--x', '--y', '--width', '--height'].forEach((key, i) => object.style.setProperty(key, (universe.illustrated ? composition.spot : [50, 42, 23, 30])[i] + '%'));
    lastBurst = -Infinity;
    pictureToggle.hidden = Boolean(person.single);
    pictureIndex.textContent = picture.alt ? '1/2' : '2/2';
    pictureToggle.setAttribute('aria-label', '切换画面，当前 ' + pictureIndex.textContent);
    if (person.alt !== picture.alt) updatePortrait(card, person, picture.alt);
  }

  async function switchPicture() {
    const entry = current;
    if (!entry || entry.switching || busy || entry.person.single) return;
    entry.switching = true;
    pictureToggle.setAttribute('aria-busy', 'true');
    const picture = decodeScene(entry.person, !entry.alt);
    const ready = await picture.ready;
    if (entry !== current || !entry.switching) return;
    if (!ready) {
      preview = undefined;
      entry.person.single = true;
      pictureToggle.hidden = true;
      pictureToggle.removeAttribute('aria-busy');
      entry.switching = false;
      popup('另一张画面暂时不可用。');
      return;
    }
    spark.replaceChildren();
    const layer = picture.image;
    layer.className = 'picture-fade';
    layer.alt = '';
    entry.layer = layer;
    stage.after(layer);
    // Retain the old opaque image underneath until the replacement is fully decoded.
    if (allowMotion()) {
      entry.fade = layer.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 385, easing: 'cubic-bezier(.4,0,.25,1)', fill: 'both',
      });
      try { await entry.fade.finished; } catch { return; }
    }
    if (entry !== current || !entry.switching) return;
    applyPicture(entry, picture);
    try { localStorage.setItem(preferenceKey(entry.person), picture.alt ? 'alt' : 'original'); }
    catch { /* The in-memory portrait and preference still work without storage. */ }
    await art.decode().catch(() => {});
    if (entry === current && entry.switching) finishSwitch(entry);
  }

  function finishSwitch(entry) {
    entry.switching = false;
    entry.fade?.cancel();
    entry.layer?.remove();
    entry.fade = entry.layer = undefined;
    pictureToggle.removeAttribute('aria-busy');
  }

  function fitStage() {
    if (!art.naturalWidth || detail.hidden) return;
    const scale = Math.max(detail.clientWidth / art.naturalWidth, detail.clientHeight / art.naturalHeight);
    stage.style.width = art.naturalWidth * scale + 'px';
    stage.style.height = art.naturalHeight * scale + 'px';
  }
  art.addEventListener('load', fitStage);
  window.addEventListener('resize', fitStage);

  function highlight(container, locations) {
    container.replaceChildren(...locations.map(([x, y, radius, color], index) => {
      const light = document.createElement('i');
      light.style.left = x + '%';
      light.style.top = y + '%';
      light.style.color = color || 'var(--accent)';
      light.style.setProperty('--radius', radius + '%');
      light.style.setProperty('--cycle', 2.7 + index * .65 + 's');
      light.style.setProperty('--offset', -index * 1.4 + 's');
      return light;
    }));
  }

  function lightCity() {
    if (!skyline.naturalWidth) return;
    const cityLights = find('.home .lighting');
    const scale = Math.max(home.clientWidth / skyline.naturalWidth, home.clientHeight / skyline.naturalHeight);
    cityLights.style.width = skyline.naturalWidth * scale + 'px';
    cityLights.style.height = skyline.naturalHeight * scale + 'px';
  }
  highlight(find('.home .lighting'), [
    [52.7, 50.1, 9], [71.3, 24.3, 9], [62.7, 3.8, 3, '#ff557f'],
    [33.8, 53.1, 4.5, '#e588ff'], [91.5, 35, 10, '#ff5ba9'],
  ]);
  skyline.addEventListener('load', lightCity);
  window.addEventListener('resize', lightCity);
  lightCity();

  async function reveal(card, opening) {
    if (!allowMotion()) return;
    const box = card.getBoundingClientRect();
    const shape = [box.top, innerWidth - box.right, innerHeight - box.bottom, box.left].join('px ');
    const frames = [{ clipPath: 'inset(' + shape + 'px)' }, { clipPath: 'inset(0px 0px 0px 0px)' }];
    const animation = detail.animate(opening ? frames : frames.reverse(), {
      duration: opening ? 380 : 295, easing: 'cubic-bezier(.22,.75,.23,1)', fill: 'both',
    });
    try { await animation.finished; } catch { /* Navigation interrupted the transition. */ }
    animation.cancel();
  }

  async function enter(person, card, keyboard) {
    if (current || busy) return;
    popup('');
    clearTimeout(warmTimer);
    const entry = { person, card };
    pendingEntry = entry;
    card.setAttribute('aria-busy', 'true');
    let picture = decodeScene(person, person.alt);
    let ready = await picture.ready;
    if (!ready && pendingEntry === entry) {
      person.single = true;
      picture = decodeScene(person, !picture.alt);
      ready = await picture.ready;
    }
    card.removeAttribute('aria-busy');
    if (pendingEntry !== entry) return;
    pendingEntry = undefined;
    if (!ready) {
      preview = undefined;
      popup(person.name + ' 的画面加载失败，请重试。');
      return;
    }
    current = entry;
    busy = true;
    home.inert = true;
    detail.inert = true;
    detail.dataset.scene = person.id;
    detail.style.setProperty('--accent', person.tint);
    detail.setAttribute('aria-label', person.name + ' 的全屏壁纸');
    applyPicture(entry, picture);
    find('.identity h2').textContent = person.name;
    find('.launchers').replaceChildren(...person.apps.map(appKey));
    detail.hidden = false;
    fitStage();
    await reveal(card, true);
    detail.inert = false;
    busy = false;
    if (keyboard) back.focus({ preventScroll: true });
  }

  async function returnToCity(keyboard) {
    if (busy) return;
    pendingEntry = undefined;
    if (!current) return;
    const { card } = current;
    finishSwitch(current);
    busy = true;
    detail.inert = true;
    spark.replaceChildren();
    popup('');
    await reveal(card, false);
    detail.hidden = true;
    art.removeAttribute('src');
    home.inert = false;
    current = undefined;
    busy = false;
    if (keyboard) card.focus({ preventScroll: true });
  }

  function buildCard(person) {
    const card = document.createElement('button');
    card.type = 'button';
    card.dataset.scene = person.id;
    card.className = 'pilot';
    card.style.setProperty('--accent', person.tint);
    card.setAttribute('aria-label', '查看 ' + person.name + ' 的全屏壁纸');
    card.innerHTML = '<span class="glass"><span class="photo"><img draggable="false" alt=""></span></span>' +
      '<span class="name"><img alt="" draggable="false" src="' + icons + person.id + '.svg">' + person.name + '</span>';
    updatePortrait(card, person, preferredPicture(person));
    function warm() {
      clearTimeout(warmTimer);
      if (!current && !pendingEntry) warmTimer = setTimeout(() => decodeScene(person, person.alt), 150);
    }
    card.addEventListener('pointerenter', warm);
    card.addEventListener('pointerleave', () => clearTimeout(warmTimer));
    card.addEventListener('focus', warm);
    card.addEventListener('click', event => enter(person, card, event.detail === 0));
    return card;
  }

  const motifs = {
    page: '<path d="M4 8c3-.8 6-.6 8 1 2-1.6 5-1.8 8-1v10c-3-.6-6-.5-8 1-2-1.5-5-1.6-8-1ZM12 9v10"/>',
    bubble: '<circle cx="12" cy="12" r="8"/><path d="M7 11a5 5 0 0 1 4-4"/>',
    prism: '<path fill="white" d="M12 2Q13.4 10.6 22 12Q13.4 13.4 12 22Q10.6 13.4 2 12Q10.6 10.6 12 2Z"/>',
    music: '<path d="M9 17V6l10-3v11M9 9l10-3"/><g fill="currentColor"><ellipse cx="6.2" cy="17.8" rx="2.8" ry="2"/><ellipse cx="16.2" cy="14.5" rx="2.8" ry="2"/></g>',
    sleep: '<path stroke-width="2.3" d="M6 6h12L6 18h12"/>',
    petal: '<path fill="#ffe4f8" d="M5 16C4 11 10 5 17 4l-1 4 4-1Q17 21 5 16Z"/>',
    steam: '<path d="M11 22C19 13 4 12 13 2"/>',
    water: '<path fill="#bdfbff" d="M12 3c-1 4-6 8-6 12a6 6 0 1 0 12 0c0-4-5-8-6-12Z"/><path d="M9 14v1q0 2 2 3" stroke="white"/>',
    speed: '<path d="M1 17 23 7M9 17l12-6" stroke-width="1.15"/>',
    heart: '<path d="M12 20Q1 13 3 8T12 7Q19 2 21 8T12 20Z" fill="#ff89ba" stroke="#ffedff"/>',
    bunny: '<path d="M8 11C2-1 10-2 11 10h2c1-12 9-11 3 1 9 13-17 13-8 0Z"/><path d="M10 14v1m4-1v1"/>',
    bolt: '<path d="m14 2-9 12h6l-1 8 9-13h-6Z" fill="#bdfcff" stroke="white"/>',
    fish: '<path d="M21 12Q15 5 8 12L3 8Q5 12 3 16L8 12Q15 19 21 12Z" fill="#86dfff"/><circle cx="17" cy="11" r=".8" fill="white"/>',
    ripple: '<ellipse cx="12" cy="12" rx="11" ry="3.5" stroke-width=".55"/>',
  };
  function burst() {
    if (!current || current.switching || busy || !allowMotion() || performance.now() - lastBurst < 1150) return;
    lastBurst = performance.now();
    const effect = current.composition.effect || current.person.effect;
    const count = { music: 4, code: 3, sleep: 3, page: 5, petal: 7, steam: 5, prism: 8, bubble: 6,
      water: 8, speed: 7, heart: 5, bunny: 5, fish: 6 }[effect];
    const span = Math.min(innerWidth, innerHeight) * .145;
    const prism = ['#fff2cd', '#92faff', '#f4aaff', '#c0b3ff'];
    for (let i = 0; i < count; i++) {
      const fraction = i / count;
      const particle = document.createElement('span');
      particle.className = 'motif';
      if (effect === 'code') {
        particle.classList.add('code');
        particle.textContent = ['> hello, human_', 'const mood = "✌"', 'return chaos();'][i];
      } else {
        let symbol = (effect === 'steam' || effect === 'page') && i % 2 ? 'prism' : effect;
        if (effect === 'bunny' && i % 2) symbol = 'bolt';
        if (effect === 'fish' && i % 2) symbol = 'ripple';
        particle.innerHTML = '<svg viewBox="0 0 24 24">' + motifs[symbol] + '</svg>';
      }
      if (effect === 'prism') particle.style.setProperty('--tint', prism[i % prism.length]);
      if (effect === 'petal') particle.style.setProperty('--tint', '#ffacd3');
      if (effect === 'steam' || effect === 'music') particle.style.setProperty('--tint', '#fff2ff');
      let x = .4 * Math.sin(i * 2.4), y = -.75 - .38 * fraction;
      let rotate = Math.sin(i * 2.7) * 20, scale = .55 + fraction * .6;
      if (effect === 'prism') {
        x = Math.cos(2 * Math.PI * fraction) * .79;
        y = Math.sin(2 * Math.PI * fraction) * .79;
        rotate = 90;
      }
      if (effect === 'code') { x = .03; y = -.94; rotate = 0; scale = .92; }
      if (effect === 'petal') { y = .62 + .4 * fraction; x -= fraction; rotate = 128 + 165 * fraction; }
      if (effect === 'music') x = -.78 + fraction * .7;
      if (effect === 'bubble') { x -= .82; y *= .73; }
      if (effect === 'steam') { x = -.5 + .18 * Math.sin(i); y *= .59; }
      if (effect === 'page') { x -= .22; scale *= .66; }
      if (effect === 'sleep') { x = -.55; rotate = -12; }
      if (effect === 'heart') { x = -.85 + x * .83; scale *= .8; }
      if (effect === 'water') { x = -.4 + x * .75; y = .57 + fraction * .3; scale *= .5; rotate = 16; }
      if (effect === 'speed') { x = -1.35; y = .35 + fraction * .41; scale *= 1.65; rotate = 0; }
      if (effect === 'bunny') { x = (i % 2 ? -1 : 1) * (.24 + fraction * .6); y *= .67; rotate = 0; }
      if (effect === 'fish') { x = .32 + fraction * .9; y = -.18 + (.5 - fraction) * .8; rotate = 0; scale *= i % 2 ? 1.85 : 1; }
      if (effect === 'music' && current.alt) scale *= .61;
      const pose = (progress, alpha, size) => ({
        transform: 'translate(-50%,-50%) translate(' + x * progress * span + 'px,' + y * progress * span +
          'px) rotate(' + rotate * progress + 'deg) scale(' + size * scale + ')', opacity: alpha,
      });
      spark.append(particle);
      const animation = particle.animate([pose(0, 0, .35), pose(.28, 1, .95), pose(.66, .88, 1), pose(1, 0, .74)], {
        duration: effect === 'speed' ? 630 : 1550 + 240 * fraction,
        delay: i * (effect === 'code' ? 340 : effect === 'prism' ? 25 : 136),
        easing: 'ease-out', fill: 'both',
      });
      animation.onfinish = () => particle.remove();
    }
  }

  const embers = find('.embers');
  for (let n = 0; n < 22; n++) {
    const light = document.createElement('i');
    const side = n % 2 ? 2 : 76;
    light.style.left = side + Math.random() * 22 + '%';
    light.style.top = 15 + Math.random() * 80 + '%';
    light.style.color = ['#9dfaff', '#bf9aff', '#ffafae'][n % 3];
    light.style.setProperty('--size', (1 + Math.random() * 1.7) + 'px');
    light.style.setProperty('--period', (7 + Math.random() * 8) + 's');
    light.style.setProperty('--offset', (-Math.random() * 15) + 's');
    light.style.setProperty('--drift', (-3 + Math.random() * 6) + 'vw');
    embers.append(light);
  }
  deck.append(...crew.map(buildCard));
  find('.tools').append(appKey('study'), appKey('vscode'));
  object.addEventListener('pointerenter', burst);
  object.addEventListener('click', burst);
  pictureToggle.addEventListener('click', switchPicture);
  back.addEventListener('click', event => returnToCity(event.detail === 0));
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.repeat) {
      if (current || pendingEntry) returnToCity(true);
      else find('.world-link').click();
    }
  });
})();
