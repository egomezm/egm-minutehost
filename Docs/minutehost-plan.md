# Minute to Win It – Host: Specification

## Summary
- **Title**: Minute to Win It – Host (egm-minutehost)
- **Owner**: Eduardo Gomez (personal EGM project)
- **Status**: Draft (awaiting Gate 1 approval)
- **Versioning**: Major.Minor.Patch, shown in a small footer. Starts at 0.1.0.
- **DB table prefix** (if ever needed): `minutehost_`

## Problem and Users
- **Problem**: Running a "Minute to Win It" party needs someone to announce games, run the 60-second clock, track players and scores, and keep the energy up. The host is usually busy.
- **Primary users**: A party host with a laptop connected to a TV or projector. Players and guests watch the full-screen display from across the room.

## Scope
### In scope
- Static, client-side web app (no backend). State persists in browser storage.
- Full-screen, TV-first UI: large type, high contrast, readable from 3+ meters.
- Acts as the on-screen game host: introduces players and challenges, runs the countdown, announces results.
- Keyboard and remote-friendly control, so the host can drive it without a mouse.

### Out of scope (v1)
- Accounts, multiplayer over network, phone controllers, cloud sync.
- Official branded content or assets.
- Video or camera scoring.

## Requirements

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
  - When I press Space, then a 3-2-1 intro runs, then the 60s countdown starts.
  - Space pauses or resumes. Visual urgency changes in the last 10 seconds.
  - At 0 the app shows "Time's up!" with a sound cue.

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
  - Host lines (intro, cheers, fail jokes) display on screen and can be read aloud via the browser Speech Synthesis API (toggleable).
  - Sound effects and confetti on wins, with a mute control.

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
1. Your description was brief, so features above are my proposal. What did you want to add or drop?
2. Is the host mostly a visual screen, or should voice (speech synthesis) be a core feature?
3. Players take turns one at a time, or all compete at once on separate setups?
4. Do you have a Jira ticket for this (the standards ask once; I'll proceed without one)?
5. Any visual style preference (e.g. game-show neon, minimal)?
