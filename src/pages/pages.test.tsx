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

test('materials page lists cards and filters by search', async () => {
  const user = userEvent.setup()
  renderAt('/materials')
  expect(await screen.findByText(/materials$/i, { selector: 'p' })).toBeInTheDocument()
  await user.type(screen.getByRole('searchbox'), 'oreo')
  expect(screen.getByRole('heading', { name: 'Cookie' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Balloon' })).not.toBeInTheDocument()
})

test('categories page shows all 17 and links to play filtered', async () => {
  renderAt('/categories')
  const links = await within(await screen.findByRole('list')).findAllByRole('link')
  expect(links).toHaveLength(17)
  expect(links[0].getAttribute('href')).toMatch(/^\/play\?category=/)
})

test('shows a retry button when games fail to load', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }))
  renderAt('/categories')
  expect(await screen.findByRole('button', { name: 'Retry' })).toBeInTheDocument()
})
