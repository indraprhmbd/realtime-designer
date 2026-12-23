// Free-form style adjustments for Realtime Designer: "now I want to change the background to green", "now make all the
// fonts uppercase", "now add a green and white gradient to the background". Contract: the adjustment contract doc under dev/.
//
// Jev still writes nothing. It CHOOSES values from a closed scheme of "style buttons" (the adj_* questions below,
// sent in the SAME call as the piece questions in POST /api/command). The code turns each choice into an already
// resolved `adjustment` (colors as #hex, factors as numbers); each piece's CSS applies the adjustments on top of it.
//
// Shared module: the server and the browser both import this file. No Node dependency.
//
//   adjustment = { id, prop, pieces, element, value, label, command, p }
//   id     = `${prop}|${pieces.join('+')}|${element}`   (pieces in the order site, carousels, email, ads)
//            e.g. 'background|site|page', 'box|site+carousels+email+ads|all'. A new adjustment with the same id REPLACES the previous one.
//   p      = probability that the command asks for this adjustment in its main question (1 − p("not requested")).
//   background = { type, colors, direction }: 'solid' → 1 color; 'gradient' → 2 colors (with a single color, the 2nd is a shade of it);
//            'darken'/'lighten' → colors = [the shade already resolved from the current palette background] or [] without the palette
//            (then the CSS darkens/lightens on top). Default direction 'vertical'.
//   Pieces with no piece named in the sentence: the background belongs to the site (to all of them, with the "all" target); letter
//   settings apply to every piece, except when the same sentence changes the background (then they follow it). With "in the carousels",
//   "in the email"… the named piece wins.
//   In /api/command, `mode` says what to apply: 'adjustment' → only the adjustments; 'library' → only `answers` (as before);
//   'both' → both; 'none' → no visual command (description, undo, lock, conversation).

export const PIECES = ['site', 'carousels', 'email', 'ads'];
export const ELEMENTS = ['page', 'header', 'sections', 'cards', 'buttons', 'headings', 'body', 'menu', 'footer', 'all'];
export const PROPS = ['background', 'box', 'size', 'weight', 'spacing', 'text_color', 'shadow', 'italic', 'alignment'];

// thresholds calibrated with dev/evaluate-adjustments.mjs
export const THRESHOLD = 0.5;        // an adjustment only exists if Jev gives ≥ 50% that the command asks for it
export const MODE_THRESHOLD = 0.6;   // and if the command is a visual adjustment (adj_mode: adjustment + both ≥ 60%) — an explicit color waives this
                                     // (measured: with an adjustment requested the minimum was 0.90; library commands reached 0.50)
export const WHERE_THRESHOLD = 0.4;  // below this, the "where" falls back to the default (page background; all letter settings)

// ------------------------------------------------------------------ named colors (with synonyms and shades)
// [id, name (lowercase singular, as in "green background"), #hex, synonyms Jev reads and the code recognizes in the sentence]
const COLOR_LIST = [
  // neutrals
  ['white', 'white', '#ffffff', 'snow white'],
  ['cream', 'cream', '#f5ecd7', 'ivory, off-white, pearl, vanilla'],
  ['beige', 'beige', '#e6d5b8', 'sand, straw, kraft'],
  ['light_gray', 'light gray', '#e4e6ea', 'light grey, ice gray'],
  ['gray', 'gray', '#9aa0a8', 'grey, medium gray'],
  ['charcoal', 'charcoal', '#363b44', 'graphite, dark gray, dark grey, anthracite'],
  ['black', 'black', '#111111', 'matte black, jet black'],
  ['silver', 'silver', '#c3c7ce', 'metallic gray'],
  // reds and pinks
  ['red', 'red', '#d62828', 'bright red, scarlet'],
  ['burgundy', 'burgundy', '#6e1c2e', 'wine red, maroon, marsala'],
  ['coral', 'coral', '#ff7a59', 'salmon'],
  ['pink', 'pink', '#ec6fa6', 'rose, medium pink, bubblegum'],
  ['light_pink', 'light pink', '#f8d3e0', 'baby pink, pale pink, blush'],
  ['hot_pink', 'hot pink', '#ff2e88', 'magenta, fuchsia'],
  // oranges, yellows and golds
  ['orange', 'orange', '#f97316', 'tangerine'],
  ['terracotta', 'terracotta', '#c4552b', 'burnt orange, brick, rust'],
  ['peach', 'peach', '#ffcba4', 'apricot'],
  ['yellow', 'yellow', '#facc15', 'bright yellow, canary'],
  ['light_yellow', 'light yellow', '#fbeea0', 'pastel yellow, soft yellow, pale yellow'],
  ['mustard', 'mustard', '#d4a017', 'ochre, golden yellow'],
  ['gold', 'gold', '#c9a55c', 'golden, champagne'],
  // greens
  ['green', 'green', '#1f9d55', 'leaf green, grass green'],
  ['light_green', 'light green', '#8fdca8', 'pastel green, pale green'],
  ['dark_green', 'dark green', '#14532d', 'forest green, bottle green'],
  ['lime_green', 'lime green', '#a3e635', 'lime, neon green, fluorescent green'],
  ['mint_green', 'mint green', '#a7e8cf', 'mint'],
  ['olive_green', 'olive green', '#6b7a2f', 'olive, army green, moss green, khaki'],
  ['sage_green', 'sage green', '#8fa382', 'sage, eucalyptus'],
  ['turquoise', 'turquoise', '#2ec4b6', 'aqua, aquamarine'],
  // blues and purples
  ['blue', 'blue', '#2563eb', 'royal blue, cobalt blue'],
  ['light_blue', 'light blue', '#9cc9f5', 'sky blue, baby blue, pastel blue'],
  ['navy_blue', 'navy blue', '#1b2a4e', 'navy, dark blue, midnight blue'],
  ['deep_teal', 'deep teal', '#0f5f68', 'petrol blue'],
  ['cyan', 'cyan', '#22c3e6', 'pool blue'],
  ['purple', 'purple', '#6d28d9', 'violet, grape'],
  ['lilac', 'lilac', '#c4b5fd', 'lavender, light purple'],
  // browns
  ['brown', 'brown', '#7b4a2d', 'chestnut'],
  ['coffee_brown', 'coffee brown', '#4a2c20', 'chocolate, dark brown, cocoa'],
  ['caramel', 'caramel', '#c58940', 'honey, copper, bronze, amber'],
  ['nude', 'nude', '#e3c1ad', 'warm beige, pink beige'],
];
export const COLORS = COLOR_LIST.map(([id, name, hex, synonyms]) => ({ id, name, hex, synonyms: synonyms.split(',').map((x) => x.trim()).filter(Boolean) }));
export const COLOR = Object.fromEntries(COLORS.map((c) => [c.id, c]));

// brand colors: resolved with the current palette the client sends in `brand.colors` (pri, sec, acc…)
export const BRAND_COLORS = {
  brand_color: { key: 'pri', name: 'brand color', jev: 'The main color of the brand that already exists ("brand color", "our color", "logo color", "main color")' },
  brand_secondary_color: { key: 'sec', name: 'brand secondary color', jev: 'The second color of the brand ("brand secondary color")' },
  brand_accent_color: { key: 'acc', name: 'brand accent color', jev: 'The accent or highlight color of the brand ("accent color", "highlight color")' },
};

// ------------------------------------------------------------------ color: small utilities (no dependency on js/util.mjs)
const hex2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
export function normalizeHex(h) {
  let s = String(h || '').trim().replace(/^#/, '').toLowerCase();
  if (!/^([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(s)) return null;
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  return '#' + s.slice(0, 6); // the alpha channel (#rrggbbaa) is dropped: an adjustment is always opaque
}
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const fromRgb = (r, g, b) => '#' + hex2(r) + hex2(g) + hex2(b);
export function mixColors(a, b, t) { const A = rgb(a), B = rgb(b); return fromRgb(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
export function luminance(h) {
  const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return fromRgb((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
// second color of a gradient requested with a single color ("green gradient"): a much lighter shade (or darker, if the color is already light)
const gradientTone = (h) => (luminance(h) > 0.6 ? mixColors(h, '#000000', 0.22) : mixColors(h, '#ffffff', 0.72));

// ------------------------------------------------------------------ text: normalization to find keywords
const stripAccents = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const normalize = (s) => stripAccents(s).toLowerCase();

// ------------------------------------------------------------------ deterministic color reader (#hex, rgb(), hsl())
// It takes precedence over Jev: a color written in code in the sentence is the color used. Each color's role (background × letters)
// comes from the nearest strong keyword BEFORE it ("background", "bg", "gradient" × "letters", "text", "font", "headings");
// with none before, the first one after wins; an element with both background and text ("buttons", "header", "cards") and no strong
// keyword means background.
const COLOR_RE = /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-z])|\brgba?\(\s*(\d{1,3}(?:\.\d+)?)\s*[,\s]\s*(\d{1,3}(?:\.\d+)?)\s*[,\s]\s*(\d{1,3}(?:\.\d+)?)\s*(?:[,/]\s*[\d.]+%?\s*)?\)|\bhsla?\(\s*(-?\d{1,3}(?:\.\d+)?)(?:deg)?\s*[,\s]\s*(\d{1,3}(?:\.\d+)?)%\s*[,\s]\s*(\d{1,3}(?:\.\d+)?)%\s*(?:[,/]\s*[\d.]+%?\s*)?\)/gi;
const BACKGROUND_KEYWORD_RE = /\b(backgrounds?|bg|gradients?|gradient|fade|backdrop)\b/g;
const TEXT_KEYWORD_RE = /\b(letters?|text|fonts?|headings?|titles?|subtitles?|copy|typography|words?|characters?)\b/g;
const CONTAINER_RE = /\b(buttons?|header|footer|sections?|page|cards?|top|menu|bands?|site|banner)\b/g;

function lastKeyword(fragment) {
  let best = null;
  for (const [re, role] of [[BACKGROUND_KEYWORD_RE, 'background'], [TEXT_KEYWORD_RE, 'text']]) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(fragment))) if (!best || m.index > best.i) best = { i: m.index, role };
  }
  return best && best.role;
}
function firstKeyword(fragment) {
  let best = null;
  for (const [re, role] of [[BACKGROUND_KEYWORD_RE, 'background'], [TEXT_KEYWORD_RE, 'text']]) {
    re.lastIndex = 0;
    const m = re.exec(fragment);
    if (m && (!best || m.index < best.i)) best = { i: m.index, role };
  }
  return best && best.role;
}

// → [{ hex, start, end, raw, role: 'background' | 'text' | null }] in sentence order (indices of the accent-stripped, lowercase text)
export function readColors(sentence) {
  const lower = normalize(sentence);
  const found = [];
  COLOR_RE.lastIndex = 0;
  let m;
  while ((m = COLOR_RE.exec(lower))) {
    let hex = null;
    if (m[1]) hex = normalizeHex(m[1]);
    else if (m[2] != null) { const v = [m[2], m[3], m[4]].map(Number); if (v.every((x) => x >= 0 && x <= 255)) hex = fromRgb(...v); }
    else if (m[5] != null) { const s = +m[6], l = +m[7]; if (s <= 100 && l <= 100) hex = hslToHex(+m[5], s / 100, l / 100); }
    if (hex) found.push({ hex, start: m.index, end: m.index + m[0].length, raw: m[0] });
  }
  found.forEach((c, i) => {
    const before = lower.slice(i ? found[i - 1].end : 0, c.start);
    const after = lower.slice(c.end, i + 1 < found.length ? found[i + 1].start : lower.length);
    c.role = lastKeyword(before) || null;
    if (!c.role && i && /^\s*(and|to|through|from|with|,|-|→|->)?\s*$/.test(before)) c.role = found[i - 1].role; // "gradient from #111 to #222"
    if (!c.role) c.role = firstKeyword(after) || null;
    if (!c.role) { CONTAINER_RE.lastIndex = 0; if (CONTAINER_RE.test(before) || (CONTAINER_RE.lastIndex = 0, CONTAINER_RE.test(after))) c.role = 'background'; }
  });
  return found;
}

// does the named color appear written in the sentence? ("green", "whites", "navy-blue") — used only to slot a code color
// next to a named color in the same gradient
function colorPosition(id, lower) {
  const c = COLOR[id];
  if (!c) return -1;
  let pos = -1;
  for (const t of [c.name, ...c.synonyms]) {
    const base = normalize(t).replace(/[-\s]+/g, '[-\\s]?');
    const m = new RegExp(`(^|[^a-z])(${base})(s|es)?(?![a-z])`).exec(lower);
    if (m && (pos < 0 || m.index < pos)) pos = m.index + m[1].length;
  }
  return pos;
}

// ------------------------------------------------------------------ brand: current palette sent by the client
// Accepts { colors: { pri, sec, acc, bg, ink, ... } } and keeps only valid #hex values.
export function readBrand(m) {
  const c = m && typeof m === 'object' && m.colors && typeof m.colors === 'object' ? m.colors : null;
  if (!c) return null;
  const colors = {};
  for (const k of ['bg', 'surf', 'ink', 'muted', 'pri', 'sec', 'acc']) { const h = normalizeHex(c[k]); if (h) colors[k] = h; }
  return Object.keys(colors).length ? { colors } : null;
}

// color id chosen by Jev → { hex, name } (null if it cannot be resolved, e.g. "brand color" without the palette)
export function resolveColor(id, brand) {
  if (COLOR[id]) return { hex: COLOR[id].hex, name: COLOR[id].name };
  const bc = BRAND_COLORS[id];
  if (bc) { const hex = brand && brand.colors && normalizeHex(brand.colors[bc.key]); return hex ? { hex, name: bc.name } : null; }
  return null;
}

// ------------------------------------------------------------------ the adjustment questions (typed, closed)
// All are `choice` with a "not requested"/"none"/"not said" option. They go in the SAME call as the piece questions.
const choice = (instructions, criteria) => ({ type: 'choice', instructions, criteria });
function colorCriteria(extra) {
  const out = { ...extra };
  for (const c of COLORS) out[c.id] = c.synonyms.length ? `${c.name.charAt(0).toUpperCase() + c.name.slice(1)} (${c.synonyms.join(', ')})` : c.name;
  for (const [id, c] of Object.entries(BRAND_COLORS)) out[id] = c.jev;
  return out;
}

export const ADJUSTMENT_QUESTIONS = {
  adj_mode: choice('Does the person\'s command ask to swap for another ready option, ask for an exact visual adjustment, both, or no visual change?', {
    library: 'Swap for another ready option or change style without giving an exact value: another logo, another palette ("change colors", "darker and more elegant colors"), another font, another layout, another title, "more modern", "more elegant", "more refined", "more fun", "more flashy"',
    adjustment: 'An exact and punctual visual adjustment: background color or gradient, button color, uppercase or lowercase (caps lock), larger or smaller letters, bold, italic, letter spacing, letter color or shadow, alignment',
    both: 'Both in the same sentence: swap for another ready option and an exact visual adjustment (e.g. "swap the font for a more modern one and make everything uppercase")',
    none: 'Does not ask for a visual change: describes the business, asks to undo or revert, praises, or is conversation',
  }),
  adj_pieces: choice('Which part does the command want to adjust?', {
    not_said: 'The command does not say the piece',
    site: 'On the site, on the page, on the landing page',
    carousels: 'In Instagram carousels or posts',
    email: 'In the marketing email',
    ads: 'In the ads, in the banners',
    all: 'In every piece at the same time ("in everything", "in every piece", "in every place")',
  }),
  adj_background: choice('Does the command ask to change the BACKGROUND color of the page or of an element (header, sections, cards, buttons, menu, footer)? "Green buttons" is also background color, the buttons\' background. Changing the brand color palette is not background color.', {
    not_requested: 'The command does not ask to change the background color',
    solid: 'A one-color background (e.g. "green background", "black background", "blue buttons", "background #1a7f3c")',
    gradient: 'A gradient background or a two-color gradient (e.g. "green and white gradient", "blue to purple gradient")',
    darken: 'A darker background, without naming a color (e.g. "dark background", "darker background")',
    lighten: 'A lighter background, without naming a color (e.g. "lighten the background", "lighter background")',
  }),
  adj_background_where: choice('If the command changes a background color, where is that background?', {
    page: 'The whole background of the piece: the site page, the carousel slide, the email or the banner (the default when it says only "background")',
    header: 'Just the top, the first part, the main banner',
    sections: 'The bands and sections in the middle of the page',
    cards: 'The cards and boxes inside the piece',
    buttons: 'The buttons',
    menu: 'The menu, the top bar, the header',
    footer: 'The footer, the bottom of the page',
  }),
  adj_color1: choice('What is the first color the command asks for a BACKGROUND: that of the page or that of an element, such as buttons, header, cards, menu or footer ("green buttons" → green)? In a gradient, it is the color mentioned first. Do not confuse with the letter color. If the command does not ask for a background color, choose none.', colorCriteria({ none: 'None: the command does not require a background color' })),
  adj_color2: choice('In a BACKGROUND gradient (of the page or of an element), what is the SECOND color the command asks for (the color mentioned second)? If the requested background is a single color, or there is no gradient, choose none.', colorCriteria({ none: 'None: there is no second background color' })),
  adj_direction: choice('If the command requests a gradient, in which direction?', {
    not_said: 'It does not say the direction, or it is not a gradient',
    vertical: 'From top to bottom',
    horizontal: 'From left to right, side to side',
    diagonal: 'Diagonal, from one corner to the other',
    radial: 'From the center out, circular, radial',
  }),
  adj_box: choice('Does the command ask to change uppercase and lowercase letters?', {
    not_requested: 'Does not mention uppercase or lowercase',
    uppercase: 'ALL UPPERCASE: caps lock, all caps',
    lowercase: 'All lowercase: no capitals',
    title_case: 'First Letter Of Every Word Capitalized',
    normal: 'Back to normal: remove uppercase, remove caps lock, undo the capitals',
  }),
  adj_size: choice('Does the command ask to change the size of the letters?', {
    not_requested: 'Does not mention the size of the letters',
    much_smaller: 'Much smaller, far smaller letters',
    smaller: 'A little smaller, reduce the letters',
    larger: 'A little bigger, increase the letters',
    much_larger: 'Much bigger, far bigger letters',
  }),
  adj_weight: choice('Does the command ask for thicker or thinner letters?', {
    not_requested: 'Does not mention the thickness of the letters',
    bold: 'Bold, bolder, thicker, stronger, heavier',
    light: 'Thinner letters, lighter, less bold',
  }),
  adj_spacing: choice('Does the command ask to change the space between LETTERS (not between sections or lines)?', {
    not_requested: 'Does not mention the space between letters',
    wide: 'More spaced letters, farther apart',
    tight: 'Letters closer together, more compressed, tighter',
  }),
  adj_text_color: choice('What color does the command ask for the LETTERS (texts, titles, fonts)? Do not confuse with the background color.', colorCriteria({
    none: 'None: the command does not ask for a color for the letters',
    lighter: 'Lighter letters, without naming a color',
    darker: 'Darker letters, without naming a color',
  })),
  adj_shadow: choice('Does the command ask for a shadow?', {
    not_requested: 'Does not mention shadow',
    with: 'With shadow, shaded, shadow effect',
    without: 'No shadow, remove the shadow',
  }),
  adj_italic: choice('Does the command ask for italic letters?', {
    not_requested: 'Does not mention italics',
    yes: 'In italics, slanted letters',
    no: 'Remove italics, upright letters',
  }),
  adj_alignment: choice('Does the command ask to change the alignment of the texts?', {
    not_requested: 'Does not mention alignment',
    center: 'Centered, in the middle',
    left: 'Aligned to the left',
  }),
  adj_where: choice('In which letters does the command want to change the letter settings (case, size, weight, italic, spacing, color, shadow or alignment)?', {
    all: 'In all letters and texts ("all fonts", "everything", "the letters") — this is the default',
    headings: 'In titles only',
    body: 'Only in texts, paragraphs and descriptions',
    buttons: 'Only on the buttons',
    cards: 'Only on the cards and boxes',
    header: 'Only in the header, in the main banner',
    menu: 'Only in the menu, in the top bar',
    footer: 'Only in the footer',
  }),
};
export const ADJUSTMENT_IDS = Object.keys(ADJUSTMENT_QUESTIONS);
export function adjustmentQuestions() { return ADJUSTMENT_QUESTIONS; }

// ------------------------------------------------------------------ reading Jev's answers
const probabilities = (a) => (a && a.probabilities) || {};
// probability that the command asks for SOMETHING in this question = 1 − p(null options)
function requestProbability(a, nulls) { const p = probabilities(a); return a ? Math.max(0, 1 - nulls.reduce((sum, k) => sum + (p[k] || 0), 0)) : 0; }
// most likely option outside the "null" ones
function best(a, nulls = []) {
  let k = null, v = -1;
  for (const [o, p] of Object.entries(probabilities(a))) if (!nulls.includes(o) && p > v) { k = o; v = p; }
  return [k, Math.max(0, v)];
}
const round2 = (p) => Math.round(p * 100) / 100;

export function adjustmentId(prop, pieces, element) { return `${prop}|${pieces.join('+')}|${element}`; }
const sortPieces = (list) => PIECES.filter((p) => list.includes(p));

// pieces of the adjustment: the piece the command names ("in the carousels", "in every piece"); otherwise the router target's piece.
// No piece: the BACKGROUND belongs to the site (or to all, if the target is "all"); LETTER settings apply to every piece (typography is
// brand-wide: "remove caps lock" must hit the same id as "all fonts uppercase"), except when the same sentence changes the
// background: then the letters follow the background ("black background with white letters" must not leave white letters on a light piece).
function commandPieces(A, target) {
  const [k, p] = best(A.adj_pieces, ['not_said']);
  const stated = k && p >= THRESHOLD ? (k === 'all' ? PIECES.slice() : [k]) : PIECES.includes(target) ? [target] : null;
  return {
    background: stated || (target === 'all' ? PIECES.slice() : ['site']),
    text: (withBackground) => stated || (withBackground ? null : PIECES.slice()),
  };
}

const SIZE_FACTOR = { much_smaller: 0.85, smaller: 0.93, larger: 1.1, much_larger: 1.22 };

// answers: Jev's answers to the adj_* questions (may come together with the piece ones; other keys are ignored)
// command: the person's sentence; target: the router target; brand: { colors: { pri, sec, acc, bg, ... } } (current palette)
export function interpretAdjustments(answers, command, target, brand) {
  const A = answers || {};
  const text = String(command || '').trim();
  if (target === 'logo' || target === 'slogan') return []; // the logo and the slogan have their own options in the library
  const explicitColors = readColors(text);
  const pm = probabilities(A.adj_mode);
  const pMode = (pm.adjustment || 0) + (pm.both || 0);
  if (!A.adj_mode && !explicitColors.length) return [];
  if (pMode < MODE_THRESHOLD && !explicitColors.some((c) => c.role)) return [];

  const mk = readBrand(brand);
  const lower = normalize(text);
  const P = commandPieces(A, target);
  const backgroundPieces = sortPieces(P.background);
  const out = [];
  const add = (prop, element, value, p, names, pieces) => {
    const adjustment = { id: adjustmentId(prop, pieces, element), prop, pieces: pieces.slice(), element, value, label: '', command: text, p: round2(p) };
    adjustment.label = adjustmentLabel(adjustment, names);
    out.push(adjustment);
  };

  // ----- colors written in code (#hex, rgb(), hsl()): they beat the named color Jev chose for the same place
  const explicitBackground = explicitColors.filter((c) => c.role === 'background');
  const explicitText = explicitColors.filter((c) => c.role === 'text');
  const explicitLoose = explicitColors.filter((c) => !c.role);
  const speaksGradient = /gradient|fade/.test(lower);

  // ----- background
  const pBackground = requestProbability(A.adj_background, ['not_requested']);
  let [backgroundType] = best(A.adj_background, ['not_requested']);
  const pText = requestProbability(A.adj_text_color, ['none']);
  const wantsTextColor = pText >= THRESHOLD;
  let backgroundRequested = pBackground >= THRESHOLD && !!backgroundType;
  // color in code with no clear role: goes to the background, unless the command only asks for a letter color
  const codeBackground = explicitBackground.length ? explicitBackground : backgroundRequested || !wantsTextColor ? explicitLoose : [];
  if (codeBackground.length) {
    if (!backgroundRequested) { backgroundRequested = true; backgroundType = 'solid'; } // "an explicit color in the sentence always wins"
    if (backgroundType === 'darken' || backgroundType === 'lighten') backgroundType = 'solid';
    if (backgroundType === 'solid' && codeBackground.length >= 2 && speaksGradient) backgroundType = 'gradient';
  }
  if (backgroundRequested) {
    const [whereBackground, pWhereBackground] = best(A.adj_background_where);
    const element = whereBackground && pWhereBackground >= WHERE_THRESHOLD ? whereBackground : 'page';
    const [direction, pDirection] = best(A.adj_direction, ['not_said']);
    const directionValue = direction && pDirection >= THRESHOLD ? direction : 'vertical';
    // Jev's (named) colors, in the requested order
    const jev = [];
    for (const q of ['adj_color1', 'adj_color2']) {
      const [id] = best(A[q], ['none']);
      if (id && requestProbability(A[q], ['none']) >= THRESHOLD) { const r = resolveColor(id, mk); if (r && !jev.some((x) => x.hex === r.hex)) jev.push({ ...r, id, pos: colorPosition(id, lower) }); }
    }
    let colors = [], names = [];
    if (backgroundType === 'solid') {
      const c = codeBackground[0] ? { hex: codeBackground[0].hex, name: codeBackground[0].hex.toUpperCase() } : jev[0];
      if (c) { colors = [c.hex]; names = [c.name]; }
    } else if (backgroundType === 'gradient') {
      let list;
      if (codeBackground.length >= 2) list = codeBackground.slice(0, 2).map((c) => ({ hex: c.hex, name: c.hex.toUpperCase(), pos: c.start }));
      else if (codeBackground.length === 1) {
        const cod = { hex: codeBackground[0].hex, name: codeBackground[0].hex.toUpperCase(), pos: codeBackground[0].start };
        const named = jev.find((x) => x.pos >= 0); // a named color written in the sentence joins the code color
        list = named ? [cod, named].sort((a, b) => a.pos - b.pos) : [cod];
      } else list = jev.slice(0, 2);
      if (list.length === 1) list.push({ hex: gradientTone(list[0].hex), name: luminance(list[0].hex) > 0.6 ? 'darker tone' : 'lighter tone' });
      if (list.length) { colors = list.map((x) => x.hex); names = list.map((x) => x.name); }
    } else if (backgroundType === 'darken' || backgroundType === 'lighten') {
      // relative to the current background: with the palette it is already resolved to a shade; without it, colors = [] and the CSS darkens/lightens on top
      const bg = mk && mk.colors && mk.colors.bg;
      if (bg) {
        const light = luminance(bg) > 0.4;
        colors = [backgroundType === 'darken' ? mixColors(bg, '#000000', light ? 0.35 : 0.45) : mixColors(bg, '#ffffff', light ? 0.6 : 0.25)];
        names = [backgroundType === 'darken' ? 'darker tone' : 'lighter tone'];
      }
    }
    // color requested but impossible to resolve (e.g. "brand color" without the palette): no background adjustment, instead of a wrong color
    if (colors.length || backgroundType === 'darken' || backgroundType === 'lighten') add('background', element, { type: backgroundType, colors, direction: directionValue }, pBackground, names, backgroundPieces);
  }
  const textPieces = sortPieces(P.text(out.length > 0) || backgroundPieces);

  // ----- letters: where
  const [whereText, pWhereText] = best(A.adj_where);
  const textWhere = whereText && pWhereText >= WHERE_THRESHOLD ? whereText : 'all';

  const simple = [
    ['box', 'adj_box', ['uppercase', 'lowercase', 'title_case', 'normal']],
    ['weight', 'adj_weight', ['bold', 'light']],
    ['spacing', 'adj_spacing', ['wide', 'tight']],
    ['shadow', 'adj_shadow', ['with', 'without']],
    ['italic', 'adj_italic', ['yes', 'no']],
    ['alignment', 'adj_alignment', ['center', 'left']],
  ];
  const order = [];
  for (const [prop, q, valid] of simple) {
    const p = requestProbability(A[q], ['not_requested']);
    const [v] = best(A[q], ['not_requested']);
    if (p >= THRESHOLD && valid.includes(v)) order.push([prop, v, p]);
  }
  // size: first the direction (larger × smaller), then by how much
  {
    const pr = probabilities(A.adj_size);
    const p = requestProbability(A.adj_size, ['not_requested']);
    if (p >= THRESHOLD) {
      const more = (pr.larger || 0) + (pr.much_larger || 0), less = (pr.smaller || 0) + (pr.much_smaller || 0);
      const k = more >= less ? ((pr.much_larger || 0) > (pr.larger || 0) ? 'much_larger' : 'larger') : ((pr.much_smaller || 0) > (pr.smaller || 0) ? 'much_smaller' : 'smaller');
      order.push(['size', SIZE_FACTOR[k], p]);
    }
  }
  // letter color: code color > Jev's named color; "lighter"/"darker" with no color
  {
    const cod = explicitText[0] || (wantsTextColor ? explicitLoose.find((c) => !codeBackground.includes(c)) : null);
    if (cod) order.push(['text_color', { color: cod.hex }, pText, [cod.hex.toUpperCase()]]);
    else if (wantsTextColor) {
      const [id] = best(A.adj_text_color, ['none']);
      if (id === 'lighter') order.push(['text_color', 'light', pText]);
      else if (id === 'darker') order.push(['text_color', 'dark', pText]);
      else { const r = resolveColor(id, mk); if (r) order.push(['text_color', { color: r.hex }, pText, [r.name]]); }
    }
  }
  const PROP_ORDER = ['box', 'size', 'weight', 'spacing', 'text_color', 'shadow', 'italic', 'alignment'];
  order.sort((a, b) => PROP_ORDER.indexOf(a[0]) - PROP_ORDER.indexOf(b[0]));
  for (const [prop, value, p, names] of order) add(prop, textWhere, value, p, names, textPieces);
  return out;
}

// command mode: 'library' (swap for a ready option, as before) · 'adjustment' · 'both' · 'none'
// hasLibrary: the target has library questions (or is "all", which rebuilds everything from the speech).
export function commandMode({ type, answers, adjustments, hasLibrary }) {
  if (type !== 'edit_command') return 'none';
  const pm = probabilities(answers && answers.adj_mode);
  const pLibrary = (pm.library || 0) + (pm.both || 0);
  if (adjustments && adjustments.length) return hasLibrary && pLibrary >= THRESHOLD ? 'both' : 'adjustment';
  return hasLibrary ? 'library' : 'none';
}

// ------------------------------------------------------------------ short label generated from the value
const NAME_BY_HEX = Object.fromEntries(COLORS.map((c) => [c.hex, c.name]));
const colorName = (hex, name) => name || NAME_BY_HEX[normalizeHex(hex)] || String(hex || '').toUpperCase();
const BACKGROUND_LABELS = { page: 'Page background', header: 'Header background', sections: 'Section backgrounds', cards: 'Card backgrounds', buttons: 'Buttons', menu: 'Menu background', footer: 'Footer background', headings: 'Heading backgrounds', body: 'Text backgrounds', all: 'All backgrounds' };
const WHERE_LABELS = { all: 'everywhere', headings: 'in headings', body: 'in body text', buttons: 'on buttons', cards: 'on cards', header: 'in the header', menu: 'in the menu', footer: 'in the footer', page: 'on the page', sections: 'in sections' };
const TEXT_COLOR_LABELS = { all: 'Text color', headings: 'Heading color', body: 'Body text color', buttons: 'Button text color', cards: 'Card text color', header: 'Header text color', menu: 'Menu text color', footer: 'Footer text color', page: 'Page text color', sections: 'Section text color' };
const PIECE_NAMES = { site: 'website', carousels: 'carousels', email: 'email', ads: 'ads' };

export function adjustmentLabel(aj, names) {
  if (!aj || !aj.prop) return '';
  const el = aj.element || 'all', v = aj.value;
  const allPieces = Array.isArray(aj.pieces) && PIECES.every((p) => aj.pieces.includes(p));
  const piecesText = !Array.isArray(aj.pieces) || (aj.pieces.length === 1 && aj.pieces[0] === 'site') ? '' : allPieces ? 'all pieces' : aj.pieces.map((p) => PIECE_NAMES[p] || p).join(', ');
  let where = WHERE_LABELS[el] || '';
  let suffix = piecesText ? ` (${piecesText})` : '';
  if (el === 'all' && allPieces) { where = 'across all pieces'; suffix = ''; }
  let r;
  switch (aj.prop) {
    case 'background': {
      const base = BACKGROUND_LABELS[el] || 'Background';
      const cs = (v && v.colors) || [], ns = cs.map((h, i) => colorName(h, names && names[i]));
      if (v && v.type === 'gradient') r = `${base}: ${ns.join(' → ')} gradient${v.direction && v.direction !== 'vertical' ? ` (${{ horizontal: 'horizontal', diagonal: 'diagonal', radial: 'radial' }[v.direction] || v.direction})` : ''}`;
      else if (v && v.type === 'darken') r = `${base}: darker`;
      else if (v && v.type === 'lighten') r = `${base}: lighter`;
      else r = ns.length ? `${base}: ${ns[0]}` : base;
      break;
    }
    case 'box': r = `${{ uppercase: 'Uppercase', lowercase: 'Lowercase', title_case: 'Title case', normal: 'Sentence case' }[v] || 'Letter case'} ${where}`; break;
    case 'size': r = `${v >= 1.15 ? 'Much larger' : v > 1 ? 'Larger' : v <= 0.88 ? 'Much smaller' : 'Smaller'} text ${where}`; break;
    case 'weight': r = `${v === 'light' ? 'Light text' : 'Bold text'} ${where}`; break;
    case 'spacing': r = `${v === 'tight' ? 'Tighter' : 'Wider'} letter spacing ${where}`; break;
    case 'text_color':
      if (v === 'light' || v === 'dark') r = `${v === 'light' ? 'Lighter' : 'Darker'} text ${where}`;
      else { r = `${TEXT_COLOR_LABELS[el] || 'Text color'}: ${colorName(v && v.color, names && names[0])}`; if (el === 'all' && allPieces) suffix = ' (all pieces)'; }
      break;
    case 'shadow': r = `${v === 'without' ? 'No text shadow' : 'Text shadow'} ${where}`; break;
    case 'italic': r = `${v === 'no' ? 'No italics' : 'Italics'} ${where}`; break;
    case 'alignment': r = `${v === 'left' ? 'Left-aligned' : 'Centered'} text ${where}`; break;
    default: r = aj.prop;
  }
  return (r.trim() + suffix).replace(/\s+/g, ' ');
}
