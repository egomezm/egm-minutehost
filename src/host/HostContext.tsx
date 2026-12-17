import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { configureAudio, playSound, unlockAudio } from '../audio/audio'
import { startMusic, stopMusic } from '../audio/music'
import type { SoundName } from '../audio/sounds'
import { useSettings } from '../state/SettingsContext'
import { cancelSpeech, isSpeechSupported, speak } from '../speech/speech'

interface HostContextValue {
  /** Latest host line, always shown on screen (also when speech is off or unsupported). */
  line: string
  say: (text: string) => void
  clearLine: () => void
  play: (name: SoundName) => void
  speechSupported: boolean
}

const HostContext = createContext<HostContextValue | null>(null)

export function HostProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings()
  const [line, setLine] = useState('')
  const location = useLocation()
  const firstRoute = useRef(true)

  useEffect(() => {
    configureAudio({ enabled: settings.soundOn, volume: settings.volume })
    if (!settings.soundOn || !settings.speechOn) cancelSpeech()
  }, [settings.soundOn, settings.volume, settings.speechOn])

  useEffect(() => {
    if (settings.soundOn && settings.musicOn) startMusic(settings.volume)
    else stopMusic()
  }, [settings.soundOn, settings.musicOn, settings.volume])

  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false
      return
    }
    playSound('nav')
  }, [location.pathname])

  useEffect(() => {
    const onGesture = () => unlockAudio()
    const onClick = (e: MouseEvent) => {
      unlockAudio()
      const el = e.target instanceof Element ? e.target.closest('button, a') : null
      if (el && !el.hasAttribute('data-silent')) playSound('click')
    }
    document.addEventListener('keydown', onGesture)
    document.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('keydown', onGesture)
      document.removeEventListener('click', onClick, true)
    }
  }, [])

  const say = useCallback(
    (text: string) => {
      setLine(text)
      if (settings.soundOn && settings.speechOn) {
        speak(text, { voiceURI: settings.voiceURI, volume: settings.volume })
      }
    },
    [settings.soundOn, settings.speechOn, settings.voiceURI, settings.volume],
  )

  const value = useMemo<HostContextValue>(
    () => ({
      line,
      say,
      clearLine: () => setLine(''),
      play: playSound,
      speechSupported: isSpeechSupported(),
    }),
    [line, say],
  )
  return <HostContext.Provider value={value}>{children}</HostContext.Provider>
}

export function useHost(): HostContextValue {
  const ctx = useContext(HostContext)
  if (!ctx) throw new Error('useHost must be used inside HostProvider')
  return ctx
}
