# Minute to Win It – Host: Specification

## Summary
- **Title**: Minute to Win It – Host (egm-minutehost)
- **Owner**: Eduardo Gomez (personal EGM project)
- **Status**: Draft v2 (awaiting Gate 1 approval)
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
- Open: team count limits (proposal 2–8 teams). Scoring remains manual pass/fail per team per round.
- Open: is the buzzer and sound generated in code (proposal) or do you want to supply audio files?
