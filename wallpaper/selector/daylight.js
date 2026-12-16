(() => {
  // One layer above the parent also lights an expanding/returning portal without a flash.
  if (window.parent !== window && new URLSearchParams(location.search).get('inUniverse') === '1') return;
  const root = document.documentElement;
  const sky = document.querySelector('.meteors');
  const layer = document.createElement('div');
  layer.className = 'circadian-light';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  if (sky) {
    const showers = [[7,16,27,19,-4],[21,2,29,19,-4.45],[32,8,28,19,-4.72],
      [50,1,34,26,-12],[60,9,32,26,-12.6],[67,0,30,26,-13.25]];
    for (const [left, top, angle, loop, start] of showers) {
      const streak = document.createElement('i');
      streak.className = 'night-streak';
      Object.assign(streak.style, { left: left+'%', top: top+'%', rotate: angle+'deg',
        animationDuration: loop+'s', animationDelay: start+'s' });
      sky.append(streak);
    }
  }

  // Local-clock keyframes. The order of weights is dawn, day, sunset, night.
  const stops = [
    [0, 0,0,0,1], [5, 0,0,0,1], [6.5, 1,0,0,0], [8, 1,0,0,0],
    [10, 0,1,0,0], [16, 0,1,0,0], [18, 0,0,1,0], [19, 0,0,1,0],
    [21, 0,0,0,1], [24, 0,0,0,1]
  ];
  function update() {
    const time = new Date();
    const hour = time.getHours() + time.getMinutes() / 60;
    const right = stops.findIndex(row => row[0] > hour);
    const a = stops[right - 1], b = stops[right];
    const t = (hour - a[0]) / (b[0] - a[0]);
    const mix = t * t * (3 - 2 * t);
    const weights = a.slice(1).map((w,i) => w + (b[i+1] - w) * mix);
    const periods = ['dawn','day','sunset','night'];
    root.dataset.daylight = periods[weights.indexOf(Math.max(...weights))];
    weights.forEach((w, i) => root.style.setProperty('--light-'+periods[i], w.toFixed(4)));
  }
  update();
  setInterval(update, 60000);
  window.addEventListener('universe-resume', update);
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
})();
