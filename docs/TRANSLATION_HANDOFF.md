# Translation Handoff — continue here

Snapshot: 2026-12-23. No Git repo; edit files directly.

See `README-docs.md` in this folder for the documentation index and short handover summary.

Objective: translate all of `D:\Projects\realtime-designer` to pure English (identifiers, comments, strings, schemas,
classes, docs, UI, filenames) while preserving behavior and cross-layer contracts. Existing stored data may break; no
migration needed. Keep Indonesian sample market/content and `rec.lang = 'id-ID'`; UI text must be English.

Authoritative references in this folder:
- `TRANSLATION_CORE.md` — core library option IDs, labels, icon keys, mappings (already applied).
- `TRANSLATION_SERVER.md` — server HTTP/SSE/JSON contract and `snake_case` payloads (already applied).
- `TRANSLATION_CONTEXT.md` — `util`/`context`/`voice`/`effects` contracts, canonical `ctx` schema, renderer import
  migration and canonical renderer exports.
- `TRANSLATION_CLASS_MAP.json` — 320-entry old→new CSS class token map for carousels (`car-*`). Apply in lockstep to
  `carousel-slide.mjs`, `carousel.mjs`, `public/css/carousel.css`, `adjustments-css.mjs`, and HTML/app references.

Backups (Windows temp, outside repo):
- Original tree: `C:\Users\Lenovo\AppData\Local\Temp\opencode\realtime-designer-backup`
- Pre-bulk checkpoint: `...\realtime-designer-checkpoint`
- Pre-continuation checkpoint (public, ui, root, docs, data): `...\realtime-designer-checkpoint2`

Helper scanners/inventories in `...\Temp\opencode`: `pt-find.mjs`, `pt-strings.mjs`, `css-classes.txt`,
`app-renderer-refs.txt`, `car-tokens.txt`.

## Current state

Done and verified with `node --check` plus synthetic smoke tests:
- `public/lib/*.mjs` fully translated/English-consistent (34 packs, `MISSING = []`).
- `server.mjs`, `lib/kit.mjs`, `lib/jev-key.mjs`, `lib/llm.mjs` translated; imports migrated.
- Frontend foundation translated: `public/js/app.mjs`, `public/index.html`, `public/style.css`, `util.mjs`, `context.mjs`,
  `voice.mjs`, `effects.mjs`, `art.mjs`, `brand.mjs`, `logos.mjs`, `site-art.mjs`.
- `public/js/site.mjs` fully rewritten to canonical `ctx`; exports `CSS_BASE`, `blocks`, `bodyClasses`, `cssVars`,
  `document` (`document as siteDocument` in app). Tested all heroes/sections/offers.
- `public/js/adjustments-css.mjs` overwritten with English exported API; site selectors mapped to translated classes.
- Filename renames applied and code/docs/CSS refs updated:
  - JS: `adjustments-css.mjs`, `ads.mjs`, `art.mjs`, `carousel-slide.mjs`, `carousel.mjs`, `context.mjs`, `effects.mjs`,
    `brand.mjs`, `site-art.mjs`, `voice.mjs`.
  - `public/lib`: `adjustments.mjs`, `library.mjs`, `writer.mjs`, `icons.mjs`, `questions.mjs`, `segments.mjs`.
  - CSS: `ads.css`, `carousel.css`; data: `data/examples.json`; fonts: `public/fonts/LICENSES.txt`.
- `public/js/carousel.mjs` rewritten to English canonical schema/exports (`carouselHTML`, `carouselsExpandedHTML`,
  `activateCarousels`) with English `car-*` classes. `svgIcon` call fixed; `refitWhenLoaded` expects `data-fit` field
  order `[value,W,H,max,min,upper,lineHeight,tracking,weight,family]` (weight index 8, family index 9).

In progress / broken:
- `public/js/carousel-slide.mjs` is NOT done. It is 64.5 KB / 912 lines with a partial stage-1 migration. A prior blind
  replacement corrupted identifiers: `trackingim`, `bottomody`, `topracking`, `toprackingacking`, `bottomottom`, `topop`,
  `indexcon`, `indextems`, `indexnCity`, `angleleText`, `P.itemRole` (wrong casing), etc. Many PT identifiers/strings
  and old class tokens remain, and canonical exports are missing. **Do not keep applying blind string replacements;
  rewrite this file cleanly.** Required exports: `NL`, `ANG`, `slide`, `prepare`, `refit`, `clearMeasures`.
  Current exports present: `NL, ANG, STYLES, typography, clearMeasures, fit, refit, esquemas, fontesVar, imgDe,
  angsDoPost, roteiro, preparar, lamina`.
- `public/js/email.mjs` and `public/js/ads.mjs` still old PT schema/classes/imports/exports; rewrite them next.
- `public/css/carousel.css`, `email.css`, `ads.css` still original PT comments/classes; translate/reconcile lockstep
  with renderers.
- `adjustments-css.mjs` still has old carousel/email/ads selectors and PT remnants/comments (site selectors are done).
- `ui/**`, `README.md`, `AGENTS.md`, config/Docker files, `public/jev-key.js`, font license docs still pending.

## Canonical renderer contracts (from `TRANSLATION_CONTEXT.md` + `app.mjs`)

- `site.mjs`: `document as siteDocument`, `blocks(ctx)`, `cssVars(ctx)`, `bodyClasses(ctx)`,
  `siteDocument(ctx, { fonts })`. Styles IDs `#fonts`, `#base`, `#vars`, `#adjustments`. Body classes:
  `${dark?'dark':'light'} btn-${button} corners-${corners} tx-${texture} h-${hero} img-${illustration}`.
- `brand.mjs`: `EMBEDDED_FONTS`, `logoSVG(ctx,{variant,compact,height,className})`,
  `symbolSVG(ctx,{variant,size,className})`, `loadFonts`, `fontsLoaded`, `fontFaceCSS`, `CONTRAST_BG`,
  `contrastVariant`, `measure`, `logoColors`, `symbol`. `logos.mjs`: `HANDWRITTEN_FONT`, `styleLogo`, `styleSymbol`.
- `site-art.mjs`: `painter`, `thumbnail`, `looseObject`, `scene`, `rotatingSeal`.
- `carousel.mjs`: `carouselHTML(ctx,i)`, `carouselsExpandedHTML(ctx)`, `activateCarousels(root)`; imports from slide:
  `NL, slide, prepare, ANG, refit, clearMeasures`; `carousel-slide.mjs` should also export `NL, ANG, slide, prepare, refit,
  clearMeasures` (internal `slideHTML`/`captionHTML` optional). `data-fit` order above is mandatory.
- `email.mjs`: `emailPanelHTML(ctx)`, `expandedEmailHTML(ctx)`, `exportableEmail(ctx)`, `exportableSignature(ctx)`,
  `activateEmail(root)`.
- `ads.mjs`: `adsPanelHTML(ctx)`, `expandedAdsHTML(ctx)`, `exportableAds(ctx)`, `activateAds(root)`.
- `adjustments-css.mjs`: app imports only `applyAdjustmentsToDocument(doc, ctx.adjustments, ctx)`; other modules import
  `resolveAdjustments, backgroundFrom, smoothGradient, samples, meanColor, gradient, readableInk, supportingColor,
  textColorFor, adjustmentStyles, adjustmentsCSS, valueFor, headerColor` as needed. Adjustment piece strings are
  `'site' | 'carousels' | 'email' | 'ads'` (old `'posts'` is silently ignored). Exports include `PIECES`,
  `normalizeHex`, `normalizeAdjustment`, `adjustmentsFor`, `colorAtGradient`, `adjustContrast`, `tintBackground`,
  `documentInfo`. Adjustment shape: `{ id, prop, pieces, element, value, label, command, p }`. Resolved keys:
  `background, box, size, weight, spacing, text_color, shadow, italic, alignment`; elements `page, header, sections,
  cards, buttons, headings, body, menu, footer, all`.

Canonical `ctx` (full schema in `TRANSLATION_CONTEXT.md` §5–§7):
- Top: `has, segmentId, pack, name, nameSource, spokenName, city, inCity, personality, audience, objective, channel,
  priceLevel, priceScore, maturityLevel, maturityScore, year, difference, priceFactor, items, handle, domain, phone,
  address, emojiLevel, offer, icon, supportIcons, emoji, base, now, ai, brand, site, carouselStyle, posts, email, ads`,
  plus app-added `adjustments`. `city` = `{ name, region, area_code, preposition } | null`; `inCity` includes leading
  space.
- `brand`: `palette, colors, font, fontConfig, shape, layout, nameCase, sloganLib, style, extraFonts, slogan`. `colors`:
  `bg, surf, ink, muted, pri, sec, acc, dark, onPri, onSec, onAcc, line, soft, soft2, deep, onDeep, priTxt, secTxt`.
- `fontConfig`: `display, display_weight, body, logo, logo_weight, tracking, letter_spacing, uppercase, name, embedded`;
  optional `script_logo, italic, mono, typewriter`. `script_logo` is under `fontConfig.script_logo` (not `scriptLogo`).
- `site`: `hero, title, titleLib, subtitle, subtitleLib, cta {id,label,text,jev,icon}, density, maxSections,
  illustration, button, corners, texture, sections, seals, itemsSection, secondary, secondaryTarget, about, aboutLib`.
- `posts[]`: `number, role {number,id,label,jev,formats}, format, hookOption, hook, angle, angleText, background,
  itemRole, item {index,name,desc,price,base}, captionStyle, caption, captionLib, tags, cta {id,label,text,jev,emoji}`.
  `ctx.carouselStyle` is `{id,label,jev}`. `ctx.channel` is `{id,label,jev}`. `ctx.offer` is
  `{id,label,jev,short,sentence}|null`. `ctx.items` entries are `{index,name,desc,price,base}`.
- `email`: `type, subjectOption, subject, subjectLib, preheader, preheaderLib, intro, introLib, header, hero,
  cta {id,text,label,jev}, blocks, sender {name,email}, signature {layout,banner,signerId,name,role,email}`.
- `ads`: `concept, titleOption, title, titleLib, style, cta {id,text,label,jev}, seal, background, animation, item`.
- `pack`: `label, g, cat, desc, product, names, audience, itemsTitle, unit, items [[name,desc,price]], ang
  {quality,speed,price,experience,exclusivity,convenience,trust,results,community}, testimonials, faq, steps, stats,
  about, team, beforeAfter, tip [title,body], behindTheScenes, offer, hours`, optional `currency, year, phone, address,
  website, hiddenIcons, hold, reveal`. `pack.stats` entries are `[value,label]`; `pack.team` `[name,role]`;
  `pack.faq` `[q,a]`; `pack.beforeAfter` `[before,after]`.
- `base` keys: `name, category, Category, description, product, Product, in_city, city, for_audience, audience,
  short_offer, offer_sentence, month, tip_title, tip, item0, item1, item3, price0, Angle, angle, items_title, items_lower,
  num_sales, num_reviews, hours, domain, emoji, the_category, your_category`; post adds `item, item_description,
  price, Angle2, Angle3, about1, cta`; email/ads add `verb, Offer_sentence, offer_sentence_or, from_brand, Month,
  Item3_desc, item3, slogan`.

Option IDs are canonical English (see `TRANSLATION_CORE.md` §3 and checkpoint): angles `quality,speed,price,experience,
exclusivity,convenience,trust,results,community`; formats `manifesto,reasons,presentation,story,showcase,offer,
step_by_step,comparison,faq,testimonials,behind_the_scenes,before_after,tip`; backgrounds `solid,gradient,dark,light,
pattern,illustration`; captions `short,story,list,question,urgency,educational`; post CTAs `bio,direct,whats,comment,save,
tag,schedule`; carousel styles `editorial,impact,minimal,collage,luxury,tech`; image styles `flat,line_art,glass,
geometric,retro,organic,stickers`; buttons `pill,soft,straight,outline,shadow_block,gradient`; corners `sharp,soft,round`;
textures `none,grain,dots,lines`; roles `attract,sell,relate`; channels `whatsapp,instagram,site,apps,phone,in_person,
linkedin`; item roles `best_seller,premium,entry,new`; email types `welcome,newsletter,promotion,launch,reengagement`;
headers `band,menu,centered,thin_bar`; heroes `illustration,typographic,coupon,product,letter`; CTAs `order,schedule,
discount,catalog,talk,discover`; signatures `classic,stacked,banner,minimal,card`; banners `offer,slogan,rating,booking,
none`; ad concepts `offer,product,brand,social_proof,urgency,local,new`; ad titles `offer_1,offer_2,product_1,product_2,
product_3,brand_1,brand_2,proof_1,proof_2,urgency_1,urgency_2,local_1,new_1`; ad styles `product,typographic,split,
coupon,premium,testimonial`; ad CTAs `order,schedule,buy,discount,learn,talk,see`; ad seals `free_delivery,rating,new,
today,guarantee,none`; ad animations `sequence,reveal,pulse,static`; logo styles `classic,wordmark,block,stamp,
monogram,bauhaus,poster,handwritten,app,organic`; shapes `circle,rounded_square,hexagon,shield,seal,leaf,none`; layouts
`horizontal,stacked,badge,monogram,signature`; name cases `uppercase,title_case,lowercase`.

## Important API / integration details

- `public/lib/icons.mjs` exports `ICONS`, `ICON` (keyed English), `UI` (English keys incl. `whats,delivery,
  shopping_bag,calendar,doc,pin,insta,arrow,check,star,phone,plus,clock,web,heart,comment,send,save`), and
  `svgIcon(body, { size=24, stroke='currentColor', width=1.8, fill='none', cls='', extra='' } = {})`.
  Call with raw SVG body: `svgIcon(UI[name] || ICON[name]?.svg || name, { size, width, cls })`; option is `width`, NOT
  `sw`. Site pattern: `const ico = (name, size=18, width=2, cls='') => svgIcon(UI[name] || (ICON[name] && ICON[name].svg)
  || name, { size, width, cls });`.
- `art.mjs`: `art(style,{icon,c,w,h,seed,id,ribbon,support})`, `pattern(icon,color,{size,gap,opacity,id})`,
  `fakeQr(seed,color,background)`.
- `util.mjs` exports: `esc, cap, stripAccents, clamp, hexRgb, rgbHex, lum, contrast, mix, rgba, pickReadable, isDark,
  tokens, fill, price, slug, initials, casing, rnd, today`.
- `app.mjs` hooks: `FIELD_TARGETS` maps `title:['title']`, `subtitle:['subtitle']`, `about:['about','about-short']`,
  `caption1..3`, `subject:['subject']`, `preheader:['preheader']`, `email:['email']`, `ad_headline:['ad_headline']`,
  `slogan:['slogan']`; `writeTarget` edits `about-short`, `.slogan-id`, toggles `.ai-writing`; `markChanged` targets first
  element child of `[data-block]`; `applyAdjustmentsToDocument` updates `#adjustments`; downloads call `exportableEmail`,
  `exportableAds`, `exportableSignature`; slots/hosts `.car-slot[data-slot]`, `#email-body`, `#ads-body`. DOM panel
  containers: `#panel-site/#site-frame`, `#panel-brand/#brand-body`, `#panel-carousels/#carousels-grid`,
  `#panel-email/#email-body`, `#panel-ads/#ads-body`; buttons `#b-expand-*`, `#b-download*`. Test hooks `state, siteHtml,
  versions, segments, adjustments, command, force, release, commandQueue`. UI sprite icons in app: `target, undo, lock,
  chat, bolt, dice, versions, download, stop, queue, ok, alert, pen, fader, align-center, align-left`.
- Site class convention locked in translated `site.mjs`: `.btn`, `.btn-outline`, `.btn-gradient`,
  `.btn-shadow_block`, `.btn.ghost`, `.arrow`, `.text`, `.story`, `.plan-price`; legacy CSS vars `--grade`, `--numCor`,
  `--cine`, `--priCine` retained. Do not reintroduce `.button-*` or `.fantasma`. `adjustments-css.mjs` `CSS_VAR` maps
  `grid:'grade', numberColor:'numCor', cinema:'cine', cinemaPrimary:'priCine'`; `documentInfo` derives body classes
  `\bh-([a-z]+)` / `\btx-([a-z]+)` and `data-block` IDs; `infoSite` uses `ctx.brand.colors`, `ctx.site.hero/sections/
  texture`, `ctx.brand.fontConfig.uppercase/tracking`.
- `library.mjs`: `FORMATS` is object keyed by id with `.id/.label/.jev`; `BACKGROUNDS/CAPTIONS/ANGLES/ITEM_ROLES/
  POST_CTAS/CHANNELS` are arrays with `.id`.
- `public/js/adjustments-css.mjs` still has old tokens in split multi-line lists; some were deliberately patched earlier
  (grep to verify before editing). Don't blindly replace `em-*`/`ad-*` substrings in unrelated identifiers.

## Next steps (in order)

1. Rewrite `public/js/carousel-slide.mjs` cleanly: canonical schema/ctx fields; English identifiers/comments/microcopy;
   canonical angle/channel/CTA/icon ids and `svgIcon` calls; months/weekdays in English; exports `NL, ANG, slide,
   prepare, refit, clearMeasures`; preserve `data-fit` field order; emit `data-field="hook${P.number}"` and caption fields
   expected by app (`caption${P.number}`); use class map tokens. Reconcile with `carousel.mjs`.
2. Apply `TRANSLATION_CLASS_MAP.json` to `public/css/carousel.css` and remaining carousel selectors in
   `adjustments-css.mjs`; audit dynamic tokens (`car-h-${type}`, `car-cx-${type}`, `car-e-${style}`, `car-tt-${variant}`,
   `car-ad-*`, `car-ped-*`, `car-rab-*`, `car-est-*`). Translate comments; `node --check`; synthetic carousel smoke test
   (render all styles/formats/backgrounds/adjustments and inspect class coverage).
3. Rewrite `public/js/email.mjs`: canonical exports `emailPanelHTML, expandedEmailHTML, exportableEmail,
   exportableSignature, activateEmail`; migrate imports/ctx/classes/strings; reconcile `public/css/email.css` and
   `adjustments-css.mjs` email selectors (`em-*`, data fields `subject/preheader/email`, `ai-writing`). Smoke test.
4. Rewrite `public/js/ads.mjs`: canonical exports `adsPanelHTML, expandedAdsHTML, exportableAds, activateAds`; migrate
   imports/ctx/classes/strings; sizes/styles/animations/buttons; reconcile `public/css/ads.css` and adjustments selectors
   (`ad-*`, `data-field="ad_headline"`). Smoke test.
5. Clean remaining PT/old names in `adjustments-css.mjs`; verify adjustment pieces (`site/carousels/email/ads`) with
   synthetic `ctx.adjustments`; run scanners.
6. Translate/consolidate `ui/**`: canonical English `ui/diagrams/studio-jev.json`, `studio-example.svg`/`studio.svg`,
   `index.json` keys; duplicates `ui/diagramas/*`, `ui/jev-calls.js` vs `ui/jev-chamadas.js` (keep one canonical English
   file and update refs); translate `jev-kit.js`, `jev.css`; update refs/docs/server URLs.
7. Translate/audit docs/config (`README.md`, `AGENTS.md`, `package.json`, `Dockerfile`, `docker-compose.yml`,
   `docker-entrypoint.sh`, `.dockerignore`, `public/jev-key.js`, `public/fonts/LICENSES.txt`/`OFL.txt`); update stale
   `?exemplo=` docs to English query names matching app/server and `data/examples.json`; decide whether to retain/remove
   `TRANSLATION_*.md` and this handoff at the end.
8. Final verification: `node --check` all `.mjs`/`.js`; Node smoke tests `context.build` + site/carousel/email/ads
   renderers for at least `burger_shop` and `fried_chicken` with synthetic `R`/`O`; boot `server.mjs` and hit `/healthz`
   and `/api/config`; run scanner and review only Indonesian sample content/proper nouns; check app imports/DOM hooks and
   button flows; review CSS class coverage (no old PT `car-*/em-*/ad-*` tokens left).

## Constraints / gotchas

- Plain ESM, no dependencies, no TypeScript, no build; Node 22+. No tests/linter; verify manually with `node --check`,
  synthetic Node scripts, server boot/curl, and scanners.
- Code comments and internal names English now; every user-visible string English. Comments explain *why*.
- `lib/` and `server.mjs` server-side; `public/lib/` imported by both server and browser, so keep it browser-safe
  (no `node:` imports).
- Static files `.html/.js/.mjs/.css/.json` revalidated with ETag; font families self-hosted, declared via
  `fontFaceCSS('/fonts/')`.
- `public/lib/questions.mjs` is single source of truth for decision space: adding an option requires `library.mjs` +
  `questions.mjs`; `META`, `TOTAL` (89), `PER_GROUP` and X-Ray labels derive from it. `ALVOS`/targets map command targets
  to re-asked questions; new editable decisions must be added there.
- `public/index.html` shell references `carousel.css`, `email.css`, `ads.css`; verify after edits.
- `site.mjs` fix history: `MASK` declaration must remain above `CSS_BASE`; `MASCARA` refs already fixed to `MASK`.
- `ui/` is served under `/_jev/` and shared with other Jev apps; prefer app-specific changes in `public/`.
- Local model (`LOCAL_LLM_URL`) optional/off by default; without it "Write copy with local AI" never appears.
- Earlier delegated subagents failed with provider quota; do not rely on them unless quota is available.
