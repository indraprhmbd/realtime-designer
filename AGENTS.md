# Realtime Designer — agent notes

Voice-driven design generator. The user talks about their business; at every speech pause the transcript goes to the
server, which fires **6 parallel Jev calls** (89 typed questions total). Each answer group returns over SSE and its
panel redraws immediately. Jev never writes copy: it only picks among options defined in `public/lib/`. The app fills in
the words, so the outputs are deterministic and free of hallucinated prices/addresses.

Artifacts: website (single HTML download), brand identity (logo, palette, fonts), 3 Instagram carousels (6 slides each),
marketing email + signature, display ads kit (6 standard sizes).

## Run

```bash
npm start          # node server.mjs, no dependencies, Node 22+
```

- Serves on `PORT` (default 4330) / `HOST` (default 127.0.0.1).
- Jev key: pasted on the page, stored in `.secrets/jev_key` (or `JEV_KEY` env, or `/data/jev_key` in Docker).
- `docker compose up -d --build` for VPS; `DATA_DIR` defaults to `data-runtime/` (`/data` in Docker).
- Microphone requires HTTPS or localhost; typing always works.
- Sample speeches: `/?exemplo=burger|virada|comandos|clinica|pet|b2b|ingles|pizzaA|pizzaB` (see `data/examples.json`).
  (`exemplo` = example, `virada` = change of mind, `comandos` = voice commands.)

There are no tests, no linter, no build step. Verification is manual in the browser.

## Layout

```
server.mjs             all routes: config, decide (6 parallel Jev calls streamed by SSE), sentence router,
                       edit command, projects/versions, local AI. ~280 lines, top-level.
lib/kit.mjs            hand-rolled HTTP framework: createApp, routing, static files, SSE, rate limit,
                       Jev call (retries, answer cache, daily USD cap, optional APP_PASSWORD basic auth)
lib/jev-key.mjs        key store + /api/jev-key route
lib/llm.mjs            optional local OpenAI-compatible model client (queue of 1, streaming)
public/lib/            THE DECISION SPACE — everything Jev chooses from
  questions.mjs        (questions) builds 89 questions in 6 groups + META + command routing
  library.mjs       (library) every option: palettes, fonts, heroes, CTAs, hooks, email types, ad concepts…
  icons.mjs           (icons) SVG icon set
  segments.mjs        (segments) merges seg-base/seg-a/seg-b/seg-c/seg-dallas into copy bundles per segment
  seg-*.mjs            per-segment copy packs (names, products, prices, about text, addresses)
  adjustments.mjs          (adjustments) free-form style commands → structured style edits (background, uppercase, size…)
  writer.mjs         (writer) prompt + tolerant parser for the optional local model ("HEADLINE: …" lines)
public/js/             THE PAGE
  app.mjs              orchestrator: speech segments, debounce, SSE consumption, panels, commands, versions
  context.mjs         (context) answers (R) + choices (O) → render context (name, city, pack, palette, prices…)
  site.mjs / site-art.mjs       website renderer and illustrations
  brand.mjs / logos.mjs          (brand) logo and brand rendering (SVG)
  carousel.mjs / carousel-slide.mjs / email.mjs / ads.mjs   piece renderers, exportable HTML
                       (carousel / carousel-slide / ads)
  adjustments-css.mjs      turns style edits into CSS overrides, contrast-aware
  voice.mjs              (voice) Web Speech API microphone + simulated speech
  effects.mjs, util.mjs  (effects, utils)
public/index.html      shell + SVG icon sprite
public/style.css       app chrome (the generated pieces have their own CSS)
public/css/            carousel.css, email.css, ads.css
public/fonts/          20 brand font families, self-hosted (SIL OFL, see LICENSES.txt = licenses)
ui/                    shared Jev UI served under /_jev/: topbar, "See what Jev sees" inspector, architecture diagram
```

## Key concepts

- **Two-phase per pause.** `POST /api/decidir` (decide) → 6 concurrent `jev()` calls, one SSE stream. Events: `grupo`
  (group answers), `rota` (route), `falha` (failure), `fim` (end). A new pause supersedes the previous request
  (`seq` + client abort).
- **R vs O.** `S.R` = raw Jev answers per group; `S.O` = the choice actually rendered (usually argmax, or a draw from
  "Another version"). `S.T` = locked choices from voice commands. Effective choices: `{...S.O, ...S.T}`.
- **Literal extraction is the only non-Jev text.** Name and city come from the transcript via regex in
  `public/js/context.mjs` (`extrairNome` = extract name, `extrairCidade` = extract city); everything else is template
  text from `seg-*.mjs`.
- **Commands.** With something already built, each finished sentence is routed (`ROTA` = route) into a `tipo` (type) ×
  `alvo` (target). `tipo` is `descrever_negocio` (describe business), `comando_de_edicao` (edit command), `desfazer`
  (undo), `fixar` (lock) or `outra` (other). Editing commands re-ask only that piece's questions plus `aj_*` style
  questions in **one** Jev call (`POST /api/comando`); the response carries `modo` (mode: `biblioteca` = library,
  `ajuste` = adjustment only, `ambos` = both, `nenhum` = none) and `ajustes` (style edits). Commands win over later
  descriptions and stay locked until unlocked.
- **Style edits** (`ajustes`) are a CSS layer applied on top of pieces (`adjustments-css.mjs`), ordered, last wins,
  contrast-corrected. Probabilities below `LIMIAR` (threshold 0.5) / `LIMIAR_MODO` (mode threshold 0.6) are ignored.
- **Versions.** Each state is a "recipe" (`receita`: decisions + locks + texts) POSTed to
  `/api/projetos/:id/versoes`, max 300 per project, 200 projects, pruned by mtime. Logo thumbnails are sanitized SVG
  only (no script, `foreignObject`, event attributes, external href).
- **Cache/economy.** Jev answers are cached by SHA-1 of the payload, but only for sample speeches (simulated), and only
  after an hourly per-IP live quota (`SIM_LIVE_PER_IP_HOUR`, default 120). Mic/typed speech is always live.
  `DAILY_USD` (default 2) hard-stops Jev calls for the day.

## Conventions

- Plain ESM, no dependencies, no TypeScript, no build. Node 22 (`fetch`, `AbortSignal.timeout`).
- **Code comments and internal names are Portuguese; every user-visible string is English.** Comments explain *why*,
  often in a full sentence, not *what*.
- `lib/` and `server.mjs` are server-side; `public/lib/` is imported by **both** server and browser, so it must stay
  browser-safe (no `node:` imports).
- `createApp` handlers receive `{ req, res, url, params, query, ip, body, jev, sse }`; return a JSON object, or
  `undefined` after writing to `res`/SSE yourself. Throw `HttpError(status, message, code)`.
- Every route gets a `rate` (requests per minute per IP).
- All external text goes through `limpar()` / `esc()` and is length-capped before use or storage.
- Static files: `.html/.js/.mjs/.css/.json` are revalidated with ETag (`no-cache`); other assets `max-age=300`.
  Unknown extensionless paths fall back to `index.html`.
- Fonts are self-hosted and declared at runtime via `fontFaceCSS('/fonts/')`; don't rely on system fonts.

## Gotchas

- `public/lib/questions.mjs` is the single source of truth for the decision space: adding an option means adding it to
  `library.mjs` *and* wiring it in `questions.mjs`; `META`, `TOTAL`, `POR_GRUPO` (per group) and the X-Ray labels
  derive from it.
- Adding a question changes `TOTAL` (89) and per-group counts shown in the UI and README — keep them consistent.
- `ALVOS` (targets) in `questions.mjs` maps a command target to the questions re-asked; new editable decisions must be
  added there or voice commands will never change them.
- Logo SVG served from `/api/projetos/:id/versoes/:vid/logo` is sandboxed by CSP; keep the sanitizer in sync with
  anything the renderer can emit.
- `ui/` is served under `/_jev/` and shared with other Jev apps; prefer changing `public/` for app-specific UI.
- The local model (`LOCAL_LLM_URL`) is optional and off by default; without it the "Write copy with local AI" button
  never appears, and texts always come from Jev's library picks.
