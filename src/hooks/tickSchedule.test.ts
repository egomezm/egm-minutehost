import { tickIntervalMs, tickSlot } from './tickSchedule'

test('tick speeds up to 2x at 10s and 3x at 5s', () => {
  expect(tickIntervalMs(30_000)).toBe(1000)
  expect(tickIntervalMs(10_000)).toBe(500)
  expect(tickIntervalMs(5_000)).toBeCloseTo(333.3, 0)
})

test('slot changes twice per second at 10s and three times at 5s', () => {
  const slots = (from: number, to: number) => {
    const seen = new Set<number>()
    for (let ms = from; ms > to; ms -= 10) seen.add(tickSlot(ms))
    return seen.size - 1
  }
  expect(slots(20_000, 19_000)).toBe(0)
  expect(slots(9_990, 8_990)).toBe(2)
  expect(slots(4_990, 3_990)).toBe(3)
})
