// SPDX-License-Identifier: MIT
import { strict as assert } from 'node:assert';
import { after, test } from 'node:test';
import { once } from 'node:events';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { randomBytes } from 'node:crypto';
import { applicationRouter, canonical, ids, pages, resolveApps, validatePath } from './apps.mjs';
import { originsFor, bridge, endpoint } from './server.mjs';
import { pairing, findInstalled } from './pairing.mjs';

const tmp = mkdtempSync(join(tmpdir(), 'universe-demo-test-'));
after(() => rmSync(tmp, { recursive: true, force: true }));
function installation(dir, edition = 'my-ai-universe-public-v1') {
  mkdirSync(join(dir, 'starry'), { recursive: true });
  writeFileSync(join(dir, 'PROJECT_ID'), edition);
  writeFileSync(join(dir, 'index.html'), '');
  writeFileSync(join(dir, 'starry/launcher-config.js'), 'window.wallpaperLauncher = null;\n');
  return dir;
}

test('only a single marked, regular release copy can be selected automatically', () => {
  const library = join(tmp, 'library');
  const app = pairing(join(tmp, 'state'));
  assert.throws(() => findInstalled(library));
  const other = installation(join(library, 'unrelated'), 'different');
  assert.throws(() => app.setup(other));
  const project = installation(join(library, 'source'));
  mkdirSync(join(project, '.git'));
  assert.throws(() => app.setup(project));
  const first = installation(join(library, '星空 一'));
  assert.equal(findInstalled(library), first);
  const another = installation(join(library, 'another'));
  assert.throws(() => findInstalled(library));
  app.setup(first);
  assert.throws(() => app.setup(another));
  const old = app.info();
  assert.match(old.token, /^[a-f0-9]{64}$/);
  assert.ok(old.current());
  assert.ok(readFileSync(join(first, 'starry/launcher-config.js'), 'utf8').includes(endpoint));
  assert.deepEqual(app.overrides(), {});
  app.setup(first);
  const active = app.info();
  assert.notEqual(old.token, active.token);
  assert.equal(old.current(), false);
  assert.ok(active.current());
  writeFileSync(app.appFile, '{"gpt":null}');
  app.uninstall();
  assert.equal(active.current(), false);
  assert.equal(readFileSync(join(first, 'starry/launcher-config.js'), 'utf8'), 'window.wallpaperLauncher = null;\n');
  assert.deepEqual(app.overrides(), { gpt: null });
  app.uninstall();
  assert.ok(existsSync(app.appFile));
});

test('never replace custom configuration', () => {
  const dir = installation(join(tmp, 'modified'));
  const local = pairing(join(tmp, 'state2'));
  const file = join(dir, 'starry/launcher-config.js');
  const custom = '/* local user preferences */';
  writeFileSync(file, custom);
  assert.throws(() => local.setup(dir));
  assert.equal(readFileSync(file, 'utf8'), custom);
});

test('installed and configured targets only, including both aliases', () => {
  const samples = [
    { Name: 'Cursor', AppID: 'App.Cursor' },
    { Name: 'Grok', AppID: 'App.Grok' },
    { Name: 'Grok', AppID: 'App.Grok2' },
    { Name: 'ChatGPT', AppID: 'App.Chat' },
    { Name: 'Kimi', AppID: 'path/invalid' },
    { Name: 'VS Code helper', AppID: 'App.Other' },
  ];
  const targets = resolveApps(samples, { gpt: null, 'grok-desktop': { appId: 'App.Grok' } });
  assert.deepEqual([...targets.keys()], ['grok', 'grok-desktop']);
  assert.equal(resolveApps(samples, {}).has('grok-desktop'), false);
  assert.equal(canonical('glm'), 'zcode');
  assert.equal(canonical('study'), 'opencode');
  assert.equal(ids.size, 18);
  assert.throws(() => resolveApps(samples, { unknown: null }));
  assert.throws(() => resolveApps(samples, { gpt: { appId: 'unregistered' } }));
  assert.throws(() => resolveApps(samples, { grok: { appId: 'App.Cursor', args: [] } }));
  const drives = ['X:\\'];
  validatePath('X:\\Local Apps\\中文.exe', drives);
  for (const path of ['test.exe', 'X:\\..\\test.exe', 'X:\\foo.bin', 'X:\\test.bat',
    'X:\\test\\test.exe --run', 'Y:\\test.exe', 'X:\\stream:bad.exe', '\\\\server\\share\\test.exe']) {
    assert.throws(() => validatePath(path, drives));
  }
});

test('16 official destinations, both aliases, install and uninstall during a session', async () => {
  let now = 0;
  const apps = [{ Name: 'Other', AppID: 'Unrelated' }];
  const { route } = applicationRouter(async () => ({ apps }), {}, () => now);
  assert.equal(Object.keys(pages).length, 16);
  for (const key of ids) {
    const { target, status } = await route(key);
    assert.equal(status, 202);
    assert.equal(target.page, pages[canonical(key)]);
    assert.match(target.page, /^https:\/\/[a-z0-9.-]+\/[a-zA-Z0-9/-]*$/);
  }
  assert.equal((await route('constructor')).status, 404);
  assert.equal((await route('https://example.com')).status, 404);
  apps.push({ Name: 'Kimi Code', AppID: 'Editor' }, { Name: 'Grok', AppID: 'Grok' });
  now += 2000;
  assert.deepEqual(await route('kimi-code'), { status: 200, target: { appId: 'Editor' } });
  assert.equal((await route('kimi')).status, 202);
  assert.equal((await route('grok-desktop')).status, 200);
  assert.equal((await route('grok')).target.page, 'https://cursor.com/download');
  apps.pop();
  now += 31000;
  assert.equal((await route('grok-desktop')).status, 202);
});

test('disabled, ambiguous, broken and unavailable inventory never trigger a browser', async () => {
  const apps = [{ Name: 'Claude', AppID: 'A' }, { Name: 'Claude', AppID: 'B' },
    { Name: 'Kimi', AppID: 'app.bat/invalid' }, { Name: 'Cursor', AppID: 'Editor' }];
  const { route } = applicationRouter(async () => ({ apps }), {
    gpt: null, 'qoder-cn': { appId: 'Removed' }, vscode: { url: 'https://example.com/' },
  });
  for (const [key, status] of Object.entries({ gpt: 423, claude: 409, kimi: 409, 'qoder-cn': 422, vscode: 422 })) {
    assert.deepEqual(await route(key), { status });
  }
  assert.equal((await route('grok')).status, 200);
  await assert.rejects(applicationRouter(async () => ({ apps: [] }), {}).route('claude'));
  await assert.rejects(applicationRouter(async () => { throw Error('No inventory'); }, {}).route('claude'));
});

test('loopback API accepts authorized empty POSTs and never runs a real app', async () => {
  const token = randomBytes(32).toString('hex');
  const origins = originsFor(tmp);
  const target = Object.freeze({ appId: 'Test.Application' });
  let count = 0;
  const listener = bridge({
    token, origins, route: async key => canonical(key) === 'zcode'
      ? { status: 200, target } : { status: 202, target: { page: pages[key] } },
    launch: async received => {
      if (!count) assert.equal(received, target);
      else assert.deepEqual(received, { page: 'https://claude.com/download' });
      count++;
    },
  });
  listener.listen(0, '127.0.0.1');
  await once(listener, 'listening');
  try {
    const url = 'http://127.0.0.1:' + listener.address().port;
    const headers = { Origin: 'null', 'X-Wallpaper-Key': token };
    const post = (path, h = headers, options) => fetch(url + path, { method: 'POST', headers: h, ...options });
    const preflight = { Origin: [...origins][1], 'Access-Control-Request-Headers': 'x-wallpaper-key',
      'Access-Control-Request-Method': 'POST' };
    const allowed = await post('/launch/glm', preflight, { method: 'OPTIONS' });
    assert.equal(allowed.status, 204);
    assert.equal(allowed.headers.get('access-control-allow-origin'), preflight.Origin);
    assert.equal((await post('/launch/glm', { ...preflight, Origin: 'https://example.com' }, { method: 'OPTIONS' })).status, 403);
    assert.equal((await fetch(url + '/health')).status, 204);
    assert.equal((await post('/launch/unknown')).status, 404);
    assert.equal((await post('/launch/glm?unexpected')).status, 404);
    assert.equal((await post('/launch/glm', headers, { method: 'GET' })).status, 405);
    assert.equal((await post('/launch/glm', headers, { body: 'text' })).status, 400);
    assert.equal((await post('/launch/glm', { Origin: 'null' })).status, 401);
    assert.equal((await post('/launch/glm', { ...headers, 'X-Wallpaper-Key': 'invalid' })).status, 401);
    assert.equal((await post('/launch/glm', { ...headers, Origin: 'https://example.com' })).status, 403);
    assert.equal((await post('/launch/glm', {})).status, 403);
    assert.equal(count, 0);
    const response = await post('/launch/glm');
    assert.equal(response.status, 200);
    assert.equal(await response.text(), '');
    assert.equal((await post('/launch/glm')).status, 429);
    assert.equal(count, 1);
    await new Promise(resolve => setTimeout(resolve, 640));
    assert.equal((await post('/launch/claude')).status, 202);
    assert.equal(count, 2);
  } finally { listener.close(); }
});
