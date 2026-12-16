import { useEffect } from 'react'
import { useHost } from '../host/HostContext'
import { getWinners } from '../state/session'
import type { Team } from '../state/session'
import { Confetti } from './Confetti'
import { Standings } from './Standings'

export function Winner({ teams, onNewGame }: { teams: Team[]; onNewGame: () => void }) {
  const { say, play } = useHost()
  const winners = getWinners(teams)
  const names = winners.map((w) => w.name).join(' and ')

  useEffect(() => {
    play('win')
    say(winners.length > 1 ? `It's a tie! ${names} win!` : `${names} wins! Congratulations!`)
    // Announce once when the screen appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section
      aria-labelledby="winner-title"
      className="mx-auto w-full max-w-5xl space-y-6 text-center"
    >
      <Confetti />
      <p className="text-4xl font-bold text-accent2">
        {winners.length > 1 ? "It's a tie!" : 'The winner is'}
      </p>
      <h1
        id="winner-title"
        className="font-display font-black text-accent"
        style={{ fontSize: 'min(14vh, 8rem)', lineHeight: 1.05 }}
      >
        🏆 {names}
      </h1>
      <div className="text-left">
        <Standings teams={teams} />
      </div>
      <button className="btn btn-primary btn-big" onClick={onNewGame}>
        New game
      </button>
    </section>
  )
}
