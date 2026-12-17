import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'

export interface Group {
  key: string
  name: string
  games: { id: string; title: string }[]
  /** Lower-case text the search box matches against. */
  searchText: string
  /** Extra content shown under the game capsules. */
  footer?: ReactNode
}

type SortMode = 'alpha-asc' | 'alpha-desc' | 'used-desc' | 'used-asc'

const SORTS: { value: SortMode; label: string }[] = [
  { value: 'alpha-asc', label: 'Alphabetical (A–Z)' },
  { value: 'alpha-desc', label: 'Alphabetical (Z–A)' },
  { value: 'used-desc', label: 'Most used first' },
  { value: 'used-asc', label: 'Least used first' },
]

export function sortGroups(groups: Group[], mode: SortMode): Group[] {
  const alpha = (a: Group, b: Group) => a.name.localeCompare(b.name)
  const used = (a: Group, b: Group) => a.games.length - b.games.length
  const compare: Record<SortMode, (a: Group, b: Group) => number> = {
    'alpha-asc': alpha,
    'alpha-desc': (a, b) => alpha(b, a),
    'used-desc': (a, b) => used(b, a) || alpha(a, b),
    'used-asc': (a, b) => used(a, b) || alpha(a, b),
  }
  return [...groups].sort(compare[mode])
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 transition-transform ${open ? 'rotate-90' : ''}`}
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  )
}

function GroupCard({
  group,
  open,
  onToggle,
}: {
  group: Group
  open: boolean
  onToggle: () => void
}) {
  const navigate = useNavigate()
  const bodyId = useId()
  const count = group.games.length
  return (
    <li className="rounded-2xl border-2 border-border bg-surface transition-colors hover:border-accent">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={onToggle}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left"
        >
          <Chevron open={open} />
          <span className="min-w-0 flex-1 font-display text-2xl leading-tight font-black text-accent">
            {group.name}
          </span>
          <span
            className="shrink-0 rounded-full bg-accent2/15 px-3 py-0.5 text-lg font-bold text-accent2 tabular-nums"
            aria-label={`Used in ${count} ${count === 1 ? 'game' : 'games'}`}
          >
            {count}
          </span>
        </button>
      </h2>
      {open && (
        <div id={bodyId} className="border-t-2 border-border px-4 pt-3 pb-4">
          <ul className="flex flex-wrap gap-1.5">
            {group.games.map((g) => (
              <li key={g.id}>
                <button
                  type="button"
                  className="btn chip"
                  onClick={() => navigate(`/play?game=${encodeURIComponent(g.id)}`)}
                >
                  {g.title}
                </button>
              </li>
            ))}
          </ul>
          {group.footer}
        </div>
      )}
    </li>
  )
}

interface Props {
  groups: Group[]
  noun: string
  placeholder: string
}

export function GroupBrowser({ groups, noun, placeholder }: Props) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortMode>('alpha-asc')
  const [openKeys, setOpenKeys] = useState<Set<string>>(new Set())

  const q = query.trim().toLowerCase()
  const visible = sortGroups(q ? groups.filter((g) => g.searchText.includes(q)) : groups, sort)
  const allOpen = visible.length > 0 && visible.every((g) => openKeys.has(g.key))

  const toggle = (key: string) =>
    setOpenKeys((prev) => {
      const next = new Set(prev)
      if (!next.delete(key)) next.add(key)
      return next
    })
  const toggleAll = () =>
    setOpenKeys((prev) => {
      const next = new Set(prev)
      for (const g of visible) {
        if (allOpen) next.delete(g.key)
        else next.add(g.key)
      }
      return next
    })

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <label className="flex min-w-72 flex-1 items-center gap-3 text-xl font-bold">
          Search
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="min-w-0 flex-1 rounded-xl border-2 border-border bg-surface px-4 py-2 text-xl"
          />
        </label>
        <label className="flex items-center gap-3 text-xl font-bold">
          Sort
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="rounded-xl border-2 border-border bg-surface px-4 py-2 text-xl"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn-sm" onClick={toggleAll} disabled={!visible.length}>
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
        <p className="text-xl text-muted" aria-live="polite">
          {visible.length} of {groups.length} {noun}
        </p>
      </div>
      {visible.length === 0 && (
        <p className="text-2xl">
          No {noun} match “{query}”.
        </p>
      )}
      <ul className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((g) => (
          <GroupCard
            key={g.key}
            group={g}
            open={openKeys.has(g.key)}
            onToggle={() => toggle(g.key)}
          />
        ))}
      </ul>
    </>
  )
}
