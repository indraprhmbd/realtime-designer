// 3 Instagram carousels (6 square slides each) from Jev's decisions: format, cover, selling point,
// colors, item, caption and call to action per carousel; ONE visual style for the whole series (ctx.carouselStyle).
// The slide drawing lives in carousel-slide.mjs; here are the Instagram frame, the expanded showcase,
// the caption and the navigation (arrows, dots, drag). Auto-advance is pure CSS (paused on hover and interaction).
import { esc, cap } from './util.mjs';
import { symbolSVG } from './brand.mjs';
import { svgIcon, UI } from '../lib/icons.mjs';
import { FORMATS, BACKGROUNDS, CAPTIONS } from '../lib/library.mjs';
import { NL, slide, prepare, ANG, refit, clearMeasures } from './carousel-slide.mjs';
import { adjustmentStyles } from './adjustments-css.mjs';

const SLOT = 3.4; // seconds per slide in the auto-advance
const icUI = (id, cls = '', width = 1.9) => svgIcon(UI[id] || UI.arrow, { size: 24, width, cls });
const dd = (n) => String(n).padStart(2, '0');
const LABEL_BG = Object.fromEntries(BACKGROUNDS.map((f) => [f.id, f.label]));
const LABEL_CAPTION = Object.fromEntries((CAPTIONS || []).map((f) => [f.id, f.label]));

// ------------------------------------------------------------------ API
function slideHTML(ctx, i, k, op = {}) {
  return slide(ctx, i, k, op);
}

function captionHTML(ctx, i) {
  const P = ctx.posts[i];
  return `<b class="car-caption-handle">${esc(ctx.handle)}</b> <span data-field="caption${P.number}">${esc(P.caption)}</span> <span class="car-tags">${esc(P.tags)}</span>`;
}

export function carouselHTML(ctx, i, op = {}) {
  const P = ctx.posts[i];
  const prep = prepare(ctx, i);
  const pref = op.prefix || 'p';
  const slides = Array.from({ length: NL }, (_, k) => slide(ctx, i, k, { prep, pref })).join('');
  const fmt = (FORMATS[P.format] || { label: P.format }).label;
  const local = ctx.city ? `${ctx.city.name}, ${ctx.city.region}` : ctx.pack.label;
  const dots = Array.from({ length: NL }, (_, k) => `<button type="button" class="car-dot" data-go="${k}" aria-label="Go to slide ${k + 1}"></button>`).join('');
  const nums = Array.from({ length: NL }, (_, k) => `<i>${k + 1}</i>`).join('');
  // style adjustments (case, weight, color…): <style> scoped to the slides (op.hideAdjustments when the caller already added it)
  const adj = op.hideAdjustments ? '' : adjustmentStyles(ctx.adjustments, 'carousels', ctx);
  return `<div class="car" data-post="${i}" data-format="${esc(P.format)}" data-style="${esc(prep.style)}" data-bg="${esc(P.background)}" style="--car-dur:${(SLOT * NL).toFixed(1)}s;--car-delay:${(0.9 + i * 1.1).toFixed(1)}s">${adj}`
    + `<div class="car-head"><span class="car-av">${symbolSVG(ctx, { size: 24, className: 'car-av-s' })}</span><span class="car-who"><b>${esc(ctx.handle)}</b><small>${esc(local)}</small></span><span class="car-more" aria-hidden="true"><i></i><i></i><i></i></span></div>`
    + `<div class="car-stage" tabindex="0" role="group" aria-roledescription="carousel" aria-label="Carousel ${P.number} · ${esc(fmt)} · ${NL} slides">`
    + `<div class="car-track car-anim">${slides}</div>`
    + `<div class="car-count" aria-hidden="true"><span class="car-count-roll"><span class="car-count-n car-anim">${nums}</span></span>/${NL}</div>`
    + `<button type="button" class="car-arrow car-prev" aria-label="Previous slide">${icUI('arrow', '', 2.4)}</button><button type="button" class="car-arrow car-next" aria-label="Next slide">${icUI('arrow', '', 2.4)}</button>`
    + `</div>`
    + `<div class="car-actions"><span class="car-actions-left">${icUI('heart')}${icUI('comment')}${icUI('send')}</span><span class="car-dots">${dots}<b class="car-dot-on car-anim"></b></span><span class="car-actions-right">${icUI('save')}</span></div>`
    + `<div class="car-caption">${captionHTML(ctx, i)}</div>`
    + `</div>`;
}

// large showcase of the 3 carousels (~1280 px modal): each carousel in a row, with the post on the phone,
// the 6 large slides, the caption and the data for each of Jev's decisions
export function carouselsExpandedHTML(ctx) {
  const c = ctx.brand.colors;
  const est = ctx.carouselStyle || { id: 'editorial', label: 'Editorial' };
  const swatches = [['Primary', c.pri], ['Secondary', c.sec], ['Highlight', c.acc], ['Background', c.bg], ['Text', c.ink]];
  const top = `<header class="car-exp-top">
    <div class="car-exp-id">${symbolSVG(ctx, { size: 56, className: 'car-exp-sym' })}<div><small>carousel kit · Instagram</small><h2>${esc(ctx.name)}</h2><p>${esc(ctx.pack.desc)}${esc(ctx.inCity || '')}</p></div></div>
    <dl class="car-exp-facts"><div><dt>Series style</dt><dd>${esc(est.label)}</dd></div><div><dt>Parts</dt><dd>3 carousels · ${3 * NL} slides</dd></div><div><dt>Format</dt><dd>1:1 · 1080 × 1080</dd></div><div><dt>Fonts</dt><dd>${esc(ctx.brand.fontConfig.name || '')}</dd></div></dl>
    <div class="car-exp-pal">${swatches.map(([n, h]) => `<span style="--sw:${h}" title="${n} ${h}"><i></i><small>${esc(n)}</small></span>`).join('')}</div>
  </header>`;
  const rows = ctx.posts.map((P, i) => {
    const prep = prepare(ctx, i);
    const fmt = (FORMATS[P.format] || { label: P.format }).label;
    const slides = prep.plan.map((d, k) => `<figure class="car-exp-fig"><div class="car-exp-slide">${slide(ctx, i, k, { prep, pref: 'a' })}</div><figcaption><b>${dd(k + 1)}</b>${esc(d.label && k > 0 && k < NL - 1 ? d.label : k === 0 ? 'Cover' : 'Call')}</figcaption></figure>`).join('');
    const data = [
      ['Format', fmt],
      ['Cover', `“${P.hook}”`],
      ['What sets us apart', `${(ANG[P.angle] || [P.angle])[0]}: ${cap(P.angleText || '')}`],
      ['Colors', LABEL_BG[P.background] || P.background],
      ['Featured Item', `${P.item.name} · ${P.item.price}`],
      ['Caption type', LABEL_CAPTION[P.captionStyle] || P.captionStyle || ''],
      ['Final call', P.cta.text],
    ].filter(([, v]) => v);
    return `<section class="car-exp-row" data-post="${i}">
      <div class="car-exp-head"><span class="car-exp-n">${dd(P.number)}</span><div><h3>Carousel ${P.number} · ${esc(fmt)}</h3><p>${esc(cap(P.role && P.role.jev ? P.role.jev : ''))}</p></div></div>
      <div class="car-exp-body">
        <div class="car-exp-phone"><div class="car-exp-screen"><div class="car-exp-bar"><span>9:41</span><i></i></div>${carouselHTML(ctx, i, { pref: 'f', hideAdjustments: true })}</div></div>
        <div class="car-exp-grid">${slides}</div>
        <dl class="car-exp-data">${data.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}<div class="car-exp-cap"><dt>Caption</dt><dd>${captionHTML(ctx, i)}</dd></div></dl>
      </div>
    </section>`;
  }).join('');
  return `<div class="car-exp${c.dark ? ' car-exp-dark' : ''}" style="--exp-pri:${c.pri};--exp-acc:${c.acc};--fd:${esc(ctx.brand.fontConfig.display)};--fb:${esc(ctx.brand.fontConfig.body)};--dw:${ctx.brand.fontConfig.display_weight}">${adjustmentStyles(ctx.adjustments, 'carousels', ctx)}${top}${rows}</div>`;
}

// ------------------------------------------------------------------ navigation (idempotent; a single listener per root)
const WAIT = 6500; // resumes auto-advance after a period of inactivity (one timer per carousel)

function currentPos(car) {
  const stage = car.querySelector('.car-stage'), track = car.querySelector('.car-track');
  if (!stage || !track) return 0;
  const w = stage.getBoundingClientRect().width || 1;
  const x = track.getBoundingClientRect().left - stage.getBoundingClientRect().left;
  return { k: Math.max(0, Math.min(NL - 1, Math.round(-x / w))), x, w };
}
function manual(car) {
  if (car.classList.contains('car-manual')) return +car.dataset.k || 0;
  const { k, x, w } = currentPos(car);
  // freeze exactly where it is (no jump) and then move
  car.style.setProperty('--dx', `${x + k * w}px`);
  car.style.setProperty('--k', k);
  car.dataset.k = k;
  car.classList.add('car-manual', 'car-snap');
  void car.offsetWidth;
  car.classList.remove('car-snap');
  car.style.setProperty('--dx', '0px');
  return k;
}
function goTo(car, k) {
  const target = ((k % NL) + NL) % NL;
  car.style.setProperty('--k', target);
  car.style.setProperty('--dx', '0px');
  car.dataset.k = target;
  const n = car.querySelector('.car-count-n');
  if (n) n.style.setProperty('--k', target);
  scheduleResume(car);
}
function scheduleResume(car) {
  clearTimeout(car.__carT);
  car.__carT = setTimeout(() => {
    car.__carT = null;
    if (!car.isConnected) return;
    if (car.matches(':hover') || car.classList.contains('car-dragging')) { scheduleResume(car); return; }
    const k = +car.dataset.k || 0;
    car.style.setProperty('--car-delay', `${(-k * SLOT).toFixed(2)}s`);
    car.classList.remove('car-manual');
  }, WAIT);
}

// Titles are measured on canvas. If the brand font had not loaded when the HTML was built,
// load it and refit the sizes in place. Runs on every call (the app redraws into the same root), but only works
// when a font is missing: with everything loaded, the build-time measurement was already right.
function refitWhenLoaded(r) {
  if (typeof document === 'undefined' || !document.fonts || !r.querySelectorAll) return;
  const missing = new Set();
  for (const el of r.querySelectorAll('[data-fit]')) {
    const f = el.getAttribute('data-fit').split('|'), spec = `${f[8]} 40px ${f[9]}`;
    try { if (!document.fonts.check(spec)) missing.add(spec); } catch { /* invalid font: ignore */ }
  }
  if (!missing.size) return;
  Promise.all([...missing].map((f) => document.fonts.load(f).catch(() => null))).then(() => { clearMeasures(); refit(r); });
}

export function activateCarousels(root) {
  const r = root || document;
  refitWhenLoaded(r);
  if (r.__carActive) return;
  r.__carActive = true;
  r.addEventListener('click', (e) => {
    const target = e.target.closest && e.target.closest('.car-arrow, .car-dot, .car-caption');
    if (!target || !r.contains(target)) return;
    const car = target.closest('.car');
    if (!car) return;
    if (target.classList.contains('car-caption')) { target.classList.toggle('car-caption-open'); return; }
    if (car.__carDragged) { car.__carDragged = false; return; }
    const k = manual(car);
    if (target.classList.contains('car-dot')) goTo(car, +target.dataset.go);
    else goTo(car, k + (target.classList.contains('car-next') ? 1 : -1));
  });
  r.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const stage = e.target.closest && e.target.closest('.car-stage');
    if (!stage || !r.contains(stage)) return;
    const car = stage.closest('.car');
    e.preventDefault();
    goTo(car, manual(car) + (e.key === 'ArrowRight' ? 1 : -1));
  });
  r.addEventListener('pointerdown', (e) => {
    const stage = e.target.closest && e.target.closest('.car-stage');
    if (!stage || !r.contains(stage) || e.target.closest('.car-arrow') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const car = stage.closest('.car');
    const k0 = manual(car);
    const x0 = e.clientX, y0 = e.clientY, w = stage.getBoundingClientRect().width || 1;
    let dx = 0, active = false;
    car.__carDragged = false;
    try { stage.setPointerCapture(e.pointerId); } catch { /* no capture */ }
    const move = (ev) => {
      dx = ev.clientX - x0;
      if (!active && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(ev.clientY - y0)) { active = true; car.classList.add('car-dragging'); }
      if (active) { ev.preventDefault(); car.style.setProperty('--dx', `${Math.max(-w, Math.min(w, dx))}px`); }
    };
    const release = () => {
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', release);
      stage.removeEventListener('pointercancel', release);
      car.classList.remove('car-dragging');
      if (active) {
        car.__carDragged = true;
        setTimeout(() => { car.__carDragged = false; }, 0);
        goTo(car, Math.abs(dx) > w * 0.16 ? k0 + (dx < 0 ? 1 : -1) : k0);
      } else scheduleResume(car);
    };
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
  });
}
