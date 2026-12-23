# Realtime Designer

Talk about your business, and five things build themselves **while you speak**:

1. **Website:** a full landing page you can scroll, expand and download as one HTML file.
2. **Brand identity:** a logo in 10 styles, a 5-color palette and a font pair.
3. **3 Instagram carousels,** 6 slides each, with captions and hashtags.
4. **Marketing email:** a ready-to-send template (downloads as table HTML for Mailchimp or Brevo) plus an email signature you can paste into Gmail.
5. **Display ads:** banners in the 6 standard sizes, animated, downloadable as one HTML kit.

Change your mind mid-sentence ("actually, make it more premium, for couples") and everything follows. Once something exists, you can also ask for changes out loud: "make the logo look like a stamp", "use darker colors", "bring back the old colors". The changed piece stays locked until you unlock it, and every state is saved as a version you can go back to.

## How it works

At every pause in your speech, the words go to the server, which sends **6 calls to Jev at the same time** (89 questions): understanding, website, brand, carousels, email and ads. Each part redraws as soon as its answer comes back, in about 0.3 s. Jev never writes text: it picks between options written in `public/lib/`, and the app fills in the words. The business name and city are read straight from what you said.

- **X-Ray:** every question, Jev's pick, how sure it was and what came second.
- **See what Jev sees:** the exact request and answer of every call.
- **Architecture:** a diagram of what goes in, what Jev decides and what comes out.

## Run it on your computer

```bash
npm start
```

Open http://localhost:4330 and paste your Jev key when the app asks (it is saved in `.secrets/jev_key`). Needs Node 22 or newer. No npm packages. The microphone works in Chrome, Edge and Safari.

## Run it on a VPS with Docker (for example Hostinger)

1. Run `docker compose up -d --build` in this folder, or paste the file into hPanel → Docker Manager → Compose.
2. Open `http://YOUR_VPS_IP:4330` and paste your Jev key when the app asks. It is saved on the server (`/data/jev_key`); click **Jev key** at the bottom left to change it.

The microphone only works on HTTPS or localhost. On a plain `http://` address, typing still works. For HTTPS, put the app behind a domain with Caddy or Traefik.

Anyone who knows the address can use it and spend your Jev credit. Set `APP_PASSWORD` to ask for a password, and `DAILY_USD` caps the Jev spend per day.

## Settings

| Variable | Default | What it does |
|---|---|---|
| `JEV_KEY` or `JEV_KEY_FILE` | `.secrets/jev_key` | your Jev key |
| `PORT`, `HOST` | 4330, 127.0.0.1 | where it listens (Docker uses 0.0.0.0) |
| `APP_PASSWORD` | none | asks every visitor for this password |
| `DAILY_USD` | 2 | stops calling Jev for the day after this much spend |
| `DATA_DIR` | `data-runtime/` | where saved projects and versions go (`/data` in Docker) |
| `TRUST_PROXY` | off | set to 1 behind a reverse proxy, so limits use the real visitor IP |
| `MAX_UPDATES_PER_SESSION` | 260 | design updates per page visit |
| `LOCAL_LLM_URL`, `LOCAL_LLM_MODEL` | off | optional: an OpenAI-compatible local model (Ollama, llama.cpp) that rewrites the texts from Jev's decisions. The "Write copy with local AI" button only shows when this is set. |

## Cost

About $0.0009 per update in testing (6 calls, 89 questions). A 10-second description makes 4 to 6 updates, so about half a cent. Replaying a sample speech many times in an hour is answered from a cache and costs nothing.

## Files

```
server.mjs            routes: config, decide (6 parallel Jev calls, streamed), router, commands, projects and versions, local AI
lib/kit.mjs           small HTTP server and the Jev call (retries, cache, daily cap, password)
lib/llm.mjs           optional local model client
ui/                   top bar, "See what Jev sees" inspector and the architecture diagram
data/examples.json    the sample speeches (open /?exemplo=burger, virada, comandos, clinica, pet, b2b, ingles, pizzaA, pizzaB)
public/lib/           every option and question Jev chooses from
public/js/            the page: speech, contexts, website, brand, carousels, email, ads
public/fonts/         the brand fonts (SIL Open Font License, see LICENSES.txt)
```
