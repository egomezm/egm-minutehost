import { useHost } from '../host/HostContext'
import { useSession } from '../state/SessionContext'
import { MAX_NAME_LENGTH, MAX_TEAMS, MIN_TEAMS } from '../state/session'
import { useSettings } from '../state/SettingsContext'
import type { TurnMode } from '../state/SettingsContext'

const MODES: { value: TurnMode; label: string; hint: string }[] = [
  { value: 'turns', label: 'Turns', hint: 'One team plays each round' },
  { value: 'simultaneous', label: 'Simultaneous', hint: 'All teams play at once' },
]

export function TeamSetup({ onStart }: { onStart: () => void }) {
  const { session, dispatch } = useSession()
  const { settings, update } = useSettings()
  const { say } = useHost()

  const start = () => {
    dispatch({ type: 'startGame' })
    say(`Let's play! ${session.teams.length} teams are ready.`)
    onStart()
  }

  return (
    <section aria-labelledby="setup-title" className="mx-auto w-full max-w-5xl space-y-6">
      <h1 id="setup-title" className="font-display text-6xl font-black">
        Team setup
      </h1>

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {session.teams.map((team, i) => (
          <li
            key={team.id}
            className="flex items-center gap-3 rounded-2xl border-2 bg-surface p-3"
            style={{ borderColor: team.color }}
          >
            <label className="flex min-w-0 flex-1 items-center gap-3 text-xl font-bold">
              <span className="sr-only">Team {i + 1} name</span>
              <span aria-hidden="true" className="text-3xl">
                {i + 1}
              </span>
              <input
                value={team.name}
                maxLength={MAX_NAME_LENGTH}
                onChange={(e) =>
                  dispatch({ type: 'renameTeam', id: team.id, name: e.target.value })
                }
                className="min-w-0 flex-1 rounded-lg border-2 border-border bg-bg px-3 py-1 text-2xl"
              />
            </label>
            <button
              className="btn"
              disabled={session.teams.length <= MIN_TEAMS}
              onClick={() => dispatch({ type: 'removeTeam', id: team.id })}
              aria-label={`Remove ${team.name || `team ${i + 1}`}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-4 sm:gap-6">
        <button
          className="btn"
          disabled={session.teams.length >= MAX_TEAMS}
          onClick={() => dispatch({ type: 'addTeam' })}
        >
          ＋ Add team ({session.teams.length}/{MAX_TEAMS})
        </button>

        <fieldset className="flex w-full items-stretch gap-3 sm:w-auto">
          <legend className="sr-only">Play mode</legend>
          {MODES.map((m) => (
            <label
              key={m.value}
              className={`flex-1 cursor-pointer rounded-2xl border-2 px-4 py-2 text-xl font-bold ${
                settings.turnMode === m.value
                  ? 'border-accent bg-accent text-on-accent'
                  : 'border-border bg-surface'
              }`}
            >
              <input
                type="radio"
                name="turnMode"
                className="sr-only"
                checked={settings.turnMode === m.value}
                onChange={() => update({ turnMode: m.value })}
              />
              {settings.turnMode === m.value && <span aria-hidden="true">✔ </span>}
              {m.label}
              <span className="block text-base font-normal">{m.hint}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="flex justify-center">
        <button className="btn btn-primary btn-big" onClick={start}>
          Start Game
        </button>
      </div>
    </section>
  )
}
