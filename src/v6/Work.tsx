import type { PointerEvent } from 'react'
import { Link } from 'react-router'
import { clients, projects } from '@/data/content'
import { Arrow } from './Hero'
import { vars } from './hooks'

export function Clients() {
  return (
    <section aria-labelledby="v6-clients" className="v6-container pt-20 md:pt-28">
      <h2 id="v6-clients" className="v6-caption text-center" data-reveal>
        Trusted by teams at
      </h2>
      <ul className="v6-logos" data-reveal style={vars({ '--d': 1 })}>
        {clients.map((c) => (
          <li key={c.logo}>
            <img src={c.logo} alt={c.name === 'Client' ? 'Client logo' : c.name} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  )
}

const LAYOUT = ['md:col-span-2', '', '', '', '']

function spotlight(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}

export default function Work() {
  return (
    <section id="work" aria-labelledby="v6-work-title" className="v6-section v6-section--work v6-mesh v6-mesh--a">
      <div className="v6-container">
        <header className="v6-section-head">
          <h2 id="v6-work-title" className="v6-h2" data-reveal>
            Selected work
          </h2>
          <p className="v6-lede max-w-md" data-reveal style={vars({ '--d': 1 })}>
            Products and services shaped for Microsoft, the NHS and fintech — each one a tangle of people,
            systems and constraints made simple.
          </p>
        </header>

        <ul className="v6-bento">
          {projects.map((p, i) => (
            <li key={p.slug} className={LAYOUT[i]} data-reveal style={vars({ '--d': i % 3 })}>
              <Link to={`/project/${p.slug}`} className={`v6-card ${i === 0 ? 'v6-card--lead' : ''}`} onPointerMove={spotlight}>
                <div className="v6-card__media">
                  <img src={p.hero} alt="" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
                </div>
                <div className="v6-card__body">
                  <div className="min-w-0">
                    <h3 className="v6-card__title">{p.title}</h3>
                    <p className="v6-card__desc">{p.intro.body[0]}</p>
                    <p className="v6-card__meta">
                      {p.client} <span aria-hidden="true">·</span> {p.years}
                    </p>
                  </div>
                  <span className="v6-card__go" aria-hidden="true">
                    <Arrow />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
