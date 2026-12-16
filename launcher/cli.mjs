// SPDX-License-Identifier: MIT
import { join } from 'node:path';
import { windowsApps } from './apps.mjs';
import { pairing, findInstalled } from './pairing.mjs';
import { bridge, port, originsFor, endpoint } from './server.mjs';

async function main() {
  if (process.platform !== 'win32' || Number(process.versions.node.split('.')[0]) < 22) {
    throw Error('Install Node.js 22+ on Windows.');
  }
  const local = process.env.LOCALAPPDATA;
  if (!local) throw Error('LOCALAPPDATA is unavailable.');
  const pair = pairing(join(local, 'MyAIUniverse', 'Launcher'));
  const [action, folder] = process.argv.slice(2);
  if (action === 'setup') {
    const target = folder || findInstalled(join(local, 'Lively Wallpaper', 'Library', 'wallpapers'));
    console.log('Paired', pair.setup(target));
    console.log('Reload the wallpaper in Lively, then run start.cmd.');
    console.log('Optional app overrides', pair.appFile);
    return;
  }
  if (action === 'uninstall') {
    pair.uninstall();
    console.log('Launcher disconnected. Reload the wallpaper. Custom app overrides are retained.');
    return;
  }
  if (!['start', 'check', 'connect'].includes(action)) throw Error('Use connect, setup, check, start or uninstall.');
  if (action === 'connect' && !pair.present()) {
    const target = folder || findInstalled(join(local, 'Lively Wallpaper', 'Library', 'wallpapers'));
    console.log('Paired', pair.setup(target));
    console.log('Reload the wallpaper in Lively once. Keep this window open.');
  }
  const { token, dir, current } = pair.info();
  const { targets, issues, route, launch } = await windowsApps(pair.overrides());
  console.log('Configured IDs', [...targets.keys()].join(', ') || '(none)');
  for (const [id, status] of issues) console.warn(id, status, 'See launcher/README.md');
  console.log('Missing apps open their official download pages when available.');
  console.log('Optional overrides', pair.appFile);
  if (action === 'check') return;
  const server = bridge({ token, origins: originsFor(dir), current, route, launch });
  server.on('error', e => {
    console.error(e.code === 'EADDRINUSE' ? 'Port in use. Stop any previous launcher first.' : 'Cannot bind the local port.');
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => {
    console.log('Ready', endpoint, ' | Ctrl+C to stop.');
    const stop = () => {
      clearInterval(timer);
      server.close();
      server.closeAllConnections();
    };
    const timer = setInterval(() => { if (!current()) stop(); }, 3000);
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
  });
}

try { await main(); }
catch (e) { console.error(e.message); process.exitCode = 1; }
