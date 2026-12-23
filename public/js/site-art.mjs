// Illustrated SITE scenes: the hand-drawn "photo shoot" of each business (no photos).
// Product on a pedestal, storefront with the name on the sign, interior, counter seen from above, close-up detail,
// display case, team portraits, map and route. Everything comes from Jev's decisions: the illustration STYLE
// (ctx.site.illustration) becomes a "painter" (fills, strokes, ornaments), the PALETTE provides the colors and the
// brand ICON is the product in scene. Pure SVG, no external images: it ships inside the downloaded HTML. Random
// details use a stable seed.
import { rgba, mix, rnd, esc } from './util.mjs';

const n = (v) => Math.round(v * 10) / 10;
const n3 = (v) => Math.round(v * 1000) / 1000;
const STAR4 = (x, y, r) => `M${n(x)} ${n(y - r)}C${n(x + r * 0.16)} ${n(y - r * 0.16)} ${n(x + r * 0.16)} ${n(y - r * 0.16)} ${n(x + r)} ${n(y)}C${n(x + r * 0.16)} ${n(y + r * 0.16)} ${n(x + r * 0.16)} ${n(y + r * 0.16)} ${n(x)} ${n(y + r)}C${n(x - r * 0.16)} ${n(y + r * 0.16)} ${n(x - r * 0.16)} ${n(y + r * 0.16)} ${n(x - r)} ${n(y)}C${n(x - r * 0.16)} ${n(y - r * 0.16)} ${n(x - r * 0.16)} ${n(y - r * 0.16)} ${n(x)} ${n(y - r)}z`;
const HEART = '<path d="M12 20.3s-8-4.7-8-10.5A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 8 2.4c0 5.8-8 10.5-8 10.5z"/>';

function blob(cx, cy, r, R, pts = 7, irreg = 0.24) {
  const P = [];
  for (let i = 0; i < pts; i++) { const a = (i / pts) * Math.PI * 2, rr = r * (1 - irreg / 2 + R() * irreg); P.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
  let d = '';
  for (let i = 0; i < pts; i++) {
    const p0 = P[(i - 1 + pts) % pts], p1 = P[i], p2 = P[(i + 1) % pts], p3 = P[(i + 2) % pts];
    if (!i) d += `M${n(p1[0])} ${n(p1[1])}`;
    d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d + 'z';
}

// ------------------------------------------------------------------ tones derived from the palette
function tones(c) {
  const d = c.dark;
  return {
    sky: d ? mix(c.bg, c.pri, 0.18) : mix(c.bg, c.sec, 0.26),
    sky2: d ? mix(c.bg, c.sec, 0.12) : mix(c.bg, c.pri, 0.12),
    wall: d ? mix(c.surf, c.ink, 0.05) : c.surf,
    wall2: d ? mix(c.surf, c.pri, 0.14) : mix(c.surf, c.pri, 0.12),
    floor: d ? mix(c.bg, '#000000', 0.3) : mix(c.surf, c.ink, 0.12),
    wood: d ? mix(c.sec, c.bg, 0.5) : mix(c.sec, c.ink, 0.2),
    table: d ? mix(c.surf, c.sec, 0.16) : mix(c.bg, c.sec, 0.42),
    light: d ? mix(c.surf, c.ink, 0.17) : mix(c.bg, '#ffffff', 0.7),
    deep: d ? mix(c.bg, '#000000', 0.5) : mix(c.ink, c.pri, 0.22),
    glass: d ? mix(c.surf, c.sec, 0.3) : mix(c.bg, c.sec, 0.4),
    leaf: d ? mix(mix(c.sec, '#4c7a47', 0.6), c.bg, 0.25) : mix(c.sec, '#4c7a47', 0.62),
    pri: c.pri, sec: c.sec, acc: c.acc, ink: c.ink,
    shadow: d ? 'rgba(0,0,0,.42)' : rgba(c.ink, 0.13),
  };
}
const ON_ROLE = { pri: 'onPri', sec: 'onSec', acc: 'onAcc' };

// ------------------------------------------------------------------ the painter: illustration style → SVG attributes
export function painter(ctx, id, style = ctx.site.illustration) {
  const c = ctx.brand.colors, k = tones(c), L = style === 'line_art';
  const defs = new Map();
  const def = (key, svg) => { if (!defs.has(key)) defs.set(key, svg); return `url(#${key})`; };
  const stroke = rgba(c.ink, c.dark ? 0.72 : 0.8);
  const outline = c.dark ? mix(c.bg, '#000000', 0.55) : c.ink;
  const color = (role) => {
    const base = k[role] || role;
    if (style !== 'glass' || !k[role] || role === 'shadow') return base;
    return def(`vd${role}${id}`, `<linearGradient id="vd${role}${id}" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${mix(base, '#ffffff', 0.42)}"/><stop offset="1" stop-color="${base}"/></linearGradient>`);
  };
  // surface: fill + stroke according to the style
  const surface = (role, extra = '') => {
    if (L) {
      const inkRole = ['pri', 'acc', 'sec'].includes(role);
      const fill = role === 'sky' || role === 'sky2' ? mix(c.bg, c.pri, c.dark ? 0.1 : 0.05) : inkRole ? mix(c.bg, k[role], c.dark ? 0.24 : 0.14) : c.bg;
      return `fill="${fill}" stroke="${role === 'pri' || role === 'acc' ? c.priTxt : stroke}" stroke-width="1.3" stroke-linejoin="round"${extra}`;
    }
    const f = color(role);
    if (style === 'retro' && !['sky', 'sky2', 'shadow'].includes(role)) return `fill="${f}" stroke="${outline}" stroke-width="2" stroke-linejoin="round"${extra}`;
    return `fill="${f}"${extra}`;
  };
  // decorative stroke (detail lines)
  const line = (op = 0.18, w = 1.2) => `fill="none" stroke="${rgba(c.ink, L ? Math.min(0.8, op * 3) : op)}" stroke-width="${w}" stroke-linecap="round"`;
  const inkFor = (role) => (ON_ROLE[role] ? c[ON_ROLE[role]] : c.priTxt);

  // the PRODUCT in scene: the brand icon as an object (solid silhouette + details), in the style's own way
  function obj(icon, x, y, size, { role = 'pri', rot = 0, shadow: withShadow = true, cls = '', ink } = {}) {
    const s = size / 24, x0 = x - size / 2, y0 = y - size / 2, base = k[role] || role;
    const td = ink || inkFor(role);
    const g = (attrs, dx = 0, dy = 0) => `<g transform="translate(${n(x0 + dx * s)} ${n(y0 + dy * s)}) scale(${n3(s)})" stroke-linecap="round" stroke-linejoin="round" ${attrs}>${icon.svg}</g>`;
    let o = '';
    if (L) {
      o = g(`fill="${rgba(base, c.dark ? 0.18 : 0.1)}" stroke="${c.ink}" stroke-width="${n3(Math.max(0.5, 2.3 / s))}"`)
        + g(`fill="none" stroke="${c.priTxt}" stroke-width="${n3(Math.max(0.4, 1.4 / s))}" opacity=".7"`, 0.55, 0.55);
    } else if (style === 'stickers') {
      o = g('fill="rgba(0,0,0,.18)" stroke="rgba(0,0,0,.18)" stroke-width="4.4"', 0.6, 0.9) + g('fill="#ffffff" stroke="#ffffff" stroke-width="4.4"')
        + g(`fill="${base}" stroke="${base}" stroke-width="1.6"`) + g(`fill="none" stroke="${td}" stroke-width="1.3"`);
    } else if (style === 'glass') {
      o = g(`fill="${color(role)}" stroke="rgba(255,255,255,.75)" stroke-width="1.1"`) + g('fill="none" stroke="#ffffff" stroke-width="1.25"')
        + g('fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".6"', -0.35, -0.35);
    } else if (style === 'retro') {
      o = (withShadow ? g(`fill="${rgba(outline, 0.85)}" stroke="${rgba(outline, 0.85)}" stroke-width="1.6"`, 0.9, 0.9) : '')
        + g(`fill="${base}" stroke="${outline}" stroke-width="2.6"`) + g(`fill="${base}" stroke="${base}" stroke-width="1.1"`) + g(`fill="none" stroke="${td}" stroke-width="1.15"`);
    } else if (style === 'geometric') {
      o = (withShadow ? g(`fill="${c.dark ? '#000000' : c.ink}" stroke="${c.dark ? '#000000' : c.ink}" stroke-width="1.6" opacity=".9"`, 1.1, 1.1) : '')
        + g(`fill="${base}" stroke="${base}" stroke-width="1.6"`) + g(`fill="none" stroke="${td}" stroke-width="1.3"`);
    } else {
      o = (withShadow ? g(`fill="${k.shadow}" stroke="${k.shadow}" stroke-width="1.6"`, 0.7, 1) : '')
        + g(`fill="${base}" stroke="${base}" stroke-width="1.6"`) + g(`fill="none" stroke="${td}" stroke-width="1.3"`);
    }
    const rotated = rot ? `<g transform="rotate(${rot} ${n(x)} ${n(y)})">${o}</g>` : o;
    return cls ? `<g class="${cls}">${rotated}</g>` : rotated;
  }
  // loose icon (simple stroke)
  const ic = (icon, x, y, size, inkColor, px = 2) => { const s = size / 24; return `<g transform="translate(${n(x - size / 2)} ${n(y - size / 2)}) scale(${n3(s)})" fill="none" stroke="${inkColor}" stroke-width="${n3(px / s)}" stroke-linecap="round" stroke-linejoin="round">${icon.svg}</g>`; };
  // medal: disc + icon (support icons in orbit)
  const medal = (icon, x, y, r, role = 'acc') => {
    const bg = L ? c.bg : color(role), ink = L ? c.priTxt : inkFor(role);
    const border = L ? ` stroke="${stroke}" stroke-width="1.2"` : style === 'stickers' ? ' stroke="#ffffff" stroke-width="5"' : style === 'retro' ? ` stroke="${outline}" stroke-width="2"` : style === 'glass' ? ' stroke="rgba(255,255,255,.7)" stroke-width="1.2"' : '';
    const shadow = style === 'stickers' ? `<circle cx="${n(x + 2)}" cy="${n(y + 3)}" r="${n(r + 2.5)}" fill="rgba(0,0,0,.16)"/>` : style === 'geometric' ? `<circle cx="${n(x + 4)}" cy="${n(y + 4)}" r="${n(r)}" fill="${c.dark ? '#000' : c.ink}"/>` : '';
    return `${shadow}<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${bg}"${border}/>${ic(icon, x, y, r * 1.08, ink, Math.max(1.4, r * 0.075))}`;
  };
  const sparkle = (x, y, r, sparkColor = c.priTxt, op = 1) => `<path d="${STAR4(x, y, r)}" fill="${sparkColor}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const halftone = (dotColor = c.ink, op = 0.22, step = 8, radius = 1.6) => def(`ht${id}${step}`, `<pattern id="ht${id}${step}" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><circle cx="${step / 2}" cy="${step / 2}" r="${radius}" fill="${rgba(dotColor, op)}"/></pattern>`);
  const blur = (sd) => def(`bl${id}${sd}`, `<filter id="bl${id}${sd}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${sd}"/></filter>`);
  const radialGlow = (glowColor, op = 0.55) => def(`rg${id}${glowColor.replace(/[^a-z0-9]/gi, '')}`, `<radialGradient id="rg${id}${glowColor.replace(/[^a-z0-9]/gi, '')}"><stop offset="0" stop-color="${glowColor}" stop-opacity="${op}"/><stop offset="1" stop-color="${glowColor}" stop-opacity="0"/></radialGradient>`);
  const svgDefs = () => (defs.size ? `<defs>${[...defs.values()].join('')}</defs>` : '');
  return { c, k, id, style, L, sup: surface, color, line, obj, ic, medal, sparkle, halftone, blur, radialGlow, def, defs: svgDefs, stroke, outline, inkFor };
}

// ------------------------------------------------------------------ backgrounds and ornaments per style
// "photo studio" background: backdrop paper + floor, with the style's signature
function studioBackdrop(P, W, H, R, { floor = 0.8, cx = W / 2, cy = H * 0.44 } = {}) {
  const { c, k, style } = P, m = Math.min(W, H);
  let s = `<rect width="${W}" height="${H}" ${P.sup('sky')} stroke="none"/>`;
  const ground = `<rect y="${n(H * floor)}" width="${W}" height="${n(H * (1 - floor))}" fill="${P.L ? 'none' : style === 'glass' ? rgba('#ffffff', c.dark ? 0.04 : 0.25) : rgba(c.dark ? '#000000' : c.ink, c.dark ? 0.22 : 0.05)}"/>${P.L ? `<path d="M0 ${n(H * floor)}H${W}" ${P.line(0.22, 1)}/>` : ''}`;
  switch (style) {
    case 'line_art':
      s = `<rect width="${W}" height="${H}" fill="${mix(c.bg, c.pri, c.dark ? 0.07 : 0.035)}"/>`;
      s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(m * 0.4)}" ${P.line(0.16, 1)}/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(m * 0.32)}" ${P.line(0.1, 1)}/>`;
      s += `<path d="M${n(cx - m * 0.4)} ${n(cy)}A${n(m * 0.4)} ${n(m * 0.4)} 0 0 1 ${n(cx)} ${n(cy - m * 0.4)}" fill="none" stroke="${c.priTxt}" stroke-width="2" stroke-linecap="round"/>`;
      for (let i = 0; i < 5; i++) s += `<path d="M${n(W * (0.1 + R() * 0.8))} ${n(H * (0.08 + R() * 0.5))}m-4 0h8m-4-4v8" ${P.line(0.3, 1)}/>`;
      return s + ground;
    case 'glass': {
      const bl = P.blur(n(m * 0.08));
      s = `<rect width="${W}" height="${H}" fill="${P.def(`vf${P.id}`, `<linearGradient id="vf${P.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${k.sky}"/><stop offset="1" stop-color="${k.sky2}"/></linearGradient>`)}"/>`;
      s += `<g filter="${bl}" opacity="${c.dark ? 0.85 : 0.75}"><circle cx="${n(cx - m * 0.24)}" cy="${n(cy - m * 0.1)}" r="${n(m * 0.26)}" fill="${c.pri}"/><circle cx="${n(cx + m * 0.26)}" cy="${n(cy + m * 0.12)}" r="${n(m * 0.22)}" fill="${c.sec}"/><circle cx="${n(cx + m * 0.2)}" cy="${n(cy - m * 0.3)}" r="${n(m * 0.12)}" fill="${c.acc}"/></g>`;
      s += `<rect x="${n(cx - m * 0.3)}" y="${n(cy - m * 0.34)}" width="${n(m * 0.6)}" height="${n(m * 0.62)}" rx="${n(m * 0.06)}" fill="rgba(255,255,255,${c.dark ? 0.07 : 0.22})" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>`;
      return s + ground;
    }
    case 'geometric':
      s += `<path d="M0 ${n(H * floor)}V${n(H * floor - m * 0.46)}A${n(m * 0.46)} ${n(m * 0.46)} 0 0 1 ${n(m * 0.46)} ${n(H * floor)}z" ${P.sup('sec')}/>`;
      s += `<rect x="${n(W - m * 0.3)}" y="0" width="${n(m * 0.3)}" height="${n(m * 0.3)}" ${P.sup('pri')}/>`;
      s += `<circle cx="${n(W - m * 0.3)}" cy="${n(m * 0.3)}" r="${n(m * 0.09)}" ${P.sup('acc')}/>`;
      s += `<g ${P.line(0.35, 3)}>${[0, 1, 2, 3].map((i) => `<path d="M${n(m * 0.06)} ${n(m * (0.1 + i * 0.05))}h${n(m * 0.16)}"/>`).join('')}</g>`;
      return s + ground;
    case 'retro': {
      let rays = '';
      for (let i = 0; i < 32; i += 2) {
        const a1 = (i / 32) * Math.PI * 2, a2 = ((i + 1) / 32) * Math.PI * 2, r = m * 1.2;
        rays += `M${n(cx)} ${n(cy)}L${n(cx + r * Math.cos(a1))} ${n(cy + r * Math.sin(a1))}L${n(cx + r * Math.cos(a2))} ${n(cy + r * Math.sin(a2))}z`;
      }
      s += `<path d="${rays}" fill="${rgba(c.pri, c.dark ? 0.26 : 0.16)}"/>`;
      s += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(m * 0.36)}" fill="${P.halftone(c.ink, c.dark ? 0.3 : 0.2, 9, 1.8)}"/>`;
      return s + ground;
    }
    case 'organic':
      s += `<path d="${blob(cx + m * 0.08, cy, m * 0.38, R, 7, 0.3)}" fill="${rgba(c.sec, c.dark ? 0.35 : 0.5)}"/><path d="${blob(cx - m * 0.16, cy + m * 0.1, m * 0.24, R, 6, 0.32)}" fill="${rgba(c.acc, c.dark ? 0.3 : 0.4)}"/>`;
      s += leaf(n(cx - m * 0.44), n(cy + m * 0.3), m / 280, -32, k.leaf) + leaf(n(cx + m * 0.34), n(cy - m * 0.3), m / 360, 38, mix(k.leaf, c.pri, 0.3));
      return s + ground;
    case 'stickers': {
      s += `<path d="M${n(W * 0.08)} ${n(H * 0.2)}c10-12 20 12 30 0s20 12 30 0" fill="none" stroke="${c.priTxt}" stroke-width="4" stroke-linecap="round"/>`;
      s += `<path d="M${n(W * 0.78)} ${n(H * 0.7)}c8 8 18 8 26 0" fill="none" stroke="${c.ink}" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>`;
      s += `<circle cx="${n(W * 0.86)}" cy="${n(H * 0.18)}" r="${n(m * 0.05)}" fill="none" stroke="${c.acc}" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round"/>`;
      s += P.sparkle(W * 0.14, H * 0.62, 9, c.secTxt) + P.sparkle(W * 0.9, H * 0.42, 7, c.priTxt);
      return s + ground;
    }
    default: { // flat: studio arch behind the product
      const aw = m * 0.66, ax = cx - aw / 2, top = cy - m * 0.36, base = H * floor;
      s += `<path d="M${n(ax)} ${n(base)}V${n(top + aw / 2)}A${n(aw / 2)} ${n(aw / 2)} 0 0 1 ${n(ax + aw)} ${n(top + aw / 2)}V${n(base)}z" ${P.sup('sec')}/>`;
      s += `<path d="M${n(ax + m * 0.05)} ${n(base)}V${n(top + aw / 2)}A${n(aw / 2 - m * 0.05)} ${n(aw / 2 - m * 0.05)} 0 0 1 ${n(ax + aw - m * 0.05)} ${n(top + aw / 2)}V${n(base)}" fill="none" stroke="${rgba(c.onSec, 0.35)}" stroke-width="1.5" stroke-dasharray="2 6" stroke-linecap="round"/>`;
      s += `<circle cx="${n(cx - m * 0.33)}" cy="${n(cy - m * 0.27)}" r="${n(m * 0.07)}" ${P.sup('acc')}/>`;
      s += `<circle cx="${n(cx + m * 0.38)}" cy="${n(cy - m * 0.3)}" r="${n(m * 0.035)}" fill="none" stroke="${c.ink}" stroke-width="2" opacity=".45"/>`;
      s += `<path d="M${n(cx + m * 0.36)} ${n(cy + m * 0.2)}l${n(m * 0.05)} ${n(m * 0.09)}h-${n(m * 0.1)}z" ${P.sup('acc')}/>`;
      return s + ground;
    }
  }
}

function leaf(x, y, scale, rot, leafColor) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${n3(scale)})"><path d="M0 0C10-26 38-34 60-30 52-8 30 10 0 0z" fill="${leafColor}"/><path d="M4-1C20-12 36-20 52-26" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.4"/></g>`;
}

// loose sparkles/ornaments on top of the scene
function ornaments(P, W, H, R, count = 3) {
  const { c, style } = P;
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = W * (0.08 + R() * 0.84), y = H * (0.08 + R() * 0.5), r = 4 + R() * 7;
    if (style === 'stickers' && i === 0) s += `<g transform="translate(${n(x - 10)} ${n(y - 10)}) scale(.85)" fill="${c.acc}" stroke="#fff" stroke-width="2.4">${HEART}</g>`;
    else if (style === 'retro') s += `<path d="M${n(x)} ${n(y - r)}l${n(r * 0.3)} ${n(r * 0.7)} ${n(r * 0.75)} ${n(r * 0.08)}-${n(r * 0.56)} ${n(r * 0.5)} ${n(r * 0.18)} ${n(r * 0.75)}-${n(r * 0.67)}-${n(r * 0.4)}-${n(r * 0.67)} ${n(r * 0.4)} ${n(r * 0.18)}-${n(r * 0.75)}-${n(r * 0.56)}-${n(r * 0.5)} ${n(r * 0.75)}-${n(r * 0.08)}z" fill="${c.acc}"/>`;
    else if (style === 'organic') s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.45)}" fill="${rgba(c.pri, 0.45)}"/>`;
    else if (style === 'geometric') s += i % 2 ? `<rect x="${n(x)}" y="${n(y)}" width="${n(r * 1.4)}" height="${n(r * 1.4)}" fill="${c.priTxt}" transform="rotate(45 ${n(x)} ${n(y)})"/>` : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.6)}" fill="none" stroke="${c.ink}" stroke-width="2"/>`;
    else s += P.sparkle(x, y, r, i % 2 ? c.priTxt : style === 'glass' ? '#ffffff' : c.secTxt, style === 'glass' ? 0.85 : 1);
  }
  return s;
}

// cylindrical pedestal (or plate, or steps)
function pedestal(P, x, y, rx, ry, h, role = 'light') {
  const { c, k, L } = P;
  const top = L ? P.sup('light') : `fill="${P.color(role)}"${P.style === 'retro' ? ` stroke="${P.outline}" stroke-width="2"` : ''}`;
  const bodyColor = L ? P.sup('light') : P.style === 'glass' ? `fill="${P.color(role)}" opacity=".9"` : `fill="${mix(k[role] || role, c.dark ? '#000000' : c.ink, c.dark ? 0.22 : 0.1)}"${P.style === 'retro' ? ` stroke="${P.outline}" stroke-width="2"` : ''}`;
  return `<ellipse cx="${n(x)}" cy="${n(y + h + ry * 0.4)}" rx="${n(rx * 1.18)}" ry="${n(ry * 0.9)}" fill="${k.shadow}"/>`
    + `<path d="M${n(x - rx)} ${n(y)}V${n(y + h)}A${n(rx)} ${n(ry)} 0 0 0 ${n(x + rx)} ${n(y + h)}V${n(y)}z" ${bodyColor}/>`
    + (P.style === 'retro' ? `<path d="M${n(x - rx)} ${n(y)}V${n(y + h)}A${n(rx)} ${n(ry)} 0 0 0 ${n(x + rx)} ${n(y + h)}V${n(y)}z" fill="${P.halftone(c.ink, 0.28, 6, 1.1)}"/>` : '')
    + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" ${top}/>`
    + (L ? '' : `<path d="M${n(x - rx * 0.72)} ${n(y + ry * 0.35)}A${n(rx * 0.8)} ${n(ry * 0.7)} 0 0 0 ${n(x + rx * 0.2)} ${n(y + ry * 0.66)}" fill="none" stroke="rgba(255,255,255,${c.dark ? 0.12 : 0.55})" stroke-width="2" stroke-linecap="round"/>`);
}

// ------------------------------------------------------------------ SCENES
// PRODUCT: studio still, the brand icon floating over a pedestal (or plate, or steps)
function productScene(P, ctx, { W = 400, H = 400, i = 0, state = '', spotlight = false }) {
  const { c, k } = P, R = rnd(ctx.segmentId + 'prod' + i + P.style);
  const before = state === 'before', after = state === 'after';
  const cx = W / 2, m = Math.min(W, H);
  let s = studioBackdrop(P, W, H, R, { floor: 0.78, cx, cy: H * 0.42 });
  if (after) s += `<circle cx="${n(cx)}" cy="${n(H * 0.44)}" r="${n(m * 0.46)}" fill="${P.radialGlow(c.dark ? c.acc : P.L ? c.pri : '#ffffff', c.dark ? 0.35 : P.L ? 0.16 : 0.7)}"/>`;
  const shape = i % 3;
  const py = H * 0.7, rx = m * 0.27, ry = m * 0.055;
  if (shape === 1) { // shallow plate on the table
    s += `<ellipse cx="${n(cx)}" cy="${n(py + ry * 1.1)}" rx="${n(rx * 1.3)}" ry="${n(ry * 1.25)}" fill="${k.shadow}"/>`;
    s += `<ellipse cx="${n(cx)}" cy="${n(py)}" rx="${n(rx * 1.22)}" ry="${n(ry * 1.3)}" ${P.sup('light')}/><ellipse cx="${n(cx)}" cy="${n(py - 1)}" rx="${n(rx * 0.86)}" ry="${n(ry * 0.9)}" fill="none" stroke="${rgba(c.ink, 0.12)}" stroke-width="1.5"/>`;
  } else if (shape === 2) { // steps
    s += pedestal(P, cx + rx * 0.55, py + m * 0.02, rx * 0.7, ry * 0.8, m * 0.1, 'wall2');
    s += pedestal(P, cx - rx * 0.2, py - m * 0.03, rx * 0.8, ry, m * 0.16, 'light');
  } else s += pedestal(P, cx, py, rx, ry, m * 0.13, 'light');
  const ox = shape === 2 ? cx - rx * 0.2 : cx, oy = (shape === 2 ? py - m * 0.03 : py) - m * 0.24;
  // spotlight (cinematic hero): light cone from the top down to the pedestal
  if (spotlight) {
    const top = shape === 2 ? py - m * 0.03 : py;
    s += `<path d="M${n(ox - m * 0.05)} 0H${n(ox + m * 0.05)}L${n(ox + rx * 1.15)} ${n(top)}H${n(ox - rx * 1.15)}z" fill="${P.def(`hol${P.id}`, `<linearGradient id="hol${P.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".02"/><stop offset=".7" stop-color="#ffffff" stop-opacity=".13"/><stop offset="1" stop-color="#ffffff" stop-opacity=".2"/></linearGradient>`)}"/>`;
    s += `<ellipse cx="${n(ox)}" cy="${n(top)}" rx="${n(rx * 0.95)}" ry="${n(ry * 0.9)}" fill="${P.radialGlow('#ffffff', 0.35)}"/>`;
  }
  // contact shadow + object (float animation via CSS on the site)
  s += `<ellipse class="sa-shadow" cx="${n(ox)}" cy="${n(shape === 2 ? py - m * 0.03 : py)}" rx="${n(rx * 0.5)}" ry="${n(ry * 0.5)}" fill="${rgba(c.dark ? '#000000' : c.ink, before ? 0.1 : 0.22)}"/>`;
  s += P.obj(ctx.icon, ox, oy, m * 0.42, { cls: before ? '' : 'sa-float', role: before ? 'wall2' : 'pri', shadow: !before });
  if (before) {
    // "before": gray scribble, dust and the crooked product
    s += `<path d="M${n(ox - m * 0.2)} ${n(H * 0.16)}c12-10 22 8 34-2s22 8 34-2 22 8 34-2" fill="none" stroke="${rgba(c.ink, 0.35)}" stroke-width="3" stroke-linecap="round"/>`;
    for (let j = 0; j < 9; j++) s += `<circle cx="${n(W * (0.15 + R() * 0.7))}" cy="${n(H * (0.25 + R() * 0.5))}" r="${n(1 + R() * 2)}" fill="${rgba(c.ink, 0.25)}"/>`;
    s += `<path d="M${n(ox + m * 0.18)} ${n(oy - m * 0.2)}l8 10-6 2 9 12M${n(ox - m * 0.26)} ${n(oy + m * 0.02)}l-9 6 5 3-8 7" fill="none" stroke="${rgba(c.ink, 0.3)}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<g fill="${rgba(c.ink, 0.12)}"><ellipse cx="${n(ox - m * 0.05)}" cy="${n(oy + m * 0.05)}" rx="${n(m * 0.05)}" ry="${n(m * 0.03)}"/><ellipse cx="${n(ox + m * 0.07)}" cy="${n(oy - m * 0.06)}" rx="${n(m * 0.03)}" ry="${n(m * 0.02)}"/></g>`;
  } else {
    const [a1, a2] = ctx.supportIcons;
    if (a1) s += P.medal(a1, cx + m * 0.3, H * 0.22, m * 0.075, 'acc');
    if (a2) s += P.medal(a2, cx - m * 0.33, H * 0.5, m * 0.06, 'sec');
    s += ornaments(P, W, H, R, after ? 6 : 3);
    if (after) for (let j = 0; j < 10; j++) { const a = R() * Math.PI * 2, r = m * (0.3 + R() * 0.14); s += `<rect x="${n(ox + r * Math.cos(a))}" y="${n(oy + r * Math.sin(a) * 0.8)}" width="${n(3 + R() * 5)}" height="${n(2 + R() * 3)}" rx="1" fill="${[c.pri, c.acc, c.sec][j % 3]}" transform="rotate(${Math.round(R() * 180)} ${n(ox + r * Math.cos(a))} ${n(oy + r * Math.sin(a) * 0.8)})"/>`; }
  }
  return s;
}

// STOREFRONT: the shop seen from the sidewalk, with the NAME on the sign, striped awning and display window
function storefrontScene(P, ctx, { W = 400, H = 300 }) {
  const { c, k, L } = P, R = rnd(ctx.segmentId + 'store' + P.style), d = c.dark;
  let s = `<rect width="${W}" height="${H}" ${P.sup('sky')} stroke="none"/>`;
  if (P.style === 'retro') s += `<rect width="${W}" height="${H}" fill="${P.halftone(c.pri, d ? 0.35 : 0.22, 7, 1.3)}"/>`;
  // sun or moon + clouds/stars
  if (d) { s += `<circle cx="336" cy="52" r="20" ${L ? P.sup('light') : `fill="${mix(c.ink, c.acc, 0.35)}"`}/><circle cx="345" cy="46" r="18" fill="${k.sky}"/>`; for (let i = 0; i < 12; i++) s += `<circle cx="${n(20 + R() * 360)}" cy="${n(8 + R() * 54)}" r="${n(0.7 + R() * 1.3)}" fill="${rgba(c.ink, 0.6)}"/>`; }
  else {
    s += `<circle cx="336" cy="50" r="22" ${P.sup('acc')}/>`;
    const cloud = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})" ${L ? P.sup('light') : `fill="${mix(c.bg, '#ffffff', 0.8)}"`}><path d="M0 18a10 10 0 0 1 12-12 15 15 0 0 1 28 2 10 10 0 0 1 8 18H4A8 8 0 0 1 0 18z"/></g>`;
    s += cloud(40, 26, 1.1) + cloud(214, 12, 0.8);
  }
  // building
  s += `<rect x="46" y="76" width="308" height="200" ${P.sup('wall')}/>`;
  if (!L) s += `<rect x="46" y="76" width="308" height="200" fill="${P.halftone(c.ink, d ? 0.08 : 0.05, 5, 0.8)}"/>`;
  s += `<rect x="36" y="64" width="328" height="16" ${P.sup('deep')}/><g ${P.sup('deep')}>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((j) => `<rect x="${44 + j * 29.6}" y="80" width="12" height="6"/>`).join('')}</g>`;
  // upper windows (the middle one with a flower box)
  for (const [j, x] of [70, 176, 282].entries()) {
    s += `<rect x="${x - 4}" y="96" width="56" height="48" rx="${L ? 2 : 3}" ${P.sup('light')}/><rect x="${x}" y="100" width="48" height="40" ${P.sup('glass')}/>`;
    s += `<path d="M${x + 24} 100v40M${x} 120h48" stroke="${L ? P.stroke : k.light}" stroke-width="3"/>`;
    s += `<path d="M${x + 6} 106l12 -0M${x + 6} 106l18 18" stroke="rgba(255,255,255,${d ? 0.15 : 0.5})" stroke-width="2" stroke-linecap="round"/>`;
    if (j === 1) { s += `<rect x="${x - 6}" y="144" width="60" height="10" rx="2" ${P.sup('wood')}/>`; for (let f = 0; f < 5; f++) s += `<circle cx="${x + 2 + f * 11}" cy="${142 - (f % 2) * 3}" r="4.5" fill="${[c.pri, c.acc, c.sec][f % 3]}"${L ? ` stroke="${P.stroke}"` : ''}/>`; }
  }
  // sign with the name
  const name = String(ctx.name);
  let lines = [name];
  if (name.length > 20 && name.includes(' ')) { // break at the space closest to the middle
    const mid = name.length / 2, gap = [...name.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
    lines = [name.slice(0, gap), name.slice(gap + 1)];
  }
  const longest = Math.max(...lines.map((l) => l.length)), fs = Math.min(lines.length > 1 ? 13 : 21, 184 / Math.max(6, longest * 0.56));
  const board = d ? 'pri' : 'deep', nameColor = d ? c.onPri : k.light;
  s += `<rect x="96" y="158" width="208" height="32" rx="${L ? 1 : 3}" ${P.sup(board)}/>`;
  s += lines.map((l, j) => `<text x="200" y="${lines.length > 1 ? 168 + j * 14 : 175}" text-anchor="middle" dominant-baseline="central" style="font-family:var(--fl);font-weight:var(--lw)" font-size="${n(fs)}" letter-spacing="${n(fs * 0.04)}" fill="${L ? c.priTxt : nameColor}">${esc(l)}</text>`).join('');
  s += `<circle cx="90" cy="174" r="3.5" fill="${c.acc}"/><circle cx="310" cy="174" r="3.5" fill="${c.acc}"/>`;
  // striped awning with scalloped edge
  const tx0 = 54, tx1 = 346, ty = 196, th = 22, stripes = 12, fw = (tx1 - tx0) / stripes;
  const clipT = P.def(`ct${P.id}`, `<clipPath id="ct${P.id}"><path d="M${tx0 + 8} ${ty}H${tx1 - 8}L${tx1} ${ty + th}H${tx0}z"/></clipPath>`);
  s += `<path d="M${tx0 + 8} ${ty}H${tx1 - 8}L${tx1} ${ty + th}H${tx0}z" ${P.sup('light')}/>`;
  s += `<g clip-path="${clipT}">${Array.from({ length: stripes }, (_, j) => (j % 2 ? '' : `<rect x="${n(tx0 + j * fw)}" y="${ty}" width="${n(fw)}" height="${th}" ${L ? `fill="${mix(c.bg, c.pri, 0.18)}"` : `fill="${P.color('pri')}"`}/>`)).join('')}</g>`;
  s += Array.from({ length: stripes }, (_, j) => `<path d="M${n(tx0 + j * fw)} ${ty + th}a${n(fw / 2)} ${n(fw / 2)} 0 0 0 ${n(fw)} 0z" ${j % 2 ? P.sup('light') : L ? `fill="${mix(c.bg, c.pri, 0.18)}" stroke="${P.stroke}" stroke-width="1.3"` : `fill="${P.color('pri')}"${P.style === 'retro' ? ` stroke="${P.outline}" stroke-width="2"` : ''}`}/>`).join('');
  // display window with the product
  s += `<rect x="64" y="226" width="156" height="50" ${P.sup('wood')}/><rect x="70" y="230" width="144" height="42" ${P.sup('glass')}/>`;
  s += `<ellipse cx="116" cy="266" rx="20" ry="4" fill="${k.shadow}"/>` + P.obj(ctx.icon, 116, 250, 30, { shadow: false });
  s += `<rect x="150" y="260" width="44" height="6" rx="2" ${P.sup('light')}/>` + P.obj(ctx.supportIcons[0] || ctx.icon, 172, 248, 20, { role: 'acc', shadow: false, rot: -10 });
  s += `<path d="M78 236l26 30M94 236l22 26" stroke="rgba(255,255,255,${d ? 0.12 : 0.45})" stroke-width="3" stroke-linecap="round"/>`;
  // door, handle, lamp and hanging sign
  s += `<rect x="238" y="222" width="62" height="54" ${P.sup('wood')}/><rect x="246" y="230" width="46" height="24" rx="2" ${P.sup('glass')}/><circle cx="290" cy="262" r="2.6" fill="${c.acc}"/>`;
  s += `<path d="M318 230h14v4" fill="none" stroke="${L ? P.stroke : k.deep}" stroke-width="2.4"/><circle cx="331" cy="246" r="11" ${P.sup('acc')}/>` + P.ic(ctx.icon, 331, 246, 13, L ? c.priTxt : c.onAcc, 1.6);
  // planters
  const planter = (x, y, e) => `<path d="M${x - 10 * e} ${y}h${20 * e}l-${3 * e} ${16 * e}h-${14 * e}z" ${P.sup('pri')}/>` + [[-8, -12, -30], [0, -18, 0], [8, -12, 30]].map(([dx, dy, r]) => `<ellipse cx="${n(x + dx * e)}" cy="${n(y + dy * e)}" rx="${n(5 * e)}" ry="${n(12 * e)}" transform="rotate(${r} ${n(x + dx * e)} ${n(y + dy * e)})" ${L ? P.sup('light') : `fill="${k.leaf}"`}/>`).join('');
  s += planter(228, 262, 0.8) + planter(352, 262, 1);
  // sidewalk
  s += `<rect x="0" y="276" width="${W}" height="${H - 276}" ${P.sup('floor')}/><path d="M0 276H${W}" stroke="${rgba(c.ink, d ? 0.3 : 0.25)}" stroke-width="2"/>`;
  s += `<g ${P.line(0.12, 1.5)}>${[40, 110, 180, 250, 320, 390].map((x) => `<path d="M${x} 280v20"/>`).join('')}</g>`;
  // street lamp (glows at night)
  s += `<path d="M22 276V150" stroke="${L ? P.stroke : k.deep}" stroke-width="4"/><path d="M14 150h16l-3-12h-10z" ${P.sup('deep')}/>`;
  if (d) s += `<circle cx="22" cy="150" r="30" fill="${P.radialGlow(c.acc, 0.5)}"/>`;
  return s;
}

// INTERIOR: the room from inside (arched window, pendant lamps, counter, framed symbol)
function interiorScene(P, ctx, { W = 400, H = 300 }) {
  const { c, k, L } = P, d = c.dark, R = rnd(ctx.segmentId + 'int' + P.style);
  let s = `<rect width="${W}" height="${H}" ${P.sup('wall')} stroke="none"/>`;
  if (P.style === 'geometric') s += `<rect x="200" y="0" width="200" height="176" ${P.sup('wall2')}/>`;
  s += `<rect y="176" width="${W}" height="58" ${P.sup('wall2')}/><path d="M0 176H${W}" stroke="${L ? P.stroke : k.light}" stroke-width="4"/>`;
  s += `<g ${P.line(d ? 0.14 : 0.1, 1.5)}>${[30, 70, 110, 150, 190, 230, 270, 310, 350, 390].map((x) => `<path d="M${x} 182v48"/>`).join('')}</g>`;
  // floor
  if (P.style === 'retro' || P.style === 'geometric') {
    s += `<rect y="234" width="${W}" height="${H - 234}" ${P.sup('light')}/>`;
    let q = '';
    for (let y = 0; y < 3; y++) for (let x = 0; x < 14; x++) if ((x + y) % 2) q += `M${x * 30} ${234 + y * 22}h30v22h-30z`;
    s += `<path d="${q}" fill="${k.deep}" opacity=".85"/>`;
  } else {
    s += `<rect y="234" width="${W}" height="${H - 234}" ${P.sup('floor')}/>`;
    s += `<g ${P.line(0.1, 1.2)}>${[0, 1, 2, 3].map((j) => `<path d="M0 ${246 + j * 16}H${W}"/>`).join('')}${[60, 150, 250, 330].map((x, j) => `<path d="M${x + (j % 2) * 30} ${234 + (j % 2) * 16}v16"/>`).join('')}</g>`;
  }
  // arched window with the view outside
  const clipW = P.def(`cj${P.id}`, `<clipPath id="cj${P.id}"><path d="M34 176V96a50 50 0 0 1 100 0v80z"/></clipPath>`);
  s += `<g clip-path="${clipW}"><rect x="30" y="40" width="110" height="140" fill="${L ? mix(c.bg, c.pri, 0.06) : k.sky}"/>`;
  s += d ? `<circle cx="104" cy="82" r="11" fill="${mix(c.ink, c.acc, 0.3)}"/>` : `<circle cx="104" cy="84" r="13" ${P.sup('acc')}/>`;
  s += `<path d="M30 160c20-18 40-22 60-12s36-6 50-14v46H30z" ${L ? P.sup('light') : `fill="${k.leaf}" opacity=".85"`}/><path d="M30 170c24-10 52-10 110-2v14H30z" ${L ? P.sup('light') : `fill="${mix(k.leaf, '#000000', 0.2)}"`}/></g>`;
  s += `<path d="M34 176V96a50 50 0 0 1 100 0v80z" fill="none" stroke="${L ? P.stroke : k.light}" stroke-width="7"/><path d="M84 46v130M34 122h100" stroke="${L ? P.stroke : k.light}" stroke-width="3"/>`;
  s += `<rect x="28" y="174" width="112" height="8" rx="2" ${P.sup('light')}/>`;
  // framed symbol
  s += `<rect x="168" y="54" width="62" height="74" ${P.sup('wood')}/><rect x="175" y="61" width="48" height="60" ${P.sup('light')}/>` + P.ic(ctx.icon, 199, 91, 32, c.priTxt, 1.8);
  // pendant lamps with light cone
  for (const [j, x] of [268, 344].entries()) {
    s += `<path d="M${x} 0V60" stroke="${rgba(c.ink, 0.5)}" stroke-width="1.5"/>`;
    if (!L) s += `<path d="M${x - 16} 84L${x - 64} 200H${x + 64}L${x + 16} 84z" fill="${rgba(d ? c.acc : '#ffffff', d ? 0.12 : 0.32)}"/>`;
    s += `<path d="M${x - 22} 84C${x - 22} 68 ${x - 12} 60 ${x} 60s${22} 8 ${22} 24z" ${P.sup(j ? 'acc' : 'pri')}/><ellipse cx="${x}" cy="86" rx="7" ry="3.5" fill="${d ? mix(c.acc, '#ffffff', 0.5) : '#fff7d6'}"/>`;
  }
  // counter with the product and jars
  s += `<rect x="214" y="180" width="180" height="56" ${P.sup('wood')}/><g ${P.line(0.16, 1.4)}>${[244, 274, 304, 334, 364].map((x) => `<path d="M${x} 186v44"/>`).join('')}</g>`;
  s += `<rect x="206" y="170" width="194" height="12" rx="2" ${P.sup('deep')}/>`;
  s += `<ellipse cx="262" cy="168" rx="22" ry="4" ${P.sup('light')}/><path d="M258 168v-8h8v8" ${P.sup('light')}/><ellipse cx="262" cy="160" rx="26" ry="5" ${P.sup('light')}/>`;
  s += P.obj(ctx.icon, 262, 134, 46, { shadow: false });
  s += `<rect x="304" y="142" width="30" height="28" rx="6" ${P.sup('glass')} opacity="${L ? 1 : 0.9}"/><rect x="306" y="136" width="26" height="7" rx="2" ${P.sup('wood')}/>` + P.ic(ctx.supportIcons[0] || ctx.icon, 319, 157, 16, L ? c.priTxt : c.ink, 1.5);
  s += `<path d="M356 170h20l-3-14h-14z" ${P.sup('pri')}/>` + [[-5, -6, -24], [0, -10, 0], [6, -6, 24]].map(([dx, dy, r]) => `<ellipse cx="${366 + dx}" cy="${154 + dy}" rx="4" ry="9" transform="rotate(${r} ${366 + dx} ${154 + dy})" ${L ? P.sup('light') : `fill="${k.leaf}"`}/>`).join('');
  // stools
  for (const x of [262, 338]) s += `<path d="M${x - 10} 250l-6 44M${x + 10} 250l6 44M${x - 12} 276h24" stroke="${L ? P.stroke : k.deep}" stroke-width="3" stroke-linecap="round"/><ellipse cx="${x}" cy="248" rx="20" ry="6" ${P.sup('pri')}/>`;
  // large floor plant
  s += `<path d="M150 236h40l-6 40h-28z" ${P.sup('light')}/>`;
  for (let j = 0; j < 7; j++) { const a = -150 + j * 20 + R() * 8, l = 34 + R() * 26, x2 = 170 + Math.cos((a * Math.PI) / 180) * l, y2 = 236 + Math.sin((a * Math.PI) / 180) * l; s += `<path d="M170 236Q${n((170 + x2) / 2 - 6)} ${n((236 + y2) / 2 - 8)} ${n(x2)} ${n(y2)}" fill="none" stroke="${L ? P.stroke : k.leaf}" stroke-width="${L ? 1.3 : 9}" stroke-linecap="round"/>`; }
  return s;
}

// COUNTER (behind the scenes): top-down view, notebook, mug, the product and support icons scattered around
function counterScene(P, ctx, { W = 400, H = 300 }) {
  const { c, k, L } = P, R = rnd(ctx.segmentId + 'counter' + P.style);
  let s = `<rect width="${W}" height="${H}" ${L ? `fill="${mix(c.bg, c.sec, 0.08)}"` : P.sup('table')} stroke="none"/>`;
  s += `<g ${P.line(c.dark ? 0.08 : 0.07, 1.4)}>${[30, 78, 132, 190, 246, 290].map((y) => `<path d="M0 ${y}c80 ${n(R() * 10 - 5)} 160 ${n(R() * 10 - 5)} 240 0s120 ${n(R() * 8)} 160 0"/>`).join('')}</g>`;
  if (P.style === 'geometric') s += `<rect x="0" y="0" width="140" height="${H}" ${P.sup('wall2')}/>`;
  // notebook + pencil
  s += `<g transform="rotate(-9 110 150)"><rect x="54" y="72" width="118" height="152" rx="4" fill="${k.shadow}" transform="translate(4 6)"/><rect x="54" y="72" width="118" height="152" rx="4" ${P.sup('light')}/>`;
  s += `<g ${P.line(0.12, 1.2)}>${[0, 1, 2, 3, 4, 5, 6, 7].map((j) => `<path d="M68 ${104 + j * 14}h92"/>`).join('')}</g>`;
  s += `<g fill="${rgba(c.ink, 0.35)}">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((j) => `<circle cx="60" cy="${82 + j * 16}" r="2"/>`).join('')}</g>`;
  s += P.ic(ctx.icon, 112, 150, 54, c.priTxt, 1.6) + `<path d="M76 208c12-6 22 6 34 0s22 6 34 0" fill="none" stroke="${c.priTxt}" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>`;
  s += `<g transform="rotate(28 196 176)"><rect x="150" y="170" width="86" height="11" rx="2" ${P.sup('acc')}/><path d="M236 170l14 5.5-14 5.5z" ${P.sup('light')}/><rect x="146" y="170" width="8" height="11" rx="2" ${P.sup('pri')}/></g>`;
  // mug seen from above
  s += `<circle cx="304" cy="84" r="40" fill="${k.shadow}" transform="translate(4 6)"/><rect x="336" y="76" width="26" height="16" rx="8" ${P.sup('light')}/><circle cx="304" cy="84" r="38" ${P.sup('light')}/><circle cx="304" cy="84" r="29" ${L ? P.sup('sky') : `fill="${k.deep}"`}/>`;
  s += `<path d="M290 74c8-6 20-6 26 2" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-linecap="round"/>`;
  // the product and support icons
  s += P.obj(ctx.icon, 262, 212, 92, { rot: 12 });
  const [a1, a2] = ctx.supportIcons;
  s += P.obj(a1 || ctx.icon, 356, 236, 44, { role: 'acc', rot: -14 });
  s += P.obj(a2 || ctx.icon, 212, 54, 34, { role: 'sec', rot: 18 });
  // top-down plant
  for (let j = 0; j < 6; j++) { const a = j * 60 + R() * 12; s += `<ellipse cx="46" cy="262" rx="8" ry="22" transform="rotate(${Math.round(a)} 46 262) translate(0 -14)" ${L ? P.sup('light') : `fill="${mix(k.leaf, '#ffffff', j % 2 ? 0 : 0.12)}"`}/>`; }
  s += `<circle cx="46" cy="262" r="7" ${P.sup('pri')}/>`;
  // tag with string + crumbs
  s += `<path d="M150 262c20-18 30 4 44-14" fill="none" stroke="${rgba(c.ink, 0.4)}" stroke-width="1.4"/><g transform="rotate(-14 204 244)"><path d="M190 236h30l8 9-8 9h-30z" ${P.sup('acc')}/><circle cx="196" cy="245" r="2.4" fill="${k.table}"/></g>`;
  for (let j = 0; j < 14; j++) s += `<circle cx="${n(W * (0.08 + R() * 0.88))}" cy="${n(H * (0.06 + R() * 0.9))}" r="${n(1 + R() * 2.2)}" fill="${[c.pri, c.acc, c.ink][j % 3]}" opacity="${n(0.25 + R() * 0.4)}"/>`;
  return s;
}

// DETAIL: close-up of the product (generous crop, duotone and halftone, camera focus marks)
function detailScene(P, ctx, { W = 400, H = 300 }) {
  const { c, L } = P;
  const bg = L ? mix(c.bg, c.pri, c.dark ? 0.12 : 0.07) : P.style === 'glass' ? P.color('pri') : c.pri;
  const ink = L ? c.priTxt : c.onPri;
  let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  if (!L) s += `<rect width="${W}" height="${H}" fill="${P.halftone(c.onPri, 0.13, 7, 1.5)}"/>`;
  const size = Math.max(W, H) * 1.5, sc = size / 24, x0 = W * 0.6 - size / 2, y0 = H * 0.56 - size / 2;
  const g = (attrs, dx = 0) => `<g transform="translate(${n(x0 + dx)} ${n(y0 + dx)}) scale(${n3(sc)})" stroke-linecap="round" stroke-linejoin="round" ${attrs}>${ctx.icon.svg}</g>`;
  s += g(`fill="none" stroke="${c.acc}" stroke-width="${n3(6 / sc)}" opacity=".8"`, 9);
  s += g(`fill="${L ? 'none' : mix(c.pri, c.onPri, 0.14)}" stroke="${ink}" stroke-width="${n3((L ? 3 : 12) / sc)}"`);
  const cam = (x, y, sx, sy) => `<path d="M${x} ${y + sy * 18}V${y}H${x + sx * 18}" fill="none" stroke="${ink}" stroke-width="2.6"/>`;
  s += cam(W * 0.12, H * 0.14, 1, 1) + cam(W * 0.88, H * 0.14, -1, 1) + cam(W * 0.12, H * 0.86, 1, -1) + cam(W * 0.88, H * 0.86, -1, -1);
  s += `<circle cx="${n(W * 0.12 + 30)}" cy="${n(H * 0.14 + 8)}" r="4" fill="${c.acc}"/>`;
  return s;
}

// SHOWCASE: shelves with the products, spotlights and tags
function showcaseScene(P, ctx, { W = 400, H = 300 }) {
  const { c, k, L } = P, d = c.dark;
  let s = `<rect width="${W}" height="${H}" ${P.sup('wall')} stroke="none"/>`;
  if (P.style === 'retro') s += `<rect width="${W}" height="${H}" fill="${P.halftone(c.pri, 0.18, 8, 1.4)}"/>`;
  if (P.style === 'geometric') s += `<rect x="130" y="0" width="140" height="${H}" ${P.sup('wall2')}/>`;
  if (!L) for (const x of [100, 200, 300]) s += `<ellipse cx="${x}" cy="92" rx="56" ry="70" fill="${P.radialGlow(d ? c.acc : '#ffffff', d ? 0.22 : 0.6)}"/>`;
  const shelf = (y) => `<rect x="24" y="${y}" width="352" height="10" rx="2" ${P.sup('wood')}/><path d="M50 ${y + 10}v10l14-10M350 ${y + 10}v10l-14-10" fill="${L ? 'none' : k.deep}" stroke="${L ? P.stroke : k.deep}" stroke-width="2"/>`;
  const tag = (x, y, role) => `<path d="M${x - 14} ${y}h28v12h-28z" ${P.sup(role)}/><path d="M${x - 8} ${y + 6}h16" stroke="${L ? P.stroke : P.inkFor(role)}" stroke-width="1.6" opacity=".8"/>`;
  s += shelf(132) + shelf(236);
  s += P.obj(ctx.icon, 100, 100, 60, { role: 'pri' }) + tag(100, 146, 'light');
  s += `<rect x="176" y="118" width="48" height="14" rx="3" ${P.sup('deep')}/>` + P.obj(ctx.icon, 200, 84, 70, { role: 'sec' }) + tag(200, 146, 'acc');
  s += P.obj(ctx.icon, 300, 102, 56, { role: 'acc', rot: 8 }) + tag(300, 146, 'light');
  // bottom shelf: jars, product and plant
  s += `<rect x="72" y="194" width="40" height="42" rx="8" ${P.sup('glass')}/><rect x="74" y="186" width="36" height="10" rx="3" ${P.sup('wood')}/>` + P.ic(ctx.supportIcons[0] || ctx.icon, 92, 216, 20, L ? c.priTxt : c.ink, 1.6);
  s += `<rect x="122" y="204" width="32" height="32" rx="7" ${P.sup('glass')}/><rect x="124" y="198" width="28" height="8" rx="3" ${P.sup('pri')}/>`;
  s += P.obj(ctx.icon, 230, 206, 50, { role: 'pri', rot: -6 });
  s += `<circle cx="262" cy="176" r="15" ${P.sup('acc')}/><path d="${STAR4(262, 176, 8)}" fill="${L ? c.priTxt : c.onAcc}"/>`;
  s += `<path d="M318 236h28l-4-24h-20z" ${P.sup('pri')}/>` + [[-8, -30, -22], [0, -40, 0], [8, -30, 22]].map(([dx, dy, r]) => `<ellipse cx="${332 + dx}" cy="${212 + dy * 0.6}" rx="6" ry="14" transform="rotate(${r} ${332 + dx} ${212 + dy * 0.6})" ${L ? P.sup('light') : `fill="${k.leaf}"`}/>`).join('');
  s += `<rect y="${H - 34}" width="${W}" height="34" ${P.sup('floor')}/>`;
  return s;
}

// STAFF PORTRAIT: illustrated faceless bust (3 variations), background arch and the large initial
const SKINS = ['#e7b48c', '#b97d55', '#8a573a', '#f0c9a4', '#9c6a48'];
const HAIRS = ['#2a1c15', '#5a3b28', '#161616', '#7a4a2a'];
function portraitScene(P, ctx, { W = 300, H = 360, i = 0, name = '' }) {
  const { c, k, L } = P, R = rnd(ctx.segmentId + 'portrait' + i);
  const skin = SKINS[(i * 2 + ctx.segmentId.length) % SKINS.length], hair = HAIRS[(i + ctx.name.length) % HAIRS.length];
  const clothes = ['pri', 'sec', 'acc'][i % 3];
  const bg = [k.sky, mix(c.bg, c.acc, c.dark ? 0.18 : 0.22), k.wall2][i % 3];
  let s = `<rect width="${W}" height="${H}" fill="${L ? mix(c.bg, c.pri, 0.04) : bg}"/>`;
  if (P.style === 'retro') s += `<rect width="${W}" height="${H}" fill="${P.halftone(c.ink, 0.16, 8, 1.5)}"/>`;
  else if (P.style === 'organic') s += `<path d="${blob(150, 170, 130, R, 7, 0.28)}" fill="${rgba(c.sec, 0.4)}"/>`;
  else if (P.style === 'geometric') s += `<circle cx="${i % 2 ? 60 : 240}" cy="80" r="70" ${P.sup(i % 2 ? 'acc' : 'sec')}/>`;
  else if (P.style === 'glass') s += `<g filter="${P.blur(30)}" opacity=".7"><circle cx="90" cy="120" r="80" fill="${c.pri}"/><circle cx="220" cy="210" r="70" fill="${c.acc}"/></g>`;
  else if (P.style === 'stickers') s += P.sparkle(56, 70, 12, c.priTxt) + P.sparkle(248, 120, 9, c.secTxt);
  else s += `<circle cx="150" cy="170" r="118" ${L ? P.line(0.2, 1) : `fill="${rgba(c.pri, c.dark ? 0.16 : 0.1)}"`}/>`;
  s += `<text x="150" y="${H * 0.52}" text-anchor="middle" dominant-baseline="central" style="font-family:var(--fd);font-weight:var(--dw)" font-size="250" fill="${rgba(c.priTxt, L ? 0.08 : 0.1)}">${esc(String(name || '?').charAt(0).toUpperCase())}</text>`;
  const outline = L ? ` stroke="${P.stroke}" stroke-width="1.6"` : P.style === 'retro' ? ` stroke="${P.outline}" stroke-width="2.2"` : P.style === 'stickers' ? ' stroke="#ffffff" stroke-width="5"' : '';
  const f = (color) => (L ? `fill="${mix(c.bg, color.startsWith('url') ? c.pri : color, c.dark ? 0.42 : 0.16)}"${outline}` : `fill="${color}"${outline}`);
  const type = i % 3;
  // back hair (long)
  if (type === 0) s += `<path d="M96 186c-8-58 14-98 54-98s62 40 54 98c-4 30 6 50 14 64H82c8-14 18-34 14-64z" ${f(hair)}/>`;
  // shoulders, neck, head
  s += `<path d="M38 ${H}c4-58 44-94 112-94s108 36 112 94z" ${f(L ? k[clothes] : P.color(clothes))}/>`;
  s += `<path d="M132 222h36v46c-6 8-30 8-36 0z" ${f(mix(skin, '#000000', 0.12))}/>`;
  s += `<ellipse cx="150" cy="176" rx="40" ry="50" ${f(skin)}/>`;
  // collar and clothing detail
  s += `<path d="M122 272c10 16 46 16 56 0" fill="none" stroke="${L ? P.stroke : P.inkFor(clothes)}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
  if (type === 1) s += `<path d="M112 ${H}l14-70M188 ${H}l-14-70" stroke="${L ? P.stroke : rgba(P.inkFor(clothes), 0.5)}" stroke-width="2.5"/>`;
  // front hair
  if (type === 0) s += `<path d="M110 160c6-36 30-52 58-46 14 3 26 14 30 30-20-4-44-14-58-30-6 18-18 34-30 46z" ${f(hair)}/>`;
  else if (type === 1) s += `<path d="M108 170c-6-44 16-70 44-70 30 0 50 22 44 62-8-18-20-28-36-30-14 16-34 26-52 38z" ${f(hair)}/>`;
  else s += `<circle cx="150" cy="104" r="26" ${f(hair)}/><path d="M110 176c-4-42 14-62 40-62s44 20 40 62c-4-20-18-34-40-34s-36 14-40 34z" ${f(hair)}/>`;
  // pin/badge with the support icon
  const ap = ctx.supportIcons[i % Math.max(1, ctx.supportIcons.length)] || ctx.icon;
  s += P.medal(ap, 206, 300, 17, i % 2 ? 'acc' : 'light');
  return s;
}

// MAP (location) and ROUTE (delivery)
function mapScene(P, ctx, { W = 600, H = 360, route = false }) {
  const { c, k, L } = P, d = c.dark;
  const base = L ? c.bg : d ? mix(c.surf, c.bg, 0.4) : mix(c.bg, c.surf, 0.6);
  const block = L ? `fill="${c.bg}" stroke="${P.stroke}" stroke-width="1"` : `fill="${d ? mix(c.surf, c.ink, 0.07) : mix(c.surf, c.ink, 0.05)}"`;
  let s = `<rect width="${W}" height="${H}" fill="${base}"/>`;
  const cols = [[0, 96], [118, 214], [236, 330], [352, 470], [492, 600]], rows = [[0, 70], [92, 160], [182, 262], [284, 360]];
  for (const [ci, [x0, x1]] of cols.entries()) for (const [ri, [y0, y1]] of rows.entries()) {
    if ((ci === 3 && ri === 1) || (ci === 0 && ri === 2)) continue; // plaza and park
    s += `<rect x="${x0 + 4}" y="${y0 + 4}" width="${x1 - x0 - 8}" height="${y1 - y0 - 8}" rx="6" ${block}/>`;
    if (!L && (ci + ri) % 2) s += `<rect x="${x0 + 12}" y="${y0 + 12}" width="${Math.min(40, x1 - x0 - 24)}" height="${Math.min(26, y1 - y0 - 24)}" rx="3" fill="${rgba(c.ink, d ? 0.06 : 0.04)}"/>`;
  }
  // park and plaza
  s += `<rect x="4" y="186" width="88" height="72" rx="10" ${L ? P.sup('light') : `fill="${mix(base, k.leaf, 0.35)}"`}/>`;
  for (const [x, y] of [[26, 206], [48, 230], [70, 204], [30, 240], [72, 240]]) s += `<circle cx="${x}" cy="${y}" r="8" ${L ? P.sup('light') : `fill="${mix(base, k.leaf, 0.6)}"`}/>`;
  s += `<rect x="356" y="96" width="110" height="60" rx="30" ${L ? P.sup('light') : `fill="${mix(base, c.sec, 0.22)}"`}/><circle cx="411" cy="126" r="12" ${L ? P.sup('light') : `fill="${mix(base, c.acc, 0.35)}"`}/>`;
  // curved river/avenue
  s += `<path d="M-10 318C120 292 220 330 340 306S520 262 610 280" fill="none" stroke="${L ? mix(c.bg, c.pri, 0.1) : k.glass}" stroke-width="26" opacity="${L ? 1 : 0.9}"/>`;
  s += `<path d="M-10 318C120 292 220 330 340 306S520 262 610 280" fill="none" stroke="${rgba('#ffffff', d ? 0.12 : 0.4)}" stroke-width="2" stroke-dasharray="10 12"/>`;
  // main streets
  s += `<path d="M0 171H600M225 0V360" stroke="${L ? P.stroke : d ? rgba('#ffffff', 0.08) : '#ffffff'}" stroke-width="${L ? 1 : 10}" opacity="${L ? 0.5 : 0.8}"/>`;
  const px = 290, py = 150;
  if (route) { // from the counter to the customer's home, along the streets (inside the area visible at 5:4)
    const hx = 440, hy = 62;
    s += `<path class="sa-route" d="M${px + 4} ${py + 20}H${hx - 60}V${hy + 20}H${hx - 24}" fill="none" stroke="${c.priTxt}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 10"/>`;
    s += `<circle cx="${hx}" cy="${hy + 20}" r="24" ${P.sup('acc')}/>` + P.ic({ svg: '<path d="M3.5 11 12 3.5l8.5 7.5"/><path d="M5.5 9.5v11h13v-11"/><path d="M10 20.5V15h4v5.5"/>' }, hx, hy + 20, 26, L ? c.priTxt : c.onAcc, 2);
    s += `<g class="sa-rider"><circle cx="${hx - 60}" cy="${py - 24}" r="21" fill="${c.bg}" stroke="${c.priTxt}" stroke-width="2"/>` + P.ic({ svg: '<circle cx="6" cy="17" r="2.8"/><circle cx="18" cy="17" r="2.8"/><path d="M8.8 17h6.5l2.2-6.2h-3.7M17.5 10.8 16 6.5h-2.5"/><path d="M3.2 12.5h6.3l1.8 2.5"/><rect x="3" y="7" width="5.5" height="5.5" rx=".9"/>' }, hx - 60, py - 24, 25, c.priTxt, 1.8) + '</g>';
  }
  s += `<circle class="sa-pulse" cx="${px}" cy="${py + 14}" r="34" fill="${rgba(c.pri, 0.22)}"/><circle cx="${px}" cy="${py + 14}" r="16" fill="${rgba(c.pri, 0.28)}"/>`;
  s += `<path d="M${px} ${py + 16}s-24-20-24-37a24 24 0 0 1 48 0c0 17-24 37-24 37z" fill="${c.pri}"/><circle cx="${px}" cy="${py - 22}" r="9" fill="${c.onPri}"/>`;
  const name = String(ctx.name), fsN = name.length > 26 ? 11.5 : 14;
  const bw = Math.min(W - px - 34, Math.max(110, name.length * fsN * 0.6 + 34));
  s += `<g><rect x="${px + 26}" y="${py - 64}" width="${n(bw)}" height="34" rx="8" fill="${c.bg}" stroke="${c.line}"/><circle cx="${px + 42}" cy="${py - 47}" r="4" fill="${c.acc}"/><text x="${px + 54}" y="${py - 42}" style="font-family:var(--fb)" font-size="${fsN}" font-weight="700" fill="${c.ink}"${name.length * fsN * 0.6 > bw - 34 ? ` textLength="${n(bw - 38)}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(name)}</text></g>`;
  return s;
}

// THUMBNAIL (menu): the item served, seen from above, with its own color and angle
export function thumbnail(ctx, i, id = 'mi') {
  const P = painter(ctx, String(id).replace(/[^a-z0-9]/gi, '') + i), { c, k, L } = P, R = rnd(ctx.segmentId + 'mini' + i);
  const role = ['pri', 'sec', 'acc', 'pri'][i % 4], bg = [k.sky, k.wall2, mix(c.bg, c.acc, c.dark ? 0.2 : 0.18), k.sky2][i % 4];
  let s = `<rect width="120" height="120" fill="${L ? mix(c.bg, c.pri, 0.05) : bg}"/>`;
  if (P.style === 'retro') s += `<rect width="120" height="120" fill="${P.halftone(c.ink, 0.14, 6, 1.1)}"/>`;
  s += `<circle cx="62" cy="64" r="44" fill="${k.shadow}"/><circle cx="60" cy="60" r="44" ${P.sup('light')}/><circle cx="60" cy="60" r="33" fill="none" stroke="${rgba(c.ink, L ? 0.35 : 0.1)}" stroke-width="1.4"/>`;
  s += P.obj(ctx.icon, 60, 60, 46, { role, rot: [-12, 8, -4, 14][i % 4] });
  for (let j = 0; j < 5; j++) { const a = R() * Math.PI * 2, r = 38 + R() * 4; s += `<circle cx="${n(60 + r * Math.cos(a))}" cy="${n(60 + r * Math.sin(a))}" r="${n(1.4 + R() * 1.6)}" fill="${[c.acc, c.pri, c.sec][j % 3]}" opacity=".8"/>`; }
  if (i === 3) s += P.sparkle(100, 20, 9, c.priTxt) + P.sparkle(18, 98, 6, c.secTxt);
  return `<svg class="sa" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">${P.defs()}${s}</svg>`;
}

// LOOSE OBJECT (floating stickers): only the product/icon in the style's own way, in a 100×100 box
export function looseObject(ctx, icon, { role = 'pri', id = 'os', rot = 0, style } = {}) {
  const P = painter(ctx, String(id).replace(/[^a-z0-9]/gi, ''), style || ctx.site.illustration);
  return `<svg class="sa" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${P.defs()}${P.obj(icon, 50, 50, 70, { role, rot })}</svg>`;
}

const SCENES = { product: productScene, storefront: storefrontScene, interior: interiorScene, counter: counterScene, detail: detailScene, showcase: showcaseScene, portrait: portraitScene, map: mapScene };
const SIZES = { product: [400, 400], storefront: [400, 300], interior: [400, 300], counter: [400, 300], detail: [400, 300], showcase: [400, 300], portrait: [300, 360], map: [600, 360] };

// scene(type, ctx, { id, style, i, state, spotlight, route, cover, cls, ... }) → ready <svg>
export function scene(type, ctx, o = {}) {
  const [W, H] = o.W && o.H ? [o.W, o.H] : SIZES[type] || [400, 300];
  const id = String(o.id || type).replace(/[^a-z0-9]/gi, '');
  const P = painter(ctx, id, o.style || ctx.site.illustration);
  const body = (SCENES[type] || productScene)(P, ctx, { ...o, W, H });
  return `<svg class="sa ${o.cls || ''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="${o.cover === false ? 'xMidYMid meet' : 'xMidYMid slice'}" aria-hidden="true" focusable="false">${P.defs()}${body}</svg>`;
}

// circular seal with text around it (spins slowly on the site)
export function rotatingSeal(text, { id = 'sg', size = 120, color = 'currentColor', font = 'var(--fk)', center = '' } = {}) {
  const t = String(text).toUpperCase();
  const r = 38, circ = 2 * Math.PI * r;
  const fs = Math.max(6.4, Math.min(9.6, (circ / Math.max(12, t.length)) * 1.12));
  return `<svg class="seal-spin" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><defs><path id="${id}" d="M50 50m-${r} 0a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1-${r * 2} 0"/></defs><g class="seal-spin-text"><text style="font-family:${font}" font-size="${n(fs)}" font-weight="700" letter-spacing="${n(fs * 0.18)}" fill="${color}"><textPath href="#${id}" textLength="${n(circ - fs * 0.9)}" lengthAdjust="spacing">${esc(t)}</textPath></text></g>${center}</svg>`;
}
