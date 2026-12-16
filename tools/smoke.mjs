import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const root = resolve(process.argv.find(arg => arg.startsWith('--root='))?.slice(7) || 'wallpaper');
const hub = pathToFileURL(resolve(root, 'index.html')).href;
const covers = process.argv.includes('--covers');
const width = covers ? 2560 : 1600;
const height = width * 5 / 8;
const profile = await mkdtemp(join(tmpdir(), 'universe-chrome-'));
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless', '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check',
  '--disable-background-networking', '--user-data-dir=' + profile, 'about:blank',
], { windowsHide: true, stdio: 'ignore' });
let socket;
try {
  let port;
  for (let attempt = 0; attempt < 100 && !port; attempt++) {
    await delay(100);
    try {
      port = (await readFile(resolve(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0];
      await fetch('http://127.0.0.1:' + port + '/json/version');
    } catch { port = undefined; }
  }
  assert(port, 'Chrome DevTools port');
  const [page] = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const failures = [];
  socket.addEventListener('message', ({ data }) => {
    const response = JSON.parse(data);
    if (response.method === 'Runtime.exceptionThrown') {
      const error = response.params.exceptionDetails;
      console.error(error.exception?.description || error.text);
      failures.push(error.text);
    }
    if (response.method === 'Network.requestWillBeSent') {
      const url = new URL(response.params.request.url);
      if (url.protocol === 'http:' || url.protocol === 'https:') failures.push('Remote request to ' + url.host);
    }
    if (response.method === 'Network.loadingFailed' && !response.params.canceled &&
      response.params.errorText !== 'net::ERR_ABORTED') failures.push(response.params.errorText);
    const request = pending.get(response.id);
    if (!request) return;
    pending.delete(response.id);
    if (response.error) request.reject(response.error);
    else request.resolve(response.result);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  async function evaluate(expression, contextId) {
    const response = await send('Runtime.evaluate', { expression, contextId, returnByValue: true, awaitPromise: true });
    assert(!response.exceptionDetails, JSON.stringify(response.exceptionDetails));
    return response.result.value;
  }
  async function waitFor(expression, contextId) {
    for (let attempt = 0; attempt < 100; attempt++) {
      if (await evaluate(expression, contextId)) return;
      await delay(60);
    }
    assert.fail('Timed out: ' + expression + ' ' + JSON.stringify(failures.slice(0,3)));
  }
  async function click(selector, point, contextId) {
    const { x, y } = point ?? await evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      const { left, top, width, height } = element.getBoundingClientRect();
      const x = left + width / 2, y = top + height / 2;
      if (!element.contains(document.elementFromPoint(x, y))) throw new Error('Occluded: ' + [
        element.className, x, y, document.elementFromPoint(x, y)?.className,
        element.closest('[inert]')?.className, getComputedStyle(element).visibility,
        document.querySelector('.hub-scene')?.className, location.href
      ].join(' '));
      return { x, y };
    })()`, contextId);
    for (const type of ['mousePressed', 'mouseReleased']) {
      await send('Input.dispatchMouseEvent', { type, button: 'left', clickCount: 1, x, y });
    }
  }
  async function worldContext(target) {
    await waitFor("document.querySelector('.portal-flight.is-revealed:not([inert])') !== null");
    const { frameTree } = await send('Page.getFrameTree');
    const frame = frameTree.childFrames?.find(({ frame }) => new URL(frame.url).pathname.endsWith('/' + target + '/index.html'))?.frame;
    assert(frame, 'live world frame');
    return (await send('Page.createIsolatedWorld', { frameId: frame.id, worldName: 'wallpaper-test' })).executionContextId;
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  if (!process.argv.includes('--motion')) {
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  }
  const visit = async url => {
    await send('Page.navigate', {url});
    await waitFor('location.href === ' + JSON.stringify(url) + ' && document.readyState === "complete"');
    await evaluate('document.fonts.ready.then(() => true)');
  };
  const photograph = async (path, format = 'webp') => {
    await delay(370);
    const {data} = await send('Page.captureScreenshot', {format, quality: 93});
    await writeFile(resolve(root, path), Buffer.from(data, 'base64'));
  };
  const ready = '[...document.images].every(img => !img.getAttribute("src") || (img.complete && img.naturalWidth > 0))';
  if (covers) {
    // Never burn private images into the tracked demo covers.
    assert.equal((await readFile(resolve(root, 'edition.js'), 'utf8')).trim(), 'window.MYU_ART = false;');
    for (const target of ['starry', 'moonsea', 'cyber']) {
      await visit(pathToFileURL(resolve(root, target, 'index.html')).href);
      await evaluate(`(() => {
        const node = document.createElement('style');
        node.textContent = '.world-link,.clock,.circadian-light { visibility: hidden!important }';
        document.head.append(node);
      })()`);
      await waitFor(ready);
      await photograph('selector/' + target + '-home-cover.webp');
    }
    await evaluate(`(async () => {
      const city = document.createElement('img');
      city.src = constellation('cyber', 'city');
      await city.decode();
      city.style = 'position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:9999';
      document.body.append(city);
    })()`);
    await photograph('selector/city-skyline.webp');
  }
  await visit(hub);
  await waitFor('document.querySelectorAll("button.portal[data-world]").length === 3');
  await waitFor(ready);
  if (covers) {
    await photograph('thumbnail.jpg', 'jpeg');
    console.log('Exported planet covers, city and Lively thumbnail');
  } else {
    const names = ['claude', 'deepseek', 'gemini', 'glm', 'gpt', 'grok', 'kimi', 'qwen'];
    const illustrated = await evaluate('universe.illustrated');
    for (const [world, target] of Object.entries({star:'starry', sea:'moonsea', cyber:'cyber'})) {
      for (const name of ['home', ...names, ...(world === 'cyber' ? [] : ['group'])]) {
        console.log(world, name);
        await click('.portal[data-world="' + world + '"]');
        const ctx = await worldContext(target);
        await waitFor('document.querySelectorAll("[data-scene]").length >= 8 && ' + ready, ctx);
        if (name !== 'home') {
          if (world === 'star' && name === 'group') await click('', { x: 44, y: 26 });
          else await click('[data-scene="' + name + '"]', undefined, ctx);
          await waitFor("!document.querySelector('.detail').hidden && !document.querySelector('.detail').inert && document.querySelector('.artwork-frame, #art').naturalWidth > 0", ctx);
          await waitFor(ready, ctx);
          assert.equal(await evaluate("document.querySelector('.artwork-frame, #art').src.startsWith('data:image/svg+xml')", ctx), !illustrated);
          if (world === 'cyber') {
            const index = await evaluate('document.querySelector(".picture-index").textContent', ctx);
            await click('.picture-toggle', undefined, ctx);
            await waitFor('!document.querySelector(".picture-toggle").hasAttribute("aria-busy") && document.querySelector(".picture-index").textContent !== ' + JSON.stringify(index), ctx);
          }
          if (name === 'deepseek') {
            assert.deepEqual(await evaluate(`[...document.querySelectorAll('.detail button[data-app]:not([hidden])')].map(b => b.dataset.app)`, ctx), ['deepseek']);
          }
          if (name === 'gemini' || name === 'deepseek') {
            // Only click in an unpaired build. Verify that no app or network access is required.
            assert.equal((await readFile(resolve(root, 'starry/launcher-config.js'), 'utf8')).trim(), 'window.wallpaperLauncher = null;');
            await click({star:'.launch',sea:'#launch',cyber:'.launchers button'}[world], undefined, ctx);
            const url = name === 'gemini' ? 'https://gemini.google/desktop/' : 'https://www.deepseek.com/harness/';
            await waitFor('document.querySelector(".app-guide[open] a")?.href === ' + JSON.stringify(url), ctx);
            await click('.app-guide button', undefined, ctx);
            await waitFor('!document.querySelector(".app-guide")', ctx);
          }
        }
        assert.equal(await evaluate('document.querySelectorAll("button.world-link").length', ctx), 1);
        await click('.world-link', undefined, ctx);
        await waitFor('!document.querySelector(".portal-flight:not(.is-warming)") && !document.querySelector(".hub-scene").inert');
      }
    }
    console.log('29 return paths, 8 scene switches and 6 official page prompts checked');
  }
  assert.deepEqual(failures, []);
} finally {
  socket?.close();
  chrome.kill();
  if (chrome.exitCode === null && !chrome.signalCode) await new Promise(done => chrome.once('exit', done));
  await rm(profile, {recursive:true, force:true, maxRetries:5, retryDelay:200}).catch(() => console.warn('Temporary Chrome profile in use:', profile));
}
