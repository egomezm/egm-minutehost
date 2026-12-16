export const isSpeechSupported = (): boolean =>
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window

export function getVoices(): SpeechSynthesisVoice[] {
  return isSpeechSupported() ? window.speechSynthesis.getVoices() : []
}

let current: SpeechSynthesisUtterance | null = null
let pending: ReturnType<typeof setTimeout> | undefined

export function cancelSpeech(): void {
  clearTimeout(pending)
  if (isSpeechSupported()) window.speechSynthesis.cancel()
}

function pickVoice(voiceURI: string | null): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  return (
    (voiceURI ? voices.find((v) => v.voiceURI === voiceURI) : undefined) ??
    voices.find((v) => v.default && v.lang.startsWith('en')) ??
    voices.find((v) => v.lang.startsWith('en'))
  )
}

/** Speaks `text`, replacing anything still being spoken. Returns false if unsupported. */
export function speak(text: string, options: { voiceURI: string | null; volume: number }): boolean {
  if (!isSpeechSupported()) return false
  const synth = window.speechSynthesis
  clearTimeout(pending)
  const wasBusy = synth.speaking || synth.pending
  if (wasBusy) synth.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.volume = options.volume
  utterance.rate = 1.05
  const voice = pickVoice(options.voiceURI)
  if (voice) {
    utterance.voice = voice
    utterance.lang = voice.lang
  } else {
    utterance.lang = 'en-US'
  }
  // Keep a reference: Chrome can garbage-collect an utterance and drop it mid-speech.
  current = utterance
  const run = () => {
    if (current !== utterance) return
    if (synth.paused) synth.resume()
    synth.speak(utterance)
  }
  // Chrome drops a speak() issued in the same tick as cancel().
  if (wasBusy) pending = setTimeout(run, 60)
  else run()
  return true
}
