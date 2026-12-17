import { Link, useNavigate } from 'react-router'
import { GamesGate } from '../components/GamesGate'
import { Leaderboard } from '../components/Leaderboard'
import { useSession } from '../state/SessionContext'
import type { Game } from '../data/types'

function Board({ games }: { games: Game[] }) {
  const { session, dispatch } = useSession()
  const navigate = useNavigate()
  if (session.phase === 'setup') {
    return (
      <section className="mx-auto w-full max-w-3xl space-y-6 text-center">
        <h1 className="font-display text-6xl font-black">Leaderboard</h1>
        <p className="text-3xl text-muted">No game in progress yet. Set up your teams to start.</p>
        <Link to="/play" className="btn btn-primary btn-big inline-block">
          Start playing
        </Link>
      </section>
    )
  }
  const scored = Math.max(0, ...session.history.map((h) => h.round))
  // Once the current round has been scored, continuing means moving on to a new game.
  const roundScored = Object.keys(session.results).length > 0
  const next = () => {
    if (session.phase === 'playing' && roundScored) dispatch({ type: 'nextRound' })
    navigate('/play')
  }
  return (
    <Leaderboard
      teams={session.teams}
      history={session.history}
      titleOf={(id) => games.find((g) => g.id === id)?.title ?? id}
      round={scored}
      onNext={session.phase === 'playing' ? next : undefined}
      nextLabel={roundScored ? 'Next Game ⏭' : 'Continue ▶'}
    />
  )
}

export function LeaderboardPage() {
  return <GamesGate>{(games) => <Board games={games} />}</GamesGate>
}
