// Small utilities: color, text, templates with blanks, money.
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const cap = (s) => { s = String(s || ''); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; };
export const stripAccents = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- color ----------
export function hexRgb(h) {
  h = String(h).replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgbHex = (r, g, b) => '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
export function lum(h) {
  const [r, g, b] = hexRgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
export function mix(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
export const rgba = (h, a) => { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; };
// readable text color over a background: tries the candidates in order and keeps the first one that passes 4.5:1
export function pickReadable(bg, ...candidates) {
  const list = [...candidates, '#ffffff', '#111111'];
  for (const c of list) if (c && contrast(bg, c) >= 4.5) return c;
  return list.sort((x, y) => contrast(bg, y) - contrast(bg, x))[0];
}
export const isDark = (h) => lum(h) < 0.22;

// Complete color tokens from a library palette (`{ id, label, jev, colors }`).
export function tokens(p) {
  const c = p.colors;
  const dark = isDark(c.bg);
  const t = {
    ...c, dark,
    onPri: pickReadable(c.pri, dark ? c.bg : c.ink, c.bg),
    onSec: pickReadable(c.sec, c.ink, c.bg),
    onAcc: pickReadable(c.acc, c.ink, c.bg),
    line: rgba(c.ink, dark ? 0.14 : 0.12),
    soft: mix(c.bg, c.pri, dark ? 0.16 : 0.1),
    soft2: mix(c.bg, c.sec, dark ? 0.2 : 0.18),
    deep: dark ? mix(c.bg, '#000000', 0.35) : mix(c.ink, c.pri, 0.25),
  };
  t.onDeep = pickReadable(t.deep, '#ffffff', c.bg);
  // accent color that works as TEXT over the background (titles, numbers)
  t.priTxt = contrast(c.pri, c.bg) >= 3 ? c.pri : (contrast(c.acc, c.bg) >= 3 ? c.acc : c.ink);
  t.secTxt = contrast(c.sec, c.bg) >= 3 ? c.sec : t.priTxt;
  return t;
}

// ---------- templates with blanks ----------
// "{name} has arrived{in_city}!" — missing blanks become '' ; {e1:🎉} only shows up if the emoji level is >= 1.
export function fill(template, values, emojiLevel = 2) {
  let s = String(template || '').replace(/\{e([123]):([^}]*)\}/g, (_, n, e) => (emojiLevel >= +n ? e : ''));
  s = s.replace(/\{([A-Za-z_0-9]+)\}/g, (_, k) => (values[k] == null ? '' : String(values[k])));
  return s.replace(/[ \t]+([!?.,;:])/g, '$1').replace(/[ \t]{2,}/g, ' ').replace(/ +\n/g, '\n').trim();
}

// ---------- money ----------
const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function price(base, factor = 1, unit = '', currency = '') {
  if (typeof base !== 'number') return base ? String(base) : '';
  if (currency === 'idr') return 'Rp' + Math.round((base * factor) / 1000) + '.000' + (unit || ''); // Rp54.000
  let v = base * factor;
  let txt;
  if (v < 100) { v = Math.max(1, Math.round(v)) - 0.1; txt = '$' + nf2.format(v); }
  else if (v < 1000) txt = '$' + nf0.format(Math.round(v / 5) * 5);
  else txt = '$' + nf0.format(Math.round(v / 50) * 50);
  return txt + (unit || '');
}

// ---------- names ----------
export function slug(s) { return stripAccents(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ''); }
export function initials(name) {
  const words = String(name || '').split(/\s+/).filter((w) => w && !/^(a|an|the|of|and|&)$/i.test(w));
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] || '?').slice(0, 2)).toUpperCase();
}
// mode is a NAME_CASES id: 'uppercase' | 'title_case' | 'lowercase' (anything else means title case)
export function casing(name, mode) {
  if (mode === 'uppercase') return String(name).toUpperCase();
  if (mode === 'lowercase') return String(name).toLowerCase();
  return String(name).replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
}

// stable pseudo-random from a seed (so decorative details don't change on every render)
export function rnd(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}

export function today() { return new Date(); }
