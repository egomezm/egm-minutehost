import { useMemo } from 'react'
import { GamesGate } from '../components/GamesGate'
import { GroupBrowser } from '../components/GroupBrowser'
import type { Group } from '../components/GroupBrowser'
import { useMaterialIndex } from '../data/GamesContext'
import type { Game } from '../data/types'

function MaterialBrowser({ games }: { games: Game[] }) {
  const index = useMaterialIndex(games)
  const groups = useMemo<Group[]>(
    () =>
      index.map((m) => ({
        key: m.key,
        name: m.name,
        games: m.games,
        searchText: [m.key, ...m.variants, ...m.games.map((g) => g.title)].join('|').toLowerCase(),
        footer: m.variants.some((v) => v.toLowerCase() !== m.key) && (
          <p className="mt-3 text-base text-muted">Listed as: {m.variants.join(' · ')}</p>
        ),
      })),
    [index],
  )
  return <GroupBrowser groups={groups} noun="materials" placeholder="cups, balloons, cookie…" />
}

export function Materials() {
  return (
    <>
      <h1 className="mb-4 font-display text-6xl font-black">Materials</h1>
      <GamesGate>{(games) => <MaterialBrowser games={games} />}</GamesGate>
    </>
  )
}
