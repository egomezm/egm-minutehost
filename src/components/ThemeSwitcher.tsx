import { useSettings } from '../state/SettingsContext'
import { THEMES } from '../themes/themes'

export function ThemeSwitcher() {
  const { settings, update } = useSettings()
  return (
    <label className="flex items-center gap-2 justify-between text-xl font-bold sm:text-2xl">
      Theme
      <select
        className="rounded-lg border-2 border-border bg-surface px-2 py-1 text-xl"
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
