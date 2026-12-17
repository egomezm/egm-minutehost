import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useHost } from '../host/HostContext'
import { CALLOUT_OPTIONS, useSettings } from '../state/SettingsContext'
import { getSpeechStatus, getVoices, subscribeSpeechStatus } from '../speech/speech'

function Toggle(props: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-6 text-2xl">
      {props.label}
      <input
        type="checkbox"
        className="h-8 w-8 accent-[var(--color-accent)]"
        checked={props.checked}
        onChange={(e) => props.onChange(e.target.checked)}
      />
    </label>
  )
}

function Slider(props: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center justify-between gap-6 text-2xl">
      {props.label}
      <span className="flex w-1/2 items-center gap-3">
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          className="w-full accent-[var(--color-accent)]"
          value={props.value}
          onChange={(e) => props.onChange(Number(e.target.value))}
        />
        <span className="w-16 text-right tabular-nums">{Math.round(props.value * 100)}%</span>
      </span>
    </label>
  )
}

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { settings, update } = useSettings()
  const { say, speechSupported } = useHost()
  const [voices, setVoices] = useState(getVoices)
  const speechStatus = useSyncExternalStore(subscribeSpeechStatus, getSpeechStatus)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (!speechSupported) return
    const refresh = () => setVoices(getVoices())
    window.speechSynthesis.addEventListener('voiceschanged', refresh)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', refresh)
  }, [speechSupported])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="w-full max-w-3xl space-y-5 rounded-3xl border-4 border-border bg-surface p-8"
      >
        <h2 id="settings-title" className="font-display text-4xl font-black text-accent">
          Settings
        </h2>
        <Toggle
          label="Sound (master)"
          checked={settings.soundOn}
          onChange={(v) => update({ soundOn: v })}
        />
        <Toggle
          label="Soft ticking during countdown"
          checked={settings.tickOn}
          onChange={(v) => update({ tickOn: v })}
        />
        <Toggle
          label="Background music (10s loop)"
          checked={settings.musicOn}
          onChange={(v) => update({ musicOn: v })}
        />
        <Toggle
          label="Host speech"
          checked={settings.speechOn && speechSupported}
          onChange={(v) => update({ speechOn: v })}
        />
        {!speechSupported && (
          <p className="text-xl text-muted">
            Speech is not supported in this browser. Host lines show on screen instead.
          </p>
        )}
        {speechSupported && (
          <label className="flex items-center justify-between gap-6 text-2xl">
            Voice
            <select
              className="max-w-[60%] rounded-lg border-2 border-border bg-bg px-2 py-1 text-xl"
              value={settings.voiceURI ?? ''}
              onChange={(e) => update({ voiceURI: e.target.value || null })}
            >
              <option value="">Browser default</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>
        )}
        {speechSupported && (
          <p className="text-xl text-muted" aria-live="polite">
            Voice status: {speechStatus.voices} voices found. {speechStatus.last}.
          </p>
        )}
        <fieldset className="space-y-2">
          <legend className="text-2xl">Spoken countdown (seconds left)</legend>
          <div className="flex flex-wrap gap-3">
            {CALLOUT_OPTIONS.map((n) => (
              <label key={n} className="flex items-center gap-2 text-xl">
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-[var(--color-accent)]"
                  checked={settings.callouts.includes(n)}
                  onChange={(e) =>
                    update({
                      callouts: CALLOUT_OPTIONS.filter((o) =>
                        o === n ? e.target.checked : settings.callouts.includes(o),
                      ),
                    })
                  }
                />
                {n}
              </label>
            ))}
          </div>
        </fieldset>
        <Slider
          label="Host voice volume"
          value={settings.voiceVolume}
          onChange={(v) => update({ voiceVolume: v })}
        />
        <Slider
          label="Background music volume"
          value={settings.musicVolume}
          onChange={(v) => update({ musicVolume: v })}
        />
        <Slider
          label="Ticker volume"
          value={settings.tickVolume}
          onChange={(v) => update({ tickVolume: v })}
        />
        <div className="flex justify-between pt-2">
          <button className="btn" onClick={() => say('Welcome to Minute to Win It!')}>
            Test host voice
          </button>
          <button ref={closeRef} className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
