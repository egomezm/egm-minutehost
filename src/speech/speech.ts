export const isSpeechSupported = (): boolean =>
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window

export function getVoices(): SpeechSynthesisVoice[] {
  return isSpeechSupported() ? window.speechSynthesis.getVoices() : []
}

export interface SpeechStatus {
  voices: number
  /** Human-readable result of the latest speak() call. */
  last: string
}

let status: SpeechStatus = { voices: 0, last: 'Nothing spoken yet' }
const listeners = new Set<() => void>()

function setStatus(last: string) {
  status = { voices: getVoices().length, last }
  listeners.forEach((l) => l())
}

// Chrome fills its voice list lazily; asking early means it is ready by the first speak().
if (isSpeechSupported()) {
  getVoices()
  window.speechSynthesis.addEventListener('voiceschanged', () => setStatus(status.last))
}

export const getSpeechStatus = (): SpeechStatus => status

export function subscribeSpeechStatus(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

let current: SpeechSynthesisUtterance | null = null
let pending: ReturnType<typeof setTimeout> | undefined
let watchdog: ReturnType<typeof setTimeout> | undefined

export function cancelSpeech(): void {
  clearTimeout(pending)
  clearTimeout(watchdog)
  current = null
  if (isSpeechSupported()) window.speechSynthesis.cancel()
}

/** Voices to try in order: the chosen one, then local English voices (remote/undownloaded ones can be silent). */
function candidateVoices(voiceURI: string | null): SpeechSynthesisVoice[] {
  const voices = getVoices()
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'))
  const local = english.filter((v) => v.localService)
  const chosen = voiceURI ? voices.filter((v) => v.voiceURI === voiceURI) : []
  const ordered = [
    ...chosen,
    ...local.filter((v) => v.default),
    ...local.filter((v) => /samantha|alex|daniel|karen/i.test(v.name)),
    ...local,
    ...english,
  ]
  return ordered.filter((v, i) => ordered.indexOf(v) === i)
}

/** Speaks `text`, replacing anything still being spoken. Returns false if unsupported. */
export function speak(text: string, options: { voiceURI: string | null; volume: number }): boolean {
  if (!isSpeechSupported()) return false
  const synth = window.speechSynthesis
  clearTimeout(pending)
  clearTimeout(watchdog)
  const wasBusy = synth.speaking || synth.pending
  if (wasBusy) synth.cancel()

  const voices = candidateVoices(options.voiceURI)
  let attempt = 0

  const trySpeak = () => {
    const voice = voices[attempt]
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.volume = options.volume
    utterance.rate = 1.05
    utterance.lang = voice?.lang ?? 'en-US'
    if (voice) utterance.voice = voice
    // Keep a reference: Chrome can garbage-collect an utterance and drop it mid-speech.
    current = utterance

    const retry = (reason: string) => {
      if (current !== utterance) return
      synth.cancel()
      attempt += 1
      if (attempt < Math.min(voices.length, 3)) {
        setStatus(`${voice?.name ?? 'default voice'} failed (${reason}), trying another`)
        pending = setTimeout(trySpeak, 60)
      } else {
        setStatus(`No voice could speak (${reason}). Check system speech settings.`)
      }
    }

    utterance.onstart = () => {
      clearTimeout(watchdog)
      setStatus(`Speaking with ${voice?.name ?? 'default voice'}`)
    }
    utterance.onend = () => {
      if (current === utterance) setStatus(`Spoke with ${voice?.name ?? 'default voice'}`)
    }
    utterance.onerror = (e) => {
      if (e.error === 'canceled' || e.error === 'interrupted') return
      retry(e.error)
    }
    // Some voices accept the utterance but never start (e.g. not downloaded).
    watchdog = setTimeout(() => retry('no audio started'), 2500)

    if (synth.paused) synth.resume()
    synth.speak(utterance)
  }

  // Chrome drops a speak() issued in the same tick as cancel().
  if (wasBusy) pending = setTimeout(trySpeak, 60)
  else trySpeak()
  return true
}
