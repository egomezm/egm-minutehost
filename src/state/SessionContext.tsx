import { createContext, useContext, useEffect, useReducer } from 'react'
import type { Dispatch, ReactNode } from 'react'
import { createSession, sessionReducer, validateSession } from './session'
import type { Action, Session } from './session'
import { readStored, writeStored } from './storage'

const SessionContext = createContext<{ session: Session; dispatch: Dispatch<Action> } | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, dispatch] = useReducer(
    sessionReducer,
    undefined,
    () => readStored('session', validateSession) ?? createSession(),
  )

  useEffect(() => writeStored('session', session), [session])

  return <SessionContext.Provider value={{ session, dispatch }}>{children}</SessionContext.Provider>
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used inside SessionProvider')
  return ctx
}
