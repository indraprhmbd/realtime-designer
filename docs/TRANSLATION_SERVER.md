# Translation Server — HTTP / SSE / JSON contract (English)

Complete contract after translating `server.mjs`, `lib/kit.mjs`, `lib/jev-key.mjs`, `lib/llm.mjs` and migrating
`server.mjs` to the translated core (`public/lib/perguntas.mjs`, `ajustes.mjs`, `escritor.mjs`, `biblioteca.mjs`).

Everything user-visible and every field/route/event/code is English now. JSON payloads use **snake_case**.
No Portuguese keys or routes remain.

---

## 1. Server basics

- Entry: `node server.mjs`. `PORT` (default `4330`), `HOST` (default `127.0.0.1`).
- `DATA_DIR` default `data-runtime/` (Docker: `/data`).
- App name in kit/rate-limit/logs: `studio` (was `estudio`).
- Optional HTTP Basic Auth (`APP_PASSWORD`): all requests except Jev key route go through it (401 plain text
  `Password required` with `WWW-Authenticate: Basic realm="Realtime Designer"`).
- Environment variables unchanged: `PORT`, `HOST`, `DATA_DIR`, `JEV_KEY`, `JEV_KEY_FILE`, `JEV_URL`, `JEV_MODEL`,
  `APP_PASSWORD`, `DAILY_USD`, `TRUST_PROXY`, `JEV_DEBUG_FULL`, `SIM_LIVE_PER_IP_HOUR`, `MAX_UPDATES_PER_SESSION`,
  `LOCAL_LLM_URL`, `LOCAL_LLM_MODEL`, `LOCAL_LLM_LABEL`, `LOCAL_LLM_CONCURRENCY`, `LOCAL_LLM_MAX_QUEUE`.
- Kit static serving: `/` → `public/index.html`; `.html/.js/.mjs/.css/.json` revalidated with ETag (`no-cache`), other
  assets `public, max-age=300`; unknown extensionless GET paths fall back to `public/index.html`.
- Shared Jev UI served at `/_jev/` from repo `ui/`. `GET /_jev/app.json` → `{ ok: true, app: "studio" }`.
- `GET /healthz` → `{ ok: true, app: "studio" }` (no auth bypass; goes through Basic Auth if configured).
- Max JSON body: `400_000` bytes (`lib/kit.mjs` default `300_000`); over limit → 413 `{ ok: false, error: "Content too large", code: "error" }`.
- Invalid JSON body → 400 `{ ok: false, error: "Invalid JSON", code: "error" }`.
- Unknown non-GET/HEAD route → 404 `{ ok: false, error: "route not found" }` (no `code` field).
- Unknown GET asset → 404 plain text `Not found`.

### Error response shape (JSON)

```json
{ "ok": false, "error": "Human message", "code": "error" }
```

### Error codes

| code | status | where |
|---|---|---|
| `error` | varies (default 400/404/413/500) | `HttpError` default code; kit catch-all fallback; readBody 400/413 |
| `bad_request` | 400 | malformed `%` in URL path (`Invalid address`) |
| `rate_limited` | 429 | kit per-route rate limit |
| `budget_exhausted` | 429 | daily Jev USD cap reached |
| `no_credits` | 502 | Jev upstream 402 |
| `upstream_busy` | 429 | Jev upstream 429 |
| `upstream_error` | 502 | any other Jev failure |
| `llm_one_at_a_time` | 429 | `/api/write`: same IP already generating |
| `llm_down` | 503 | `/api/write` before stream (model not ready) or SSE `error` (model unreachable during generation) |
| `llm_busy` | 429 | `/api/write` before stream (queue full) or SSE `error` (queue full at acquire) |
| `llm_error` | 502 | SSE `error` in `/api/write` (local model HTTP error / fallback) |

Note: 401 Basic Auth is plain text; some kit internal 404s (unknown route non-GET) omit `code`. The logo route error
`Logo not found.` and project/version errors use code `error` (default).

### Rate limits

Per `${app}:${pathname}:${ip}` token bucket, option `rate` = requests per minute.

| route | rate/min |
|---|---|
| `POST /api/decide` | 70 |
| `POST /api/write` | 8 |
| `POST /api/route` | 90 |
| `POST /api/command` | 40 |
| `POST /api/projects` | 30 |
| `POST /api/projects/:id/versions` | 120 |
| all GET routes, `/api/config`, `/api/stats`, `/api/local` | none |

### SSE wire format (`lib/kit.mjs`)

```
Content-Type: text/event-stream; charset=utf-8
Cache-Control: no-cache, no-transform
Connection: keep-alive
X-Accel-Buffering: no
```
Immediately writes `: ok\n\n`; heartbeat comment `: hb\n\n` every 15 s; each event is
`event: <name>\ndata: <json>\n\n`. `close()` ends the response.

---

## 2. Route index

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/config` | app | bootstrap config |
| GET | `/api/stats` | app | counters |
| GET | `/api/local` | app | local model status |
| GET/POST | `/api/jev-key` | **no Basic Auth** | handled by `lib/jev-key.mjs` |
| POST | `/api/decide` | app | SSE; 6 parallel Jev groups + optional route |
| POST | `/api/write` | app | SSE; local model streaming copywriting |
| POST | `/api/route` | app | router for one sentence |
| POST | `/api/command` | app | edit command: routing + piece + adjustments |
| POST | `/api/projects` | app | create project |
| GET | `/api/projects` | app | list projects (max 40) |
| GET | `/api/projects/:id` | app | project index |
| POST | `/api/projects/:id/versions` | app | append version (recipe + logo) |
| GET | `/api/projects/:id/versions/:vid` | app | get stored recipe |
| GET | `/api/projects/:id/versions/:vid/logo` | app | sanitized logo SVG |
| GET | `/healthz` | app | health |
| GET | `/_jev/app.json`, `/_jev/*` | app | shared Jev UI |
| GET | everything else | app | static `public/` with SPA fallback |

Old → new routes: `/api/decidir`→`/api/decide`, `/api/escrever`→`/api/write`, `/api/rota`→`/api/route`,
`/api/comando`→`/api/command`, `/api/projetos`→`/api/projects`, `/api/projetos/:id/versoes`→`/api/projects/:id/versions`,
`/api/projetos/:id/versoes/:vid`→`/api/projects/:id/versions/:vid`, `.../logo` unchanged under new path.

---

## 3. `GET /api/config`

Response 200:

```json
{
  "ok": true,
  "examples": [ { "id": "burger", "label": "🍔 Rock ’n’ roll burger shop", "text": "I run a smash burger shop…", "pair": "pizzaB" } ],
  "total": 89,
  "per_group": { "understand": 10, "site": 28, "brand": 8, "carousels": 22, "email": 14, "ads": 7 },
  "groups": [
    { "id": "understand", "label": "Understanding", "icon": "🧠", "panel": "all" },
    { "id": "site", "label": "Site", "icon": "🌐", "panel": "site" },
    { "id": "brand", "label": "Brand identity", "icon": "🎨", "panel": "brand" },
    { "id": "carousels", "label": "Carousels", "icon": "📸", "panel": "carousels" },
    { "id": "email", "label": "Marketing email", "icon": "✉️", "panel": "email" },
    { "id": "ads", "label": "Ads", "icon": "📣", "panel": "ads" }
  ],
  "limits": { "text_min": 3, "text_max": 3000, "jev_max": 1500, "per_session": 260 },
  "local": {
    "model": "qwen2.5:3b",
    "label": "Qwen2.5 3B (Ollama, dev)",
    "running": 0,
    "waiting": 0,
    "max_tokens": 640,
    "enabled": false
  },
  "stats": { "updates": 0, "decisions": 0, "ai_texts": 0 }
}
```

- `examples` is read verbatim from `data/exemplos.json` (new schema documented in §11; `pair` only on paired examples).
- `limits.per_session` comes from `MAX_UPDATES_PER_SESSION` (default 260); enforced by the client, not the server.
- `local` = `localInfo()` (`model`, `label`, `running`, `waiting`) + `max_tokens: TOKEN_LIMIT` (640) + `enabled: !!process.env.LOCAL_LLM_URL`.
- `stats` = persisted counters object (same as `/api/stats` without `ok`).

## 4. `GET /api/stats`

Response 200: `{ "ok": true, "updates": 0, "decisions": 0, "ai_texts": 0 }`.

Counter meanings:
- `updates`: `/api/decide` requests that produced at least one group contribution (`n > 0`).
- `decisions`: total question answers counted: sum of `n` over successful groups in `/api/decide` + number of answer keys
  (piece + adjustment) in each successful `/api/command` `edit_command` call.
- `ai_texts`: successful `/api/write` generations.

Persisted at `DATA_DIR/stats.json` as `{ "updates": n, "decisions": n, "ai_texts": n }` (debounced write every 3 s).

## 5. `GET /api/local`

Response 200: `{ "ok": true, "ready": true, "model": "…", "label": "…", "running": 0, "waiting": 0 }`.
`ready` = result of `localReady()` (false if unreachable or not configured).

---

## 6. `POST /api/decide` (SSE)

Request JSON:

```json
{ "text": "I run a smash burger shop…", "seq": 12, "example": "burger", "last": "now change the logo", "route": true }
```

| field | type | meaning |
|---|---|---|
| `text` | string | transcript to clean. Control chars → space, whitespace collapsed, trimmed. Required length 3..3000 after cleaning. Jev receives the last 1500 chars, prefixed with `…` when truncated. |
| `seq` | number | client sequence id echoed in every SSE event. Non-finite → `0`. |
| `example` | string | example id (must exist in `examples.json` ids). Enables sample cache quota logic. |
| `last` | string | latest utterance for the router; cleaned, max 400. |
| `route` | boolean | when truthy and `last.length >= 3`, fire the router Jev call in parallel. |

Validation errors (before SSE starts, ordinary JSON error, code `error`):
- `text.length < 3` → 400 `Talk or type a little about your business.`
- `text.length > 3000` → 400 `Too long text (maximum 3000 characters).`
- rate limit → 429 `rate_limited`.

Jev calls:
- 6 group calls (one per `GROUPS` id): `questions = QUESTIONS[group]`, `state = state(forJev)` =
  `{ person_speech: forJev, context: CONTEXT }`.
- optional router call: `questions = ROUTE`, `state = { context: ROUTE_CONTEXT, last_speech: last }`.
- `cache` = `example && !simLive(ip)`. Sample (example) calls are live until `SIM_LIVE_PER_IP_HOUR` (default 120/hour per IP);
  after that identical payloads are served from cache. Non-example calls and the `/api/route` variant with unknown example
  always live. Internal Jev answer cache key = SHA-1 of `{ model, state, questions }`.

SSE events:

1. `route` (only when router enabled; success):
   ```json
   {
     "seq": 12, "last": "now change the logo",
     "type": "edit_command", "p_type": 0.97,
     "target": "logo", "p_target": 0.93,
     "latency_ms": 410, "cost": 0.00012,
     "_jev": { "request": {…}, "response": {…}, "latency_ms": 410, "cost": 0.00012, "cached": false, "n_questions": 2 }
   }
   ```
   `type` ∈ `ROUTE.type.criteria` ids: `describe_business | edit_command | undo | lock | other`.
   `target` ∈ `ROUTE.target.criteria` ids: `logo | colors | fonts | slogan | site | carousels | email | ads | all | none`.
   `p_type`, `p_target` = probability of the chosen option (0 if missing).
2. `route` (error):
   ```json
   { "seq": 12, "last": "now change the logo", "error": true, "message": "Jev …" }
   ```
3. `group` (one per successful group, completion order):
   ```json
   {
     "seq": 12, "group": "site", "n": 28,
     "answers": { "hero": { "choice": "split", "probabilities": { "split": 0.8 }, … }, … },
     "latency_ms": 820, "cost": 0.0011, "cached": false,
     "t": 840,
     "_jev": { … }
   }
   ```
   `n` = `PER_GROUP[group]` (understand 10, site 28, brand 8, carousels 22, email 14, ads 7).
   `answers` = raw Jev answers keyed by new question ids (`perguntas.mjs`). `t` = ms since request start. `_jev` = Jev debug object.
4. `failure` (one per failed group):
   ```json
   { "seq": 12, "group": "site", "code": "upstream_error", "status": 502, "message": "Jev didn't answer this time. Try again." }
   ```
   `code` defaults to `error`, `status` to `500`, `message` to `Jev Failed`.
5. `end` (always last, after all 6 groups and the router):
   ```json
   { "seq": 12, "n": 89, "cost": 0.0042, "errors": 0, "cached_count": 0, "max_latency": 1120, "ms": 1300 }
   ```
   - `n`: sum of `PER_GROUP` for successful groups (0..89).
   - `cost`: sum of group costs + router cost (USD).
   - `errors`: number of failed groups.
   - `cached_count`: number of successful groups answered from cache.
   - `max_latency`: max `latency_ms` over non-cached successful groups (router excluded).
   - `ms`: total request time.

After `end` the server closes the SSE stream.

Jev debug `_jev` object shape (both decide and route/command):
`{ request: { model, state, questions }, response: { answers, usage }, latency_ms, cost, cached, n_questions }`.
`state`, `questions`, `answers` are truncated to `{ "_truncated": true, "preview": "<first N chars>…" }` when serialized JSON
exceeds 6000 (state) / 9000 (questions, answers) chars, unless `JEV_DEBUG_FULL=1`.

---

## 7. `POST /api/write` (SSE)

Request JSON:

```json
{
  "text": "I run a smash burger shop…",
  "decisions": {
    "name": "Brasa Burger", "segment": "Smash burger shop", "city": "Jakarta",
    "personality": "Rebel", "audience": "Young crowd", "objective": "Sell online",
    "price": "Accessible", "difference": "Flavor", "cta": "Order on WhatsApp",
    "offer": "Free delivery", "emojis": "A few",
    "email": "Welcome email…", "ad": "Bold banner…",
    "posts": [ { "format": "Manifesto", "hook": "Ever since…" }, … ]
  }
}
```
- `text` cleaned, max 3000, must be ≥ 3 chars.
- `decisions` is the human-readable decision object consumed by `buildPrompt(text, decisions)` (`escritor.mjs`);
  keys exactly as in `TRANSLATION_CORE.md` §5. Missing/non-object → `{}`.

Pre-stream JSON errors:
- 400 code `error`: `Talk about your business first — the local AI writes from your speech.`
- 429 code `llm_one_at_a_time`: same IP already generating.
- 503 code `llm_down`: `localReady()` false.
- 429 code `llm_busy`: local queue full (`info.running && info.waiting >= LOCAL_LLM_MAX_QUEUE` default 8).

Streaming SSE events:

1. `start`: `{ "model": "<localInfo().label>", "queue": 0 }` — `queue` = `info.running ? info.waiting + 1 : 0`.
2. `queue`: `{ "position": 2 }` — 1-based waiting position, emitted when the model is busy at acquire time.
3. `token`: `{ "text": "<accumulated delta batch>", "count": 7 }` — flushed at most every 45 ms and once before `end`;
   `text` is the batch of deltas since the previous flush (not cumulative full text); `count` = number of token deltas
   received so far in this request.
4. `end`: `{ "ms": 4120, "first_token_ms": 830, "tokens": 185, "tok_s": 31.2, "model": "Qwen3-30B-A3B (llama.cpp on our server)", "cost": 0 }`
   — `first_token_ms` null if no token arrived; `tok_s` null if not computable; `model` = `LABEL`.
5. `error` (only if client did not abort):
   `{ "code": "llm_error", "message": "The local model failed.", "ms": 1200 }` — `code` = `e.code || 'llm_error'`
   (`llm_busy`, `llm_down`, `llm_error`), `message` = `e.message || 'The local model failed.'`.

Client disconnect (`ch.onclose`) aborts the upstream local generation (`AbortController`). On success `stats.ai_texts++`.
The server limits `/api/write` to 8 requests/min/IP.

---

## 8. `POST /api/route`

Request JSON: `{ "last": "now change the logo", "example": "burger" }`.
- `last` cleaned max 400; < 3 chars → 400 code `error` `The sentence is too short.`
- `example` optional; unknown ids are ignored (live call). Cache rule same as decide (`example && !simLive(ip)`).
- Router Jev call: `state = { context: ROUTE_CONTEXT, last_speech: last }`, `questions = ROUTE`.

Response 200 (no `ms` field, same as before):

```json
{
  "ok": true, "last": "now change the logo",
  "type": "edit_command", "p_type": 0.97,
  "target": "logo", "p_target": 0.93,
  "latency_ms": 410, "cost": 0.00012,
  "_jev": { "request": {…}, "response": {…}, "latency_ms": 410, "cost": 0.00012, "cached": false, "n_questions": 2 }
}
```
Rate 90/min.

---

## 9. `POST /api/command`

Request JSON:

```json
{
  "command": "make everything more modern and the background green",
  "description": "I run a smash burger shop called Brasa Burger in Jakarta…",
  "type": "edit_command",
  "target": "all",
  "current": { "palette": "dallas", "style": "classic", "hero": "split" },
  "brand": { "colors": { "bg": "#f5e3cd", "surf": "#ecd3b3", "ink": "#4c0016", "muted": "#8a5a3a", "pri": "#f91914", "sec": "#ffc614", "acc": "#4c0016" } }
}
```

| field | type | notes |
|---|---|---|
| `command` | string | required, cleaned max 400, min 3 → else 400 `Say or enter what you want to change (e.g. “change the logo to become like a stamp”).` |
| `description` | string | optional business description, cleaned max 1500 (`jev_max`). |
| `type` | string | optional router type id; invalid/missing → server routes `command` itself. |
| `target` | string | optional router target id; invalid/missing → server routes `command` itself. |
| `current` | object | map question id → current value (e.g. `palette`, `style`, `hero`, `carousel1_format`, …). Only keys in `TARGETS[target]` are kept, each cleaned max 80. Used for `commandQuestions` ("keep (today: …)"), `commandState.current_choices` and palette fallback. |
| `brand` | object | optional `{ colors: { bg, surf, ink, muted, pri, sec, acc } }` (invalid hex values dropped by `readBrand`). If absent, server falls back to `current.palette` resolved against `PALETTES` by `id` or `label` → `{ colors: palette.colors }`. |

Server routing fallback: when `type`/`target` is not a valid `ROUTE` criteria id, one uncached Jev call is made with
`state = { context: ROUTE_CONTEXT, last_speech: command }`, `questions = ROUTE`; `type`, `target`, `p_type`, `p_target`
come from it. When the client sends both valid ids, no router call is made and `p_type`/`p_target` are `null`
(cost 0; latency_ms is only the command call).

When `type === 'edit_command'`, one Jev call is made:
- `questions = { ...(TARGETS[target] ? commandQuestions(target, current) : {}), ...ADJUSTMENT_QUESTIONS }`
  — piece questions for the target (`keep` option first) plus all 16 `adj_*` questions.
- `state = commandState(description, command, current)` = `{ business_description, person_command, current_choices, context }`
  (see `perguntas.mjs`).
- `answers`: subset of the Jev answers restricted to the piece question ids (those returned by `commandQuestions`),
  `null` if none.
- `adjustment_answers`: subset restricted to `ADJUSTMENT_IDS` (`adj_mode`, `adj_pieces`, `adj_background`,
  `adj_background_where`, `adj_color1`, `adj_color2`, `adj_direction`, `adj_box`, `adj_size`, `adj_weight`, `adj_spacing`,
  `adj_text_color`, `adj_shadow`, `adj_italic`, `adj_alignment`, `adj_where`); always an object when `edit_command`
  (may be `{}`).
- `adjustments = interpretAdjustments(adjustment_answers, command, target, brandResolved)` — array of adjustment objects
  (see `TRANSLATION_CORE.md` §6):
  `{ id, prop, pieces, element, value, label, command, p }`; `id = "${prop}|${pieces.join('+')}|${element}"`; `pieces`
  subset of `['site','carousels','email','ads']`; `element` one of `ELEMENTS`; `value` per prop; `p` 0..1 probability;
  `label` generated English label; `command` = original sentence. Empty array for `logo`/`slogan` targets or when no
  adjustment is requested.
- `mode = commandMode({ type, answers: adjustment_answers, adjustments, hasLibrary: !!TARGETS[target] || target === 'all' })`
  → `library` | `adjustment` | `both` | `none`.
  - `library`: apply `answers` only (asset/library swap).
  - `adjustment`: apply `adjustments` only (CSS layer).
  - `both`: apply both (`answers` + `adjustments`).
  - `none`: no visual command (not `edit_command`, or no library target and no adjustments).

For any other `type` (`describe_business`, `undo`, `lock`, `other`): no command Jev call; `answers: null`,
`adjustment_answers: null`, `adjustments: []`, `mode: "none"`, `latency_ms: null`, command `_jev` absent.

Response 200:

```json
{
  "ok": true,
  "type": "edit_command",
  "target": "all",
  "p_type": null,
  "p_target": null,
  "answers": { "palette": { "choice": "night", "probabilities": {…} } },
  "mode": "both",
  "adjustments": [
    {
      "id": "background|site+carousels+email+ads|all",
      "prop": "background",
      "pieces": ["site", "carousels", "email", "ads"],
      "element": "all",
      "value": { "type": "solid", "colors": ["#1f9d55"], "direction": "vertical" },
      "label": "All backgrounds: green",
      "command": "make everything more modern and the background green",
      "p": 0.98
    }
  ],
  "adjustment_answers": { "adj_mode": {…}, "adj_background": {…}, "adj_color1": {…}, "adj_color2": {…}, … },
  "latency_ms": 920,
  "cost": 0.0015,
  "ms": 950,
  "_jev": [ { "request": {…}, "response": {…}, "latency_ms": 920, "cost": 0.0015, "cached": false, "n_questions": 35 } ]
}
```
- `answers` may be `null`. `adjustments` always an array. `adjustment_answers` may be `null`.
- `latency_ms`: latency of the command Jev call only (`null` when none).
- `cost`: router (if called) + command call cost in USD.
- `ms`: total handler time.
- `_jev`: array of Jev debug objects, router debug (if called) then command debug (if called), falsy filtered out
  (can be `[]`).
- `stats.decisions += Object.keys(a).length` where `a` is the raw command Jev answers object (piece + adjustment keys).
- Rate limit 40/min. Jev errors propagate as JSON errors with kit codes (`budget_exhausted`, `no_credits`, `upstream_busy`,
  `upstream_error`).

---

## 10. Projects and versions

Persisted under `DATA_DIR/projects/` (directory renamed from old `projetos`; existing old data is not migrated automatically).

Layout:
```
DATA_DIR/
  stats.json                         { updates, decisions, ai_texts }
  projects/
    <id>.json                        project index
    <id>/
      <vid>.json                     stored recipe (opaque JSON from client, must have truthy `R`)
      <vid>.svg                      optional sanitized logo
```
- `id`: 10-char lowercase alphanumeric random string (`/^[a-z0-9]{10}$/`).
- `vid`: `v` + version number padded to 4 digits (`v0001`, `v0002`, …); number `n` starts at 1 per project.
- Atomic writes: write to `<file>.tmp` then rename.
- Limits: max 300 versions per project (oldest dropped, files deleted), max 200 projects (oldest by index mtime pruned).
- Index schema:
  ```json
  {
    "id": "ab12cd34ef",
    "name": "Brasa Burger",
    "created": 1760000000000,
    "updated": 1760000100000,
    "versions": [ <version meta>, … ]
  }
  ```
  `created`/`updated` are `Date.now()` ms timestamps. `updated` = latest version `t`.
- Version meta schema (stored inside index `versions`):
  ```json
  {
    "id": "v0001",
    "n": 1,
    "t": 1760000100000,
    "reason": "speech",
    "label": "First version",
    "target": "all",
    "sel": { "palette": "dallas", "price": 2 },
    "summary": { "name": "Brasa Burger", "colors": ["#f91914", "#ffc614", "#4c0016"], "segment": "Smash burger shop", "…": "…" },
    "logo": true
  }
  ```
  - `sel`: only keys that exist in `META` (valid question ids) with string (sliced 40) or number values.
  - `summary`: any JSON object from the client, deep-cloned, all string values truncated to 120 chars. Conventional keys
    read by the server: `name` (also updates project `name`, slice 40), `colors` (list shown in project list `colors`),
    `segment` (shown in project list `segment`). Other keys pass through untouched.
  - `logo`: boolean whether a logo SVG was accepted and stored.
  - `reason` cleaned max 20, `label` cleaned max 140, `target` cleaned max 12.

### `POST /api/projects`
Body: `{ "name": "Brasa Burger" }` (`name` cleaned max 40).
Response 200: `{ "ok": true, "id": "ab12cd34ef" }`. Rate 30/min.

### `GET /api/projects`
Response 200:
```json
{
  "ok": true,
  "projects": [
    { "id": "ab12cd34ef", "name": "Brasa Burger", "updated": 1760000100000, "n": 3, "latest": "v0003", "colors": ["#f91914"], "segment": "Smash burger shop" }
  ]
}
```
- Projects with zero versions skipped. Corrupted index files skipped silently. Sorted by `updated` desc, max 40.
- `latest` = latest version id; `n` = total versions; `colors`/`segment` from latest version `summary.colors` /
  `summary.segment` (may be `undefined`).

### `GET /api/projects/:id`
Response 200: `{ "ok": true, "project": <index object> }`. 404 `Project not found.` (code `error`) for invalid id/format or
missing/corrupt index.

### `POST /api/projects/:id/versions`
Body:
```json
{
  "recipe": { "R": {…}, "O": {…}, "T": {…}, "texts": {…} },
  "reason": "speech",
  "label": "First version",
  "target": "all",
  "sel": { "palette": "dallas" },
  "summary": { "name": "Brasa Burger", "colors": ["#f91914"], "segment": "Smash burger shop" },
  "logo_svg": "<svg …>…</svg>"
}
```
- `recipe` must be an object with a truthy `R` property (client state recipe; stored opaquely as given); JSON length
  ≤ 300 000 else 413 `It's too big a version.` (code `error`).
- `logo_svg` accepted only if string starts with `<svg`, length < 40 000, and does not match
  `/<script|<foreignObject|<iframe|<use\b|\son[a-z]+\s*=|javascript:|href\s*=\s*["'](?!#)/i`; otherwise dropped (`logo: false`).
- `sel`: filtered as described above; `summary`: cloned/truncated; defaults `{}`.
- Project `name` overwritten when `summary.name` is truthy (slice 40).
- Response 200: `{ "ok": true, "version": <version meta> }`.
- Errors: 404 `Project not found.`; 400 `Version data is missing.`; 413 `It's too big a version.` (all code `error`).
  Rate 120/min.

### `GET /api/projects/:id/versions/:vid`
Response 200: `{ "ok": true, "recipe": <stored recipe JSON> }`.
Errors: 404 `Project not found.` (bad/missing project or corrupt index); 404 `Version not found.` (version id not in index).

### `GET /api/projects/:id/versions/:vid/logo`
Response 200 raw SVG bytes with headers:
```
Content-Type: image/svg+xml; charset=utf-8
Cache-Control: private, max-age=86400
X-Content-Type-Options: nosniff
Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; sandbox
```
Errors: 404 `Project not found.`; 404 `Logo not found.` (version missing or no stored SVG).

---

## 11. `data/exemplos.json` schema (for data agent)

Path stays `data/exemplos.json`. New shape: JSON array of objects with **English keys**:

```json
[
  { "id": "burger", "label": "🍔 Rock ’n’ roll burger shop", "text": "I run a smash burger shop…" },
  { "id": "pizzaA", "label": "🍕 Pizza shop · Take 1", "pair": "pizzaB", "text": "I run a wood-fired pizza shop…" },
  { "id": "pizzaB", "label": "🍕 Pizza shop · Take 2", "pair": "pizzaA", "text": "We bake pizzas in a wood-fired oven…" }
]
```

Field mapping: `id` unchanged; `rotulo`→`label`; `texto`→`text`; optional `par`→`pair`. `label` and `pair` are passed
through to the client via `/api/config`; the server only uses `id` (membership in example id set for the cache quota).
The texts are already English; only keys need renaming.

Frontend note: the old sample deep-link query param `?exemplo=…` is parsed by the page (`public/js/app.mjs`), not by the
server. Frontend agent decides whether to rename the query param (server ignores query string for static files).

---

## 12. `lib/jev-key.mjs` — `/api/jev-key` (unchanged contract, English already)

Handled before Basic Auth in kit. Response JSON `Content-Type: application/json`, `Cache-Control: no-store`.
- `GET /api/jev-key` → 200 `{ "set": true|false }` (whether a key is stored/configured).
- `POST /api/jev-key` body `{ "key": "jev_…" }` → validates format (`/^[\x21-\x7e]{8,400}$/`), checks with Jev:
  - 200 `{ "ok": true }` (saved to `JEV_KEY_FILE` default `.secrets/jev_key`, or kept when Jev unreachable / busy).
  - 400 `{ "ok": false, "error": "…" }` (bad format or Jev rejected 401/403).
- Other methods → 405 `{ "error": "Use GET or POST." }` (no `ok` field).
- Key is never returned to the page. Env fallback `JEV_KEY` (placeholder `PASTE_YOUR_JEV_KEY_HERE` ignored).

---

## 13. Notes / decisions / ambiguities

- Persisted projects directory is now `DATA_DIR/projects/` (was `projetos`). Old `data-runtime/projetos` directories are
  not read; backup exists so this is acceptable. Stats file keeps name `stats.json` with new keys (`updates`, `decisions`,
  `ai_texts`); old key names in an existing file are ignored (defaults 0 remain, old keys discarded on next write).
- Recipe validation keeps `recipe.R` requirement — frontend recipe object should keep an `R` key (raw answers map) at the
  top level (or server check can be adjusted if the recipe shape itself is renamed later). `S`/`O`/`T` live inside the
  opaque recipe stored by client; server only inspects `.R`.
- SSE `token` event payload was `{ t, n }`; renamed to `{ text, count }` (`text` = batched deltas since last flush,
  `count` = cumulative delta count).
- `/api/write` `start` event uses `model` (localInfo label), not model id; `end` also returns `model: LABEL`.
- Router Jev `state` keys chosen: `{ context, last_speech }` (old `{ contexto, ultima_fala }`); main state comes from
  `state(text)` = `{ person_speech, context }`.
- App name changed `estudio` → `studio` (affects rate-limit bucket prefix and logs only).
- `data/exemplos.json` not edited here (out of scope); server expects the new schema in §11.
