/** 10-second, 144 BPM, 6-bar loop in A minor: kick, clap, hats, bass, arpeggio and pad. */
export const LOOP_SECONDS = 10
export const BPM = 144

const BEAT = 60 / BPM
const STEP = BEAT / 4
const BARS = 6
const STEPS_PER_BAR = 16

export type MusicLayer = 'kick' | 'clap' | 'hat' | 'bass' | 'arp' | 'pad'

export interface MusicEvent {
  layer: MusicLayer
  /** Seconds from the loop start. */
  at: number
  duration: number
  freq: number
  gain: number
}

// Am, F, C, G, F, G: the last chord leads back into Am for a seamless loop.
const CHORDS = [
  { root: 45, tones: [57, 60, 64] },
  { root: 41, tones: [53, 57, 60] },
  { root: 48, tones: [60, 64, 67] },
  { root: 43, tones: [55, 59, 62] },
  { root: 41, tones: [53, 57, 60] },
  { root: 43, tones: [55, 59, 62] },
]

const ARP_PATTERN = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 3, 2]

export const midiToFreq = (m: number) => 440 * 2 ** ((m - 69) / 12)

export function buildLoop(): MusicEvent[] {
  const events: MusicEvent[] = []
  for (let bar = 0; bar < BARS; bar++) {
    const chord = CHORDS[bar]
    const barStart = bar * STEPS_PER_BAR * STEP
    const arpTones = [...chord.tones.map((t) => t + 12), chord.tones[0] + 24]

    events.push({
      layer: 'pad',
      at: barStart,
      duration: STEPS_PER_BAR * STEP,
      freq: midiToFreq(chord.tones[0]),
      gain: 0.1,
    })
    for (const t of chord.tones.slice(1)) {
      events.push({
        layer: 'pad',
        at: barStart,
        duration: STEPS_PER_BAR * STEP,
        freq: midiToFreq(t),
        gain: 0.07,
      })
    }

    for (let s = 0; s < STEPS_PER_BAR; s++) {
      const at = barStart + s * STEP
      const lastBeatFill = bar === BARS - 1 && s >= 12
      if (s % 4 === 0) events.push({ layer: 'kick', at, duration: 0.22, freq: 130, gain: 0.9 })
      if (s === 4 || s === 12 || lastBeatFill) {
        events.push({
          layer: 'clap',
          at,
          duration: 0.14,
          freq: 1500,
          gain: lastBeatFill ? 0.3 + (s - 12) * 0.08 : 0.45,
        })
      }
      events.push({
        layer: 'hat',
        at,
        duration: 0.05,
        freq: 8000,
        gain: s % 4 === 2 ? 0.22 : 0.07,
      })
      if (s % 2 === 0) {
        const octave = s % 8 === 6 ? 12 : 0
        events.push({
          layer: 'bass',
          at,
          duration: STEP * 1.8,
          freq: midiToFreq(chord.root + octave),
          gain: 0.5,
        })
      }
      events.push({
        layer: 'arp',
        at,
        duration: STEP * 1.6,
        freq: midiToFreq(arpTones[ARP_PATTERN[s]]),
        gain: s % 4 === 0 ? 0.2 : 0.14,
      })
    }
  }
  return events
}
