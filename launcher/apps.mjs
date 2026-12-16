// SPDX-License-Identifier: MIT
import { execFileSync, spawn } from 'node:child_process';
import { closeSync, lstatSync, openSync, readSync, realpathSync, statSync } from 'node:fs';
import { win32 as path } from 'node:path';

// IDs are part of the wallpaper protocol. Never accept a path or arguments over HTTP.
const names = new Map([
  ['claude', ['Claude']], ['deepseek', ['DeepSeek Harness', 'DSH']],
  ['gemini', ['Gemini', 'Google Gemini']], ['antigravity', ['Antigravity', 'Google Antigravity']],
  ['zcode', ['ZCode']], ['chatglm', ['智谱清言', 'ChatGLM']],
  ['gpt', ['ChatGPT']], ['grok', ['Cursor']], ['grok-bot', ['Grok Bot']],
  ['grok-desktop', ['Grok']], ['kimi', ['Kimi', 'Kimi 智能助手']],
  ['kimi-code', ['Kimi Code Desktop', 'Kimi Code']], ['qwen', ['Qwen', '千问', '通义千问']],
  ['qoder-cn', ['Qoder CN', 'QoderCN']], ['dafeiyu', ['大肥鱼']],
  ['opencode', ['OpenCode', 'OpenCode Desktop']], ['vscode', ['Visual Studio Code']],
]);
const aliases = new Map([['glm', 'zcode'], ['study', 'opencode']]);
export const ids = new Set([...names.keys(), ...aliases.keys()]);
export const canonical = id => aliases.get(id) ?? id;

const isAppId = id => typeof id === 'string'
  && /^[A-Za-z0-9][A-Za-z0-9 ._!+-]{0,190}$/.test(id)
  && !id.endsWith('.') && id.trim() === id;

// Only select a unique Start menu entry. Respect explicit null to disable detection.
export function resolveApps(entries, overrides, checkPath) {
  if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) throw Error('Expected a JSON object.');
  for (const id of Object.keys(overrides)) {
    if (!names.has(id)) throw Error('Unknown app ID in apps.json. Check the canonical names.');
  }
  const installed = entries.filter(a => isAppId(a?.AppID) && typeof a.Name === 'string');
  const result = new Map();
  for (const [id, labels] of names) {
    if (!Object.hasOwn(overrides, id)) {
      const matches = new Set(installed.filter(a =>
        labels.some(label => label.toLowerCase() === a.Name.trim().toLowerCase())).map(a => a.AppID));
      if (matches.size === 1) result.set(id, { appId: [...matches][0] });
      continue;
    }
    const choice = overrides[id];
    if (choice === null) continue;
    if (typeof choice !== 'object' || Object.keys(choice).length !== 1) throw Error('Invalid entry for ' + id);
    if (Object.hasOwn(choice, 'appId') && installed.some(a => a.AppID === choice.appId)) {
      result.set(id, { appId: choice.appId });
    } else if (Object.hasOwn(choice, 'exe')) {
      result.set(id, { exe: checkPath(choice.exe) });
    } else throw Error('Invalid or missing application for ' + id);
  }
  return result;
}

export function validatePath(file, drives) {
  if (typeof file !== 'string' || !/^[a-zA-Z]:\\/.test(file)
    || /[<>:"|?*/\x00-\x1f]/.test(file.slice(2)) || !/\.exe$/i.test(file)
    || file.split('\\').some(part => !part || /[. ]$/.test(part))
    || !drives.includes(file.slice(0, 3).toUpperCase())) {
    throw Error('Use an absolute path to a local .exe on a fixed disk.');
  }
}

export function checkExe(file, drives) {
  validatePath(file, drives);
  let current = file.slice(0, 3);
  for (const part of file.slice(3).split('\\')) {
    current = path.join(current, part);
    if (lstatSync(current).isSymbolicLink()) throw Error('Links or junctions are not supported.');
  }
  if (realpathSync.native(file).toLowerCase() !== file.toLowerCase() || !statSync(file).isFile()) {
    throw Error('The program must be a regular local file.');
  }
  // Fail early on renamed text and non-Windows files.
  const fd = openSync(file, 'r');
  try {
    const b = Buffer.alloc(64);
    if (readSync(fd, b, 0, 64, 0) !== 64 || b.readUInt16LE(0) !== 0x5a4d ||
        readSync(fd, b, 0, 4, b.readUInt32LE(60)) !== 4 || b.readUInt32LE(0) !== 0x4550) {
      throw Error('Invalid Windows executable.');
    }
  } finally { closeSync(fd); }
  return file;
}

export function windowsApps(overrides) {
  if (process.platform !== 'win32') throw Error('App launching requires Windows.');
  const win = process.env.SystemRoot;
  // This command is constant. No JSON data, application name or HTTP value is interpolated.
  const inventory = [
    '[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)',
    '$ErrorActionPreference = "Stop"',
    '$drives = @([IO.DriveInfo]::GetDrives() | Where-Object DriveType -eq Fixed | ForEach-Object Name)',
    '$apps = @(Get-StartApps | Select-Object Name,AppID)',
    '@{ drives=$drives; apps=$apps } | ConvertTo-Json -Depth 4 -Compress',
  ].join('; ');
  const output = execFileSync(path.join(win, 'System32/WindowsPowerShell/v1.0/powershell.exe'),
    ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', inventory],
    { windowsHide: true, timeout: 20000, maxBuffer: 4 * 1024 * 1024, encoding: 'utf8' });
  const { drives, apps } = JSON.parse(output.replace(/^\uFEFF/, ''));
  const check = file => checkExe(file, drives);
  const targets = resolveApps(apps, overrides, check);
  const launch = async target => {
    const exe = target.exe ? check(target.exe) : path.join(win, 'explorer.exe');
    const args = target.exe ? [] : ['shell:AppsFolder\\' + target.appId];
    await new Promise((resolve, reject) => {
      const p = spawn(exe, args, { shell: false, cwd: path.dirname(exe), detached: true, stdio: 'ignore' });
      p.once('error', reject);
      p.once('spawn', () => { p.unref(); resolve(); });
    });
  };
  return { targets, launch };
}
