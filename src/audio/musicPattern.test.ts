import { LOOP_SECONDS, buildLoop } from './musicPattern'

describe('buildLoop', () => {
  const events = buildLoop()

  it('keeps every note start inside the 10s loop so repeats line up', () => {
    expect(events.every((e) => e.at >= 0 && e.at < LOOP_SECONDS)).toBe(true)
    expect(events.some((e) => e.at > LOOP_SECONDS - 0.2)).toBe(true)
  })

  it('has a kick on every beat (24 per loop)', () => {
    expect(events.filter((e) => e.layer === 'kick')).toHaveLength(24)
  })
})

describe('tension loop', () => {
  it('also fits the 10s loop exactly', () => {
    const events = buildLoop('tension')
    expect(events.every((e) => e.at >= 0 && e.at < LOOP_SECONDS)).toBe(true)
    expect(events.some((e) => e.at > LOOP_SECONDS - 1)).toBe(true)
  })
})
