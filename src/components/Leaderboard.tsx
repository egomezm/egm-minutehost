import type { Team } from '../state/session'
import { Standings } from './Standings'

interface Props {
  teams: Team[]
  round: number
  onNext: () => void
  onFinish: () => void
}

export function Leaderboard({ teams, round, onNext, onFinish }: Props) {
  return (
    <section aria-labelledby="board-title" className="mx-auto w-full max-w-5xl space-y-6">
      <h1 id="board-title" className="font-display text-6xl font-black">
        Leaderboard <span className="text-3xl text-muted">after round {round}</span>
      </h1>
      <Standings teams={teams} />
      <div className="flex justify-center gap-6">
        <button className="btn btn-primary btn-big" onClick={onNext}>
          Next Game (N) ⏭
        </button>
        <button className="btn btn-big" onClick={onFinish}>
          🏁 Finish game
        </button>
      </div>
    </section>
  )
}
