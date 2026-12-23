// Realtime Designer — page controller. On every speech pause: 1 POST → 6 parallel Jev calls on the server →
// each group returns over SSE and its panel lights up and redraws. Jev never generates copy: it only picks.
import { GROUPS, META, QUESTIONS, PER_GROUP, TOTAL, TARGETS, TARGET_LABELS, TARGET_PANEL, COMMAND_TYPES } from '../lib/questions.mjs';
import { readFields, FIELDS } from '../lib/writer.mjs';
import * as B from '../lib/library.mjs';
import { build, draw, revalidate, answer, ranking, choice } from './context.mjs';
import { document as siteDocument, blocks, cssVars, bodyClasses } from './site.mjs';
import { logoSVG, symbolSVG, loadFonts, fontsLoaded, fontFaceCSS, EMBEDDED_FONTS, CONTRAST_BG, contrastVariant } from './brand.mjs';
import { carouselHTML, carouselsExpandedHTML, activateCarousels } from './carousel.mjs';
import { emailPanelHTML, expandedEmailHTML, exportableEmail, exportableSignature, activateEmail } from './email.mjs';
import { adsPanelHTML, expandedAdsHTML, exportableAds, activateAds } from './ads.mjs';
import { applyAdjustmentsToDocument } from './adjustments-css.mjs';
import { createMicrophone, simulateSpeech, SR } from './voice.mjs';
import { burst, lightUp, rollTo } from './effects.mjs';
import { esc, cap, pickReadable as readableColor } from './util.mjs';

const { fmt, el, toast, record } = window.JevKit;
window.JevKit.mountTopbar({ title: 'Realtime Designer', tagline: 'Talk about your business and watch it all come to life', footer: false });
// Realtime Designer: the Jev meters live in the sidebar (cost as the big number), not in the top bar
{
  const metrics = document.querySelector('.jev-topbar .jev-metrics');
  const target = document.getElementById('stats');
  if (metrics && target) {
    const [latency, decisions, cost] = metrics.querySelectorAll('.jev-metric');
    if (cost) { cost.classList.add('stat-cost'); cost.firstChild.textContent = 'Jev spent'; }
    target.append(metrics);
  }
}

const $ = (id) => document.getElementById(id);
// shell icons (sprite in index.html): SVG drawn instead of emoji in labels, buttons, and status messages
const ic = (name, className = '') => `<svg class="ic${className ? ' ' + className : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
// signal colors that run through the cables to each monitor (the keyboard keycaps on the console)
const SIGNAL_COLORS = ['#E23B2E', '#2F6FDB', '#2FA862', '#D9A400', '#1B1B1B'];
// declares the library's 20 font families (the browser only downloads the ones a text uses): without this only the 4
// from style.css existed on the page and the rest fell back to the system font — on Mac it looked right (Bodoni 72, Didot), on Windows it didn't
(() => { const st = document.createElement('style'); st.id = 'brand-fonts'; st.textContent = fontFaceCSS('/fonts/'); document.head.append(st); })();
const DEBOUNCE = 650, MAX_WAIT = 1300;
const PANEL = { site: 'panel-site', brand: 'panel-brand', carousels: 'panel-carousels', email: 'panel-email', ads: 'panel-ads' };
const PANELS = Object.values(PANEL);
const GROUP_BY_ID = Object.fromEntries(GROUPS.map((g) => [g.id, g]));
const GROUP_SHORT_NAME = { understand: 'Understand', site: 'Site', brand: 'Brand', carousels: 'Carousels', email: 'E-mail', ads: 'Ads' };

let CFG = { examples: [], limits: { per_session: 260 } };
const S = {
  final: '', partial: '', source: null, example: null,
  R: {}, O: {}, lat: {}, cache: {}, manualName: '', ai: {}, aiSegment: null, now: new Date(),
  seq: 0, gen: 0, inFlight: false, pending: false, ctrl: null, lastSent: '', deb: null, firstPending: 0,
  updates: 0, speechUpdates: 0, last: null, sim: null, writing: null, previousXray: {}, history: [],
  // voice commands: speech segments (description vs command), locks (T) and the ordered command queue
  T: {}, locks: {}, segs: [], base: [], sessionSegs: [], sessionKnown: '', commandQueue: Promise.resolve(), partialRoute: null,
  // free style adjustments ("green background", "all uppercase"): a CSS layer over the pieces, in order (last wins)
  adjustments: [],
};
const effectiveO = () => ({ ...S.O, ...S.T }); // Effective choices: Jev → another version → command locks.
let lastCtx = null;

// ------------------------------------------------------------------ tape of the 5 groups (the parallel calls)
function buildTape() {
  const f = $('ribbon');
  f.innerHTML = `<span class="tape-total" id="tape-total" title="Typed questions Jev answers each time you pause"><b>${TOTAL}</b> decisions per pause</span>` + GROUPS.map((g) => `<span class="gchip" id="g-${g.id}" data-group="${g.id}" title="${esc(g.label)}: ${PER_GROUP[g.id]} questions in one call"><i class="pt"></i><span class="gn">${esc(GROUP_SHORT_NAME[g.id])}</span> <b>${PER_GROUP[g.id]}</b><span class="gl"></span></span>`).join('');
}
function tapeFlying() { for (const g of GROUPS) { const c = $('g-' + g.id); c.classList.remove('arrived', 'failed'); c.classList.add('flying'); c.querySelector('.gl').textContent = '…'; } }
function tapeArrived(g, ms, cached) { const c = $('g-' + g); if (!c) return; c.classList.remove('flying', 'failed'); void c.offsetWidth; c.classList.add('arrived'); c.querySelector('.gl').textContent = cached ? 'cache' : fmt.ms(ms); }
function tapeDiscarded(g) { const c = $('g-' + g); if (!c) return; c.classList.remove('flying', 'arrived'); c.classList.add('discarded'); c.querySelector('.gl').textContent = 'command'; }
function tapeFailed(g) { const c = $('g-' + g); if (!c) return; c.classList.remove('flying', 'arrived'); c.classList.add('failed'); c.querySelector('.gl').textContent = 'failed'; }

// ------------------------------------------------------------------ speech → refresh
const OUTSIDE_TYPES = new Set([...COMMAND_TYPES, 'other']);
const DESCRIPTION = 'describe_business';
const normalizeText = (t) => String(t || '').replace(/\s+/g, ' ').trim();
// the business description sent to the 6 calls: only the segments that are NOT commands
function descriptionText(includePartial = true) {
  // a segment with no verdict yet only enters if its partials looked like a description (optimistic); a command never enters
  const parts = S.segs.filter((x) => x.type === DESCRIPTION || (x.type == null && x.optimistic !== false)).map((x) => x.text);
  if (includePartial && S.partial) parts.push(S.partial);
  return normalizeText(parts.join(' '));
}
const currentText = () => descriptionText();
const pendingSeg = () => null; // finished sentences are routed immediately by routeSegment()
const wordCount = (t) => (t.match(/\S+/g) || []).length;

function renderSpeech() {
  const empty = !S.segs.length && !S.partial;
  $('speech-empty').hidden = !empty;
  const html = S.segs.map((x) => (OUTSIDE_TYPES.has(x.type)
    ? `<span class="seg-command t-${x.type}" title="${x.type === 'other' ? 'Off topic. This won’t change your business description.' : `Command for ${esc(TARGET_LABELS[x.target] || x.target || '?')}. This won’t change your business description.`}">${TYPE_ICON[x.type] || ic('target')}${esc(x.text)}</span>`
    : esc(x.text))).join(' ');
  const ff = $('speech-final');
  if (ff._html !== html) { ff.innerHTML = html; ff._html = html; }
  $('speech-partial').textContent = S.partial ? (S.segs.length ? ' ' : '') + S.partial : '';
  const live = !!(S.sim && S.sim.active) || mic.isOn;
  $('caret').hidden = !live;
  $('speech').classList.toggle('live', live);
  const f = $('speech'); f.scrollTop = f.scrollHeight;
  f.classList.toggle('scrolled', f.scrollTop > 4);
}

const TYPE_ICON = { edit_command: ic('target'), undo: ic('undo'), lock: ic('lock'), other: ic('chat') };
function onSpeech(finalText, partialText, source) {
  finalText = normalizeText(finalText);
  if (source === 'text') { S.base = []; S.sessionSegs = finalText ? [{ text: finalText, type: DESCRIPTION }] : []; S.sessionKnown = finalText; }
  else if (finalText !== S.sessionKnown) {
    // each sentence the recognizer closes becomes a segment; Jev's router says whether it describes the business or asks for a change
    const createSegment = (text) => {
      const seg = { text, type: null };
      if (!(S.R.brand && S.R.site) || wordCount(text) < 2) seg.type = DESCRIPTION; // Nothing built yet: treat all speech as a description.
      else {
        const rp = S.partialRoute;
        seg.optimistic = !(rp && normalizeText(text).startsWith(normalizeText(rp.last).slice(0, 12)) && rp.command);
        routeSegment(seg);
      }
      return seg;
    };
    if (S.sessionKnown && finalText.startsWith(S.sessionKnown)) { const added = normalizeText(finalText.slice(S.sessionKnown.length)); if (added) S.sessionSegs.push(createSegment(added)); }
    else S.sessionSegs = finalText ? [createSegment(finalText)] : [];
    S.sessionKnown = finalText;
  }
  S.segs = S.base.concat(S.sessionSegs);
  S.final = finalText; S.partial = normalizeText(partialText); S.source = source;
  renderSpeech();
  scheduleRefresh();
}
function scheduleRefresh(immediate = false) {
  clearTimeout(S.deb);
  if (immediate) { S.firstPending = 0; refresh(); return; }
  const now = performance.now();
  if (!S.firstPending) S.firstPending = now;
  if (now - S.firstPending > MAX_WAIT) { S.firstPending = 0; refresh(); return; }
  S.deb = setTimeout(() => { S.firstPending = 0; refresh(); }, DEBOUNCE);
}

async function readSSE(res, cb) {
  const reader = res.body.getReader(), dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const block = buf.slice(0, i); buf = buf.slice(i + 2);
      let ev = 'message', data = '';
      for (const l of block.split('\n')) { if (l.startsWith('event:')) ev = l.slice(6).trim(); else if (l.startsWith('data:')) data += l.slice(5).trim(); }
      if (!data) continue;
      let d; try { d = JSON.parse(data); } catch { continue; }
      cb(ev, d);
    }
  }
}

async function refresh() {
  const text = currentText();
  const pendingSentence = pendingSeg();
  const latest = S.partial || (pendingSentence ? pendingSentence.text : '');
  // once something exists, each new speech goes through Jev's router (in parallel with the 6 calls)
  const withRoute = !!(S.R.brand && S.R.site) && !!S.partial && wordCount(latest) >= 2 && S.source !== 'text' && S.source !== 'version';
  const key = text + '|' + (withRoute ? latest : '');
  if ((wordCount(text) < 2 && !withRoute) || key === S.lastSent) return;
  if (S.inFlight) { S.pending = true; return; }
  if (S.updates >= (CFG.limits.per_session || 260)) { sessionLimit(); return; }
  S.inFlight = true; S.pending = false; S.lastSent = key;
  const seq = ++S.seq, gen = S.gen;
  S.updates++; S.speechUpdates++;
  S.now = new Date();
  tapeFlying();
  burst($('speech'), PANELS.map((id) => $(id)), SIGNAL_COLORS);
  const t0 = performance.now();
  const arrived = [];
  let failures = 0, routeOk = withRoute ? null : true, wasCommand = false;
  const queue = [];
  const applyGroup = (d) => {
    const beforeSegment = S.R.understand ? choice(S.R, {}, 'segment') : null;
    S.R[d.group] = d.answers; S.lat[d.group] = d.latency_ms; S.cache[d.group] = d.cached;
    if (d._jev) record({ ...d._jev }, `${GROUP_BY_ID[d.group].icon} ${GROUP_SHORT_NAME[d.group]}`);
    if (d.group === 'understand') {
      const afterSegment = choice(S.R, {}, 'segment');
      if (beforeSegment && afterSegment !== beforeSegment) { S.O = {}; if (Object.keys(S.ai).length && S.aiSegment !== afterSegment) { S.ai = {}; toast('The business type changed. The previews now use the new category’s sample copy.'); } }
    }
    S.O = revalidate(S.R, S.O);
    arrived.push(d.group);
    tapeArrived(d.group, d.latency_ms, d.cached);
    render(d.group);
    const panelIds = PANEL[d.group];
    [].concat(panelIds || []).forEach((id) => lightUp($(id)));
    if (d.group === 'understand') lightUp($('scoreboard'), 'pulse');
  };
  S.ctrl = new AbortController();
  try {
    const body = { text: wordCount(text) >= 2 ? text : latest, seq, example: S.example || undefined, ...(withRoute ? { last: latest, route: true } : {}) };
    const res = await fetch('/api/decide', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: S.ctrl.signal });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      throw Object.assign(new Error(j.error || `Error ${res.status}`), { status: res.status, code: j.code });
    }
    await readSSE(res, (ev, d) => {
      if (gen !== S.gen) return;
      if (ev === 'group') {
        if (routeOk === null) queue.push(d);
        else if (routeOk) applyGroup(d);
        else tapeDiscarded(d.group); // the speech was a command: these decisions don't count
      } else if (ev === 'route') {
        if (d._jev) record(d._jev, '🎯 Router');
        const isCommand = !d.error && ((COMMAND_TYPES.includes(d.type) && d.p_type >= 0.55) || (d.type === 'other' && d.p_type >= 0.8));
        routeOk = !isCommand;
         S.partialRoute = { last: d.last || '', command: isCommand, type: d.type, target: d.target };
         if (isCommand) { wasCommand = true; onRoutedCommand(d, pendingSentence); for (const x of queue) tapeDiscarded(x.group); queue.length = 0; }
        else { if (pendingSentence && pendingSentence.type == null) pendingSentence.type = DESCRIPTION; hideLiveCommand(); for (const x of queue) applyGroup(x); queue.length = 0; }
      } else if (ev === 'failure') {
        failures++; tapeFailed(d.group);
        if (failures === 1) toast(failureMessage(d), 'err');
        if (d.code === 'budget_exhausted' || d.code === 'rate_limited') stopInputs();
      } else if (ev === 'end') {
        if (routeOk === null) { routeOk = true; for (const x of queue) applyGroup(x); queue.length = 0; }
        if (!wasCommand && !S.partial && arrived.length) scheduleVersion('speech');
        S.last = { number: d.n, ms: d.ms, cost: d.cost, cache: d.cached_count, maxLatency: d.max_latency, client: Math.round(performance.now() - t0), errors: d.errors, seq: d.seq };
        S.history.push({ ...S.last, sentence: S.gen, t: Date.now() });
        if (S.history.length > 80) S.history.shift();
        updateScoreboard();
      }
    });
  } catch (e) {
        if (e.name !== 'AbortError' && gen === S.gen) {
      toast(e.status === 429 ? (e.message || 'Too many updates. Try again in a moment.') : (e.message || 'Couldn’t reach the server.'), 'err');
      for (const g of GROUPS) if (!arrived.includes(g.id)) tapeFailed(g.id);
      if (e.code === 'budget_exhausted') stopInputs();
    }
  } finally {
    if (gen === S.gen) {
      S.inFlight = false;
      if (S.pending) { S.pending = false; setTimeout(refresh, 20); }
    }
  }
}
function failureMessage(d) {
  if (d.code === 'budget_exhausted') return 'Today’s Jev demo budget has been used. Try again tomorrow.';
  if (d.code === 'rate_limited') return 'Too many requests. Try again in a few seconds.';
  return `${GROUP_SHORT_NAME[d.group]}: ${d.message || 'Jev didn’t respond this time'}. Your other previews are still available.`;
}
function sessionLimit() { stopInputs(); toast(`Session limit reached (${CFG.limits.per_session} updates). Reload the page to continue.`, 'err'); }

function updateScoreboard() {
  const u = S.last;
  if (!u) return;
  rollTo($('score-decisions'), u.number, { format: (v) => fmt.int(v) });
  $('score-time').textContent = u.cache === GROUPS.length ? 'cache' : fmt.num(u.ms / 1000, 2) + ' s';
  $('score-cost').textContent = u.cache === GROUPS.length ? '$0 (cached)' : fmt.usd(u.cost);
  $('score-updates').textContent = String(S.speechUpdates);
  $('score-updates-label').textContent = S.speechUpdates === 1 ? 'update this session' : 'updates this session';
  $('tape-total').innerHTML = `${ic('bolt')}<b>${u.number}</b> decisions in <b>${u.cache === GROUPS.length ? 'cache' : fmt.num(u.ms / 1000, 2) + ' s'}</b>`;
}

// ------------------------------------------------------------------ rendering
function render(group) {
  if (!S.R.understand || !S.R.brand) return;
  const ctx = build({ R: S.R, O: effectiveO(), text: currentText(), manualName: S.manualName, ai: S.ai, now: S.now });
  ctx.adjustments = S.adjustments;
  lastCtx = ctx;
  renderLocks();
  const f = ctx.brand.fontConfig;
  const extras = ctx.brand.extraFonts || [];
  if (!fontsReady(f, extras)) { loadFonts(f, extras).then(() => { if (lastCtx === ctx) render(); }); }
  renderIdentity(ctx);
  renderBrand(ctx);
  if (S.R.site) renderSite(ctx);
  if (S.R.carousels) renderCarousels(ctx);
  if (S.R.email) renderEmail(ctx);
  if (S.R.ads) renderAds(ctx);
  renderHeaders(ctx);
  renderKnobs();
  if ($('xray').classList.contains('open')) renderXray(group);
  expose(ctx);
}

// channel-strip knobs: the 4 scales (score) Jev decides rotate to the continuous position it answered
const KNOBS = { price: 'kn-price', maturity: 'kn-maturity', density: 'kn-density', emojis: 'kn-emoji' };
function renderKnobs() {
  for (const [q, id] of Object.entries(KNOBS)) {
    const e = $(id), a = answer(S.R, q), m = META[q];
    if (!e || !a || a.type !== 'score' || !m) continue;
    const n = m.options ? Object.keys(m.options).length - 1 : 4;
    const k = Math.max(0, Math.min(1, a.score / n)).toFixed(3);
    const ratingText = optionLabel(q, String(Math.round(a.score)));
    if (e.style.getPropertyValue('--k') !== k) {
      e.style.setProperty('--k', k);
      e.classList.remove('changed'); void e.offsetWidth; e.classList.add('changed');
    }
    e.classList.add('on');
    e.querySelector('.knob-value').textContent = ratingText;
    e.title = `${m.label}: ${ratingText} (${fmt.num(a.score, 1)} of ${n}). The dial tracks Jev’s score.`;
  }
}
const fontsReady = (f, extras) => fontsLoaded(f, extras);

function renderIdentity(ctx) {
  const inp = $('name');
  if (document.activeElement !== inp && !S.manualName) inp.value = ctx.name;
  const origin = $('name-origin');
  origin.className = 'origin o-' + ctx.nameSource;
  origin.textContent = ctx.nameSource === 'speech' ? 'speech' : ctx.nameSource === 'manual' ? 'edited' : 'suggestion';
  inp.parentElement.classList.toggle('provisional', ctx.nameSource === 'placeholder');
  origin.title = ctx.nameSource === 'placeholder' ? 'Suggested name. Say “it’s called…” or edit it here.' : ctx.nameSource === 'speech' ? 'Name from your speech' : 'Name you entered';
  const c = $('city');
  c.hidden = !ctx.city;
  if (ctx.city) { c.textContent = ctx.city.name; c.title = `${ctx.city.name}/${ctx.city.region} · city from your speech`; }
  $('url').textContent = ctx.domain;
  $('modal-url').textContent = 'https://' + ctx.domain;
}

function renderHeaders(ctx) {
  const p = (q, id) => { const a = answer(S.R, q); return a && a.probabilities ? fmt.pct(a.probabilities[id]) : ''; };
  const drawn = (q) => (S.O[q] != null ? `<span class="drawn" title="Selected by Another version">${ic('dice')}</span> ` : '');
  const set = (id, group, html) => { const e = $(id); if (!e) return; if (!S.lat[group] && !S.cache[group]) return; e.innerHTML = `${S.cache[group] ? 'cache' : fmt.ms(S.lat[group])} · ${html}`; e.classList.add('on'); };
  if (S.R.site) set('lat-site', 'site', `${drawn('hero')}${esc(B.HEROES.find((h) => h.id === ctx.site.hero).label)} ${p('hero', ctx.site.hero)}`);
  set('lat-brand', 'brand', `${drawn('style')}${esc((B.LOGO_STYLES.find((x) => x.id === ctx.brand.style) || B.LOGO_STYLES[0]).label)} ${p('style', ctx.brand.style)} · ${drawn('palette')}${esc(ctx.brand.palette.label)} ${p('palette', ctx.brand.palette.id)}`);
  if (S.R.carousels) set('lat-carousels', 'carousels', `${drawn('carousel_style')}${esc(ctx.carouselStyle.label)} · ${ctx.posts.map((post) => esc(B.FORMATS[post.format].label)).join(' · ')}`);
  if (S.R.email) set('lat-email', 'email', `${drawn('email_type')}${esc(ctx.email.type.label)} · signature ${esc((B.SIGNATURES.find((x) => x.id === ctx.email.signature.layout) || B.SIGNATURES[0]).label.toLowerCase())}`);
  if (S.R.ads) set('lat-ads', 'ads', `${drawn('ad_style')}${esc((B.AD_STYLES.find((x) => x.id === ctx.ads.style) || B.AD_STYLES[0]).label)} · ${esc(ctx.ads.concept.label.toLowerCase())}`);
}

// ---------- site in the iframe (swap only changed blocks, without flicker) ----------
const SITE = { ready: false, loading: false, pending: null, blocks: new Map(), order: [] };
function renderSite(ctx) {
  const frame = $('site-frame');
  $('panel-site').classList.remove('empty');
  const L = blocks(ctx);
  if (!SITE.ready) {
    if (SITE.loading) { SITE.pending = ctx; return; }
    SITE.loading = true;
    frame.onload = () => {
      SITE.ready = true; SITE.loading = false;
      SITE.blocks = new Map(L.map((b) => [b.id, b.html])); SITE.order = L.map((b) => b.id);
      fitScale();
      if (SITE.pending) { const c = SITE.pending; SITE.pending = null; renderSite(c); }
    };
    frame.srcdoc = siteDocument(ctx);
    return;
  }
  const doc = frame.contentDocument;
  if (!doc || !doc.body || !doc.getElementById('vars')) { SITE.ready = false; SITE.loading = false; return renderSite(ctx); }
  doc.getElementById('vars').textContent = cssVars(ctx);
  applyAdjustmentsToDocument(doc, ctx.adjustments, ctx); // the adjustment <style> changes in place, without reloading the site
  doc.body.className = bodyClasses(ctx);
  doc.title = `${ctx.name} — ${cap(ctx.pack.cat)}`;
  const ids = L.map((b) => b.id);
  if (ids.join('|') !== SITE.order.join('|')) {
    const y = doc.scrollingElement ? doc.scrollingElement.scrollTop : 0;
    doc.body.innerHTML = L.map((b) => `<div data-block="${b.id}">${b.html}</div>`).join('');
    for (const b of L) if (SITE.blocks.get(b.id) !== b.html) markChanged(doc, b.id);
    if (doc.scrollingElement) doc.scrollingElement.scrollTop = y;
  } else {
    for (const b of L) {
      if (SITE.blocks.get(b.id) === b.html) continue;
      const w = doc.querySelector(`[data-block="${b.id}"]`);
      if (w) { w.innerHTML = b.html; markChanged(doc, b.id); }
    }
  }
  SITE.blocks = new Map(L.map((b) => [b.id, b.html])); SITE.order = ids;
  applyAIToDocument(doc);
}
function markChanged(doc, id) {
  const w = doc.querySelector(`[data-block="${id}"]`), f = w && w.firstElementChild;
  if (f) { f.classList.remove('changed'); void f.offsetWidth; f.classList.add('changed'); }
}
function fitScale() {
  const vp = $('site-vp'), frame = $('site-frame');
  const W = vp.clientWidth, H = vp.clientHeight;
  if (!W || !H) return;
  const vw = W < 380 ? W : Math.max(800, Math.min(1180, Math.round(W / 0.62)));
  const s = W / vw;
  frame.style.width = vw + 'px';
  frame.style.height = Math.ceil(H / s) + 'px';
  frame.style.transform = `scale(${s})`;
}

function renderBrand(ctx) {
  const c = ctx.brand.colors, f = ctx.brand.fontConfig;
  $('panel-brand').classList.remove('empty');
  const colors = [['primary', c.pri], ['secondary', c.sec], ['accent', c.acc], ['background', c.bg], ['text', c.ink]];
  const html = `<div class="brand-stage" style="background:${c.bg}">${logoSVG(ctx, { className: 'logo-id' })}<div class="variants"><span style="background:${c.pri}" title="Symbol on the primary color">${symbolSVG(ctx, { variant: 'inv', size: 24, className: 'v1' })}</span><span style="background:${CONTRAST_BG}" title="Symbol on a contrasting background">${symbolSVG(ctx, { variant: contrastVariant(c), size: 24, className: 'v2' })}</span></div></div>
    <div class="brand-info"><div class="palette">${colors.map(([n, h]) => `<div class="sw" style="background:${h}" title="${n} ${h}"><span style="color:${readableColor(h, '#111111', '#ffffff')}">${h.toUpperCase()}</span></div>`).join('')}</div>
    <div class="fonts"><span class="aa" style="font-family:${esc(f.display)};font-weight:${f.display_weight}">Aa</span><div><b>${esc(f.name)}</b><small>logo ${esc((B.LOGO_STYLES.find((x) => x.id === ctx.brand.style) || B.LOGO_STYLES[0]).label.toLowerCase())} · palette ${esc(ctx.brand.palette.label.toLowerCase())}${ctx.brand.style === 'classic' ? ` · ${esc(B.SHAPES.find((x) => x.id === ctx.brand.shape).label.toLowerCase())} · ${esc(B.LAYOUTS.find((x) => x.id === ctx.brand.layout).label.toLowerCase())}` : ''}</small></div></div></div>`;
  const target = $('brand-body');
  if (target._html !== html) { target.innerHTML = html; target._html = html; }
  applyAIToDocument(document);
}

function renderCarousels(ctx) {
  $('panel-carousels').classList.remove('empty');
  const grid = $('carousels-grid');
  if (grid.children.length !== ctx.posts.length) { grid.innerHTML = ctx.posts.map((_, i) => `<div class="car-slot" data-slot="${i}"></div>`).join(''); }
  ctx.posts.forEach((_, i) => {
    const slot = grid.children[i], html = carouselHTML(ctx, i);
    if (slot._html !== html) { slot.innerHTML = html; slot._html = html; activateCarousels(slot); }
  });
  applyAIToDocument(document);
}
function renderEmail(ctx) {
  $('panel-email').classList.remove('empty');
  const html = emailPanelHTML(ctx);
  const target = $('email-body');
  if (target._html !== html) { target.innerHTML = html; target._html = html; activateEmail(target); } // the tab and scroll are kept in the container
  applyAIToDocument(document);
}
function renderAds(ctx) {
  $('panel-ads').classList.remove('empty');
  const html = adsPanelHTML(ctx);
  const target = $('ads-body');
  if (target._html !== html) { target.innerHTML = html; target._html = html; activateAds(target); }
  applyAIToDocument(document);
}

// ------------------------------------------------------------------ ⤢ openSiteModal (full-screen view of each piece) and downloads
const EXPAND = {
  carousels: { title: 'Instagram carousels', group: 'carousels', html: (ctx) => carouselsExpandedHTML(ctx), activate: activateCarousels },
  email: { title: 'Email marketing · master template and signature', group: 'email', html: (ctx) => expandedEmailHTML(ctx), activate: activateEmail },
  ads: { title: 'Display Ads · banner kit', group: 'ads', html: (ctx) => expandedAdsHTML(ctx), activate: activateAds },
};
function expandPiece(piece) {
  const ctx = lastCtx, A = EXPAND[piece];
  if (!ctx || !A || !S.R[A.group]) { toast('Speak or simulate speech first.'); return; }
  $('mp-title').textContent = A.title;
  const body = $('mp-body');
  body.innerHTML = A.html(ctx);
  A.activate(body);
  body.scrollTop = 0;
  $('modal-piece').hidden = false;
  $('mp-close').focus({ preventScroll: true });
}
function closeExpanded() { if ($('modal-piece').hidden) return; $('modal-piece').hidden = true; $('mp-body').innerHTML = ''; }
const fileBase = (ctx, suffix) => `${ctx.handle || 'brand'}-${suffix}`;
function downloadEmail() { const ctx = lastCtx; if (!ctx || !S.R.email) return toast('Speak or simulate speech first.'); downloadFile(exportableEmail(ctx), fileBase(ctx, 'email.html'), 'text/html'); toast('⬇️ HTML email downloaded for Mailchimp, RD Station, or Brevo.', 'ok'); }
function downloadAds() { const ctx = lastCtx; if (!ctx || !S.R.ads) return toast('Speak or simulate speech first.'); downloadFile(exportableAds(ctx), fileBase(ctx, 'banners.html'), 'text/html'); toast('⬇️ HTML5 banner kit downloaded. All sizes are in one file.', 'ok'); }
async function copySignature() {
  const ctx = lastCtx;
  if (!ctx || !S.R.email) return toast('Speak or simulate speech first.');
  const html = exportableSignature(ctx);
  const tmp = document.createElement('div'); tmp.innerHTML = html;
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([tmp.innerText], { type: 'text/plain' }) })]);
    toast('📋 Signature copied. Paste it into your signature settings in Gmail or Outlook.', 'ok');
  } catch { downloadFile(`<!doctype html><meta charset="utf-8">${html}`, fileBase(ctx, 'signature.html'), 'text/html'); toast('Clipboard access was blocked. The HTML signature was downloaded.'); }
}

// ------------------------------------------------------------------ 🎲 Another version
function anotherVersion() {
  if (!S.R.brand || !S.R.site) { toast('Speak or simulate speech to generate the first version.'); return; }
  const { O, changes } = draw(S.R, effectiveO(), Math.random, S.T);
  for (const q of Object.keys(S.T)) delete O[q];
  S.O = O;
  render('version');
  PANELS.forEach((id) => lightUp($(id)));
  $('b-back').hidden = !Object.keys(S.O).length;
  const highlights = changes.sort((a, b) => b.p - a.p).slice(0, 3)
    .map((m) => `${META[m.q].label}: “${optionLabel(m.q, m.id)}” (rank ${m.pos}, ${fmt.pct(m.p)})`).join(' · ');
  document.querySelectorAll('.jev-toast').forEach((t) => { if (t.textContent.startsWith('🎲')) t.remove(); });
  toast(`🎲 ${changes.length} decisions changed using Jev’s top options · ${highlights}${Object.keys(S.locks).length ? ' · 🔒 Locked pieces kept' : ''}`, 'ok');
  saveVersion({ reason: 'version', label: '🎲 Another version' });
}
function optionLabel(q, id) { const m = META[q]; return (m && m.options && m.options[id]) || id; }

// ------------------------------------------------------------------ 🩻 X-Ray
function renderXray(newGroup) {
  const body = $('rx-body');
  const u = S.last;
  $('rx-summary').textContent = u ? `${u.number} decisions · ${fmt.num(u.ms / 1000, 2)} s · ${fmt.usd(u.cost)}` : '';
  let html = '';
  for (const g of GROUPS) {
    html += `<div class="rx-group" data-group="${g.id}"><div class="rx-group-head"><i class="rx-led"></i>${esc(g.label)} <span class="dim">· ${PER_GROUP[g.id]} questions</span><span class="gl">${S.lat[g.id] != null ? (S.cache[g.id] ? 'cache' : fmt.ms(S.lat[g.id])) : 'waiting'}</span></div>`;
    for (const q of Object.keys(QUESTIONS[g.id])) {
      const a = answer(S.R, q), m = META[q];
      let choiceText = '—', second = '', p = 0;
      if (a) {
        if (a.type === 'choice') {
          const r = ranking(a), id = choice(S.R, effectiveO(), q);
          p = a.probabilities[id] || 0;
          choiceText = optionLabel(q, id);
          const s2 = r.find(([x]) => x !== id);
          second = s2 ? `2nd: ${optionLabel(q, s2[0])} · ${fmt.pct(s2[1])}` : '';
        } else if (a.type === 'noul') {
          p = a.noul; choiceText = a.noul >= 0.5 ? 'yes' : 'no'; second = a.noul >= 0.35 && a.noul < 0.65 ? 'Near 50%. Jev is unsure.' : '';
        } else {
          p = a.score / (m.options ? Object.keys(m.options).length - 1 : 4);
          choiceText = `${fmt.num(a.score, 2)} · ${optionLabel(q, String(Math.round(a.score)))}`;
          second = 'Continuous score';
        }
      }
      const key = `${choiceText}|${fmt.pct(p)}`;
      const changed = S.previousXray[q] && S.previousXray[q] !== key;
      S.previousXray[q] = key;
      const pTxt = a ? (a.type === 'score' ? fmt.num(a.score, 1) : fmt.pct(p)) : '';
      html += `<div class="rx-l${S.O[q] != null ? ' drawn' : ''}${S.T[q] != null ? ' locked' : ''}${changed ? ' changed' : ''}" data-q="${q}"><span class="q" title="${esc(m.label)}${S.T[q] != null ? ' · locked by command' : ''}">${S.T[q] != null ? ic('lock') : ''}${esc(m.label)}</span><span class="c"><b title="${esc(choiceText)}">${esc(choiceText)}</b>${second ? `<small>${esc(second)}</small>` : ''}<span class="trk"><i style="width:${Math.round(Math.max(0, Math.min(1, p)) * 100)}%"></i></span></span><span class="p">${pTxt}</span></div>`;
    }
    html += '</div>';
  }
  body.innerHTML = html;
  void newGroup;
}
function openXray() { $('xray').classList.add('open'); $('xray').setAttribute('aria-hidden', 'false'); $('rx-backdrop').classList.add('open'); S.previousXray = {}; renderXray(); }
// returns focus to the opener before hiding the drawer (aria-hidden with focus inside is blocked by the browser)
function restoreFocus(drawer, opener) { if (drawer.contains(document.activeElement)) $(opener).focus({ preventScroll: true }); }
function closeXray() { restoreFocus($('xray'), 'b-xray'); $('xray').classList.remove('open'); $('xray').setAttribute('aria-hidden', 'true'); $('rx-backdrop').classList.remove('open'); }

// ------------------------------------------------------------------ ✍️ Local AI
const FIELD_TARGETS = {
  title: ['title'], subtitle: ['subtitle'], about: ['about', 'about-short'], caption1: ['caption1'], caption2: ['caption2'], caption3: ['caption3'],
  subject: ['subject'], preheader: ['preheader'], email: ['email'], ad_headline: ['ad_headline'], slogan: ['slogan'],
};
function writeTarget(doc, field, value, writing) {
  for (const target of FIELD_TARGETS[field] || []) {
    doc.querySelectorAll(`[data-field="${target}"]`).forEach((e) => {
      const v = target === 'about-short' ? value.split(/(?<=[.!?])\s/)[0] : value;
      if (target === 'slogan' && e.closest('.slogan-id')) e.textContent = `“${v}”`; else e.textContent = v;
      e.classList.toggle('ai-writing', !!writing);
    });
  }
}
function applyAIToDocument(doc) {
  if (!S.writing || !S.writing.active) return;
  for (const [k, v] of Object.entries(S.ai)) writeTarget(doc, k, v, S.writing.current === k);
}
function applyAI(fields, current) {
  const siteDoc = SITE.ready ? $('site-frame').contentDocument : null;
  for (const [k, v] of Object.entries(fields)) {
    writeTarget(document, k, v, k === current);
    if (siteDoc) writeTarget(siteDoc, k, v, k === current);
  }
}
const FIELD_NAME = {
  title: 'the website title', subtitle: 'the subtitle', about: 'the About section', caption1: 'caption 1', caption2: 'caption 2', caption3: 'caption 3',
  subject: 'e-mail subject', preheader: 'the preheader', email: 'the e-mail text', ad_headline: 'the ad title', slogan: 'the slogan',
};
function aiButton(title, sub, progress) {
  const b = $('b-ai');
  b.innerHTML = `<span class="bi-t">${title}</span><span class="bi-s">${sub}</span>`;
  b.style.setProperty('--prog', String(Math.round(Math.min(1, Math.max(0, progress)) * 100)) + '%');
}
function aiStatus(html, error = false) { const s = $('ai-status'); s.hidden = false; s.classList.toggle('error', error); s.innerHTML = html; }

async function writeWithAI() {
  if (S.writing && S.writing.active) { S.writing.ctrl.abort(); return; }
  const ctx = lastCtx;
  if (!ctx || !S.R.site || wordCount(currentText()) < 2) { toast('Speak or simulate a speech first — the local AI writes from it and from Jev’s decisions.'); return; }
  const d = {
    name: ctx.name, segment: ctx.pack.label, city: ctx.city ? ctx.city.name : '', personality: ctx.personality.jev, audience: ctx.audience.jev, objective: ctx.objective.jev,
    price: B.PRICE_LABELS[ctx.priceLevel], difference: ctx.pack.ang[ctx.difference], cta: ctx.site.cta.text,
    offer: ctx.offer ? ctx.offer.sentence : '', emojis: B.EMOJI_LABELS[ctx.emojiLevel], carousels: ctx.posts.map((P) => ({ format: B.FORMATS[P.format].label, hook: P.hook })),
    email: `${ctx.email.type.label} (${ctx.email.type.jev}); today’s subject: “${ctx.email.subjectLib}”`, ad: `${ctx.ads.concept.label}; title today: “${ctx.ads.titleLib}”`,
  };
  const ctrl = new AbortController();
  const E = S.writing = { active: true, ctrl, text: '', t0: performance.now(), t1: 0, tokens: 0, seg: ctx.segmentId, current: null, gen: S.gen };
  $('b-ai').classList.add('writing');
  $('ai-status').hidden = true;
  aiButton(`${ic('stop')} Stop`, `sending your speech + ${TOTAL} jev's decisions to the local model...`, 0.03);
  const seen = {};
  try {
    const res = await fetch('/api/write', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: currentText(), decisions: d }), signal: ctrl.signal });
    if (!res.ok) { const j = await res.json().catch(() => ({})); throw Object.assign(new Error(j.error || `Error ${res.status}`), { code: j.code, status: res.status }); }
    let model = '';
    await readSSE(res, (ev, x) => {
      if (ev === 'start') { model = x.model; aiButton(`${ic('stop')} Stop`, `${esc(model)} reading the speech + ${TOTAL} decisions${x.queue ? ` · queue: ${x.queue}` : ''}…`, 0.05); }
      else if (ev === 'queue') aiButton(`${ic('stop')} Stop`, `${ic('queue')} in the local template queue (${x.position})`, 0.05);
      else if (ev === 'token') {
        if (!E.t1) E.t1 = performance.now();
        E.text += x.text; E.tokens = x.count || E.tokens + 1;
        const { fields, current } = readFields(E.text);
        Object.assign(seen, fields);
        S.ai = { ...fields }; S.aiSegment = E.seg; E.current = current;
        applyAI(fields, current);
        const done = Object.keys(fields).length - (current ? 1 : 0);
        const toks = E.tokens / Math.max(0.3, (performance.now() - E.t1) / 1000);
        aiButton(`${ic('stop')} Stop · writing ${esc(FIELD_NAME[current] || '…')}`, `<b>${fmt.num(toks, 1)} tok/s</b> · ${E.tokens} tokens · ${esc(model)}`, Math.max(0.06, done / FIELDS.length));
      } else if (ev === 'end') {
        const { fields } = readFields(E.text);
        S.ai = fields; S.aiSegment = E.seg; E.active = false; E.current = null;
        render('ia');
        saveVersion({ reason: 'ai', label: 'Texts of the local AI' });
        document.querySelectorAll('.ai-writing').forEach((e) => e.classList.remove('ai-writing'));
        const n = Object.keys(fields).length;
        aiStatus(`${ic('ok')}<b>${n}/${FIELDS.length} texts</b> in ${fmt.num(x.ms / 1000, 1)} s · <span class="mono">${fmt.num(x.tok_s || 0, 1)} tok/s</span> · ${x.tokens} tokens<br><b>${esc(x.model || model)}</b> · $0 per use · <a href="#" id="ai-undo">undo</a>`);
        const undo = $('ai-undo'); if (undo) undo.onclick = (ev2) => { ev2.preventDefault(); S.ai = {}; render('ia'); $('ai-status').hidden = true; };
        if (!n) aiStatus('The local template responded, but out of the expected format. Try again — library texts continue to be valid.', true);
      } else if (ev === 'error') {
        E.active = false;
        aiStatus(`${ic('alert')}${esc(x.message || 'The local model failed.')} The texts from the library are still valid.`, true);
      }
    });
  } catch (e) {
    if (e.name === 'AbortError') { aiStatus(`${ic('stop')}What's already written was left in the artifacts.`); }
    else aiStatus(`${ic('alert')}${esc(e.message || 'I couldn\'t reach the local model.')}`, true);
  } finally {
    E.active = false;
    document.querySelectorAll('.ai-writing').forEach((x) => x.classList.remove('ai-writing'));
    const fr = SITE.ready && $('site-frame').contentDocument; if (fr) fr.querySelectorAll('.ai-writing').forEach((x) => x.classList.remove('ai-writing'));
    $('b-ai').classList.remove('writing');
    $('b-ai').style.removeProperty('--prog');
    $('b-ai').innerHTML = `${ic('pen')}<span>${Object.keys(S.ai).length ? 'Rewrite with local AI' : 'Write copy with local AI'}</span>`;
    if (Object.keys(S.ai).length) render('ia');
  }
}

// ------------------------------------------------------------------ ⬇️ Download and ⤢ Expand
async function dataURI(url) {
  const r = await fetch(url); const b = await r.blob();
  return await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); });
}
async function exportSiteHTML(ctx = lastCtx) {
  const mapa = {};
  for (const k of [...(ctx.brand.fontConfig.embedded || []), ...(ctx.brand.extraFonts || [])]) for (const f of EMBEDDED_FONTS[k] || []) mapa[f.file] = await dataURI('fonts/' + f.file);
  return siteDocument(ctx, { fonts: mapa });
}
async function downloadSite() {
  if (!lastCtx || !S.R.site) { toast('Generate a site first: Speak, simulate speech or type.'); return; }
  const html = await exportSiteHTML();
  const filename = `site-${lastCtx.handle}.html`;
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const a = el('a', { href: url, download: filename }); document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
  toast(`⬇️ ${filename} — a single file (${fmt.int(html.length / 1024)} KB), opens in any browser, without internet.`, 'ok');
}
function openSiteModal() {
  if (!lastCtx || !S.R.site) { toast('Generate a website first.'); return; }
  $('modal-frame').srcdoc = siteDocument(lastCtx);
  $('modal-site').hidden = false;
}

// ------------------------------------------------------------------ microphone, simulation, text
const levelEl = $('level');
levelEl.innerHTML = Array.from({ length: 14 }, () => '<i></i>').join('');
const bars = [...levelEl.children];
const vuEl = $('vu');
let vuPeakTimer = 0;
function level(v) {
  levelEl.classList.toggle('on', v > 0.02);
  bars.forEach((b, i) => { const k = v * (0.55 + 0.45 * Math.sin(i * 1.7 + performance.now() / 120)); b.style.height = `${4 + Math.max(0, k) * 18}px`; });
  $('mic-ring').style.setProperty('--nv', String(1 + v * 0.18));
  // VU meter: the needle follows the speech level (the ~300 ms ballistics live in CSS); above ~+1 VU lights the peak LED
  if (vuEl) {
    vuEl.style.setProperty('--vu', Math.max(0, Math.min(1, v)).toFixed(3));
    if (v > 0.84) { vuEl.classList.add('peak'); clearTimeout(vuPeakTimer); vuPeakTimer = setTimeout(() => vuEl.classList.remove('peak'), 280); }
  }
}
const mic = createMicrophone({
  onText: (f, p) => onSpeech(f, p, 'mic'),
  onLevel: level,
  onState: (state, msg) => {
    uiMic();
    if (state === 'listening' && !S.micNoticeShown) { S.micNoticeShown = true; toast('🎙️ Listening in Bahasa Indonesia. Tell us what your business does, where it is, who it’s for, and how it should feel.'); }
    if (state === 'error' && msg) toast(msg, 'err');
    if (state === 'stopped') { scheduleRefresh(true); if (msg) toast(msg); }
  },
});
function uiMic() {
  const b = $('mic'), simulating = !!(S.sim && S.sim.active);
  b.setAttribute('aria-pressed', String(mic.isOn));
  b.classList.toggle('simulating', simulating);
  b.classList.toggle('unavailable', !SR);
  $('mic-state').textContent = mic.isOn ? 'Listening… tap to stop' : simulating ? 'Simulating speech… tap to stop' : SR ? 'Tap to speak' : 'Microphone unavailable';
  $('mic-tip').textContent = mic.isOn ? 'Describe what you do, who it’s for, where you are, and the style you want.' : simulating ? 'Processing simulated speech as you go.' : SR ? 'in Bahasa Indonesia' : 'Simulate speech or type below. For voice input, try Chrome, Edge, or Safari.';
  renderSpeech();
}
function newSpeech({ example = null } = {}) {
  S.gen++;
  if (S.ctrl) try { S.ctrl.abort(); } catch { /* ok */ }
  clearTimeout(S.deb);
  Object.assign(S, { final: '', partial: '', example, O: {}, inFlight: false, pending: false, lastSent: '', firstPending: 0, speechUpdates: 0, manualName: '',
    T: {}, locks: {}, segs: [], base: [], sessionSegs: [], sessionKnown: '', commandQueue: Promise.resolve(), partialRoute: null, adjustments: [] });
  newProject();
  hideLiveCommand();
  renderLocks();
  if (Object.keys(S.ai).length) { S.ai = {}; $('ai-status').hidden = true; }
  $('b-back').hidden = true;
  $('score-updates').textContent = '0';
  renderSpeech();
}
function continueSpeech() { S.base = S.segs.slice(); S.sessionSegs = []; S.sessionKnown = ''; S.partial = ''; S.source = 'mic'; S.speechUpdates = 0; }
function stopInputs() {
  if (S.sim) { S.sim.stop(); S.sim = null; }
  if (mic.isOn) mic.stop(true);
  uiMic();
}
function simulate(ex) {
  stopInputs();
  newSpeech({ example: ex.id });
  document.querySelectorAll('#chips .jev-chip').forEach((c) => c.classList.toggle('active', c.dataset.id === ex.id));
  $('text').value = '';
  S.sim = simulateSpeech(ex.text, {
    onText: (f, p) => onSpeech(f, p, 'sim'),
    onLevel: level,
    onEnd: () => { S.sim = null; uiMic(); scheduleRefresh(true); },
  });
  uiMic();
}
function clickMic() {
  if (S.sim && S.sim.active) { S.sim.stop(); S.sim = null; uiMic(); scheduleRefresh(true); return; }
  if (mic.isOn) { mic.stop(); return; }
  if (!SR) { toast('This browser doesn’t support speech recognition. Try Chrome, Edge, or Safari. You can also simulate speech or type below.', 'err'); uiMic(); return; }
  if (S.R.brand && S.segs.length) continueSpeech(); // something already exists: the new speech continues the same project (commands, details)
  else { newSpeech(); document.querySelectorAll('#chips .jev-chip').forEach((c) => c.classList.remove('active')); }
  S.micNoticeShown = false;
  mic.start();
  uiMic();
}


// ------------------------------------------------------------------ 🎚️ free-form style adjustments ("green background", "all uppercase", "green and white gradient")
// Jev only CHOOSES from a closed scheme of style buttons (on the server, lib/adjustments.mjs); each choice returns as an adjustment
// { id, prop, pieces, element, value, label, command, p } and becomes CSS on top of the piece (adjustments-css.mjs). Same id replaces and
// goes to the end of the list (last one wins). Adjustments live in state, versions, and download, and leave one by one via ✕.
const ADJUSTABLE_PIECES = ['site', 'carousels', 'email', 'ads'];
const TV_PIECE = { site: 'site', carousels: 'carousels', email: 'email', ads: 'ads' };
const PIECE_LABEL = { site: 'site', carousels: 'carousels', email: 'email', ads: 'ads' };
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
// only what the scheme allows gets in (the list comes from the server or a saved version)
function adjustmentsValid(list) {
  const out = [];
  for (const a of Array.isArray(list) ? list : []) {
    if (!a || typeof a !== 'object' || typeof a.id !== 'string' || !a.id || typeof a.prop !== 'string') continue;
    const pieces = (Array.isArray(a.pieces) ? a.pieces : []).filter((x) => ADJUSTABLE_PIECES.includes(x));
    if (!pieces.length) continue;
    out.push({ ...a, pieces, label: String(a.label || a.prop).slice(0, 90), p: typeof a.p === 'number' ? a.p : null });
  }
  return out;
}
const adjustmentsFrom = (resp) => adjustmentsValid(resp && resp.adjustments);
function saveAdjustments(fresh) { for (const a of fresh) S.adjustments = S.adjustments.filter((x) => x.id !== a.id).concat(a); }
const piecesOf = (list) => ADJUSTABLE_PIECES.filter((x) => list.some((a) => a.pieces.includes(x)));
const targetOfPieces = (pieces) => (pieces.length === 1 ? pieces[0] : 'all');
function highlightPieces(pieces) { for (const x of pieces) lightUp($(PANEL[x])); }
// sample on the ribbon: the background color or gradient, the text color, or an "Aa" drawn with the adjustment itself
const AA_STYLE = {
  box: { uppercase: 'text-transform:uppercase', lowercase: 'text-transform:lowercase' },
  weight: { bold: 'font-weight:800', light: 'font-weight:300' },
  italic: { yes: 'font-style:italic' },
  shadow: { with: 'text-shadow:1px 1px 0 rgba(0,0,0,.4)' },
  spacing: { wide: 'letter-spacing:.16em', tight: 'letter-spacing:-.06em' },
};
function adjustmentSample(a) {
  const v = a.value;
  if (a.prop === 'background' && v && typeof v === 'object') {
    const cs = (Array.isArray(v.colors) ? v.colors : []).filter((c) => HEX.test(c));
    const ang = { horizontal: '90deg', diagonal: '135deg' }[v.direction] || '180deg';
    const bg = cs.length >= 2 ? (v.direction === 'radial' ? `radial-gradient(circle,${cs[0]},${cs[1]})` : `linear-gradient(${ang},${cs[0]},${cs[1]})`)
      : cs[0] || (v.type === 'darken' ? 'linear-gradient(180deg,#5a5a5a,#111)' : 'linear-gradient(180deg,#fff,#dcd8cc)');
    return `<i class="adj-sample" style="background:${bg}" aria-hidden="true"></i>`;
  }
  if (a.prop === 'text_color') {
    const c = v && typeof v === 'object' && HEX.test(v.color) ? v.color : v === 'light' ? '#FFFFFF' : '#1B1B1B';
    return `<i class="adj-sample adj-aa${readableColor(c, '#111111', '#ffffff') === '#111111' ? ' adj-aa--dark' : ''}" style="color:${c}" aria-hidden="true">A</i>`; // light letter goes on an isDark background
  }
  if (a.prop === 'size') return `<i class="adj-sample adj-aa" aria-hidden="true">${+v > 1 ? 'A+' : 'A−'}</i>`;
  if (a.prop === 'alignment') return `<i class="adj-sample adj-aa" aria-hidden="true">${ic(v === 'center' ? 'align-center' : 'align-left')}</i>`;
  return `<i class="adj-sample adj-aa" style="${(AA_STYLE[a.prop] || {})[v] || ''}" aria-hidden="true">Aa</i>`;
}
// the full ribbon (with label) stays on the adjustment's main monitor; on the other monitors it changes, only the sample and ✕
const primaryMonitor = (a) => TV_PIECE[ADJUSTABLE_PIECES.find((x) => a.pieces.includes(x))];
function adjustmentChip(a, mini = false) {
  const where = a.pieces.map((x) => PIECE_LABEL[x]).join(', ');
  const tit = `Style adjustment: ${a.label}${a.p != null ? ` (Jev ${fmt.pct(a.p)})` : ''} · applies to ${where}${a.command ? ` · you asked: “${String(a.command).slice(0, 120)}”` : ''}`;
  return `<span class="adjustment-chip${mini ? ' adjustment-chip--mini' : ''}" data-id="${esc(a.id)}" title="${esc(tit)}">${adjustmentSample(a)}${mini ? '' : `<span class="adj-label">${esc(a.label)}</span>`}<button type="button" class="adj-remove" data-id="${esc(a.id)}" aria-label="Remove tweak: ${esc(a.label)}">✕</button></span>`;
}
// on the monitor: up to 3 full ribbons (the newest on this monitor); older ones and echoes from other monitors become
// samples with ✕ on a single line, so the stack doesn't cover the piece
function adjustmentRibbons(list, panel) {
  const full = list.filter((a) => primaryMonitor(a) === panel).slice(-3);
  const minis = list.filter((a) => !full.includes(a));
  return full.map((a) => adjustmentChip(a)).join('') + (minis.length ? `<span class="adj-minis">${minis.map((a) => adjustmentChip(a, true)).join('')}</span>` : '');
}
function adjustmentNotice(fresh) {
  const items = fresh.map((a) => `<b>${esc(a.label)}</b>${a.p != null ? ` <span class="dim">Jev ${fmt.pct(a.p)}</span>` : ''}`).join(' · ');
  return `${ic('fader')}${fresh.length > 1 ? 'Adjustments applied' : 'Adjust applied'}: ${items}`;
}
async function applyAdjustments(fresh, { text, target, resp }) {
  await saveVersion({ reason: 'speech' }); // guarantees the version before the adjustment (doesn't duplicate if it already exists)
  const mode = resp.mode || 'adjustment';
  // In both mode, Jev also changed ready-made piece options; apply and lock them like a command.
  const changed = (mode === 'both' || mode === 'library') && TARGETS[target] ? applyChoices(resp, target) : [];
  if (changed.length) lockTarget(target, 'your command');
  saveAdjustments(fresh);
  render('adjustment');
  const pieces = piecesOf(fresh);
  highlightPieces(pieces);
  if (changed.length) highlightTarget(target);
  const lib = changed.length ? ` · <b>${esc(cap(TARGET_LABELS[target] || target))}</b> → ${changed.slice(0, 3).map((m) => `${esc(META[m.q].label)}: <b>${esc(optionLabel(m.q, m.id))}</b>`).join(' · ')} ${ic('lock')}` : '';
  showLiveCommand(adjustmentNotice(fresh) + lib, 'done'); hideLiveCommand(7000);
  saveVersion({ reason: 'adjustment', target: TARGET_LABELS[target] && target !== 'none' ? target : targetOfPieces(pieces), label: `🎨 “${text}”` });
}
function removeAdjustment(id) {
  const a = S.adjustments.find((x) => x.id === id);
  if (!a) return;
  S.adjustments = S.adjustments.filter((x) => x.id !== id);
  render('adjustment');
  highlightPieces(a.pieces);
  showLiveCommand(`${ic('fader')}Adjust removed: <b>${esc(a.label)}</b>`, 'done'); hideLiveCommand(4000);
  saveVersion({ reason: 'adjustment', target: targetOfPieces(a.pieces), label: `✕ ${a.label}` });
}

// ------------------------------------------------------------------ 🎯 voice commands ("now change the logo to look like a seal")
function showLiveCommand(html, state = '') { const e = $('command-live'); e.innerHTML = html; e.className = 'command-live ' + state; e.hidden = false; clearTimeout(e._t); }
function hideLiveCommand(delay = 0) { const e = $('command-live'); if (!e) return; clearTimeout(e._t); if (delay) e._t = setTimeout(() => { e.hidden = true; }, delay); else e.hidden = true; }
function onRoutedCommand(d, seg) {
  if (seg && normalizeText(seg.text) === normalizeText(d.last)) {
    seg.type = d.type; seg.target = d.target;
    renderSpeech();
    if (d.type === 'other') { hideLiveCommand(); return; }
    enqueueCommand({ text: seg.text, type: d.type, target: d.target, p: d.p_type, pTarget: d.p_target });
  } else if (d.type !== 'other') {
    showLiveCommand(`${ic('target')}Listening to a command <b>${esc(TARGET_LABELS[d.target] || d.target)}</b>… <span class="dim">Jev ${fmt.pct(d.p_type)}</span>`, 'listening');
  }
}
async function routeSegment(seg) {
  seg.routing = true;
  let d;
  try { d = await window.JevKit.api('/api/route', { last: seg.text, example: S.example || undefined }, { label: 'Router', silent: true }); }
  catch { d = { type: 'describe_business', p_type: 0 }; }
  seg.routing = false;
  if (!S.segs.includes(seg)) return; // the speech was replaced meanwhile
  const isCommand = (COMMAND_TYPES.includes(d.type) && d.p_type >= 0.55) || (d.type === 'other' && d.p_type >= 0.8);
  const before = seg.optimistic;
  if (isCommand) {
    seg.type = d.type; seg.target = d.target; renderSpeech();
    if (d.type !== 'other') enqueueCommand({ text: seg.text, type: d.type, target: d.target, p: d.p_type, pTarget: d.p_target });
    if (before) { S.lastSent = ''; scheduleRefresh(); } // had entered the description by mistake: redo without it
  } else {
    seg.type = DESCRIPTION; renderSpeech();
    if (!before) { S.lastSent = ''; scheduleRefresh(); }
  }
}
function enqueueCommand(c) { S.commandQueue = S.commandQueue.then(() => executeCommand(c)).catch((e) => console.warn(e)); }

// today's choices for a piece (posts come from the context's joint format × hook decision)
function selectionFor(target, ctx = lastCtx) {
  const O = effectiveO(), out = {};
  for (const q of TARGETS[target] || []) {
    let v = choice(S.R, O, q);
    const m = /^carousel([123])_(format|hook|background)$/.exec(q);
    if (m && ctx && ctx.posts[+m[1] - 1]) { const P = ctx.posts[+m[1] - 1]; v = m[2] === 'format' ? P.format : m[2] === 'hook' ? P.hookOption.id : P.background; }
    if (ctx && q === 'email_type') v = ctx.email.type.id;
    if (ctx && q === 'email_subject') v = ctx.email.subjectOption.id;
    if (ctx && q === 'ad_concept') v = ctx.ads.concept.id;
    if (ctx && q === 'ad_title') v = ctx.ads.titleOption.id;
    if (v != null) out[q] = v;
  }
  return out;
}
function selection(ctx = lastCtx) { const out = {}; for (const a of Object.keys(TARGETS)) Object.assign(out, selectionFor(a, ctx)); for (const q of ['segment', 'personality']) { const v = choice(S.R, effectiveO(), q); if (v != null) out[q] = v; } return out; }
function selectionLabels(target) { const out = {}; for (const [q, v] of Object.entries(selectionFor(target))) out[q] = typeof v === 'number' ? String(v) : optionLabel(q, v); return out; }
function lockTarget(target, reason) {
  const current = selectionFor(target);
  for (const q of TARGETS[target] || []) if (S.T[q] == null && current[q] != null) S.T[q] = current[q];
  S.locks[target] = { reason, t: Date.now() };
}
function unlockTarget(target) {
  for (const q of TARGETS[target] || []) delete S.T[q];
  delete S.locks[target];
  render('unlock');
  toast(`🔓 ${cap(TARGET_LABELS[target])} unlocked: Go back to your speech.`, 'ok');
  saveVersion({ reason: 'unlock', target, label: `🔓 ${TARGET_LABELS[target]} unlocked` });
}
function highlightTarget(target) { const panel = PANEL[TARGET_PANEL[target]]; if (panel) lightUp($(panel)); }
function renderLocks() {
  const byPanel = { brand: [], site: [], carousels: [], email: [], ads: [] };
  for (const [target, t] of Object.entries(S.locks)) if (byPanel[TARGET_PANEL[target]]) byPanel[TARGET_PANEL[target]].push([target, t]);
  // active style adjustments: one ribbon on each monitor the adjustment changes, right below the lock
  const adjustmentsByPanel = { site: [], brand: [], carousels: [], email: [], ads: [] };
  for (const a of S.adjustments) for (const x of a.pieces) adjustmentsByPanel[TV_PIECE[x]].push(a);
  for (const [panel, list] of Object.entries(byPanel)) {
    const e = $('locks-' + panel); if (!e) continue;
    // 3 or more locks on the same panel (only brand gets there) become a group in one line, not to cover the logo
    const html = (list.length >= 3
      ? `<span class="lock-group" title="Locked: what you say after does not change these pieces. Click on one of them to unlock.">${ic('lock')}${list.map(([target]) => `<button type="button" class="lock-chip lock-chip--mini" data-target="${target}" title="Unlock ${esc(TARGET_LABELS[target])}">${esc(TARGET_LABELS[target])}</button>`).join('<i>·</i>')}</span>`
      : list.map(([target, t]) => `<button type="button" class="lock-chip" data-target="${target}" title="Locked (${esc(t.reason)}): what you say after doesn't change that. Click to unlock.">${ic('lock')}${esc(TARGET_LABELS[target])} <span>✕</span></button>`).join(''))
      + adjustmentRibbons(adjustmentsByPanel[panel] || [], panel);
    if (e._html !== html) {
      const focused = e.contains(document.activeElement) && document.activeElement.classList.contains('adj-remove'); // ✕ removed by keyboard: focus follows the ribbon
      e.innerHTML = html; e._html = html;
      if (focused) { const x = e.querySelector('.adj-remove') || e.querySelector('.lock-chip'); if (x) x.focus({ preventScroll: true }); }
    }
  }
}

// body for /api/command: the description and today's palette colors (the server resolves "brand color" with them)
function brandColors(ctx = lastCtx) {
  const c = (ctx && ctx.brand && ctx.brand.colors) || {}, out = {};
  for (const k of ['bg', 'surf', 'ink', 'muted', 'pri', 'sec', 'acc']) if (typeof c[k] === 'string' && HEX.test(c[k])) out[k] = c[k];
  return out;
}
const requestCommand = (body) => window.JevKit.api('/api/command', { ...body, description: descriptionText(false), brand: { colors: brandColors() } }, { label: 'Command', silent: true });
// Jev's new choices for the piece ("keep" changes nothing); the answer also carries adjustment questions, left out here
function applyChoices(resp, target) {
  const changes = [], qs = TARGETS[target] || [];
  for (const [q, a] of Object.entries(resp.answers || {})) {
    if (qs.includes(q) && a && a.choice && a.choice !== 'keep') { S.T[q] = a.choice; changes.push({ q, id: a.choice, p: (a.probabilities || {})[a.choice] || 0 }); }
  }
  return changes;
}

async function executeCommand({ text, type, target, p, pTarget }) {
  if (!S.R.brand) return;
  let resp = null;
  if (!type || !target) { // typed command: the server routes and already decides the piece and adjustments in one call (sends today's choices of all pieces; the server filters by target)
    showLiveCommand(`${ic('target')}Understanding “${esc(text)}”…`, 'executing');
    try { resp = await requestCommand({ command: text, current: Object.assign({}, ...Object.keys(TARGETS).map(selectionLabels)) }); }
    catch (e) { showLiveCommand(`${ic('alert')}${esc(e.message)}`, 'error'); hideLiveCommand(4000); return; }
    type = resp.type; target = resp.target; p = resp.p_type; pTarget = resp.p_target;
    const hasAdjustment = adjustmentsFrom(resp).length > 0;
    if (hasAdjustment && !COMMAND_TYPES.includes(type)) type = 'edit_command'; // style requests should never enter the business description
    const seg = { text, type: type === 'describe_business' ? DESCRIPTION : type, target, typed: true };
    S.sessionSegs.push(seg); S.segs = S.base.concat(S.sessionSegs); renderSpeech();
    if (type === 'describe_business') { hideLiveCommand(); toast('This looks like a business description — it was added and everything is updating.'); scheduleRefresh(true); return; }
    if (type === 'other') { showLiveCommand(`${ic('chat')}Doesn’t sound like a request.`, 'error'); hideLiveCommand(3000); return; }
    if (type === 'edit_command' && TARGETS[target] && !resp.answers && !hasAdjustment) resp = null; // request the piece choices below
  }
  const name = TARGET_LABELS[target] || target;
  if (type === 'edit_command' && !resp) {
    // voice: the piece and free adjustments in one call. With target "all" or "none" the server may still find a style adjustment
    // ("all fonts uppercase"): so it is called BEFORE deciding to redo everything
    showLiveCommand(TARGETS[target] ? `${ic('target')}Changing <b>${esc(name)}</b>: “${esc(text)}”…` : `${ic('target')}Understanding “${esc(text)}”…`, 'executing');
    await saveVersion({ reason: 'speech' }); // guarantees the version before the command (doesn't duplicate if it already exists)
    try { resp = await requestCommand({ command: text, type, target, current: selectionLabels(target) }); }
    catch (e) {
      if (target !== 'all') { showLiveCommand(`${ic('alert')}I couldn’t apply it: ${esc(e.message)}`, 'error'); hideLiveCommand(5000); return; }
      resp = null; // no answer, "all" proceeds as before: redo everything with the request
    }
  }
  const fresh = adjustmentsFrom(resp);
  if (fresh.length) { await applyAdjustments(fresh, { text, target, resp }); return; } // free style: apply on top, without redoing anything
  if (target === 'all' && type === 'edit_command') { // if no style adjustment is possible, treat general styling as description and rebuild
    const seg = [...S.segs].reverse().find((x) => x.text === text); if (seg) seg.type = DESCRIPTION;
    renderSpeech(); showLiveCommand(`${ic('target')}General style: redoing everything with your request`, 'done'); hideLiveCommand(3500);
    S.lastSent = ''; scheduleRefresh(true); return;
  }
  if (!TARGETS[target]) { showLiveCommand(`${ic('target')}I understood a request, but not which piece to change. Say “change the logo...”, “change the colors...”, “the posts...”.`, 'error'); hideLiveCommand(5000); return; }
  if (type === 'lock') {
    lockTarget(target, 'fixed by you'); render('lock'); highlightTarget(target);
    showLiveCommand(`${ic('lock')}<b>${esc(cap(name))}</b> fixed: what you say after doesn't change that.`, 'done'); hideLiveCommand(4500);
    saveVersion({ reason: 'lock', target, label: `🔒 “${text}”` }); return;
  }
  if (type === 'undo') { await saveVersion({ reason: 'speech' }); await undoForTarget(target, text); return; }
  if (!resp) return;
  // library ("swap for another ready-made option"): Jev re-chooses the piece options, with "keep", and the piece stays locked
  showLiveCommand(`${ic('target')}Changing <b>${esc(name)}</b>: “${esc(text)}”…`, 'executing');
  await saveVersion({ reason: 'speech' }); // guarantees the version before the command (doesn't duplicate if it already exists)
  const changes = applyChoices(resp, target);
  lockTarget(target, 'your command');
  render('command'); highlightTarget(target);
  const txt = changes.length ? changes.slice(0, 4).map((m) => `${esc(META[m.q].label)}: <b>${esc(optionLabel(m.q, m.id))}</b> <span class="dim">${fmt.pct(m.p)}</span>`).join(' · ') : 'Jev thought it was already like this.';
  showLiveCommand(`${ic('target')}<b>${esc(cap(name))}</b> → ${txt} · ${ic('lock')}`, 'done'); hideLiveCommand(6500);
  saveVersion({ reason: 'command', target, label: `🎯 “${text}”` });
}
// the adjustments that belong to a router target: the piece's; for fonts, the type ones; for colors, the color ones
const TEXT_PROPS = ['box', 'size', 'weight', 'spacing', 'text_color', 'shadow', 'italic', 'alignment'];
function adjustmentForTarget(target) {
  if (ADJUSTABLE_PIECES.includes(target)) return (a) => a.pieces.includes(target);
  if (target === 'fonts') return (a) => TEXT_PROPS.includes(a.prop);
  if (target === 'colors') return (a) => a.prop === 'background' || a.prop === 'text_color';
  return null;
}
const recipes = new Map(); // recipes already read in this session (voice undo compares the adjustments of each version)
function recipeCache(vid) {
  const k = V.id + '/' + vid;
  if (!recipes.has(k)) recipes.set(k, recipeFrom(vid).catch((e) => { recipes.delete(k); throw e; }));
  return recipes.get(k);
}
// "bring back X from before": the most recent version where X was different — in library choices or in X's adjustments
async function undoForTarget(target, text) {
  const name = TARGET_LABELS[target] || target, qs = TARGETS[target] || [], touches = adjustmentForTarget(target);
  const selOf = (sel) => JSON.stringify(qs.map((q) => sel[q]));
  const adjustmentsSignature = (list) => JSON.stringify(list.filter(touches).map((a) => [a.id, a.value]));
  const current = selOf(selectionFor(target));
  const hasAdjustments = !!touches && (S.adjustments.some(touches) || V.list.some((v) => v.reason === 'adjustment')); // no adjustment in the project, don't read recipes
  const currentAdjustments = hasAdjustments ? adjustmentsSignature(S.adjustments) : '';
  let previous = null, previousAdjustments = null;
  for (const v of [...V.list].reverse()) {
    const diffSel = v.sel && qs.some((q) => v.sel[q] != null) && selOf(v.sel) !== current;
    let versionAdjustments = null;
    if (hasAdjustments) { try { versionAdjustments = adjustmentsValid((await recipeCache(v.id)).adjustments).filter(touches); } catch { /* no recipe: library alone counts */ } }
    if (diffSel || (versionAdjustments && adjustmentsSignature(versionAdjustments) !== currentAdjustments)) { previous = v; previousAdjustments = versionAdjustments; break; }
  }
  if (!previous) { showLiveCommand(`${ic('undo')}I couldn't find an earlier version of <b>${esc(name)}</b>.`, 'error'); hideLiveCommand(4500); return; }
  const changedSel = !!previous.sel && qs.some((q) => previous.sel[q] != null) && selOf(previous.sel) !== current;
  if (changedSel) {
    for (const q of qs) if (previous.sel[q] != null) S.T[q] = previous.sel[q];
    S.locks[target] = { reason: `went back to the v${previous.n}`, t: Date.now() };
  }
  const touchedPieces = previousAdjustments ? piecesOf([...S.adjustments.filter(touches), ...previousAdjustments]) : [];
  if (previousAdjustments) S.adjustments = S.adjustments.filter((a) => !touches(a)).concat(previousAdjustments);
  render('undo'); highlightTarget(target); highlightPieces(touchedPieces);
  showLiveCommand(`${ic('undo')}<b>${esc(cap(name))}</b> back as in <b>v${previous.n}</b>${changedSel ? ` · ${ic('lock')}` : ''}`, 'done'); hideLiveCommand(5000);
  saveVersion({ reason: 'undo', target, label: `↩ “${text}” (v${previous.n})` });
}

// ------------------------------------------------------------------ versions: each state becomes a recipe stored on the server
const V = { id: null, creating: null, list: [], lastSig: '', timer: 0 };
function newProject() { V.id = null; V.creating = null; V.list = []; V.lastSig = ''; clearTimeout(V.timer); renderVersions(); if (new URLSearchParams(location.search).get('project')) history.replaceState(null, '', location.pathname); }
async function ensureProject() {
  if (V.id) return V.id;
  if (!V.creating) V.creating = window.JevKit.api('/api/projects', { name: lastCtx ? lastCtx.name : '' }, { silent: true }).then((r) => { V.id = r.id; history.replaceState(null, '', `?project=${r.id}`); return r.id; }).finally(() => { V.creating = null; });
  return V.creating;
}
function compactR(R) {
  const out = {};
  for (const [g, ans] of Object.entries(R || {})) {
    out[g] = {};
    for (const [q, a] of Object.entries(ans || {})) {
      const c = { ...a };
      if (a && a.probabilities) { c.probabilities = {}; for (const [k, v] of Object.entries(a.probabilities)) if (v >= 0.0005) c.probabilities[k] = Math.round(v * 10000) / 10000; }
      out[g][q] = c;
    }
  }
  return out;
}
function scheduleVersion(reason, extra = {}) { clearTimeout(V.timer); V.timer = setTimeout(() => saveVersion({ reason, ...extra }), 900); }
function lastSentence() { const x = [...S.segs].reverse().find((y) => y.type === DESCRIPTION); return x ? x.text : descriptionText(false); }
// what distinguishes one state from another (a speech that changed nothing doesn't become a new version)
const stateSignature = (sel, ctx) => JSON.stringify([sel, S.manualName, Object.keys(S.ai).sort(), Object.keys(S.locks).sort(), ctx ? ctx.name : '', S.adjustments.map((a) => [a.id, a.value])]);
async function saveVersion({ reason, target = '', label = '' }) {
  const ctx = lastCtx;
  if (!ctx || !S.R.brand || !S.R.site) return;
  const sel = selection(ctx);
  const sig = stateSignature(sel, ctx);
  if (sig === V.lastSig && ['speech', 'version', 'ai'].includes(reason)) return;
  V.lastSig = sig;
  let id;
  try { id = await ensureProject(); } catch { return; }
  const c = ctx.brand.colors;
  const recipe = { v: 1, R: compactR(S.R), O: S.O, T: S.T, locks: S.locks, text: descriptionText(false), manualName: S.manualName, ai: S.ai, now: S.now.toISOString(), adjustments: S.adjustments };
  const summary = { name: ctx.name, segment: ctx.pack.label, colors: [c.pri, c.sec, c.acc, c.bg, c.ink], font: ctx.brand.fontConfig.name, palette: ctx.brand.palette.label, title: ctx.site.title };
  const versionLabel = label || `🎙️ “${lastSentence().slice(0, 90)}${lastSentence().length > 90 ? '…' : ''}”`;
  try {
    const r = await window.JevKit.api(`/api/projects/${id}/versions`, { reason: reason, target, label: versionLabel, summary, sel, recipe, logo_svg: logoSVG(ctx, { className: 'logo-v' }) }, { silent: true });
    V.list.push(r.version);
    renderVersions(true);
  } catch { /* saving a version is a bonus: if it fails, the studio keeps going */ }
}
function when(t) { const d = new Date(t); return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
function renderVersions(fresh = false) {
  const b = $('b-versions'); if (b) b.innerHTML = `${ic('versions')}<span>Versions</span>${V.list.length ? `<b>${V.list.length}</b>` : ''}`;
  if (fresh && b) { b.classList.remove('fresh'); void b.offsetWidth; b.classList.add('fresh'); }
  const body = $('vs-body');
  if (!body || !$('versions').classList.contains('open')) return;
  $('vs-summary').textContent = V.list.length ? `${V.list.length} versions · project ${V.id}` : 'no version yet';
  if (!V.list.length) { body.innerHTML = '<p class="vs-empty">Speak, simulate speech, or give a command. Each version is saved here.</p>'; return; }
  const pieces = ['logo', 'colors', 'fonts', 'site', 'carousels', 'email', 'ads'];
  body.innerHTML = [...V.list].reverse().map((v) => {
    const colors = (v.summary && v.summary.colors) || [];
    return `<div class="vs-item m-${esc(v.reason)}" data-v="${v.id}">
      <div class="vs-top"><b>v${v.n}</b><span class="vs-t">${when(v.t)}</span>${v.target ? `<span class="vs-target">${esc(TARGET_LABELS[v.target] || v.target)}</span>` : ''}</div>
      <div class="vs-label">${esc(v.label)}</div>
      <div class="vs-vis"><div class="vs-logo" data-logo="${v.id}" style="background:${esc(colors[3] || '#fff')}">${v.logo ? '' : '—'}</div><div class="vs-colors">${colors.map((h) => `<i style="background:${esc(h)}"></i>`).join('')}</div></div>
      <div class="vs-actions"><button type="button" data-action="all">${ic('undo')}Everything</button>${pieces.map((a) => `<button type="button" data-action="${a}" title="Restore only ${esc(TARGET_LABELS[a])} of this version (and lock)">${esc(TARGET_LABELS[a])}</button>`).join('')}<button type="button" data-action="download-site" title="Download the website of this version">${ic('download')}site</button><button type="button" data-action="download-logo" title="Download the logo of this version in SVG">${ic('download')}logo</button></div>
    </div>`;
  }).join('');
  loadLogos();
}
const logoCache = new Map();
// the thumbnail SVG comes from the server: it only enters the page after passing a closed list of elements and attributes
const SVG_OK = new Set(['svg', 'g', 'defs', 'title', 'desc', 'path', 'circle', 'rect', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'textPath',
  'linearGradient', 'radialGradient', 'stop', 'pattern', 'clipPath', 'mask', 'filter', 'feTurbulence', 'feColorMatrix', 'feDisplacementMap', 'feComposite',
  'feGaussianBlur', 'feOffset', 'feFlood', 'feBlend', 'feMerge', 'feMergeNode']);
function safeSvg(txt) {
  const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root || root.nodeName !== 'svg' || doc.getElementsByTagName('parsererror').length) return null;
  const clean = (el) => {
    for (const a of [...el.attributes]) {
      const n = a.name.toLowerCase(), v = a.value;
      if (n.startsWith('on') || /javascript:|data:/i.test(v) || (/(^|:)href$/.test(n) && !v.startsWith('#')) || /url\(\s*['"]?(?!#)/i.test(v)) el.removeAttribute(a.name);
    }
    for (const f of [...el.children]) { if (SVG_OK.has(f.nodeName)) clean(f); else f.remove(); }
  };
  clean(root);
  return document.importNode(root, true);
}
async function loadLogos() {
  for (const logoEl of document.querySelectorAll('#vs-body .vs-logo[data-logo]')) {
    const vid = logoEl.dataset.logo, meta = V.list.find((v) => v.id === vid);
    if (!meta || !meta.logo) continue;
    const key = V.id + '/' + vid;
    let svg = logoCache.get(key);
    if (!svg) { try { const r = await fetch(`/api/projects/${V.id}/versions/${vid}/logo`); if (!r.ok) continue; svg = await r.text(); logoCache.set(key, svg); } catch { continue; } }
    const node = safeSvg(svg);
    if (node) logoEl.replaceChildren(node);
  }
}
async function recipeFrom(vid) { const r = await window.JevKit.api(`/api/projects/${V.id}/versions/${vid}`, undefined, { silent: true }); return r.recipe; }
function ctxFromRecipe(rc) {
  const ctx = build({ R: rc.R, O: { ...(rc.O || {}), ...(rc.T || {}) }, text: rc.text || '', manualName: rc.manualName || '', ai: rc.ai || {}, now: new Date(rc.now || Date.now()) });
  ctx.adjustments = adjustmentsValid(rc.adjustments); // the downloaded website of a version carries that version's adjustments
  return ctx;
}
function applyRecipe(rc) {
  stopInputs();
  S.gen++;
  if (S.ctrl) try { S.ctrl.abort(); } catch { /* ok */ }
  Object.assign(S, { R: rc.R || {}, O: rc.O || {}, T: rc.T || {}, locks: rc.locks || {}, manualName: rc.manualName || '', ai: rc.ai || {}, now: new Date(rc.now || Date.now()), adjustments: adjustmentsValid(rc.adjustments),
    final: rc.text || '', partial: '', base: [], sessionSegs: rc.text ? [{ text: rc.text, type: DESCRIPTION }] : [], sessionKnown: '', source: 'version', example: null, inFlight: false, pending: false, lastSent: '' });
  S.segs = S.base.concat(S.sessionSegs);
  $('name').value = S.manualName || '';
  renderSpeech();
  render('version');
  PANELS.forEach((id2) => lightUp($(id2)));
}
async function versionAction(vid, action) {
  const meta = V.list.find((v) => v.id === vid); if (!meta) return;
  try {
    if (action === 'all') {
      applyRecipe(await recipeFrom(vid));
      toast(`Restored version ${meta.n}.`, 'ok');
      saveVersion({ reason: 'restore', label: `Restored version ${meta.n}` });
    } else if (TARGETS[action]) {
      // the piece as it was in that version: the library choices and, if the project uses adjustments, that version's adjustments
      const touches = adjustmentForTarget(action);
      const aj = touches && (S.adjustments.some(touches) || V.list.some((v) => v.reason === 'adjustment')) ? adjustmentsValid((await recipeCache(vid)).adjustments).filter(touches) : null;
      for (const q of TARGETS[action]) if (meta.sel && meta.sel[q] != null) S.T[q] = meta.sel[q];
      if (aj) S.adjustments = S.adjustments.filter((a) => !touches(a)).concat(aj);
      S.locks[action] = { reason: `from v${meta.n}`, t: Date.now() };
      render('restore'); highlightTarget(action);
      toast(`↩ ${cap(TARGET_LABELS[action])} from v${meta.n} applied and locked.`, 'ok');
      saveVersion({ reason: 'restore', target: action, label: `↩ ${TARGET_LABELS[action]} from v${meta.n}` });
    } else if (action === 'download-site') {
      const ctx = ctxFromRecipe(await recipeFrom(vid));
      const html = await exportSiteHTML(ctx);
      downloadFile(html, `site-${ctx.handle}-v${meta.n}.html`, 'text/html');
    } else if (action === 'download-logo') {
      const ctx = ctxFromRecipe(await recipeFrom(vid));
      downloadFile(await exportLogo(ctx), `logo-${ctx.handle}-v${meta.n}.svg`, 'image/svg+xml');
    }
  } catch (e) { toast(`I couldn't open v${meta.n}: ${e.message}`, 'err'); }
}
async function exportLogo(ctx) {
  let css = '';
  for (const k of [...(ctx.brand.fontConfig.embedded || []), ...(ctx.brand.extraFonts || [])]) for (const f of EMBEDDED_FONTS[k] || []) css += `@font-face{font-family:"${f.family}";src:url("${await dataURI('fonts/' + f.file)}") format("woff2");font-weight:${f.weight};font-style:${f.style}}`;
  const svg = logoSVG(ctx, { className: 'logo' });
  return svg.replace(/^<svg([^>]*)>/, (m, a) => `<svg${/xmlns=/.test(a) ? '' : ' xmlns="http://www.w3.org/2000/svg"'}${a}><style>${css}</style>`);
}
function downloadFile(content, name, type) {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
  const a = el('a', { href: url, download: name }); document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
  toast(`⬇️ ${name}`, 'ok');
}
async function openVersions() {
  $('versions').classList.add('open'); $('versions').setAttribute('aria-hidden', 'false'); $('vs-backdrop').classList.add('open');
  renderVersions();
  try {
    const r = await window.JevKit.api('/api/projects', undefined, { silent: true });
    const others = (r.projects || []).filter((x) => x.id !== V.id).slice(0, 12);
    $('vs-projects').innerHTML = others.length ? `<div class="vs-previous-title">Previous projects</div>` + others.map((x) => `<button type="button" class="vs-proj" data-project="${x.id}" title="Open the latest version of this project">${(x.colors || []).slice(0, 3).map((h) => `<i style="background:${esc(h)}"></i>`).join('')}<b>${esc(x.name || 'no name')}</b><span>${esc(x.segment || '')} · ${x.n} versions</span></button>`).join('') : '';
  } catch { $('vs-projects').innerHTML = ''; }
}
function closeVersions() { restoreFocus($('versions'), 'b-versions'); $('versions').classList.remove('open'); $('versions').setAttribute('aria-hidden', 'true'); $('vs-backdrop').classList.remove('open'); }
async function openProject(id, quiet = false) {
  try {
    const r = await window.JevKit.api(`/api/projects/${id}`, undefined, { silent: true });
    const pj = r.project;
    if (!pj.versions.length) throw new Error('empty project');
    newSpeech();
    V.id = pj.id; V.list = pj.versions;
    history.replaceState(null, '', `?project=${pj.id}`);
    const latest = pj.versions[pj.versions.length - 1];
    applyRecipe(await recipeFrom(latest.id));
    V.lastSig = stateSignature(selection(), lastCtx);
    renderVersions();
    if (!quiet) toast(`📂 ${pj.name || 'Project'}: v${latest.n} of ${pj.versions.length}.`, 'ok');
  } catch (e) { toast(`I couldn't open the project: ${e.message}`, 'err'); }
}

// ------------------------------------------------------------------ hooks for e2e tests
function expose(ctx) {
  window.studio = window.studio || {};
  const E = (q) => choice(S.R, effectiveO(), q);
  window.studio.last = {
    segment: ctx.segmentId, personality: ctx.personality.id, audience: ctx.audience.id, objective: ctx.objective.id, price: ctx.priceLevel, difference: ctx.difference,
    palette: ctx.brand.palette.id, font: ctx.brand.font.id, icon: ctx.icon.id, shape: ctx.brand.shape, layout: ctx.brand.layout, slogan: ctx.brand.slogan,
    hero: ctx.site.hero, title: ctx.site.title, cta: ctx.site.cta.id, image: ctx.site.illustration, button: ctx.site.button, sections: ctx.site.sections, seals: ctx.site.seals,
    posts: ctx.posts.map((P) => ({ format: P.format, hook: P.hook, hookOption: P.hookOption.id, background: P.background, caption: P.caption })),
    carouselStyle: ctx.carouselStyle.id, offer: ctx.offer ? ctx.offer.id : null,
    email: { type: ctx.email.type.id, subject: ctx.email.subject, preheader: ctx.email.preheader, header: ctx.email.header, hero: ctx.email.hero, blocks: ctx.email.blocks, cta: ctx.email.cta.text, signature: { ...ctx.email.signature } },
    ads: { concept: ctx.ads.concept.id, title: ctx.ads.title, style: ctx.ads.style, cta: ctx.ads.cta.text, seal: ctx.ads.seal, background: ctx.ads.background, animation: ctx.ads.animation },
    name: ctx.name, nameSource: ctx.nameSource, city: ctx.city ? ctx.city.name : null, overrides: Object.keys(S.O).length, ai: { ...S.ai },
    locks: { ...S.T }, lockedPieces: Object.keys(S.locks), casing: ctx.brand.nameCase, logoStyle: ctx.brand.style || null,
    raw: { hero: E('hero'), palette: E('palette') },
  };
}
window.studio = {
  get state() { return { updates: S.updates, speechUpdates: S.speechUpdates, inFlight: S.inFlight, pending: S.pending, last: S.last, history: S.history.slice(-40), groups: Object.keys(S.R), writing: !!(S.writing && S.writing.active), simulating: !!(S.sim && S.sim.active), microphone: mic.isOn, text: currentText(), source: S.source }; },
  siteHtml: () => (lastCtx ? exportSiteHTML() : null),
  get versions() { return { project: V.id, n: V.list.length, list: V.list.map((v) => ({ id: v.id, n: v.n, reason: v.reason, target: v.target, label: v.label })) }; },
  get segments() { return S.segs.map((x) => ({ text: x.text, type: x.type, target: x.target || null })); },
  get adjustments() { return JSON.parse(JSON.stringify(S.adjustments)); },
  // no type/target = typed command (the server routes it); with type/target = voice path (as if the router had decided)
  command: (t, type, target) => enqueueCommand(type && target ? { text: t, type, target, p: 1, pTarget: 1 } : { text: t }),
  force: (q, id) => { S.T[q] = id; render('test'); return lastCtx && lastCtx.brand.style; }, // test hook
  release: (q) => { delete S.T[q]; render('test'); },
  get commandQueue() { return S.commandQueue; },
};

// ------------------------------------------------------------------ eventos
function wireEvents() {
  $('mic').addEventListener('click', clickMic);
  $('b-another').addEventListener('click', anotherVersion);
  $('b-back').addEventListener('click', () => { S.O = {}; $('b-back').hidden = true; render('version'); toast('Back to Jev\'s most likely choices.'); });
  $('b-xray').addEventListener('click', () => ($('xray').classList.contains('open') ? closeXray() : openXray()));
  $('b-versions').addEventListener('click', () => ($('versions').classList.contains('open') ? closeVersions() : openVersions()));
  $('vs-close').addEventListener('click', closeVersions);
  $('vs-backdrop').addEventListener('click', closeVersions);
  $('vs-body').addEventListener('click', (e) => { const b = e.target.closest('button[data-action]'); if (!b) return; versionAction(b.closest('[data-v]').dataset.v, b.dataset.action); });
  $('vs-projects').addEventListener('click', (e) => { const b = e.target.closest('[data-project]'); if (b) { closeVersions(); openProject(b.dataset.project); } });
  $('b-new').addEventListener('click', () => { stopInputs(); newSpeech(); document.querySelectorAll('#chips .jev-chip').forEach((c) => c.classList.remove('active')); toast('New business: speak or simulate. The previous project is stored in Versions.'); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.lock-chip'); if (b) unlockTarget(b.dataset.target);
    const x = e.target.closest('.adj-remove'); if (x) removeAdjustment(x.dataset.id);
  });
  $('command-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = normalizeText($('command').value);
    if (wordCount(t) < 2) { toast('Write the adjustment, e.g., “change the logo to become like a brewery seal”.'); $('command').focus(); return; }
    if (!S.R.brand) { toast('Create something first: Speak, simulate a line, or enter the business description.'); return; }
    $('command').value = '';
    enqueueCommand({ text: t });
  });
  $('rx-close').addEventListener('click', closeXray);
  $('rx-backdrop').addEventListener('click', closeXray);
  $('b-ai').addEventListener('click', writeWithAI);
  $('b-download').addEventListener('click', downloadSite);
  $('b-expand-carousels').addEventListener('click', () => expandPiece('carousels'));
  $('b-expand-email').addEventListener('click', () => expandPiece('email'));
  $('b-expand-ads').addEventListener('click', () => expandPiece('ads'));
  $('b-email-html').addEventListener('click', downloadEmail);
  $('b-copy-signature').addEventListener('click', copySignature);
  $('b-download-ads').addEventListener('click', downloadAds);
  $('mp-close').addEventListener('click', closeExpanded);
  $('modal-piece').addEventListener('mousedown', (e) => { if (e.target.id === 'modal-piece') closeExpanded(); });
  $('b-expand').addEventListener('click', openSiteModal);
  $('modal-close').addEventListener('click', () => { $('modal-site').hidden = true; });
  $('modal-download').addEventListener('click', downloadSite);
  $('modal-site').addEventListener('mousedown', (e) => { if (e.target.id === 'site-modal') $('modal-site').hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('modal-site').hidden = true; closeExpanded(); closeXray(); closeVersions(); } });
  let tNome;
  $('name').addEventListener('input', () => { clearTimeout(tNome); tNome = setTimeout(() => { S.manualName = $('name').value.replace(/\s+/g, ' ').trim().slice(0, 32); render('name'); }, 160); });
  let tTexto;
  $('text').addEventListener('input', () => {
    clearTimeout(tTexto);
    tTexto = setTimeout(() => {
      const t = $('text').value.replace(/\s+/g, ' ').trim();
      if (S.source !== 'text') { stopInputs(); newSpeech(); document.querySelectorAll('#chips .jev-chip').forEach((c) => c.classList.remove('active')); }
      onSpeech(t.slice(0, 3000), '', 'text');
    }, 350);
  });
  $('type-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = $('text').value.replace(/\s+/g, ' ').trim();
    if (wordCount(t) < 2) { toast('Write at least a few words about your business.'); $('text').focus(); return; }
    if (S.source !== 'text') { stopInputs(); newSpeech(); }
    onSpeech(t.slice(0, 3000), '', 'text'); // builds the description segment; otherwise ?text= (value without input event) would generate nothing
    scheduleRefresh(true);
  });
  $('text').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('type-form').requestSubmit(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (S.sim && S.sim.active) S.sim.pause(); if (mic.isOn) { mic.stop(true); toast('Microphone off while this tab was in the background.'); } }
    else if (S.sim) S.sim.resume();
  });
  const ro = new ResizeObserver(() => fitScale());
  ro.observe($('site-vp'));
  window.addEventListener('resize', fitScale);
  $('carousels-grid').addEventListener('click', (e) => { const l = e.target.closest('.ig-leg'); if (l) l.classList.toggle('open'); });
}

async function init() {
  buildTape();
  wireEvents();
  uiMic();
  try { CFG = await window.JevKit.api('/api/config', undefined, { silent: true }); }
  catch { toast('I couldn\'t load the studio, reload the page in a few seconds.', 'err'); }
  if (CFG.local && CFG.local.enabled === false) $('b-ai').style.display = 'none'; // no local AI model on this server
  const chips = $('chips');
  for (const ex of CFG.examples || []) {
    // each sample speech is a radio cartridge: the emoji of the example becomes the sticker and the name goes on the label
    const m = /^(\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}]*)\s*(.*)$/u.exec(ex.label);
    const parts = m ? [el('span', { class: 'cart-emo', 'aria-hidden': 'true', text: m[1] }), el('span', { class: 'cart-rot', text: m[2].replace(' · ', '\u00a0· ') })] : [el('span', { class: 'cart-rot', text: ex.label })];
    chips.append(el('button', { class: 'jev-chip' + (ex.pair ? ' jev-chip--paired' : ''), type: 'button', 'data-id': ex.id, title: ex.pair ? `It says the same thing that “${(CFG.examples.find((x) => x.id === ex.pair) || {}).label}” in Other Words` : ex.text, onclick: () => simulate(ex) }, parts));
  }
  const qs = new URLSearchParams(location.search);
  if (/^[a-z0-9]{10}$/.test(qs.get('project') || '')) openProject(qs.get('project'), true);
  else if (qs.get('example')) { const ex = (CFG.examples || []).find((x) => x.id === qs.get('example')); if (ex) simulate(ex); }
  else if (qs.get('text')) { $('text').value = qs.get('text').slice(0, 3000); $('type-form').requestSubmit(); }
}
init();
