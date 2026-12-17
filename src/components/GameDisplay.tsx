import type { Game } from '../data/types'
import { useHost } from '../host/HostContext'

interface Props {
  game: Game
  onStartTimer: () => void
  onChange: () => void
}

// Text scales with viewport height so a whole game fits on one screen without scrolling.
const panelText = { fontSize: 'min(3.3vh, 2.25rem)', lineHeight: 1.25 }

export function GameDisplay({ game, onStartTimer, onChange }: Props) {
  const { say } = useHost()
  const readMaterials = () =>
    say(
      game.materials.length === 0
        ? 'You need nothing! Just you.'
        : `You need: ${game.materials.join(', ')}.`,
    )
  const readInstructions = () =>
    say(`How to play. ${game.instructions.map((t, i) => `Step ${i + 1}. ${t}`).join(' ')}`)
  const tags = [game.difficulty, ...game.category.filter((c) => c !== game.difficulty)]
  return (
    <section aria-labelledby="game-title" className="flex flex-col gap-3 lg:min-h-0 lg:flex-1">
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-6">
        <div>
          <h1
            id="game-title"
            className="fit-title font-display font-black text-accent"
            style={{ fontSize: 'min(8vh, 5.5rem)', lineHeight: 1.05 }}
          >
            {game.title}
          </h1>
          <p className="text-xl text-muted">{tags.join(' · ')}</p>
        </div>
        <button className="btn btn-sm shrink-0" onClick={onChange}>
          ⇄ Pick another
        </button>
      </div>

      <p className="fit-desc" style={{ fontSize: 'min(4vh, 2.75rem)', lineHeight: 1.2 }}>
        {game.description}
      </p>

      <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[1fr_2fr] lg:grid-rows-[minmax(0,1fr)] lg:gap-5">
        <div className="rounded-2xl border-2 border-border bg-surface p-4 lg:min-h-0 lg:overflow-y-auto">
          <div className="mb-1 flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-black text-accent2">You need</h2>
            <button
              className="btn btn-sm"
              onClick={readMaterials}
              aria-label="Read materials aloud"
            >
              🎙️ Read
            </button>
          </div>
          {game.materials.length === 0 ? (
            <p className="fit-text" style={panelText}>
              Nothing! Just you.
            </p>
          ) : (
            <ul className="fit-text list-inside list-disc space-y-1" style={panelText}>
              {game.materials.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border-2 border-border bg-surface p-4 lg:min-h-0 lg:overflow-y-auto">
          <div className="mb-1 flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-black text-accent2">How to play</h2>
            <button
              className="btn btn-sm"
              onClick={readInstructions}
              aria-label="Read instructions aloud"
            >
              🎙️ Read
            </button>
          </div>
          <ol className="fit-text list-inside list-decimal space-y-1" style={panelText}>
            {game.instructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="sticky bottom-0 -mx-4 flex justify-center bg-bg/90 px-4 py-2 sm:static sm:mx-0 sm:bg-transparent sm:p-0">
        <button className="btn btn-primary btn-big" onClick={onStartTimer}>
          ⏱ Start Timer <span className="hidden text-xl font-normal sm:inline">(Space)</span>
        </button>
      </div>
    </section>
  )
}
