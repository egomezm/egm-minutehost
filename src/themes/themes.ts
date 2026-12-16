export type ThemeId = 'neon' | 'arcade' | 'light'

export interface ThemeColors {
  bg: string
  surface: string
  text: string
  muted: string
  accent: string
  onAccent: string
  accent2: string
  danger: string
  success: string
  border: string
}

export interface Theme {
  id: ThemeId
  name: string
  colors: ThemeColors
}

export const THEMES: Theme[] = [
  {
    id: 'neon',
    name: 'Neon Game Show',
    colors: {
      bg: '#0b0b1f',
      surface: '#1a1a42',
      text: '#ffffff',
      muted: '#c8c8ee',
      accent: '#ffd23f',
      onAccent: '#0b0b1f',
      accent2: '#00e5ff',
      danger: '#ff6b87',
      success: '#3cf08a',
      border: '#8a8ae6',
    },
  },
  {
    id: 'arcade',
    name: 'Classic Arcade',
    colors: {
      bg: '#000000',
      surface: '#161616',
      text: '#f5f5f5',
      muted: '#c9c9c9',
      accent: '#39ff14',
      onAccent: '#000000',
      accent2: '#ff4fd8',
      danger: '#ff5a4d',
      success: '#39ff14',
      border: '#9a9a9a',
    },
  },
  {
    id: 'light',
    name: 'High-Contrast Light',
    colors: {
      bg: '#ffffff',
      surface: '#eeeeee',
      text: '#000000',
      muted: '#333333',
      accent: '#0033cc',
      onAccent: '#ffffff',
      accent2: '#7a0099',
      danger: '#b00020',
      success: '#006b2d',
      border: '#000000',
    },
  },
]

export const DEFAULT_THEME: ThemeId = 'neon'

export const isThemeId = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v)

export function applyTheme(id: ThemeId): void {
  const theme = THEMES.find((t) => t.id === id) ?? THEMES[0]
  const root = document.documentElement
  root.dataset.theme = theme.id
  root.style.colorScheme = theme.id === 'light' ? 'light' : 'dark'
  for (const [name, value] of Object.entries(theme.colors)) {
    root.style.setProperty(`--color-${name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}`, value)
  }
}
