import { render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from '../App'

const games = JSON.parse(readFileSync('public/m2w-games.json', 'utf-8'))

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => games }))
})

test('team setup: add/remove limits, mode toggle and persistence', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter initialEntries={['/play']}>
      <App />
    </MemoryRouter>,
  )
  expect(await screen.findAllByRole('textbox')).toHaveLength(2)
  for (let i = 0; i < 8; i++) {
    const add = screen.getByRole('button', { name: /add team/i })
    if (!add.hasAttribute('disabled')) await user.click(add)
  }
  expect(screen.getAllByRole('textbox')).toHaveLength(8)
  expect(screen.getByRole('button', { name: /add team/i })).toBeDisabled()

  await user.click(screen.getByRole('radio', { name: /simultaneous/i }))
  const first = screen.getAllByRole('textbox')[0]
  await user.clear(first)
  await user.type(first, 'Rockets')

  const session = JSON.parse(localStorage.getItem('minutehost_session')!)
  expect(session.teams).toHaveLength(8)
  expect(session.teams[0].name).toBe('Rockets')
  expect(JSON.parse(localStorage.getItem('minutehost_settings')!).turnMode).toBe('simultaneous')
})
