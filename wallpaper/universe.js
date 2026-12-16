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
  function offline(id, name, paired) {
    // Browser/Lively without the helper cannot inspect installed apps. Offer a deliberate link.
    const { pages, canonical } = window.universeOfficial;
    const page = pages[canonical(id)];
    document.querySelector('.app-guide')?.close();
    const dialog = document.createElement('dialog');
    dialog.className = 'app-guide';
    dialog.setAttribute('aria-label', name + ' 启动选项');
    dialog.innerHTML = `<style>
      .app-guide{box-sizing:border-box;width:min(410px,92vw);padding:26px;color:#eef4ff;
        border:1px solid #9cbbe95c;border-radius:22px;background:linear-gradient(135deg,#18253c,#101325);
        box-shadow:0 18px 70px #04081988;text-align:left;font:15px/1.65 "Microsoft YaHei",sans-serif}
      .app-guide::backdrop{background:#060b1d88}
      .app-guide h2{font-size:21px;margin:0}
      .app-guide p{color:#c0cde2;margin:12px 0 18px}
      .app-guide small{display:block;user-select:all;-webkit-user-select:all;overflow-wrap:anywhere;color:#a1badc}
      .app-guide footer{display:flex;justify-content:flex-end;gap:10px;margin-top:20px;position:static}
      .app-guide button,.app-guide a{display:inline-block;position:static;padding:8px 16px;border:1px solid #9dc6ff55;
        border-radius:22px;color:inherit;font:inherit;text-decoration:none;cursor:pointer;background:#a3c6ff12}
      .app-guide a{background:#c4e5ff;color:#101d34}.app-guide :is(button,a):hover{filter:brightness(1.14)}
    </style><h2></h2><p></p><small></small><footer><button type="button">关闭</button></footer>`;
    dialog.querySelector('h2').textContent = name;
    dialog.querySelector('p').textContent = paired
      ? '启动器未连接，无法检测本机应用。请运行 start.cmd 并保持窗口打开。'
      : '要优先打开已安装的应用，请在整合包中运行 start.cmd，首次配对后重新加载壁纸。';
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.onclose = () => dialog.remove();
    const link = document.createElement('a');
    link.textContent = '前往官方页面';
    link.href = page;
    link.rel = 'noopener noreferrer';
    link.target = '_blank';
    dialog.querySelector('footer').append(link);
    dialog.querySelector('small').textContent = page;
    document.body.append(dialog);
    dialog.showModal();
    return 'guide';
  }
  async function launch(id, name) {
    const { pages, canonical } = window.universeOfficial;
    if (!Object.hasOwn(pages, canonical(id))) throw Error('unknown');
    const bridge = window.wallpaperLauncher;
    if (!bridge) return offline(id, name, false);
    if (bridge.endpoint !== 'http://127.0.0.1:47839' || !/^[0-9a-f]{64}$/.test(bridge.token)) throw Error('pairing');
    if (!/^[a-z-]+$/.test(id)) throw Error('unknown');
    const response = await fetch(bridge.endpoint + '/launch/' + id, {
      method: 'POST',
      headers: { 'X-Wallpaper-Key': bridge.token },
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(12500)
    }).catch(() => null);
    if (!response) return offline(id, name, true);
    if (!response.ok) throw Error(String(response.status));
    return response.status === 202 ? 'download' : 'app';
  }
  function problem(error, name) {
    switch (error?.message) {
      case 'pairing': case '401': case '403': return '配对已失效，请重新配对后刷新壁纸。';
      case '409': case '422': return '请在 apps.json 中为 ' + name + ' 指定有效的本机应用。';
      case '423': return name + ' 已在 apps.json 中停用。';
      case '502': return '无法检测或打开 ' + name + '，请检查开始菜单和启动器。';
      case '429': return '请稍候再打开 ' + name + '。';
      default: return '未能启动 ' + name + '，请确认 start.cmd 正在运行。';
    }
  }
  const downloadMessage = name => '未检测到 ' + name + '，正在打开官方页面。';
  return Object.freeze({ illustrated, picture, launch, problem, downloadMessage });
})();
