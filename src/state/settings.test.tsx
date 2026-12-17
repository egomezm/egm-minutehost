import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import {
  DEFAULT_SETTINGS,
  SettingsProvider,
  useSettings,
  validateSettings,
} from './SettingsContext'

beforeEach(() => localStorage.clear())

describe('validateSettings', () => {
  it('falls back to defaults for garbage', () => {
    expect(validateSettings(null)).toEqual(DEFAULT_SETTINGS)
    expect(
      validateSettings({
        theme: 'nope',
        voiceVolume: 7,
        soundOn: 'yes',
        turnMode: 'x',
        voiceURI: 3,
      }),
    ).toEqual(DEFAULT_SETTINGS)
  })

  it('defaults callouts and drops invalid ones', () => {
    expect(validateSettings({}).callouts).toEqual([30, 15, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1])
    expect(validateSettings({ callouts: [30, 12, 'x', 10] }).callouts).toEqual([30, 10])
    expect(validateSettings({ callouts: [] }).callouts).toEqual([])
  })

  it('keeps valid values', () => {
    const s = validateSettings({ theme: 'arcade', voiceVolume: 0.3, turnMode: 'simultaneous' })
    expect(s).toMatchObject({ theme: 'arcade', voiceVolume: 0.3, turnMode: 'simultaneous' })
  })
})

describe('SettingsProvider', () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <SettingsProvider>{children}</SettingsProvider>
  )

  it('persists changes under the minutehost_ prefix and applies the theme', () => {
    const { result } = renderHook(() => useSettings(), { wrapper })
    act(() => result.current.update({ theme: 'light' }))
    expect(JSON.parse(localStorage.getItem('minutehost_settings')!).theme).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('loads and validates stored data', () => {
    localStorage.setItem(
      'minutehost_settings',
      JSON.stringify({ theme: 'arcade', voiceVolume: 99 }),
    )
    const { result } = renderHook(() => useSettings(), { wrapper })
    expect(result.current.settings.theme).toBe('arcade')
    expect(result.current.settings.voiceVolume).toBe(DEFAULT_SETTINGS.voiceVolume)
  })
})
