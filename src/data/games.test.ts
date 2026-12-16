import { loadGames, parseGames, pickRandomGame } from './games'

const valid = {
  id: '1',
  title: 'T',
  category: ['A'],
  materials: [],
  description: 'd',
  instructions: ['do it'],
  difficulty: 'Easy',
}

describe('parseGames', () => {
  it('skips and logs invalid entries', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(parseGames([valid, { id: 2 }, null])).toEqual([valid])
    expect(warn).toHaveBeenCalledTimes(2)
    warn.mockRestore()
  })

  it('throws when nothing valid remains', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => parseGames([{}])).toThrow()
    expect(() => parseGames({})).toThrow()
  })
})

describe('loadGames', () => {
  it('rejects on HTTP errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404 }))
    await expect(loadGames()).rejects.toThrow('404')
    vi.unstubAllGlobals()
  })
})

describe('pickRandomGame', () => {
  const mk = (id: string) => ({ ...valid, id })
  const games = [mk('1'), mk('2'), mk('3')]

  it('prefers unplayed games and avoids the current one', () => {
    for (let i = 0; i < 20; i++) expect(pickRandomGame(games, ['1'], '2')?.id).toBe('3')
  })

  it('falls back to repeats once everything was played, and handles empty lists', () => {
    expect(pickRandomGame(games, ['1', '2', '3'], null, () => 0)?.id).toBe('1')
    expect(pickRandomGame([mk('1')], [], '1')?.id).toBe('1')
    expect(pickRandomGame([], [], null)).toBeNull()
  })
})
