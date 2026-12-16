import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { loadGames } from './games'
import { buildMaterialIndex } from './materials'
import type { Game } from './types'

type GamesState =
  { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; games: Game[] }

interface GamesContextValue {
  state: GamesState
  retry: () => void
}

const GamesContext = createContext<GamesContextValue | null>(null)

export function GamesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GamesState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    loadGames().then(
      (games) => !cancelled && setState({ status: 'ready', games }),
      (err: unknown) =>
        !cancelled &&
        setState({ status: 'error', message: err instanceof Error ? err.message : String(err) }),
    )
    return () => {
      cancelled = true
    }
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((a) => a + 1)
  }, [])

  const value = useMemo(() => ({ state, retry }), [state, retry])
  return <GamesContext.Provider value={value}>{children}</GamesContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useGamesState(): GamesContextValue {
  const ctx = useContext(GamesContext)
  if (!ctx) throw new Error('useGamesState must be used inside GamesProvider')
  return ctx
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMaterialIndex(games: Game[]) {
  return useMemo(() => buildMaterialIndex(games), [games])
}
