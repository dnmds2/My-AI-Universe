const skyMeteor = document.querySelector('.sky-meteor');
const homepageSky = skyMeteor.parentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const meteorInterval = 15000;

// Meteor paths use artwork percentages.
const meteorRoutes = [
  [73, 3, 44, 11.6],
  [36, 91, 69, 97.1],
  [94, 2.2, 68, 5.6],
  [60, 2.6, 29, 10.8],
  [12, 95.1, 43, 98.5],
];
let nextRoute = 0;
let playerPaused = false;
let meteorTimer;
let meteorAnimation;

function motionAllowed() {
  return !reduceMotion.matches && !document.hidden && !playerPaused;
}

function animateMeteor(path) {
  const [startX, startY, endX, endY] = path;
  const sky = homepageSky.getBoundingClientRect();
  const dx = (endX - startX) * sky.width / 100;
  const dy = (endY - startY) * sky.height / 100;
  const angle = Math.atan2(dy, dx);
  skyMeteor.style.left = `${startX}%`;
  skyMeteor.style.top = `${startY}%`;
  skyMeteor.hidden = false;
  return skyMeteor.animate([
    { opacity: 0, transform: `translate(0px, 0px) rotate(${angle}rad) scaleX(.38)` },
    { opacity: 1, offset: .19 },
    { opacity: 1, offset: .66 },
    { opacity: 0, transform: `translate(${dx}px, ${dy}px) rotate(${angle}rad) scaleX(1.03)` },
  ], { duration: 1550 });
}

function scheduleMeteor(delay) {
  meteorTimer = window.setTimeout(() => {
    if (!motionAllowed() || homepageSky.inert) return;
    const animation = animateMeteor(meteorRoutes[nextRoute]);
    nextRoute = (nextRoute + 1) % meteorRoutes.length;
    meteorAnimation = animation;
    scheduleMeteor(meteorInterval);
    animation.onfinish = () => {
      if (meteorAnimation !== animation) return;
      meteorAnimation = undefined;
      skyMeteor.hidden = true;
    };
  }, delay);
}

function syncMeteor() {
  window.clearTimeout(meteorTimer);
  meteorAnimation?.cancel();
  meteorAnimation = undefined;
  skyMeteor.hidden = true;
  if (!homepageSky.inert && motionAllowed()) scheduleMeteor(meteorInterval);
}

function syncMotion() {
  syncMeteor();
  window.dispatchEvent(new Event('wallpaper-motion-change'));
}

window.livelyWallpaperPlaybackChanged = data => {
  try {
    const { IsPaused } = typeof data === 'string' ? JSON.parse(data) : data;
    if (typeof IsPaused !== 'boolean' || playerPaused === IsPaused) return;
    playerPaused = IsPaused;
    syncMotion();
  } catch { /* Ignore malformed player events. */ }
};

document.addEventListener('visibilitychange', syncMotion);
reduceMotion.addEventListener('change', syncMotion);
syncMeteor();
