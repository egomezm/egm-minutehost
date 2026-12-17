import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from './App'

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }))
})

test('navigation and theme switching work', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )
  await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: 'Materials' }))
  expect(screen.getByRole('heading', { name: 'Materials' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: /settings/i }))
  await user.selectOptions(screen.getByLabelText('Theme'), 'light')
  expect(document.documentElement.dataset.theme).toBe('light')
})

test('settings panel opens, toggles sound and closes with Escape', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )
  await user.click(screen.getByRole('button', { name: /settings/i }))
  const sound = screen.getByRole('checkbox', { name: /^sounds$/i })
  await user.click(sound)
  expect(JSON.parse(localStorage.getItem('minutehost_settings')!).soundOn).toBe(true)
  expect(screen.getByText(/speech is not supported/i)).toBeInTheDocument()
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
