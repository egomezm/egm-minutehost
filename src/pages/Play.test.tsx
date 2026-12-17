import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { readFileSync } from 'node:fs'
import { MemoryRouter } from 'react-router'
import App from '../App'
import { createSession, sessionReducer } from '../state/session'

const games = JSON.parse(readFileSync('public/m2w-games.json', 'utf-8'))

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(
    'minutehost_session',
    JSON.stringify(sessionReducer(createSession(), { type: 'startGame' })),
  )
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => games }),
  )
})

function renderPlay(path = '/play') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

test('category filter limits the list', async () => {
  renderPlay('/play?category=Solo')
  const solo = games.filter((g: { category: string[] }) => g.category.includes('Solo')).length
  expect(await screen.findByText(`${solo} games`)).toBeInTheDocument()
})

test('Space picks a random game, Space again starts the 3-2-1 intro, R restarts the timer', async () => {
  const user = userEvent.setup()
  renderPlay()
  await screen.findByRole('heading', { name: /pick the next challenge/i })
  await user.keyboard(' ')
  expect(await screen.findByRole('button', { name: /start timer/i })).toBeInTheDocument()
  expect(screen.getByText('You need')).toBeInTheDocument()
  await user.keyboard(' ')
  expect(screen.getByTestId('timer-view')).toHaveTextContent('3')
  await user.keyboard('r')
  expect(screen.getByTestId('timer-view')).toHaveTextContent('3')
  expect(screen.queryByRole('button', { name: /reset|next game/i })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: /^Score / })).toBeInTheDocument()
})

test('New game asks for confirmation before clearing', async () => {
  const user = userEvent.setup()
  renderPlay()
  await user.click(await screen.findByRole('button', { name: 'New game' }))
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.getByRole('heading', { name: /pick the next challenge/i })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'New game' }))
  await user.click(screen.getByRole('button', { name: /yes, start over/i }))
  expect(screen.getByRole('heading', { name: /team setup/i })).toBeInTheDocument()
})

test('game picker can be sorted alphabetically and by difficulty', async () => {
  const user = userEvent.setup()
  renderPlay()
  await screen.findByRole('heading', { name: /pick the next challenge/i })
  const titles = () =>
    screen
      .getAllByRole('listitem')
      .map((li) => li.querySelector('span')?.textContent ?? '')
      .filter(Boolean)
  await user.selectOptions(screen.getByLabelText('Sort'), 'alpha-asc')
  const asc = titles()
  expect(asc).toEqual([...asc].sort((a, b) => a.localeCompare(b)))
  await user.selectOptions(screen.getByLabelText('Sort'), 'diff-desc')
  const firstHard = screen.getAllByRole('listitem')[0]
  expect(firstHard).toHaveTextContent(/Hard/)
})
