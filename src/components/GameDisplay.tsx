import type { Game } from '../data/types'

interface Props {
  game: Game
  teamLabel: string
  onStartTimer: () => void
  onChange: () => void
}

export function GameDisplay({ game, teamLabel, onStartTimer, onChange }: Props) {
  return (
    <section aria-labelledby="game-title" className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1
            id="game-title"
            className="font-display font-black text-accent"
            style={{ fontSize: 'min(9vh, 6rem)', lineHeight: 1.05 }}
          >
            {game.title}
          </h1>
          <p className="text-2xl text-muted">
            {game.difficulty} · {game.category.join(', ')}
            {teamLabel && <> · {teamLabel}</>}
          </p>
        </div>
        <button className="btn shrink-0" onClick={onChange}>
          ⇄ Pick another
        </button>
      </div>

      <p className="text-4xl leading-snug">{game.description}</p>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[1fr_2fr]">
        <div className="rounded-2xl border-2 border-border bg-surface p-5">
          <h2 className="mb-2 font-display text-3xl font-black text-accent2">You need</h2>
          {game.materials.length === 0 ? (
            <p className="text-3xl">Nothing! Just you.</p>
          ) : (
            <ul className="list-inside list-disc space-y-1 text-3xl">
              {game.materials.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="min-h-0 overflow-y-auto rounded-2xl border-2 border-border bg-surface p-5">
          <h2 className="mb-2 font-display text-3xl font-black text-accent2">How to play</h2>
          <ol className="list-inside list-decimal space-y-2 text-3xl">
            {game.instructions.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="flex justify-center">
        <button className="btn btn-primary btn-big" onClick={onStartTimer}>
          ⏱ Start Timer <span className="text-xl font-normal">(Space)</span>
        </button>
      </div>
    </section>
  )
}
