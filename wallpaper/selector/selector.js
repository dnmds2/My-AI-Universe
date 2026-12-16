const starsField = document.getElementById('stars');
const portals = [...document.querySelectorAll('.portal')];
const hub = document.querySelector('.hub-scene');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const timing = { duration: 560, easing: 'cubic-bezier(.32, .06, .23, 1)', fill: 'both' };
let active;
let standby;
let warmTimer;
let playback;

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function seedBackdrop() {
  const starCount = 105;
  for (let i = 0; i < starCount; i += 1) {
    const s = document.createElement('span');
    s.className = 'star';
    const size = rand(.65, 2.6).toFixed(2);
    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.left = rand(2, 98).toFixed(2) + '%';
    s.style.top = rand(2, 96).toFixed(2) + '%';
    s.style.setProperty('--dur', rand(3.6, 9).toFixed(2) + 's');
    s.style.setProperty('--delay', (-rand(0, 8)).toFixed(2) + 's');
    starsField.appendChild(s);
  }

  const highlights = [
    [14, 18, 11], [18, 58, 13], [21, 84, 15], [34, 21, 12],
    [49, 24, 10], [50, 88, 13], [68, 20, 13], [79, 30, 17],
    [88, 45, 13], [92, 70, 12], [79, 87, 15],
  ];
  const colors = ['#c3d9ff', '#dac3ff', '#b9f5ff'];
  for (const [index, [left, top, size]] of highlights.entries()) {
    const flare = document.createElement('span');
    flare.className = 'star-flare';
    flare.style.left = left + '%';
    flare.style.top = top + '%';
    flare.style.color = colors[index % colors.length];
    flare.style.setProperty('--size', size + 'px');
    flare.style.setProperty('--dur', (7.4 + (index % 4) * 1.25) + 's');
    flare.style.setProperty('--delay', (-.91 * index) + 's');
    starsField.appendChild(flare);
  }
}

function fitViewAxis(center, radius, span, zoom) {
  const near = Math.max(-span / 2, center - radius);
  const far = Math.min(span / 2, center + radius);
  const halfView = span * zoom / 2;
  return Math.max(far - halfView, Math.min(center, near + halfView));
}

function animateFlight({ portal, panel, view }, opening) {
  const { x, y, width, height } = portal.querySelector('.portal__disc').getBoundingClientRect();
  const screenWidth = innerWidth;
  const screenHeight = innerHeight;
  const diameter = Math.ceil(Math.hypot(screenWidth, screenHeight)) + 4;
  const planetDiameter = Math.min(width, height);
  const shortSide = Math.min(screenWidth, screenHeight);
  const startScale = planetDiameter / diameter;
  const startZoom = planetDiameter / shortSide;
  const fullZoomAt = (shortSide - planetDiameter) / (diameter - planetDiameter);
  const dx = x + (width - screenWidth) / 2;
  const dy = y + (height - screenHeight) / 2;
  panel.style.setProperty('--flight-diameter', diameter + 'px');
  panel.classList.remove('is-settled');
  const poses = [
    { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${startScale})` },
    { transform: 'translate3d(0, 0, 0) scale(1)' },
  ];
  const circle = panel.animate(opening ? poses : poses.reverse(), timing);

  // Fit and center the picture independently of the mask. The picture reaches full size once and holds it.
  const stops = 96;
  const startRadius = planetDiameter / 2;
  const radiusTravel = diameter / 2 - startRadius;
  // Each edge crossing changes the visible bounds. Include it exactly to avoid exposing a strip mid-frame.
  const edgeCrossings = [[dx, screenWidth], [dy, screenHeight]].flatMap(([center, span]) => [
    (span / 2 + center - startRadius) / (radiusTravel + center),
    (span / 2 - center - startRadius) / (radiusTravel - center),
  ]);
  const offsets = [
    ...Array.from({ length: stops + 1 }, (_, step) => step / stops),
    ...[fullZoomAt, ...edgeCrossings].filter(at => at > 0 && at < 1).map(at => opening ? at : 1 - at),
  ].sort((a, b) => a - b);
  const fitted = [...new Set(offsets)].map(offset => {
    const progress = opening ? offset : 1 - offset;
    const remaining = 1 - progress;
    const scale = startScale + (1 - startScale) * progress;
    const radius = diameter * scale / 2;
    const zoomRemaining = Math.max(0, 1 - progress / fullZoomAt);
    const zoom = 1 - (1 - startZoom) * zoomRemaining ** 2;
    const circleX = dx * remaining;
    const circleY = dy * remaining;
    const shiftX = (fitViewAxis(circleX, radius, screenWidth, zoom) - circleX) / scale;
    const shiftY = (fitViewAxis(circleY, radius, screenHeight, zoom) - circleY) / scale;
    return { offset, transform: `translate3d(${shiftX}px, ${shiftY}px, 0) scale(${zoom / scale})` };
  });
  const artwork = view.animate(fitted, timing);
  return Promise.all([circle.finished, artwork.finished]);
}

function sendPlayback(scene) {
  if (playback === undefined) return;
  const targetOrigin = scene.destination.protocol === 'file:' ? '*' : scene.destination.origin;
  scene.frame.contentWindow.postMessage({ type: 'universe:playback', playback }, targetOrigin);
}

function prepareStill(scene, source) {
  scene.still = null;
  scene.hasDetail = Boolean(source);
  scene.selection = source;
  if (!source) return;
  const folder = new URL('.', scene.destination);
  let url;
  try { url = new URL(source, folder); } catch { return; }
  const paths = {
    star: /^loops\/[a-z0-9-]+\.png$/,
    sea: /^art\/[a-z0-9-]+\.jpg$/,
    cyber: /^(?:alt\/)?(?:claude|kimi|grok|gemini|deepseek|gpt|glm|qwen)\.png$/,
  };
  if (url.protocol !== folder.protocol || url.host !== folder.host || !url.pathname.startsWith(folder.pathname)
    || !paths[scene.portal.dataset.world]?.test(url.pathname.slice(folder.pathname.length))) return;
  const image = new Image();
  image.src = url.href;
  image.decode().then(() => {
    if (scene.selection === source) scene.still = image;
  }).catch(() => {});
}

window.livelyWallpaperPlaybackChanged = data => {
  playback = data;
  try {
    const state = typeof data === 'string' ? JSON.parse(data) : data;
    if (typeof state?.IsPaused === 'boolean') {
      document.documentElement.toggleAttribute('data-suspended', state.IsPaused);
      if (!state.IsPaused) window.dispatchEvent(new Event('universe-resume'));
    }
  } catch { /* Ignore malformed player notifications. */ }
  if (active) sendPlayback(active);
  if (standby) sendPlayback(standby);
};

window.addEventListener('message', event => {
  if (event.origin !== window.origin) return;
  const scene = [active, standby].find(entry => entry?.frame.contentWindow === event.source);
  if (!scene || event.data?.world !== scene.portal.dataset.world) return;
  if (event.data.type === 'universe:ready') {
    scene.ready();
    sendPlayback(scene);
  }
  if (event.data.type === 'universe:artwork' && typeof event.data.source === 'string') {
    prepareStill(scene, event.data.source);
  }
  if (event.data.type === 'universe:return' && scene.open) leave(scene, event.data.keyboard === true);
});

function prepare(portal) {
  if (standby?.portal === portal) return standby;
  standby?.panel.remove();
  const destination = new URL(portal.dataset.destination, document.baseURI);
  const frameURL = new URL(destination);
  frameURL.searchParams.set('inUniverse', '1');
  const panel = document.createElement('div');
  panel.className = 'portal-flight is-warming is-settled';
  panel.dataset.world = portal.dataset.world;
  panel.style.setProperty('--portal-image', getComputedStyle(portal).getPropertyValue('--portal-image'));
  panel.inert = true;
  const view = document.createElement('div');
  view.className = 'portal-flight__view';
  const frame = document.createElement('iframe');
  frame.title = portal.getAttribute('aria-label');
  let ready;
  const loaded = new Promise(resolve => { ready = resolve; });
  standby = { portal, destination, panel, view, frame, ready, loaded, open: false };
  frame.src = frameURL.href;
  view.append(frame);
  panel.append(view);
  document.body.append(panel);
  return standby;
}

async function enter(portal, keyboard) {
  if (active) return;
  clearTimeout(warmTimer);
  const scene = prepare(portal);
  const { panel, frame, loaded, destination } = scene;
  active = scene;
  standby = undefined;
  hub.inert = true;

  const motion = !reduceMotion.matches;
  let expansion = Promise.resolve();
  if (motion) {
    panel.classList.remove('is-warming');
    expansion = animateFlight(scene, true);
    panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 100 });
  }

  let timeout;
  const [usable] = await Promise.all([
    Promise.race([
      loaded.then(() => true),
      new Promise(resolve => { timeout = setTimeout(() => resolve(false), 3600); }),
    ]),
    expansion,
  ]);
  clearTimeout(timeout);
  if (active !== scene) return;
  if (!usable) {
    resetHub(scene);
    window.location.assign(destination.href);
    return;
  }

  settle(scene);
  panel.classList.remove('is-warming');
  if (motion) {
    const reveal = frame.animate([{ opacity: 0 }, { opacity: 1 }],
      { duration: 100, easing: 'ease-out', fill: 'forwards' });
    await reveal.finished;
    panel.classList.add('is-revealed');
    reveal.cancel();
  } else {
    panel.classList.add('is-revealed');
  }
  panel.inert = false;
  scene.open = true;
  if (keyboard) frame.focus();
}

function settle({ panel, view }) {
  panel.classList.add('is-settled');
  for (const node of [panel, view]) node.getAnimations().forEach(animation => animation.cancel());
}

function resetHub(scene) {
  scene.panel.remove();
  hub.inert = false;
  active = undefined;
}

async function useStill({ panel, view, still, hasDetail }) {
  if (hasDetail && !still) return;
  const shot = still || document.createElement('div');
  shot.className = 'portal-flight__still';
  view.append(shot);
  const fade = shot.animate([{ opacity: 0 }, { opacity: 1 }],
    { duration: 80, easing: 'ease-out', fill: 'both' });
  await fade.finished;
  panel.classList.add('is-using-still');
}

async function leave(scene, keyboard) {
  scene.open = false;
  scene.panel.inert = true;
  const { panel, portal } = scene;
  if (!reduceMotion.matches) {
    await useStill(scene);
    const contraction = animateFlight(scene, false);
    panel.animate([{ opacity: 1 }, { opacity: 1, offset: .66 }, { opacity: 0 }],
      { duration: timing.duration, fill: 'both' });
    await contraction;
  }
  resetHub(scene);
  if (keyboard) portal.focus({ preventScroll: true });
}

function warm(portal) {
  clearTimeout(warmTimer);
  warmTimer = setTimeout(() => {
    if (!active && portal.matches(':hover, :focus-visible')) prepare(portal);
  }, 100);
}

// Warming an iframe briefly on hover is useful. A disused one should not keep running.
let releaseTimer;
function releaseWarmScene() {
  clearTimeout(warmTimer);
  clearTimeout(releaseTimer);
  releaseTimer = setTimeout(() => {
    if (!standby || active || standby.portal.matches(':hover, :focus-visible')) return;
    standby.panel.remove();
    standby = undefined;
  }, 2400);
}

for (const portal of portals) {
  portal.addEventListener('pointerenter', () => warm(portal));
  portal.addEventListener('focus', () => warm(portal));
  portal.addEventListener('pointerleave', releaseWarmScene);
  portal.addEventListener('blur', releaseWarmScene);
  portal.addEventListener('click', event => enter(portal, event.detail === 0));
}

seedBackdrop();

window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  if (active) resetHub(active);
  standby?.panel.remove();
  standby = undefined;
});
