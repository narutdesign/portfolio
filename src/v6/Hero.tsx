import { useCallback, useEffect, useRef, type PointerEvent } from 'react'
import { profile } from '@/data/content'
import { useReducedMotion, vars } from './hooks'

/*
 * "complexity" arrives as scattered glyphs and snaps onto the baseline;
 * "clarity." racks into focus. Offsets are in em so they scale with type.
 */
const SCATTER = [
  { x: -0.08, y: 0.32, r: -14, o: 3 },
  { x: 0.12, y: -0.38, r: 9, o: 7 },
  { x: -0.05, y: 0.22, r: 6, o: 1 },
  { x: 0.18, y: 0.5, r: -10, o: 8 },
  { x: -0.1, y: -0.46, r: 18, o: 0 },
  { x: 0.08, y: 0.28, r: -7, o: 5 },
  { x: -0.14, y: -0.3, r: 22, o: 9 },
  { x: 0.1, y: 0.42, r: -16, o: 2 },
  { x: -0.06, y: -0.24, r: 11, o: 6 },
  { x: 0.16, y: 0.36, r: -8, o: 4 },
]
const WORD = 'complexity'

const COLS = 12

export default function Hero() {
  const reduced = useReducedMotion()
  const repel = useRepel(reduced)

  return (
    <section id="top" className="v6-hero" aria-labelledby="v6-hero-title">
      <div className="v6-container v6-hero__frame">
        <div className="v6-hero__grid" aria-hidden="true">
          {Array.from({ length: COLS }, (_, i) => (
            <span key={i} style={vars({ '--c': i })} />
          ))}
        </div>

        <p className="v6-hero__eyebrow v6-mono v6-rise" style={vars({ '--i': 0 })}>
          <span className="v6-hero__mark" aria-hidden="true" />
          {profile.title}
        </p>

        <h1 id="v6-hero-title" className="v6-hero__title">
          <span className="sr-only">Turn complexity into clarity.</span>
          <span className="v6-hero__line v6-hero__line--muted" aria-hidden="true">
            <span className="v6-rise inline-block" style={vars({ '--i': 1 })}>
              Turn
            </span>{' '}
            <span ref={repel.ref} className="v6-hero__scatter" onPointerMove={repel.move} onPointerLeave={repel.leave}>
              {WORD.split('').map((ch, i) => {
                const s = SCATTER[i]
                return (
                  <span
                    key={i}
                    className="v6-hero__letter"
                    style={vars({ '--x': `${s.x}em`, '--y': `${s.y}em`, '--r': `${s.r}deg`, '--o': s.o })}
                  >
                    <span className="v6-hero__letter-inner">{ch}</span>
                  </span>
                )
              })}
            </span>
          </span>
          <span className="v6-hero__line" aria-hidden="true">
            <span className="v6-rise inline-block" style={vars({ '--i': 9 })}>
              into
            </span>{' '}
            <span className="v6-hero__focus">
              clarity<span className="v6-hero__period">.</span>
            </span>
          </span>
        </h1>

        <div className="v6-hero__foot">
          <span className="v6-hero__rule" aria-hidden="true" />
          <p className="v6-hero__lede v6-rise" style={vars({ '--i': 14 })}>
            {profile.intro}
          </p>
          <div className="v6-hero__actions v6-rise" style={vars({ '--i': 15 })}>
            <a href="#work" className="v6-btn v6-btn--ink">
              View selected work
              <Arrow className="rotate-90" />
            </a>
            <a href="#contact" className="v6-hero__link">
              Get in touch
              <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Glyphs of "complexity" drift away from a fine pointer, then settle back. */
function useRepel(reduced: boolean) {
  const ref = useRef<HTMLSpanElement>(null)
  const raf = useRef(0)
  const enabled = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => (enabled.current = mq.matches && !reduced)
    sync()
    mq.addEventListener('change', sync)
    return () => {
      mq.removeEventListener('change', sync)
      cancelAnimationFrame(raf.current)
    }
  }, [reduced])

  const move = useCallback((e: PointerEvent) => {
    if (!enabled.current || !ref.current) return
    const { clientX, clientY } = e
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      const word = ref.current
      if (!word) return
      const size = parseFloat(getComputedStyle(word).fontSize)
      const radius = size * 1.1
      word.querySelectorAll<HTMLElement>('.v6-hero__letter').forEach((el) => {
        const r = el.getBoundingClientRect()
        const dx = r.left + r.width / 2 - clientX
        const dy = r.top + r.height / 2 - clientY
        const d = Math.hypot(dx, dy) || 1
        const f = Math.max(0, 1 - d / radius) ** 2
        const inner = el.firstElementChild as HTMLElement
        inner.style.transform = f
          ? `translate(${((dx / d) * f * 0.22).toFixed(3)}em, ${((dy / d) * f * 0.22).toFixed(3)}em) rotate(${(Math.sign(dx) * f * 14).toFixed(1)}deg)`
          : ''
      })
    })
  }, [])

  const leave = useCallback(() => {
    cancelAnimationFrame(raf.current)
    ref.current?.querySelectorAll<HTMLElement>('.v6-hero__letter-inner').forEach((el) => (el.style.transform = ''))
  }, [])

  return { ref, move, leave }
}

export function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg className={`v6-arrow ${className}`} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
