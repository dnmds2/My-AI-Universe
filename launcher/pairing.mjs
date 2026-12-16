// SPDX-License-Identifier: MIT
import { createHash, randomBytes } from 'node:crypto';
import { dirname, join, parse, resolve } from 'node:path';
import {
  existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync,
  renameSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { endpoint } from './server.mjs';

const project = 'my-ai-universe-public-v1';
const disabled = 'window.wallpaperLauncher = null;\n';
const hash = text => createHash('sha256').update(text).digest('hex');
const utf8 = file => readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
const json = file => JSON.parse(utf8(file));
const config = dir => join(dir, 'starry', 'launcher-config.js');
const paired = token => '// Local pairing. Do not publish this installation.\nwindow.wallpaperLauncher = '
  + JSON.stringify({ endpoint, token }) + ';\n';

function write(file, text) {
  const tmp = file + '.' + randomBytes(10).toString('hex') + '.tmp';
  writeFileSync(tmp, text, { mode: 0o600, flag: 'wx' });
  try { renameSync(tmp, file); }
  catch (e) { unlinkSync(tmp); throw e; }
}

function validFolder(input) {
  const dir = realpathSync.native(resolve(input));
  if (process.platform === 'win32' && !/^[A-Za-z]:\\/.test(dir)) throw Error('Use a local wallpaper folder.');
  for (let p = dir; p !== parse(p).root; p = dirname(p)) {
    if (existsSync(join(p, '.git'))) throw Error('Import a copy into Lively first. Source repositories cannot be paired.');
  }
  for (const name of ['PROJECT_ID', 'index.html', 'starry', 'starry/launcher-config.js']) {
    const file = join(dir, name);
    const item = lstatSync(file);
    if ((name === 'starry' ? !item.isDirectory() : !item.isFile()) || item.isSymbolicLink()) {
      throw Error('Expected a regular public wallpaper installation.');
    }
  }
  if (utf8(join(dir, 'PROJECT_ID')).trim() !== project) throw Error('Incorrect wallpaper edition. No changes made.');
  return dir;
}

export function findInstalled(library) {
  const candidates = [];
  if (existsSync(library)) {
    for (const entry of readdirSync(library, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = join(library, entry.name);
      if (!existsSync(join(dir, 'PROJECT_ID'))) continue;
      try { candidates.push(validFolder(dir)); } catch { /* Skip unrelated packages. */ }
    }
  }
  if (candidates.length !== 1) throw Error('Pass the imported wallpaper folder to setup.cmd. Found ' + candidates.length + ' public installations.');
  return candidates[0];
}

export function pairing(data) {
  const state = join(data, 'pairing.json');
  const appFile = join(data, 'apps.json');
  const present = () => existsSync(state);
  const info = () => {
    if (!present()) throw Error('Run setup.cmd first.');
    const { dir, fingerprint } = json(state);
    const file = config(validFolder(dir));
    const js = utf8(file);
    const token = js.match(/"token":"([a-f0-9]{64})"/)?.[1];
    if (!token || paired(token) !== js || hash(js) !== fingerprint) throw Error('Pairing changed. Stop the launcher and run setup.cmd again.');
    return { dir, token, current: () => {
      try { return present() && hash(utf8(file)) === fingerprint && json(state).fingerprint === fingerprint; }
      catch { return false; }
    } };
  };
  function setup(input) {
    const dir = validFolder(input);
    const file = config(dir);
    const old = utf8(file);
    if (present() && json(state).dir !== dir && existsSync(json(state).dir)) {
      throw Error('Another folder is paired. Use uninstall.cmd before pairing a different one.');
    }
    if (old.trim() !== disabled.trim() && (!present() || json(state).fingerprint !== hash(old))) {
      throw Error('Unexpected launcher configuration. Import a fresh public wallpaper copy.');
    }
    mkdirSync(data, { recursive: true });
    if (!existsSync(appFile)) write(appFile, '{}\n');
    const text = paired(randomBytes(32).toString('hex'));
    write(file, text);
    try { write(state, JSON.stringify({ dir, fingerprint: hash(text) }, null, 2)); }
    catch (e) { write(file, old); throw e; }
    return dir;
  }
  function uninstall() {
    if (!present()) return;
    const { dir, fingerprint } = json(state);
    if (existsSync(dir)) {
      const file = config(validFolder(dir));
      const old = utf8(file);
      if (old.trim() !== disabled.trim() && hash(old) !== fingerprint) {
        throw Error('Wallpaper configuration changed externally. Refusing to overwrite it.');
      }
      write(file, disabled);
    }
    unlinkSync(state);
    if (existsSync(appFile) && utf8(appFile).trim() === '{}') unlinkSync(appFile);
  }
  return { setup, info, present, uninstall, appFile, overrides: () => json(appFile) };
}
