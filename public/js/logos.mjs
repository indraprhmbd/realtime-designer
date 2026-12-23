// Logo styles (Jev picks the style the same way it picks the palette; the drawing is ours, in SVG).
// Each style uses the SAME brand decisions: palette, font pair, icon, name casing and category/city.
// Art direction references: OpenDesign "taste" rules (github.com/nexu-io/open-design, Apache-2.0) —
// strong contrast, one accent color, typography as the protagonist, nothing generic.
import { esc, casing as applyCasing, initials, mix, contrast } from './util.mjs';

const f2 = (v) => (Math.round(v * 100) / 100).toString();
const iconG = (icon, x, y, size, color, sw = 1.9) => `<g transform="translate(${f2(x)} ${f2(y)}) scale(${f2(size / 24)})" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${icon.svg}</g>`;

// colors for each variant: background (where the logo sits), name, tag, strong (shapes), readable (what pickReadable paints the shape with), accent
function palette(c, variant) {
  if (variant === 'inv') return { base: c.pri, name: c.onPri, tag: c.onPri, strong: c.onPri, readable: c.pri, accent: c.onPri, ink: c.onPri };
  if (variant === 'light') return { base: '#111111', name: '#ffffff', tag: 'rgba(255,255,255,.72)', strong: c.pri, readable: c.onPri, accent: c.acc, ink: '#ffffff' };
  if (variant === 'mono') return { base: c.bg, name: c.ink, tag: c.ink, strong: c.ink, readable: c.bg, accent: c.ink, ink: c.ink };
  return { base: c.bg, name: c.ink, tag: c.priTxt, strong: c.pri, readable: c.onPri, accent: c.acc === c.bg ? c.priTxt : c.acc, ink: c.priTxt };
}

export const HANDWRITTEN_FONT = '"Dancing Script", "Snell Roundhand", cursive';

// ---------------------------------------------------------------- 100×100 symbols for each style (avatar, favicon, card)
export function styleSymbol(ctx, style, variant = 'color', uid = 's') {
  const M = ctx.brand, f = M.fontConfig, c = M.colors, k = palette(c, variant), ic = ctx.icon;
  const ini = initials(ctx.name), letter = ini[0] || '?';
  switch (style) {
    case 'wordmark':
      return `<circle cx="50" cy="50" r="48" fill="${k.strong}"/><text x="48" y="53" text-anchor="middle" dominant-baseline="centered" font-family='${esc(f.logo)}' font-weight="${f.logo_weight}" font-size="60" fill="${k.readable}">${esc(letter)}</text><circle cx="72" cy="68" r="6.5" fill="${k.accent === k.strong ? k.readable : k.accent}"/>`;
    case 'block':
      return `<rect x="2" y="2" width="96" height="96" rx="24" fill="${k.strong}"/>${iconG(ic, 21, 21, 58, k.readable, 2.1)}`;
    case 'stamp':
      return `${inkFilter(uid)}<g filter="url(#ink${uid})" transform="rotate(-6 50 50)"><circle cx="50" cy="50" r="45" fill="none" stroke="${k.ink}" stroke-width="4.5"/><circle cx="50" cy="50" r="38" fill="none" stroke="${k.ink}" stroke-width="1.6"/>${iconG(ic, 26, 26, 48, k.ink, 2.4)}</g>`;
    case 'monogram':
      return `<path d="M50 3 97 50 50 97 3 50z" fill="${variant === 'color' ? c.bg : k.base}" stroke="${k.accent}" stroke-width="2"/><path d="M50 12 88 50 50 88 12 50z" fill="none" stroke="${k.accent}" stroke-width=".9" opacity=".6"/><text x="50" y="51" text-anchor="middle" dominant-baseline="centered" font-family='${esc(f.logo)}' font-weight="${f.logo_weight}" font-size="${ini.length > 1 ? 28 : 36}" letter-spacing="1" fill="${k.name}">${esc(ini)}</text>`;
    case 'bauhaus':
      return `<path d="M4 96V50a46 46 0 0 1 46 46z" fill="${variant === 'color' ? c.sec : k.strong}"/><circle cx="34" cy="34" r="30" fill="${k.strong}"/><rect x="58" y="4" width="38" height="38" fill="${variant === 'color' ? c.acc : k.accent}"/><circle cx="76" cy="76" r="20" fill="${variant === 'mono' ? k.name : c.ink}"/>${iconG(ic, 19, 19, 30, k.readable, 2.4)}`;
    case 'poster':
      return `<rect x="2" y="2" width="96" height="96" rx="6" fill="${k.strong}"/><text x="50" y="56" text-anchor="middle" dominant-baseline="centered" font-family='${esc(f.logo)}' font-weight="${f.logo_weight}" font-size="70" fill="${k.readable}">${esc(letter.toUpperCase())}</text><rect x="16" y="82" width="68" height="5" fill="${k.accent === k.strong ? k.readable : k.accent}"/>`;
    case 'handwritten':
      return `<circle cx="50" cy="50" r="48" fill="${variant === 'color' ? c.soft : k.strong}"/><text x="50" y="52" text-anchor="middle" dominant-baseline="centered" font-family='${esc(f.script_logo ? f.logo : HANDWRITTEN_FONT)}' font-weight="700" font-size="58" fill="${variant === 'color' ? c.priTxt : k.readable}">${esc(letter)}</text>`;
    case 'app': {
      // the icon contrasts with the square (≥ 3:1 across the gradient band under it, from 1/4 to 3/4): white when it passes; otherwise
      // the color the variant paints shapes with (in inv, the primary color readable over the square onPri), and finally black or white
      const end = variant === 'color' ? c.acc : k.accent, under = [0.25, 0.5, 0.75].map((t) => mix(k.strong, end, t));
      const note = (x) => Math.min(...under.map((y) => contrast(x, y)));
      const ink = ['#ffffff', k.readable, '#111111'].find((x) => note(x) >= 3) || (note('#ffffff') >= note('#111111') ? '#ffffff' : '#111111');
      return `<defs><linearGradient id="gApp${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${k.strong}"/><stop offset="1" stop-color="${end}"/></linearGradient></defs><rect x="2" y="2" width="96" height="96" rx="28" fill="url(#gApp${uid})"/><path d="M8 30C12 14 22 8 40 8h20" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>${iconG(ic, 22, 22, 56, ink, 2.1)}`;
    }
    case 'organic':
      return `<path d="M58 4c20 3 38 20 37 44-1 27-22 48-47 47C22 94 5 74 7 49 9 22 32 1 58 4z" fill="${variant === 'color' ? c.acc : k.accent}" opacity=".32" transform="rotate(14 50 50)"/><path d="M52 7c22 1 41 18 40 42-1 25-20 45-44 44C24 92 7 74 8 50 9 25 29 6 52 7z" fill="${k.strong}"/>${iconG(ic, 25, 24, 50, k.readable, 2)}`;
    default:
      return '';
  }
}

function inkFilter(uid) {
  // worn ink: missing spots + slightly irregular edge (SVG filters only, no image)
  return `<defs><filter id="ink${uid}" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="r"/><feColorMatrix in="r" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -12 8.7" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="c"/><feTurbulence type="turbulence" baseFrequency=".035" numOctaves="1" seed="3" result="w"/><feDisplacementMap in="c" in2="w" scale="1.5"/></filter></defs>`;
}

// ---------------------------------------------------------------- full logos
// returns { W, H, body } or null (classic style = legacy drawing from brand.mjs)
export function styleLogo(ctx, style, { variant = 'color', compact = false, className = 'logo' } = {}, measure) {
  const M = ctx.brand, f = M.fontConfig, c = M.colors, k = palette(c, variant), ic = ctx.icon;
  const uid = `${className}${style}${variant}`.replace(/[^a-z0-9]/gi, '');
  const mode = f.script_logo && M.nameCase === 'uppercase' ? 'title_case' : M.nameCase;
  const name = applyCasing(ctx.name, mode);
  const tr = mode === 'uppercase' ? Math.max(0.06, parseFloat(f.letter_spacing) || 0) : parseFloat(f.letter_spacing) || 0;
  const fam = esc(f.logo), famBody = esc(f.body);
  const tag = (ctx.city ? `${ctx.pack.cat} · ${ctx.city.name}` : ctx.pack.cat).toUpperCase();
  const tagFs = 12.5, tagLs = 3.2;
  const tw = measure(tag, f.body, 700, tagFs, tagLs / tagFs);
  const sym = (x, y, s) => `<g transform="translate(${f2(x)} ${f2(y)}) scale(${f2(s)})">${styleSymbol(ctx, style, variant, uid)}</g>`;
  const nameTxt = (x, y, fs, extra = '') => `<text x="${f2(x)}" y="${f2(y)}" font-family='${fam}' font-weight="${f.logo_weight}" font-size="${fs}" letter-spacing="${f2(tr * fs)}" fill="${k.name}"${extra}>${esc(name)}</text>`;
  const tagTxt = (x, y, color = k.tag, anchor = 'start') => `<text x="${f2(x)}" y="${f2(y)}" text-anchor="${anchor}" font-family="${famBody}" font-weight="700" font-size="${tagFs}" letter-spacing="${tagLs}" fill="${color}">${esc(tag)}</text>`;

  // one-line version (site menu, footer): style symbol + name
  if (compact && !['wordmark', 'handwritten', 'poster'].includes(style)) {
    const fs = f.script_logo ? 62 : 52, nw = measure(name, f.logo, f.logo_weight, fs, tr);
    return { W: 100 + 18 + nw + 6, H: 100, body: `${sym(0, 0, 1)}${nameTxt(118, 50, fs, ' dominant-baseline="centered"')}` };
  }

  switch (style) {
    case 'wordmark': {
      const fs = f.script_logo ? 86 : 72, nw = measure(name, f.logo, f.logo_weight, fs, tr), r = fs * 0.085;
      const dot = `<circle cx="${f2(nw + fs * 0.1 + r)}" cy="${f2(fs * 0.86 - r)}" r="${f2(r)}" fill="${k.accent}"/>`;
      if (compact) return { W: nw + fs * 0.1 + r * 2 + 6, H: fs * 1.08, body: nameTxt(0, fs * 0.86, fs) + dot };
      const lw = Math.min(nw, Math.max(tw, 120));
      return { W: Math.max(nw + fs * 0.1 + r * 2 + 6, tw + 4), H: fs + 40, body: `${nameTxt(0, fs * 0.86, fs)}${dot}<rect x="1" y="${f2(fs + 6)}" width="${f2(lw)}" height="1.3" fill="${k.name}" opacity=".28"/>${tagTxt(1, fs + 30)}` };
    }
    case 'block': {
      const fs = 50, nw = measure(name, f.logo, f.logo_weight, fs, tr);
      return { W: 100 + 22 + Math.max(nw, tw) + 6, H: 100, body: `${sym(0, 0, 1)}${nameTxt(122, 56, fs)}${tagTxt(124, 84)}` };
    }
    case 'stamp': {
      const top = name.toUpperCase().length > 24 ? name.toUpperCase().slice(0, 24) + '…' : name.toUpperCase();
      const fsTop = Math.max(15, Math.min(27, 600 / Math.max(8, top.length) * 0.68));
      const bottom = (ctx.city ? ctx.city.name : ctx.pack.label).toUpperCase();
      const star = (cx, cy, r) => { const p = []; for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * Math.PI / 180, rr = i % 2 ? r * 0.42 : r; p.push(`${f2(cx + rr * Math.cos(a))},${f2(cy + rr * Math.sin(a))}`); } return `<polygon points="${p.join(' ')}" fill="${k.ink}"/>`; };
      return { W: 220, H: 220, body: `${inkFilter(uid)}<defs><path id="arcT${uid}" d="M 38 110 A 72 72 0 0 1 182 110"/><path id="arcB${uid}" d="M 32 110 A 78 78 0 0 0 188 110"/></defs>
        <g filter="url(#ink${uid})" transform="rotate(-5 110 110)">
          <circle cx="110" cy="110" r="103" fill="none" stroke="${k.ink}" stroke-width="8"/>
          <circle cx="110" cy="110" r="92" fill="none" stroke="${k.ink}" stroke-width="2.6"/>
          <circle cx="110" cy="110" r="57" fill="none" stroke="${k.ink}" stroke-width="2.6"/>
          <text font-family='${fam}' font-weight="${f.logo_weight}" font-size="${f2(fsTop)}" letter-spacing="${f2(fsTop * 0.14)}" fill="${k.ink}" text-anchor="middle"><textPath href="#arcT${uid}" startOffset="50%">${esc(top)}</textPath></text>
          <text font-family="${famBody}" font-weight="800" font-size="13.5" letter-spacing="3.4" fill="${k.ink}" text-anchor="middle" dominant-baseline="hanging"><textPath href="#arcB${uid}" startOffset="50%">${esc(bottom)}</textPath></text>
          ${star(32, 110, 6)}${star(188, 110, 6)}
          ${iconG(ic, 110 - 36, 110 - 38, 72, k.ink, 2.6)}
          <text x="110" y="160" text-anchor="middle" font-family="${famBody}" font-weight="700" font-size="10" letter-spacing="2.6" fill="${k.ink}">EST. ${ctx.year || ''}</text>
        </g>` };
    }
    case 'monogram': {
      const txt = name.toUpperCase(), fs = 30, ls = 0.28;
      const nw = measure(txt, f.logo, f.logo_weight, fs, ls), W = Math.max(nw, tw + 90, 200) + 24, cx = W / 2;
      return { W, H: 100 + 18 + fs + 34, body: `<g transform="translate(${f2(cx - 50)} 0)">${styleSymbol(ctx, 'monogram', variant, uid)}</g>
        <text x="${f2(cx)}" y="${f2(100 + 18 + fs * 0.82)}" text-anchor="middle" font-family='${fam}' font-weight="${f.logo_weight}" font-size="${fs}" letter-spacing="${f2(fs * ls)}" fill="${k.name}">${esc(txt)}</text>
        <rect x="${f2(cx - tw / 2 - 40)}" y="${f2(100 + 18 + fs + 16)}" width="28" height="1" fill="${k.accent}"/><rect x="${f2(cx + tw / 2 + 12)}" y="${f2(100 + 18 + fs + 16)}" width="28" height="1" fill="${k.accent}"/>
        ${tagTxt(cx, 100 + 18 + fs + 21, k.tag, 'middle')}` };
    }
    case 'bauhaus': {
      const fs = 48, nw = measure(name, f.logo, f.logo_weight, fs, tr);
      const dots = [c.pri, c.sec, c.acc].map((h, i) => `<circle cx="${f2(126 + tw + 12 + i * 12)}" cy="80" r="4" fill="${variant === 'mono' ? k.name : h}"/>`).join('');
      return { W: 100 + 24 + Math.max(nw, tw + 48) + 6, H: 100, body: `${sym(0, 0, 1)}${nameTxt(124, 56, fs)}${tagTxt(126, 84)}${dots}` };
    }
    case 'poster': {
      const words = name.toUpperCase().split(/\s+/).filter(Boolean);
      const lines = words.length <= 1 ? words : words.length === 2 ? words : [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')];
      const fs = compact ? 56 : 64, lh = fs * 0.92;
      if (compact) { const t = lines.join(' '), nw = measure(t, f.logo, f.logo_weight, fs, 0.01); return { W: nw + 8, H: fs * 1.05, body: `<text x="0" y="${f2(fs * 0.86)}" font-family='${fam}' font-weight="${f.logo_weight}" font-size="${fs}" letter-spacing="${f2(fs * 0.01)}" fill="${k.name}">${esc(t)}</text>` }; }
      const widths = lines.map((l) => measure(l, f.logo, f.logo_weight, fs, 0.01)), maxW = Math.max(...widths);
      const n = lines.length, yLast = (n - 1) * lh;
      let body = '';
      lines.forEach((l, i) => {
        const y = i * lh + fs * 0.86;
        if (i === n - 1) body += `<rect x="-6" y="${f2(yLast + fs * 0.06)}" width="${f2(widths[i] + 12)}" height="${f2(fs * 0.9)}" fill="${k.strong}"/>`;
        body += `<text x="0" y="${f2(y)}" font-family='${fam}' font-weight="${f.logo_weight}" font-size="${fs}" letter-spacing="${f2(fs * 0.01)}" fill="${i === n - 1 ? k.readable : k.name}">${esc(l)}</text>`;
      });
      const cy = 26, cx = maxW + 38;
      body += `<circle cx="${f2(cx)}" cy="${cy}" r="24" fill="${k.accent}"/>${iconG(ic, cx - 15, cy - 15, 30, variant === 'color' ? c.onAcc : k.readable, 2.3)}`;
      body += tagTxt(0, n * lh + fs * 0.25 + 14);
      return { W: Math.max(maxW + 70, tw + 10), H: n * lh + fs * 0.25 + 22, body };
    }
    case 'handwritten': {
      const famS = esc(f.script_logo ? f.logo : HANDWRITTEN_FONT);
      const txt = applyCasing(ctx.name, 'title_case'), fs = compact ? 64 : 82;
      const nw = measure(txt, f.script_logo ? f.logo : HANDWRITTEN_FONT, 700, fs, 0);
      const base = fs * 0.9, y = base + fs * 0.16;
      const swash = `<path d="M 6 ${f2(y)} C ${f2(nw * 0.32)} ${f2(y + 11)}, ${f2(nw * 0.62)} ${f2(y - 7)}, ${f2(nw * 0.96)} ${f2(y + 1)}" fill="none" stroke="${k.accent}" stroke-width="${compact ? 2.6 : 3.4}" stroke-linecap="round"/>`;
      const letter = `<text x="0" y="${f2(base)}" font-family='${famS}' font-weight="700" font-size="${fs}" fill="${k.name}">${esc(txt)}</text>`;
      if (compact) return { W: nw + 10, H: y + 10, body: letter + swash };
      return { W: Math.max(nw + 44, tw + 10), H: y + 40, body: `${letter}${swash}${iconG(ic, nw + 8, base - fs * 0.72, 28, k.accent, 2)}${tagTxt(4, y + 30)}` };
    }
    case 'app': {
      const fs = 48, nw = measure(name, f.logo, f.logo_weight, fs, tr);
      return { W: 100 + 22 + Math.max(nw, tw) + 6, H: 100, body: `${sym(0, 0, 1)}${nameTxt(122, 56, fs)}${tagTxt(124, 84)}` };
    }
    case 'organic': {
      const fs = 48, nw = measure(name, f.logo, f.logo_weight, fs, tr);
      return { W: 100 + 22 + Math.max(nw, tw) + 6, H: 100, body: `${sym(0, 0, 1)}${nameTxt(122, 56, fs)}${tagTxt(124, 84)}` };
    }
    default:
      return null;
  }
}
