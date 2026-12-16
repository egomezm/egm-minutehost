import { configureAudio, playSound } from './audio'
import { SOUNDS } from './sounds'

function makeFakeContext() {
  const oscillators: { start: ReturnType<typeof vi.fn> }[] = []
  const param = () => ({
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  })
  class FakeContext {
    state = 'running'
    currentTime = 0
    destination = {}
    resume = vi.fn()
    createOscillator() {
      const osc = {
        type: '',
        frequency: param(),
        start: vi.fn(),
        stop: vi.fn(),
        connect: (n: unknown) => n,
      }
      oscillators.push(osc)
      return osc
    }
    createGain() {
      return { gain: param(), connect: (n: unknown) => n }
    }
  }
  return { FakeContext, oscillators }
}

describe('audio synth', () => {
  it('plays one oscillator per note and respects mute', () => {
    const { FakeContext, oscillators } = makeFakeContext()
    vi.stubGlobal('AudioContext', FakeContext)
    window.AudioContext = FakeContext as unknown as typeof AudioContext

    configureAudio({ enabled: false, volume: 1 })
    playSound('win')
    expect(oscillators).toHaveLength(0)

    configureAudio({ enabled: true, volume: 1 })
    playSound('win')
    expect(oscillators).toHaveLength(SOUNDS.win.length)
    vi.unstubAllGlobals()
  })
})
