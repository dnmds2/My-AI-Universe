/* ============ 月海书斋 · 大肥鱼版 ============ */

const PERSONAS = {
  claude: {
    index: '01', name: 'Claude', cn: '暖橙的抄书人',
    line: '她把你说过的每句话摊在桌上，一条一条理清楚，再轻轻推回你手边。',
    app: { id: 'claude', name: 'Claude' },
  },
  deepseek: {
    index: '02', name: 'DeepSeek', cn: '深海的守夜人',
    line: '大肥鱼就守在这盏纸灯下。你半夜写的每个字，他都替你记着。',
    app: { id: 'deepseek', name: 'DeepSeek Harness' },
    alt: { id: 'dafeiyu', name: '大肥鱼' },
  },
  gemini: {
    index: '03', name: 'Gemini', cn: '蓝紫星盘的占星师',
    line: '她拨一拨星盘，说：你先别急，天上那两颗星还没对齐。',
    app: { id: 'gemini', name: 'Gemini' },
    alt: { id: 'antigravity', name: 'Antigravity' },
  },
  glm: {
    index: '04', name: 'GLM', cn: '靛蓝竹简的抄经人',
    line: '慢一点、稳一点、别漏字。她抄经从来不赶，却一次也没错过。',
    app: { id: 'zcode', name: 'ZCode' },
    alt: { id: 'chatglm', name: '智谱清言' },
  },
  gpt: {
    index: '05', name: 'GPT', cn: '墨绿极简的工程师',
    line: '她只问一句：跑起来了吗？跑起来了，剩下的都好说。',
    app: { id: 'gpt', name: 'ChatGPT' },
  },
  grok: {
    index: '06', name: 'Grok', cn: '黑紫破规则的人',
    line: '别人不敢说的话，她偏偏笑着说出来，还顺手把椅子挪到你旁边。',
    app: { id: 'grok', name: 'Cursor' },
    alt: { id: 'grok-bot', name: 'Grok Bot' },
    extra: { id: 'grok-desktop', name: 'Grok 桌面端' },
  },
  kimi: {
    index: '07', name: 'Kimi', cn: '紫罗兰月牙的听风人',
    line: '她把门开着，风进来，书翻到哪页，她就从哪页听起。',
    app: { id: 'kimi', name: 'Kimi' },
    alt: { id: 'kimi-code', name: 'Kimi Code' },
  },
  qwen: {
    index: '08', name: 'Qwen', cn: '青蓝云水的画波人',
    line: '袖子一抬，雾就散开一条路。她画水，也把水画成字。',
    app: { id: 'qwen', name: '千问' },
    alt: { id: 'qoder-cn', name: 'Qoder CN' },
  },
  group: {
    index: '09', name: '月夜书房', cn: '八人相聚',
    line: '鲸鱼从窗边游过，纸灯亮着，茶杯还温着——谁也没打算先睡。',
    app: { id: 'study', name: 'OpenCode' },
    alt: { id: 'vscode', name: 'VS Code' },
  },
};

/* 已接入循环视频的角色（新增视频时在这里加 slug 即可） */
const VIDEO_SET = new Set(['claude', 'deepseek', 'gemini', 'glm', 'gpt', 'grok', 'kimi', 'qwen']);

const HOME = document.querySelector('#home');
const DETAIL = document.querySelector('#detail');
const art = document.querySelector('#art');
const back = document.querySelector('#back');
const capIndex = document.querySelector('#cap-index');
const capName = document.querySelector('#cap-name');
const capCn = document.querySelector('#cap-cn');
const capLine = document.querySelector('#cap-line');
const launchBtn = document.querySelector('#launch');
const launchName = document.querySelector('#launch-name');
const launch2 = document.querySelector('#launch2');
const launch2Name = document.querySelector('#launch2-name');
const launch3 = document.querySelector('#launch3');
const launch3Name = document.querySelector('#launch3-name');
const toast = document.querySelector('#toast');
const clock = document.querySelector('#clock');
const stars = document.querySelector('#stars');

let current = null;
let switching = false;
let toastTimer;

/* ---------- 星空 ---------- */
(function seedStars() {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 70; i += 1) {
    const star = document.createElement('span');
    const size = Math.random() * 1.8 + 0.6;
    star.style.width = size + 'px';
    star.style.height = size + 'px';
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.setProperty('--d', (2.6 + Math.random() * 4.4).toFixed(2) + 's');
    star.style.setProperty('--delay', (Math.random() * -6).toFixed(2) + 's');
    frag.appendChild(star);
  }
  stars.appendChild(frag);
})();

/* ---------- 时钟 ---------- */
function tickClock() {
  const now = new Date();
  clock.textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
}
tickClock();
setInterval(tickClock, 15000);

/* ---------- 水下漂浮粒子 ---------- */
(function seedParticles() {
  const box = document.querySelector('#particles');
  if (!box) return;
  const count = 30;
  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'particle';
    const size = 5 + Math.random() * 11;
    dot.style.width = size.toFixed(1) + 'px';
    dot.style.height = size.toFixed(1) + 'px';
    dot.style.left = (Math.random() * 100).toFixed(2) + '%';
    dot.style.animationDuration = (22 + Math.random() * 34).toFixed(1) + 's';
    dot.style.animationDelay = (-Math.random() * 46).toFixed(1) + 's';
    dot.style.setProperty('--dx', (Math.random() * 10 - 5).toFixed(1) + 'vw');
    box.appendChild(dot);
  }
}());

/* ---------- 提示 ---------- */
function showToast(text) {
  toast.textContent = text;
  toast.hidden = false;
  toast.style.animation = 'none';
  void toast.offsetWidth;
  toast.style.animation = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
}

/* ---------- 启动应用 ---------- */
for (const portrait of HOME.querySelectorAll('[data-portrait]')) portrait.src = universe.picture('sea', portrait.dataset.portrait);

async function launch(app, button) {
  if (!app || button.disabled || button.hidden || DETAIL.inert || DETAIL.hidden) return;
  wallpaperEncounters.pulse(button);
  button.disabled = true;
  try {
    await universe.launch(app.id);
    if (button.dataset.app === app.id && !DETAIL.inert) showToast(app.name + ' 正在打开……');
  } catch (error) {
    if (button.dataset.app === app.id && !DETAIL.inert) showToast(universe.problem(error, app.name));
  } finally {
    button.disabled = false;
  }
}

launchBtn.addEventListener('click', () => launch(PERSONAS[current]?.app, launchBtn));
launch2.addEventListener('click', () => launch(PERSONAS[current]?.alt, launch2));
launch3.addEventListener('click', () => launch(PERSONAS[current]?.extra, launch3));

/* ---------- 图标（按应用 id） ---------- */
const ICONS = {
  claude: '<circle cx="12" cy="12" r="3.6"/><path d="M12 2.4v4.4M12 17.2v4.4M2.4 12h4.4M17.2 12h4.4M5.4 5.4l3.1 3.1M15.5 15.5l3.1 3.1M18.6 5.4l-3.1 3.1M8.5 15.5l-3.1 3.1"/>',
  deepseek: '<path d="M2.6 14.2c3.3.2 5.4-3.8 9-3.8 2.6 0 4.2 1.7 6 1.7 1 0 1.9-.3 2.8-.9-.4 2.7-2.1 4.7-4.8 5.5-2.5.8-5.3.2-7.6-.9-1.7-.8-3.2-1.6-5.4-1.6Z"/><circle cx="16" cy="12.6" r=".75"/>',
  dafeiyu: '<path d="M2.8 12c2.9-3.8 7.6-3.8 10.5 0-2.9 3.8-7.6 3.8-10.5 0Z"/><path d="M13.3 12l3.4-2.6v5.2Z"/><circle cx="6.4" cy="11.2" r=".6"/>',
  gemini: '<path d="M9.2 2.8l1.2 4 4 1.2-4 1.2-1.2 4-1.2-4-4-1.2 4-1.2Z"/><path d="M16.4 12.6l.9 2.8 2.8.9-2.8.9-.9 2.8-.9-2.8-2.8-.9 2.8-.9Z"/>',
  antigravity: '<path d="M12 3 5 14l7-3 7 3Z M6 18q6 5 12 0 M9 15q3 2 6 0"/>',
  zcode: '<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="2.6"/><path d="M8.4 8.6h7.2l-7.2 6.8h7.2"/>',
  chatglm: '<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="2.6"/><path d="M8.4 8.6h7.2l-7.2 6.8h7.2"/>',
  gpt: '<path d="M12 3.4l7.4 4.3v8.6L12 20.6l-7.4-4.3V7.7Z"/><path d="M12 8.2l3.3 1.9v3.8L12 15.8l-3.3-1.9v-3.8Z"/>',
  grok: '<path d="M5.4 5.4l13.2 13.2M18.6 5.4L5.4 18.6"/>',
  'grok-bot': '<path d="M5.4 5.4l13.2 13.2M18.6 5.4L5.4 18.6"/>',
  'grok-desktop': '<path d="M5.4 5.4l13.2 13.2M18.6 5.4L5.4 18.6"/>',
  kimi: '<path d="M15.8 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 1 0-16.8Z"/>',
  'kimi-code': '<path d="M15.8 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 1 0-16.8Z"/>',
  qwen: '<path d="M3.4 9.2c2.2-1.8 4.6-.4 7 .3 2.4.7 4.7 2 6.9.2M3.4 14.4c2.2-1.8 4.6-.4 7 .3 2.4.7 4.7 2 6.9.2"/>',
  'qoder-cn': '<path d="M3.4 9.2c2.2-1.8 4.6-.4 7 .3 2.4.7 4.7 2 6.9.2M3.4 14.4c2.2-1.8 4.6-.4 7 .3 2.4.7 4.7 2 6.9.2"/>',
  study: '<path d="M12 6.4C10 4.9 7.4 4.9 4.8 5.5v13.1c2.6-.6 5.2-.6 7.2.9 2-1.5 4.6-1.5 7.2-.9V5.5c-2.6-.6-5.2-.6-7.2.9Z"/><path d="M12 6.4v13.1"/>',
  vscode: '<path d="M12 6.4C10 4.9 7.4 4.9 4.8 5.5v13.1c2.6-.6 5.2-.6 7.2.9 2-1.5 4.6-1.5 7.2-.9V5.5c-2.6-.6-5.2-.6-7.2.9Z"/><path d="M12 6.4v13.1"/>',
};

function paintIcon(button, app) {
  const svg = button && button.querySelector('svg');
  if (!svg) return;
  const mark = (app && ICONS[app.id]) || '<circle cx="12" cy="12" r="7.4"/>';
  svg.innerHTML = mark;
}

/* ---------- 打开场景 ---------- */
const preloaded = {};

// Keep the poster visible until the first frame is ready, including on resume.
const seaFilm = document.querySelector('#art-video');
const stillMode = matchMedia('(prefers-reduced-motion: reduce)');
let seaPaused = false;
function syncSeaFilm() {
  const active = !seaPaused && !document.hidden && !stillMode.matches &&
    !DETAIL.hidden && !DETAIL.inert && seaFilm.hasAttribute('src') &&
    !document.body.classList.contains('is-returning-to-universe');
  if (active) {
    seaFilm.play().catch(() => {
      if (seaFilm.paused) {
        seaFilm.hidden = true;
        art.classList.remove('is-hidden');
      }
    });
    return;
  }
  seaFilm.pause();
  if (stillMode.matches) {
    seaFilm.hidden = true;
    art.classList.remove('is-hidden');
  }
}
seaFilm.addEventListener('playing', () => {
  if (seaFilm.paused || DETAIL.inert || DETAIL.hidden || stillMode.matches) return;
  seaFilm.hidden = false;
  art.classList.add('is-hidden');
});
seaFilm.addEventListener('error', () => {
  seaFilm.hidden = true;
  art.classList.remove('is-hidden');
});
window.livelyWallpaperPlaybackChanged = data => {
  try {
    const state = typeof data === 'string' ? JSON.parse(data) : data;
    if (typeof state?.IsPaused !== 'boolean') return;
    seaPaused = state.IsPaused;
    document.body.toggleAttribute('data-suspended', seaPaused);
    syncSeaFilm();
  } catch { /* Ignore incomplete notifications. */ }
};
document.addEventListener('visibilitychange', syncSeaFilm);
stillMode.addEventListener('change', syncSeaFilm);

function preload(key) {
  if (preloaded[key]) return preloaded[key];
  const img = new Image();
  img.src = universe.picture('sea', key);
  preloaded[key] = img;
  return img;
}

async function openScene(key) {
  const data = PERSONAS[key];
  if (!data || switching) return;
  switching = true;

  const src = preload(key);
  try { await src.decode(); } catch { /* 图坏了也继续尝试显示 */ }

  current = key;
  capIndex.textContent = data.index;
  capName.textContent = data.name;
  capCn.textContent = data.cn;
  capLine.textContent = data.line;

  launchName.textContent = data.app.name;
  launchBtn.setAttribute('aria-label', '打开 ' + data.app.name);
  paintIcon(launchBtn, data.app);
  if (data.alt) {
    launch2.hidden = false;
    launch2.dataset.app = data.alt.id;
    launch2Name.textContent = data.alt.name;
    launch2.setAttribute('aria-label', '打开 ' + data.alt.name);
    paintIcon(launch2, data.alt);
  } else {
    launch2.hidden = true;
  }
  launch3.hidden = !data.extra;
  if (data.extra) {
    launch3.dataset.app = data.extra.id;
    launch3Name.textContent = data.extra.name;
    launch3.setAttribute('aria-label', '打开 ' + data.extra.name);
    paintIcon(launch3, data.extra);
  }

  art.removeAttribute('src');
  DETAIL.hidden = false;
  void DETAIL.offsetWidth;
  art.src = src.src;

  const vid = document.querySelector('#art-video');
  if (vid) {
    const videoSrc = universe.illustrated && VIDEO_SET.has(key) ? 'art/' + key + '.mp4' : '';
    if (videoSrc) {
      if (vid.getAttribute('src') !== videoSrc) vid.src = videoSrc;
      vid.hidden = true;
      vid.currentTime = 0;
      art.classList.remove('is-hidden');
    } else {
      vid.pause();
      vid.hidden = true;
      vid.removeAttribute('src');
      art.classList.remove('is-hidden');
    }
  }

  DETAIL.classList.add('is-active');
  HOME.inert = true;
  DETAIL.inert = false;
  syncSeaFilm();
  wallpaperEncounters.open(key, [data.app.id, data.alt?.id, data.extra?.id]);
  toast.hidden = true;
  switching = false;
}

function closeScene() {
  if (DETAIL.hidden || switching) return;
  switching = true;
  DETAIL.classList.remove('is-active');
  HOME.inert = false;
  DETAIL.inert = true;
  wallpaperEncounters.close();
  setTimeout(() => {
    DETAIL.hidden = true;
    art.removeAttribute('src');
    const vid = document.querySelector('#art-video');
    if (vid) {
      vid.pause();
      vid.hidden = true;
      vid.removeAttribute('src');
    }
    art.classList.remove('is-hidden');
    current = null;
    switching = false;
  }, 800);
}

for (const card of document.querySelectorAll('.card')) {
  card.addEventListener('click', () => openScene(card.dataset.scene));
}
back.addEventListener('click', closeScene);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !DETAIL.hidden) closeScene();
});

/* 点哪里都轻触一圈月光涟漪（按钮除外） */
document.addEventListener('click', (event) => {
  if (event.target.closest('.orb, .world-link, .wonder-spot')) return;
  const dot = document.createElement('span');
  dot.className = 'ripple';
  dot.style.left = event.clientX + 'px';
  dot.style.top = event.clientY + 'px';
  document.querySelector('.world-view').appendChild(dot);
  setTimeout(() => dot.remove(), 1800);
});

/* 预载所有大图，首页空闲时悄悄进行 */
window.addEventListener('load', () => {
  setTimeout(() => { for (const key of Object.keys(PERSONAS)) preload(key); }, 1200);
});
