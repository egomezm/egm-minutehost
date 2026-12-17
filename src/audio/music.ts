import { getAudioContext } from './audio'
import { LOOP_SECONDS, buildLoop } from './musicPattern'
import type { MusicEvent, MusicTrack } from './musicPattern'

const MUSIC_LEVEL = 0.8
// Loops are queued this far ahead on the audio clock so timer throttling can't cause gaps.
const LOOKAHEAD = 20

const loops: Record<MusicTrack, MusicEvent[]> = {
  upbeat: buildLoop('upbeat'),
  tension: buildLoop('tension'),
}
let track: MusicTrack = 'upbeat'
let master: GainNode | null = null
let timer: number | null = null
let nextStart = 0
let noise: AudioBuffer | null = null

function noiseBuffer(c: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === c.sampleRate) return noise
  noise = c.createBuffer(1, c.sampleRate, c.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  return noise
}

function envelope(c: AudioContext, start: number, end: number, peak: number, attack = 0.005) {
  const amp = c.createGain()
  amp.gain.setValueAtTime(0.0001, start)
  amp.gain.exponentialRampToValueAtTime(peak, start + attack)
  amp.gain.exponentialRampToValueAtTime(0.0001, end)
  return amp
}

function playEvent(c: AudioContext, out: AudioNode, e: MusicEvent, base: number) {
  const start = base + e.at
  const end = start + e.duration

  if (e.layer === 'hat' || e.layer === 'clap') {
    const src = c.createBufferSource()
    src.buffer = noiseBuffer(c)
    const filter = c.createBiquadFilter()
    filter.type = e.layer === 'hat' ? 'highpass' : 'bandpass'
    filter.frequency.value = e.freq
    src
      .connect(filter)
      .connect(envelope(c, start, end, e.gain))
      .connect(out)
    src.start(start, Math.random() * 0.5)
    src.stop(end + 0.02)
    return
  }

  const osc = c.createOscillator()
  let node: AudioNode = osc
  let attack = 0.005
  if (e.layer === 'kick') {
    osc.type = 'sine'
    osc.frequency.setValueAtTime(e.freq, start)
    osc.frequency.exponentialRampToValueAtTime(42, end)
  } else if (e.layer === 'bass') {
    osc.type = 'sawtooth'
    osc.frequency.value = e.freq
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 450
    node = osc.connect(lp)
  } else if (e.layer === 'arp') {
    osc.type = 'square'
    osc.frequency.value = e.freq
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(5000, start)
    lp.frequency.exponentialRampToValueAtTime(900, end)
    node = osc.connect(lp)
  } else {
    osc.type = 'sawtooth'
    osc.frequency.value = e.freq
    osc.detune.value = (Math.random() - 0.5) * 14
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 1400
    node = osc.connect(lp)
    attack = 0.25
  }
  node.connect(envelope(c, start, end, e.gain, attack)).connect(out)
  osc.start(start)
  osc.stop(end + 0.02)
}

function fill() {
  const c = getAudioContext()
  if (!c || !master) return
  while (nextStart < c.currentTime + LOOKAHEAD) {
    for (const e of loops[track]) playEvent(c, master, e, nextStart)
    nextStart += LOOP_SECONDS
  }
}

export function startMusic(volume: number, next: MusicTrack = 'upbeat'): void {
  if (timer !== null) {
    if (next === track) {
      setMusicVolume(volume)
      return
    }
    stopMusic()
  }
  const c = getAudioContext()
  if (!c) return
  track = next
  master = c.createGain()
  master.gain.value = volume * MUSIC_LEVEL
  master.connect(c.destination)
  nextStart = c.currentTime + 0.1
  fill()
  timer = window.setInterval(fill, 1000)
}

export function setMusicVolume(volume: number): void {
  const c = getAudioContext()
  if (c && master) master.gain.setTargetAtTime(volume * MUSIC_LEVEL, c.currentTime, 0.05)
}

export function stopMusic(): void {
  if (timer === null) return
  window.clearInterval(timer)
  timer = null
  const c = getAudioContext()
  const old = master
  master = null
  if (c && old) {
    old.gain.setTargetAtTime(0, c.currentTime, 0.1)
    window.setTimeout(() => old.disconnect(), 600)
  }
}
