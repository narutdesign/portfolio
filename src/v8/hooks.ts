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
