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

## Static hosting (GitHub Pages)

The app is a purely static site. Live URL: https://minute-host.egmzone.com/ (GitHub Pages custom domain, served from the root).

- `npm run build` outputs `dist/` for root-hosted use (also copies `index.html` to `404.html`).
- `npm run build:pages` builds with base path `/` (set via `VITE_BASE`), because the custom domain serves from the root. To preview it locally: `npm run preview`.
- `.github/workflows/pages.yml` runs checks, builds and deploys to GitHub Pages on every push to `main`.
- Deep links like `/play` work through the `404.html` fallback, which is the same SPA shell.
