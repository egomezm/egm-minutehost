import { loadGames, parseGames } from './games'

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
