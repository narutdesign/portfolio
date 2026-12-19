import { useEffect, useRef, useState, type RefObject } from 'react'

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

/** Flags an element once it has entered the viewport. */
export function useInView<T extends Element>(threshold = 0.25, rootMargin = '0px 0px -8% 0px') {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(() => reducedMotion() || !('IntersectionObserver' in window))

  useEffect(() => {
    const el = ref.current
    if (!el || inView) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold, rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold, rootMargin, inView])

  return [ref, inView] as const
}

/** Smoothly scrolls to an in-page anchor, honouring reduced motion. */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(null, '', `#${id}`)
}

const GROUNDS = { paper: '#F1EBE3', sheet: '#FCFAF7', stone: '#F0ECE6', lilac: '#ECE8F1', blush: '#F7EEE8', ink: '#17141F', image: '#FCFAF7' } as const

/**
 * Sections paint their own solid grounds. On each scroll frame, the section under the header
 * sets data-under (so the frost tints to match) and the one at the middle of the viewport sets
 * the active nav item. Reading positions directly, rather than waiting for intersection events,
 * keeps both right after fast jumps from the nav.
 */
export function useGround(root: RefObject<HTMLElement | null>) {
  const [section, setSection] = useState('')
  useEffect(() => {
    const el = root.current
    if (!el) return
    const sections = [...el.querySelectorAll<HTMLElement>('main > section, main > div > section, main section[data-ground]')]
    const nav = el.querySelector<HTMLElement>('.v8-nav')
    /** The innermost section spanning y, so nested sections win over their parents. */
    const at = (y: number) => {
      let hit: HTMLElement | undefined
      for (const s of sections) {
        const r = s.getBoundingClientRect()
        if (r.top <= y && r.bottom > y) hit = s
      }
      return hit
    }
    let raf = 0
    const update = () => {
      raf = 0
      const under = at((nav?.offsetHeight ?? 64) / 2)
      const ground = (under?.closest<HTMLElement>('[data-ground]')?.dataset.ground ?? 'paper') as keyof typeof GROUNDS
      if (el.dataset.under !== ground) {
        el.dataset.under = ground
        document.documentElement.style.backgroundColor = GROUNDS[ground]
      }
      const id = at(window.innerHeight / 2)?.dataset.nav ?? ''
      if (el.dataset.section !== id) el.dataset.section = id
      setSection(id)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [root])
  return section
}

/** Where on the opening's track the line starts to open into ink. */
export const OPEN_AT = 0.68
// The ink is full before the pin releases, so the intro can rise straight in.
export const OPEN_TO = 0.8
/** How many times more scroll the opening of the ink takes than the other phases' pace. */
const SLOW = 2.5
// Keep .v8-hero (v8.css)'s height in step: 250svh + (SLOW - 1) * 0.12 * 150svh.

/**
 * Progress (--t, 0..1) through the opening. Every phase moves at the same pace except the
 * line opening into ink, which is given SLOW times the scroll so the hand-off isn't rushed.
 */
export function openingProgress(r: DOMRect) {
  const span = r.height - window.innerHeight
  if (span <= 0) return 0
  const gap = OPEN_TO - OPEN_AT
  const unit = span / (1 + (SLOW - 1) * gap)
  const s = Math.max(0, -r.top) / unit
  const t = s < OPEN_AT ? s : s < OPEN_AT + gap * SLOW ? OPEN_AT + (s - OPEN_AT) / SLOW : s - gap * (SLOW - 1)
  return Math.min(1, t)
}
