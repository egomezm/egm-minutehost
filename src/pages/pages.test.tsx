import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { readFileSync } from 'node:fs'
import { MemoryRouter, useLocation } from 'react-router'
import App from '../App'

const games = JSON.parse(readFileSync('public/m2w-games.json', 'utf-8'))

function Where() {
  const loc = useLocation()
  return <output data-testid="where">{loc.pathname + loc.search}</output>
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <Where />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => games }),
  )
})

test('home has title, start button and links; start goes to /play', async () => {
  const user = userEvent.setup()
  renderAt('/')
  expect(screen.getByRole('heading', { level: 1, name: /minute to win it/i })).toBeInTheDocument()
  const main = screen.getByRole('main')
  expect(within(main).getByRole('link', { name: 'Materials' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: /start playing/i }))
  expect(screen.getByTestId('where')).toHaveTextContent('/play')
})

test('materials page lists collapsible cards and filters by search', async () => {
  const user = userEvent.setup()
  renderAt('/materials')
  expect(await screen.findByText(/materials$/i, { selector: 'p' })).toBeInTheDocument()
  await user.type(screen.getByRole('searchbox'), 'oreo')
  const cookie = screen.getByRole('button', { name: /^Cookie/ })
  expect(cookie).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByRole('button', { name: /^Balloon/ })).not.toBeInTheDocument()
  await user.click(cookie)
  expect(cookie).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('button', { name: 'Cookie Face' })).toBeInTheDocument()
})

test('materials sort by usage and name in both directions', async () => {
  const user = userEvent.setup()
  renderAt('/materials')
  await screen.findByText(/materials$/i, { selector: 'p' })
  const names = () =>
    screen
      .getAllByRole('heading', { level: 2 })
      .map((h) => (h.textContent ?? '').replace(/\d+$/, ''))
  await user.selectOptions(screen.getByLabelText('Sort'), 'alpha-desc')
  const desc = names()
  expect(desc).toEqual([...desc].sort((a, b) => b.localeCompare(a)))
  const counts = () =>
    screen.getAllByLabelText(/^Used in \d+ games?$/).map((e) => Number(e.textContent))
  await user.selectOptions(screen.getByLabelText('Sort'), 'used-asc')
  const asc = counts()
  expect(asc).toEqual([...asc].sort((a, b) => a - b))
  await user.selectOptions(screen.getByLabelText('Sort'), 'used-desc')
  const most = counts()
  expect(most).toEqual([...most].sort((a, b) => b - a))
})

test('categories page shows all 17 and expands to a play link', async () => {
  const user = userEvent.setup()
  renderAt('/categories')
  const solo = await screen.findByRole('button', { name: /^Solo/ })
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(17)
  await user.click(solo)
  expect(screen.getByRole('link', { name: /Play Solo games/ }).getAttribute('href')).toBe(
    '/play?category=Solo',
  )
})

test('leaderboard page prompts to start when no game is in progress', async () => {
  renderAt('/leaderboard')
  expect(await screen.findByRole('link', { name: /start playing/i })).toHaveAttribute(
    'href',
    '/play',
  )
})

test('shows a retry button when games fail to load', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))
  renderAt('/categories')
  expect(await screen.findByRole('button', { name: 'Retry' })).toBeInTheDocument()
})
