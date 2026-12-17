export type SoundName =
  'click' | 'nav' | 'start' | 'beep' | 'go' | 'tick' | 'pass' | 'fail' | 'win' | 'buzzer'

export interface Note {
  /** Seconds from the start of the sound. */
  at: number
  duration: number
  freq: number
  /** Optional glide target frequency. */
  freqEnd?: number
  type: OscillatorType
  gain: number
}

export const SOUNDS: Record<SoundName, Note[]> = {
  click: [{ at: 0, duration: 0.06, freq: 660, type: 'square', gain: 0.15 }],
  nav: [
    { at: 0, duration: 0.07, freq: 440, type: 'triangle', gain: 0.2 },
    { at: 0.07, duration: 0.09, freq: 660, type: 'triangle', gain: 0.2 },
  ],
  start: [
    { at: 0, duration: 0.12, freq: 523, type: 'square', gain: 0.18 },
    { at: 0.12, duration: 0.12, freq: 659, type: 'square', gain: 0.18 },
    { at: 0.24, duration: 0.25, freq: 784, type: 'square', gain: 0.18 },
  ],
  beep: [{ at: 0, duration: 0.2, freq: 600, type: 'sine', gain: 0.35 }],
  go: [{ at: 0, duration: 0.5, freq: 900, type: 'sine', gain: 0.4 }],
  tick: [{ at: 0, duration: 0.03, freq: 1800, type: 'sine', gain: 0.08 }],
  pass: [
    { at: 0, duration: 0.1, freq: 660, type: 'triangle', gain: 0.25 },
    { at: 0.1, duration: 0.2, freq: 990, type: 'triangle', gain: 0.25 },
  ],
  fail: [{ at: 0, duration: 0.35, freq: 220, freqEnd: 110, type: 'sawtooth', gain: 0.2 }],
  win: [
    { at: 0, duration: 0.15, freq: 523, type: 'triangle', gain: 0.3 },
    { at: 0.15, duration: 0.15, freq: 659, type: 'triangle', gain: 0.3 },
    { at: 0.3, duration: 0.15, freq: 784, type: 'triangle', gain: 0.3 },
    { at: 0.45, duration: 0.5, freq: 1047, type: 'triangle', gain: 0.3 },
  ],
  // Classic game-show time's-up buzz: three harsh, slightly detuned bursts.
  buzzer: [0, 0.55, 1.1].flatMap((at, i) => {
    const duration = i === 2 ? 0.9 : 0.42
    return [
      { at, duration, freq: 196, type: 'sawtooth' as const, gain: 0.45 },
      { at, duration, freq: 200, type: 'square' as const, gain: 0.3 },
      { at, duration, freq: 392, type: 'square' as const, gain: 0.12 },
    ]
  }),
}
