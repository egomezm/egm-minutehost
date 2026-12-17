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

export type MusicTrack = 'upbeat' | 'tension'

export function buildLoop(track: MusicTrack = 'upbeat'): MusicEvent[] {
  return track === 'tension' ? buildTensionLoop() : buildUpbeatLoop()
}

function buildUpbeatLoop(): MusicEvent[] {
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

/**
 * 10-second, 96 BPM, 4-bar loop in D minor for the active countdown: a heartbeat kick,
 * a pulsing bass, a ticking hat, a dissonant pad and a snare build into the loop point.
 */
const TENSION_BPM = 96
const T_BEAT = 60 / TENSION_BPM
const T_STEP = T_BEAT / 4
// Dm, Dm, Bb, A: the A (dominant) pulls back to Dm when the loop restarts.
const TENSION_CHORDS = [
  { root: 38, tones: [62, 65, 68] },
  { root: 38, tones: [62, 65, 69] },
  { root: 34, tones: [58, 62, 66] },
  { root: 33, tones: [57, 61, 64] },
]
const OSTINATO = [0, 2, 1, 2]

function buildTensionLoop(): MusicEvent[] {
  const events: MusicEvent[] = []
  for (let bar = 0; bar < 4; bar++) {
    const chord = TENSION_CHORDS[bar]
    const barStart = bar * 16 * T_STEP
    const last = bar === 3

    for (const [i, t] of chord.tones.entries()) {
      events.push({
        layer: 'pad',
        at: barStart,
        duration: 16 * T_STEP,
        freq: midiToFreq(t),
        gain: i === 0 ? 0.09 : 0.06,
      })
    }

    for (let s = 0; s < 16; s++) {
      const at = barStart + s * T_STEP
      // Heartbeat: a strong beat 1 and a softer "lub" just after it.
      if (s === 0) events.push({ layer: 'kick', at, duration: 0.3, freq: 110, gain: 0.9 })
      if (s === 3) events.push({ layer: 'kick', at, duration: 0.25, freq: 100, gain: 0.55 })
      if (s === 8) events.push({ layer: 'kick', at, duration: 0.3, freq: 110, gain: 0.8 })
      if (s === 11) events.push({ layer: 'kick', at, duration: 0.25, freq: 100, gain: 0.5 })
      events.push({
        layer: 'hat',
        at,
        duration: 0.04,
        freq: 9000,
        gain: s % 4 === 0 ? 0.16 : 0.07,
      })
      if (s % 2 === 0) {
        events.push({
          layer: 'bass',
          at,
          duration: T_STEP * 1.6,
          freq: midiToFreq(chord.root),
          gain: s % 8 === 0 ? 0.5 : 0.36,
        })
      }
      if (s % 4 === 0 || s % 4 === 3) {
        events.push({
          layer: 'arp',
          at,
          duration: T_STEP * 1.2,
          freq: midiToFreq(chord.tones[OSTINATO[(s >> 2) % 4]] - 12 + (s % 4 === 3 ? 1 : 0)),
          gain: 0.1,
        })
      }
      // Snare roll accelerating over the final bar.
      if (last && s >= 8 && (s % 2 === 0 || s >= 12)) {
        events.push({
          layer: 'clap',
          at,
          duration: 0.1,
          freq: 2000,
          gain: 0.12 + (s - 8) * 0.04,
        })
      }
    }
  }
  return events
}
