// Realtime Designer — the person talks about their business and 5 pieces (site, brand identity, 3 Instagram carousels,
// marketing email with signature, and display ads) assemble AT THE SAME TIME, changing while they speak. On every speech
// pause the transcript comes here and we fire 6 PARALLEL Jev calls (one per group, 89 typed questions in total).
// Each group comes back over SSE as soon as Jev answers, so the matching panel lights up right away.
// Extra (button): the local model rewrites the copy from the speech + Jev's decisions, in streaming.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp, HttpError } from './lib/kit.mjs';
import { streamLocal, localReady, localInfo } from './lib/llm.mjs';
import { QUESTIONS, GROUPS, TOTAL, PER_GROUP, META, state, ROUTE, ROUTE_CONTEXT, TARGETS, commandQuestions, commandState } from './public/lib/questions.mjs';
import crypto from 'node:crypto';
import { buildPrompt, TOKEN_LIMIT } from './public/lib/writer.mjs';
import { ADJUSTMENT_QUESTIONS, ADJUSTMENT_IDS, interpretAdjustments, commandMode, readBrand } from './public/lib/adjustments.mjs';
import { PALETTES } from './public/lib/library.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR || path.join(DIR, 'data-runtime');
fs.mkdirSync(DATA_DIR, { recursive: true });
const EXAMPLES = JSON.parse(fs.readFileSync(path.join(DIR, 'data', 'examples.json'), 'utf8'));
const EXAMPLE_IDS = new Set(EXAMPLES.map((e) => e.id));

const LIMITS = { text_min: 3, text_max: 3000, jev_max: 1500, per_session: +(process.env.MAX_UPDATES_PER_SESSION || 260) };

// ---------- global statistics (counters only) ----------
const STATS = path.join(DATA_DIR, 'stats.json');
let stats = { updates: 0, decisions: 0, ai_texts: 0 };
try { stats = { ...stats, ...JSON.parse(fs.readFileSync(STATS, 'utf8')) }; } catch {}
let dirty = false;
setInterval(() => { if (dirty) { dirty = false; fs.writeFile(STATS, JSON.stringify(stats), () => {}); } }, 3000).unref();

// ---------- economics: simulated speeches (examples) go live up to a per-IP/hour quota; after that the gateway ----------
// reuses the identical cached answer. Microphone and typed text are always live.
const SIM_LIVE_PER_IP_HOUR = +(process.env.SIM_LIVE_PER_IP_HOUR || 120);
const simQuota = new Map();
function simLive(ip) {
  const now = Date.now();
  let b = simQuota.get(ip);
  if (!b || now - b.at > 3600e3) { b = { n: 0, at: now }; simQuota.set(ip, b); }
  if (b.n >= SIM_LIVE_PER_IP_HOUR) return false;
  b.n++;
  return true;
}
setInterval(() => { const cut = Date.now() - 3600e3; for (const [k, b] of simQuota) if (b.at < cut) simQuota.delete(k); }, 600e3).unref();

const clean = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

const app = createApp({ name: 'studio', publicDir: new URL('./public/', import.meta.url), maxBody: 400_000 });

app.get('/api/config', async () => ({
  ok: true, examples: EXAMPLES, total: TOTAL, per_group: PER_GROUP, groups: GROUPS, limits: LIMITS,
  local: { ...localInfo(), max_tokens: TOKEN_LIMIT, enabled: !!process.env.LOCAL_LLM_URL }, stats,
}));
app.get('/api/stats', () => ({ ok: true, ...stats }));
app.get('/api/local', async () => ({ ok: true, ready: await localReady(), ...localInfo() }));

// ---------- Jev decisions: 6 calls in parallel, each group comes back over SSE as soon as it is ready ----------
app.post('/api/decide', async ({ body, jev, ip, sse }) => {
  const text = clean(body && body.text, LIMITS.text_max + 1);
  if (text.length < LIMITS.text_min) throw new HttpError(400, 'Talk or type a little about your business.');
  if (text.length > LIMITS.text_max) throw new HttpError(400, `Too long text (maximum ${LIMITS.text_max} characters).`);
  const forJev = text.length > LIMITS.jev_max ? '…' + text.slice(-LIMITS.jev_max) : text;
  const example = EXAMPLE_IDS.has(String(body.example || ''));
  const cache = example ? !simLive(ip) : false;
  const st = state(forJev);
  const seq = Number.isFinite(+body.seq) ? +body.seq : 0;
  // router: once something is built, Jev says whether the latest utterance describes the business or asks to change a piece (in parallel)
  const last = clean(body && body.last, 400);
  const withRoute = !!(body && body.route) && last.length >= 3;

  const ch = sse();
  const t0 = performance.now();
  let n = 0, cost = 0, errors = 0, maxLat = 0, cachedCount = 0;
  const route = withRoute ? (async () => {
    try {
      const r = await jev({ state: { context: ROUTE_CONTEXT, last_speech: last }, questions: ROUTE, cache });
      const a = r.answers, pr = (q) => (a[q] && a[q].probabilities && a[q].probabilities[a[q].choice]) || 0;
      cost += r.cost || 0;
      ch.send('route', { seq, last, type: a.type.choice, p_type: pr('type'), target: a.target.choice, p_target: pr('target'), latency_ms: r.latency_ms, cost: r.cost, _jev: r.debug });
    } catch (e) { ch.send('route', { seq, last, error: true, message: e.message }); }
  })() : null;
  await Promise.all([route, ...GROUPS.map(async (g) => {
    try {
      const r = await jev({ state: st, questions: QUESTIONS[g.id], cache });
      const nq = PER_GROUP[g.id];
      n += nq; cost += r.cost || 0; if (r.cached) cachedCount++;
      if (!r.cached) maxLat = Math.max(maxLat, r.latency_ms || 0);
      ch.send('group', { seq, group: g.id, n: nq, answers: r.answers, latency_ms: r.latency_ms, cost: r.cost, cached: r.cached, t: Math.round(performance.now() - t0), _jev: r.debug });
    } catch (e) {
      errors++;
      ch.send('failure', { seq, group: g.id, code: e.code || 'error', status: e.status || 500, message: e.message || 'Jev Failed' });
    }
  })]);
  ch.send('end', { seq, n, cost, errors, cached_count: cachedCount, max_latency: maxLat, ms: Math.round(performance.now() - t0) });
  ch.close();
  if (n) { stats.updates++; stats.decisions += n; dirty = true; }
  return undefined;
}, { rate: 70 });

// ---------- local model: rewrites the copy from the speech + Jev's decisions (streaming) ----------
const generating = new Set();
app.post('/api/write', async ({ body, ip, sse }) => {
  const text = clean(body && body.text, LIMITS.text_max);
  if (text.length < LIMITS.text_min) throw new HttpError(400, 'Talk about your business first — the local AI writes from your speech.');
  const d = body && typeof body.decisions === 'object' && body.decisions ? body.decisions : {};
  if (generating.has(ip)) throw new HttpError(429, 'I\'m already writing your texts — wait for it to end.', 'llm_one_at_a_time');
  if (!(await localReady())) throw new HttpError(503, 'The local template is now loading (takes a few minutes after restarting the server). Meanwhile, the texts come from the library chosen by Jev.', 'llm_down');
  const info = localInfo();
  if (info.running && info.waiting >= +(process.env.LOCAL_LLM_MAX_QUEUE || 8)) throw new HttpError(429, 'The local model queue is full now. Try again in a few seconds.', 'llm_busy');

  const messages = buildPrompt(text, d);
  generating.add(ip);
  const ch = sse();
  const ctrl = new AbortController();
  ch.onclose = () => ctrl.abort();
  ch.send('start', { model: info.label, queue: info.running ? info.waiting + 1 : 0 });
  let batch = '', lastAt = 0, tokenCount = 0;
  const t0 = performance.now();
  try {
    const r = await streamLocal({
      messages, max_tokens: TOKEN_LIMIT, temperature: 0.7, top_p: 0.9, signal: ctrl.signal,
      onQueued: (pos) => ch.send('queue', { position: pos }),
      onToken: (delta) => {
        batch += delta; tokenCount++;
        const now = performance.now();
        if (now - lastAt > 45) { ch.send('token', { text: batch, count: tokenCount }); batch = ''; lastAt = now; }
      },
    });
    if (batch) ch.send('token', { text: batch, count: tokenCount });
    ch.send('end', { ms: r.ms, first_token_ms: r.first_token_ms, tokens: r.tokens, tok_s: r.tok_s, model: r.model, cost: 0 });
    stats.ai_texts++; dirty = true;
  } catch (e) {
    if (!ctrl.signal.aborted) ch.send('error', { code: e.code || 'llm_error', message: e.message || 'The local model failed.', ms: Math.round(performance.now() - t0) });
  } finally {
    generating.delete(ip);
    ch.close();
  }
  return undefined;
}, { rate: 8 });

// ---------- router for one finished sentence: describe the business or ask to change a piece? ----------
app.post('/api/route', async ({ body, jev, ip }) => {
  const last = clean(body && body.last, 400);
  if (last.length < 3) throw new HttpError(400, 'The sentence is too short.');
  const example = EXAMPLE_IDS.has(String((body && body.example) || ''));
  const r = await jev({ state: { context: ROUTE_CONTEXT, last_speech: last }, questions: ROUTE, cache: example ? !simLive(ip) : false });
  const a = r.answers, pr = (q) => (a[q] && a[q].probabilities && a[q].probabilities[a[q].choice]) || 0;
  return { ok: true, last, type: a.type.choice, p_type: pr('type'), target: a.target.choice, p_target: pr('target'), latency_ms: r.latency_ms, cost: r.cost, _jev: r.debug };
}, { rate: 90 });

// today's palette for resolving "brand color": the one the client sends in `brand.colors`; otherwise, the current choice (current.palette)
function brandForBody(body) {
  const b = readBrand(body && body.brand);
  if (b) return b;
  const pal = body && body.current && typeof body.current === 'object' ? String(body.current.palette || '') : '';
  const p = pal && PALETTES.find((x) => x.id === pal || x.label === pal);
  return p ? readBrand({ colors: p.colors }) : null;
}

// ---------- command by voice or typed: (route, if missing) + new choices for the requested piece + free adjustments ----------
// In one single call go the piece questions (with "keep") and the adjustment questions (adj_*: background, gradient, uppercase, size…).
// The usual response gains `mode` ('library' | 'adjustment' | 'both' | 'none') and `adjustments` (always an array).
// `answers` stays only the piece questions' answers (null when the target has none): apply them with mode library or both.
app.post('/api/command', async ({ body, jev }) => {
  const command = clean(body && body.command, 400);
  if (command.length < 3) throw new HttpError(400, 'Say or enter what you want to change (e.g. “change the logo to become like a stamp”).');
  const description = clean(body && body.description, LIMITS.jev_max);
  let type = String((body && body.type) || ''), target = String((body && body.target) || '');
  const t0 = performance.now();
  let cost = 0, routeDebug = null, pType = null, pTarget = null;
  if (!ROUTE.type.criteria[type] || !ROUTE.target.criteria[target]) {
    const r = await jev({ state: { context: ROUTE_CONTEXT, last_speech: command }, questions: ROUTE });
    const a = r.answers, pr = (q) => (a[q] && a[q].probabilities && a[q].probabilities[a[q].choice]) || 0;
    type = a.type.choice; target = a.target.choice; pType = pr('type'); pTarget = pr('target'); cost += r.cost || 0; routeDebug = r.debug;
  }
  const current = {};
  const received = body && typeof body.current === 'object' && body.current ? body.current : {};
  for (const q of TARGETS[target] || []) if (received[q] != null) current[q] = clean(received[q], 80);
  let answers = null, debug = null, lat = null, mode = 'none', adjustments = [], adjustmentAnswers = null;
  if (type === 'edit_command') {
    // target all, none or outside TARGETS: only the adjustment questions go (and the piece ones, when they exist)
    const pieceQuestions = TARGETS[target] ? commandQuestions(target, current) : {};
    const r = await jev({ state: commandState(description, command, current), questions: { ...pieceQuestions, ...ADJUSTMENT_QUESTIONS } });
    const a = r.answers || {};
    const pieceIds = Object.keys(pieceQuestions).filter((q) => a[q]);
    answers = pieceIds.length ? Object.fromEntries(pieceIds.map((q) => [q, a[q]])) : null;
    adjustmentAnswers = Object.fromEntries(ADJUSTMENT_IDS.filter((q) => a[q]).map((q) => [q, a[q]]));
    adjustments = interpretAdjustments(adjustmentAnswers, command, target, brandForBody(body));
    mode = commandMode({ type, answers: adjustmentAnswers, adjustments, hasLibrary: !!TARGETS[target] || target === 'all' });
    debug = r.debug; lat = r.latency_ms; cost += r.cost || 0;
    stats.decisions += Object.keys(a).length; dirty = true;
  }
  return { ok: true, type, target, p_type: pType, p_target: pTarget, answers, mode, adjustments, adjustment_answers: adjustmentAnswers, latency_ms: lat, cost, ms: Math.round(performance.now() - t0), _jev: [routeDebug, debug].filter(Boolean) };
}, { rate: 40 });

// ---------- projects and versions: each state becomes a "recipe" (decisions + locks + texts) that redraws everything ----------
const PROJECTS = path.join(DATA_DIR, 'projects');
fs.mkdirSync(PROJECTS, { recursive: true });
const MAX_VERSIONS = 300, MAX_PROJECTS = 200;
const validId = (s) => /^[a-z0-9]{10}$/.test(String(s || ''));
const newId = () => crypto.randomBytes(8).toString('base64url').toLowerCase().replace(/[^a-z0-9]/g, '').padEnd(10, '0').slice(0, 10);
const indexFile = (id) => path.join(PROJECTS, `${id}.json`);
function readIndex(id) {
  if (!validId(id)) throw new HttpError(404, 'Project not found.');
  try { return JSON.parse(fs.readFileSync(indexFile(id), 'utf8')); } catch { throw new HttpError(404, 'Project not found.'); }
}
function writeAtomic(file, obj) { const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(obj)); fs.renameSync(tmp, file); }
function prune() {
  const ids = fs.readdirSync(PROJECTS).filter((f) => /^[a-z0-9]{10}\.json$/.test(f)).map((f) => f.slice(0, 10));
  if (ids.length <= MAX_PROJECTS) return;
  const old = ids.map((id) => { try { return [id, fs.statSync(indexFile(id)).mtimeMs]; } catch { return [id, 0]; } }).sort((a, b) => a[1] - b[1]).slice(0, ids.length - MAX_PROJECTS);
  for (const [id] of old) { fs.rmSync(indexFile(id), { force: true }); fs.rmSync(path.join(PROJECTS, id), { recursive: true, force: true }); }
}
app.post('/api/projects', ({ body }) => {
  const id = newId(), now = Date.now();
  const idx = { id, name: clean(body && body.name, 40), created: now, updated: now, versions: [] };
  fs.mkdirSync(path.join(PROJECTS, id), { recursive: true });
  writeAtomic(indexFile(id), idx);
  prune();
  return { ok: true, id };
}, { rate: 30 });
app.get('/api/projects', () => {
  const list = [];
  for (const f of fs.readdirSync(PROJECTS)) {
    if (!/^[a-z0-9]{10}\.json$/.test(f)) continue;
    try {
      const i = JSON.parse(fs.readFileSync(path.join(PROJECTS, f), 'utf8'));
      if (!i.versions.length) continue;
      const u = i.versions[i.versions.length - 1];
      list.push({ id: i.id, name: i.name, updated: i.updated, n: i.versions.length, latest: u.id, colors: u.summary && u.summary.colors, segment: u.summary && u.summary.segment });
    } catch { /* corrupted index: ignore */ }
  }
  list.sort((a, b) => b.updated - a.updated);
  return { ok: true, projects: list.slice(0, 40) };
});
app.get('/api/projects/:id', ({ params }) => ({ ok: true, project: readIndex(params.id) }));
app.post('/api/projects/:id/versions', ({ params, body }) => {
  const idx = readIndex(params.id);
  const recipe = body && body.recipe;
  if (!recipe || typeof recipe !== 'object' || !recipe.R) throw new HttpError(400, 'Version data is missing.');
  const j = JSON.stringify(recipe);
  if (j.length > 300_000) throw new HttpError(413, 'It\'s too big a version.');
  // logo thumbnail: simple SVG only (no script, foreignObject, events or external links); everything else is dropped
  const svg = typeof body.logo_svg === 'string' ? body.logo_svg : '';
  const logo = svg.startsWith('<svg') && svg.length < 40_000 && !/<script|<foreignObject|<iframe|<use\b|\son[a-z]+\s*=|javascript:|href\s*=\s*["'](?!#)/i.test(svg) ? svg : '';
  const n = (idx.versions.length ? idx.versions[idx.versions.length - 1].n : 0) + 1;
  const vid = 'v' + String(n).padStart(4, '0');
  const sel = {};
  for (const [q, v] of Object.entries((body && body.sel) || {})) if (META[q] && (typeof v === 'string' || typeof v === 'number')) sel[q] = typeof v === 'string' ? v.slice(0, 40) : v;
  const summary = body && typeof body.summary === 'object' && body.summary ? JSON.parse(JSON.stringify(body.summary, (k, v) => (typeof v === 'string' ? v.slice(0, 120) : v))) : {};
  const meta = { id: vid, n, t: Date.now(), reason: clean(body && body.reason, 20), label: clean(body && body.label, 140), target: clean(body && body.target, 12), sel, summary, logo: !!logo };
  fs.mkdirSync(path.join(PROJECTS, idx.id), { recursive: true });
  writeAtomic(path.join(PROJECTS, idx.id, `${vid}.json`), recipe);
  if (logo) fs.writeFileSync(path.join(PROJECTS, idx.id, `${vid}.svg`), logo);
  idx.versions.push(meta);
  if (idx.versions.length > MAX_VERSIONS) {
    for (const v of idx.versions.splice(0, idx.versions.length - MAX_VERSIONS)) { fs.rmSync(path.join(PROJECTS, idx.id, `${v.id}.json`), { force: true }); fs.rmSync(path.join(PROJECTS, idx.id, `${v.id}.svg`), { force: true }); }
  }
  if (summary.name) idx.name = String(summary.name).slice(0, 40);
  idx.updated = meta.t;
  writeAtomic(indexFile(idx.id), idx);
  return { ok: true, version: meta };
}, { rate: 120 });
app.get('/api/projects/:id/versions/:vid', ({ params }) => {
  const idx = readIndex(params.id);
  if (!idx.versions.some((v) => v.id === params.vid)) throw new HttpError(404, 'Version not found.');
  return { ok: true, recipe: JSON.parse(fs.readFileSync(path.join(PROJECTS, idx.id, `${params.vid}.json`), 'utf8')) };
});
app.get('/api/projects/:id/versions/:vid/logo', ({ params, res }) => {
  const idx = readIndex(params.id);
  const v = idx.versions.find((x) => x.id === params.vid);
  const file = v && path.join(PROJECTS, idx.id, `${v.id}.svg`);
  if (!v || !fs.existsSync(file)) throw new HttpError(404, 'Logo not found.');
  res.writeHead(200, {
    'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'private, max-age=86400', 'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; sandbox",
  });
  res.end(fs.readFileSync(file));
  return undefined;
});

app.start(+(process.env.PORT || 4330));
