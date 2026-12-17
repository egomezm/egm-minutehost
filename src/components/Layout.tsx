import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { useFullscreen } from '../hooks/useFullscreen'
import { useHotkeys } from '../hooks/useHotkeys'
import { useHost } from '../host/HostContext'
import { useSettings } from '../state/SettingsContext'
import { Footer } from './Footer'
import { HostBanner } from './HostBanner'
import { SettingsPanel } from './SettingsPanel'
import { ThemeSwitcher } from './ThemeSwitcher'

const iconProps = {
  width: 28,
  height: 28,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

const SpeakerIcon = () => (
  <svg {...iconProps}>
    <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
  </svg>
)
const MuteIcon = () => (
  <svg {...iconProps}>
    <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
    <path d="m16 9 6 6m0-6-6 6" />
  </svg>
)
const EnterFullscreenIcon = () => (
  <svg {...iconProps}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
)
const ExitFullscreenIcon = () => (
  <svg {...iconProps}>
    <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
  </svg>
)
const GearIcon = () => (
  <span aria-hidden="true" className="text-3xl leading-none">
    ⚙
  </span>
)

const links = [
  { to: '/', label: 'Home' },
  { to: '/materials', label: 'Materials' },
  { to: '/categories', label: 'Categories' },
  { to: '/play', label: 'Play' },
  { to: '/leaderboard', label: 'Leaderboard' },
]

export function Layout() {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { settings, update } = useSettings()
  const { say } = useHost()
  const toggleFullscreen = useFullscreen()
  const [isFullscreen, setIsFullscreen] = useState(() => !!document.fullscreenElement)

  useEffect(() => {
    const sync = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  const toggleMute = () => {
    update({ soundOn: !settings.soundOn })
    say(settings.soundOn ? 'Sound off' : 'Sound on')
  }
  useHotkeys({ f: toggleFullscreen, m: toggleMute }, !settingsOpen)

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 border-b-2 border-border py-2 pr-[11.5rem] pl-6">
        <Link to="/" aria-label="Minute to Win It – Host, home" className="shrink-0">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="h-12 w-12" />
        </Link>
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
        <div className="ml-auto flex items-center gap-2">
          <ThemeSwitcher />
        </div>
      </header>
      <div className="fixed top-2 right-4 z-40 flex items-center gap-2">
        <button
          className="btn btn-sm btn-icon"
          onClick={toggleMute}
          aria-label={settings.soundOn ? 'Mute sound' : 'Unmute sound'}
          title={settings.soundOn ? 'Mute (M)' : 'Unmute (M)'}
        >
          {settings.soundOn ? <SpeakerIcon /> : <MuteIcon />}
        </button>
        <button
          className="btn btn-sm btn-icon"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
          title={isFullscreen ? 'Exit full screen (F)' : 'Full screen (F)'}
        >
          {isFullscreen ? <ExitFullscreenIcon /> : <EnterFullscreenIcon />}
        </button>
        <button
          className="btn btn-sm btn-icon"
          onClick={() => setSettingsOpen(true)}
          aria-label="Settings"
          title="Settings"
        >
          <GearIcon />
        </button>
      </div>
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-8 py-4">
        <Outlet />
      </main>
      <HostBanner />
      <Footer />
      {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
    </div>
  )
}
