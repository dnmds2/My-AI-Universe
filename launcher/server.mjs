// SPDX-License-Identifier: MIT
import { createServer } from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';
import { ids } from './apps.mjs';

export const port = 47839;
export const endpoint = 'http://127.0.0.1:' + port;

// Lively's WebView2 virtual host uses the first eight bytes of a directory digest.
// This digest identifies a host only. The separate 256-bit random key authenticates requests.
export function originsFor(directory) {
  const digest = createHash('sha1').update(directory, 'utf8').digest('hex').slice(0, 16);
  return new Set(['null', 'https://' + digest + '.localhost']);
}

export function bridge({ token, origins, route, launch, current = () => true }) {
  if (!/^[a-f0-9]{64}$/.test(token)) throw Error('The pairing key is invalid.');
  const expected = Buffer.from(token, 'ascii');
  let busy = false;
  let next = 0;
  const recent = [];
  const server = createServer({ maxHeaderSize: 4096, headersTimeout: 5000, requestTimeout: 5000 }, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Connection', 'close');
    const reply = code => { res.writeHead(code); res.end(); };
    const { host, origin } = req.headers;
    if (req.socket.remoteAddress !== '127.0.0.1' || host !== '127.0.0.1:' + req.socket.localPort) return reply(403);
    if (req.method === 'GET' && req.url === '/health' && !origin) return reply(204);
    if (!origin || !origins.has(origin)) return reply(403);
    const matches = /^\/launch\/([a-z][a-z0-9-]{0,31})$/.exec(req.url);
    if (!matches || !ids.has(matches[1])) return reply(404);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Origin', origin);
    if (req.method === 'OPTIONS') {
      if (req.headers['access-control-request-method'] !== 'POST'
        || req.headers['access-control-request-headers']?.trim().toLowerCase() !== 'x-wallpaper-key') return reply(403);
      res.setHeader('Access-Control-Allow-Methods', 'POST');
      res.setHeader('Access-Control-Allow-Headers', 'X-Wallpaper-Key');
      return reply(204);
    }
    if (req.method !== 'POST') return reply(405);
    const key = req.headers['x-wallpaper-key'];
    if (!key || !/^[a-f0-9]{64}$/.test(key) || !timingSafeEqual(expected, Buffer.from(key, 'ascii'))) return reply(401);
    if (req.headers['transfer-encoding'] || Number(req.headers['content-length'] ?? 0) !== 0) return reply(400);
    const now = Date.now();
    while (recent.length && now - recent[0] > 15000) recent.shift();
    if (busy || now < next || recent.length >= 10) return reply(429);
    busy = true;
    next = now + 600;
    recent.push(now);
    try {
      if (!current()) return reply(401);
      const { status, target } = await route(matches[1]);
      if (!target) return reply(status);
      if (res.destroyed || !current()) return reply(401);
      await launch(target);
      return reply(status);
    } catch {
      return reply(502);
    } finally { busy = false; }
  });
  server.maxConnections = 12;
  return server;
}
