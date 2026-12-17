import type { CSSProperties } from 'react'
import { rankTeams } from '../state/session'
import type { RoundEntry, Team } from '../state/session'

interface Props {
  teams: Team[]
  history: RoundEntry[]
  titleOf: (gameId: string) => string
  round: number
  /** Without these the board is read-only (the standalone Leaderboard page). */
  onNext?: () => void
  onFinish?: () => void
  nextLabel?: string
}

export function Leaderboard({
  teams,
  history,
  titleOf,
  round,
  onNext,
  onFinish,
  nextLabel,
}: Props) {
  const ranked = rankTeams(teams)
  const rounds = [...history].sort((a, b) => a.round - b.round)
  const columns = Math.min(ranked.length, 4)

  return (
    <section aria-labelledby="board-title" className="mx-auto w-full max-w-7xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 id="board-title" className="font-display text-5xl font-black">
          Leaderboard{' '}
          {round > 0 && <span className="text-2xl text-muted">after round {round}</span>}
        </h1>
        {onNext && (
          <button className="btn btn-primary" onClick={onNext}>
            {nextLabel ?? 'Next Round (N) ⏭'}
          </button>
        )}
      </div>
      <div
        className="grid grid-cols-1 gap-4 md:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))]"
        style={{ '--cols': columns } as CSSProperties}
      >
        {ranked.map((t, i) => {
          const place = ranked.findIndex((r) => r.score === t.score) + 1
          return (
            <article
              key={t.id}
              aria-label={t.name}
              className="flex min-w-0 flex-col overflow-hidden rounded-2xl border-4 bg-surface"
              style={{ borderColor: t.color }}
            >
              <header
                className="flex items-center justify-between gap-3 px-4 py-3"
                style={{ background: `${t.color}33` }}
              >
                <h2 className="min-w-0 text-3xl leading-tight font-black break-words">
                  <span className="mr-2 text-accent">
                    {place === 1 && i === 0 ? '🏆' : `#${place}`}
                  </span>
                  {t.name}
                </h2>
                <p
                  className="shrink-0 font-display text-5xl leading-none font-black tabular-nums"
                  aria-label={`${t.score} points`}
                >
                  {t.score}
                  <span className="ml-1 text-lg font-bold text-muted">
                    {t.score === 1 ? 'pt' : 'pts'}
                  </span>
                </p>
              </header>
              <ol className="divide-y divide-border">
                {rounds.length === 0 && (
                  <li className="px-4 py-3 text-xl text-muted">No rounds yet</li>
                )}
                {rounds.map((r) => {
                  const result = r.results[t.id]
                  return (
                    <li
                      key={`${r.round}-${r.gameId}`}
                      className="flex items-center gap-3 px-4 py-2"
                    >
                      <span className="w-9 shrink-0 text-lg font-bold text-muted">R{r.round}</span>
                      <span className="min-w-0 flex-1 text-xl leading-tight">
                        {titleOf(r.gameId)}
                      </span>
                      <span
                        className={`shrink-0 text-2xl font-black tabular-nums ${
                          result === 'pass' ? 'text-success' : 'text-muted'
                        }`}
                      >
                        {result === undefined ? '—' : result === 'pass' ? '+1' : '0'}
                      </span>
                    </li>
                  )
                })}
              </ol>
            </article>
          )
        })}
      </div>
      {onNext && onFinish && (
        <div className="flex justify-center gap-6">
          <button className="btn btn-big" onClick={onFinish}>
            🏁 Finish game
          </button>
        </div>
      )}
    </section>
  )
}
