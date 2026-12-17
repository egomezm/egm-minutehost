import { useSettings } from '../state/SettingsContext'
import { THEMES } from '../themes/themes'

export function ThemeSwitcher() {
  const { settings, update } = useSettings()
  return (
    <label className="flex items-center gap-2 text-base font-bold">
      <span className="sr-only sm:not-sr-only">Theme</span>
      <select
        className="rounded-lg border-2 border-border bg-surface px-2 py-0.5 text-base"
        value={settings.theme}
        onChange={(e) => update({ theme: e.target.value as typeof settings.theme })}
      >
        {THEMES.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </label>
  )
}
