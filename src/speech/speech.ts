export const isSpeechSupported = (): boolean =>
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window

export function getVoices(): SpeechSynthesisVoice[] {
  return isSpeechSupported() ? window.speechSynthesis.getVoices() : []
}

export function cancelSpeech(): void {
  if (isSpeechSupported()) window.speechSynthesis.cancel()
}

/** Speaks `text`, replacing anything still being spoken. Returns false if unsupported. */
export function speak(text: string, options: { voiceURI: string | null; volume: number }): boolean {
  if (!isSpeechSupported()) return false
  const synth = window.speechSynthesis
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.volume = options.volume
  utterance.rate = 1.05
  const voice = options.voiceURI
    ? synth.getVoices().find((v) => v.voiceURI === options.voiceURI)
    : undefined
  if (voice) utterance.voice = voice
  synth.speak(utterance)
  return true
}
