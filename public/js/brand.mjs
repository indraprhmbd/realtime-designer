// Visual identity: embedded fonts, text measurement and the LOGO assembled from Jev's choices
// (icon × frame × layout × name casing × font pair × palette).
import { esc, casing as applyCasing, initials, contrast } from './util.mjs';
import { styleLogo, styleSymbol } from './logos.mjs';

export const EMBEDDED_FONTS = {
  anton: [{ family: 'Anton', file: 'anton.woff2', weight: '400', style: 'normal' }],
  instrument: [{ family: 'Instrument Serif', file: 'instrument-serif.woff2', weight: '400', style: 'normal' }, { family: 'Instrument Serif', file: 'instrument-serif-italic.woff2', weight: '400', style: 'italic' }],
  outfit: [{ family: 'Outfit', file: 'outfit.woff2', weight: '100 900', style: 'normal' }],
  space: [{ family: 'Space Grotesk', file: 'space-grotesk.woff2', weight: '300 700', style: 'normal' }],
  bodoni: [{ family: 'Bodoni Moda', file: 'bodoni.woff2', weight: '400 900', style: 'normal' }],
  jost: [{ family: 'Jost', file: 'jost.woff2', weight: '300 700', style: 'normal' }],
  archivo: [{ family: 'Archivo', file: 'archivo.woff2', weight: '400 900', style: 'normal' }],
  figtree: [{ family: 'Figtree', file: 'figtree.woff2', weight: '400 900', style: 'normal' }],
  nunito: [{ family: 'Nunito', file: 'nunito.woff2', weight: '400 900', style: 'normal' }],
  fraunces: [{ family: 'Fraunces', file: 'fraunces.woff2', weight: '400 900', style: 'normal' }],
  dancing: [{ family: 'Dancing Script', file: 'dancing.woff2', weight: '400 700', style: 'normal' }],
  zilla: [{ family: 'Zilla Slab', file: 'zilla-500.woff2', weight: '500', style: 'normal' }, { family: 'Zilla Slab', file: 'zilla-700.woff2', weight: '700', style: 'normal' }],
  cinzel: [{ family: 'Cinzel', file: 'cinzel.woff2', weight: '400 900', style: 'normal' }],
  courier: [{ family: 'Courier Prime', file: 'courier-400.woff2', weight: '400', style: 'normal' }, { family: 'Courier Prime', file: 'courier-700.woff2', weight: '700', style: 'normal' }],
  crimson: [{ family: 'Crimson Pro', file: 'crimson.woff2', weight: '400 900', style: 'normal' }],
  marcellus: [{ family: 'Marcellus', file: 'marcellus.woff2', weight: '400', style: 'normal' }],
  spacemono: [{ family: 'Space Mono', file: 'spacemono-400.woff2', weight: '400', style: 'normal' }, { family: 'Space Mono', file: 'spacemono-700.woff2', weight: '700', style: 'normal' }],
  syne: [{ family: 'Syne', file: 'syne.woff2', weight: '400 800', style: 'normal' }],
  caveat: [{ family: 'Caveat', file: 'caveat.woff2', weight: '400 700', style: 'normal' }],
  righteous: [{ family: 'Righteous', file: 'righteous.woff2', weight: '400', style: 'normal' }],
};
// base = '/fonts/' (page) or a map { file: dataURI } (downloaded HTML, self-contained)
export function fontFaceCSS(base = '/fonts/', only = null) {
  let css = '';
  for (const [k, list] of Object.entries(EMBEDDED_FONTS)) {
    if (only && !only.includes(k)) continue;
    for (const f of list) {
      const url = typeof base === 'string' ? base + f.file : base[f.file];
      if (!url) continue;
      css += `@font-face{font-family:"${f.family}";src:url("${url}") format("woff2");font-weight:${f.weight};font-style:${f.style};font-display:swap}\n`;
    }
  }
  return css;
}

// ---------------- text measurement (canvas) ----------------
let cv;
export function measure(text, family, weight = 400, size = 100, tracking = 0) {
  if (typeof document === 'undefined') return String(text).length * size * 0.55;
  cv = cv || document.createElement('canvas');
  const c = cv.getContext('2d');
  c.font = `${weight} ${size}px ${family}`;
  const w = c.measureText(String(text)).width;
  return w + Math.max(0, String(text).length - 1) * tracking * size;
}
export async function loadFonts(f, extras = []) {
  if (typeof document === 'undefined' || !document.fonts) return;
  const requests = [];
  for (const k of [...(f.embedded || []), ...extras]) for (const face of EMBEDDED_FONTS[k] || []) {
    const weights = String(face.weight).split(' ').map(Number);
    for (const w of new Set([weights[0], weights[weights.length - 1], 700].filter((x) => x >= weights[0] && x <= weights[weights.length - 1]))) requests.push(`${face.style === 'italic' ? 'italic ' : ''}${w} 40px "${face.family}"`);
  }
  try { await Promise.all(requests.map((p) => document.fonts.load(p, 'AaBbCc'))); } catch { /* continue with the fallback font */ }
}
export function fontsLoaded(f, extras = []) {
  if (typeof document === 'undefined' || !document.fonts) return true;
  return [...(f.embedded || []), ...extras].every((k) => (EMBEDDED_FONTS[k] || []).every((face) => document.fonts.check(`${face.style === 'italic' ? 'italic ' : ''}${String(face.weight).split(' ')[0]} 16px "${face.family}"`, 'Aa')));
}

// ---------------- symbol (frame + icon) in a 100×100 box ----------------
const SHAPE_PATHS = {
  circle: '<circle cx="50" cy="50" r="48"/>',
  rounded_square: '<rect x="3" y="3" width="94" height="94" rx="24"/>',
  hexagon: '<path d="M50 2 91.6 26v48L50 98 8.4 74V26z"/>',
  shield: '<path d="M50 3 92 15v33c0 26-18 42.5-42 49C26 90.5 8 74 8 48V15z"/>',
  seal: '<circle cx="50" cy="50" r="48"/>',
  leaf: '<path d="M52 3c23 2 45 17 44 45-1 28-20 49-48 48C21 95 3 77 4 50 5 22 27 1 52 3z"/>',
};
// colors: { background: frame color, ink: icon color, line: detail color }
export function symbol(icon, shape, colors, { initialsText = null, font = null, sw = 1.75 } = {}) {
  const noShape = shape === 'none' || !SHAPE_PATHS[shape];
  const frame = noShape ? '' : `<g fill="${colors.background}">${SHAPE_PATHS[shape]}</g>`;
  const ring = shape === 'seal' ? `<circle cx="50" cy="50" r="40.5" fill="none" stroke="${colors.ink}" stroke-width="1.6" opacity=".85"/><circle cx="50" cy="50" r="37.2" fill="none" stroke="${colors.ink}" stroke-width=".8" opacity=".6"/>` : '';
  const scale = noShape ? 3.9 : shape === 'seal' ? 2.15 : shape === 'shield' ? 2.3 : 2.45;
  const size = 24 * scale, x = 50 - size / 2, y = (shape === 'shield' ? 48 : 50) - size / 2;
  let center;
  if (initialsText && font) {
    const fs = initialsText.length > 1 ? 40 : 52;
    center = `<text x="50" y="${shape === 'shield' ? 49 : 51}" text-anchor="middle" dominant-baseline="centered" font-family='${esc(font.logo)}' font-weight="${font.logo_weight}" font-size="${fs}" fill="${noShape ? colors.background : colors.ink}" letter-spacing="1">${esc(initialsText)}</text>`;
  } else {
    center = `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale})" fill="none" stroke="${noShape ? colors.background : colors.ink}" stroke-width="${noShape ? sw * 0.8 : sw}" stroke-linecap="round" stroke-linejoin="round">${icon.svg}</g>`;
  }
  return frame + ring + center;
}

// ---------------- full logo ----------------
// variant: 'color' (readable over the brand background), 'inv' (readable over the primary color), 'light' (readable over a dark background), 'mono'
export function logoColors(c, variant = 'color') {
  if (variant === 'inv') return { background: c.onPri, ink: c.pri, name: c.onPri, tag: c.onPri, emblemBg: c.pri };
  if (variant === 'light') return { background: c.pri, ink: c.onPri, name: '#ffffff', tag: 'rgba(255,255,255,.72)', emblemBg: '#111' };
  if (variant === 'mono') return { background: c.ink, ink: c.bg, name: c.ink, tag: c.ink, emblemBg: c.bg };
  return { background: c.pri, ink: c.onPri, name: c.ink, tag: c.priTxt, emblemBg: c.bg };
}
// "Symbol on a contrasting background" sample from the identity kit: the symbol readable over #111 across every palette, in the light
// variant (the shape in the primary color); when the primary disappears into #111 (contrast < 3:1: wine, coffee, navy, mono…), in the
// inverted variant, with the light shape (onPri), as the primary color readable over it
export const CONTRAST_BG = '#111111';
export const contrastVariant = (c) => (contrast(c.pri, CONTRAST_BG) >= 3 ? 'light' : 'inv');

export function logoSVG(ctx, { variant = 'color', compact = false, height = null, className = 'logo' } = {}) {
  const M = ctx.brand, f = M.fontConfig, c = M.colors;
  if (M.style && M.style !== 'classic') {
    const r = styleLogo(ctx, M.style, { variant, compact, className }, measure);
    if (r) return `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 ${(r.W + 16).toFixed(1)} ${(r.H + 16).toFixed(1)}"${height ? ` height="${height}"` : ''} role="illustration" aria-label="Logo ${esc(ctx.name)}">${r.body}</svg>`;
  }
  const disp = compact ? (M.layout === 'monogram' ? 'monogram' : 'horizontal') : M.layout;
  let mode = M.nameCase;
  if (f.script_logo && mode === 'uppercase') mode = 'title_case';
  const name = applyCasing(ctx.name, mode);
  const tracking = mode === 'uppercase' ? Math.max(0.06, parseFloat(f.letter_spacing) || 0) : parseFloat(f.letter_spacing) || 0;
  const color = logoColors(c, variant);
  const tag = (ctx.city && disp !== 'horizontal' ? `${ctx.pack.cat} · ${ctx.city.name}` : ctx.pack.cat).toUpperCase();
  const iconColors = { background: color.background, ink: color.ink };
  const ini = disp === 'monogram' ? initials(ctx.name) : null;
  const sym = (s) => `<g transform="scale(${s})">${symbol(ctx.icon, M.shape === 'none' && ini ? 'circle' : M.shape, iconColors, { initialsText: ini, font: f })}</g>`;
  const fam = esc(f.logo), famBody = esc(f.body);
  const tagFs = 13, tagTr = 0.2;
  let W, H, body;

  if (disp === 'badge') {
    const text = name.toUpperCase();
    const top = text.length > 22 ? text.slice(0, 22) + '…' : text;
    const fsTop = Math.min(19, 520 / Math.max(8, top.length) * 0.62);
    const bottom = (ctx.city ? ctx.city.name : ctx.pack.label).toUpperCase();
    W = 200; H = 200;
    body = `<defs><path id="arcTop${className}" d="M 36 100 A 64 64 0 0 1 164 100"/><path id="arcBottom${className}" d="M 30 100 A 70 70 0 0 0 170 100"/></defs>
      <circle cx="100" cy="100" r="98" fill="${color.background}"/>
      <circle cx="100" cy="100" r="90" fill="none" stroke="${color.ink}" stroke-width="1.4" opacity=".7"/>
      <circle cx="100" cy="100" r="54" fill="${variant === 'mono' ? c.bg : color.ink}"/>
      <g transform="translate(${100 - 46} ${100 - 46})">${`<g transform="scale(.92)">${symbol(ctx.icon, 'none', { background: color.background, ink: color.background }, { sw: 1.9 })}</g>`}</g>
      <text font-family='${fam}' font-weight="${f.logo_weight}" font-size="${fsTop.toFixed(1)}" letter-spacing="${(fsTop * 0.12).toFixed(1)}" fill="${color.ink}" text-anchor="middle"><textPath href="#arcTop${className}" startOffset="50%">${esc(top)}</textPath></text>
      <text font-family="${famBody}" font-weight="700" font-size="11" letter-spacing="3" fill="${color.ink}" text-anchor="middle" dominant-baseline="hanging"><textPath href="#arcBottom${className}" startOffset="50%">${esc(bottom)}</textPath></text>
      <g fill="${color.ink}">${tinyStar(24, 100, 5)}${tinyStar(176, 100, 5)}</g>`;
  } else if (disp === 'stacked') {
    const fs = 44, nw = measure(name, f.logo, f.logo_weight, fs, tracking), tw = measure(tag, f.body, 700, tagFs, tagTr);
    W = Math.max(120, nw, tw) + 20; H = 100 + 18 + fs * 1.05 + 10 + tagFs + 6;
    const cx = W / 2;
    body = `<g transform="translate(${cx - 50} 0)">${sym(1)}</g>
      <text x="${cx}" y="${100 + 18 + fs * 0.8}" text-anchor="middle" font-family='${fam}' font-weight="${f.logo_weight}" font-size="${fs}" letter-spacing="${(tracking * fs).toFixed(2)}" fill="${color.name}">${esc(name)}</text>
      <text x="${cx}" y="${100 + 18 + fs * 1.05 + 10 + tagFs * 0.8}" text-anchor="middle" font-family="${famBody}" font-weight="700" font-size="${tagFs}" letter-spacing="${tagFs * tagTr}" fill="${color.tag}">${esc(tag)}</text>`;
  } else if (disp === 'signature') {
    const fs = f.script_logo ? 78 : 66, nw = measure(name, f.logo, f.logo_weight, fs, tracking);
    W = nw + 58; H = fs * 1.25 + 22;
    const base = fs * 1.0;
    body = `<text x="0" y="${base}" font-family='${fam}' font-weight="${f.logo_weight}" font-size="${fs}" letter-spacing="${(tracking * fs).toFixed(2)}" fill="${color.name}">${esc(name)}</text>
      <g transform="translate(${nw + 12} ${base - fs * 0.78})"><g transform="scale(.42)">${symbol(ctx.icon, M.shape === 'none' ? 'circle' : M.shape, iconColors)}</g></g>
      <rect x="2" y="${base + fs * 0.2}" width="${Math.min(nw, 120)}" height="3" rx="1.5" fill="${c.pri}"/>
      <text x="${Math.min(nw, 120) + 12}" y="${base + fs * 0.2 + 3}" font-family="${famBody}" font-weight="700" font-size="${tagFs}" letter-spacing="${tagFs * tagTr}" fill="${color.tag}">${esc(tag)}</text>`;
  } else if (compact) { // one-line version (site menu, footer, avatar): symbol + name, without the category line
    const fs = f.script_logo ? 62 : 52, nw = measure(name, f.logo, f.logo_weight, fs, tracking);
    W = 100 + 18 + nw + 6; H = 100;
    body = `${sym(1)}
      <text x="118" y="50" dominant-baseline="centered" font-family='${fam}' font-weight="${f.logo_weight}" font-size="${fs}" letter-spacing="${(tracking * fs).toFixed(2)}" fill="${color.name}">${esc(name)}</text>`;
  } else { // horizontal and monogram
    const fs = 46, nw = measure(name, f.logo, f.logo_weight, fs, tracking), tw = measure(tag, f.body, 700, tagFs, tagTr);
    W = 100 + 20 + Math.max(nw, tw) + 6; H = 100;
    const tx = 120;
    body = `${sym(1)}
      <text x="${tx}" y="56" font-family='${fam}' font-weight="${f.logo_weight}" font-size="${fs}" letter-spacing="${(tracking * fs).toFixed(2)}" fill="${color.name}">${esc(name)}</text>
      <text x="${tx + 2}" y="80" font-family="${famBody}" font-weight="700" font-size="${tagFs}" letter-spacing="${tagFs * tagTr}" fill="${color.tag}">${esc(tag)}</text>`;
  }
  const h = height ? ` height="${height}"` : '';
  return `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}"${h} role="illustration" aria-label="Logo ${esc(ctx.name)}">${body}</svg>`;
}

// only the symbol, for avatar, favicon, background pattern
export function symbolSVG(ctx, { variant = 'color', size = 40, className = 'sym' } = {}) {
  const M = ctx.brand, color = logoColors(M.colors, variant);
  if (M.style && M.style !== 'classic') {
    const s = styleSymbol(ctx, M.style, variant, `${className}${variant}`.replace(/[^a-z0-9]/gi, ''));
    if (s) return `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${s}</svg>`;
  }
  const shape = M.shape === 'none' ? 'circle' : M.shape;
  const ini = M.layout === 'monogram' ? initials(ctx.name) : null;
  return `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${symbol(ctx.icon, shape, { background: color.background, ink: color.ink }, { initialsText: ini, font: M.fontConfig })}</svg>`;
}

function tinyStar(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * Math.PI / 180, rr = i % 2 ? r * 0.42 : r; pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`); }
  return `<polygon points="${pts.join(' ')}"/>`;
}
