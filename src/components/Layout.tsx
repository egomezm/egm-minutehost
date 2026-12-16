import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useFullscreen } from '../hooks/useFullscreen'
import { useHotkeys } from '../hooks/useHotkeys'
import { useHost } from '../host/HostContext'
import { useSettings } from '../state/SettingsContext'
import { Footer } from './Footer'
import { HostBanner } from './HostBanner'
import { SettingsPanel } from './SettingsPanel'
import { ThemeSwitcher } from './ThemeSwitcher'

const links = [
  { to: '/', label: 'Home' },
  { to: '/materials', label: 'Materials' },
  { to: '/categories', label: 'Categories' },
  { to: '/play', label: 'Play' },
]

export function Layout() {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { settings, update } = useSettings()
  const { say } = useHost()
  const toggleFullscreen = useFullscreen()

  const toggleMute = () => {
    update({ soundOn: !settings.soundOn })
    say(settings.soundOn ? 'Sound off' : 'Sound on')
  }
  useHotkeys({ f: toggleFullscreen, m: toggleMute }, !settingsOpen)

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 border-b-2 border-border px-6 py-2">
        <span className="font-display text-xl font-black whitespace-nowrap text-accent">
          Minute to Win It – Host
        </span>
        <nav aria-label="Main" className="flex gap-2">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-3 py-0.5 text-lg font-bold underline-offset-8 hover:underline ${
                  isActive ? 'bg-accent text-on-accent' : ''
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <button
            className="btn btn-sm"
            onClick={toggleMute}
            aria-pressed={!settings.soundOn}
            title="Mute (M)"
          >
            {settings.soundOn ? '🔊 Sound on' : '🔇 Muted'}
          </button>
          <button className="btn btn-sm" onClick={toggleFullscreen} title="Fullscreen (F)">
            ⛶ Fullscreen
          </button>
          <button className="btn btn-sm" onClick={() => setSettingsOpen(true)}>
            ⚙ Settings
          </button>
        </div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-8 py-4">
        <Outlet />
      </main>
      <HostBanner />
      <Footer />
      {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
    </div>
  )
}
