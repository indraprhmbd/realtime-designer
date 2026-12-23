// Builds the typed questions sent to Jev — 6 groups, one per artifact, fired IN PARALLEL on every speech pause.
// Used by the server (to call Jev) and by the page (X-Ray labels). Every creative choice comes from here.
import * as B from './library.mjs';
import { ICONS } from './icons.mjs';

const choice = (instructions, list, label = (o) => o.label) => ({
  q: { type: 'choice', instructions, criteria: Object.fromEntries(list.map((o) => [o.id, o.jev])) },
  options: Object.fromEntries(list.map((o) => [o.id, label(o)])),
});
const score = (instructions, levels, labels) => ({ q: { type: 'score', instructions, criteria: levels }, options: Object.fromEntries(labels.map((r, i) => [String(i), r])) });
const yesNo = (instructions, yes, no) => ({ q: { type: 'noul', instructions, ...(yes ? { criteria: { true: yes, false: no } } : {}) }, options: null });

export const CONTEXT = 'Live voice transcript (may be incomplete and unscored) of a person describing their own business. '
  + 'Based on it we will create a website, visual identity, Instagram carousels, email marketing (template and signature) and display ads. '
  + 'If you change your mind or correct something in the middle of your speech, the last thing said wins.';

export function state(text) {
  return { person_speech: text, context: CONTEXT };
}

export const GROUPS = [
  { id: 'understand', label: 'Understanding', icon: '🧠', panel: 'all' },
  { id: 'site', label: 'Site', icon: '🌐', panel: 'site' },
  { id: 'brand', label: 'Brand identity', icon: '🎨', panel: 'brand' },
  { id: 'carousels', label: 'Carousels', icon: '📸', panel: 'carousels' },
  { id: 'email', label: 'Marketing email', icon: '✉️', panel: 'email' },
  { id: 'ads', label: 'Ads', icon: '📣', panel: 'ads' },
];

// meta[qid] = { group, label, type, options, free }  (free = can be re-drawn by "Another version")
function build() {
  const G = { understand: {}, site: {}, brand: {}, carousels: {}, email: {}, ads: {} };
  const meta = {};
  const add = (group, id, label, def, free = false) => { G[group][id] = def.q; meta[id] = { group, label, type: def.q.type, options: def.options, free }; };

  // ---- understanding (applies to every artifact)
  add('understand', 'segment', 'Segment', choice('What segment of business is the person describing?', B.SEGMENTS));
  add('understand', 'personality', 'Brand personality', choice('What brand personality matches the way the person described the business and the style they asked for?', B.PERSONALITIES));
  add('understand', 'audience', 'Main audience', choice('What\'s the main audience in this business?', B.AUDIENCES));
  add('understand', 'objective', 'Main objective', choice('What is the main objective of the website and the social networks of this business?', B.OBJECTIVES));
  add('understand', 'channel', 'Main channel', choice('Which channel does this business sell or serve customers through the most?', B.CHANNELS));
  add('understand', 'price', 'Price range', score('What is the perceived price range of this business?', B.PRICES, B.PRICE_LABELS));
  add('understand', 'maturity', 'Years in business', score('How long has this business been around?', B.MATURITY, B.MATURITY_LABELS));
  add('understand', 'difference', 'Key difference', choice('What difference should this business highlight first, based on what the person said?', B.ANGLES));
  add('understand', 'offer', 'Welcome offer', choice('What welcome offer makes sense for this business (valid for website, carousels, email and ads)?', B.OFFERS));
  add('understand', 'emojis', 'Emojis', score('How many emojis should the brand of this business use in captions, emails and ads?', B.EMOJIS, B.EMOJI_LABELS));

  // ---- site
  add('site', 'hero', 'Top layout', choice('Which top layout (hero) of the landing page matches this business and the style the person asked for?', B.HEROES), true);
  add('site', 'title', 'Website title', choice('Which main title of the site matches the tone and personality of this business?', B.TITLES), true);
  add('site', 'cta', 'Main button', choice('What should the main button (call to action) of the website of this business be?', B.CTAS), true);
  add('site', 'illustration', 'Illustration style', choice('What style of illustration matches the brand and mood described?', B.IMAGE_STYLES), true);
  add('site', 'density', 'Density', score('How much information should the website of this business show?', B.DENSITY, B.DENSITY_LABELS));
  add('site', 'button', 'Button style', choice('What button style matches the brand?', B.BUTTONS), true);
  add('site', 'corners', 'Block corners', choice('How rounded should the cards and blocks of the site be?', B.CORNERS), true);
  add('site', 'texture', 'Background texture', choice('What background texture matches the brand?', B.TEXTURES), true);
  for (const s of B.SECTIONS) add('site', `section_${s.id}`, `Section: ${s.label}`, yesNo(`Should the business website include ${s.jev}?`));
  for (const s of B.SEALS) add('site', `seal_${s.id}`, `Seal on top: ${s.label}`, yesNo(`Should the top of the site of this business highlight ${s.jev}?`));

  // ---- brand
  add('brand', 'palette', 'Color palette', choice('Which color palette best fits the business and the style the speaker wants? If they change their mind, follow their latest request.', B.PALETTES), true);
  add('brand', 'font_pair', 'Font pair', choice('Which font pairing best fits the brand?', B.FONTS), true);
  add('brand', 'icon', 'Logo icon', choice('What icon should be on the logo of this business?', ICONS), true);
  add('brand', 'shape', 'Symbol frame', choice('What shape frame matches the logo symbol?', B.SHAPES), true);
  add('brand', 'layout', 'Logo layout', choice('How should the logo of this business be laid out?', B.LAYOUTS), true);
  add('brand', 'name_case', 'Name case', choice('How should the name be written on the logo?', B.NAME_CASES), true);
  add('brand', 'style', 'Logo style', choice('What style of logo matches this business, the brand personality and what the person asked for?', B.LOGO_STYLES), true);
  add('brand', 'slogan', 'Slogan', choice('What slogan goes with this business?', B.SLOGANS), true);

  // ---- carousels (3 different roles, 6 slides each) + the visual style of the series
  add('carousels', 'carousel_style', 'Carousel style', choice('What visual style should the Instagram carousel series of this business have, matching the brand and what the person asked for?', B.CAROUSEL_STYLES), true);
  for (const P of B.POST_ROLES) {
    const n = P.number, pre = `Carousel ${n} of 3 on Instagram for this business (${P.jev}), with 6 slides.`;
    const formats = P.formats.map((f) => B.FORMATS[f]);
    const hooks = B.HOOKS.filter((g) => g.role === n);
    add('carousels', `carousel${n}_format`, `Carousel ${n} · format`, choice(`${pre} Which carousel format works best?`, formats), true);
    add('carousels', `carousel${n}_hook`, `Carousel ${n} · cover`, choice(`${pre} What cover title (hook) will make the audience stop scrolling and swipe?`, hooks.map((g) => ({ ...g, jev: `“${g.text}” — ${g.jev}` }))), true);
    add('carousels', `carousel${n}_angle`, `Carousel ${n} · selling point`, choice(`${pre} Which selling point should this carousel highlight?`, B.ANGLES), true);
    add('carousels', `carousel${n}_background`, `Carousel ${n} · colors`, choice(`${pre} Which background color scheme matches the brand?`, B.BACKGROUNDS), true);
    add('carousels', `carousel${n}_item`, `Carousel ${n} · featured item`, choice(`${pre} Which product or service should be highlighted?`, B.ITEM_ROLES), true);
    add('carousels', `carousel${n}_caption`, `Carousel ${n} · caption`, choice(`${pre} What caption style fits?`, B.CAPTIONS), true);
    add('carousels', `carousel${n}_cta`, `Carousel ${n} · call to action`, choice(`${pre} What call to action should be used on the last slide and at the end of the caption?`, B.POST_CTAS), true);
  }

  // ---- email marketing: master template + personal email signature
  add('email', 'email_type', 'Email · type', choice('Which email marketing message should this business send first to its customer list?', B.EMAIL_TYPES), true);
  add('email', 'email_subject', 'Email · subject', choice('Which subject line makes the customer of this business open the email? Combine with the most appropriate email type.', B.SUBJECTS), true);
  add('email', 'email_header', 'Email · header', choice('Which email header matches the brand of this business?', B.EMAIL_HEADERS), true);
  add('email', 'email_hero', 'Email · highlight', choice('Which highlight block (top) should the email of this business have?', B.EMAIL_HEROES), true);
  add('email', 'email_cta', 'Email · button', choice('Which main button should the email of this business have?', B.EMAIL_CTAS), true);
  for (const b of B.EMAIL_BLOCKS) add('email', `email_block_${b.id}`, `Email · block: ${b.label}`, yesNo(`Should the marketing email include ${b.jev}?`));
  add('email', 'signature_layout', 'Signature · layout', choice('Which email signature layout (for the personal emails of the owner and the team) matches the brand of this business?', B.SIGNATURES), true);
  add('email', 'signature_banner', 'Signature · banner', choice('What should the little email signature banner of this business show?', B.SIGNATURE_BANNERS), true);
  add('email', 'signature_signer', 'Signature · who signs', choice('Who signs the personal emails of this business?', [
    { id: 'leader', label: 'Who\'s leading', jev: 'Who leads the business: owner, founder, technical manager or chef' },
    { id: 'front_desk', label: 'Front desk', jev: 'The customer service or sales person, who talks to customers' },
    { id: 'team', label: 'The team', jev: 'The team as a whole, without a person\'s name' },
  ]), true);

  // ---- display ads (banner kit in the standard sizes)
  add('ads', 'ad_concept', 'Ad · concept', choice('Which display ad concept (banner on websites) works best for this business right now?', B.AD_CONCEPTS), true);
  add('ads', 'ad_title', 'Ad · title', choice('Which advertising title grabs the attention of the audience of this business? Combine with the most appropriate concept.', B.AD_TITLES), true);
  add('ads', 'ad_style', 'Ad · style', choice('What visual style should the banners of this business have?', B.AD_STYLES), true);
  add('ads', 'ad_cta', 'Ad · button', choice('Which button (call to action) should the banners of this business have?', B.AD_CTAS), true);
  add('ads', 'ad_seal', 'Ad · seal', choice('What stamp should the banners of this business have?', B.AD_SEALS), true);
  add('ads', 'ad_background', 'Ad · colors', choice('What background color scheme should the banners of this business have?', B.BACKGROUNDS), true);
  add('ads', 'ad_animation', 'Ad · animation', choice('What animation should the banners of this business have?', B.AD_ANIMATIONS), true);

  return { G, meta };
}

const { G, meta } = build();
export const QUESTIONS = G;
export const META = meta;
export const TOTAL = Object.keys(meta).length;
export const PER_GROUP = Object.fromEntries(Object.entries(G).map(([g, q]) => [g, Object.keys(q).length]));

// ---- voice commands -------------------------------------------------------------------------------------------------
// 1) ROUTE: on every new utterance (with something already built), Jev says whether it DESCRIBES the business or ASKS to change a piece.
// 2) If it is a command, Jev re-chooses ONLY that piece's decisions, with a "keep" option in each one.
// What the command decided stays LOCKED (a later description does not undo the request).
export const ROUTE_CONTEXT = 'Realtime Designer turns a description of a business into a website, brand identity, Instagram carousels, marketing email, and display ads. '
  + 'A version already exists. The speaker can add to the description or ask to change, lock, or undo part of that version.';
export const ROUTE = {
  type: { type: 'choice', instructions: 'What does the speaker want to do in the latest utterance?', criteria: {
    describe_business: 'Describe the business, audience, style, products, services, or goals. Use this to incorporate new information into the whole project.',
    edit_command: 'Change one piece of the current version, such as the logo, palette, fonts, slogan, website, carousels, email, signature, or ads. This includes specific style edits such as button color, a background gradient, or uppercase text.',
    undo: 'Undo an edit or restore an earlier version. Examples: “undo the color change” and “bring back the previous palette.”',
    lock: 'Keep or lock an existing piece as it is. Examples: “I like this logo, keep it” and “lock it in.”',
    other: 'Unrelated conversation, background noise, or a fragment with no clear request.',
  } },
  target: { type: 'choice', instructions: 'Which piece does this utterance ask to change, lock, or undo?', criteria: {
    logo: 'The logo, including its symbol, frame, layout, style, or wordmark.',
    colors: 'The overall brand palette. Examples: “change the palette” or “bring back the previous colors.” A change to one background or text color has a narrower target.',
    fonts: 'Fonts and type styling across pieces, including font family, case, size, weight, italics, tracking, and text color.',
    slogan: 'The brand slogan or tagline.',
    site: 'The website, including its heading, sections, buttons, background, or overall layout.',
    carousels: 'Instagram posts or carousels.',
    email: 'The marketing email, subject line, template, or email signature.',
    ads: 'Display ads or banners.',
    all: 'The entire brand and all pieces at once, for example “make everything more modern.”',
    none: 'No specific piece. Use this for business descriptions or requests that rely on the previous conversational context.',
  } },
};
export const COMMAND_TYPES = ['edit_command', 'undo', 'lock'];
export const TARGETS = {
  logo: ['style', 'icon', 'shape', 'layout', 'name_case'],
  colors: ['palette'],
  fonts: ['font_pair'],
  slogan: ['slogan'],
  site: ['hero', 'title', 'cta', 'illustration', 'button', 'corners', 'texture'],
  carousels: ['carousel_style', 'carousel1_format', 'carousel1_hook', 'carousel1_background', 'carousel2_format', 'carousel2_hook', 'carousel2_background', 'carousel3_format', 'carousel3_hook', 'carousel3_background'],
  email: ['email_type', 'email_subject', 'email_header', 'email_hero', 'email_cta', 'signature_layout', 'signature_banner'],
  ads: ['ad_concept', 'ad_title', 'ad_style', 'ad_cta', 'ad_seal', 'ad_background', 'ad_animation'],
};
export const TARGET_LABELS = { logo: 'logo', colors: 'colors', fonts: 'fonts', slogan: 'slogan', site: 'site', carousels: 'carousels', email: 'e-mail', ads: 'ads', all: 'all', none: '—' };
export const TARGET_PANEL = { logo: 'brand', colors: 'brand', fonts: 'brand', slogan: 'brand', site: 'site', carousels: 'carousels', email: 'email', ads: 'ads' };

// command questions: the same as the piece, with "keep" (and today's choice) as the first option
export function commandQuestions(target, current = {}) {
  const out = {};
  for (const q of TARGETS[target] || []) {
    const m = meta[q], orig = m && G[m.group][q];
    if (!orig || orig.type !== 'choice') continue;
    out[q] = {
      type: 'choice',
      instructions: `${orig.instructions} If the command does not request a change in this decision, choose to keep it.`,
      criteria: { keep: `Keep as it is (today: ${String(current[q] || '?').slice(0, 80)}): the command does not ask to change this`, ...orig.criteria },
    };
  }
  return out;
}
export function commandState(description, command, current = {}) {
  const currentChoices = {};
  for (const [q, v] of Object.entries(current)) if (meta[q]) currentChoices[meta[q].label] = String(v).slice(0, 80);
  return {
    business_description: description || '(No description yet)',
    person_command: command,
    current_choices: currentChoices,
    context: 'The person already has a website version, carousels, email marketing and ads and now asked for a voice change. Change only what the command asks.',
  };
}
