import { SOUNDS } from './sounds'
import type { SoundName } from './sounds'

type AudioContextCtor = typeof AudioContext

let ctx: AudioContext | null = null
let enabled = true
let volume = 0.8

export function getAudioContext(): AudioContext | null {
  return getContext()
}

function getContext(): AudioContext | null {
  if (ctx) return ctx
  const Ctor: AudioContextCtor | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext
  if (!Ctor) return null
  ctx = new Ctor()
  return ctx
}

export function configureAudio(options: { enabled: boolean; volume: number }): void {
  enabled = options.enabled
  volume = options.volume
}

/** Must be called from a user gesture to satisfy browser autoplay rules. */
export function unlockAudio(): void {
  const c = getContext()
  if (c && c.state === 'suspended') void c.resume()
}

export function playSound(name: SoundName): void {
  if (!enabled || volume <= 0) return
  const c = getContext()
  if (!c) return
  if (c.state === 'suspended') void c.resume()
  const now = c.currentTime
  for (const note of SOUNDS[name]) {
    const osc = c.createOscillator()
    const amp = c.createGain()
    const start = now + note.at
    const end = start + note.duration
    osc.type = note.type
    osc.frequency.setValueAtTime(note.freq, start)
    if (note.freqEnd) osc.frequency.linearRampToValueAtTime(note.freqEnd, end)
    const peak = note.gain * volume
    amp.gain.setValueAtTime(0.0001, start)
    amp.gain.exponentialRampToValueAtTime(peak, start + 0.01)
    amp.gain.exponentialRampToValueAtTime(0.0001, end)
    osc.connect(amp).connect(c.destination)
    osc.start(start)
    osc.stop(end + 0.02)
  }
}
