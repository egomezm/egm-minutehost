import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useHost } from '../host/HostContext'
import { CALLOUT_OPTIONS, DEFAULT_SETTINGS, useSettings } from '../state/SettingsContext'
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

function ToggleSlider(props: {
  label: string
  checked: boolean
  disabled?: boolean
  onToggle: (v: boolean) => void
  value: number
  onValue: (v: number) => void
}) {
  return (
    <div className="flex items-center gap-4 text-2xl">
      <input
        type="checkbox"
        aria-label={`${props.label} on`}
        className="h-8 w-8 flex-none accent-[var(--color-accent)]"
        checked={props.checked}
        disabled={props.disabled}
        onChange={(e) => props.onToggle(e.target.checked)}
      />
      <span className="flex-1">{props.label}</span>
      <input
        type="range"
        aria-label={props.label}
        min={0}
        max={1}
        step={0.05}
        className="w-1/2 accent-[var(--color-accent)]"
        value={props.value}
        onChange={(e) => props.onValue(Number(e.target.value))}
      />
      <span className="w-16 text-right tabular-nums">{Math.round(props.value * 100)}%</span>
    </div>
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
        className="max-h-[92vh] w-full max-w-3xl space-y-5 overflow-y-auto rounded-3xl border-4 border-border bg-surface p-8"
      >
        <h2 id="settings-title" className="font-display text-4xl font-black text-accent">
          Settings
        </h2>
        <Toggle
          label="Sound (master)"
          checked={settings.soundOn}
          onChange={(v) => update({ soundOn: v })}
        />
        <ToggleSlider
          label="Host voice volume"
          checked={settings.speechOn && speechSupported}
          disabled={!speechSupported}
          onToggle={(v) => update({ speechOn: v })}
          value={settings.voiceVolume}
          onValue={(v) => update({ voiceVolume: v })}
        />
        <ToggleSlider
          label="Background music volume"
          checked={settings.musicOn}
          onToggle={(v) => update({ musicOn: v })}
          value={settings.musicVolume}
          onValue={(v) => update({ musicVolume: v })}
        />
        <ToggleSlider
          label="Ticker volume"
          checked={settings.tickOn}
          onToggle={(v) => update({ tickOn: v })}
          value={settings.tickVolume}
          onValue={(v) => update({ tickVolume: v })}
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
          {[CALLOUT_OPTIONS.filter((n) => n >= 15), CALLOUT_OPTIONS.filter((n) => n <= 10)].map(
            (row) => (
              <div key={row[0]} className="flex flex-wrap justify-between gap-x-3 gap-y-2">
                {row.map((n) => (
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
            ),
          )}
        </fieldset>
        <div className="flex justify-between pt-2">
          <div className="flex gap-3">
            <button className="btn" onClick={() => say('Welcome to Minute to Win It!')}>
              Test host voice
            </button>
            <button className="btn" onClick={() => update(DEFAULT_SETTINGS)}>
              Reset to defaults
            </button>
          </div>
          <button ref={closeRef} className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
