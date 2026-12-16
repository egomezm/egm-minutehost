# Minute to Win It – Host

A full-screen TV/projector party host for "Minute to Win It" games: pick a game, run a 60-second
countdown, score teams and crown a winner. 100 games, 17 categories, fully static (no backend).

## Requirements

Node 22+ (see `.nvmrc`) and npm.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static bundle in dist/
npm run preview    # serve dist/ on http://localhost:4173
```

## Quality checks

```bash
npm run lint
npm run typecheck
npm test           # Vitest + Testing Library
npm run check      # lint + typecheck + unit tests
npm run test:e2e   # Playwright (chromium) full-flow test; builds and serves the app itself
```

First E2E run: `npx playwright install chromium`.

## Keyboard shortcuts

| Key   | Action                                      |
| ----- | ------------------------------------------- |
| Space | Start / pause timer (or pick a random game) |
| R     | Reset timer                                 |
| N     | Next (random) game                          |
| F     | Toggle fullscreen                           |
| M     | Mute / unmute sound and host voice          |

## Routes

`/` home · `/materials` · `/categories` · `/play` (`?category=Name`, `?game=ID`)

## Notes

- Game data: `public/m2w-games.json`. Materials are normalized in `src/data/materials.ts`.
- All sounds are synthesized with Web Audio; the host voice uses `speechSynthesis`.
- Settings and session are stored in localStorage under `minutehost_*` keys and validated on load.
- Themes: Neon Game Show (default), Arcade, High-Contrast Light.

## Versioning

Major.Minor.Patch, stored in `package.json` (`version`, starting at `0.1.0`) and shown in the footer.
Bump with `npm version patch|minor|major --no-git-tag-version` and add an entry to `RELEASE_NOTES.md`.

## Static hosting (Akkeris-friendly)

The app is a static SPA. The included `Dockerfile` builds it and serves `dist/` with nginx
(`nginx.conf` falls back to `index.html` so deep links like `/play` work):

```bash
docker build -t minutehost .
docker run --rm -p 8080:80 minutehost
```

Any Docker-based or static host works the same way; just ensure unknown paths return `index.html`.
