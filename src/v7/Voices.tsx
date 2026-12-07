import { useState } from 'react'
import { testimonials } from '@/data/content'
import { reducedMotion, useInView } from './hooks'

const INTERVAL = 10000

/** One voice at a time, crossfading slowly; the five names are the only control. */
export default function Voices() {
  const [index, setIndex] = useState(0)
  const [auto, setAuto] = useState(true)
  const [paused, setPaused] = useState(false)
  const [ref, inView] = useInView<HTMLElement>(0.35)

  return (
    <section
      ref={ref}
      id="voices"
      aria-labelledby="v7-voices-title"
      className={`v7-section v7-voices v7-reveal ${inView ? 'is-in' : ''}`}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <h2 id="v7-voices-title" className="v7-label">
        In their words
      </h2>

      <div className="v7-quotes" aria-live={auto ? 'off' : 'polite'}>
        {testimonials.map((t, i) => (
          <figure key={t.name} className={`v7-quote ${i === index ? 'is-on' : ''}`} aria-hidden={i !== index}>
            <blockquote>
              <p>{t.quote}</p>
            </blockquote>
            <figcaption>
              <img src={t.avatar} alt="" width={40} height={40} loading="lazy" />
              <span>
                <span className="v7-quote-name">{t.name}</span>
                <span className="v7-muted">{t.role.replace(' | ', ', ')}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      <nav aria-label="Choose a testimonial" className="v7-names">
        {testimonials.map((t, i) => (
          <button
            key={t.name}
            type="button"
            aria-pressed={i === index}
            aria-label={`Quote from ${t.name}`}
            className={i === index ? 'is-on' : ''}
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
                className={`v7-names-timer ${paused || !inView ? 'is-paused' : ''}`}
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
