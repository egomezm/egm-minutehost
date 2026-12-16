# Minute to Win It – Host: Specification

## Summary
- **Title**: Minute to Win It – Host (egm-minutehost)
- **Owner**: Eduardo Gomez (personal EGM project)
- **Status**: Spec approved (Gate 1). Design & Plan in draft (awaiting Gate 2)
- **Versioning**: Major.Minor.Patch, shown in a small footer. Starts at 0.1.0.
- **DB table prefix** (if ever needed): `minutehost_`

## Problem and Users
- **Problem**: Running a "Minute to Win It" party needs someone to announce games, run the 60-second clock, track players and scores, and keep the energy up. The host is usually busy.
- **Primary users**: A party host with a laptop connected to a TV or projector. Players and guests watch the full-screen display from across the room.

## Scope
### In scope
- Static, client-side web app (no backend). State persists in browser storage.
- Routes: `/` Home, `/materials`, `/categories`, `/play`.
- All challenges load from `/m2w-games.json` (100 games, 17 categories, 3 difficulties; fields: id, title, category[], materials[], description, instructions[], difficulty).
- Two or more teams (or individual players) with a toggle: **turns one at a time** or **all teams play simultaneously**.
- Switchable visual themes (default: modern game show) and interaction sounds.
- Full-screen, TV-first UI: large type, high contrast, readable from 3+ meters.
- Acts as the on-screen game host: introduces players and challenges, runs the countdown, announces results.
- Keyboard and remote-friendly control, so the host can drive it without a mouse.

### Out of scope (v1)
- Accounts, multiplayer over network, phone controllers, cloud sync.
- Official branded content or assets.
- Video or camera scoring.

## Requirements

### US-00: Pages and navigation
- **Story**: As a host, I want Home, Materials, Categories and Play pages so I can prepare and run the party.
- **Priority**: Must
- **Acceptance criteria**:
  - Home: giant "Minute to Win It" title, short description, large "Start Playing" button, links to Materials, Categories, Play.
  - Materials: card grid of all unique materials across all games, searchable. Free-text entries (e.g. "1 cookie (Oreo works best)") are normalized so near-duplicates merge, and each card shows which games use it.
  - Categories: all categories shown. Clicking one opens Play filtered to that category.
  - Play: pick a random game or choose from a list (filtered by category when coming from Categories).

### US-01: Full-screen TV display
- **Story**: As a host, I want a full-screen, big-type layout so guests can read it from across the room.
- **Priority**: Must
- **Acceptance criteria**:
  - Given a 1080p or 4K display, when the app is open, then all text is readable at distance and nothing scrolls during play.
  - When I press `F` or use the button, then the app toggles the browser fullscreen mode.

### US-02: Player setup
- **Story**: As a host, I want to add players or teams before the game so the host screen can call them by name.
- **Priority**: Must
- **Acceptance criteria**:
  - Given the setup screen, when I add or remove names, then the roster updates and persists after reload.
  - Then at least 1 and up to 12 players are supported.

### US-03: Challenge library and selection
- **Story**: As a host, I want a built-in list of party challenges with instructions, so each round has a clear task.
- **Priority**: Must
- **Acceptance criteria**:
  - Given the library, when I pick or randomize a challenge, then its title, props list, and rules display in large type.
  - Then the host can skip, reorder, and exclude challenges. Original challenge text only (no copyrighted material).

### US-04: 60-second round timer
- **Story**: As a host, I want a big, dramatic 60-second countdown so rounds are timed fairly.
- **Priority**: Must
- **Acceptance criteria**:
  - Game view shows a very large title, description, materials and step-by-step instructions, plus a big "Start Timer" button.
  - When I press Start (or Space), a 3-2-1 intro runs, then a full-screen 60s countdown with giant numbers and a progress ring/bar.
  - Optional soft ticking (toggle). Space pauses or resumes. Visual urgency in the last 10 seconds.
  - At 0 a loud buzzer plays and "TIME'S UP!" shows in huge text.
  - "Reset" and "Next Game" buttons are available.

### US-05: Scoring and results
- **Story**: As a host, I want to record win/fail or a score per round so a leaderboard decides the winner.
- **Priority**: Must
- **Acceptance criteria**:
  - After each round, I can mark pass/fail or enter a score for the current player.
  - A leaderboard displays after each round and a winner screen at the end.

### US-06: Host personality
- **Story**: As a host, I want the app to speak and react like a game host so the party feels lively.
- **Priority**: Should
- **Acceptance criteria**:
  - Speech synthesis is a core feature but lightweight: it uses the browser Speech Synthesis API (no downloads, no libraries). It announces the game title, "3-2-1 Go!", the last 10 seconds and time's up. Toggle on/off, with voice and volume choice. Falls back to on-screen text if unsupported.
  - Host lines also display on screen. Confetti on wins.
  - Interaction sounds (button clicks, navigation, start, win) are generated with the Web Audio API (no audio files), with a master mute.

### US-08: Themes
- **Story**: As a host, I want to switch visual themes to fit the party.
- **Priority**: Should
- **Acceptance criteria**: At least 3 themes (e.g. Game Show Neon (default), Classic Arcade, High-Contrast Light). The choice persists. All pass AA contrast.

### US-07: Resume and reset
- **Story**: As a host, I want to resume after an accidental reload or start a fresh game.
- **Priority**: Should
- **Acceptance criteria**: State persists in localStorage. "New game" asks for confirmation before clearing.

## Quality Requirements
- **Accessibility**: WCAG AA contrast, keyboard operable, respects `prefers-reduced-motion`, no reliance on color alone.
- **Performance**: Loads in under 2s on a laptop. Timer accurate within 100ms (uses timestamps, not tick counting).
- **Compatibility**: Current Chrome, Edge, Safari, Firefox. 16:9 first, responsive down to a laptop.
- **Security and privacy**: No network calls at runtime, no tracking. Data stays in the browser.

## Success Measures
- A full party session (setup → 5+ rounds → winner) runs from the keyboard without errors.
- Playwright E2E covers the main flow. Lint, type check, and unit tests pass.

## Proposed Stack (standards defaults)
React + TypeScript, Vite static build, npm, ESLint + Prettier, Vitest, Playwright. Static hosting on Akkeris (preview), with production only after Gate 3.

## Assumptions and Open Questions
- Decided: no Jira ticket (personal learning project). Speech is core but light. Turn mode is a toggle. Style is modern game show with switchable themes and sounds.
- Stack: your prompt asks for React + Vite + Tailwind CSS. This matches the standards defaults (styling is blank there), so Tailwind is used.
- Decided: 2–8 teams. Scoring is manual pass/fail per team per round.
- Decided: all sounds are generated at runtime with Web Audio. No audio files are stored.

---

# Technical Design

## 1. Summary
A static, client-side SPA: React + TypeScript + Vite + Tailwind CSS. No backend. Games load from `/m2w-games.json` at runtime. Settings and game state persist in localStorage.

## 2. Architecture Overview
- `public/m2w-games.json`: the supplied game data.
- `src/data/`: loader, types, and a materials normalizer (strips leading quantities and parenthetical notes, merges singular/plural). Unit tested against the real JSON.
- `src/state/`: React context + reducer for teams, turn mode, current game, scores and settings. Persisted to localStorage and validated on load.
- `src/hooks/useCountdown`: timestamp-based 60s timer (performance.now), pause/resume, 3-2-1 intro.
- `src/audio/`: Web Audio synth (click, nav, start, tick, win, buzzer), created on first user gesture. Nothing stored.
- `src/speech/`: wrapper over speechSynthesis (feature-detected, voice and volume setting, cancels on skip).
- `src/themes/`: CSS-variable themes (Neon Game Show default, Arcade, High-Contrast Light) mapped to Tailwind tokens.
- `src/pages/`: Home, Materials, Categories, Play, using React Router. `/play?category=X` filters.
- Footer shows the version (from package.json), starting 0.1.0.

## 3. Technology Choices
| Item | Choice | Reason |
|---|---|---|
| Framework | React + TypeScript + Vite | Standards default, static build |
| Styling | Tailwind CSS | Requested in prompt |
| Routing | react-router | Four routes with query params |
| Tests | Vitest + Testing Library, Playwright E2E | Standards |
| Lint | ESLint + Prettier | Standards |
| Confetti | Small in-house canvas effect | No extra dependency, keeps it light |

No deviations from the preferred stack.

## 4. Data Model
- `Game {id, title, category[], materials[], description, instructions[], difficulty}`
- `Team {id, name, score, color}` (2–8)
- `Settings {theme, soundOn, speechOn, tickOn, voiceURI, volume, turnMode: 'turns' | 'simultaneous'}`
- `Session {teams, playedGameIds, currentGameId, round}`
- localStorage keys are prefixed `minutehost_`.

## 5. API / Interface Design
- Routes: `/`, `/materials`, `/categories`, `/play`, `/play?category=<name>`.
- Data contract: `GET /m2w-games.json`. On failure show an error with a retry button. Invalid entries are skipped and logged.
- Keyboard: Space start/pause, R reset, N next, F fullscreen, M mute.
- Play flow: Select, Game view, Intro 3-2-1, Countdown, Time's up, Score entry, Leaderboard, Next.

## 6. Security Considerations
No network calls except the local JSON. No accounts or tracking. Team names render as text only. localStorage data is validated before use. Audio and speech start only after a user gesture.

## 7. Risks & Mitigations
- **Autoplay blocked**: audio unlocks on the first click ("Start Playing").
- **Speech voices vary by browser/OS**: feature detection, voice picker, on-screen fallback.
- **Messy free-text materials**: normalizer plus tests. Cards show the original text.
- **Timer drift or background-tab throttling**: timestamp-based, not tick-counted.
- **TV legibility**: test at 1080p and 4K with a minimum text-size token.

## 8. Task Breakdown

| ID | Title | Depends On | Status |
|---|---|---|---|
| T-01 | Scaffold Vite + React + TS + Tailwind, ESLint/Prettier, Vitest, Playwright, version footer | – | Done |
| T-02 | Data types, loader, materials normalizer + tests | T-01 | Done |
| T-03 | Theme system (3 themes) and layout shell with nav | T-01 | Done |
| T-04 | Audio synth, speech wrapper, settings panel | T-03 | Done |
| T-05 | Home page | T-03 | Done |
| T-06 | Materials page | T-02, T-03 | Done |
| T-07 | Categories page | T-02, T-03 | Done |
| T-08 | Session state, team setup (2–8), turn/simultaneous toggle, persistence | T-03 | Done |
| T-09 | Countdown hook and timer view (ring, intro, urgency, buzzer, tick) | T-04 | Done |
| T-10 | Play page: selection (random/list/category), game display, flow | T-02, T-08, T-09 | Done |
| T-11 | Scoring, leaderboard, winner screen, confetti | T-10 | Done |
| T-12 | Accessibility, 1080p/4K polish, E2E full-flow test | T-11 | Done |
| T-13 | README, release notes, Akkeris-friendly static hosting docs (no deploy) | T-12 | Done |

No PRs for this personal project. Each task is a small commit directly on `main` (message prefixed `T-xx:`), with tests, lint and type check passing before the commit. Production deploy still needs Gate 3.
