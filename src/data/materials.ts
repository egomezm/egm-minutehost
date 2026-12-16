import type { Game } from './types'

const NUMBER_WORDS = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve'
const QUANTITY = new RegExp(
  `^(?:\\d+(?:\\s*[-–]\\s*\\d+)?\\+?|(?:${NUMBER_WORDS})\\b|several|many|some|an?\\b)\\s+`,
)
const CONTAINER = /^(?:pairs?|rolls?|sheets?|pads?|piles?|boxe?s?|decks?|sets?)\s+of\s+/
const MODIFIERS = new Set([
  'empty',
  'plastic',
  'small',
  'large',
  'distinct',
  'mixed',
  'lightweight',
  'crumpled',
  'dry',
  'drinking',
  'playing',
  'similar',
  'soft',
])

function singularize(word: string): string {
  if (/(ch|sh|x|ss)es$/.test(word)) return word.slice(0, -2)
  if (/(ss|us|is)$/.test(word) || !word.endsWith('s')) return word
  return word.slice(0, -1)
}

/** Turns one free-text alternative (no "or"/commas) into a canonical key. */
function normalizePart(part: string): string {
  let text = part
    .toLowerCase()
    .replace(/\s+(?:as|with|to)\s+.*$/, '')
    .trim()
  for (let prev = ''; prev !== text;) {
    prev = text
    text = text.replace(QUANTITY, '').replace(CONTAINER, '')
  }
  const words = text.split(/\s+/).filter(Boolean)
  const stripped = words.filter((w) => !MODIFIERS.has(w))
  const kept =
    stripped.length === 0 || (stripped.length === 1 && stripped[0].startsWith('item'))
      ? words
      : stripped
  if (kept.length === 0) return ''
  kept[kept.length - 1] = singularize(kept[kept.length - 1])
  return kept.join(' ')
}

/**
 * Normalizes a free-text material (e.g. "1 cookie (Oreo works best)") into
 * one or more canonical keys. "A or B" lists yield one key per alternative.
 */
export function normalizeMaterial(raw: string): string[] {
  const withoutNotes = raw.replace(/\([^)]*\)/g, ' ')
  const keys = withoutNotes
    .split(/\s*,\s*(?:or\s+)?|\s+or\s+/i)
    .map(normalizePart)
    .filter(Boolean)
  return [...new Set(keys)]
}

export interface MaterialEntry {
  key: string
  name: string
  variants: string[]
  games: { id: string; title: string }[]
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function buildMaterialIndex(games: Game[]): MaterialEntry[] {
  const index = new Map<string, MaterialEntry>()
  for (const game of games) {
    for (const raw of game.materials) {
      for (const key of normalizeMaterial(raw)) {
        let entry = index.get(key)
        if (!entry) {
          entry = { key, name: capitalize(key), variants: [], games: [] }
          index.set(key, entry)
        }
        if (!entry.variants.includes(raw)) entry.variants.push(raw)
        if (!entry.games.some((g) => g.id === game.id)) {
          entry.games.push({ id: game.id, title: game.title })
        }
      }
    }
  }
  return [...index.values()].sort((a, b) => a.key.localeCompare(b.key))
}

export function searchMaterials(entries: MaterialEntry[], query: string): MaterialEntry[] {
  const q = query.trim().toLowerCase()
  if (!q) return entries
  return entries.filter(
    (e) =>
      e.key.includes(q) ||
      e.variants.some((v) => v.toLowerCase().includes(q)) ||
      e.games.some((g) => g.title.toLowerCase().includes(q)),
  )
}
