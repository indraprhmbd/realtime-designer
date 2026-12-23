// From Jev's answers to the "context" the renderers use (site, brand, carousels, email and ads). Nothing here picks by
// keyword: every creative choice is the argmax (or the "Another version" draw) of the probabilities Jev returned.
// The code only (1) extracts LITERALS from the speech — name and city — and (2) combines Jev choices (e.g. format × hook).
import * as B from '../lib/library.mjs';
import { ICON } from '../lib/icons.mjs';
import { META } from '../lib/questions.mjs';
import { PACKS } from '../lib/segments.mjs';
import { cap, fill, price, slug, stripAccents, tokens, clamp } from './util.mjs';
export { fill };

const byId = (list) => Object.fromEntries(list.map((o) => [o.id, o]));
// index of every library list the context needs, keyed by the (English) decision name
export const IDX = {
  segment: byId(B.SEGMENTS), personality: byId(B.PERSONALITIES), audience: byId(B.AUDIENCES), objective: byId(B.OBJECTIVES), channel: byId(B.CHANNELS),
  angle: byId(B.ANGLES), hero: byId(B.HEROES), title: byId(B.TITLES), cta: byId(B.CTAS), illustration: byId(B.IMAGE_STYLES), button: byId(B.BUTTONS),
  corners: byId(B.CORNERS), texture: byId(B.TEXTURES), palette: byId(B.PALETTES), font: byId(B.FONTS), shape: byId(B.SHAPES),
  layout: byId(B.LAYOUTS), nameCase: byId(B.NAME_CASES), slogan: byId(B.SLOGANS), background: byId(B.BACKGROUNDS), item: byId(B.ITEM_ROLES),
  caption: byId(B.CAPTIONS), postCta: byId(B.POST_CTAS), offer: byId(B.OFFERS), hook: byId(B.HOOKS), logoStyle: byId(B.LOGO_STYLES),
  carouselStyle: byId(B.CAROUSEL_STYLES), emailType: byId(B.EMAIL_TYPES), subject: byId(B.SUBJECTS), emailHeader: byId(B.EMAIL_HEADERS), emailHero: byId(B.EMAIL_HEROES),
  emailCta: byId(B.EMAIL_CTAS), signature: byId(B.SIGNATURES), signatureBanner: byId(B.SIGNATURE_BANNERS), adConcept: byId(B.AD_CONCEPTS), adTitle: byId(B.AD_TITLES),
  adStyle: byId(B.AD_STYLES), adCta: byId(B.AD_CTAS), adSeal: byId(B.AD_SEALS), adAnimation: byId(B.AD_ANIMATIONS),
};

// ------------------------------------------------------------------ literal extraction (name and city)
// Words that end a name: English grammar words plus the Indonesian ones the recognizer produces (samples in Indonesian).
const STOPWORDS = new Set(['in', 'and', 'but', 'because', 'with', 'where', 'from', 'since', 'for', 'that', 'which', 'we', 'i', 'our', 'my', 'is', 'are',
  'you', 'it’s', "it's", 'actually', 'now', 'called', 'named', 'the', 'a', 'an', 'of', 'at', 'on', 'by', 'to', 'who', 'sell', 'sells', 'selling',
  'have', 'has', 'was', 'were', 'will', 'just', 'also', 'very', 'then', 'here', 'there', 'when', 'your', 'his', 'her', 'their', 'it', 'this', 'these', 'those',
  'di', 'dan', 'yang', 'kami', 'saya', 'aku', 'gue', 'gw', 'kita', 'jual', 'menjual', 'jualan', 'sejak', 'dari', 'untuk', 'buat', 'tapi', 'karena', 'ini',
  'itu', 'adalah', 'sudah', 'udah', 'punya', 'ada', 'dengan', 'pokoknya', 'namanya', 'nama', 'bernama']);
// particles that can live inside a name ("Casa de Pizza", "Salt & Pepper")
const LINKERS = new Set(['of', '&', 'and', 'de', 'la', 'del', 'van', 'von']);
const NAME_RE = /\b(?:called|named|namanya|bernama|nama\s+(?:usaha|bisnis|toko|restoran|resto|brand|warung)(?:nya)?(?:\s+(?:saya|aku|gue|gw|kami|kita))?(?:\s+(?:adalah|itu))?|the\s+name\s+is)\s*[:,]?\s*["“'«]?([^,.;:!?\n"”'»()]{2,48})/i;

// every "namanya / called / the name is…" in the transcript is tried, and the LAST name that comes out wins: the person
// may correct themselves, and speech recognition often adds a false start ("namanya adalah chicken namanya Dallas chicken")
const NAME_TRIGGER_RE = new RegExp(NAME_RE.source.slice(0, NAME_RE.source.indexOf('\\s*[:,]?')), 'gi');
const NAME_REST_RE = /^\s*[:,]?\s*["“'«]?([^,.;:!?\n"”'»()]{2,48})/;
export function extractName(text) {
  const s = String(text || '');
  let last = '';
  for (const g of s.matchAll(NAME_TRIGGER_RE)) {
    const m = s.slice(g.index + g[0].length).match(NAME_REST_RE);
    const n = m ? cleanName(m[1]) : '';
    if (n) last = n;
  }
  return last;
}
function cleanName(snippet) {
  const words = snippet.trim().split(/\s+/);
  const out = [];
  for (let i = 0; i < words.length && out.length < 5; i++) {
    const w = words[i], lw = w.toLowerCase();
    if (!out.length && ['a', 'an', 'the', 'adalah', 'itu', 'ya', 'tuh', 'sih', 'is'].includes(lw)) continue;
    if (out.length && LINKERS.has(lw) && i + 1 < words.length && !STOPWORDS.has(words[i + 1].toLowerCase())) { out.push(lw); continue; }
    if (STOPWORDS.has(lw)) break;
    out.push(w);
  }
  while (out.length && LINKERS.has(out[out.length - 1].toLowerCase())) out.pop();
  if (!out.length) return '';
  const name = out.map((w) => (LINKERS.has(w) ? w : (w === w.toLowerCase() ? w.charAt(0).toUpperCase() + w.slice(1) : w))).join(' ');
  return name.length >= 2 ? name.slice(0, 32) : '';
}

const CITIES_BY_LENGTH = [...B.CITIES].sort((a, b) => b.name.length - a.name.length).map((c) => ({ ...c, key: stripAccents(c.name).toLowerCase() }));
export function extractCity(text) {
  const t = ' ' + stripAccents(String(text || '')).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
  let best = null;
  for (const c of CITIES_BY_LENGTH) {
    const re = new RegExp(`\\b${c.key}\\b`, 'g');
    let m;
    while ((m = re.exec(t))) {
      const end = m.index + m[0].length;
      if (best && best.key.includes(c.key) && best.start <= m.index && best.end >= end) continue; // part of a longer name
      if (!best || m.index > best.start) best = { ...c, start: m.index, end };
    }
  }
  return best ? { name: best.name, region: best.region, area_code: best.area_code, preposition: best.preposition } : null;
}

// ------------------------------------------------------------------ reading the answers
export function answer(R, q) { const m = META[q]; return m && R[m.group] ? R[m.group][q] : undefined; }
export function ranking(ans) { return Object.entries((ans && ans.probabilities) || {}).sort((a, b) => b[1] - a[1]); }
export function choice(R, O, q) {
  if (O && O[q] != null) return O[q];
  const a = answer(R, q);
  if (!a) return null;
  if (a.type === 'choice') return a.choice || (ranking(a)[0] || [])[0];
  if (a.type === 'score') return a.score;
  return a.noul;
}
const yes = (R, q) => { const a = answer(R, q); return a && a.type === 'noul' ? a.noul : 0; };
const prob = (R, q, id) => { const a = answer(R, q); return (a && a.probabilities && a.probabilities[id]) || 0; };

// ------------------------------------------------------------------ "Another version": draw by the probabilities
export function candidates(ans) {
  const r = ranking(ans);
  if (!r.length) return [];
  const top = r[0][1];
  return r.filter(([, v], i) => i === 0 || (v >= 0.05 && v >= top * 0.08)).slice(0, 5);
}
export function draw(R, currentO, seed = Math.random, locked = {}) {
  const O = {};
  // decisions locked by a command ("change the logo…", "I like it, keep it") don't join the draw
  const free = Object.keys(META).filter((q) => META[q].free && answer(R, q) && locked[q] == null);
  const swappable = [];
  for (const q of free) {
    const c = candidates(answer(R, q));
    const current = choice(R, currentO, q);
    const alt = c.filter(([id]) => id !== current);
    if (!alt.length) continue;
    swappable.push({ q, alt, weight: alt[0][1] });
  }
  // swap each decision with a chance proportional to the confidence Jev gave the alternatives; guarantee at least 4 swaps
  swappable.sort((x, y) => y.weight - x.weight);
  const picked = new Set();
  for (const t of swappable) if (seed() < clamp(0.2 + t.weight * 1.5, 0.2, 0.8)) picked.add(t.q);
  for (const t of swappable) { if (picked.size >= 4) break; picked.add(t.q); }
  const changes = [];
  for (const t of swappable) {
    if (!picked.has(t.q)) { if (currentO && currentO[t.q] != null) O[t.q] = currentO[t.q]; continue; }
    const T = 1.25, weights = t.alt.map(([, v]) => Math.pow(v, 1 / T));
    let x = seed() * weights.reduce((s, v) => s + v, 0), pick = t.alt[0];
    for (let i = 0; i < t.alt.length; i++) { x -= weights[i]; if (x <= 0) { pick = t.alt[i]; break; } }
    O[t.q] = pick[0];
    const pos = ranking(answer(R, t.q)).findIndex(([id]) => id === pick[0]) + 1;
    changes.push({ q: t.q, id: pick[0], p: pick[1], pos });
  }
  return { O, changes };
}
// keeps only the swaps that are still good after a new Jev answer
export function revalidate(R, O) {
  const out = {};
  for (const [q, id] of Object.entries(O || {})) {
    const c = candidates(answer(R, q));
    if (c.some(([x]) => x === id)) out[q] = id;
  }
  return out;
}

// ------------------------------------------------------------------ full context
// emoji shown next to the brand icon (icon id -> emoji)
const ICON_EMOJI = {
  fried_chicken: '🍗', rooster: '🐔', burger: '🍔', pizza: '🍕', coffee: '☕', cupcake: '🧁', cutlery: '🍽️', cloche: '🍽️', chef: '👨‍🍳', bowl: '🥗',
  wine_glass: '🍷', mug: '🍺', ice_cream: '🍦', wheat: '🥐', flame: '🔥', leaf: '🌿', sprout: '🌱', apple: '🍎', scissors: '✂️', mustache: '💈',
  barber_pole: '💈', drop: '💧', sparkle: '✨', flower: '🌷', lotus: '🪷', tooth: '🦷', heart: '💛', pulse: '💓', stethoscope: '🩺', health_cross: '➕',
  mind: '🧠', hands: '🤲', dumbbell: '💪', paw: '🐾', bone: '🦴', cat: '🐱', chart: '📈', briefcase: '💼', lamp: '💡', scales: '⚖️',
  calculator: '🧮', shield: '🛡️', gear: '⚙️', code: '💻', rocket: '🚀', megaphone: '📣', target: '🎯', chat: '💬', book: '📚', graduation_cap: '🎓',
  pencil: '✏️', globe: '🌎', star: '⭐', home: '🏡', key: '🔑', building: '🏢', compass: '📐', hammer: '🔨', paint_roller: '🎨', wrench: '🔧',
  car: '🚗', hanger: '👗', tshirt: '👕', shopping_bag: '🛍️', storefront: '🏪', price_tag: '🏷️', diamond: '💎', crown: '👑', camera: '📸', rings: '💍',
  balloon: '🎈', gift: '🎁', bed: '🛏️', sun: '☀️', wave: '🌊', mountain: '⛰️', paper_plane: '✈️', guitar: '🎸', music_note: '🎶', lightning: '⚡',
  clock: '⏰', delivery_motorcycle: '🛵',
};

// section order on the page; 'OFFER' is the sentinel for whichever offer section (menu/services/plans) won
const SECTION_ORDER = ['numbers', 'client_logos', 'OFFER', 'delivery', 'booking', 'how_it_works', 'before_after', 'about', 'gallery', 'team', 'testimonials', 'faq', 'location', 'lead_capture'];
const OFFER_SECTIONS = ['menu', 'services', 'plans'];

export function build({ R, O = {}, text = '', manualName = '', ai = {}, now = new Date() }) {
  const has = { understand: !!R.understand, site: !!R.site, brand: !!R.brand, carousels: !!R.carousels, email: !!R.email, ads: !!R.ads };
  const E = (q) => choice(R, O, q);
  const segmentId = E('segment') || 'other';
  const packBase = PACKS[segmentId] || PACKS.other;
  const city = extractCity(text);
  const spokenName = extractName(text);
  const name = fixName(manualName || spokenName || packBase.names[0]).trim();
  // brand reveal: a sample can hold a real brand's details that only switch in once that name is said
  const revealed = !!(packBase.reveal && packBase.reveal.name.test(name));
  const pack0 = revealed ? { ...packBase, ...packBase.reveal.data } : packBase;
  const nameSource = manualName ? 'manual' : spokenName ? 'speech' : 'placeholder';
  const inCity = city ? ` ${city.preposition} ${city.name}` : '';
  const personality = IDX.personality[E('personality')] || B.PERSONALITIES[0];
  const audience = IDX.audience[E('audience')] || IDX.audience.general;
  const objective = IDX.objective[E('objective')] || IDX.objective.leads;
  const channel = IDX.channel[E('channel')] || IDX.channel.whatsapp;
  const priceScore = typeof E('price') === 'number' ? E('price') : 2;
  const priceLevel = clamp(Math.round(priceScore), 0, 4);
  const maturityScore = typeof E('maturity') === 'number' ? E('maturity') : 2;
  const maturityLevel = clamp(Math.round(maturityScore), 0, 4);
  const year = pack0.year || (now.getFullYear() - B.MATURITY_YEARS[maturityLevel]);
  const pack = coherentYears(pack0, year, now.getFullYear());
  const difference = E('difference') || 'quality';
  const aboutText = pack.about.replace(/\b(?:19|20)\d{2}\b/g, String(year)); // founding year follows Jev's decision (time in business)
  const priceFactor = pack.currency ? 1 : B.PRICE_FACTOR[priceLevel]; // real price list: no scaling by price range
  const items = pack.items.map(([n, d, v], i) => ({ index: i, name: n, desc: d, price: price(v, priceFactor, typeof v === 'number' ? pack.unit : '', pack.currency), base: v }));
  const handle = slug(name).slice(0, 24) || 'yourbusiness';
  const domain = pack.website || `${handle}.example`;
  const areaCode = city?.area_code >= 200 ? city.area_code : 202;
  const phone = pack.phone || `(${areaCode}) 555-0142`;
  const address = pack.address || `240 Palm Street${city ? ` · ${city.name}, ${city.region}` : ''}`;
  const emojiLevel = typeof E('emojis') === 'number' ? clamp(Math.round(E('emojis')), 0, 3) : 1;
  const offerCandidate = IDX.offer[E('offer')] || IDX.offer.none;
  const offer = offerCandidate.id === 'none' ? null : offerCandidate;
  // icons a sample holds back until its brand reveal (e.g. the chicken logo before "Dallas Chicken" is said)
  const hiddenIcons = new Set(pack0.hiddenIcons || []);
  const icon0 = ICON[E('icon')] || ICON.star;
  const icon = hiddenIcons.has(icon0.id) ? (ICON[ranking(answer(R, 'icon')).map(([id]) => id).find((id) => ICON[id] && !hiddenIcons.has(id))] || ICON.star) : icon0;
  // illustration support icons: the ones Jev also found relevant (2nd and 3rd of the same decision, 2%+)
  const supportIcons = ranking(answer(R, 'icon')).filter(([id, pr]) => id !== icon.id && pr >= 0.02 && ICON[id] && !hiddenIcons.has(id)).slice(0, 2).map(([id]) => ICON[id]);
  const emoji = ICON_EMOJI[icon.id] || '✨';

  // template values shared by every piece (keys are the {placeholders} of the library texts)
  const base = {
    name, category: pack.cat, description: pack.desc, product: pack.product, Product: cap(pack.product), in_city: inCity, city: city ? city.name : '',
    for_audience: audience.for_whom, audience: pack.audience, short_offer: offer ? offer.short : '', offer_sentence: offer ? offer.sentence : '',
    month: B.MONTHS[now.getMonth()], tip_title: pack.tip[0], tip: pack.tip[1], item0: pack.items[0][0], item1: pack.items[1][0], item3: pack.items[3][0],
    price0: items[0].price, Category: cap(pack.cat), Angle: cap(pack.ang[difference] || ''), angle: pack.ang[difference] || '', items_title: pack.itemsTitle,
    num_sales: pack.stats[0][0], num_reviews: pack.stats[0][1], hours: pack.hours, domain, items_lower: pack.itemsTitle.toLowerCase(), emoji,
    the_category: 'the ' + pack.cat, your_category: 'your ' + pack.cat,
  };

  const ctx = {
    has, segmentId, pack, name, nameSource, spokenName, city, inCity, personality, audience, objective, channel, priceLevel, priceScore, maturityLevel, maturityScore, year, difference, priceFactor,
    items, handle, domain, phone, address, emojiLevel, offer, icon, supportIcons, emoji, base, now, ai,
  };

  // ---------------- brand
  // options a sample holds back until its brand reveal: Jev's best pick that isn't held back
  const hold = pack0.hold || {};
  const pick = (q, idx) => { const id = E(q), blocked = hold[q] || []; if (!blocked.includes(id)) return idx[id]; return idx[ranking(answer(R, q)).map(([x]) => x).find((x) => idx[x] && !blocked.includes(x))]; };
  const palette = pick('palette', IDX.palette) || B.PALETTES[0];
  const font = pick('font_pair', IDX.font) || B.FONTS[0];
  ctx.brand = {
    palette, colors: tokens(palette), font, fontConfig: font.font, shape: E('shape') || 'circle', layout: E('layout') || 'horizontal', nameCase: E('name_case') || 'title_case',
    sloganLib: (pick('slogan', IDX.slogan) || B.SLOGANS[0]).text,
    style: IDX.logoStyle[E('style')] ? E('style') : 'classic',
  };
  // the handwritten style uses its own cursive when the font pair doesn't have one
  ctx.brand.extraFonts = ctx.brand.style === 'handwritten' && !font.font.script_logo ? ['dancing'] : [];
  ctx.brand.slogan = ai.slogan || ctx.brand.sloganLib;

  // ---------------- site
  const hero = E('hero') || 'split';
  const title = pick('title', IDX.title) || B.TITLES[0];
  const cta = IDX.cta[E('cta')] || B.CTAS[0];
  const density = typeof E('density') === 'number' ? E('density') : 2;
  // offer-section variants are mutually exclusive: the one Jev found most likely stays (if >= 0.5)
  const offerSection = OFFER_SECTIONS.map((s) => [s, yes(R, `section_${s}`)]).sort((a, b) => b[1] - a[1])[0];
  let scored = B.SECTIONS.map((s) => s.id).filter((s) => !OFFER_SECTIONS.includes(s)).map((s) => [s, yes(R, `section_${s}`)]);
  if (offerSection && offerSection[1] >= 0.5) scored.push(['OFFER', offerSection[1] + 0.2]);
  scored.sort((a, b) => b[1] - a[1]);
  const maxSections = Math.round(5 + density * 1.5);
  let chosen = scored.filter(([, v]) => v >= 0.5).slice(0, maxSections);
  if (chosen.length < 4) chosen = scored.slice(0, 4);
  const sectionIds = SECTION_ORDER.filter((s) => chosen.some(([id]) => id === s)).map((s) => (s === 'OFFER' ? offerSection[0] : s));
  const seals = B.SEALS.map((s) => [s.id, yes(R, `seal_${s.id}`)]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([id]) => id);
  const itemsSection = sectionIds.find((s) => OFFER_SECTIONS.includes(s));
  const subtitle = `${pack.desc}${inCity}. ${cap(pack.ang[difference] || '')}.`;
  const secondary = secondaryFor(cta.text, itemsSection, pack, sectionIds);
  ctx.site = {
    hero, title: ai.title || title.text, titleLib: title.text, subtitle: ai.subtitle || subtitle, subtitleLib: subtitle, cta, density, maxSections,
    illustration: E('illustration') || 'flat', button: E('button') || 'soft', corners: E('corners') || 'soft', texture: E('texture') || 'none',
    sections: sectionIds, seals, itemsSection, secondary: secondary.text, secondaryTarget: secondary.target,
    about: ai.about || aboutText, aboutLib: aboutText,
  };

  // ---------------- carousels (joint format × hook decision, never repeating a format or a selling point)
  ctx.carouselStyle = IDX.carouselStyle[E('carousel_style')] || B.CAROUSEL_STYLES[0];
  const posts = [];
  const usedFormats = new Set(), usedAngles = new Set();
  for (const P of B.POST_ROLES) {
    const n = P.number;
    const aF = answer(R, `carousel${n}_format`), aH = answer(R, `carousel${n}_hook`);
    const itemRole = IDX.item[E(`carousel${n}_item`)] || B.ITEM_ROLES[0];
    const item = items[itemRole.index];
    const hasNumericPrice = typeof item.base === 'number';
    const fOver = O[`carousel${n}_format`], hOver = O[`carousel${n}_hook`];
    let best = null;
    for (const f of P.formats) {
      if (usedFormats.has(f)) continue;
      for (const g of B.HOOKS.filter((x) => x.role === n && x.formats.includes(f))) {
        if (!offer && /\{short_offer\}/.test(g.text)) continue;
        if (!hasNumericPrice && /\{price\}/.test(g.text)) continue;
        let s = ((aF && aF.probabilities[f]) || 0.001) * ((aH && aH.probabilities[g.id]) || 0.001);
        if (fOver) s *= f === fOver ? 1e6 : 1;
        if (hOver) s *= g.id === hOver ? 1e3 : 1;
        if (!best || s > best.s) best = { format: f, hookOption: g, s };
      }
    }
    if (!best) best = { format: P.formats[0], hookOption: B.HOOKS.find((x) => x.role === n) };
    usedFormats.add(best.format);
    let angleId = E(`carousel${n}_angle`) || difference;
    if (usedAngles.has(angleId)) { const alt = ranking(answer(R, `carousel${n}_angle`)).map(([id]) => id).find((id) => !usedAngles.has(id)); if (alt) angleId = alt; }
    usedAngles.add(angleId);
    const angleRank = ranking(answer(R, `carousel${n}_angle`)).map(([id]) => id).filter((id) => id !== angleId);
    const v = { ...base, item: item.name, item_description: item.desc, price: item.price, angle: pack.ang[angleId], Angle: cap(pack.ang[angleId]) };
    const captionStyle = E(`carousel${n}_caption`) || 'short';
    const postCta = IDX.postCta[E(`carousel${n}_cta`)] || B.POST_CTAS[0];
    const ctaText = (emojiLevel >= 1 ? postCta.emoji + ' ' : '') + postCta.text + '!';
    const values = { ...v, cta: ctaText, Angle2: cap(pack.ang[angleRank[0]] || pack.ang.quality), Angle3: cap(pack.ang[angleRank[1]] || pack.ang.trust), about1: aboutText.split(/(?<=[.!?])\s/)[0] };
    const captionLib = fillCaption(CAPTION_TEMPLATES[captionStyle] || CAPTION_TEMPLATES.short, values, emojiLevel);
    const tags = ['#' + slug(pack.label), city ? '#' + slug(city.name) : '', '#' + handle].filter(Boolean).join(' ');
    posts.push({
      number: n, role: P, format: best.format, hookOption: best.hookOption, hook: fill(best.hookOption.text, v, emojiLevel), angle: angleId, angleText: pack.ang[angleId],
      background: E(`carousel${n}_background`) || 'solid', itemRole, item, captionStyle, caption: ai[`caption${n}`] || captionLib, captionLib, tags, cta: postCta,
    });
  }
  ctx.posts = posts;

  // ---------------- marketing email (type × subject paired) and signature
  ctx.email = buildEmail(R, O, E, ctx, base, ai);
  // ---------------- display ads (concept × title paired)
  ctx.ads = buildAds(R, O, E, ctx, base, ai);
  return ctx;
}

// top secondary button: never repeats the main one ("View the menu" × "See the menu"), and every label comes with its
// destination (section id): "See <items>" → the items section; "Our story" → the about section; "Learn more" → the
// items section or, without it, the 1st section of the page (the page always has 4 or more)
function secondaryFor(ctaText, itemsSection, pack, sections) {
  const normalize = (t) => stripAccents(String(t)).toLowerCase().replace(/\b(a|an|the|our)\b/g, '').replace(/\s+/g, ' ').trim();
  const candidates = [
    itemsSection ? { text: `See the ${pack.itemsTitle.toLowerCase()}`, target: itemsSection } : null,
    sections.includes('about') ? { text: 'Our story', target: 'about' } : null,
    { text: 'Learn more', target: itemsSection || sections[0] || 'hero' },
  ].filter(Boolean);
  return candidates.find((c) => normalize(c.text) !== normalize(ctaText)) || candidates[candidates.length - 1];
}

// The "N years in business" numbers of the pack follow the time in business Jev decided (otherwise: "since 2025" next
// to "14 years in business"). A business opened this year shows the opening year; warranty ("1 year warranty") doesn't change.
function coherentYears(pack, year, currentYear) {
  const years = currentYear - year;
  const plural = (n) => (n === 1 ? 'year' : 'years');
  const stats = pack.stats.map(([v, r]) => {
    if (/warranty|guarantee/i.test(r)) return [v, r];
    const m1 = /^(\d+)\s*years?$/i.exec(v);
    const m2 = /^\d+$/.test(v) && /^years?\b/i.test(r);
    if (!m1 && !m2) return [v, r];
    if (years < 1) return [String(year), 'the year we opened the doors'];
    return m1 ? [`${years} ${plural(years)}`, r] : [String(years), r.replace(/^years?/i, plural(years))];
  });
  const ang = Object.fromEntries(Object.entries(pack.ang).map(([k, t]) => [k, String(t).replace(/\b(?:19|20)\d{2}\b/g, String(year))]));
  return { ...pack, stats, ang };
}

// best (a, b) pair by Jev's probabilities, respecting which b go with each a; an "Another version" override wins
function bestPair(R, O, qa, qb, listA, listB, matches) {
  const aA = answer(R, qa), aB = answer(R, qb);
  let best = null;
  for (const a of listA) for (const b of listB) {
    if (!matches(a, b)) continue;
    let s = ((aA && aA.probabilities && aA.probabilities[a.id]) || 0.001) * ((aB && aB.probabilities && aB.probabilities[b.id]) || 0.001);
    if (O[qa] != null) s *= a.id === O[qa] ? 1e6 : 1;
    if (O[qb] != null) s *= b.id === O[qb] ? 1e3 : 1;
    if (!best || s > best.s) best = { a, b, s };
  }
  return best || { a: listA[0], b: listB[0] };
}

const PREHEADERS = {
  welcome: 'A welcome gift and a quick way to {verb}.',
  newsletter: 'What’s new this {month}, plus a quick tip.',
  promotion: '{Offer_sentence}. Get it while it lasts.',
  launch: 'Meet {item3}. You’re among the first to know.',
  reengagement: 'We’ve saved you a spot and a little something extra.',
};
const INTROS = {
  welcome: 'We’re glad you’re here! Get the latest news {from_brand}. Here’s a little something to get you started: {offer_sentence_or}.',
  newsletter: '{Month} flew by! Here are our favorite moments, a quick tip, and a peek behind the scenes.',
  promotion: 'For a limited time: {offer_sentence_or}. Pick your favorite before the offer ends.',
  launch: 'After a lot of testing, meet {item3}. {Item3_desc}. You’re among the first to hear about it.',
  reengagement: 'It’s been a while! Here’s what we’ve been up to since your last visit.',
};
const VERB_BY_OBJECTIVE = { sell_online: 'shop', delivery: 'place an order', booking: 'book an appointment', quotes: 'get a quote', leads: 'talk to us', store_visits: 'visit us', followers: 'follow us' };

function buildEmail(R, O, E, ctx, base, ai) {
  const pr = (q) => { const a = answer(R, q); return a && a.type === 'noul' ? a.noul : 0; };
  const hasOffer = !!ctx.offer;
  const hasNumericPrice = typeof ctx.items[0].base === 'number';
  const pair = bestPair(R, O, 'email_type', 'email_subject', B.EMAIL_TYPES, B.SUBJECTS, (t, a) => a.types.includes(t.id) && (hasOffer || !/\{short_offer\}/.test(a.text)) && (hasNumericPrice || !/\{price0\}/.test(a.text)));
  const type = pair.a, subjectOption = pair.b;
  const pk = ctx.pack, it3 = ctx.items[3];
  const values = {
    ...base, verb: VERB_BY_OBJECTIVE[ctx.objective.id] || 'talk to us', Offer_sentence: cap(ctx.offer ? ctx.offer.sentence : 'a special offer this week'),
    offer_sentence_or: ctx.offer ? ctx.offer.sentence : 'a warm welcome', from_brand: `from ${ctx.name}`,
    Month: cap(B.MONTHS[ctx.now.getMonth()]), Item3_desc: cap(it3.desc), item3: it3.name,
  };
  const subjectLib = fill(subjectOption.text, values, ctx.emojiLevel);
  const preLib = fill(PREHEADERS[type.id], values, 0);
  const introLib = fill(INTROS[type.id], values, 0);
  const blocks = B.EMAIL_BLOCKS.map((b) => [b.id, pr(`email_block_${b.id}`)]).filter(([id, x]) => x >= 0.5 && (id !== 'deadline' || hasOffer)).sort((a, b) => b[1] - a[1]).map(([id]) => id);
  const emailCta = IDX.emailCta[E('email_cta')] || B.EMAIL_CTAS[0];
  const signerId = E('signature_signer') || 'leader';
  const [personName, personRole] = signerId === 'front_desk' ? pk.team[1] : pk.team[0];
  const email = {
    type, subjectOption, subject: ai.subject || subjectLib, subjectLib, preheader: ai.preheader || preLib, preheaderLib: preLib, intro: ai.email || introLib, introLib,
    header: E('email_header') || 'band', hero: E('email_hero') || 'illustration', cta: { ...emailCta, text: fill(emailCta.text, values, 0) }, blocks,
    sender: { name: ctx.name, email: `contact@${ctx.domain}` },
    signature: {
      layout: E('signature_layout') || 'classic', banner: E('signature_banner') || 'none', signerId,
      name: signerId === 'team' ? `Team ${ctx.name}` : /\s/.test(personName) ? personName : `${personName} ${SURNAMES[(ctx.name.length + personName.length) % SURNAMES.length]}`,
      role: signerId === 'team' ? cap(pk.cat) : personRole, email: signerId === 'team' ? `contact@${ctx.domain}` : `${personSlug(personName)}@${ctx.domain}`,
    },
  };
  return email;
}
// Indonesian speech recognition hears "Dallas" as "dalam" (inside) or "dalas"; put the brand name back
function fixName(n) { return /^d[ae]l+[ae][ms]?\s+chicken$/i.test(String(n || '').trim()) ? 'Dallas Chicken' : String(n || ''); }
const SURNAMES = ['Bennett', 'Carter', 'Dawson', 'Hayes', 'Miller', 'Reed', 'Sullivan', 'Turner'];
const personSlug = (n) => stripAccents(String(n)).toLowerCase().replace(/[^a-z]+/g, '');

function buildAds(R, O, E, ctx, base, ai) {
  const hasOffer = !!ctx.offer;
  const hasNumericPrice = typeof ctx.items[0].base === 'number';
  const pair = bestPair(R, O, 'ad_concept', 'ad_title', B.AD_CONCEPTS, B.AD_TITLES, (c, t) => t.concepts.includes(c.id) && (hasOffer || !/\{short_offer\}/.test(t.text)) && (hasNumericPrice || !/\{price0\}/.test(t.text)));
  const values = { ...base, slogan: ctx.brand.slogan };
  const titleLib = fill(pair.b.text, values, 0).replace(/\.\.$/, '.');
  const adCta = IDX.adCta[E('ad_cta')] || B.AD_CTAS[0];
  return {
    concept: pair.a, titleOption: pair.b, title: ai.ad_headline || titleLib, titleLib, style: E('ad_style') || 'product',
    cta: { ...adCta, text: fill(adCta.text, values, 0) }, seal: E('ad_seal') || 'none', background: E('ad_background') || 'solid', animation: E('ad_animation') || 'sequence',
    item: pair.a.id === 'new' || /\{item3\}/.test(pair.b.text) ? ctx.items[3] : ctx.items[0], // the "new" concept shows the new item
  };
}

// ------------------------------------------------------------------ text libraries (captions)
const CAPTION_TEMPLATES = {
  short: '{Angle}. {e1:{emoji}}\n{cta}',
  story: '{about1} Today, {angle}. {e2:{emoji}}\n{cta}',
  list: 'Why choose {name}?\n✔️ {Angle}\n✔️ {Angle2}\n✔️ {Angle3}\n{cta}',
  question: '{item0} or {item1}: Which would you choose? {e1:👇} Tell us in the comments!',
  urgency: '{e1:⏰} For a limited time: {offer_sentence}. {Angle}. {cta}',
  educational: '{tip_title}: {tip} {e1:💡}\n{cta}',
};
// fill() doesn't nest braces; resolve {emoji} to the real character before filling
function fillCaption(template, values, emojiLevel) { return fill(String(template).replace(/\{emoji\}/g, values.emoji || '✨'), values, emojiLevel); }
export { fillCaption };
