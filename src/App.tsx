import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { GamesProvider } from './data/GamesContext'
import { Categories } from './pages/Categories'
import { Home } from './pages/Home'
import { Materials } from './pages/Materials'
import { Play } from './pages/Play'
import { SettingsProvider } from './state/SettingsContext'

export default function App() {
  return (
    <SettingsProvider>
      <GamesProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="materials" element={<Materials />} />
            <Route path="categories" element={<Categories />} />
            <Route path="play" element={<Play />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </GamesProvider>
    </SettingsProvider>
  )
}
