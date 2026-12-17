import type { CSSProperties } from 'react'
import type { CountdownPhase } from '../hooks/useCountdown'
import { useHost } from '../host/HostContext'

interface Props {
  phase: Exclude<CountdownPhase, 'idle'>
  remainingMs: number
  durationMs: number
  introCount: number
  gameTitle: string
  teamLabel: string
  onTogglePause: () => void
  onRestart: () => void
  onScore: () => void
  scoreLabel: string
}

const RADIUS = 46
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function TimerView(props: Props) {
  const { phase, remainingMs, durationMs, introCount } = props
  const { line } = useHost()
  const seconds = Math.ceil(remainingMs / 1000)
  const urgent = phase === 'running' && seconds <= 10
  const finished = phase === 'finished'
  const progress = Math.min(1, Math.max(0, remainingMs / durationMs))
  const ringColor = finished || urgent ? 'var(--color-danger)' : 'var(--color-accent)'

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col items-center justify-between bg-bg px-4 pt-14 pb-4 sm:px-8 sm:py-6"
      data-testid="timer-view"
    >
      <div className="text-center sm:px-44">
        <p className="font-display text-3xl font-black text-accent sm:text-5xl">
          {props.gameTitle}
        </p>
        {props.teamLabel && <p className="text-xl text-muted sm:text-3xl">{props.teamLabel}</p>}
      </div>

      {phase === 'intro' ? (
        <div role="timer" aria-live="assertive" className="text-center">
          <p
            key={introCount}
            className="font-display font-black text-accent2 motion-safe:animate-pulse"
            style={{ fontSize: 'min(55vh, 45vw)', lineHeight: 1 }}
          >
            {introCount}
          </p>
        </div>
      ) : finished ? (
        <p
          role="alert"
          className="font-display text-center font-black text-danger motion-safe:animate-pulse"
          style={{ fontSize: 'min(24vh, 13vw)', lineHeight: 1 }}
        >
          TIME&apos;S UP!
        </p>
      ) : (
        <div className="relative" style={{ width: 'min(62vh, 80vw)', height: 'min(62vh, 80vw)' }}>
          <div
            key={phase === 'running' ? seconds : 'still'}
            className={`h-full w-full ${phase === 'running' ? 'ring-pulse' : ''}`}
            style={{ '--pulse-color': ringColor } as CSSProperties}
          >
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle
                cx="50"
                cy="50"
                r={RADIUS}
                fill="none"
                stroke="var(--color-surface)"
                strokeWidth="6"
              />
              <circle
                cx="50"
                cy="50"
                r={RADIUS}
                fill="none"
                stroke={ringColor}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
              />
            </svg>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              role="timer"
              aria-label={`${seconds} seconds left`}
              className={`font-display font-black tabular-nums ${
                urgent ? 'text-danger motion-safe:animate-pulse' : ''
              }`}
              style={{ fontSize: 'min(34vh, 30vw)', lineHeight: 1 }}
            >
              {seconds}
            </span>
            {urgent && <span className="text-3xl font-black text-danger">⚠ Hurry up!</span>}
            {phase === 'paused' && (
              <span className="text-4xl font-black text-accent2">⏸ Paused</span>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-col items-center gap-4">
        <p
          aria-hidden="true"
          className="min-h-[2.5rem] text-center text-xl font-bold text-muted sm:text-3xl"
        >
          {line && `🎙️ ${line}`}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {!finished && (
            <button className="btn" onClick={props.onTogglePause} disabled={phase === 'intro'}>
              {phase === 'paused' ? '▶ Resume' : '⏸ Pause'}{' '}
              <span className="hidden sm:inline">(Space)</span>
            </button>
          )}
          {!finished && (
            <button className="btn" onClick={props.onRestart}>
              ↺ Restart <span className="hidden sm:inline">(R)</span>
            </button>
          )}
          <button
            className={finished ? 'btn btn-primary btn-big' : 'btn btn-primary'}
            onClick={props.onScore}
          >
            {props.scoreLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
