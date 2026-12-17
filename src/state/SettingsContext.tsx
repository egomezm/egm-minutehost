import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { DEFAULT_THEME, applyTheme, isThemeId } from '../themes/themes'
import type { ThemeId } from '../themes/themes'
import { readStored, writeStored } from './storage'

export const CALLOUT_OPTIONS = [55, 50, 45, 40, 35, 30, 25, 20, 15, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
export const DEFAULT_CALLOUTS = [30, 15, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]

export type TurnMode = 'turns' | 'simultaneous'

export interface Settings {
  theme: ThemeId
  soundOn: boolean
  speechOn: boolean
  tickOn: boolean
  musicOn: boolean
  voiceURI: string | null
  /** Host voice level, 0-1. */
  voiceVolume: number
  musicVolume: number
  tickVolume: number
  turnMode: TurnMode
  callouts: number[]
}

export const DEFAULT_SETTINGS: Settings = {
  theme: DEFAULT_THEME,
  soundOn: true,
  speechOn: true,
  tickOn: false,
  musicOn: false,
  voiceURI: null,
  voiceVolume: 1,
  musicVolume: 0.25,
  tickVolume: 0.5,
  turnMode: 'simultaneous',
  callouts: DEFAULT_CALLOUTS,
}

/** Field-by-field validation: bad values fall back to defaults. */
export function validateSettings(value: unknown): Settings {
  const v = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>
  const d = DEFAULT_SETTINGS
  const bool = (x: unknown, fallback: boolean) => (typeof x === 'boolean' ? x : fallback)
  const level = (x: unknown, fallback: number) =>
    typeof x === 'number' && x >= 0 && x <= 1 ? x : fallback
  return {
    theme: isThemeId(v.theme) ? v.theme : d.theme,
    soundOn: bool(v.soundOn, d.soundOn),
    speechOn: bool(v.speechOn, d.speechOn),
    tickOn: bool(v.tickOn, d.tickOn),
    musicOn: bool(v.musicOn, d.musicOn),
    voiceURI: typeof v.voiceURI === 'string' ? v.voiceURI : null,
    voiceVolume: level(v.voiceVolume, d.voiceVolume),
    musicVolume: level(v.musicVolume, d.musicVolume),
    tickVolume: level(v.tickVolume, d.tickVolume),
    turnMode: v.turnMode === 'turns' ? 'turns' : 'simultaneous',
    callouts: Array.isArray(v.callouts)
      ? CALLOUT_OPTIONS.filter((n) => (v.callouts as unknown[]).includes(n))
      : d.callouts,
  }
}

interface SettingsContextValue {
  settings: Settings
  update: (patch: Partial<Settings>) => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(
    () => readStored('settings', validateSettings) ?? DEFAULT_SETTINGS,
  )

  useEffect(() => {
    applyTheme(settings.theme)
    writeStored('settings', settings)
  }, [settings])

  const update = useCallback(
    (patch: Partial<Settings>) => setSettings((s) => validateSettings({ ...s, ...patch })),
    [],
  )
  const value = useMemo(() => ({ settings, update }), [settings, update])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider')
  return ctx
}
