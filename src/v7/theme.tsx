import { createContext, useContext } from 'react'

export type Theme = 'dark' | 'light'

export const ThemeContext = createContext<Theme>('dark')
export const useTheme = () => useContext(ThemeContext)

const STORE = 'v7-theme'

export function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORE)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* storage unavailable */
  }
  return 'dark'
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(STORE, theme)
  } catch {
    /* storage unavailable */
  }
}

type RGB = [number, number, number]

const hex = (v: string): RGB => {
  const h = v.trim().replace('#', '')
  const n = parseInt(h.length === 3 ? [...h].map((c) => c + c).join('') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/**
 * Samples the page's light (peach → ember → violet) from the CSS custom properties,
 * so canvases follow whichever theme is active.
 */
export function lightRamp(el: Element, steps: number) {
  const cs = getComputedStyle(el)
  const stops: [number, RGB][] = [
    [0, hex(cs.getPropertyValue('--peach') || '#ffc7a3')],
    [0.45, hex(cs.getPropertyValue('--ember') || '#ff6a3d')],
    [1, hex(cs.getPropertyValue('--violet') || '#7a6cf0')],
  ]
  return Array.from({ length: steps }, (_, i) => {
    const t = i / (steps - 1)
    const s = t <= stops[1][0] ? 1 : 2
    const [o0, c0] = stops[s - 1]
    const [o1, c1] = stops[s]
    const k = (t - o0) / (o1 - o0)
    return `rgb(${c0.map((c, j) => Math.round(c + (c1[j] - c) * k)).join(',')})`
  })
}
