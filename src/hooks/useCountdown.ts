import { useCallback, useEffect, useRef, useState } from 'react'

export type CountdownPhase = 'idle' | 'intro' | 'running' | 'paused' | 'finished'

interface Options {
  durationMs?: number
  introSeconds?: number
  /** Called once per intro number (3, 2, 1). */
  onIntro?: (n: number) => void
  onGo?: () => void
  /** Called once for each whole number of seconds left while running (e.g. 59, 58 … 1). */
  onSecond?: (secondsLeft: number) => void
  onFinish?: () => void
}

const TICK_MS = 50

/**
 * Timestamp-based countdown: remaining time is always derived from performance.now(),
 * so throttled timers or background tabs never cause drift.
 */
export function useCountdown(options: Options = {}) {
  const { durationMs = 60_000, introSeconds = 3 } = options
  const [phase, setPhase] = useState<CountdownPhase>('idle')
  const [remainingMs, setRemainingMs] = useState(durationMs)
  const [introCount, setIntroCount] = useState(introSeconds)

  const callbacks = useRef(options)
  useEffect(() => {
    callbacks.current = options
  })

  const phaseRef = useRef<CountdownPhase>('idle')
  const introEndAt = useRef(0)
  const endAt = useRef(0)
  const remainingAtPause = useRef(durationMs)
  const lastIntro = useRef(0)
  const lastSecond = useRef(Infinity)

  const goTo = useCallback((next: CountdownPhase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  const beginRunning = useCallback(
    (fromMs: number) => {
      endAt.current = performance.now() + fromMs
      lastSecond.current = Math.ceil(fromMs / 1000)
      goTo('running')
    },
    [goTo],
  )

  const start = useCallback(() => {
    if (phaseRef.current !== 'idle') return
    introEndAt.current = performance.now() + introSeconds * 1000
    lastIntro.current = introSeconds
    remainingAtPause.current = durationMs
    setRemainingMs(durationMs)
    setIntroCount(introSeconds)
    goTo('intro')
    callbacks.current.onIntro?.(introSeconds)
  }, [durationMs, introSeconds, goTo])

  const pause = useCallback(() => {
    if (phaseRef.current !== 'running') return
    remainingAtPause.current = Math.max(0, endAt.current - performance.now())
    setRemainingMs(remainingAtPause.current)
    goTo('paused')
  }, [goTo])

  const resume = useCallback(() => {
    if (phaseRef.current === 'paused') beginRunning(remainingAtPause.current)
  }, [beginRunning])

  const reset = useCallback(() => {
    remainingAtPause.current = durationMs
    setRemainingMs(durationMs)
    setIntroCount(introSeconds)
    goTo('idle')
  }, [durationMs, introSeconds, goTo])

  const active = phase === 'intro' || phase === 'running'
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => {
      const now = performance.now()
      if (phaseRef.current === 'intro') {
        const left = Math.ceil((introEndAt.current - now) / 1000)
        if (left <= 0) {
          callbacks.current.onGo?.()
          setRemainingMs(durationMs)
          beginRunning(durationMs)
        } else if (left !== lastIntro.current) {
          lastIntro.current = left
          setIntroCount(left)
          callbacks.current.onIntro?.(left)
        }
        return
      }
      if (phaseRef.current !== 'running') return
      const left = Math.max(0, endAt.current - now)
      setRemainingMs(left)
      if (left <= 0) {
        goTo('finished')
        callbacks.current.onFinish?.()
        return
      }
      const seconds = Math.ceil(left / 1000)
      if (seconds < lastSecond.current) {
        lastSecond.current = seconds
        callbacks.current.onSecond?.(seconds)
      }
    }, TICK_MS)
    return () => clearInterval(id)
  }, [active, durationMs, beginRunning, goTo])

  return { phase, remainingMs, introCount, durationMs, start, pause, resume, reset }
}
