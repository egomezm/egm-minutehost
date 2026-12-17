import { createSession, getWinners, sessionReducer, validateSession } from './session'
import type { Action, Session } from './session'

const run = (s: Session, ...actions: Action[]) => actions.reduce(sessionReducer, s)

describe('teams', () => {
  it('keeps between 2 and 8 teams', () => {
    let s = createSession()
    expect(s.teams).toHaveLength(2)
    expect(run(s, { type: 'removeTeam', id: s.teams[0].id }).teams).toHaveLength(2)
    for (let i = 0; i < 10; i++) s = run(s, { type: 'addTeam' })
    expect(s.teams).toHaveLength(8)
    expect(new Set(s.teams.map((t) => t.id)).size).toBe(8)
  })

  it('trims, limits and defaults names when starting', () => {
    const s0 = createSession()
    const s = run(
      s0,
      { type: 'renameTeam', id: s0.teams[0].id, name: 'x'.repeat(50) },
      { type: 'renameTeam', id: s0.teams[1].id, name: '   ' },
      { type: 'startGame' },
    )
    expect(s.teams[0].name).toHaveLength(24)
    expect(s.teams[1].name).toBe('Team 2')
    expect(s.phase).toBe('playing')
  })
})

describe('scoring', () => {
  it('adds a point for pass and corrects a changed mark', () => {
    const s0 = run(createSession(), { type: 'startGame' }, { type: 'selectGame', id: '1' })
    const id = s0.teams[0].id
    const pass = run(s0, { type: 'setResult', teamId: id, result: 'pass' })
    expect(pass.teams[0].score).toBe(1)
    expect(run(pass, { type: 'setResult', teamId: id, result: 'pass' }).teams[0].score).toBe(1)
    expect(run(pass, { type: 'setResult', teamId: id, result: 'fail' }).teams[0].score).toBe(0)
  })

  it('keeps a per-round history of games and results, updating on re-score', () => {
    const s0 = run(createSession(), { type: 'startGame' }, { type: 'selectGame', id: '7' })
    const [a, b] = s0.teams
    const s = run(
      s0,
      { type: 'setResult', teamId: a.id, result: 'fail' },
      { type: 'setResult', teamId: a.id, result: 'pass' },
      { type: 'setResult', teamId: b.id, result: 'fail' },
      { type: 'nextRound' },
      { type: 'selectGame', id: '9' },
      { type: 'setResult', teamId: b.id, result: 'pass' },
    )
    expect(s.history).toEqual([
      { round: 1, gameId: '7', results: { [a.id]: 'pass', [b.id]: 'fail' } },
      { round: 2, gameId: '9', results: { [b.id]: 'pass' } },
    ])
  })

  it('nextRound resets the turn, records the game and clears results', () => {
    const s0 = run(createSession(), { type: 'startGame' }, { type: 'selectGame', id: '7' })
    const s = run(
      s0,
      { type: 'setResult', teamId: s0.teams[0].id, result: 'pass' },
      { type: 'nextRound' },
    )
    expect(s).toMatchObject({
      round: 2,
      turnIndex: 0,
      playedGameIds: ['7'],
      currentGameId: null,
      results: {},
    })
    const t = run(s0, { type: 'nextTurn' })
    expect(t.turnIndex).toBe(1)
    expect(run(t, { type: 'nextTurn' }).turnIndex).toBe(1)
    expect(run(t, { type: 'nextRound' }).turnIndex).toBe(0)
  })

  it('finds tied winners', () => {
    const s = run(createSession(), { type: 'addTeam' })
    const [a, b] = s.teams
    const scored = {
      ...s,
      teams: s.teams.map((t) => (t === a || t === b ? { ...t, score: 3 } : t)),
    }
    expect(getWinners(scored.teams).map((t) => t.id)).toEqual([a.id, b.id])
  })
})

describe('validateSession', () => {
  it('round-trips a valid session', () => {
    const s = createSession()
    expect(validateSession(JSON.parse(JSON.stringify(s)))).toEqual(s)
  })

  it.each([
    ['not an object', 'x'],
    ['too few teams', (s: Session) => ({ ...s, teams: s.teams.slice(0, 1) })],
    ['bad phase', (s: Session) => ({ ...s, phase: 'weird' })],
    ['turn index out of range', (s: Session) => ({ ...s, turnIndex: 5 })],
    [
      'negative score',
      (s: Session) => ({ ...s, teams: [{ ...s.teams[0], score: -1 }, s.teams[1]] }),
    ],
    [
      'bad color',
      (s: Session) => ({ ...s, teams: [{ ...s.teams[0], color: 'url(x)' }, s.teams[1]] }),
    ],
  ])('rejects %s', (_label, mutate) => {
    const s = createSession()
    expect(validateSession(typeof mutate === 'function' ? mutate(s) : mutate)).toBeNull()
  })
})
