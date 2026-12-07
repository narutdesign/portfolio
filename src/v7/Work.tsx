import { useState } from 'react'
import { Link } from 'react-router'
import { projects } from '@/data/content'
import { useInView } from './hooks'

const [featured, ...rest] = projects
// Until the flagship has real imagery, a field of light stands in for it.
const PLACEHOLDER = featured.hero.endsWith('flagship-hero.svg')

/** Featured case study: the image emerges from darkness as it enters view. */
function Featured() {
  const [ref, inView] = useInView<HTMLAnchorElement>(0.2)
  return (
    <Link ref={ref} to={`/project/${featured.slug}`} className={`v7-featured ${inView ? 'is-in' : ''}`}>
      <div className="v7-featured-media">
        {PLACEHOLDER ? <div className="v7-field" /> : <img src={featured.hero} alt="" loading="lazy" />}
      </div>
      <div className="v7-featured-copy">
        <div>
          <h3 className="v7-featured-title">{featured.title}</h3>
          <p className="v7-muted">
            {featured.client}, {featured.years}
          </p>
        </div>
        <p className="v7-featured-body">{featured.intro.body[0]}</p>
      </div>
    </Link>
  )
}

/**
 * An index of case studies. On desktop a fixed viewer sits beside the list and
 * shows the image of whichever row is lit, so nothing ever covers the titles.
 */
function Index() {
  const [active, setActive] = useState<number | null>(null)
  const [shown, setShown] = useState(0)
  const light = (i: number) => {
    setActive(i)
    setShown(i)
  }

  return (
    <div className="v7-index" data-active={active !== null ? '' : undefined} onPointerLeave={() => setActive(null)}>
      <ol>
        {rest.map((p, i) => (
          <li key={p.slug}>
            <Link
              to={`/project/${p.slug}`}
              className={`v7-row ${active === i ? 'is-active' : ''}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && light(i)}
              onFocus={() => light(i)}
              onBlur={() => setActive(null)}
            >
              <span className="v7-row-media">
                <img src={p.hero} alt="" loading="lazy" />
              </span>
              <span className="v7-row-title" data-text={p.title}>
                {p.title}
              </span>
              <span className="v7-row-meta">
                {p.client}
                <span className="v7-row-years">{p.years}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <div className={`v7-viewer ${active !== null ? 'is-on' : ''}`} aria-hidden>
        <div className="v7-viewer-frame">
          {rest.map((p, i) => (
            <img key={p.slug} src={p.hero} alt="" loading="lazy" className={shown === i ? 'is-on' : ''} />
          ))}
        </div>
        <p className="v7-viewer-caption">
          {rest.map((p, i) => (
            <span key={p.slug} className={shown === i ? 'is-on' : ''}>
              {p.client}
            </span>
          ))}
        </p>
      </div>
    </div>
  )
}

export default function Work() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4)
  return (
    <section id="work" tabIndex={-1} aria-labelledby="v7-work-title" className="v7-section v7-work">
      <div ref={ref} className={`v7-section-head v7-reveal ${inView ? 'is-in' : ''}`}>
        <h2 id="v7-work-title" className="v7-h2">
          Selected work
        </h2>
      </div>
      <Featured />
      <Index />
    </section>
  )
}
