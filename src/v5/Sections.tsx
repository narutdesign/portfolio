import { whatIDo, testimonials, clients, profile } from '@/data/content'
import { useInView } from './hooks'
import { BridgesArt, ClarityArt, LaddersArt, QualityArt } from './Illustrations'

const pillarArt = [ClarityArt, LaddersArt, QualityArt, BridgesArt]
const YEAR = new Date().getFullYear()

function splitLast(title: string) {
  const i = title.lastIndexOf(' ')
  return i < 0 ? ['', title] : [title.slice(0, i + 1), title.slice(i + 1)]
}

function Pillar({ index }: { index: number }) {
  const [ref, inView] = useInView<HTMLLIElement>({ threshold: 0.35 })
  const p = whatIDo[index]
  const Art = pillarArt[index]
  const [first, last] = splitLast(p.title)
  return (
    <li ref={ref} className={`v5-pillar ${inView ? 'is-in' : ''}`}>
      <div className="v5-pillar__art">
        <Art />
      </div>
      <div className="v5-pillar__body">
        <h3 className="v5-pillar__title v5-fade" style={{ ['--d' as string]: 300 }}>
          <span className="v5-pillar__num" aria-hidden="true">
            {index + 1}.
          </span>
          {first}
          <em>{last}</em>
        </h3>
        <div className="v5-fade" style={{ ['--d' as string]: 450 }}>
          {p.body.map((b) => (
            <p key={b}>{b}</p>
          ))}
        </div>
      </div>
    </li>
  )
}

export function Approach() {
  const [ref, inView] = useInView<HTMLDivElement>()
  return (
    <section id="approach" aria-labelledby="v5-approach-title" className="v5-section">
      <div className="v5-wrap v5-grid">
        <div ref={ref} className={`v5-approach__head ${inView ? 'is-in' : ''}`}>
          <h2 id="v5-approach-title" className="v5-approach__title v5-fade">
            How I <em>lead</em>
          </h2>
          <p className="v5-approach__lede v5-fade" style={{ ['--d' as string]: 150 }}>
            Four habits I bring to every team and every brief — written down, so they can be held to.
          </p>
        </div>
        <ol className="v5-pillars">
          {whatIDo.map((p, i) => (
            <Pillar key={p.title} index={i} />
          ))}
        </ol>
      </div>
    </section>
  )
}

function Quote({ index, lead = false, delay = 0 }: { index: number; lead?: boolean; delay?: number }) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.25 })
  const t = testimonials[index]
  return (
    <figure ref={ref} className={`v5-quote ${lead ? 'v5-quote--lead' : ''} ${inView ? 'is-in' : ''}`}>
      <div className="v5-fade" style={{ ['--d' as string]: delay }}>
        <blockquote>
          <p>
            <span className="v5-hang" aria-hidden="true">
              “
            </span>
            {t.quote}
            <span aria-hidden="true">”</span>
          </p>
        </blockquote>
        <figcaption>
          <img src={t.avatar} alt="" loading="lazy" />
          <span>
            <span className="v5-smcp">{t.name}</span>
            <span className="v5-quote__role">{t.role.replace(' | ', ', ')}</span>
          </span>
        </figcaption>
      </div>
    </figure>
  )
}

const LEAD = 2

export function Voices() {
  const [ref, inView] = useInView<HTMLDivElement>()
  const rest = testimonials.map((_, i) => i).filter((i) => i !== LEAD)
  return (
    <section id="voices" aria-labelledby="v5-voices-title" className="v5-section">
      <div className="v5-wrap v5-grid">
        <div ref={ref} className={`v5-voices__head ${inView ? 'is-in' : ''}`}>
          <h2 id="v5-voices-title" className="v5-voices__title v5-fade">
            In their <em>words</em>
          </h2>
        </div>
        <Quote index={LEAD} lead />
        <div className="v5-quotes">
          {rest.map((i, k) => (
            <Quote key={i} index={i} delay={(k % 2) * 120} />
          ))}
        </div>
      </div>
    </section>
  )
}

export function Clients() {
  const [ref, inView] = useInView<HTMLDivElement>()
  return (
    <section aria-labelledby="v5-clients-title" className="v5-clients">
      <div className="v5-wrap v5-grid">
        <div ref={ref} className={`v5-clients__inner ${inView ? 'is-in' : ''}`}>
          <h2 id="v5-clients-title" className="v5-clients__title v5-fade">
            In the company of
          </h2>
          <ul className="v5-fade" style={{ ['--d' as string]: 150 }}>
            {clients.map((c) => (
              <li key={c.logo}>
                <img src={c.logo} alt={c.name} loading="lazy" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export function Colophon() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.3 })
  return (
    <footer id="contact" aria-labelledby="v5-contact-title" className="v5-colophon">
      <div ref={ref} className={`v5-wrap v5-grid ${inView ? 'is-in' : ''}`}>
        <h2 id="v5-contact-title" className="v5-colophon__title">
          <span className="v5-line" style={{ ['--i' as string]: 0 }}>
            <span className="v5-fade">
              Let’s <em>talk.</em>
            </span>
          </span>
        </h2>
        <div className="v5-colophon__links v5-fade" style={{ ['--d' as string]: 250 }}>
          <a href={`mailto:${profile.email}`}>
            <small>Write</small> {profile.email}
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            <small>Follow</small> LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="v5-colophon__note v5-sans">
          <p>
            <strong>Colophon</strong> — Set in Newsreader and Geist, on warm paper with a single vermilion. Designed and
            built by {profile.name}.
          </p>
          <p>© {YEAR}</p>
        </div>
      </div>
    </footer>
  )
}
