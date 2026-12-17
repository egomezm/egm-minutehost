import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { GamesProvider } from './data/GamesContext'
import { HostProvider } from './host/HostContext'
import { Categories } from './pages/Categories'
import { Home } from './pages/Home'
import { LeaderboardPage } from './pages/LeaderboardPage'
import { Materials } from './pages/Materials'
import { Play } from './pages/Play'
import { SessionProvider } from './state/SessionContext'
import { SettingsProvider } from './state/SettingsContext'

export default function App() {
  return (
    <SettingsProvider>
      <SessionProvider>
        <GamesProvider>
          <HostProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="materials" element={<Materials />} />
                <Route path="categories" element={<Categories />} />
                <Route path="leaderboard" element={<LeaderboardPage />} />
                <Route path="play" element={<Play />} />
                <Route path="*" element={<Home />} />
              </Route>
            </Routes>
          </HostProvider>
        </GamesProvider>
      </SessionProvider>
    </SettingsProvider>
  )
}
