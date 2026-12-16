// All three worlds share the same media policy and optional native bridge.
window.universe = (() => {
  'use strict';
  const illustrated = window.MYU_ART === true;
  document.documentElement.classList.add(illustrated ? 'illustrated' : 'constellations');
  function picture(world, id, alt = false, small = false) {
    if (!illustrated) return window.constellation(world, id, alt);
    if (world === 'star') return 'loops/' + id + '.png';
    if (world === 'sea') return 'art/' + id + '.jpg';
    return (alt ? 'alt/' : '') + (small ? 'thumbs/' : '') + id + (small ? '.webp' : '.png');
  }
  async function launch(id) {
    const bridge = window.wallpaperLauncher;
    if (!bridge) throw Error('disabled');
    if (bridge.endpoint !== 'http://127.0.0.1:47839' || !/^[0-9a-f]{64}$/.test(bridge.token)) throw Error('pairing');
    if (!/^[a-z-]+$/.test(id)) throw Error('unknown');
    const response = await fetch(bridge.endpoint + '/launch/' + id, {
      method: 'POST',
      headers: { 'X-Wallpaper-Key': bridge.token },
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(4500)
    });
    if (!response.ok) throw Error(String(response.status));
  }
  function problem(error, name) {
    switch (error?.message) {
      case 'disabled': return '应用启动为可选功能，请先运行启动器的 setup.cmd 进行配对。';
      case 'pairing': case '401': case '403': return '配对已失效，请重新配对后刷新壁纸。';
      case '409': case '404': return '尚未配置 ' + name + '，请检查启动器设置。';
      case '429': return '请稍候再打开 ' + name + '。';
      default: return '未能启动 ' + name + '，请确认 start.cmd 正在运行。';
    }
  }
  return Object.freeze({ illustrated, picture, launch, problem });
})();
