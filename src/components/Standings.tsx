import { rankTeams } from '../state/session'
import type { Team } from '../state/session'

export function Standings({ teams }: { teams: Team[] }) {
  const ranked = rankTeams(teams)
  return (
    <ol className="space-y-3">
      {ranked.map((t, i) => {
        const place = ranked.findIndex((r) => r.score === t.score) + 1
        return (
          <li
            key={t.id}
            className="flex items-center gap-5 rounded-2xl border-4 bg-surface px-6 py-3"
            style={{ borderColor: t.color }}
          >
            <span className="w-16 font-display text-5xl font-black text-accent">
              {place === 1 && i === 0 ? '🏆' : `#${place}`}
            </span>
            <span className="flex-1 text-4xl font-black">{t.name}</span>
            <span className="font-display text-5xl font-black tabular-nums">
              {t.score}{' '}
              <span className="text-2xl font-bold text-muted">{t.score === 1 ? 'pt' : 'pts'}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
