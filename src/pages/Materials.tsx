import { useState } from 'react'
import { Link } from 'react-router'
import { GamesGate } from '../components/GamesGate'
import { useMaterialIndex } from '../data/GamesContext'
import { searchMaterials } from '../data/materials'
import type { Game } from '../data/types'

function MaterialGrid({ games }: { games: Game[] }) {
  const index = useMaterialIndex(games)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'alpha' | 'used'>('alpha')
  const results = [...searchMaterials(index, query)].sort((a, b) =>
    sort === 'used'
      ? b.games.length - a.games.length || a.name.localeCompare(b.name)
      : a.name.localeCompare(b.name),
  )

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-6">
        <label className="flex flex-1 items-center gap-4 text-2xl font-bold">
          Search
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="cups, balloons, cookie…"
            className="min-w-0 flex-1 rounded-xl border-2 border-border bg-surface px-4 py-2 text-2xl"
          />
        </label>
        <label className="flex items-center gap-4 text-2xl font-bold">
          Sort
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value === 'used' ? 'used' : 'alpha')}
            className="rounded-xl border-2 border-border bg-surface px-4 py-2 text-2xl"
          >
            <option value="alpha">Alphabetical (A–Z)</option>
            <option value="used">Most used in games</option>
          </select>
        </label>
        <p className="text-2xl text-muted" aria-live="polite">
          {results.length} of {index.length} materials
        </p>
      </div>
      {results.length === 0 && <p className="text-3xl">No materials match “{query}”.</p>}
      <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {results.map((m) => (
          <li key={m.key} className="rounded-2xl border-2 border-border bg-surface p-5">
            <h2 className="font-display text-3xl font-black text-accent">{m.name}</h2>
            <p className="text-lg text-muted">
              Used in {m.games.length} {m.games.length === 1 ? 'game' : 'games'}
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {m.games.map((g) => (
                <li key={g.id}>
                  <Link
                    to={`/play?game=${encodeURIComponent(g.id)}`}
                    className="inline-block rounded-full border-2 border-accent2 px-3 py-0.5 text-lg font-bold text-accent2 hover:underline"
                  >
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
            {m.variants.some((v) => v.toLowerCase() !== m.key) && (
              <p className="mt-3 text-base text-muted">Listed as: {m.variants.join(' · ')}</p>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

export function Materials() {
  return (
    <>
      <h1 className="mb-4 font-display text-6xl font-black">Materials</h1>
      <GamesGate>{(games) => <MaterialGrid games={games} />}</GamesGate>
    </>
  )
}
