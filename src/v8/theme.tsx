import { createContext, useContext } from 'react'

export type Theme = 'dark' | 'light'

export const ThemeContext = createContext<Theme>('light')
export const useTheme = () => useContext(ThemeContext)

type RGB = [number, number, number]

const hex = (v: string): RGB => {
  const h = v.trim().replace('#', '')
  const n = parseInt(h.length === 3 ? [...h].map((c) => c + c).join('') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** The tonal shift as a ramp: pale peach, peach, ember, violet, ink — read from the page's custom properties. */
export function lightRamp(el: Element, steps: number) {
  const cs = getComputedStyle(el)
  const stops = [
    hex(cs.getPropertyValue('--tint') || '#f2c6a8'),
    hex(cs.getPropertyValue('--tone-warm') || '#e3895c'),
    hex(cs.getPropertyValue('--tone-mid') || '#dc4a20'),
    hex(cs.getPropertyValue('--accent') || '#5a4bd6'),
    hex(cs.getPropertyValue('--ink') || '#1d1a2b'),
  ]
  return Array.from({ length: steps }, (_, i) => {
    const p = (i / (steps - 1)) * (stops.length - 1)
    const s = Math.min(stops.length - 2, Math.floor(p))
    const k = p - s
    const [a, b] = [stops[s], stops[s + 1]]
    return `rgb(${a.map((c, j) => Math.round(c + (b[j] - c) * k)).join(',')})`
  })
}
