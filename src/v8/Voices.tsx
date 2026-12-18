import { useState, type CSSProperties } from 'react'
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
      <h2 id="v8-voices-title" className="v8-h2">
        What people say
      </h2>

      <div className="v8-quotes" aria-live={auto ? 'off' : 'polite'}>
        {testimonials.map((t, i) => {
          const n = testimonials.length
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
    </section>
  )
}
