/** Seconds-left thresholds where the tick speeds up: 2x at 10s, 3x at 5s. */
export function tickIntervalMs(remainingMs: number): number {
  const seconds = Math.ceil(remainingMs / 1000)
  if (seconds <= 5) return 1000 / 3
  if (seconds <= 10) return 500
  return 1000
}

/** A tick is due whenever this slot number drops below the previous one. */
export function tickSlot(remainingMs: number): number {
  return Math.ceil(remainingMs / tickIntervalMs(remainingMs))
}
