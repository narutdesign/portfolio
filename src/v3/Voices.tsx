import { useState } from 'react'
import { testimonials } from '@/data/content'
import { mono, useTone } from '@/v3/tone'

/** Many voices, one in focus: each quote resolves from blur when selected. */
export default function Voices() {
  const { theme } = useTone()
  const [i, setI] = useState(0)
  const t = testimonials[i]

  return (
    <section id="voices" aria-labelledby="voices-title" className="px-6 py-24 md:px-[6vw] md:py-32">
      <p className={mono} style={{ color: theme.muted }}>
        Voices
      </p>
      <h2 id="voices-title" className="mt-4 text-4xl leading-[1.05] font-medium tracking-tight md:text-6xl">
        Many voices, one clear line.
      </h2>

      <div role="tablist" aria-label="Testimonials" className={`mt-12 flex flex-wrap gap-x-6 gap-y-3 ${mono}`}>
        {testimonials.map((v, k) => (
          <button
            key={v.name}
            role="tab"
            aria-selected={k === i}
            onClick={() => setI(k)}
            className="uppercase transition-colors hover:text-[var(--accent)]"
            style={{ color: k === i ? theme.fg : theme.muted }}
          >
            {v.name}
          </button>
        ))}
      </div>

      <figure key={i} className="v3-focus-in mt-12 max-w-5xl md:mt-16">
        <blockquote className="text-2xl leading-[1.3] font-normal tracking-tight md:text-4xl">“{t.quote}”</blockquote>
        <figcaption className="mt-10 flex items-center gap-4">
          <img src={t.avatar} alt="" className="size-12 rounded-full object-cover grayscale" />
          <div>
            <div className="font-medium">{t.name}</div>
            <div className={mono} style={{ color: theme.muted }}>
              {t.role}
            </div>
          </div>
        </figcaption>
      </figure>
    </section>
  )
}
