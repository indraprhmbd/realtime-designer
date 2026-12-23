// Free-form style adjustments → real CSS, per piece (contract: the adjustment contract doc under dev/, section 3).
// An adjustment is { id, prop, pieces, element, value, label, command, p } (Jev chooses, the code resolves the values).
// Here each adjustment becomes CSS in list order (last wins), scoped to the piece container:
//   site       → <style id="adjustments"> in the document, after all CSS (preview, expanded and download);
//   carousels  → <style> scoped to .car / .car-amp (panel and expanded);
//   email      → <style> scoped to .em-tpl (panel and expanded) and in the <head> of the exportable email;
//   ads        → <style> scoped to .ad (panel, expanded and exportable kit).
// Color is never applied blindly: a new background recalculates ink, supporting text, lines, cards and buttons by
// contrast (text ≥ 4.5:1, readableInk across all background colors). On the site, the vertical gradient is painted in
// bands, one per block (header, sections…), and each band has its own ink: text can be light on the green at the top
// and dark on the white at the end.
// Carousels, email and ads already have their own color engines (per-slide scheme, email tokens, banner scheme): the
// background and text color enter through them, with the functions here (resolveAdjustments, backgroundFrom,
// readableInk, adjustContrast…), and the CSS here handles the rest (case, weight, spacing, italic, alignment, shadow,
// size).
import { mix, contrast, lum, rgba, hexRgb, rgbHex, tokens as paletteTokens } from './util.mjs';

export const PIECES = ['site', 'carousels', 'email', 'ads'];
const PROPS = new Set(['background', 'box', 'size', 'weight', 'spacing', 'text_color', 'shadow', 'italic', 'alignment']);
const ELEMENTS = new Set(['page', 'header', 'sections', 'cards', 'buttons', 'headings', 'body', 'menu', 'footer', 'all']);
const VALUES = {
  box: ['uppercase', 'lowercase', 'title_case', 'normal'],
  weight: ['bold', 'light'],
  spacing: ['wide', 'tight'],
  shadow: ['with', 'without'],
  italic: ['yes', 'no'],
  alignment: ['center', 'left'],
};
const TRANSFORM = { uppercase: 'uppercase', lowercase: 'lowercase', title_case: 'capitalize', normal: 'none' };

// ------------------------------------------------------------------ normalize and resolve
export function normalizeHex(c) {
  if (typeof c !== 'string') return null;
  let s = c.trim().toLowerCase();
  const m = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/.exec(s);
  if (m) s = rgbHex(+m[1], +m[2], +m[3]);
  if (/^#[0-9a-f]{3}$/.test(s)) s = '#' + s.slice(1).split('').map((x) => x + x).join('');
  if (/^#[0-9a-f]{8}$/.test(s)) s = s.slice(0, 7);
  return /^#[0-9a-f]{6}$/.test(s) ? s : null;
}

// A normalized adjustment follows the English producer schema; text adjustments on the page apply everywhere.
export function normalizeAdjustment(a) {
  if (!a || typeof a !== 'object' || !PROPS.has(a.prop)) return null;
  let element = ELEMENTS.has(a.element) ? a.element : 'all';
  const pieces = (Array.isArray(a.pieces) ? a.pieces : [a.pieces]).filter((p) => PIECES.includes(p));
  let value = a.value;
  if (a.prop === 'background') {
    const v = value && typeof value === 'object' ? value : normalizeHex(value) ? { type: 'solid', colors: [value] } : null;
    if (!v) return null;
    const colors = (Array.isArray(v.colors) ? v.colors : []).map(normalizeHex).filter(Boolean).slice(0, 3);
    const type = ['solid', 'gradient', 'darken', 'lighten'].includes(v.type) ? v.type : colors.length > 1 ? 'gradient' : 'solid';
    if ((type === 'solid' || type === 'gradient') && !colors.length) return null;
    if (type === 'solid') colors.length = 1;
    const direction = ['vertical', 'horizontal', 'diagonal', 'radial'].includes(v.direction) ? v.direction : 'vertical';
    value = { type, colors, direction };
    if (element === 'all') element = 'page';
  } else {
    if (element === 'page') element = 'all';
    if (a.prop === 'size') {
      const factor = Number(value);
      if (!Number.isFinite(factor) || factor <= 0) return null;
      value = Math.round(Math.min(1.45, Math.max(0.7, factor)) * 1000) / 1000;
    } else if (a.prop === 'text_color') {
      if (value === 'light' || value === 'lighter') value = 'light';
      else if (value === 'dark' || value === 'darker') value = 'dark';
      else {
        const color = normalizeHex(value && typeof value === 'object' ? value.color : value);
        if (!color) return null;
        value = { color };
      }
    } else if (!VALUES[a.prop]?.includes(value)) return null;
  }
  return { prop: a.prop, element, value, pieces, id: a.id || `${a.prop}|${pieces.join('+')}|${element}`, label: a.label || '' };
}

// Adjustments (normalized) that apply to the piece, in list order.
export function adjustmentsFor(adjustments, piece) {
  return (Array.isArray(adjustments) ? adjustments : []).map(normalizeAdjustment).filter((a) => a && (!piece || a.pieces.includes(piece)));
}

const isGeneral = (prop, el) => (prop === 'background' ? el === 'page' : el === 'all');
// { prop: [{ element, value }] } with the last one winning: the same element replaces the previous one; a general
// adjustment ("all"; on the background, "page") removes earlier specific ones for that prop (on the background, only
// header and sections, which it covers).
// Output order: the general one first and the specific ones after, in the order they arrived (later CSS wins).
export function resolveAdjustments(adjustments, piece) {
  const out = {};
  for (const a of adjustmentsFor(adjustments, piece)) {
    const list = (out[a.prop] = out[a.prop] || []);
    const general = isGeneral(a.prop, a.element);
    for (let i = list.length - 1; i >= 0; i--) {
      const el = list[i].element;
      if (el === a.element || (general && (a.prop !== 'background' || el === 'header' || el === 'sections'))) list.splice(i, 1);
    }
    list.push({ element: a.element, value: a.value });
  }
  for (const k of Object.keys(out)) out[k].sort((x, y) => isGeneral(k, y.element) - isGeneral(k, x.element));
  return out;
}
// Final value of a prop for an element (accounting for "all"); null when nothing was requested.
export function valueFor(res, prop, ...elements) {
  const list = (res && res[prop]) || [];
  let v = null;
  for (const it of list) if (elements.some((e) => e === it.element) || isGeneral(prop, it.element)) v = it.value;
  return v;
}

// ------------------------------------------------------------------ color
const minContrast = (color, backgrounds) => Math.min(...backgrounds.map((b) => contrast(color, b)));
export function meanColor(colors) {
  const rgb = colors.map(hexRgb);
  return rgbHex(...[0, 1, 2].map((j) => rgb.reduce((s, r) => s + r[j], 0) / rgb.length));
}
// Samples along the gradient (a straight mix can darken in the middle: red + green passes through olive).
export function samples(colors, n = 5) {
  if (colors.length < 2) return colors.slice();
  const out = [];
  for (let i = 0; i < colors.length - 1; i++) for (let k = i ? 1 : 0; k < n; k++) out.push(mix(colors[i], colors[i + 1], k / (n - 1)));
  return out;
}
export function colorAtGradient(colors, f) {
  if (colors.length < 2) return colors[0];
  const t = Math.max(0, Math.min(1, f)) * (colors.length - 1), i = Math.min(colors.length - 2, Math.floor(t));
  return mix(colors[i], colors[i + 1], t - i);
}
// Readable text color across all background colors: preferred colors first (brand ink), then neutrals tinted by the
// background itself (almost greenish black on green, almost white on navy).
export function readableInk(backgrounds, prefs = [], target = 7) {
  const mean = meanColor(backgrounds);
  const candidates = [...prefs, mix(mean, '#000000', 0.88), mix(mean, '#ffffff', 0.94), '#111111', '#ffffff'].filter((x) => normalizeHex(x));
  for (const a of [target, 4.5]) { const ok = candidates.find((x) => minContrast(x, backgrounds) >= a); if (ok) return ok; }
  return candidates.reduce((b, x) => (minContrast(x, backgrounds) > minContrast(b, backgrounds) ? x : b));
}
// Move the color toward black or white (whichever contrasts) until it passes the target, keeping the hue.
export function adjustContrast(color, backgrounds, target = 4.5) {
  if (minContrast(color, backgrounds) >= target) return color;
  const candidates = [];
  for (const destination of ['#000000', '#ffffff']) for (let t = 0.06; t <= 1.0001; t += 0.06) candidates.push(mix(color, destination, t));
  const ok = candidates.filter((x) => minContrast(x, backgrounds) >= target);
  if (ok.length) return ok.reduce((b, x) => (distance(x, color) < distance(b, color) ? x : b));
  return readableInk(backgrounds);
}
const distance = (a, b) => { const A = hexRgb(a), B = hexRgb(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
// Supporting text: the ink pulled toward the background while it still passes 4.6:1.
function supportingInk(ink, backgrounds) {
  const mean = meanColor(backgrounds);
  for (let t = 0.42; t > 0.01; t -= 0.04) { const x = mix(ink, mean, t); if (minContrast(x, backgrounds) >= 4.6) return x; }
  return ink;
}
// Gradient where no text passes 4.5:1 at both ends: move the ends from the side that needs less change
// (used where text runs across the whole gradient: slide, banner, section; on the site, the bands avoid this).
export function smoothGradient(colors, target = 4.5) {
  const around = samples(colors);
  if (minContrast('#141414', around) >= target || minContrast('#ffffff', around) >= target) return colors.slice();
  const options = [['#141414', '#ffffff'], ['#ffffff', '#000000']].map(([ink, destination]) => {
    const cs = colors.map((c) => { let x = c; for (let k = 0; k < 30 && contrast(x, ink) < target + 0.2; k++) x = mix(x, destination, 0.06); return x; });
    return { cs, cost: cs.reduce((s, x, i) => s + distance(x, colors[i]), 0) };
  });
  return (options[0].cost <= options[1].cost ? options[0] : options[1]).cs;
}
// Darken / lighten an existing background (a visible step, without becoming another palette).
export function tintBackground(base, type, ink = null) {
  const l = lum(base);
  // A light background darkens by pulling toward the brand ink (cream paper becomes kraft, not gray).
  if (type === 'darken') return l > 0.45 ? mix(base, ink && lum(ink) < 0.1 ? ink : mix(base, '#000000', 0.8), 0.2) : l > 0.1 ? mix(base, '#000000', 0.34) : mix(base, '#000000', 0.5);
  return l < 0.05 ? mix(base, '#ffffff', 0.13) : l < 0.3 ? mix(base, '#ffffff', 0.32) : mix(base, '#ffffff', 0.62);
}
export function gradient(colors, direction = 'vertical') {
  const list = colors.join(', ');
  if (direction === 'radial') return `radial-gradient(120% 120% at 50% 12%, ${list})`;
  return `linear-gradient(${{ horizontal: '90deg', diagonal: '135deg' }[direction] || '180deg'}, ${list})`;
}
// The requested background over a base: { css, colors (stops for contrast), solid (single color or null), direction }.
export function backgroundFrom(value, base = '#ffffff', ink = null) {
  if (!value) return null;
  if (value.type === 'darken' || value.type === 'lighten') { const x = tintBackground(normalizeHex(base) || '#ffffff', value.type, normalizeHex(ink)); return { css: x, colors: [x], solid: x, direction: value.direction }; }
  const colors = (value.colors || []).map(normalizeHex).filter(Boolean);
  if (!colors.length) return null;
  if (value.type !== 'gradient') return { css: colors[0], colors: [colors[0]], solid: colors[0], direction: value.direction };
  const cs = colors.length > 1 ? colors : [colors[0], mix(colors[0], lum(colors[0]) > 0.5 ? '#000000' : '#ffffff', 0.72)];
  return { css: gradient(cs, value.direction), colors: cs, solid: null, direction: value.direction || 'vertical' };
}

// ------------------------------------------------------------------ site theme from a new background
// c = brand colors (palette tokens). backgrounds = background colors (1 = solid; several = gradient samples).
// card: the card color (on a solid, the background itself, with a border; on a gradient, a light/dark tone of the middle).
function theme(backgrounds, c, { card: givenCard = null } = {}) {
  const mean = meanColor(backgrounds), darkBg = lum(mean) < 0.2;
  const card = givenCard || (backgrounds.length === 1 ? backgrounds[0] : darkBg ? mix(mean, '#ffffff', 0.1) : mix(mean, '#ffffff', 0.74));
  const allColors = [...backgrounds, card];
  const ink = readableInk(allColors, [c.ink, c.bg]);
  const muted = supportingInk(ink, allColors);
  const surf = darkBg ? mix(card, '#ffffff', 0.06) : mix(card, ink, 0.045);
  const T = paletteTokens({ colors: { bg: card, surf, ink, muted, pri: c.pri, sec: c.sec, acc: c.acc } });
  T.onPri = c.onPri; T.onSec = c.onSec; T.onAcc = c.onAcc; // the buttons stay the brand's
  // The brand color as TEXT (12 px overlines, prices, numbers): the first one passing 4.5:1; if it needs to darken too
  // much (becomes another color), use the ink.
  const adjusted = adjustContrast(c.pri, allColors, 4.5);
  T.priTxt = [c.pri, c.acc, c.priTxt].find((x) => x && minContrast(x, allColors) >= 4.5) || (distance(adjusted, c.pri) < 90 ? adjusted : ink);
  T.secTxt = [c.sec, c.pri, c.acc].find((x) => x && minContrast(x, allColors) >= 4.5) || T.priTxt;
  T.acc2 = minContrast(c.acc, allColors) >= 1.9 ? c.acc : T.priTxt;
  T.sh = darkBg ? 'rgba(0,0,0,.7)' : rgba(mix(ink, '#000000', 0.4), 0.3);
  T.grid = darkBg ? 'rgba(255,255,255,.05)' : rgba(ink, 0.055);
  T.line = rgba(ink, darkBg ? 0.16 : 0.13);
  T.dark = darkBg;
  T.backgrounds = allColors;
  T.page = backgrounds.length === 1 ? backgrounds[0] : mean;
  // Does the main color disappear into the background (brand green on a green background)? Buttons switch to ink.
  T.buttonHidden = some(c.pri, backgrounds);
  if (T.dark && contrast(T.deep, T.page) < 1.25) T.deep = mix(T.page, '#ffffff', 0.09);
  if (!T.dark && contrast(T.deep, T.page) < 3) T.deep = mix(ink, c.pri, 0.25);
  T.onDeep = contrast(T.deep, '#ffffff') >= 4.5 ? '#ffffff' : readableInk([T.deep], [c.bg, c.ink]);
  T.numberColor = [c.pri, c.acc, c.sec, T.priTxt].find((x) => contrast(x, T.deep) >= 3.2) || T.onDeep;
  T.cinema = darkBg ? mix(T.page, '#000000', 0.25) : mix(ink, '#000000', 0.35);
  T.cinemaPrimary = [c.pri, c.acc, c.sec, T.priTxt].find((x) => contrast(x, T.cinema) >= 4.5) || '#ffffff';
  return T;
}
// A color "disappears" into a background when it lacks both light and hue contrast (red on green stays visible).
const some = (color, backgrounds) => backgrounds.some((b) => contrast(color, b) < 1.6 && distance(color, b) < 120);
const ZONE_VARS = ['bg', 'surf', 'ink', 'muted', 'line', 'soft', 'soft2', 'priTxt', 'secTxt', 'acc2', 'sh', 'grid'];
const ROOT_VARS = [...ZONE_VARS, 'deep', 'onDeep', 'numberColor', 'cinema', 'cinemaPrimary'];
// CSS custom-property names kept as the renderer contract for the tokens whose internal key was translated.
const CSS_VAR = { grid: 'grade', numberColor: 'numCor', cinema: 'cine', cinemaPrimary: 'priCine' };
const varsFor = (T, list = ZONE_VARS) => list.map((k) => `--${CSS_VAR[k] || k}:${T[k]}`).join(';');

// What the site document needs to know (comes from ctx or from the document itself, in the iframe).
const END_BLOCKS = new Set(['cta', 'footer']);
function infoSite(ctx) {
  if (!ctx) return null;
  if (ctx.brand && ctx.site) {
    return { c: ctx.brand.colors, hero: ctx.site.hero, after: [...(ctx.site.sections || []), 'cta', 'footer'], dcase: !!ctx.brand.fontConfig.uppercase, dtr: parseFloat(ctx.brand.fontConfig.tracking) || 0, texture: ctx.site.texture };
  }
  return ctx.c && ctx.c.bg ? ctx : null;
}
// Reads the palette from <style id="vars"> and the body blocks (what the studio iframe has).
export function documentInfo(doc) {
  const txt = (doc.getElementById('vars') || {}).textContent || '';
  const v = (k) => { const m = new RegExp(`--${k}:([^;}]+)`).exec(txt); return m ? m[1].trim() : null; };
  const c = {};
  for (const k of ['bg', 'surf', 'ink', 'muted', 'pri', 'sec', 'acc', 'onPri', 'onSec', 'onAcc', 'soft', 'soft2', 'deep', 'onDeep', 'priTxt', 'secTxt']) c[k] = normalizeHex(v(k)) || v(k);
  if (!normalizeHex(c.bg)) return null;
  c.dark = lum(c.bg) < 0.22;
  const cls = doc.body ? doc.body.className : '';
  const ids = doc.body ? [...doc.body.children].map((e) => e.getAttribute('data-block')).filter(Boolean) : [];
  const i = ids.indexOf('hero');
  return { c, hero: (/\bh-([a-z]+)/.exec(cls) || [])[1] || 'split', after: i >= 0 ? ids.slice(i + 1) : [], dcase: v('dcase') === 'uppercase', dtr: parseFloat(v('dtr')) || 0, texture: (/\btx-([a-z]+)/.exec(cls) || [])[1] || 'none' };
}

// The color the site's header background becomes (the cinematic header redraws the scene with it); null = no adjustment.
export function headerColor(ctx) {
  const c = ctx && ctx.brand && ctx.brand.colors;
  if (!c) return null;
  const res = resolveAdjustments(ctx.adjustments, 'site');
  let color = null;
  for (const { element, value } of res.background || []) {
    if (element !== 'page' && element !== 'header') continue;
    const base = element === 'header' ? mix(c.dark ? c.bg : c.ink, '#000000', c.dark ? 0.25 : 0.35) : c.bg;
    const F = backgroundFrom(value, base, c.ink);
    if (F) color = F.solid || (element === 'page' && F.direction === 'vertical' ? F.colors[0] : meanColor(samples(smoothGradient(F.colors))));
  }
  return color;
}

// ------------------------------------------------------------------ SITE
const W = (s) => `:where(${s})`;
const EXCLUDE = 'input,textarea,select,option,svg,svg *,.brand,.brand *';
const SITE = {
  region: {
    header: '.hero', sections: '.sec', menu: '.nav', footer: '.footer',
    cards: '.card,.hf-card,.coupon,.chip,.float,.label,.t-text,.t-item,.delivery-chip,.gallery-label,.cal-toast,.sticker,.nav-drawer',
  },
  headings: 'h1,h2,h3,h4,.footer-slogan,.hf-card>b,.faq-help>b,.testimonial-featured blockquote,.marquee-inner span,.ad-legend p',
  giants: '.footer-giant,.hcn-name',
  body: 'p,li,dd,dt,blockquote,figcaption,summary,label,small,.lead,.eyebrow,.kicker,.seal,.tag,.sec-number,.service-number,.plan-number,.faq-number,.num-index,.he-number,.nav-links a,.he-summary a,.he-summary b,.offer-inner,.offer-coupon,.gallery-label,.sticker,.proof,.cta-contact,.copy,.chip small,.float small,.label small,.label b,.cal-top b,.cal-month,.day,.time-slot,.num span,.hm-fact span,.info-row span,.ad-label,.ad-tip,.hcn-credit,.gallery-backstage,.lead-note,.info-strip,.menu-note,.delivery-chip,.cal-toast,.plano-price .suffix,.testimonial figcaption,.nav-drawer a,.marquee-inner b',
  labels: '.kicker,.eyebrow,.tag,.sec-number,.service-number,.plan-number,.faq-number,.num-index,.he-number,.ad-label,.hcn-credit,.cal-month,.info-row small,.footer-main h4,.he-summary b,.offer-coupon,.sticker small,.label small,.cal-top small,.hf-card label,.ad-legend span',
  // What grows with "size": headings and leaf texts (no nested zoom).
  headingsZoom: 'h1,h2,h3,.footer-slogan,.hf-card>b,.faq-help>b,.testimonial-featured blockquote',
  bodyZoom: 'p:not(.footer-slogan),li:not(:has(h1,h2,h3,h4,p,.btn,figure,a.service)),dd,dt,blockquote:not(.testimonial-featured blockquote),figcaption:not(:has(h1,h2,h3)),summary,label,.seal,.tag,.eyebrow,.kicker,.nav-links,.he-summary,.cta-contact,.copy,.lead-note,.info-strip,.menu-note,.ad-tip,.gallery-label',
  bodyZoomBase: 'p,li,dd,dt,blockquote,figcaption,summary,label,.seal,.tag,.eyebrow,.kicker,.nav-links,.he-summary,.cta-contact,.copy,.lead-note,.info-strip,.menu-note,.ad-tip,.gallery-label',
  // Own backgrounds where the page text color does not enter (unless the region itself is requested).
  bands: ['.hero-central', '.hero-cinema', '.sec-numbers', '.cta-final', '.footer', '.plan.dest', '.testimonial-featured', '.t-item', '.marquee', '.top-offer', '.btn', '.tag', '.hf-stage', '.cal-toast', '.sticker', '.gallery-backstage', '.g4 figcaption', '.ad-label', '.day.on', '.chip-ic', '.float-icon', '.avatars', '.seal-wrap'],
};
// Selectors for a type (headings/body/buttons) inside a region (or everywhere).
function siteTarget(element, { descendants = true } = {}) {
  const withoutExcluded = `:not(${W(EXCLUDE)})`;
  if (element === 'all') return `${W('body,body *')}${withoutExcluded}`;
  if (SITE.region[element]) { const r = SITE.region[element]; return `${W(`${r.split(',').join(',')},${r.split(',').map((x) => `${x} *`).join(',')}`)}${withoutExcluded}`; }
  if (element === 'headings') return `${W(`${SITE.headings},${SITE.giants}${descendants ? ',' + SITE.headings.split(',').map((x) => `${x} *`).join(',') : ''}`)}${withoutExcluded}`;
  if (element === 'body') return `${W(`${SITE.body}${descendants ? ',' + SITE.body.split(',').map((x) => `${x} *`).join(',') : ''}`)}:not(${W('h1 *,h2 *,h3 *,h4 *,.btn,.btn *')})${withoutExcluded}`;
  if (element === 'buttons') return `${W('.btn,.btn *')}${withoutExcluded}`;
  return null;
}
// "size" targets (zoom only on leaves: no nested zoom).
function zoomTargets(element) {
  const headingSel = SITE.headingsZoom, bodySel = `${W(SITE.bodyZoom)}:not(${W(`${SITE.bodyZoomBase.split(',').map((x) => `${x} *`).join(',')},h1 *,h2 *,h3 *,.btn *`)})`;
  const region = SITE.region[element];
  if (element === 'headings') return [W(headingSel)];
  if (element === 'body') return [bodySel];
  if (element === 'buttons') return [W('.btn')];
  if (element === 'all') return [W(headingSel), bodySel, W('.btn')];
  if (element === 'menu') return [W('.nav-in')];
  if (element === 'footer') return [W('.footer>.wrap')];
  if (region) return [`${W(region)} ${W(headingSel)}`, `${W(region)} ${bodySel}`, `${W(region)} ${W('.btn')}`];
  return [];
}

function siteCSS(res, I) {
  const c = I.c, out = [];
  roomDone = false;
  // Text zones: where each background is (the first is the page); bands: own backgrounds that stay as they are.
  const areas = { zones: [{ selector: 'body', T: null, backgrounds: [c.bg], card: c.bg }], bands: new Set(SITE.bands) };
  const baseTheme = { ...c, backgrounds: [c.bg], page: c.bg };
  areas.zones[0].T = baseTheme;

  for (const { element, value } of res.background || []) {
    if (element === 'page') pageBackgroundSite(value, I, out, areas);
    else if (element === 'header') regionBackgroundSite('header', value, I, out, areas);
    else if (element === 'sections') sectionsBackgroundSite(value, I, out, areas);
    else if (element === 'cards') regionBackgroundSite('cards', value, I, out, areas);
    else if (element === 'menu') regionBackgroundSite('menu', value, I, out, areas);
    else if (element === 'footer') footerBackgroundSite(value, I, out, areas);
    else if (element === 'buttons') buttonsBackgroundSite(value, I, out, areas);
    else if (element === 'headings' || element === 'body') plaqueBackgroundSite(element, value, I, out);
  }
  const notBand = () => `:not(${W([...areas.bands].map((b) => `${b},${b} *`).join(','))})`;

  // Text color: validated against each zone's background (text stays readable).
  const ALL_TEXT = `${SITE.headings},${SITE.body},a:not(.btn),span,b,strong,em`;
  for (const { element, value } of res.text_color || []) {
    if (element === 'buttons') {
      const backgrounds = areas.buttons || [c.pri];
      out.push(`${W('.btn:not(.ghost),.btn:not(.ghost) *')}{color:${resolveTextColor(value, backgrounds, 4.5)}!important}`);
      continue;
    }
    const region = SITE.region[element];
    const zones = region ? (areas.zones.filter((z) => z.region === element).length ? areas.zones.filter((z) => z.region === element) : [{ ...areas.zones[0], selector: `body ${region.split(',').join(',body ')}` }]) : areas.zones;
    for (const z of zones) {
      const backgrounds = z.T.backgrounds || [z.T.page];
      const color = resolveTextColor(value, backgrounds, element === 'headings' ? 3.2 : 4.5);
      const scope = W(z.selector);
      const type = element === 'headings' ? SITE.headings : element === 'body' ? SITE.body : ALL_TEXT;
      const nb = `${region ? '' : notBand()}:not(${W(EXCLUDE)})`; // the logo (identity) and scenes do not change color
      out.push(`${element === 'all' || region ? `${scope}${nb},` : ''}${scope} ${W(type)}${nb}{color:${color}!important}`);
      // Supporting text follows (one step toward the background, without losing contrast).
      if (element !== 'headings') out.push(`${scope}{--muted:${supportingInk(color, backgrounds)}!important}`);
    }
  }

  // Letter case (uppercase…): all text in the target, including elements with their own text-transform; forms excluded.
  for (const { element, value } of res.box || []) {
    const sel = siteTarget(element);
    if (!sel) continue;
    const upper = value === 'uppercase';
    out.push(`${sel}{text-transform:${TRANSFORM[value]}!important}`);
    // The logo and illustrations do not inherit (the logo has its own case from the identity; the scene is a "photo").
    if (element === 'all' || element === 'menu' || element === 'footer') out.push(`${W('.brand,svg')}{text-transform:none!important}`);
    if (upper || value === 'title_case') out.push(...textRoom());
    if (upper) {
      // Uppercase asks for breathing room between letters and must never overflow the column on mobile.
      const prefix = SITE.region[element] ? `${W(SITE.region[element])} ` : '';
      if (element !== 'body' && element !== 'buttons') out.push(`${prefix}${W(SITE.headings)}{letter-spacing:${Math.max(I.dtr || 0, 0.004)}em!important;overflow-wrap:break-word}`);
      if (element !== 'headings' && element !== 'buttons') out.push(`${prefix}${W('p,li,.lead,blockquote,summary,dd,.seal')}:not(${W(SITE.labels)}){letter-spacing:.018em!important}`);
    }
  }

  // Size: zoom on leaf text (layout reflows); on mobile, half the increase.
  for (const { element, value } of res.size || []) {
    const targets = zoomTargets(element);
    if (!targets.length) continue;
    if (value > 1) out.push(...textRoom());
    out.push(`${targets.join(',')}{zoom:${value}!important}`);
    if (value > 1) out.push(`@media (max-width:640px){${targets.join(',')}{zoom:${Math.round((1 + (value - 1) * 0.5) * 1000) / 1000}!important}}`);
    if (value > 1 && (element === 'headings' || element === 'all' || element === 'header')) out.push(`${W('h1,h2,h3')}{overflow-wrap:break-word}`);
  }

  // Weight
  for (const { element, value } of res.weight || []) {
    const bold = value === 'bold';
    const headingWeight = bold ? 800 : 300, textWeight = bold ? 700 : 300, buttonWeight = bold ? 800 : 500;
    if (element === 'headings' || element === 'all' || SITE.region[element]) {
      const prefix = SITE.region[element] ? `${W(SITE.region[element])} ` : '';
      out.push(`${prefix}${W(`${SITE.headings},${SITE.giants},${SITE.headings.split(',').map((x) => `${x} *`).join(',')}`)}{font-weight:${headingWeight}!important}`);
      if (element !== 'headings') {
        out.push(`${prefix}${siteTarget('body')}{font-weight:${textWeight}!important}`);
        out.push(`${prefix}${W('.btn,.btn *')}{font-weight:${buttonWeight}!important}`);
      }
    } else if (element === 'body') out.push(`${siteTarget('body')}{font-weight:${textWeight}!important}`);
    else if (element === 'buttons') out.push(`${W('.btn,.btn *')}{font-weight:${buttonWeight}!important}`);
  }

  // Letter spacing (already-spaced labels do not shrink on "wide").
  for (const { element, value } of res.spacing || []) {
    const wide = value === 'wide';
    const prefix = SITE.region[element] ? `${W(SITE.region[element])} ` : '';
    const withoutLabels = `:not(${W(SITE.labels)})`;
    if (element !== 'body' && element !== 'buttons') out.push(`${prefix}${W(`${SITE.headings},${SITE.giants}`)}{letter-spacing:${wide ? '.06em' : '-.035em'}!important}`);
    if (element !== 'headings' && element !== 'buttons') {
      out.push(`${prefix}${W(SITE.body)}${withoutLabels}:not(${W('h1 *,h2 *,h3 *')}){letter-spacing:${wide ? '.05em' : '-.012em'}!important}`);
      if (!wide) out.push(`${prefix}${W(SITE.labels)}{letter-spacing:.07em!important}`);
    }
    if (element === 'buttons' || element === 'all' || SITE.region[element]) out.push(`${prefix}${W('.btn')}{letter-spacing:${wide ? '.08em' : '-.01em'}!important}`);
  }

  // Italic
  for (const { element, value } of res.italic || []) {
    const sel = siteTarget(element);
    if (sel) out.push(`${sel}{font-style:${value === 'yes' ? 'italic' : 'normal'}!important}`);
  }

  // Alignment: text and flexible rows (buttons, seals, section headers) follow.
  for (const { element, value } of res.alignment || []) out.push(...siteAlignment(element, value));

  // Shadow
  for (const { element, value } of res.shadow || []) out.push(...siteShadow(element, value, areas));

  return out.join('\n');
}

// Wider text (uppercase, larger letters): columns may shrink and rows may wrap, without horizontal scrolling.
let roomDone = false;
function textRoom() {
  if (roomDone) return [];
  roomDone = true;
  return [`${W('.menu,.services-wrap,.faq-wrap,.agenda,.story,.delivery,.local,.hs,.hk,.hl,.hf,.testimonials,.he-grid,.footer-main,.plans,.team,.menu-list,.coupon,.steps,.hmo')}>*{min-width:0}`,
    `${W('.dish-top')}{flex-wrap:wrap}`, `${W('.dish-top h3')}{min-width:0}`,
    `${W('h1,h2,h3,h4,.footer-slogan,.lead,p,li,summary,.seal,.tag,.btn')}{overflow-wrap:break-word}`,
    `${W('.service')}>*{min-width:0}`, `${W('.actions .btn,.nav-drawer .btn')}{white-space:normal;text-align:center}`];
}

// Requested text color → final readable color across all background colors.
export function textColorFor(value, backgrounds, target = 4.5) { return resolveTextColor(value, backgrounds, target); }
export function supportingColor(ink, backgrounds) { return supportingInk(ink, backgrounds); }
function resolveTextColor(value, backgrounds, target = 4.5) {
  if (value === 'light' || value === 'dark') {
    // "light": almost white (tinted by the background) if readable; on a light background, the lightest color that
    // still passes the target. "dark": the same, at the other end.
    const x = mix(meanColor(backgrounds), value === 'light' ? '#ffffff' : '#000000', value === 'light' ? 0.93 : 0.9);
    return adjustContrast(x, backgrounds, target);
  }
  return adjustContrast(value.color, backgrounds, target);
}

// ---------- page background (and "all")
function pageBackgroundSite(v, I, out, areas) {
  const c = I.c;
  const F = backgroundFrom(v, c.bg, c.ink);
  if (!F) return;
  const ownHero = ['central', 'cinema', 'form'].includes(I.hero);
  areas.bands.delete('.hero-central'); areas.bands.delete('.hero-cinema');
  if (F.solid) {
    const T = theme([F.solid], c);
    out.push(`html:root{${varsFor(T, ROOT_VARS)}}`);
    out.push(`${W('body')}{background:${F.solid}!important;color:${T.ink}!important}`);
    out.push(...mirrorDarkLight(T.dark));
    out.push(...hideButton('body', T));
    if (ownHero) out.push(...heroFollows(I.hero, 'transparent', T));
    areas.zones = [{ selector: 'body', T }];
    return;
  }
  // Gradient
  out.push(`${W('body')}{--dh:0px!important}`, `${W('.sec.alt')}::before,${W('.sec.alt')}::after{display:none!important}`);
  if (F.direction !== 'vertical') {
    // Horizontal / diagonal / radial: the whole gradient behind everything; one ink (the ends are smoothed if no ink
    // passes at both).
    const colors = smoothGradient(F.colors);
    const backgrounds = samples(colors);
    const T = theme(backgrounds, c);
    const fixed = F.direction === 'horizontal' ? '' : ' fixed';
    out.push(`html:root{${varsFor(T, ROOT_VARS)}}`);
    out.push(`${W('body')}{background:${colors[0]} ${gradient(colors, F.direction)}${fixed}!important;color:${T.ink}!important}`);
    out.push(`${W('.sec:not(.sec-numbers),.hero-form,.hero-central,.hero-cinema')}{background:transparent!important}`);
    out.push(`${W('.nav')}{background:${rgba(colors[0], 0.82)}!important}`);
    out.push(...mirrorDarkLight(T.dark));
    out.push(...hideButton('body', T));
    if (ownHero) out.push(...heroFollows(I.hero, 'transparent', T));
    areas.zones = [{ selector: 'body', T }];
    return;
  }
  // Vertical: one band per block, each with its own ink (the gradient runs through the page from top to bottom).
  const colors = F.colors;
  const sections = (I.after || []).filter((id) => !END_BLOCKS.has(id));
  const N = sections.length || 6;
  const cinema = I.hero === 'cinema';
  const h = cinema ? 0 : Math.min(0.4, Math.max(0.22, 2.8 / (2.8 + N)));
  const weights = (sections.length ? sections : Array.from({ length: 6 }, () => 's')).map((id) => (id === 'numbers' ? 0.5 : 1));
  const total = weights.reduce((s, x) => s + x, 0) || 1;
  const at = (f) => colorAtGradient(colors, f);
  const Tmid = theme(samples(colors), c);
  out.push(`html:root{${varsFor(Tmid, ROOT_VARS)}}`);
  out.push(`${W('body')}{background:${colors[0]} ${gradient(colors, 'vertical')}!important;color:${Tmid.ink}!important}`);
  const zone = (sel, zoneBackgrounds, paint, region) => {
    const T = theme(zoneBackgrounds, c);
    out.push(`${W(sel)}{${varsFor(T)};background:${paint}!important;color:var(--ink)!important}`);
    areas.zones.push({ selector: sel, T, region });
    return T;
  };
  areas.zones = [{ selector: 'body', T: Tmid }];
  // Top of the page: offer band and menu in the color of the start.
  const T0 = theme([colors[0]], c);
  out.push(`${W('[data-block="offer"]>.top-offer,[data-block="nav"]>.nav')}{${varsFor(T0)};color:var(--ink)!important}`);
  out.push(`${W('[data-block="nav"]>.nav')}{background:${rgba(colors[0], 0.88)}!important}`);
  out.push(...mirrorDarkLight(T0.dark, '[data-block="offer"]>.top-offer'));
  areas.zones.push({ selector: '[data-block="nav"]>.nav', T: T0, region: 'menu' });
  // The header (hero): from the start of the gradient up to h (the cinematic one stays in the start color, with the
  // scene redrawn in it).
  const Th = zone('[data-block="hero"]>.hero', cinema ? [colors[0]] : [colors[0], at(h / 2), at(h)], cinema ? colors[0] : `linear-gradient(180deg, ${colors[0]}, ${at(h)})`, 'header');
  if (ownHero) out.push(...heroFollows(I.hero, null, Th));
  // Sections after the header, in document order (by position: stays correct if section names change).
  let f = h;
  const texture = I.texture === 'dots' ? 'radial-gradient(var(--line) 1.2px,transparent 1.4px) 0 0/22px 22px,' : I.texture === 'lines' ? 'linear-gradient(var(--grade) 1px,transparent 1px) -1px -1px/48px 48px,linear-gradient(90deg,var(--grade) 1px,transparent 1px) -1px -1px/48px 48px,' : '';
  weights.forEach((p, k) => {
    const f0 = f; f += ((1 - h) * p) / total;
    const sel = `[data-block="hero"]${' + [data-block]'.repeat(k + 1)}>.sec:not(.sec-numbers)`;
    zone(sel, [at(f0), at((f0 + f) / 2), at(f)], `${texture}linear-gradient(180deg, ${at(f0)}, ${at(f)})`, 'sections');
  });
  // The button decides once, looking at the whole gradient (no button changing color in the middle of the page).
  if (some(c.pri, samples(colors, 9))) out.push(...hideButton('body', { buttonHidden: true }));
}

// The "central" header (main color), the "cinematic" header (dark) and the "form" header show the new background.
function heroFollows(hero, background, T) {
  const L = [];
  const paint = background ? `background:${background}!important;` : '';
  if (hero === 'central') {
    L.push(`${W('.hero-central')}{${paint}color:var(--ink)!important}`,
      `${W('.hero-central .kicker')}{color:var(--priTxt)!important}`,
      `${W('.hero-central .lead')}{color:var(--muted)!important;opacity:1!important}`,
      `${W('.hero-central h1')}{color:var(--ink)!important}`,
      `${W('.hc-backdrop')}{background:none!important}`,
      `${W('.hero-central .seal')}{background:var(--soft)!important;color:var(--ink)!important;border-color:var(--line)!important}`,
      `${W('.hero-central .seal b,.hero-central .seal svg')}{color:var(--priTxt)!important}`,
      `${W('body .hero-central .btn.ghost')}{color:var(--ink)!important;border-color:var(--line)!important}`,
      `${W('body:not(.btn-outline):not(.btn-gradient) .hero-central .btn:not(.ghost)')}{background:var(--pri)!important;color:var(--onPri)!important;border-color:var(--pri)!important}`,
      `${W('body.btn-gradient .hero-central .btn:not(.ghost)')}{background:linear-gradient(120deg,var(--pri),var(--acc))!important;color:var(--onPri)!important;border-color:transparent!important}`,
      `${W('body.btn-outline .hero-central .btn:not(.ghost)')}{background:transparent!important;color:var(--priTxt)!important;border-color:var(--priTxt)!important}`,
      `${W('body.btn-shadow_block .hero-central .btn')}{border-color:var(--ink)!important;box-shadow:4px 4px 0 var(--ink)!important}`);
  } else if (hero === 'cinema') {
    // Without the color veil: the scene disappears through a mask (works for a solid color and for a gradient).
    const mask = 'linear-gradient(90deg,transparent,rgba(0,0,0,.5) 16%,#000 57%),linear-gradient(0deg,transparent,#000 34%)';
    L.push(`${W('.hero-cinema')}{${paint}color:var(--ink)!important;--priCine:var(--priTxt)!important}`,
      `${W('.hero-cinema .hcn-veil')}{display:none!important}`,
      `${W('.hero-cinema .hcn-art')}{-webkit-mask-image:${mask};-webkit-mask-composite:source-in;mask-image:${mask};mask-composite:intersect}`,
      `${W('.hero-cinema .hcn-name')}{color:transparent!important;-webkit-text-stroke:2px ${rgba(T.ink, 0.09)}!important}`,
      `${W('.hero-cinema h1')}{color:var(--ink)!important}`,
      `${W('.hero-cinema .lead')}{color:var(--muted)!important}`,
      `${W('.hero-cinema .kicker')}{color:var(--priTxt)!important}`,
      `${W('.hero-cinema .hcn-credit')}{color:var(--muted)!important}`,
      `${W('.hero-cinema .seal')}{background:var(--soft)!important;color:var(--ink)!important;border-color:var(--line)!important}`,
      `${W('.hero-cinema .seal b,.hero-cinema .seal svg')}{color:var(--priTxt)!important}`,
      `${W('body .hero-cinema .btn.ghost')}{color:var(--ink)!important;border-color:var(--line)!important}`,
      `${W('body.btn-shadow_block .hero-cinema .btn')}{border-color:var(--ink)!important;box-shadow:4px 4px 0 var(--ink)!important}`);
    if (!T.dark) L.push(`${W('.hero-cinema .hcn-light')}{display:none!important}`);
  } else if (hero === 'form') {
    if (background) L.push(`${W('.hero-form')}{${paint}}`);
  }
  return L;
}

// When the main color disappears into the new background, primary buttons switch to ink (they stay buttons).
function hideButton(selector, T) {
  if (!T.buttonHidden) return [];
  const z = selector === 'body' ? '' : `${W(selector)} `;
  const outside = `:not(${W('.cta-final *,.footer *,.plan.dest *,.sec-numbers *,.t-item *,.marquee *')})`;
  return [`${z}${W('.btn:not(.ghost)')}${outside}{background:var(--ink)!important;border-color:var(--ink)!important;color:var(--bg)!important}`,
    `${z}${W('body.btn-outline .btn:not(.ghost)')}${outside}{background:transparent!important;color:var(--ink)!important;border-color:var(--ink)!important}`,
    `${z}${W('.checks li svg,.day.on,.step:last-child .step-number,.chip-ic,.float-icon,.coupon-icon,.hf-steps i:first-child')}${outside}{background:var(--ink)!important;color:var(--bg)!important;border-color:var(--ink)!important}`];
}

// The page became dark (or light) opposite to the palette: what the base CSS decides by body.dark follows.
function mirrorDarkLight(newDark, scope = '') {
  const e = scope ? `${W(scope)}` : W('.top-offer');
  if (newDark) return [`${e}{background:var(--pri)!important;color:var(--onPri)!important}`, `${W('.marquee-inner b,.marquee-inner i')}{color:var(--pri)!important}`];
  return [`${e}{background:var(--ink)!important;color:var(--bg)!important}`];
}

// ---------- background of a region (header, cards, menu)
function regionBackgroundSite(region, v, I, out, areas) {
  const c = I.c;
  const base = region === 'header' ? ({ central: c.pri, cinema: mix(c.dark ? c.bg : c.ink, '#000000', c.dark ? 0.25 : 0.35), form: c.soft }[I.hero] || c.bg) : c.bg;
  const F = backgroundFrom(v, base, c.ink);
  if (!F) return;
  const colors = F.solid ? [F.solid] : smoothGradient(F.colors);
  const backgrounds = samples(colors);
  const T = theme(backgrounds, c);
  const paint = F.solid || gradient(colors, F.direction);
  if (region === 'header') {
    const sel = '[data-block="hero"]>.hero';
    out.push(`${W(sel)}{${varsFor(T)};background:${paint}!important;color:var(--ink)!important}`);
    out.push(...heroFollows(I.hero, paint, T), ...hideButton(sel, T));
    areas.bands.delete('.hero-central'); areas.bands.delete('.hero-cinema');
    areas.zones.push({ selector: sel, T, region: 'header' });
  } else if (region === 'cards') {
    const sel = '.card:not(.dest):not(.testimonial-featured),.hf-card,.coupon,.chip,.float,.label,.t-text,.delivery-chip,.nav-drawer';
    const Tc = F.solid ? theme([F.solid], c) : T;
    out.push(`${W(sel)}{${varsFor(Tc)};background:${paint}!important;color:var(--ink)!important;border-color:${rgba(Tc.ink, 0.14)}!important}`);
    out.push(`${W('.coupon-left')}::before,${W('.coupon-left')}::after{background:var(--soft2)!important}`);
    out.push(...hideButton(sel, Tc));
    areas.zones.push({ selector: sel, T: Tc, region: 'cards' });
  } else if (region === 'menu') {
    const sel = '.nav';
    out.push(`${W(sel)}{${varsFor(T)};background:${paint}!important;color:var(--ink)!important;border-color:${rgba(T.ink, 0.12)}!important}`);
    out.push(`${W('.nav-links')}{color:var(--muted)!important}`, `${W('.nav .brand')}{color:var(--ink)!important}`);
    out.push(...hideButton(sel, T));
    areas.zones.push({ selector: sel, T, region: 'menu' });
  }
}

// ---------- background of sections (header, menu and footer stay as they are)
function sectionsBackgroundSite(v, I, out, areas) {
  const c = I.c;
  const F = backgroundFrom(v, c.bg, c.ink);
  if (!F) return;
  const sel = '.sec:not(.sec-numbers)';
  if (F.solid) {
    const T = theme([F.solid], c);
    out.push(`${W(sel)}{${varsFor(T)};color:var(--ink)!important}`, `${W('.sec:not(.sec-numbers):not(.alt)')}{background:${F.solid}!important}`);
    out.push(...hideButton(sel, T));
    areas.zones.push({ selector: sel, T, region: 'sections' });
    return;
  }
  const colors = smoothGradient(F.colors);
  const T = theme(samples(colors), c);
  const forward = gradient(colors, F.direction);
  // Vertical: sections alternate direction so the seams meet (green→white, white→green…).
  const reverse = F.direction === 'vertical' ? gradient(colors.slice().reverse(), 'vertical') : forward;
  out.push(`${W(sel)}{${varsFor(T)};background:${forward}!important;color:var(--ink)!important}`, `${W('.sec.alt:not(.sec-numbers)')}{background:${reverse}!important}`,
    `${W('.sec.alt')}::before,${W('.sec.alt')}::after{display:none!important}`);
  out.push(...hideButton(sel, T));
  areas.zones.push({ selector: sel, T, region: 'sections' });
}

// ---------- footer background
function footerBackgroundSite(v, I, out, areas) {
  const c = I.c;
  const F = backgroundFrom(v, c.deep);
  if (!F) return;
  const colors = F.solid ? [F.solid] : smoothGradient(F.colors);
  const backgrounds = samples(colors);
  const ink = readableInk(backgrounds, [c.onDeep, c.bg, c.ink]);
  const mean = meanColor(backgrounds);
  out.push(`${W('.footer')}{--deep:${mean};--onDeep:${ink};background:${F.solid || gradient(colors, F.direction)}!important;color:${ink}!important}`);
  if (!F.solid) out.push(`${W('.footer-giant')}{color:transparent!important}`);
  areas.bands.delete('.footer');
  areas.zones.push({ selector: '.footer', T: { ...theme(backgrounds, c), ink, backgrounds }, region: 'footer' });
}

// ---------- button background
function buttonsBackgroundSite(v, I, out, areas) {
  const c = I.c;
  const F = backgroundFrom(v, c.pri);
  if (!F) return;
  const colors = F.solid ? [F.solid] : smoothGradient(F.colors);
  const backgrounds = samples(colors);
  const ink = readableInk(backgrounds, [c.onPri, c.bg, c.ink], 4.5);
  const paint = F.solid || gradient(colors, F.direction === 'vertical' ? 'vertical' : F.direction === 'radial' ? 'radial' : 'horizontal');
  const allButtons = '.btn:not(.ghost),body.btn-outline .btn:not(.ghost),body .hero-central .btn:not(.ghost),body .cta-final .btn,body .footer .btn,body .plan.dest .btn,body.btn-outline .btn:not(.ghost):hover';
  out.push(`${W(allButtons)}{background:${paint}!important;border-color:${F.solid ? F.solid : 'transparent'}!important;color:${ink}!important}`);
  areas.buttons = backgrounds;
  // A ring when the new button blends into the surrounding background (the page or a color band).
  const pageBackgrounds = (areas.zones[0].T && areas.zones[0].T.backgrounds) || [c.bg];
  if (some(meanColor(backgrounds), pageBackgrounds)) out.push(`${W('.btn:not(.ghost)')}{box-shadow:0 0 0 2px ${rgba(readableInk(pageBackgrounds), 0.75)}!important}`);
  if (some(meanColor(backgrounds), [c.pri])) out.push(`${W('body .cta-final .btn,body .plan.dest .btn')}{box-shadow:0 0 0 2px ${c.onPri}!important}`);
  if (some(meanColor(backgrounds), [c.deep])) out.push(`${W('body .footer .btn')}{box-shadow:0 0 0 2px ${c.onDeep}!important}`);
}

// ---------- "background" on headings or body text: a plaque behind (highlighter)
function plaqueBackgroundSite(element, v, I, out) {
  const c = I.c;
  const F = backgroundFrom(v, c.soft);
  if (!F) return;
  const colors = F.solid ? [F.solid] : smoothGradient(F.colors);
  const ink = readableInk(samples(colors), [c.ink, c.bg]);
  const paint = F.solid || gradient(colors, F.direction === 'vertical' ? 'horizontal' : F.direction);
  const sel = element === 'headings' ? 'h1,h2' : '.lead,.sec-head>p';
  out.push(`${W(sel)}{background:${paint}!important;color:${ink}!important;width:fit-content;max-width:100%;padding:${element === 'headings' ? '.04em .22em .1em' : '.5em .8em'}!important;border-radius:${element === 'headings' ? '.14em' : '10px'};-webkit-box-decoration-break:clone;box-decoration-break:clone}`,
    `${W(sel.split(',').map((s) => `${s} *`).join(','))}{color:inherit!important}`,
    `${W('.hero-central,.hero-minimal,.sec-head.center,.cta-final')} ${W(sel)}{margin-inline:auto!important}`);
}

// ---------- alignment
function siteAlignment(element, value) {
  const L = [];
  const pre = SITE.region[element] ? `${W(SITE.region[element])} ` : '';
  const center = value === 'center';
  const textAlign = center ? 'center' : 'left';
  const text = element === 'headings' ? 'h1,h2,h3,h4,.footer-slogan' : element === 'body' ? 'p,li,blockquote,figcaption,.lead,dd,dt,summary' : element === 'buttons' ? null : 'h1,h2,h3,h4,p,li,blockquote,figcaption,.lead,.sec-head,.footer-slogan,dd,dt';
  if (element === 'buttons') {
    L.push(`${W('.actions,.nav-drawer')}{justify-content:${center ? 'center' : 'flex-start'}!important}`);
    return L;
  }
  L.push(`${pre}${W(text)}{text-align:${textAlign}!important}`);
  if (center) {
    L.push(`${pre}${W('.lead,.sec-head,.sec-head>p,.hero-central h1,.step p,.story p.text')}{margin-inline:auto!important}`);
    if (element !== 'headings') L.push(`${pre}${W('.actions,.seals,.sec-meta,.proof,.he-top,.cta-contact,.info-strip,.lead-note,.menu-note,.agenda-list li,.signature,.testimonial-rating,.checks li')}{justify-content:center!important}`,
      `${pre}${W('.sec-head.side')}{grid-template-columns:1fr!important;justify-items:center!important}`, `${pre}${W('.checks')}{justify-items:center!important}`);
    else L.push(`${pre}${W('.sec-meta')}{justify-content:center!important}`, `${pre}${W('.sec-head')}{margin-inline:auto!important}`, `${pre}${W('.sec-head.side')}{grid-template-columns:1fr!important}`);
  } else {
    // On the central header, loose objects on the left move to the right (the text now lives on the left).
    if (!pre || element === 'header') L.push(`${W('.hero-central .hc-object.o0')}{left:auto!important;right:24%!important}`, `${W('.hero-central .hc-object.o2')}{left:auto!important;right:20%!important}`);
    L.push(`${pre}${W('.sec-head.center,.hero-central h1,.hero-central .lead,.hero-minimal .lead,.cta-final h2,.hm-sym,.hm')}{margin-left:0!important}`,
      `${pre}${W('.hero-central,.hero-minimal,.cta-final,.sec-head.center,.hm-facts')}{text-align:left!important}`);
    if (element !== 'headings') L.push(`${pre}${W('.actions.center,.seals.center,.sec-head.center .sec-meta,.cta-contact')}{justify-content:flex-start!important}`);
  }
  return L;
}

// ---------- shadow
function siteShadow(element, value, areas) {
  const L = [];
  const pre = SITE.region[element] && element !== 'cards' ? `${W(SITE.region[element])} ` : '';
  const darkBg = areas.zones[0].T && areas.zones[0].T.dark;
  if (value === 'with') {
    const textShadow = darkBg ? '0 .06em .5em rgba(0,0,0,.55)' : '0 .05em .04em rgba(0,0,0,.12),0 .12em .5em rgba(0,0,0,.16)';
    const boxShadow = '0 18px 38px -16px rgba(0,0,0,.42),0 3px 8px -3px rgba(0,0,0,.18)';
    if (['headings', 'all', 'header', 'sections', 'footer', 'menu'].includes(element)) L.push(`${pre}${W(`${SITE.headings}`)}{text-shadow:${textShadow}!important}`);
    if (['body', 'all'].includes(element)) L.push(`${W('p,li,.lead,blockquote')}{text-shadow:0 1px 2px rgba(0,0,0,${darkBg ? 0.45 : 0.14})!important}`);
    if (['buttons', 'all', 'header', 'sections', 'menu', 'footer'].includes(element)) L.push(`${pre}${W('.btn:not(.ghost)')}{box-shadow:${boxShadow}!important}`);
    if (['cards', 'all', 'sections'].includes(element)) L.push(`${element === 'sections' ? pre : ''}${W(SITE.region.cards)}{box-shadow:${boxShadow}!important}`);
  } else {
    if (['headings', 'body', 'all', 'header', 'sections', 'footer', 'menu'].includes(element)) L.push(`${pre}${W(element === 'headings' ? SITE.headings : element === 'body' ? SITE.body : 'body *')}{text-shadow:none!important}`);
    if (['buttons', 'all', 'header', 'sections', 'menu', 'footer'].includes(element)) L.push(`${pre}${W('.btn,.btn:hover')}{box-shadow:none!important}`);
    if (['cards', 'all', 'sections', 'header'].includes(element)) L.push(`${element === 'all' ? '' : pre}${W(`${SITE.region.cards},.frame,.plan:hover,.testimonial:hover,.coupon,.cal,.hs-photo,.hk-photo,.hl-blob,.dish-photo,.services-photo,.delivery-map,.collage-photo,.polaroid,.ad`)}{box-shadow:none!important}`,
      `${element === 'all' ? '' : pre}${W('.label-wrap,.hc-object,.cta-object')}{filter:none!important}`);
  }
  return L;
}

// ------------------------------------------------------------------ CAROUSELS, EMAIL, ADS (text)
// Selectors per piece: the scope (container), the regions and the types. Color and background enter through each
// piece's color engine (carousel-slide.mjs, email.mjs, ads.mjs); what stays here is typography and shape.
const PIECE_SELECTORS = {
  carousels: {
    scope: '.car .car-lam,.car-amp .car-lam', // lists without commas inside parentheses: the scope is split on commas
    region: { header: '&.car-k0', menu: '.car-mh,.car-mn,.car-tk', footer: '.car-pe', cards: '.car-cup>div,.car-cal,.car-bs-f,.car-mapa,.car-tag-c,.car-selo,.car-sv-ui' },
    headings: '.car-tt,.car-h-oferta b,.car-cup-e b,.car-cta-of b,.car-bs-h,.car-so-l,.car-es-l,.car-nu b,.car-ad-a p,.car-ad-d p,.car-pa b,.car-dp-p b,.car-h-ano b,.car-so-ano b,.car-cal-d',
    body: '.car-tx,.car-deck,.car-kk,.car-dp-t,.car-pt-t,.car-li li,.car-pa-x,.car-cmp-c p,.car-cmp-l,.car-lc p,.car-pr-d,.car-sv-t,.car-cup-n,.car-cup-e small,.car-cup-d span,.car-pz-h,.car-nu span,.car-eq b,.car-eq small,.car-dp-a,.car-arr,.car-fr-nota,.car-qa-t,.car-colo dd,.car-colo dt,.car-so-ano small,.car-h-ano small,.car-mh,.car-mn,.car-tk,.car-pe,.car-cal-t,.car-cal-m,.car-selo,.car-ad-l,.car-h-rel em,.car-cta-nome',
    buttons: '.car-btn,.car-cta-chip',
    labels: '.car-kk,.car-cmp-l,.car-ad-l,.car-selo,.car-cal-t,.car-cal-m,.car-so-ano small,.car-h-ano small,.car-colo dt,.car-arr,.car-fr-nota,.car-cup-e small',
    zoomText: '.car-tx,.car-deck,.car-dp-t,.car-pt-t,.car-pa-x,.car-cmp-c p,.car-lc p,.car-pr-d,.car-sv-t,.car-cup-n,.car-pz-h,.car-qa-t,.car-li',
    align: (center) => [`.car-cx{align-items:${center ? 'center' : 'flex-start'}!important;text-align:${center ? 'center' : 'left'}!important}`, `.car-kk,.car-tt,.car-deck,.car-acao,.car-arr{margin-inline:${center ? 'auto' : '0'}!important;justify-content:${center ? 'center' : 'flex-start'}!important}`],
  },
  email: {
    scope: '.em-tpl,.em-x-body',
    region: { header: '.em-s-hero', menu: '.em-s-cabecalho', footer: '.em-s-rodape', cards: '.em-x-card' },
    headings: 'h1,h2,h3,.em-x-t,.em-x-giant',
    body: 'p:not(.em-x-t):not(.em-x-giant),td,li,span,a:not(.em-x-btn)',
    buttons: '.em-x-btn',
    labels: '.em-x-p',
    zoomText: '',
  },
  // Classes that ads.mjs actually emits (checked across 6 sizes × 6 styles × 7 concepts, with and without an offer):
  // headings = everything in the display font (title, number, slogan and highlight-frame names, price, coupon value);
  // body = the text font (overline, description, testimonial, captions, coupon phrase and code, item name);
  // buttons = the button (.ad-cta) and the round arrow of the 1st frame, which uses its color. The seal (.ad-selo) is
  // not a card: it is a round SVG in a square box, and card background or shadow would paint a square behind it.
  ads: {
    scope: '.ad',
    region: { cards: '.ad-cup,.ad-mb-cup,.ad-depo,.ad-etq,.ad-chip,.ad-her-price' },
    headings: '.ad-tit,.ad-tit-base,.ad-tit-rv,.ad-her-num,.ad-her-slogan,.ad-her-pd-t>b,.ad-her-lc-t>b,.ad-her--mini>span>b,.ad-bb-item>b,.ad-nums b,.ad-nota b,.ad-mb-nota b,.ad-etq-v,.ad-chip b,.ad-her-price,.ad-cup-of,.ad-cup-of2,.ad-mb-cup b',
    body: '.ad-kick,.ad-desc,.ad-dom,.ad-depo-txt,.ad-depo-aut,.ad-her-q,.ad-her-rot,.ad-her-pd-t>small,.ad-her-lc-t>small,.ad-her--mini>span>small,.ad-bb-item>small,.ad-nums small,.ad-nota small,.ad-mb-nota small,.ad-selo,.ad-etq-nome,.ad-etq-suf,.ad-chip-n,.ad-cup-fr,.ad-cup-k,.ad-cup-cod,.ad-mb-cup>span',
    buttons: '.ad-cta,.ad-seta-q',
    labels: '.ad-kick,.ad-selo,.ad-dom,.ad-her-rot,.ad-etq-nome,.ad-cup-k,.ad-cup-cod,.ad-mb-cup>span',
    zoomText: '.ad-desc,.ad-depo-txt',
    align: (center) => [`.ad-pilha{align-items:${center ? 'center' : 'flex-start'}!important;text-align:${center ? 'center' : 'left'}!important}`],
  },
};

function cssPiece(piece, res, ctx = null, { scope = null } = {}) {
  const P = PIECE_SELECTORS[piece], out = [];
  const E = scope || P.scope;
  const c = (ctx && ctx.brand && ctx.brand.colors) || { ink: '#141414', bg: '#ffffff', pri: '#2563eb', onPri: '#ffffff' };
  // Scope a selector list ("&" = the scope root itself).
  const scoped = (s) => E.split(',').map((e) => s.split(',').map((x) => (x.startsWith('&') ? `${e}${x.slice(1)}` : `${e} ${x}`)).join(',')).join(',');
  const descendants = (s) => s.split(',').map((x) => `${x} *`).join(',');
  const target = (element) => {
    if (element === 'all' || (element === 'sections' && piece !== 'email')) return W(`${scoped('&')},${scoped('*')}`);
    if (P.region[element]) return W(`${scoped(P.region[element])},${scoped(descendants(P.region[element]))}`);
    if (P[element]) return W(`${scoped(P[element])},${scoped(descendants(P[element]))}`);
    return null;
  };

  // Background of buttons and cards (the whole piece's background enters through its color engine); in email, also
  // the header, menu and footer: new background and recalculated text, without touching color boxes.
  for (const { element, value } of res.background || []) {
    if (piece === 'email' && ['header', 'menu', 'footer'].includes(element)) {
      const sel = P.region[element];
      const F = backgroundFrom(value, element === 'footer' ? c.ink : c.bg, c.ink);
      if (!F) continue;
      const colors = F.solid ? [F.solid] : smoothGradient(F.colors), backgrounds = samples(colors);
      const ink = readableInk(backgrounds, [c.ink, c.bg], 4.5);
      out.push(`${W(scoped(sel))}{background:${F.solid || gradient(colors, F.direction)}!important;background-color:${F.solid || meanColor(backgrounds)}!important}`,
        `${W(scoped(`${sel} h1,${sel} h2,${sel} h3,${sel} p,${sel} span,${sel} a,${sel} b,${sel} i,${sel} td,${sel} div`))}:not(.em-x-btn):not([style*="background"]):not(${W(scoped(`${sel} td[style*="background"] *`))}){color:${ink}!important}`,
        // The name in the SVG logo (panel and expanded) follows the ink; the symbol stays as it is.
        `${W(scoped(`${sel} svg text`))}{fill:${ink}!important}`);
      continue;
    }
    if (element !== 'buttons' && element !== 'cards') continue;
    const sel = element === 'buttons' ? P.buttons : P.region.cards;
    if (!sel) continue;
    const F = backgroundFrom(value, element === 'buttons' ? c.pri : c.bg, c.ink);
    if (!F) continue;
    const colors = F.solid ? [F.solid] : smoothGradient(F.colors);
    const ink = readableInk(samples(colors), element === 'buttons' ? [c.onPri, c.bg, c.ink] : [c.ink, c.bg], 4.5);
    const paint = F.solid || gradient(colors, F.direction === 'vertical' && element === 'buttons' ? 'horizontal' : F.direction);
    out.push(`${W(scoped(sel))}{background:${paint}!important;${F.solid ? `background-color:${F.solid}!important;` : ''}color:${ink}!important;border-color:${F.solid || 'transparent'}!important;--af:${meanColor(colors)};--aft:${ink};--ad-btn:${meanColor(colors)};--ad-btn-ink:${ink};--ad-card:${meanColor(colors)};--ad-card-ink:${ink}}`,
      `${W(scoped(descendants(sel)))}{color:inherit!important;-webkit-text-fill-color:currentColor}`);
  }

  // Text color: in carousels, the color is already checked against each slide's background (--ajt / --ajx).
  if (piece === 'carousels') for (const { element } of res.text_color || []) {
    if (element === 'headings' || element === 'all') out.push(`${W(scoped(P.headings))}{color:var(--ajt)!important}`);
    if (element === 'body' || element === 'all') out.push(`${W(scoped(P.body))}:not(${W(scoped(P.headings))}){color:var(--ajx)!important}`);
  }

  // Letter case: what the piece's fit does not already handle (headings are measured with the right case in each engine).
  let uppercaseText = false;
  for (const { element, value } of res.box || []) {
    const sel = target(element);
    if (!sel) continue;
    out.push(`${sel}{text-transform:${TRANSFORM[value]}!important}`);
    // The brand name (logo) and illustrations do not inherit.
    if (element === 'all') out.push(`${W(scoped('svg,svg *'))}{text-transform:none!important}`);
    if (piece === 'email' && ['all', 'headings', 'menu', 'footer'].includes(element)) out.push(`${W(scoped('.em-x-logo'))}{text-transform:none!important}`);
    if (value === 'uppercase' && element !== 'headings') {
      uppercaseText = true;
      out.push(`${W(scoped(P.body))}:not(${W(scoped(`${P.labels},${P.headings}`))}){letter-spacing:.02em!important}`);
    }
  }

  // Text size (headings grow in the fit calculation); uppercase running text shrinks a little.
  const textScale = valueFor(res, 'size', 'body') || 1, buttonScale = valueFor(res, 'size', 'buttons') || 1;
  const zoomText = Math.round(textScale * (uppercaseText && piece !== 'email' ? 0.93 : 1) * 1000) / 1000;
  if (zoomText !== 1 && P.zoomText) out.push(`${W(scoped(P.zoomText))}{zoom:${zoomText}!important}`);
  if (buttonScale !== 1) out.push(`${W(scoped(P.buttons))}{zoom:${buttonScale}!important}`);

  for (const { element, value } of res.weight || []) {
    const bold = value === 'bold';
    if (['headings', 'all', 'header', 'sections'].includes(element)) out.push(`${W(scoped(P.headings))}{font-weight:${bold ? 800 : 300}!important}`);
    if (['body', 'all', 'sections'].includes(element)) out.push(`${W(scoped(P.body))}:not(${W(scoped(P.headings))}){font-weight:${bold ? 700 : 300}!important}`);
    if (['buttons', 'all'].includes(element)) out.push(`${W(scoped(`${P.buttons},${descendants(P.buttons)}`))}{font-weight:${bold ? 800 : 500}!important}`);
    if (element === 'cards' && P.region.cards) out.push(`${W(scoped(`${P.region.cards},${descendants(P.region.cards)}`))}{font-weight:${bold ? 700 : 300}!important}`);
  }
  for (const { element, value } of res.spacing || []) {
    const wide = value === 'wide';
    if (['headings', 'all', 'header', 'sections'].includes(element)) out.push(`${W(scoped(P.headings))}{letter-spacing:${wide ? '.06em' : '-.035em'}!important}`);
    if (['body', 'all', 'sections'].includes(element)) out.push(`${W(scoped(P.body))}:not(${W(scoped(`${P.labels},${P.headings}`))}){letter-spacing:${wide ? '.05em' : '-.012em'}!important}`);
    if (['buttons', 'all'].includes(element)) out.push(`${W(scoped(P.buttons))}{letter-spacing:${wide ? '.08em' : '-.01em'}!important}`);
  }
  for (const { element, value } of res.italic || []) {
    const sel = target(element);
    if (sel) out.push(`${sel}{font-style:${value === 'yes' ? 'italic' : 'normal'}!important}`);
  }
  for (const { element, value } of res.alignment || []) {
    const center = value === 'center', align = center ? 'center' : 'left';
    const sel = element === 'headings' ? scoped(P.headings) : element === 'body' ? scoped(P.body) : element === 'buttons' ? null : scoped(`${P.headings},${P.body}`);
    if (sel) out.push(`${W(sel)}{text-align:${align}!important}`);
    if (P.align && element !== 'body') out.push(...P.align(center).map((rule) => rule.replace(/^([^{]+)\{/, (m, s0) => `${W(scoped(s0))}{`)));
  }
  for (const { element, value } of res.shadow || []) {
    if (value === 'with') {
      if (['headings', 'all', 'header', 'sections'].includes(element)) out.push(`${W(scoped(P.headings))}{text-shadow:0 .05em .35em rgba(0,0,0,.28)!important}`);
      if (['buttons', 'all'].includes(element)) out.push(`${W(scoped(P.buttons))}{box-shadow:0 12px 26px -12px rgba(0,0,0,.55),0 2px 6px -2px rgba(0,0,0,.25)!important}`);
      if (['cards', 'all'].includes(element) && P.region.cards) out.push(`${W(scoped(P.region.cards))}{box-shadow:0 14px 30px -14px rgba(0,0,0,.5)!important}`);
    } else {
      const sel = element === 'headings' || element === 'body' ? W(scoped(P[element])) : element === 'buttons' || element === 'cards' ? W(scoped(element === 'buttons' ? P.buttons : P.region.cards)) : W(`${scoped('&')},${scoped('*')}`);
      out.push(`${sel}{text-shadow:none!important;box-shadow:none!important}`);
      if (piece === 'carousels' && ['all', 'cards'].includes(element)) out.push(`${W(scoped('.car-cup,.car-tag-c,.car-ped-art svg'))}{filter:none!important}`);
    }
  }
  return out.join('\n');
}

// ------------------------------------------------------------------ API
// CSS (string) for the adjustments that apply to the piece, in order (the last wins). ctx: the built context
// (context.mjs) or, on the site, the information read from the document (documentInfo). Without ctx, the site uses a
// neutral palette.
export function adjustmentsCSS(adjustments, piece, ctx = null) {
  if (!PIECES.includes(piece)) return '';
  const res = resolveAdjustments(adjustments, piece);
  if (!Object.keys(res).length) return '';
  if (piece === 'site') {
    const I = infoSite(ctx) || { c: paletteTokens({ colors: { bg: '#ffffff', surf: '#f3f3f3', ink: '#141414', muted: '#5f6368', pri: '#2563eb', sec: '#94a3b8', acc: '#f59e0b' } }), hero: 'split', after: [], texture: 'none' };
    return `/* style adjustments (${adjustmentsFor(adjustments, piece).length}) */\n${siteCSS(res, I)}`;
  }
  return cssPiece(piece, res, ctx);
}
// The <style> tag ready to enter a piece's HTML ('' when there is no adjustment for it).
export function adjustmentStyles(adjustments, piece, ctx = null, { scope = null } = {}) {
  const res = resolveAdjustments(adjustments, piece);
  if (!Object.keys(res).length) return '';
  const css = piece === 'site' ? adjustmentsCSS(adjustments, piece, ctx) : cssPiece(piece, res, ctx, { scope });
  return css ? `<style data-adjustments="${piece}">${css}</style>` : '';
}

// Updates (or creates) the site document's <style id="adjustments"> without reloading the iframe. Always last in
// <head>, so it beats all the site CSS. ctx is optional: without it, the palette and blocks are read from the document.
// Returns the applied CSS.
export function applyAdjustmentsToDocument(doc, adjustments, ctx = null) {
  if (!doc || !doc.head) return '';
  const I = infoSite(ctx) || documentInfo(doc);
  const css = adjustmentsCSS(adjustments || [], 'site', I);
  let st = doc.getElementById('adjustments');
  if (!st) { st = doc.createElement('style'); st.id = 'adjustments'; }
  if (st.parentNode !== doc.head || st !== doc.head.lastElementChild) doc.head.appendChild(st);
  if (st.textContent !== css) st.textContent = css;
  return css;
}
