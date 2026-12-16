(() => {
  const entry = document.querySelector('.world-link');
  const world = document.body.dataset.world;
  const destination = new URL('../index.html', document.baseURI);
  const embedded = window.parent !== window && new URLSearchParams(location.search).get('inUniverse') === '1';
  const parentOrigin = destination.protocol === 'file:' ? '*' : destination.origin;

  entry.addEventListener('click', event => {
    if (embedded) {
      document.body.classList.add('is-returning-to-universe');
      for (const animation of document.getAnimations()) animation.pause();
      for (const video of document.querySelectorAll('.world-view video')) video.pause();
      window.parent.postMessage({ type: 'universe:return', world, keyboard: event.detail === 0 }, parentOrigin);
      return;
    }
    window.location.assign(destination.href);
  });

  if (!embedded) return;

  const artwork = document.querySelector('.artwork-frame, #art');
  if (artwork) {
    const detail = artwork.closest('.detail');
    let previous;
    const observer = new MutationObserver(() => {
      const source = detail.hidden ? '' : artwork.getAttribute('src') || '';
      if (source === previous) return;
      previous = source;
      window.parent.postMessage({ type: 'universe:artwork', world, source: source.startsWith('data:') ? 'constellation' : source }, parentOrigin);
    });
    observer.observe(artwork, { attributes: true, attributeFilter: ['src'] });
    observer.observe(detail, { attributes: true, attributeFilter: ['hidden'] });
  }

  window.addEventListener('message', event => {
    if (event.source === window.parent && event.origin === window.origin && event.data?.type === 'universe:playback') {
      window.livelyWallpaperPlaybackChanged?.(event.data.playback);
    }
  });

  async function reportReady() {
    await document.fonts.ready;
    window.parent.postMessage({ type: 'universe:ready', world }, parentOrigin);
  }

  if (document.readyState === 'complete') reportReady();
  else window.addEventListener('load', reportReady, { once: true });
})();
