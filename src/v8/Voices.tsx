import { useRef, useState, type CSSProperties, type TouchEvent } from 'react'
import { testimonials } from '@/data/content'
import { reducedMotion, useInView } from './hooks'

const INTERVAL = 10000

/**
 * A deck of frosted cards. The voice in front leaves to the right as the next comes forward from
 * the deck on the left, so going forward reads left to right with the names; going back reverses it.
 */
export default function Voices() {
  const [index, setIndex] = useState(0)
  const [auto, setAuto] = useState(true)
  const [paused, setPaused] = useState(false)
  const [ref, inView] = useInView<HTMLElement>(0.35)
  const [dx, setDx] = useState<number | null>(null)
  const touch = useRef<{ x: number; y: number; t: number; axis: 'x' | 'y' | null } | null>(null)
  const n = testimonials.length

  const go = (step: number) => {
    setAuto(false)
    setIndex((i) => (i + step + n) % n)
  }

  const onTouchStart = (e: TouchEvent) => {
    const p = e.touches[0]
    touch.current = { x: p.clientX, y: p.clientY, t: performance.now(), axis: null }
  }

  const onTouchMove = (e: TouchEvent) => {
    const s = touch.current
    if (!s) return
    const p = e.touches[0]
    const mx = p.clientX - s.x
    const my = p.clientY - s.y
    if (!s.axis && Math.hypot(mx, my) > 8) s.axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y'
    if (s.axis === 'x') setDx(mx)
  }

  const onTouchEnd = () => {
    const s = touch.current
    touch.current = null
    if (s?.axis === 'x' && dx !== null) {
      const fast = Math.abs(dx) / (performance.now() - s.t) > 0.4
      if (Math.abs(dx) > 60 || (fast && Math.abs(dx) > 20)) go(dx < 0 ? 1 : -1)
    }
    setDx(null)
  }

  return (
    <section
      ref={ref}
      id="voices"
      data-ground="lilac"
      data-nav="approach"
      aria-labelledby="v8-voices-title"
      className={`v8-section v8-voices v8-reveal ${inView ? 'is-in' : ''}`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="v8-voices-pin">
      <h2 id="v8-voices-title" className="v8-h2">
        What people say
      </h2>

      <div
        className={`v8-quotes ${dx !== null ? 'is-dragging' : ''}`}
        aria-live={auto ? 'off' : 'polite'}
        style={dx !== null ? ({ '--dx': dx } as CSSProperties) : undefined}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        {testimonials.map((t, i) => {
          const rel = (i - index + n) % n
          const slot = rel === 0 ? 0 : rel === n - 1 ? -1 : Math.min(rel, 3)
          return (
          <figure
            key={t.name}
            className={`v8-quote ${i === index ? 'is-on' : ''}`}
            data-slot={slot}
            style={{ '--slot': slot } as CSSProperties}
            aria-hidden={i !== index}
          >
            <blockquote>
              <p>{t.quote}</p>
            </blockquote>
            <figcaption>
              <img src={t.avatar} alt="" width={40} height={40} loading="lazy" />
              <span>
                <span className="v8-quote-name">{t.name}</span>
                <span className="v8-muted">{t.role.replace(' | ', ', ')}</span>
              </span>
            </figcaption>
          </figure>
          )
        })}
      </div>

      <nav aria-label="Choose a testimonial" className="v8-names">
        {testimonials.map((t, i) => (
          <button
            key={t.name}
            type="button"
            aria-pressed={i === index}
            aria-label={`Quote from ${t.name}`}
            className="v8-pill"
            data-label={t.name}
            onClick={() => {
              setAuto(false)
              setIndex(i)
            }}
          >
            {t.name}
            {i === index && auto && !reducedMotion() && (
              <span
                key={index}
                aria-hidden
                className={`v8-sr v8-names-timer ${paused || !inView ? 'is-paused' : ''}`}
                style={{ animationDuration: `${INTERVAL}ms` }}
                onAnimationEnd={() => setIndex((index + 1) % testimonials.length)}
              />
            )}
          </button>
        ))}
      </nav>
      </div>
    </section>
  )
}
