import type { ReactNode } from 'react'
import { useGamesState } from '../data/GamesContext'
import type { Game } from '../data/types'

/** Renders children once games are loaded; otherwise a loading or retry screen. */
export function GamesGate({ children }: { children: (games: Game[]) => ReactNode }) {
  const { state, retry } = useGamesState()
  if (state.status === 'loading') {
    return (
      <p role="status" className="text-4xl">
        Loading games…
      </p>
    )
  }
  if (state.status === 'error') {
    return (
      <div role="alert" className="space-y-4 text-3xl">
        <p>Could not load the games: {state.message}</p>
        <button className="btn btn-primary" onClick={retry}>
          Retry
        </button>
      </div>
    )
  }
  return <>{children(state.games)}</>
}
