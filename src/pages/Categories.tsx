import { useMemo } from 'react'
import { Link } from 'react-router'
import { GamesGate } from '../components/GamesGate'
import { GroupBrowser } from '../components/GroupBrowser'
import type { Group } from '../components/GroupBrowser'
import { getCategories } from '../data/games'
import type { Game } from '../data/types'

function CategoryBrowser({ games }: { games: Game[] }) {
  const groups = useMemo<Group[]>(
    () =>
      getCategories(games).map((c) => {
        const inCategory = games.filter((g) => g.category.includes(c.name))
        return {
          key: c.name,
          name: c.name,
          games: inCategory,
          searchText: [c.name, ...inCategory.map((g) => g.title)].join('|').toLowerCase(),
          footer: (
            <Link
              to={`/play?category=${encodeURIComponent(c.name)}`}
              className="btn btn-primary btn-sm mt-3 inline-block"
            >
              ▶ Play {c.name} games
            </Link>
          ),
        }
      }),
    [games],
  )
  return <GroupBrowser groups={groups} noun="categories" placeholder="easy, team, balloon…" />
}

export function Categories() {
  return (
    <>
      <h1 className="mb-4 font-display text-6xl font-black">Categories</h1>
      <GamesGate>{(games) => <CategoryBrowser games={games} />}</GamesGate>
    </>
  )
}
