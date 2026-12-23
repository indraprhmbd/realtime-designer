# Documentation Index & Handover

Snapshot: 2026-12-23. No Git repo; all edits are direct filesystem changes.

Project goal: translate all of `D:\Projects\realtime-designer` to pure English — identifiers, comments, strings,
schemas, CSS classes, UI, filenames, and docs — while preserving behavior and cross-layer contracts. Existing stored
data may break; no migration is needed. Keep Indonesian sample market/content and `rec.lang = 'id-ID'`; UI text must be
English.

This file is the entry point for the documentation folder and a short handover. The full continuation brief, canonical
contracts, API notes, and ordered task list live in `TRANSLATION_HANDOFF.md`.

## File index

| File | Purpose |
| --- | --- |
| `README-docs.md` | This index and handover summary. Read first. |
| `TRANSLATION_HANDOFF.md` | Detailed current state, canonical renderer/ctx contracts, API constraints, ordered next steps, verification checklist, backups and gotchas. |
| `TRANSLATION_CORE.md` | Core library mapping: old → new option IDs, labels, icon keys, question/segment/group mappings already applied to `public/lib/*.mjs`. |
| `TRANSLATION_CONTEXT.md` | `util` / `context` / `voice` / `effects` contracts, canonical `ctx` schema, renderer import migration, canonical renderer exports. |
| `TRANSLATION_SERVER.md` | Server HTTP/SSE/JSON contract after translating `server.mjs` and `lib/*.mjs`; routes, events, `snake_case` payloads. |
| `TRANSLATION_CLASS_MAP.json` | 320-entry old → new `car-*` CSS class token map. Apply in lockstep to `carousel-slide.mjs`, `carousel.mjs`, `public/css/carousel.css`, `adjustments-css.mjs`, and HTML/app references. |

Backups outside the repo (Windows temp):
- Original tree: `C:\Users\Lenovo\AppData\Local\Temp\opencode\realtime-designer-backup`
- Pre-bulk checkpoint: `...\realtime-designer-checkpoint`
- Pre-continuation checkpoint: `...\realtime-designer-checkpoint2`

Useful scanner/inventory helpers in `...\Temp\opencode`: `pt-find.mjs`, `pt-strings.mjs`, `css-classes.txt`,
`app-renderer-refs.txt`, `car-tokens.txt`.

## Reading order for a continuing agent

1. `README-docs.md` (this file)
2. `TRANSLATION_HANDOFF.md`
3. `TRANSLATION_CONTEXT.md` (canonical `ctx` schema, renderer exports, import migration)
4. `TRANSLATION_CORE.md` (option IDs/labels/icons)
5. `TRANSLATION_SERVER.md` (only if touching server/API docs)
6. `TRANSLATION_CLASS_MAP.json` before touching carousel renderer/CSS classes

Workspace conventions: plain ESM, no dependencies, no TypeScript, no build. There are no tests/linter/build step.
Verify with `node --check`, synthetic Node smoke tests of `context.build` + renderers, server boot/curl, and scanners.
`lib/` and `server.mjs` are server-side; `public/lib/` is imported by both server and browser, so keep it browser-safe
(no `node:` imports).

## Current status (short)

Completed and syntax/runtime-checked:
- `public/lib/*.mjs` fully translated/English-consistent (34 packs, `MISSING = []`).
- `server.mjs`, `lib/kit.mjs`, `lib/jev-key.mjs`, `lib/llm.mjs` translated and imports migrated.
- Frontend foundation: `public/js/app.mjs`, `public/index.html`, `public/style.css`, `util.mjs`, `context.mjs`,
  `voice.mjs`, `effects.mjs`, `art.mjs`, `brand.mjs`, `logos.mjs`, `site-art.mjs`.
- `public/js/site.mjs` fully rewritten to canonical `ctx`; exports `CSS_BASE`, `blocks`, `bodyClasses`, `cssVars`,
  `document` (`siteDocument` in app); verified all heroes/sections/offers.
- `public/js/adjustments-css.mjs` overwritten with English API/exports; site selectors mapped to translated classes.
- `public/js/carousel.mjs` rewritten to English canonical schema/exports and English `car-*` classes; `svgIcon` call fixed.
- Filename renames applied and refs updated: `adjustments-css.mjs`, `ads.mjs`, `art.mjs`, `carousel-slide.mjs`,
  `carousel.mjs`, `context.mjs`, `effects.mjs`, `brand.mjs`, `site-art.mjs`, `voice.mjs`; `public/lib` renamed to
  `adjustments.mjs`, `library.mjs`, `writer.mjs`, `icons.mjs`, `questions.mjs`, `segments.mjs`; CSS renamed to
  `ads.css`/`carousel.css`; data `examples.json`; font `LICENSES.txt`.

In progress / broken:
- **`public/js/carousel-slide.mjs`** — 64.5 KB / 912 lines, partially migrated. A prior blind replacement corrupted
  identifiers (`trackingim`, `bottomody`, `topracking`, `toprackingacking`, `bottomottom`, `topop`, `indexcon`,
  `indextems`, `indexnCity`, `angleleText`, `P.itemRole`). Many PT identifiers/strings and old class tokens remain.
  Required exports `NL, ANG, slide, prepare, refit, clearMeasures` are missing (`slide`/`prepare` still old names).
  **Rewrite cleanly; do not continue blind string replacement.**
- `public/js/email.mjs` and `public/js/ads.mjs` — still old PT schema/classes/imports/exports; rewrite.
- `public/css/carousel.css`, `email.css`, `ads.css` — original PT comments/classes; translate/reconcile with renderers.
- `adjustments-css.mjs` — carousel/email/ads selectors and some PT remnants/comments still pending.
- `ui/**`, `README.md`, `AGENTS.md`, config/Docker files, `public/jev-key.js`, font license docs still pending.

## Immediate next steps

1. Rewrite `public/js/carousel-slide.mjs` cleanly for canonical `ctx` schema, English identifiers/strings/classes, and
   required exports. Keep `data-fit` field order `[value,W,H,max,min,upper,lineHeight,tracking,weight,family]` — index 8
   is weight and index 9 is family because `carousel.mjs` `refitWhenLoaded` depends on it. Use `data-field="hook${P.number}"`
   and caption fields expected by `app.mjs`.
2. Apply `TRANSLATION_CLASS_MAP.json` to `public/css/carousel.css` and remaining carousel selectors in
   `adjustments-css.mjs`; audit dynamic tokens (`car-h-${type}`, `car-cx-${type}`, `car-e-${style}`, `car-tt-${variant}`,
   `car-ad-*`, `car-ped-*`, `car-rab-*`, `car-est-*`). Translate CSS comments; run syntax + synthetic carousel smoke test.
3. Rewrite `public/js/email.mjs` (`emailPanelHTML`, `expandedEmailHTML`, `exportableEmail`, `exportableSignature`,
   `activateEmail`), reconcile `email.css` + email adjustment selectors.
4. Rewrite `public/js/ads.mjs` (`adsPanelHTML`, `expandedAdsHTML`, `exportableAds`, `activateAds`), reconcile `ads.css` +
   ads adjustment selectors.
5. Clean remaining PT/old names in `adjustments-css.mjs`; verify all adjustment pieces (`site/carousels/email/ads`).
6. Translate/consolidate `ui/**` (diagrams vs diagramas, jev-calls vs jev-chamadas; canonical English files), update refs.
7. Translate/audit docs/config: `README.md`, `AGENTS.md`, `package.json`, Docker files, `.dockerignore`,
   `public/jev-key.js`, font license docs; align stale `?exemplo=` docs with English query names in app/server and
   `data/examples.json`: `burger|commands|clinic|pet|b2b|english|pizza_a|pizza_b` plus `change_mind` (verify app/server).
8. Decide whether to retain or remove `docs/TRANSLATION_*.md`, `docs/README-docs.md`, and `docs/TRANSLATION_CLASS_MAP.json`
   at the end. Run final verification (see `TRANSLATION_HANDOFF.md`).

## Critical reminders

- Adjustment helpers and exports are canonical English (`resolveAdjustments`, `backgroundFrom`, `smoothGradient`,
  `samples`, `gradient`, `valueFor`, `textColorFor`, `adjustmentStyles`, `adjustmentsCSS`). Adjustment piece strings are
  `'site' | 'carousels' | 'email' | 'ads'`; old `'posts'` is silently ignored.
- `svgIcon` signature: `svgIcon(body, { size=24, stroke='currentColor', width=1.8, fill='none', cls='', extra='' } = {})`.
  Pass raw SVG body: `svgIcon(UI[name] || ICON[name]?.svg || name, { size, width, cls })`. The option is `width`, not `sw`.
- Site classes locked in translated `site.mjs`: `.btn`, `.btn-outline`, `.btn-gradient`, `.btn-shadow_block`,
  `.btn.ghost`, `.arrow`, `.text`, `.story`, `.plan-price`; legacy CSS vars `--grade`, `--numCor`, `--cine`, `--priCine`
  retained intentionally.
- `site.mjs`: `MASK` must remain declared before `CSS_BASE`.
- `ctx.brand.fontConfig` keys are `display`, `display_weight`, `body`, `logo`, `logo_weight`, `tracking`, `letter_spacing`,
  `uppercase`, `name`, `embedded`, optional `script_logo`, `italic`, `mono`, `typewriter`.
- Full option ID list, `ctx` schema, renderer contracts, and `app.mjs` hooks are in `TRANSLATION_HANDOFF.md`.
- Earlier subagents failed due provider quota; only delegate if quota is available.
