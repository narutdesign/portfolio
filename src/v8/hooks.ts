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

const GROUNDS = { paper: '#F1EBE3', sheet: '#FCFAF7', stone: '#F0ECE6', lilac: '#ECE8F1', ink: '#17141F' } as const

/**
 * Sections paint their own solid grounds. Two bands read them: the section under the
 * header sets data-under (so the frost tints to match) and the one crossing the middle
 * of the viewport sets the active nav item.
 */
export function useGround(root: RefObject<HTMLElement | null>) {
  const [section, setSection] = useState('')
  useEffect(() => {
    const el = root.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          el.dataset.section = (e.target as HTMLElement).dataset.nav ?? ''
          setSection(el.dataset.section)
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    const top = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const ground = ((e.target as HTMLElement).dataset.ground ?? 'paper') as keyof typeof GROUNDS
          el.dataset.under = ground
          document.documentElement.style.backgroundColor = GROUNDS[ground]
        }
      },
      { rootMargin: '0px 0px -95% 0px' },
    )
    el.querySelectorAll('main > section, main > div > section, main section[data-ground]').forEach((s) => {
      io.observe(s)
      top.observe(s)
    })
    return () => {
      io.disconnect()
      top.disconnect()
    }
  }, [root])
  return section
}
