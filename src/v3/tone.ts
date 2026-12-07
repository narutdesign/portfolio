import { createContext, useContext } from 'react'
import { THEMES, type Theme } from '@/lab/palette'

export type Tone = {
  theme: Theme
  accent: string
  motion: boolean
}

export const ToneContext = createContext<Tone>({ theme: THEMES.paper, accent: THEMES.paper.accent, motion: true })
export const useTone = () => useContext(ToneContext)

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/** 0 when the element's top hits `start` (fraction of viewport height), 1 after travelling `span` viewports. */
export function viewProgress(el: Element, start = 1, span = 0.6) {
  const r = el.getBoundingClientRect()
  const vh = window.innerHeight
  return clamp01((vh * start - r.top) / (vh * span))
}

export const mono = 'font-mono text-[11px] tracking-[0.14em] uppercase'
export const textLink =
  'underline-offset-[6px] decoration-[var(--accent)] decoration-1 transition-colors hover:underline focus-visible:underline'
