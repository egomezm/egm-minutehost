# Release notes

## 0.2.0

- Optional background music: a seamless 10s up-tempo loop, switching to a suspense/tension loop while the countdown runs.
- Leaderboard page in the top menu, available at any time.
- Timer screen shows only Pause/Resume, Restart and Score; turns mode now plays every team on the same game each round.
- Header shows the logo instead of the title text.
- Materials and Categories share one browser: search, sort (A–Z, Z–A, most/least used), expand/collapse all, collapsible cards with the usage count in the header and game capsules inside.
- Leaderboard shows teams side by side with every round, its game and points, and each team's total in the top right.
- Pulsing glow on the countdown ring, one beat per second.
- Separate volume sliders for host voice (100%), background music (25%) and ticker (50%).
- Sound, full-screen and settings buttons stay fixed at the top right on every screen, including the timer.
- Spoken callouts, accelerating ticker, new buzzer, Game Show Blue theme and logo, sortable Materials page.

## 0.1.0

First release.

- Home, Materials (normalized, searchable), Categories and Play pages.
- 100 games, random or list pick, category filter.
- 3-2-1 intro, full-screen 60s timestamp-based countdown with progress ring, buzzer and TIME'S UP.
- 2–8 teams, turns or simultaneous mode, pass/fail scoring, leaderboard, winner screen and confetti.
- Web Audio sounds, speechSynthesis host voice with on-screen fallback.
- 3 themes (Neon Game Show, Arcade, High-Contrast Light), persisted.
- Keyboard shortcuts: Space, R, N, F, M.
- Vitest unit tests and a Playwright full-flow E2E.
- Static build output (`dist/`) deployable to any static host.
