export const MIN_TEAMS = 2
export const MAX_TEAMS = 8
export const MAX_NAME_LENGTH = 24

export const TEAM_COLORS = [
  '#ef4444',
  '#f59e0b',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#a855f7',
  '#ec4899',
  '#94a3b8',
]

export type Phase = 'setup' | 'playing' | 'finished'
export type Result = 'pass' | 'fail'

export interface Team {
  id: string
  name: string
  score: number
  color: string
}

/** Points awarded per team for one game in one round. */
export interface RoundEntry {
  round: number
  gameId: string
  results: Record<string, Result>
}

export interface Session {
  phase: Phase
  teams: Team[]
  playedGameIds: string[]
  currentGameId: string | null
  /** 1-based round number. */
  round: number
  /** Index of the team whose turn it is (turns mode). */
  turnIndex: number
  /** Results recorded for the current round, by team id. */
  results: Record<string, Result>
  history: RoundEntry[]
}

export type Action =
  | { type: 'addTeam' }
  | { type: 'removeTeam'; id: string }
  | { type: 'renameTeam'; id: string; name: string }
  | { type: 'startGame' }
  | { type: 'selectGame'; id: string | null }
  | { type: 'setResult'; teamId: string; result: Result }
  | { type: 'nextTurn' }
  | { type: 'nextRound' }
  | { type: 'finish' }
  | { type: 'newGame' }

let counter = 0
const newId = () => `t${Date.now().toString(36)}${(counter++).toString(36)}`

const makeTeam = (index: number): Team => ({
  id: newId(),
  name: `Team ${index + 1}`,
  score: 0,
  color: TEAM_COLORS[index % TEAM_COLORS.length],
})

export function createSession(): Session {
  return {
    phase: 'setup',
    teams: [makeTeam(0), makeTeam(1)],
    playedGameIds: [],
    currentGameId: null,
    round: 1,
    turnIndex: 0,
    results: {},
    history: [],
  }
}

function upsertHistory(state: Session, teamId: string, result: Result): RoundEntry[] {
  const gameId = state.currentGameId
  if (!gameId) return state.history
  const index = state.history.findIndex((h) => h.round === state.round && h.gameId === gameId)
  if (index === -1) {
    return [...state.history, { round: state.round, gameId, results: { [teamId]: result } }]
  }
  return state.history.map((h, i) =>
    i === index ? { ...h, results: { ...h.results, [teamId]: result } } : h,
  )
}

export function sessionReducer(state: Session, action: Action): Session {
  switch (action.type) {
    case 'addTeam':
      if (state.teams.length >= MAX_TEAMS) return state
      return { ...state, teams: [...state.teams, makeTeam(state.teams.length)] }
    case 'removeTeam': {
      if (state.teams.length <= MIN_TEAMS) return state
      const teams = state.teams.filter((t) => t.id !== action.id)
      return { ...state, teams, turnIndex: state.turnIndex % teams.length }
    }
    case 'renameTeam':
      return {
        ...state,
        teams: state.teams.map((t) =>
          t.id === action.id ? { ...t, name: action.name.slice(0, MAX_NAME_LENGTH) } : t,
        ),
      }
    case 'startGame':
      return {
        ...state,
        phase: 'playing',
        teams: state.teams.map((t, i) => ({ ...t, name: t.name.trim() || `Team ${i + 1}` })),
      }
    case 'selectGame':
      return { ...state, currentGameId: action.id, results: {} }
    case 'setResult': {
      const previous = state.results[action.teamId]
      if (previous === action.result) return state
      const delta = (action.result === 'pass' ? 1 : 0) - (previous === 'pass' ? 1 : 0)
      return {
        ...state,
        teams: state.teams.map((t) =>
          t.id === action.teamId ? { ...t, score: t.score + delta } : t,
        ),
        results: { ...state.results, [action.teamId]: action.result },
        history: upsertHistory(state, action.teamId, action.result),
      }
    }
    case 'nextTurn':
      return { ...state, turnIndex: Math.min(state.turnIndex + 1, state.teams.length - 1) }
    case 'nextRound':
      return {
        ...state,
        round: state.round + 1,
        turnIndex: 0,
        playedGameIds: state.currentGameId
          ? [...new Set([...state.playedGameIds, state.currentGameId])]
          : state.playedGameIds,
        currentGameId: null,
        results: {},
      }
    case 'finish':
      return { ...state, phase: 'finished' }
    case 'newGame':
      return createSession()
  }
}

/** Teams with the highest score (several when tied). */
export function getWinners(teams: Team[]): Team[] {
  const top = Math.max(...teams.map((t) => t.score))
  return teams.filter((t) => t.score === top)
}

export function rankTeams(teams: Team[]): Team[] {
  return [...teams].sort((a, b) => b.score - a.score)
}

export function validateSession(value: unknown): Session | null {
  if (typeof value !== 'object' || value === null) return null
  const v = value as Record<string, unknown>
  if (!Array.isArray(v.teams) || v.teams.length < MIN_TEAMS || v.teams.length > MAX_TEAMS) {
    return null
  }
  const teams: Team[] = []
  for (const raw of v.teams) {
    const t = raw as Record<string, unknown> | null
    if (
      !t ||
      typeof t.id !== 'string' ||
      typeof t.name !== 'string' ||
      typeof t.color !== 'string' ||
      !/^#[0-9a-f]{6}$/i.test(t.color) ||
      typeof t.score !== 'number' ||
      !Number.isInteger(t.score) ||
      t.score < 0
    ) {
      return null
    }
    teams.push({ id: t.id, name: t.name.slice(0, MAX_NAME_LENGTH), score: t.score, color: t.color })
  }
  if (new Set(teams.map((t) => t.id)).size !== teams.length) return null
  if (v.phase !== 'setup' && v.phase !== 'playing' && v.phase !== 'finished') return null
  if (!Array.isArray(v.playedGameIds) || !v.playedGameIds.every((x) => typeof x === 'string')) {
    return null
  }
  if (v.currentGameId !== null && typeof v.currentGameId !== 'string') return null
  if (typeof v.round !== 'number' || !Number.isInteger(v.round) || v.round < 1) return null
  if (typeof v.turnIndex !== 'number' || !Number.isInteger(v.turnIndex)) return null
  if (v.turnIndex < 0 || v.turnIndex >= teams.length) return null

  const results: Record<string, Result> = {}
  if (typeof v.results !== 'object' || v.results === null) return null
  for (const [id, r] of Object.entries(v.results)) {
    if (teams.some((t) => t.id === id) && (r === 'pass' || r === 'fail')) results[id] = r
  }
  return {
    phase: v.phase,
    teams,
    playedGameIds: v.playedGameIds as string[],
    currentGameId: v.currentGameId as string | null,
    round: v.round,
    turnIndex: v.turnIndex,
    results,
    history: validateHistory(v.history, teams),
  }
}

function validateHistory(value: unknown, teams: Team[]): RoundEntry[] {
  if (!Array.isArray(value)) return []
  const entries: RoundEntry[] = []
  for (const raw of value) {
    const h = raw as Record<string, unknown> | null
    if (!h || typeof h.gameId !== 'string' || typeof h.round !== 'number') continue
    if (typeof h.results !== 'object' || h.results === null) continue
    const results: Record<string, Result> = {}
    for (const [id, r] of Object.entries(h.results)) {
      if (teams.some((t) => t.id === id) && (r === 'pass' || r === 'fail')) results[id] = r
    }
    entries.push({ round: h.round, gameId: h.gameId, results })
  }
  return entries
}
