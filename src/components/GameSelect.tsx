import { useMemo, useState } from 'react'
import type { CategoryInfo } from '../data/games'
import type { Game } from '../data/types'

type SortMode =
  'default' | 'alpha-asc' | 'alpha-desc' | 'used-desc' | 'used-asc' | 'diff-asc' | 'diff-desc'

const SORTS: { value: SortMode; label: string }[] = [
  { value: 'default', label: 'Default order' },
  { value: 'alpha-asc', label: 'A–Z' },
  { value: 'alpha-desc', label: 'Z–A' },
  { value: 'used-desc', label: 'More materials first' },
  { value: 'used-asc', label: 'Fewer materials first' },
  { value: 'diff-asc', label: 'Easiest first' },
  { value: 'diff-desc', label: 'Hardest first' },
]

const LEVELS = ['easy', 'medium', 'hard']
const level = (g: Game) => {
  const i = LEVELS.indexOf(g.difficulty.toLowerCase())
  return i === -1 ? LEVELS.length : i
}

interface Props {
  games: Game[]
  categories: CategoryInfo[]
  category: string | null
  onCategoryChange: (category: string | null) => void
  onPick: (game: Game) => void
  onRandom: () => void
  playedIds: string[]
}

export function GameSelect({
  games,
  categories,
  category,
  onCategoryChange,
  onPick,
  onRandom,
  playedIds,
}: Props) {
  const [sort, setSort] = useState<SortMode>('default')
  const sorted = useMemo(() => {
    const alpha = (a: Game, b: Game) => a.title.localeCompare(b.title)
    const used = (g: Game) => g.materials.length
    const by: Record<SortMode, ((a: Game, b: Game) => number) | null> = {
      default: null,
      'alpha-asc': alpha,
      'alpha-desc': (a, b) => alpha(b, a),
      'used-desc': (a, b) => used(b) - used(a) || alpha(a, b),
      'used-asc': (a, b) => used(a) - used(b) || alpha(a, b),
      'diff-asc': (a, b) => level(a) - level(b) || alpha(a, b),
      'diff-desc': (a, b) => level(b) - level(a) || alpha(a, b),
    }
    const cmp = by[sort]
    return cmp ? [...games].sort(cmp) : games
  }, [games, sort])

  return (
    <section aria-labelledby="select-title" className="flex flex-col gap-4 lg:min-h-0 lg:flex-1">
      <h1 id="select-title" className="font-display text-6xl font-black">
        Pick the next challenge
      </h1>
      <div className="flex flex-wrap items-center gap-3 sm:gap-6">
        <button className="btn btn-primary btn-big w-full sm:w-auto" onClick={onRandom}>
          🎲 Random game <span className="hidden text-xl font-normal sm:inline">(Space)</span>
        </button>
        <label className="flex w-full items-center justify-between gap-3 text-xl font-bold sm:w-auto sm:text-2xl">
          Category
          <select
            value={category ?? ''}
            onChange={(e) => onCategoryChange(e.target.value || null)}
            className="min-w-0 rounded-lg border-2 border-border bg-surface px-3 py-1 text-xl sm:text-2xl"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} ({c.count})
              </option>
            ))}
          </select>
        </label>
        <label className="flex w-full items-center justify-between gap-3 text-xl font-bold sm:w-auto sm:text-2xl">
          Sort
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="min-w-0 rounded-lg border-2 border-border bg-surface px-3 py-1 text-xl sm:text-2xl"
          >
            {SORTS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <p className="text-2xl text-muted">{games.length} games</p>
      </div>
      <ul className="grid grid-cols-1 content-start gap-3 md:grid-cols-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto xl:grid-cols-3">
        {sorted.map((g) => (
          <li key={g.id}>
            <button
              className="btn h-full w-full flex-col items-start !rounded-2xl text-left"
              onClick={() => onPick(g)}
            >
              <span className="text-2xl">
                {g.title}
                {playedIds.includes(g.id) && (
                  <span className="text-base text-muted"> ✓ played</span>
                )}
              </span>
              <span className="text-base font-normal text-muted">
                {g.difficulty} · {g.category.join(', ')}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
