# Translation Context — `util`, `contexto`, `voz`, `efeitos` (English)

Pure-English rewrite of the four page helper modules:

- `public/js/util.mjs`
- `public/js/contexto.mjs`
- `public/js/voz.mjs`
- `public/js/efeitos.mjs`

Behavior is unchanged (same algorithms, same defaults, same thresholds). All identifiers, comments, exports, object
keys, template placeholder names and user-visible strings are English. `node --check` passes on all four; runtime
smoke test builds a full ctx from synthetic `R` (89 questions) for `burger_shop` and `fried_chicken` (including the
Dallas brand-reveal path), and `segmentos.mjs` loads 34 packs with `MISSING = []`.

> Consumers **not yet migrated** (other agents): `app.mjs`, `site.mjs`, `site-arte.mjs`, `marca.mjs`, `logos.mjs`,
> `carrossel.mjs`, `carrossel-lam.mjs`, `email.mjs`, `anuncios.mjs`, `ajustes-css.mjs` still import the old names
> (list in §12). Update them to the names in this file.

---

## 1. `public/js/util.mjs` — exports old → new

| old | new | signature / behavior |
|---|---|---|
| `esc` | `esc` | `(s)` HTML escape (`& < > " '`). |
| `cap` | `cap` | `(s)` uppercase first char. |
| `semAcento` | `stripAccents` | `(s)` NFD, removes combining marks. |
| `clamp` | `clamp` | `(v, a, b)`. |
| `hexRgb` | `hexRgb` | `(hex)` → `[r,g,b]`. |
| `rgbHex` | `rgbHex` | `(r, g, b)` → `#rrggbb`. |
| `lum` | `lum` | `(hex)` relative luminance (0..1). |
| `contraste` | `contrast` | `(a, b)` contrast ratio. |
| `mix` | `mix` | `(a, b, t)` mix two hex colors. |
| `rgba` | `rgba` | `(hex, alpha)` → `rgba(r,g,b,a)`. |
| `sobre` | `pickReadable` | `(bg, ...candidates)` first candidate (then `#ffffff`, `#111111`) with contrast ≥ 4.5, else highest-contrast. |
| `escuro` | `isDark` | `(hex)` `lum < 0.22`. |
| `tokens` | `tokens` | `(palette)` — **now reads `palette.colors`** (was `palette.c`). Returns `{ bg, surf, ink, muted, pri, sec, acc, dark, onPri, onSec, onAcc, line, soft, soft2, deep, onDeep, priTxt, secTxt }`. |
| `preencher` | `fill` | `(template, values, emojiLevel = 2)`. Same blank syntax `{key}`; `{e1:…}`, `{e2:…}`, `{e3:…}` show only when `emojiLevel >= n`; missing keys → `''`; collapses spaces before punctuation. |
| `preco` | `price` | `(base, factor = 1, unit = '', currency = '')`. Non-number base returned as string/`''`. `currency === 'idr'` → `Rp<round(base*factor/1000)>.000<unit>`. Otherwise `$` with `en-US` formatting: `<100` → `max(1, round(v)) - 0.1` with 2 decimals; `<1000` → rounded to nearest 5; else nearest 50; then `+ unit`. Unchanged. |
| `slug` | `slug` | `(s)` stripAccents + lowercase + `&`→`and` + `[^a-z0-9]` removed. |
| `iniciais` | `initials` | `(name)` first letters of first two non-stopword words (stopwords now `a`, `an`, `the`, `of`, `and`, `&` — was PT `d[aeo]s?`, `e`); else first 2 chars, `'?'` fallback. |
| `caixa` | `casing` | `(name, mode)`. **Mode ids are the new `NAME_CASES` ids**: `'uppercase'` → upper, `'lowercase'` → lower, anything else (`'title_case'`) → capitalize each word. |
| `rnd` | `rnd` | `(seed)` → deterministic RNG `() => 0..1`. |
| `hoje` | `today` | `()` → `new Date()`. |

Notes:
- `tokens` callers that passed an ad-hoc object (e.g. `ajustes-css.mjs` used `tokensPaleta({ c: {...} })`) must now pass
  `tokens({ colors: {...} })`.
- No other util export exists. Full export list: `esc, cap, stripAccents, clamp, hexRgb, rgbHex, lum, contrast, mix, rgba,
  pickReadable, isDark, tokens, fill, price, slug, initials, casing, rnd, today`.

---

## 2. `public/js/contexto.mjs` — exports old → new

| old | new | signature / notes |
|---|---|---|
| `IDX` | `IDX` | `{ name: { [optionId]: option } }` index of library lists. **Keys renamed**, see §3. |
| `extrairNome` | `extractName` | `(text)` → last spoken name found after `called / named / namanya / bernama / nama <business-type>… / the name is`; `''` if none. |
| `extrairCidade` | `extractCity` | `(text)` → `{ name, region, area_code, preposition }` or `null`. |
| `resposta` | `answer` | `(R, qid)` → raw answer object or `undefined`; group resolved via `META[qid].group`. |
| `ranking` | `ranking` | `(answer)` → `[[optionId, p], …]` sorted desc. |
| `escolha` | `choice` | `(R, O, qid)` → override from `O` if present, else `a.choice`/argmax (choice), `a.score` (score), `a.noul` (yes/no). |
| `candidatas` | `candidates` | `(answer)` → up to 5 `[id, p]` entries: top + any ≥ 0.05 and ≥ 8% of top. |
| `sortear` | `draw` | `(R, currentO, seed = Math.random, locked = {})` → `{ O, changes }`. `changes` items `{ q, id, p, pos }`. Picks only `META[q].free` questions with an answer and not in `locked`; ensures ≥ 4 swaps. |
| `revalidar` | `revalidate` | `(R, O)` → subset of `O` whose ids are still in `candidates(answer(R,q))`. |
| `montar` | `build` | `({ R, O = {}, text = '', manualName = '', ai = {}, now = new Date() })` → `ctx` (§5). Option keys renamed: `texto`→`text`, `nomeManual`→`manualName`, `ia`→`ai`, `agora`→`now`; `R`, `O` kept. |
| `preencherLeg` | `fillCaption` | `(template, values, emojiLevel)` → resolves `{emoji}` inside caption templates then `fill()`. |
| — (new re-export) | `fill` | re-exported from `util.mjs` (`montar` used to import it privately). |
| local `_preencher`, `LEGENDAS_MODELO`, `montarEmail`, `montarAnuncios`, `secundarioDe`, `coerenciaAnos`, `melhorPar`, `PREHEADER`, `INTRO`, `VERBO_OBJ`, `corrigirNome`, `SOBRENOMES`, `slugPessoa`, `limparNome`, `porId`, `EMO`, `SEC_ORDEM`, `OFERTA_SECS` | removed/renamed | `CAPTION_TEMPLATES`, `buildEmail`, `buildAds`, `secondaryFor`, `coherentYears`, `bestPair`, `PREHEADERS`, `INTROS`, `VERB_BY_OBJECTIVE`, `fixName`, `SURNAMES`, `personSlug`, `cleanName`, `byId`, `ICON_EMOJI`, `SECTION_ORDER`, `OFFER_SECTIONS`. |

Full export list: `IDX, extractName, extractCity, answer, ranking, choice, candidates, draw, revalidate, build,
fillCaption, fill`.

`R` / `O` remain the two letter maps:
- `R` = raw Jev answers, keyed `R[group][qid]`, with **new group ids** (`understand, site, brand, carousels, email,
  ads`) and **new question ids** (see §4 and `TRANSLATION_CORE.md` §4). Answer objects unchanged:
  `{ type: 'choice', probabilities, choice? }`, `{ type: 'score', score, probabilities? }`, `{ type: 'noul', noul }`.
- `O` = chosen overrides, keyed by **new question ids** (e.g. `O.palette = 'dallas'`, `O.carousel1_format = 'offer'`);
  also accepts score values (`O.price = 3`). Values are option ids / numeric scores from the new library ids.
- `draw()` returns `{ O, changes }` (was `{ O, mudancas }`).

---

## 3. `IDX` keys old → new

| old key | new key | source list |
|---|---|---|
| `seg` | `segment` | `SEGMENTS` |
| `pers` | `personality` | `PERSONALITIES` |
| `pub` | `audience` | `AUDIENCES` |
| `obj` | `objective` | `OBJECTIVES` |
| `canal` | `channel` | `CHANNELS` |
| `ang` | `angle` | `ANGLES` |
| `hero` | `hero` | `HEROES` |
| `titulo` | `title` | `TITLES` |
| `cta` | `cta` | `CTAS` |
| `img` | `illustration` | `IMAGE_STYLES` |
| `btn` | `button` | `BUTTONS` |
| `cantos` | `corners` | `CORNERS` |
| `textura` | `texture` | `TEXTURES` |
| `paleta` | `palette` | `PALETTES` |
| `fonte` | `font` | `FONTS` |
| `forma` | `shape` | `SHAPES` |
| `disp` | `layout` | `LAYOUTS` |
| `caixa` | `nameCase` | `NAME_CASES` |
| `slogan` | `slogan` | `SLOGANS` |
| `fundo` | `background` | `BACKGROUNDS` |
| `item` | `item` | `ITEM_ROLES` |
| `leg` | `caption` | `CAPTIONS` |
| `ctaPost` | `postCta` | `POST_CTAS` |
| `oferta` | `offer` | `OFFERS` |
| `gancho` | `hook` | `HOOKS` |
| `estilo` | `logoStyle` | `LOGO_STYLES` |
| `carEstilo` | `carouselStyle` | `CAROUSEL_STYLES` |
| `emTipo` | `emailType` | `EMAIL_TYPES` |
| `assunto` | `subject` | `SUBJECTS` |
| `emCab` | `emailHeader` | `EMAIL_HEADERS` |
| `emHero` | `emailHero` | `EMAIL_HEROES` |
| `emCta` | `emailCta` | `EMAIL_CTAS` |
| `ass` | `signature` | `SIGNATURES` |
| `assBanner` | `signatureBanner` | `SIGNATURE_BANNERS` |
| `adConceito` | `adConcept` | `AD_CONCEPTS` |
| `adTitulo` | `adTitle` | `AD_TITLES` |
| `adEstilo` | `adStyle` | `AD_STYLES` |
| `adCta` | `adCta` | `AD_CTAS` |
| `adSelo` | `adSeal` | `AD_SEALS` |
| `adAnim` | `adAnimation` | `AD_ANIMATIONS` |

---

## 4. Question ids read by `contexto.mjs` (all via `META[q].group`)

Groups: `understand`, `site`, `brand`, `carousels`, `email`, `ads`.

- understand: `segment`, `personality`, `audience`, `objective`, `channel`, `price`, `maturity`, `difference`, `offer`,
  `emojis`
- site: `hero`, `title`, `cta`, `illustration`, `density`, `button`, `corners`, `texture`,
  `section_<SECTIONS id>` (`section_menu`, `section_services`, `section_plans`, `section_how_it_works`,
  `section_booking`, `section_delivery`, `section_testimonials`, `section_before_after`, `section_team`,
  `section_about`, `section_gallery`, `section_numbers`, `section_client_logos`, `section_faq`, `section_location`,
  `section_lead_capture`), `seal_<SEALS id>` (`seal_rating`, `seal_speed`, `seal_heritage`, `seal_guarantee`)
- brand: `palette`, `font_pair`, `icon`, `shape`, `layout`, `name_case`, `style`, `slogan`
- carousels: `carousel_style`; for `n` in 1..3: `carousel{n}_format`, `carousel{n}_hook`, `carousel{n}_angle`,
  `carousel{n}_background`, `carousel{n}_item`, `carousel{n}_caption`, `carousel{n}_cta`
- email: `email_type`, `email_subject`, `email_header`, `email_hero`, `email_cta`, `email_block_products`,
  `email_block_testimonial`, `email_block_steps`, `email_block_tip`, `email_block_numbers`, `email_block_deadline`,
  `signature_layout`, `signature_banner`, `signature_signer` (options `leader`, `front_desk`, `team`)
- ads: `ad_concept`, `ad_title`, `ad_style`, `ad_cta`, `ad_seal`, `ad_background`, `ad_animation`

`ai` object passed to `build()` uses the new `escritor.mjs` field ids: `title`, `subtitle`, `about`, `caption1`,
`caption2`, `caption3`, `subject`, `preheader`, `email`, `ad_headline`, `slogan`. Any present non-empty value overrides
the library text; missing → library text.

---

## 5. The `ctx` object returned by `build()` — complete schema

### 5.1 Top-level fields

| old key | new key | type / shape |
|---|---|---|
| `tem` | `has` | `{ understand, site, brand, carousels, email, ads }` booleans (raw group answered). Old: `{ entender, site, marca, posts, email, anuncios }`. |
| `segId` | `segmentId` | string, new `SEGMENTS` id (default `'other'`). |
| `pack` | `pack` | segment content pack after reveal + year coherence. See §6. |
| `nome` | `name` | string, final business name. |
| `origemNome` | `nameSource` | `'manual' \| 'speech' \| 'placeholder'` (old `'manual' \| 'fala' \| 'provisorio'`). |
| `nomeFala` | `spokenName` | string, name extracted from speech (`''` if none). |
| `cidade` | `city` | `{ name, region, area_code, preposition } \| null` (old `{ nome, uf, ddd, prep }`). |
| `emCidade` | `inCity` | string, `" in Jakarta"` or `''` (space-prefixed). Old `emCidade`. |
| `pers` | `personality` | `PERSONALITIES` entry `{ id, label, jev }`. |
| `pub` | `audience` | `AUDIENCES` entry `{ id, label, jev, for_whom }` (default `general`). |
| `obj` | `objective` | `OBJECTIVES` entry `{ id, label, jev }` (default `leads`). |
| `canal` | `channel` | `CHANNELS` entry `{ id, label, jev }` (default `whatsapp`). |
| `precoNivel` | `priceLevel` | int 0..4 (rounded, clamped). |
| `precoScore` | `priceScore` | number (raw, default 2). |
| `mat` | `maturityLevel` | int 0..4. |
| `matScore` | `maturityScore` | number (raw, default 2). |
| `ano` | `year` | int founding year (pack `year` or `now.getFullYear() - MATURITY_YEARS[maturityLevel]`). |
| `dif` | `difference` | angle id (default `'quality'`). |
| `fator` | `priceFactor` | number (`1` if pack has `currency`, else `PRICE_FACTOR[priceLevel]`). |
| `itens` | `items` | array of `{ index, name, desc, price, base }` (old `{ i, nome, desc, preco, base }`). `price` is formatted string; `base` raw number or `'price on request'`-style string. |
| `handle` | `handle` | string, `slug(name).slice(0, 24)` or `'yourbusiness'`. |
| `dominio` | `domain` | string, pack `website` or `<handle>.example`. |
| `telefone` | `phone` | string, pack `phone` or `(\<area_code\>) 555-0142`. Area code used only if ≥ 200 (Indonesian pack codes 21/22/31 fall back to 202, same as before). |
| `endereco` | `address` | string, pack `address` or `240 Palm Street[ · city, region]`. |
| `emojiNivel` | `emojiLevel` | int 0..3. |
| `oferta` | `offer` | chosen `OFFERS` entry `{ id, label, jev, short, sentence }` or `null` when id `'none'` (old `'nenhuma'`). |
| `icone` | `icon` | `ICONS` entry `{ id, label, jev, svg }` (default `ICON.star`); respects pack `hiddenIcons`. |
| `apoio` | `supportIcons` | array of up to 2 `ICONS` entries (2nd/3rd place of `icon` with p ≥ 0.02 and not hidden). |
| `emo` | `emoji` | string emoji for the icon (`ICON_EMOJI[icon.id] || '✨'`). |
| `base` | `base` | template-values object, §7. |
| `agora` | `now` | `Date`. |
| `ia` | `ai` | AI texts object passed in (keys in §4). |
| `marca` | `brand` | §5.2. |
| `site` | `site` | §5.3. |
| `carEstilo` | `carouselStyle` | `CAROUSEL_STYLES` entry `{ id, label, jev }`. |
| `posts` | `posts` | array of 3 post objects, §5.4. |
| `email` | `email` | §5.5. |
| `anuncios` | `ads` | §5.6. |

### 5.2 `ctx.brand` (old `ctx.marca`)

| old | new | value |
|---|---|---|
| `paleta` | `palette` | `PALETTES` entry `{ id, label, jev, colors: { bg, surf, ink, muted, pri, sec, acc } }`. |
| `cores` | `colors` | `tokens(palette)` → `{ bg, surf, ink, muted, pri, sec, acc, dark, onPri, onSec, onAcc, line, soft, soft2, deep, onDeep, priTxt, secTxt }`. |
| `fonte` | `font` | `FONTS` entry `{ id, label, jev, font }`. |
| `f` | `fontConfig` | the font config object (`font.display, font.display_weight, font.body, font.logo, font.logo_weight, font.tracking, font.letter_spacing, font.uppercase, font.name, font.embedded, font.italic?, font.script_logo?, font.typewriter?, font.mono?`). |
| `forma` | `shape` | `SHAPES` id (default `'circle'`; old `'circulo'`). |
| `disp` | `layout` | `LAYOUTS` id (default `'horizontal'`). |
| `caixa` | `nameCase` | `NAME_CASES` id (default `'title_case'`; old `'titulo'`). |
| `sloganLib` | `sloganLib` | library/default slogan text. |
| `estilo` | `style` | `LOGO_STYLES` id (default `'classic'`; old `'classico'`). |
| `fontesExtras` | `extraFonts` | array, `['dancing']` when `style === 'handwritten'` && `!font.font.script_logo`, else `[]`. |
| `slogan` | `slogan` | string, `ai.slogan || sloganLib`. |

### 5.3 `ctx.site` (old `ctx.site`)

| old | new | value |
|---|---|---|
| `hero` | `hero` | `HEROES` id (default `'split'`). |
| `titulo` | `title` | string, `ai.title || titleLib`. |
| `tituloLib` | `titleLib` | library title text. |
| `sub` | `subtitle` | string, `ai.subtitle || subtitleLib`. |
| `subLib` | `subtitleLib` | `"<pack.desc><inCity>. <Cap(angle)>."`. |
| `cta` | `cta` | `CTAS` entry `{ id, label, text, jev, icon }` (`icon` is a `UI` key: `whats`, `delivery`, `shopping_bag`, `calendar`, `doc`, `pin`, `insta`). |
| `dens` | `density` | number (default 2). |
| `teto` | `maxSections` | int, `Math.round(5 + density * 1.5)`. |
| `img` | `illustration` | `IMAGE_STYLES` id (default `'flat'`). |
| `btn` | `button` | `BUTTONS` id (default `'soft'`; old `'suave'`). |
| `cantos` | `corners` | `CORNERS` id (default `'soft'`; old `'suaves'`). |
| `textura` | `texture` | `TEXTURES` id (default `'none'`; old `'nenhuma'`). |
| `secoes` | `sections` | array of section ids in page order (`numbers, client_logos, <offer section>, delivery, booking, how_it_works, before_after, about, gallery, team, testimonials, faq, location, lead_capture` — always ≥ 4; the `'OFFER'` sentinel is resolved to the winning one of `menu`/`services`/`plans`). |
| `selos` | `seals` | array of up to 2 `SEALS` ids (`rating`, `speed`, `heritage`, `guarantee`). |
| `itensSec` | `itemsSection` | section id of the chosen offer section (`menu`/`services`/`plans`) or `undefined`. |
| `secundario` | `secondary` | string label of secondary button (`See the <items>`, `Our story`, `Learn more`). |
| `secundarioAlvo` | `secondaryTarget` | section id (`itemsSection`, `'about'`, or first section / `'hero'`). |
| `sobre` | `about` | string, `ai.about || aboutLib`. |
| `sobreLib` | `aboutLib` | `pack.about` with founding year substituted. |

### 5.4 `ctx.posts[]` (3 items)

| old | new | value |
|---|---|---|
| `n` | `number` | 1 \| 2 \| 3. |
| `papel` | `role` | `POST_ROLES` entry `{ number, id, label, jev, formats }` (`attract` / `sell` / `relate`). |
| `fmt` | `format` | `FORMATS[formatId]` entry `{ id, label, jev }`. |
| `gancho` | `hookOption` | `HOOKS` entry `{ id, role, text, label, jev, formats }` — the chosen cover option. |
| `hook` | `hook` | filled cover text string. |
| `ang` | `angle` | angle id (`ANGLES` id). |
| `angTxt` | `angleText` | string from `pack.ang[angle]`. |
| `bg` | `background` | `BACKGROUNDS` id (default `'solid'`). |
| `itemPapel` | `itemRole` | `ITEM_ROLES` entry `{ id, label, jev, index }` (`best_seller`, `premium`, `entry`, `new`). |
| `item` | `item` | one `ctx.items` entry `{ index, name, desc, price, base }`. |
| `leg` | `captionStyle` | `CAPTIONS` id (default `'short'`). |
| `legenda` | `caption` | filled caption string (`ai.caption{n}` override or library). |
| `legendaLib` | `captionLib` | library-filled caption. |
| `tags` | `tags` | string `#tag #city #handle`. |
| `cta` | `cta` | `POST_CTAS` entry `{ id, label, text, emoji, jev }` (was `{ id, label, text, jev, e }`). The caption already embeds `emoji + ' ' + text + '!'` when `emojiLevel >= 1`. |

Caption templates (`CAPTION_TEMPLATES`, keyed by `CAPTIONS` ids: `short, story, list, question, urgency, educational`)
use placeholders: `{Angle}`, `{angle}`, `{name}`, `{Angle2}`, `{Angle3}`, `{item0}`, `{item1}`, `{offer_sentence}`,
`{tip_title}`, `{tip}`, `{about1}`, `{cta}`, and `{e1:{emoji}}` / `{e2:{emoji}}` (resolved from `values.emoji` before
`fill`). `fillCaption` handles the `{emoji}` step; renderers only call `fillCaption(template, values, emojiLevel)` or
read `post.caption` directly.

### 5.5 `ctx.email` (old `ctx.email`)

| old | new | value |
|---|---|---|
| `tipo` | `type` | `EMAIL_TYPES` entry `{ id, label, jev }` (`welcome`, `newsletter`, `promotion`, `launch`, `reengagement`). |
| `assuntoOpcao` | `subjectOption` | `SUBJECTS` entry `{ id, text, label, types, jev }`. |
| `assunto` | `subject` | string, `ai.subject || subjectLib`. |
| `assuntoLib` | `subjectLib` | library-filled subject. |
| `preheader` | `preheader` | string, `ai.preheader || preheaderLib`. |
| `preheaderLib` | `preheaderLib` | filled preheader. |
| `intro` | `intro` | string, `ai.email || introLib`. |
| `introLib` | `introLib` | filled intro. |
| `cabecalho` | `header` | `EMAIL_HEADERS` id (default `'band'`; old `'faixa'`). |
| `hero` | `hero` | `EMAIL_HEROES` id (default `'illustration'`; old `'ilustracao'`). |
| `cta` | `cta` | `EMAIL_CTAS` entry `{ id, label, jev, text }` with `text` replaced by the filled label. |
| `blocos` | `blocks` | array of `EMAIL_BLOCKS` ids (`products, testimonial, steps, tip, numbers, deadline`), sorted by probability; `deadline` only with an offer. |
| `remetente` | `sender` | `{ name, email }` → `{ name: ctx.name, email: 'contact@<domain>' }`. |
| `ass` | `signature` | `{ layout, banner, signerId, name, role, email }` — see below. |

`email.signature` (old `ass`): `layout` = `SIGNATURES` id (default `'classic'`); `banner` = `SIGNATURE_BANNERS` id
(default `'none'`); `signerId` (was `pessoaId`) = `'leader' | 'front_desk' | 'team'`; `name` (was `nome`), `role`
(was `cargo`), `email`. Team signer → name `Team <name>`, role `cap(pack.cat)`, email `contact@<domain>`; otherwise
first name + deterministic English surname from `SURNAMES` (or pack's full name if it has a space) and
`<firstname>@<domain>`.

Email template placeholders (internal to `contexto`, filled with `fill()`): `{verb}`, `{month}`, `{Month}`,
`{Offer_sentence}`, `{offer_sentence_or}`, `{from_brand}`, `{Item3_desc}`, `{item3}` plus all `base` keys.

### 5.6 `ctx.ads` (old `ctx.anuncios`)

| old | new | value |
|---|---|---|
| `conceito` | `concept` | `AD_CONCEPTS` entry `{ id, label, jev }`. |
| `tituloOpcao` | `titleOption` | `AD_TITLES` entry `{ id, text, label, concepts, jev }`. |
| `titulo` | `title` | string, `ai.ad_headline || titleLib`. |
| `tituloLib` | `titleLib` | library-filled title (with `..` → `.` cleanup). |
| `estilo` | `style` | `AD_STYLES` id (default `'product'`; old `'produto'`). |
| `cta` | `cta` | `AD_CTAS` entry `{ id, label, jev, text }` with `text` replaced by the filled label. |
| `selo` | `seal` | `AD_SEALS` id (default `'none'`; old `'nenhum'`). |
| `fundo` | `background` | `BACKGROUNDS` id (default `'solid'`; old `'solido'`). |
| `anim` | `animation` | `AD_ANIMATIONS` id (default `'sequence'`; old `'sequencia'`). |
| `item` | `item` | one `ctx.items` entry; `items[3]` when concept is `'new'` or title contains `{item3}`, else `items[0]`. |

---

## 6. `ctx.pack` — segment pack fields read by `contexto` (old → new)

| old | new | notes |
|---|---|---|
| `nomes` | `names` | string[] (first used as placeholder name). |
| `produto` | `product` | string. |
| `publico` | `audience` | string (generic audience noun). |
| `itensTitulo` | `itemsTitle` | string (e.g. `Menu`). |
| `unid` | `unit` | string suffix after price. |
| `itens` | `items` | `[name, desc, priceNumberOrString]` tuples. |
| `ang` | `ang` | `{ quality, speed, price, experience, exclusivity, convenience, trust, results, community }`. |
| `numeros`/`nums` | `stats` | `[value, label]` tuples (first one drives `{num_sales}` / `{num_reviews}` via `stats[0][0]` / `[0][1]`). |
| `sobre` | `about` | string (year coerced to `ctx.year`). |
| `equipe` | `team` | `[name, role]` tuples (index 0 = leader, index 1 = front desk). |
| `antesDepois` | `beforeAfter` | `[before, after]`. |
| `dica` | `tip` | `[title, text]`. |
| `bastidores` | `behindTheScenes` | string. |
| `oferta` | `offer` | string (pack-level offer blurb; unrelated to `ctx.offer`). |
| `horario` | `hours` | string. |
| `moeda` | `currency` | optional; `'idr'` triggers `Rp` formatting and disables price scaling. |
| `ano` | `year` | optional fixed founding year (Dallas). |
| `tel` | `phone` | optional fixed phone. |
| `end` | `address` | optional fixed address. |
| `site` | `website` | optional fixed domain. |
| `semIcones` | `hiddenIcons` | optional icon ids held back until reveal. |
| `segurar` | `hold` | optional `{ [questionId]: [optionId,…] }` held back until reveal (keys are new question ids: `palette`, `font_pair`, `title`, `slogan`). |
| `revelar.nome` | `reveal.name` | RegExp tested against `name`. |
| `revelar.dados` | `reveal.data` | partial pack merged over the base when revealed. |
| `label`, `g`, `cat`, `desc` | unchanged | `cat`/`desc`/`label` used by sitio/copy. |
| `testimonials`, `faq`, `steps` | unchanged | arrays of `[a, b]` tuples. |

`segmentos.mjs` exports `PACKS` (keyed by new segment ids, 34 entries, fallback `other`) and `MISSING` (`[]`).

---

## 7. `base` template-values object (and `fill` / placeholder contract)

Second `fill()` and `tokens()` use the new placeholder names from the library. Keys of `ctx.base` (values keys
available to every library text and caption template) — old key → new key:

| old | new | value |
|---|---|---|
| `nome` | `name` | business name |
| `cat` | `category` | `pack.cat` (lowercase category phrase) |
| `Cat` | `Category` | `cap(pack.cat)` |
| `desc` | `description` | `pack.desc` |
| `produto` | `product` | `pack.product` |
| `Produto` | `Product` | `cap(pack.product)` |
| `em_cidade` | `in_city` | `ctx.inCity` (e.g. `" in Jakarta"` or `""`) |
| `cidade` | `city` | city name or `''` |
| `para_publico` | `for_audience` | `audience.for_whom` |
| `publico` | `audience` | `pack.audience` |
| `oferta_curta` | `short_offer` | `offer.short` or `''` |
| `oferta_frase` | `offer_sentence` | `offer.sentence` or `''` |
| `mes` | `month` | `MONTHS[now.getMonth()]` (lowercase) |
| `dica_t` | `tip_title` | `pack.tip[0]` |
| `dica` | `tip` | `pack.tip[1]` |
| `item0`, `item1`, `item3` | unchanged | `pack.items[0/1/3][0]` |
| `preco0` | `price0` | `items[0].price` (formatted) |
| `Ang` | `Angle` | `cap(pack.ang[difference])` |
| `ang` | `angle` | `pack.ang[difference]` |
| `itensTitulo` | `items_title` | `pack.itemsTitle` |
| `itens_lower` | `items_lower` | `itemsTitle.toLowerCase()` |
| `num_v` | `num_sales` | `pack.stats[0][0]` |
| `num_r` | `num_reviews` | `pack.stats[0][1]` |
| `horario` | `hours` | `pack.hours` |
| `dominio` | `domain` | `ctx.domain` |
| `emo` | `emoji` | emoji char for the icon |
| `a_cat` | `the_category` | `'the ' + pack.cat` |
| `sua_cat` | `your_category` | `'your ' + pack.cat` |

Post values (`fill` for `hook`, `fillCaption` for captions) add: `item`, `item_description` (was `item_desc`),
`price` (was `preco`), `angle` (overridden), `Angle` (overridden), `Angle2`, `Angle3`, `about1` (was `sobre1`),
`cta`.

Email/add values add: `verb`, `Offer_sentence`, `offer_sentence_or`, `from_brand`, `Month`, `Item3_desc`, `item3`,
and `slogan` (ads).

Library placeholders now consumed by `fill()` (from `biblioteca.mjs`): `{name}`, `{in_city}`, `{product}`, `{angle}`,
`{Angle}`, `{for_audience}`, `{short_offer}`, `{item}`, `{item0}`, `{item3}`, `{price}`, `{price0}`, `{items_lower}`,
`{month}`, `{num_sales}`, `{num_reviews}`, `{tip_title}`, `{slogan}`, `{Category}`, `{e1:…}`/`{e2:…}`/`{e3:…}`.

---

## 8. `public/js/voz.mjs` — exports old → new

| old | new | notes |
|---|---|---|
| `SR` | `SR` | `window.SpeechRecognition \|\| window.webkitSpeechRecognition` (or `null`). |
| `mensagemErro` | `errorMessage` | `(code)` → English message for `'not-allowed'`, `'service-not-allowed'`, `'audio-capture'`, `'network'`, `'language-not-supported'`, fallback. |
| `criarMicrofone` | `createMicrophone` | `({ onText, onState, onLevel })` (old `onTexto, onEstado, onNivel`) → `{ start, stop, get isOn }` (old `{ ligar, desligar, get ligado }`). `onText(finalText, partialText)`, `onLevel(0..1)`. |
| `simularFala` | `simulateSpeech` | `(text, { onText, onLevel, onEnd, speed = 1 })` (old `velocidade`) → `{ stop, pause, resume, get active }` (old `{ parar, pausar, continuar, get ativo }`). |

State strings passed to `onState`: `'listening'` (old `'ouvindo'`), `'stopped'` (old `'parado'`, message `null` when
silent or `"Microphone's off."`), `'error'` (old `'erro'`, with `message`). Return value of `start()`: `true` started,
`false` failed; calling `start()` while on stops it (same toggle as before).

Notes:
- `rec.lang` is still `'id-ID'` (the Indonesian sample speeches and recognition quirks in `contexto`/`voz` rely on it).
  Change to `'en-US'` in this one place if the page agent decides English-only recognition; nothing else in this
  module hardcodes a language.
- No DOM selectors. Uses `window`, `navigator.mediaDevices.getUserMedia`, `AudioContext`/`webkitAudioContext`,
  `requestAnimationFrame`, `window.isSecureContext`.

---

## 9. `public/js/efeitos.mjs` — exports old → new

| old | new | notes |
|---|---|---|
| `disparar` | `burst` | `(origin, targets, colors = ['#a78bfa','#22d3ee','#f472b6','#fbbf24','#34d399'])`. Appends an SVG `<svg class="fx" aria-hidden="true">` to `document.body`, draws trails + comet circles from `origin` element to each target element. No return value. Respects `prefers-reduced-motion`. |
| `acender` | `lightUp` | `(el, className = 'received')` — toggles the class to restart the CSS animation; auto-removes after 1300 ms. Timer stored on `el._litT` (was `_acesoT`). |
| `rolar` | `rollTo` | `(el, to, { ms = 520, format = (v) => String(Math.round(v)) } = {})` (was option key `fmt`). Animates the number in `el.textContent` from `el.dataset.v` (kept in sync) to `to`. |

### DOM classes / attributes touched (page/CSS agent must match)

| old | new | where |
|---|---|---|
| `fx` (class on `<svg>`) | `fx` (unchanged) | `efeitos.mjs` layer, `public/style.css` |
| `fx-rastro` (class on `<path>`) | `fx-trail` | overlay SVG trail, CSS |
| `fx-cometa` (class on `<circle>`) | `fx-comet` | overlay SVG comet dot, CSS |
| `recebeu` (class added by `acender`) | `received` | panel highlight animation, CSS (`.recebeu` → `.received`); default class name in `lightUp(el)` |
| `data-v` attribute | `data-v` (unchanged) | counter elements read/written by `rollTo` |
| `aria-hidden="true"` | unchanged | overlay SVG |

`voz.mjs` references no DOM ids/classes.

---

## 10. Renderer/app helper calls (quick reference)

From `util.mjs`: `esc`, `cap`, `stripAccents`, `clamp`, `hexRgb`, `rgbHex`, `lum`, `contrast`, `mix`, `rgba`,
`pickReadable`, `isDark`, `tokens`, `fill`, `price`, `slug`, `initials`, `casing`, `rnd`, `today`.

From `contexto.mjs`: `build`, `draw`, `revalidate`, `answer`, `ranking`, `choice`, `candidates`, `extractName`,
`extractCity`, `IDX`, `fill`, `fillCaption`.

From `voz.mjs`: `SR`, `errorMessage`, `createMicrophone`, `simulateSpeech`.

From `efeitos.mjs`: `burst`, `lightUp`, `rollTo`.

---

## 11. Naming / behavior decisions (read before migrating consumers)

1. `pickReadable` replaced `sobre`; `isDark` replaced `escuro`; `casing` replaced `caixa`; `fill` replaced `preencher`;
   `price` replaced `preco`; `initials` replaced `iniciais`; `stripAccents` replaced `semAcento`; `today` replaced
   `hoje`; `contrast` replaced `contraste`.
2. `tokens(palette)` now reads `palette.colors` (`PALETTES[n].colors`) — pass the palette entry, or
   `{ colors: {...} }` for ad-hoc palettes.
3. `casing(name, mode)` takes new `NAME_CASES` ids: `'uppercase'`, `'title_case'`, `'lowercase'` (no PT `'alta'`,
   `'titulo'`, `'baixa'`).
4. `build()` options: `{ R, O = {}, text = '', manualName = '', ai = {}, now = new Date() }`; returned `ctx` uses the
   English schema in §5. `R` and `O` keep those letters; `R` keys are **new** group ids and question ids; `O` keys are
   **new** question ids.
5. Default / sentinel literal ids updated everywhere inside `contexto`: `'other'`, `'quality'`, `'general'`,
   `'leads'`, `'whatsapp'`, `'none'`, `'star'`, `'title_case'`, `'classic'`, `'handwritten'`, `'circle'`,
   `'horizontal'`, `'flat'`, `'soft'`, `'none'` (texture), `'solid'`, `'short'`, `'band'`, `'illustration'`,
   `'deadline'`, `'classic'` (email header default `'band'`), `'product'`, `'sequence'`, `'new'`, `'leader'`,
   `'front_desk'`, `'team'`.
6. `nameSource` values are now `'manual' | 'speech' | 'placeholder'`.
7. Fallback team surnames (`SURNAMES`) are an English pool (`Bennett, Carter, Dawson, Hayes, Miller, Reed, Sullivan,
   Turner`); only affects signers whose pack name is a single word. Length-based index formula unchanged.
8. Name/city extraction keeps the same regex/algorithm. Portuguese-only stopwords and Portuguese name triggers
   (`se chama`, `chamado`, `batizado`, `o nome é`) were dropped; English and Indonesian triggers/stopwords are kept
   (Indonesian samples + `id-ID` recognition + `fixName` for "Dallas"/"dalam" still work). `LINKERS` (`of, &, and, de,
   la, del, van, von`) are allowed inside names. City search still requires whole-word match and prefers the last
   mention (`extractCity` returns `{ name, region, area_code, preposition }`).
9. City phone fallback still only uses `area_code >= 200` (so Indonesian city codes fall back to 202), matching the
   old behavior exactly.
10. Phone/address/domain/year/currency/reveal/hold/hiddenIcons read from the translated pack keys in §6.
11. Caption templates are keyed by new `CAPTIONS` ids (`short, story, list, question, urgency, educational`), and
    dynamic emoji is written `{e1:{emoji}}` / `{e2:{emoji}}` resolved by `fillCaption` before `fill`.
12. `price()` keeps the `$` en-US formatting and the `idr` → `Rp…000` branch unchanged; "price on request"-type
    strings pass through unchanged.
13. `efeitos.mjs` still adds SVG classes `fx`, `fx-trail`, `fx-comet` and the `received` highlight class; CSS in
    `public/style.css` must be updated to those names.
14. `voz.mjs` keeps `rec.lang = 'id-ID'` (behavior identical). Its UI strings are English and `"Simular speech"` was
    fixed to `"Simulate speech"`.

---

## 12. Consumer import migration checklist

Old imports → new (files edited by other agents):

| file | old | new |
|---|---|---|
| `ajustes-css.mjs` | `{ mix, contraste, lum, rgba, hexRgb, rgbHex, tokens as tokensPaleta }` | `{ mix, contrast, lum, rgba, hexRgb, rgbHex, tokens as paletteTokens }`; calls `paletteTokens({ colors: {...} })` |
| `anuncios.mjs` | `{ esc, mix, rgba, contraste, sobre, lum, hexRgb, iniciais, rnd, cap }` | `{ esc, mix, rgba, contrast, pickReadable, lum, hexRgb, initials, rnd, cap }` |
| `arte.mjs` | `{ rnd, rgba, mix }` | unchanged |
| `carrossel-lam.mjs` | `{ esc, cap, contraste, mix, rgba, rnd, hexRgb, lum }` | `{ esc, cap, contrast, mix, rgba, rnd, hexRgb, lum }` |
| `carrossel.mjs` | `{ esc, cap }` | unchanged |
| `email.mjs` | `{ esc, cap, mix, contraste, sobre, iniciais, rnd, clamp, lum, caixa as aplicarCaixa }` | `{ esc, cap, mix, contrast, pickReadable, initials, rnd, clamp, lum, casing }` |
| `logos.mjs` | `{ esc, caixa as aplicarCaixa, iniciais, mix, contraste }` | `{ esc, casing, initials, mix, contrast }` |
| `marca.mjs` | `{ esc, caixa as aplicarCaixa, iniciais, contraste }` | `{ esc, casing, initials, contrast }` |
| `site.mjs` | `{ esc, cap, mix, contraste, rgba, lum, caixa as aplicarCaixa, semAcento }` | `{ esc, cap, mix, contrast, rgba, lum, casing, stripAccents }` |
| `site-arte.mjs` | `{ rgba, mix, rnd, esc }` | unchanged |
| `app.mjs` | `{ montar, sortear, revalidar, resposta, ranking, escolha }` from `contexto` | `{ build, draw, revalidate, answer, ranking, choice }`; `build({ R, O, text, manualName, ai, now })` |
| `app.mjs` | `{ criarMicrofone, simularFala, SR }` from `voz` | `{ createMicrophone, simulateSpeech, SR }`; `micro.start()/stop()/isOn`; `onText/onState/onLevel`; states `'listening'/'stopped'/'error'`; `sim.stop()/pause()/resume()/active` |
| `app.mjs` | `{ disparar, acender, rolar }` from `efeitos` | `{ burst, lightUp, rollTo }`; `rollTo(el, to, { ms, format })` |
| `app.mjs` | `{ esc, cap, sobre as corSobre }` from `util` | `{ esc, cap, pickReadable }` |
