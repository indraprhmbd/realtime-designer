// "✍️ Write copy with local AI": builds the request to the local model (the speech + Jev's decisions) and reads the
// response as "FIELD: value" lines while it streams in. The reader is tolerant: it accepts the label with or without
// accents, markdown, numbering, quotes, and ignores echoes of the instructions (the model sometimes repeats the request on line 1).
export const TOKEN_LIMIT = 640;

export const FIELDS = [
  { id: 'title', label: 'HEADLINE', max: 70, desc: 'the main website headline, short and memorable' },
  { id: 'subtitle', label: 'SUBHEAD', max: 170, desc: 'the subtitle of the website (a phrase that explains what the business does and for whom)' },
  { id: 'about', label: 'ABOUT', max: 330, desc: 'the "about us" paragraph of the site, first person plural' },
  { id: 'caption1', label: 'CAPTION1', max: 240, desc: 'the caption of post 1' },
  { id: 'caption2', label: 'CAPTION2', max: 240, desc: 'the caption of post 2' },
  { id: 'caption3', label: 'CAPTION3', max: 240, desc: 'the caption of post 3' },
  { id: 'subject', label: 'SUBJECT', max: 70, desc: 'the subject of the marketing email' },
  { id: 'preheader', label: 'PREHEADER', max: 110, desc: 'the pre-header of the email (the phrase that appears next to the subject)' },
  { id: 'email', label: 'EMAIL', max: 320, desc: 'the opening paragraph of the marketing email' },
  { id: 'ad_headline', label: 'AD_HEADLINE', max: 48, desc: 'the title of the display ads' },
  { id: 'slogan', label: 'SLOGAN', max: 60, desc: 'the slogan of the brand' },
];

const s = (v, max = 160) => String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

// d = already-readable decisions (labels), assembled by the page from Jev's choices.
export function buildPrompt(speech, d) {
  const posts = Array.isArray(d.posts) ? d.posts.slice(0, 3).map((p, i) => `${i + 1}) ${s(p && p.format, 40)} "${s(p && p.hook, 90)}"`).join('; ') : '';
  const system = 'You are a copywriter. Write in natural US English. Use short, concrete sentences that fit the brand. '
    + 'Never invent prices, numbers, awards, or addresses. Use inclusive language. Return exactly the 11 requested lines. Start each line with its uppercase label and a colon. Do not add Markdown or explanations.';
  const user = [
    `Owner’s transcript: "${s(speech, 1200)}"`,
    `Business: ${s(d.name, 60) || 'no name'} · ${s(d.segment, 60)}${d.city ? ` · ${s(d.city, 50)}` : ''}.`,
    `Jev’s decisions: brand personality ${s(d.personality, 70)}; audience ${s(d.audience, 50)}; goal ${s(d.objective, 60)}; `
      + `price ${s(d.price, 20)}; selling point: ${s(d.difference, 100)}; website button: ${s(d.cta, 40)}; offer: ${s(d.offer, 80) || 'none'}; emojis: ${s(d.emojis, 20)}.`,
    posts ? `Instagram carousels: ${posts}.` : '',
    d.email ? `Email marketing: ${s(d.email, 200)}.` : '',
    d.ad ? `Display ads: ${s(d.ad, 160)}.` : '',
    'Write these fields in order (character limits):',
    'HEADLINE: up to 60 characters',
    'SUBHEAD: up to 150 characters',
    'ABOUT: up to 300 characters, in the first person plural',
    'CAPTION1: up to 220 characters for carousel 1, ending with a call to action',
    'CAPTION2: up to 220 characters for carousel 2, ending with a call to action',
    'CAPTION3: up to 220 characters for carousel 3, ending with a call to action',
    'SUBJECT: up to 60 characters, an email subject that makes readers want to open it',
    'PREHEADER: up to 100 characters, complement the subject line',
    `EMAIL: up to 300 characters, a warm and direct opening paragraph${d.offer ? ', citing the offer' : ''}`,
    'AD_HEADLINE: up to 40 characters, a banner headline people can read at a glance',
    'SLOGAN: up to 45 characters',
  ].filter(Boolean).join('\n');
  return [{ role: 'system', content: system }, { role: 'user', content: user }];
}

const stripAccents = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const LINE_RE = /^\s*(?:[-*•>#]+\s*|\d+[.)]\s*)?[*_"“]*\s*(HEADLINE|SUBHEAD|ABOUT|CAPTION\s*[123]|SUBJECT|PRE-?HEADER|E-?MAIL|AD[_\s-]?HEADLINE|SLOGAN)\s*[*_"”]*\s*(?:\([^)]*\))?\s*[:：\-–—]\s*(.*)$/i;
const ECHO = /(up to\s+\d+\s+characters?|first person plural|ending with a call to action|complement the subject line|read at a glance|in this order)/i;

function fieldFor(label) {
  const r = stripAccents(label).toUpperCase().replace(/\s+/g, '');
  if (r === 'HEADLINE') return 'title';
  if (r === 'SUBHEAD') return 'subtitle';
  if (r.startsWith('ABOUT')) return 'about';
  if (r.startsWith('CAPTION')) return 'caption' + r.slice(-1);
  if (r === 'SUBJECT') return 'subject';
  if (r.startsWith('PRE')) return 'preheader';
  if (r === 'EMAIL' || r === 'E-MAIL') return 'email';
  if (r === 'AD_HEADLINE' || r === 'ADHEADLINE') return 'ad_headline';
  if (r === 'SLOGAN') return 'slogan';
  return null;
}
// cuts at the character limit without splitting a word: keeps the last whole word that fits in max, with no dangling
// space or punctuation at the end; a single word longer than max gets the plain cut
function truncate(t, max) {
  if (t.length <= max) return t;
  const start = t.slice(0, max);
  const whole = /\s/.test(t[max]) ? start : start.slice(0, Math.max(0, start.search(/\s\S*$/)));
  const cleaned = whole.replace(/[\s,;:·/\\|&+*(\[{<«"“'‘\-–—]+$/u, '');
  return cleaned || start;
}
function cleanValue(v, id) {
  let t = String(v || '').replace(/\*\*|__/g, '').trim();
  t = t.replace(/^["“”'«»]+|["“”'«»]+$/g, '').trim();
  if (id.startsWith('caption')) t = t.replace(/\s+\/\s+/g, '\n');
  else t = t.replace(/\s+\/\s+/g, ' ');
  if (id === 'title' || id === 'slogan' || id === 'ad_headline' || id === 'subject') t = t.replace(/[.。]+$/, '');
  const c = FIELDS.find((x) => x.id === id);
  return c ? truncate(t, c.max) : t;
}

// Reads the accumulated text (may be half-written). Returns { fields: {id: value}, current: id|null }.
// The last occurrence of a field wins (if the model repeats the request and then answers, the answer stays).
export function readFields(text) {
  const fields = {};
  let current = null;
  const lines = String(text || '').split(/\r?\n/);
  for (const line of lines) {
    const m = line.match(LINE_RE);
    if (m) {
      const id = fieldFor(m[1]);
      if (!id) { current = null; continue; }
      const value = m[2] || '';
      if (ECHO.test(value) && value.length < 90) { current = null; continue; } // echo of the instruction
      fields[id] = cleanValue(value, id);
      current = id;
    } else if (current && line.trim() && (current === 'email' || current === 'about')) {
      fields[current] = cleanValue(fields[current] + ' ' + line.trim(), current);
    } else if (line.trim()) {
      current = null;
    }
  }
  return { fields, current };
}
