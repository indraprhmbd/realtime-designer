// Your Jev key. You paste it once on the app's own page; the app checks it with Jev and saves it in
// a file (in Docker that is /data/jev_key, which survives restarts and updates). Setting JEV_KEY in
// the environment still works too. The key is never sent back to the page.
import fs from 'node:fs';
import path from 'node:path';

const JEV_URL = process.env.JEV_URL || 'https://api.typesafe.ai/v1/systemone';
const PLACEHOLDER = 'PASTE_YOUR_JEV_KEY_HERE';

export function createKeyStore(root) {
  const file = path.resolve(root, process.env.JEV_KEY_FILE || '.secrets/jev_key');
  let key = '';
  try { key = fs.readFileSync(file, 'utf8').trim(); } catch {}
  const env = (process.env.JEV_KEY || '').trim();
  if (!key && env !== PLACEHOLDER) key = env;

  return {
    get: () => key,
    has: () => !!key,
    /** Checks the key with Jev, then saves it. Returns { ok } or { ok: false, error }. */
    async set(input) {
      const k = String(input || '').trim();
      if (!/^[\x21-\x7e]{8,400}$/.test(k)) return { ok: false, error: 'That does not look like a Jev key. Copy it again and paste the whole thing.' };
      const check = await test(k);
      if (!check.ok) return check;
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, k + '\n', { mode: 0o600 });
      key = k;
      return { ok: true };
    },
  };
}

// One tiny question (a fraction of a cent) to see whether Jev accepts the key.
async function test(k) {
  try {
    const r = await fetch(JEV_URL, {
      method: 'POST',
      headers: { authorization: 'Bearer ' + k, 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.JEV_MODEL || 'jev-latest', state: { text: 'hello' }, questions: { ok: { type: 'noul', instructions: 'Is text a greeting?' } } }),
      signal: AbortSignal.timeout(20000),
    });
    if (r.status === 401 || r.status === 403) return { ok: false, error: 'Jev did not accept this key. Check that you copied the whole key, then paste it again.' };
    return { ok: true }; // other answers (busy, out of credit) still mean the key itself is real
  } catch {
    return { ok: true }; // Jev unreachable right now: keep the key rather than block the app
  }
}

/** Handles GET and POST /api/jev-key. Returns true when it answered the request. */
export async function keyRoute(keys, req, res, url, readText) {
  if (url.pathname !== '/api/jev-key') return false;
  const send = (code, data) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(data)); };
  if (req.method === 'GET') { send(200, { set: keys.has() }); return true; }
  if (req.method === 'POST') {
    let b = {};
    try { b = JSON.parse((await readText(req)) || '{}'); } catch {}
    const r = await keys.set(b.key);
    send(r.ok ? 200 : 400, r);
    return true;
  }
  send(405, { error: 'Use GET or POST.' });
  return true;
}
