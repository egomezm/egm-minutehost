import type { Result, Team } from '../state/session'

interface Props {
  teams: Team[]
  results: Record<string, Result>
  gameTitle: string
  onResult: (teamId: string, result: Result) => void
  onDone: () => void
  doneLabel?: string
}

export function ScoreEntry({
  teams,
  results,
  gameTitle,
  onResult,
  onDone,
  doneLabel = 'Show leaderboard',
}: Props) {
  const allMarked = teams.every((t) => results[t.id])
  return (
    <section aria-labelledby="score-title" className="mx-auto w-full max-w-5xl space-y-6">
      <h1 id="score-title" className="font-display text-6xl font-black">
        How did it go?
      </h1>
      <p className="text-3xl text-muted">{gameTitle}</p>
      <ul className="space-y-4">
        {teams.map((t) => (
          <li
            key={t.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-4 bg-surface p-4"
            style={{ borderColor: t.color }}
          >
            <span className="text-4xl font-black">{t.name}</span>
            <div role="group" aria-label={`Result for ${t.name}`} className="flex gap-4">
              {(['pass', 'fail'] as const).map((r) => (
                <button
                  key={r}
                  data-silent
                  aria-pressed={results[t.id] === r}
                  onClick={() => onResult(t.id, r)}
                  className={`btn !px-8 !text-3xl ${
                    results[t.id] === r ? '!border-accent !bg-accent !text-on-accent' : ''
                  }`}
                >
                  {r === 'pass' ? '✔ Pass' : '✘ Fail'}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <div className="flex justify-center">
        <button className="btn btn-primary btn-big" disabled={!allMarked} onClick={onDone}>
          {doneLabel}
        </button>
      </div>
    </section>
  )
}
