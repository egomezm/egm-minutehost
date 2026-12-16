import { isSpeechSupported, speak } from './speech'

describe('speech', () => {
  it('reports unsupported and does not throw without speechSynthesis', () => {
    expect(isSpeechSupported()).toBe(false)
    expect(speak('hi', { voiceURI: null, volume: 1 })).toBe(false)
  })

  it('speaks right away when idle, with the chosen voice and volume', () => {
    const synth = {
      speaking: false,
      pending: false,
      paused: false,
      cancel: vi.fn(),
      speak: vi.fn(),
      getVoices: () => [
        { voiceURI: 'v1', lang: 'en-US', default: true },
        { voiceURI: 'v2', lang: 'en-GB', default: false },
      ],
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
        lang = ''
        voice: unknown = null
      },
    )
    expect(speak('Go!', { voiceURI: 'v2', volume: 0.5 })).toBe(true)
    expect(synth.cancel).not.toHaveBeenCalled()
    const utterance = synth.speak.mock.calls[0][0]
    expect(utterance).toMatchObject({ text: 'Go!', volume: 0.5, lang: 'en-GB' })

    // Falls back to the default English voice when none is chosen
    speak('Hi', { voiceURI: null, volume: 1 })
    expect(synth.speak.mock.calls[1][0].voice).toMatchObject({ voiceURI: 'v1' })
    vi.unstubAllGlobals()
  })

  it('cancels current speech and delays the next one', () => {
    vi.useFakeTimers()
    const synth = {
      speaking: true,
      pending: false,
      paused: false,
      cancel: vi.fn(),
      speak: vi.fn(),
      getVoices: () => [],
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
        lang = ''
        voice: unknown = null
      },
    )
    speak('Next', { voiceURI: null, volume: 1 })
    expect(synth.cancel).toHaveBeenCalled()
    expect(synth.speak).not.toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(synth.speak).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('retries with another local voice when the first never starts', () => {
    vi.useFakeTimers()
    const synth = {
      speaking: false,
      pending: false,
      paused: false,
      cancel: vi.fn(),
      speak: vi.fn(),
      getVoices: () => [
        { voiceURI: 'silent', name: 'Silent', lang: 'en-US', default: true, localService: true },
        { voiceURI: 'ok', name: 'Samantha', lang: 'en-US', default: false, localService: true },
      ],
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
        lang = ''
        voice: unknown = null
        onstart: (() => void) | null = null
        onend: (() => void) | null = null
        onerror: ((e: { error: string }) => void) | null = null
      },
    )
    speak('Go', { voiceURI: null, volume: 1 })
    expect(synth.speak.mock.calls[0][0].voice.voiceURI).toBe('silent')
    vi.advanceTimersByTime(2600)
    vi.advanceTimersByTime(100)
    expect(synth.speak).toHaveBeenCalledTimes(2)
    expect(synth.speak.mock.calls[1][0].voice.voiceURI).toBe('ok')
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })
})
