import { act, renderHook } from '@testing-library/react'
import { useCountdown } from './useCountdown'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

function setup() {
  const cb = { onIntro: vi.fn(), onGo: vi.fn(), onSecond: vi.fn(), onFinish: vi.fn() }
  const hook = renderHook(() => useCountdown(cb))
  return { cb, ...hook }
}

it('runs 3-2-1 intro, then 60s, then finishes exactly once', () => {
  const { cb, result } = setup()
  act(() => result.current.start())
  expect(result.current.phase).toBe('intro')
  act(() => vi.advanceTimersByTime(3100))
  expect(cb.onIntro.mock.calls.map((c) => c[0])).toEqual([3, 2, 1])
  expect(cb.onGo).toHaveBeenCalledTimes(1)
  expect(result.current.phase).toBe('running')
  act(() => vi.advanceTimersByTime(60_000))
  expect(result.current.phase).toBe('finished')
  expect(result.current.remainingMs).toBe(0)
  expect(cb.onFinish).toHaveBeenCalledTimes(1)
  expect(cb.onSecond).toHaveBeenCalledWith(10)
})

it('pause freezes and resume continues from the same remaining time', () => {
  const { result } = setup()
  act(() => result.current.start())
  act(() => vi.advanceTimersByTime(3000 + 20_000))
  act(() => result.current.pause())
  const frozen = result.current.remainingMs
  expect(frozen).toBeGreaterThan(39_000)
  expect(frozen).toBeLessThanOrEqual(40_000)
  act(() => vi.advanceTimersByTime(30_000))
  expect(result.current.remainingMs).toBe(frozen)
  act(() => result.current.resume())
  act(() => vi.advanceTimersByTime(10_000))
  expect(result.current.remainingMs).toBeCloseTo(frozen - 10_000, -2)
})

it('stays accurate when timer callbacks are throttled (single large jump)', () => {
  const { result } = setup()
  act(() => result.current.start())
  act(() => vi.advanceTimersByTime(3000))
  const real = performance.now.bind(performance)
  vi.spyOn(performance, 'now').mockImplementation(() => real() + 45_000)
  act(() => vi.advanceTimersByTime(50))
  expect(result.current.remainingMs).toBeLessThanOrEqual(15_000)
  vi.restoreAllMocks()
})

it('reset returns to idle with a full minute', () => {
  const { result } = setup()
  act(() => result.current.start())
  act(() => vi.advanceTimersByTime(5000))
  act(() => result.current.reset())
  expect(result.current.phase).toBe('idle')
  expect(result.current.remainingMs).toBe(60_000)
})
