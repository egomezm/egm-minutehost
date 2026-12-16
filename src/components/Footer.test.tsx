import { render, screen } from '@testing-library/react'
import { Footer } from './Footer'
import pkg from '../../package.json'

test('footer shows the package.json version', () => {
  render(<Footer />)
  expect(screen.getByRole('contentinfo')).toHaveTextContent(`v${pkg.version}`)
})
