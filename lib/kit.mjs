// Server kit for Realtime Designer (Node 22, no npm packages).
// Usage:
//   import { createApp } from './lib/kit.mjs';
//   const app = createApp({ name: 'demo', publicDir: new URL('./public/', import.meta.url) });
//   app.post('/api/analyze', async ({ body, jev, ip }) => { const r = await jev({ state, questions }); return { ... , _jev: r.debug }; });
//   app.start(4112);
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import crypto from 'node:crypto';
import { createKeyStore, keyRoute } from './jev-key.mjs';
const SHARED_UI = fileURLToPath(new URL('../ui/', import.meta.url));
const ROOT = fileURLToPath(new URL('../', import.meta.url));

// ---- Jev, called directly (no gateway): key, retries, a small answer cache and a daily spending cap ----
const JEV_URL = process.env.JEV_URL || 'https://api.typesafe.ai/v1/systemone';
const JEV_MODEL = process.env.JEV_MODEL || 'jev-latest';
const keys = createKeyStore(ROOT); // pasted on the app's page, see lib/jev-key.mjs
const smallBody = (req) => new Promise((ok, no) => { let s = ''; req.on('data', (d) => { s += d; if (s.length > 8192) { no(new Error('too large')); req.destroy(); } }); req.on('end', () => ok(s)); req.on('error', no); });
const PRICE_PER_TOKEN = 0.042 / 1e6;
const DAILY_USD = +(process.env.DAILY_USD || 2);          // stops answering for the day after this much Jev spend
const PASSWORD = process.env.APP_PASSWORD || '';
let spend = { day: '', usd: 0 };
const jevCache = new Map();
async function upstream(payload) {
  let last;
  for (let i = 0; i < 3; i++) {
    if (i) await new Promise((r) => setTimeout(r, 350 * 2 ** i));
    const t0 = performance.now();
    try {
      const r = await fetch(JEV_URL, { method: 'POST', headers: { authorization: 'Bearer ' + keys.get(), 'content-type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(25000) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) return { j, ms: performance.now() - t0 };
      last = Object.assign(new Error(`Jev ${r.status}`), { status: r.status });
      if (r.status !== 429 && r.status < 500) break;
    } catch (e) { last = e; }
  }
  throw last;
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.csv': 'text/csv; charset=utf-8',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.webm': 'video/webm', '.mp4': 'video/mp4',
};

export class HttpError extends Error { constructor(status, message, code) { super(message); this.status = status; this.code = code || 'error'; } }

export function clientIp(req) {
  const xf = process.env.TRUST_PROXY ? req.headers['x-forwarded-for'] : '';
  if (xf) return String(xf).split(',')[0].trim();
  return req.socket.remoteAddress || '';
}

// Simple per-key limiter (token bucket), for the app's own routes.
const buckets = new Map();
export function rateLimit(key, perMinute, burst = Math.max(5, Math.ceil(perMinute / 4))) {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b) { b = { t: burst, at: now }; buckets.set(key, b); }
  b.t = Math.min(burst, b.t + ((now - b.at) / 60000) * perMinute);
  b.at = now;
  if (b.t < 1) return false;
  b.t -= 1;
  return true;
}
setInterval(() => { const cut = Date.now() - 900000; for (const [k, b] of buckets) if (b.at < cut) buckets.delete(k); }, 120000).unref();

// JEV_DEBUG_FULL=1 (local runs only, to capture examples for diagrams) returns the full state and answers
const DEBUG_FULL = !!process.env.JEV_DEBUG_FULL;
function trimForDebug(v, max = 6000) {
  const s = JSON.stringify(v);
  if (DEBUG_FULL || s.length <= max) return v;
  return { _truncated: true, preview: s.slice(0, max) + '…' };
}

// One Jev call. Returns { answers, latency_ms, cost, usage, model, cached, debug } like the old gateway did.
export async function callJev({ app, state, questions, ip = '', cache = false, model }) {
  const t0 = performance.now();
  const d = new Date().toISOString().slice(0, 10);
  if (spend.day !== d) spend = { day: d, usd: 0 };
  const payload = { model: JEV_MODEL, state, questions };
  const ck = cache ? crypto.createHash('sha1').update(JSON.stringify(payload)).digest('hex') : null;
  let j, ms = 0, cost = 0, cached = false;
  if (ck && jevCache.has(ck)) { j = jevCache.get(ck); cached = true; }
  else {
    if (spend.usd >= DAILY_USD) throw new HttpError(429, 'Today\'s Jev budget for this app is used up. Come back tomorrow.', 'budget_exhausted');
    try { ({ j, ms } = await upstream(payload)); }
    catch (e) {
      const code = e.status === 402 ? 'no_credits' : e.status === 429 ? 'upstream_busy' : 'upstream_error';
      throw new HttpError(e.status === 429 ? 429 : 502, code === 'no_credits' ? 'The Jev key has no credit left.' : code === 'upstream_busy' ? 'Jev is busy right now. Try again in a few seconds.' : 'Jev didn\'t answer this time. Try again.', code);
    }
    cost = +(j.usage?.cost ?? ((j.usage?.input_tokens || 0) * PRICE_PER_TOKEN));
    spend.usd += cost;
    if (ck) { jevCache.set(ck, j); if (jevCache.size > 500) jevCache.delete(jevCache.keys().next().value); }
  }
  const out = { answers: j.answers, latency_ms: Math.round(ms), total_ms: Math.round(performance.now() - t0), cost, usage: j.usage, model: j.model, cached };
  out.debug = { request: { model: j.model, state: trimForDebug(state), questions: trimForDebug(questions, 9000) }, response: { answers: trimForDebug(j.answers, 9000), usage: j.usage }, latency_ms: out.latency_ms, cost, cached, n_questions: Object.keys(questions).length };
  return out;
}

// optional password for the whole app (APP_PASSWORD), checked with HTTP basic auth
function authed(req) {
  if (!PASSWORD) return true;
  const p = Buffer.from(String(req.headers.authorization || '').split(' ')[1] || '', 'base64').toString().split(':').slice(1).join(':');
  return p.length === PASSWORD.length && crypto.timingSafeEqual(Buffer.from(p), Buffer.from(PASSWORD));
}

export function createApp({ name, publicDir, maxBody = 300_000 }) {
  const routes = { GET: [], POST: [], PUT: [], DELETE: [] };
  const pub = publicDir ? fileURLToPath(publicDir) : null;

  const add = (method) => (pattern, handler, opts = {}) => routes[method].push({ pattern, handler, opts });

  function match(method, pathname) {
    for (const r of routes[method] || []) {
      if (typeof r.pattern === 'string') {
        if (r.pattern === pathname) return { r, params: {} };
        if (r.pattern.includes(':')) {
          const pp = r.pattern.split('/'), sp = pathname.split('/');
          if (pp.length !== sp.length) continue;
          const params = {}; let ok = true;
          for (let i = 0; i < pp.length; i++) {
            if (pp[i].startsWith(':')) params[pp[i].slice(1)] = decodeURIComponent(sp[i]);
            else if (pp[i] !== sp[i]) { ok = false; break; }
          }
          if (ok) return { r, params };
        }
      } else if (r.pattern instanceof RegExp) {
        const m = pathname.match(r.pattern); if (m) return { r, params: m.groups || {} };
      }
    }
    return null;
  }

  function readBody(req, res) {
    return new Promise((resolve, reject) => {
      let size = 0, tooLarge = false; const chunks = [];
      req.on('data', c => {
        if (tooLarge) return; // already overflowed: the rest is discarded without storing
        size += c.length;
        if (size <= maxBody) { chunks.push(c); return; }
        // answers 413 BEFORE closing: with an immediate req.destroy() the client only saw a cut connection
        tooLarge = true; chunks.length = 0;
        if (res && !res.headersSent) { res.setHeader('Connection', 'close'); res.once('finish', () => req.destroy()); }
        reject(new HttpError(413, 'Content too large'));
      });
      req.on('end', () => {
        if (tooLarge) return;
        const raw = Buffer.concat(chunks).toString('utf8');
        if (!raw) return resolve({});
        try { resolve(JSON.parse(raw)); } catch { reject(new HttpError(400, 'Invalid JSON')); }
      });
      req.on('error', reject);
    });
  }

  function sendJson(res, status, obj) {
    if (res.headersSent) return;
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(obj));
  }

  function serveFile(res, file, req) {
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found'); }
      const ext = path.extname(file).toLowerCase();
      // HTML, JS, CSS and JSON are revalidated on every visit (ETag): publishing an app never leaves a stale file in the browser
      const revalidate = ['.html', '.js', '.mjs', '.css', '.json'].includes(ext);
      const etag = `W/"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
      if (req.headers['if-none-match'] === etag) { res.writeHead(304, { ETag: etag, 'Cache-Control': revalidate ? 'no-cache' : 'public, max-age=300' }); return res.end(); }
      const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': st.size, ETag: etag, 'Cache-Control': revalidate ? 'no-cache' : 'public, max-age=300' };
      res.writeHead(200, headers);
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(file).pipe(res);
    });
  }

  function safeJoin(base, p) {
    const full = path.normalize(path.join(base, p));
    if (!full.startsWith(path.normalize(base))) return null;
    return full;
  }

  // SSE: returns { send(event, data), close(), closed }
  function sse(req, res) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write(': ok\n\n');
    const ch = { closed: false };
    const hb = setInterval(() => { if (!ch.closed) res.write(': hb\n\n'); }, 15000);
    ch.send = (event, data) => { if (ch.closed) return; res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); };
    ch.close = () => { if (ch.closed) return; ch.closed = true; clearInterval(hb); try { res.end(); } catch {} };
    req.on('close', () => { ch.closed = true; clearInterval(hb); ch.onclose && ch.onclose(); });
    return ch;
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); }
    catch { return sendJson(res, 400, { ok: false, error: 'Invalid address', code: 'bad_request' }); } // malformed %
    const ip = clientIp(req);
    if (!authed(req)) { res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Realtime Designer"' }); return res.end('Password required'); }
    try {
      if (await keyRoute(keys, req, res, url, smallBody)) return;
      if (pathname === '/healthz') return sendJson(res, 200, { ok: true, app: name });
      const m = match(req.method, pathname);
      if (m) {
        const ctx = {
          req, res, url, params: m.params, query: Object.fromEntries(url.searchParams), ip,
          body: ['POST', 'PUT', 'DELETE'].includes(req.method) ? await readBody(req, res) : undefined,
          jev: (o) => callJev({ app: name, ip, ...o }),
          sse: () => sse(req, res),
        };
        if (m.r.opts.rate && !rateLimit(`${name}:${pathname}:${ip}`, m.r.opts.rate)) throw new HttpError(429, 'Easy! Too many requests in a row. Try again in a few seconds.', 'rate_limited');
        const out = await m.r.handler(ctx);
        if (out === undefined || res.headersSent || res.writableEnded) return;
        return sendJson(res, 200, out);
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 404, { ok: false, error: 'route not found' });
      // which app is this (the “Architecture” button in jev-kit.js uses it when the hostname does not tell — e.g. localhost)
      if (pathname === '/_jev/app.json') return sendJson(res, 200, { ok: true, app: name });
      if (pathname.startsWith('/_jev/')) {
        const f = safeJoin(SHARED_UI, pathname.slice(6));
        return f ? serveFile(res, f, req) : sendJson(res, 400, { ok: false });
      }
      if (pub) {
        let f = safeJoin(pub, pathname === '/' ? 'index.html' : pathname);
        if (f && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
        if (f && fs.existsSync(f)) return serveFile(res, f, req);
        // SPA fallback: extensionless routes fall through to index.html
        if (!path.extname(pathname)) return serveFile(res, path.join(pub, 'index.html'), req);
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found');
    } catch (e) {
      const status = e.status || 500;
      if (status >= 500) console.error(`[${name}]`, e);
      sendJson(res, status, { ok: false, error: e.message || 'error', code: e.code || 'error' });
    }
  });
  server.keepAliveTimeout = 65000;

  return {
    server,
    get: add('GET'), post: add('POST'), put: add('PUT'), delete: add('DELETE'),
    start(port = +(process.env.PORT || 3000)) {
      server.listen(port, process.env.HOST || '127.0.0.1', () => console.log(`Realtime Designer on http://localhost:${port}`));
      process.on('unhandledRejection', e => console.error(`[${name}] unhandledRejection`, e));
      process.on('uncaughtException', e => console.error(`[${name}] uncaughtException`, e));
      return server;
    },
    jev: (o) => callJev({ app: name, ip: 'server:' + name, ...o }),
  };
}

// Small utilities several apps use
export const sleep = (ms) => new Promise(r => setTimeout(r, ms));
export function top(probabilities) {
  return Object.entries(probabilities || {}).sort((a, b) => b[1] - a[1]);
}
export function chunk(arr, n) { const out = []; for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; }
export async function pool(items, concurrency, fn) {
  const results = new Array(items.length); let i = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (i < items.length) { const idx = i++; results[idx] = await fn(items[idx], idx); }
  });
  await Promise.all(workers);
  return results;
}
