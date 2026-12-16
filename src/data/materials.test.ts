import { readFileSync } from 'node:fs'
import { buildMaterialIndex, normalizeMaterial, searchMaterials } from './materials'
import { filterByCategory, getCategories, parseGames } from './games'

const games = parseGames(JSON.parse(readFileSync('public/m2w-games.json', 'utf-8')))

describe('real game data', () => {
  it('loads 100 games and 17 categories', () => {
    expect(games).toHaveLength(100)
    expect(getCategories(games)).toHaveLength(17)
  })

  it('filters by category', () => {
    const solo = filterByCategory(games, 'Solo')
    expect(solo.length).toBeGreaterThan(0)
    expect(solo.every((g) => g.category.includes('Solo'))).toBe(true)
    expect(filterByCategory(games, null)).toHaveLength(100)
  })
})

describe('normalizeMaterial', () => {
  it.each([
    ['1 cookie (Oreo works best)', ['cookie']],
    ['2 cookies', ['cookie']],
    ['15–36 plastic cups', ['cup']],
    ['1–3 coins', ['coin']],
    ['40+ coins', ['coin']],
    ['Several pairs of socks', ['sock']],
    ['1 roll of toilet paper or paper towels', ['toilet paper', 'paper towel']],
    ['1 basket, bowl, or box', ['basket', 'bowl', 'box']],
    ['2 books or cups as supports', ['book', 'cup']],
    ['Straws with paper wrappers', ['straw']],
    ['Blindfold (optional)', ['blindfold']],
    ['Box of paper clips', ['paper clip']],
    ['Small items (marshmallows, cotton balls, candy)', ['small item']],
  ])('%s', (raw, expected) => {
    expect(normalizeMaterial(raw)).toEqual(expected)
  })
})

describe('buildMaterialIndex on the real data', () => {
  const index = buildMaterialIndex(games)

  it('merges near-duplicates into fewer unique materials', () => {
    const raw = new Set(games.flatMap((g) => g.materials))
    expect(raw.size).toBe(94)
    expect(index.length).toBeLessThan(raw.size)
  })

  it('produces clean, unique keys', () => {
    const keys = index.map((e) => e.key)
    expect(new Set(keys).size).toBe(keys.length)
    for (const key of keys) {
      expect(key).toMatch(/^[a-z][a-z' -]*$/)
    }
  })

  it('lists every game under at least one material', () => {
    const used = new Set(index.flatMap((e) => e.games.map((g) => g.id)))
    expect(used.size).toBe(games.filter((g) => g.materials.length > 0).length)
  })

  it('merges cup variants and keeps original text', () => {
    const cup = index.find((e) => e.key === 'cup')
    expect(cup).toBeDefined()
    expect(cup!.variants.length).toBeGreaterThan(3)
    expect(cup!.games.length).toBeGreaterThan(3)
  })

  it('searches by name, original text and game title', () => {
    expect(searchMaterials(index, 'oreo').map((e) => e.key)).toContain('cookie')
    expect(searchMaterials(index, 'ZZZ')).toHaveLength(0)
    expect(searchMaterials(index, '')).toHaveLength(index.length)
  })
})
