import { render, screen } from '@testing-library/react'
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
  await user.click(screen.getByRole('link', { name: 'Materials' }))
  expect(screen.getByRole('heading', { name: 'Materials' })).toBeInTheDocument()
  await user.selectOptions(screen.getByLabelText('Theme'), 'light')
  expect(document.documentElement.dataset.theme).toBe('light')
})
