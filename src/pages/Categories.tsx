import { Link } from 'react-router'
import { GamesGate } from '../components/GamesGate'
import { getCategories } from '../data/games'

export function Categories() {
  return (
    <>
      <h1 className="mb-4 font-display text-6xl font-black">Categories</h1>
      <GamesGate>
        {(games) => (
          <ul className="grid grid-cols-2 gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {getCategories(games).map((c) => (
              <li key={c.name}>
                <Link
                  to={`/play?category=${encodeURIComponent(c.name)}`}
                  className="flex h-full flex-col rounded-2xl border-2 border-border bg-surface p-5 hover:border-accent hover:underline"
                >
                  <span className="font-display text-4xl font-black text-accent">{c.name}</span>
                  <span className="text-xl text-muted">
                    {c.count} {c.count === 1 ? 'game' : 'games'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </GamesGate>
    </>
  )
}
