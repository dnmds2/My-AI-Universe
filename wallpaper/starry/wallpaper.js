const home = document.querySelector('.home');
const detail = document.querySelector('.detail');
const artwork = document.querySelector('.artwork');
const frame = document.querySelector('.artwork-frame');
const loop = document.querySelector('.artwork-loop');
const returnButton = document.querySelector('.return');
const returnIcon = document.querySelector('.return-icon');
const launchButton = document.querySelector('.launch');
const launchIcon = launchButton.querySelector('img');
const launchLetter = launchButton.querySelector('.launch-letter');
const secondaryButton = document.querySelector('.launch-secondary');
const secondaryIcon = secondaryButton.querySelector('img');
const tertiaryButton = document.querySelector('.launch-tertiary');
const tertiaryIcon = tertiaryButton.querySelector('img');
const launchStatus = document.querySelector('.launch-status');
const appNames = {
  claude: 'Claude', grok: 'Cursor', glm: 'ZCode', deepseek: 'DeepSeek Harness',
  gpt: 'ChatGPT', kimi: 'Kimi', qwen: '千问', gemini: 'Gemini', study: 'OpenCode',
};
const secondaryApps = {
  gemini: { id: 'antigravity', name: 'Antigravity', icon: 'antigravity.svg' },
  glm: { id: 'chatglm', name: '智谱清言', icon: 'chatglm.svg' },
  grok: { id: 'grok-bot', name: 'Grok Bot' },
  kimi: { id: 'kimi-code', name: 'Kimi Code' },
  qwen: { id: 'qoder-cn', name: 'Qoder CN' },
  study: { id: 'vscode', name: 'VS Code' },
};
const tertiaryApps = {
  grok: { id: 'grok-desktop', name: 'Grok 桌面端' },
};
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const openTiming = { duration: 440, easing: 'cubic-bezier(.22,.75,.24,1)' };
const studyTiming = { ...openTiming, duration: 500 };
const closeTiming = { ...openTiming, duration: 320, fill: 'forwards' };
const fullFrame = 'inset(0px round 0px)';
let activeScene = null;
let visibleScene = null;
let animations = [];
let statusTimer;
let studyPreview;

// Fetch the group preview after the homepage has loaded.
window.addEventListener('load', () => {
  if (studyPreview) return;
  studyPreview = new Image();
  studyPreview.fetchPriority = 'low';
  studyPreview.src = universe.picture('star', 'study');
}, { once: true });

async function launchApp(event) {
  const button = event.currentTarget;
  const name = visibleScene;
  if (!name || detail.inert || button.hidden || button.disabled) return;
  const app = button === tertiaryButton ? tertiaryApps[name]
    : button === secondaryButton ? secondaryApps[name] : { id: name, name: appNames[name] };
  if (!app) return;
  wallpaperEncounters.pulse(button);
  button.disabled = true;
  function notify(message) {
    if (visibleScene !== name || detail.inert) return;
    launchStatus.textContent = message;
    launchStatus.hidden = false;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { launchStatus.hidden = true; }, 3500);
  }
  try {
    if (await universe.launch(app.id, app.name) === 'download') notify(universe.downloadMessage(app.name));
  } catch (error) {
    notify(universe.problem(error, app.name));
  } finally {
    button.disabled = false;
  }
}

launchButton.addEventListener('click', launchApp);
secondaryButton.addEventListener('click', launchApp);
tertiaryButton.addEventListener('click', launchApp);

function syncArtworkMotion() {
  if (!universe.illustrated || !visibleScene || detail.inert) return;
  if (!motionAllowed()) {
    loop.pause();
    return;
  }
  if (!loop.hasAttribute('src')) loop.src = `loops/${visibleScene}.mp4`;
  loop.play().catch(() => {});
}

loop.addEventListener('playing', () => {
  if (visibleScene && !detail.inert && motionAllowed()) loop.hidden = false;
  else loop.pause();
});
window.addEventListener('wallpaper-motion-change', syncArtworkMotion);

function clearAnimations() {
  for (const animation of animations) animation.cancel();
  animations = [];
}

function tileFrame(tile) {
  const tileBounds = tile.getBoundingClientRect();
  const canvas = detail.getBoundingClientRect();
  return `inset(${tileBounds.top - canvas.top}px ${canvas.right - tileBounds.right}px ${canvas.bottom - tileBounds.bottom}px ${tileBounds.left - canvas.left}px round 15px)`;
}

async function openScene(trigger, tile = null) {
  const name = tile?.dataset.scene ?? 'study';
  const scene = { trigger, tile };
  activeScene = scene;
  const fromKeyboard = trigger.matches(':focus-visible');
  if (!tile && !studyPreview) {
    studyPreview = new Image();
    studyPreview.src = universe.picture('star', 'study');
  }
  const source = tile ? new Image() : studyPreview;
  if (!source.src) source.src = universe.picture('star', name);
  try {
    await source.decode();
  } catch {
    if (source === studyPreview) studyPreview = null;
    if (activeScene === scene) activeScene = null;
    return;
  }
  if (activeScene !== scene) return;
  clearAnimations();
  visibleScene = name;
  frame.src = source.src;
  artwork.setAttribute('aria-label', tile?.dataset.name ?? '八位角色在月夜书房共处一室');
  returnButton.dataset.scene = name;
  returnIcon.src = `icons/${name}.svg`;
  launchButton.dataset.scene = name;
  launchButton.setAttribute('aria-label', `打开 ${appNames[name]}`);
  launchLetter.hidden = name !== 'glm';
  launchIcon.hidden = !launchLetter.hidden;
  if (!launchIcon.hidden) launchIcon.src = `icons/${name === 'study' ? 'opencode' : name}.svg`;
  const secondary = secondaryApps[name];
  secondaryButton.hidden = !secondary;
  if (secondary) {
    secondaryButton.dataset.scene = name;
    secondaryIcon.src = `icons/${secondary.icon ?? name + '.svg'}`;
    secondaryButton.setAttribute('aria-label', `打开 ${secondary.name}`);
  }
  const tertiary = tertiaryApps[name];
  tertiaryButton.hidden = !tertiary;
  if (tertiary) {
    tertiaryButton.dataset.scene = name;
    tertiaryIcon.src = `icons/${name}.svg`;
    tertiaryButton.setAttribute('aria-label', `打开 ${tertiary.name}`);
  }
  launchStatus.hidden = true;
  detail.hidden = false;
  detail.inert = false;
  wallpaperEncounters.open(name, [name, secondary?.id, tertiary?.id]);
  home.inert = true;
  syncArtworkMotion();
  syncMeteor();
  if (fromKeyboard) returnButton.focus({ preventScroll: true });
  if (motionPreference.matches) return;

  const entrance = tile
    ? [{ clipPath: tileFrame(tile), opacity: .25 }, { clipPath: fullFrame, opacity: 1 }]
    : [{ opacity: 0, transform: 'scale(.98)' }, { opacity: 1, transform: 'scale(1)' }];
  animations.push(artwork.animate(entrance, tile ? openTiming : studyTiming));
  animations.push(returnButton.animate([{ opacity: 0 }, { opacity: 1 }], openTiming));
  animations.push(launchButton.animate([{ opacity: 0 }, { opacity: 1 }], openTiming));
  if (!secondaryButton.hidden) {
    animations.push(secondaryButton.animate([{ opacity: 0 }, { opacity: 1 }], openTiming));
  }
  if (!tertiaryButton.hidden) {
    animations.push(tertiaryButton.animate([{ opacity: 0 }, { opacity: 1 }], openTiming));
  }
}

function closeScene(restoreFocus) {
  if (!activeScene || detail.hidden || detail.inert) return;
  const { tile, trigger } = activeScene;
  const current = getComputedStyle(artwork);
  const currentFrame = current.clipPath === 'none' ? fullFrame : current.clipPath;
  const opacity = Number(current.opacity);
  activeScene = null;
  clearAnimations();
  detail.inert = true;
  wallpaperEncounters.close();
  loop.pause();
  launchStatus.hidden = true;

  function finish() {
    visibleScene = null;
    detail.hidden = true;
    frame.removeAttribute('src');
    loop.hidden = true;
    loop.removeAttribute('src');
    loop.load();
    home.inert = false;
    syncMeteor();
    clearAnimations();
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }
  if (motionPreference.matches) {
    finish();
    return;
  }
  const exit = tile
    ? [{ clipPath: currentFrame, opacity }, { clipPath: tileFrame(tile), opacity: 0 }]
    : [{ opacity }, { opacity: 0 }];
  animations.push(artwork.animate(exit, closeTiming));
  animations.push(returnButton.animate([{ opacity: 1 }, { opacity: 0 }], closeTiming));
  animations.push(launchButton.animate([{ opacity: 1 }, { opacity: 0 }], closeTiming));
  if (!secondaryButton.hidden) {
    animations.push(secondaryButton.animate([{ opacity: 1 }, { opacity: 0 }], closeTiming));
  }
  if (!tertiaryButton.hidden) {
    animations.push(tertiaryButton.animate([{ opacity: 1 }, { opacity: 0 }], closeTiming));
  }
  Promise.allSettled(animations.map(animation => animation.finished)).then(finish);
}

for (const tile of document.querySelectorAll('.portrait')) {
  tile.addEventListener('click', () => openScene(tile, tile));
}
const studySky = document.querySelector('.study-sky');
studySky.addEventListener('click', () => openScene(studySky));
returnButton.addEventListener('click', event => closeScene(event.detail === 0));
window.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (detail.hidden) activeScene = null;
  else closeScene(true);
});

if (!universe.illustrated) {
  for (const tile of home.querySelectorAll('.portrait')) {
    const picture = document.createElement('img');
    picture.alt = '';
    picture.draggable = false;
    picture.src = universe.picture('star', tile.dataset.scene);
    tile.append(picture);
  }
}
