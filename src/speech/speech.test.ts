import { isSpeechSupported, speak } from './speech'

describe('speech', () => {
  it('reports unsupported and does not throw without speechSynthesis', () => {
    expect(isSpeechSupported()).toBe(false)
    expect(speak('hi', { voiceURI: null, volume: 1 })).toBe(false)
  })

  it('cancels previous speech, picks the voice and sets volume', () => {
    const synth = {
      cancel: vi.fn(),
      speak: vi.fn(),
      getVoices: () => [{ voiceURI: 'v1' }, { voiceURI: 'v2' }],
    }
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        text: string
        constructor(text: string) {
          this.text = text
        }
        volume = 1
        rate = 1
        voice: unknown = null
      },
    )
    expect(speak('Go!', { voiceURI: 'v2', volume: 0.5 })).toBe(true)
    expect(synth.cancel).toHaveBeenCalled()
    const utterance = synth.speak.mock.calls[0][0]
    expect(utterance).toMatchObject({ text: 'Go!', volume: 0.5, voice: { voiceURI: 'v2' } })
    vi.unstubAllGlobals()
  })
})
