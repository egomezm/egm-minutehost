import type { Game } from './types'

const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((s) => typeof s === 'string')

export function isGame(v: unknown): v is Game {
  if (typeof v !== 'object' || v === null) return false
  const g = v as Record<string, unknown>
  return (
    typeof g.id === 'string' &&
    typeof g.title === 'string' &&
    typeof g.description === 'string' &&
    typeof g.difficulty === 'string' &&
    isStringArray(g.category) &&
    isStringArray(g.materials) &&
    isStringArray(g.instructions) &&
    g.instructions.length > 0
  )
}

/** Keeps valid games and logs the invalid ones. */
export function parseGames(data: unknown): Game[] {
  if (!Array.isArray(data)) throw new Error('Game data must be an array')
  const games: Game[] = []
  data.forEach((item, index) => {
    if (isGame(item)) games.push(item)
    else console.warn(`Skipping invalid game entry at index ${index}`)
  })
  if (games.length === 0) throw new Error('No valid games found')
  return games
}

export async function loadGames(
  url = `${import.meta.env.BASE_URL}m2w-games.json`,
): Promise<Game[]> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Could not load games (HTTP ${res.status})`)
  return parseGames(await res.json())
}

export interface CategoryInfo {
  name: string
  count: number
}

export function getCategories(games: Game[]): CategoryInfo[] {
  const counts = new Map<string, number>()
  for (const g of games) for (const c of g.category) counts.set(c, (counts.get(c) ?? 0) + 1)
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function filterByCategory(games: Game[], category: string | null): Game[] {
  return category ? games.filter((g) => g.category.includes(category)) : games
}

/** Random game from `games`, preferring unplayed ones and never the current one when avoidable. */
export function pickRandomGame(
  games: Game[],
  playedIds: string[],
  currentId: string | null,
  rng: () => number = Math.random,
): Game | null {
  const notCurrent = games.filter((g) => g.id !== currentId)
  const pool = notCurrent.length > 0 ? notCurrent : games
  const unplayed = pool.filter((g) => !playedIds.includes(g.id))
  const choices = unplayed.length > 0 ? unplayed : pool
  return choices.length > 0 ? choices[Math.floor(rng() * choices.length)] : null
}
