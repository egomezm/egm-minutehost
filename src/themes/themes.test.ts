import { THEMES, applyTheme } from './themes'

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe.each(THEMES)('theme $name', ({ colors }) => {
  it.each([
    ['text', 'bg'],
    ['text', 'surface'],
    ['muted', 'bg'],
    ['muted', 'surface'],
    ['accent', 'bg'],
    ['accent', 'surface'],
    ['accent2', 'bg'],
    ['accent2', 'surface'],
    ['danger', 'bg'],
    ['danger', 'surface'],
    ['success', 'bg'],
    ['success', 'surface'],
    ['onAccent', 'accent'],
    ['border', 'bg'],
  ] as const)('%s on %s meets WCAG AA (4.5:1)', (fg, bg) => {
    expect(contrast(colors[fg], colors[bg])).toBeGreaterThanOrEqual(4.5)
  })
})

test('applyTheme sets CSS variables', () => {
  applyTheme('light')
  expect(document.documentElement.dataset.theme).toBe('light')
  expect(document.documentElement.style.getPropertyValue('--color-on-accent')).toBe('#ffffff')
})
