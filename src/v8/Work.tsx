import { Link } from 'react-router'
import { projects } from '@/data/content'
import { Ribbon } from './Illustrations'
import { useInView } from './hooks'

const [featured, ...rest] = projects
// Until the flagship has real imagery, a string drawing stands in for it.
const PLACEHOLDER = featured.hero.endsWith('flagship-hero.svg')

function Featured() {
  const [ref, inView] = useInView<HTMLAnchorElement>(0.2)
  return (
    <Link ref={ref} to={`/project/${featured.slug}`} className={`v8-featured ${inView ? 'is-in' : ''}`}>
      <div className={`v8-featured-media ${PLACEHOLDER ? 'is-drawing' : ''}`}>
        {PLACEHOLDER ? <Ribbon active={inView} /> : <img src={featured.hero} alt="" loading="lazy" />}
      </div>
      <div className="v8-featured-copy">
        <div>
          <h3 className="v8-featured-title">{featured.title}</h3>
          <p className="v8-chapter-meta">
            <b>{featured.client}</b>
            <span>{featured.years}</span>
          </p>
        </div>
        <p className="v8-featured-body">{featured.intro.body[0]}</p>
      </div>
    </Link>
  )
}

/** Each case study lifts onto a frosted card while it's under the pointer or focused. */
function Chapters() {
  const [ref, inView] = useInView<HTMLDivElement>(0.05)
  return (
    <div ref={ref} className={`v8-chapters ${inView ? 'is-in' : ''}`}>
      <ol>
        {rest.map((p) => (
          <li key={p.slug}>
            <Link to={`/project/${p.slug}`} className="v8-chapter">
              <span className="v8-chapter-media">
                <img src={p.hero} alt="" loading="lazy" />
              </span>
              <div className="v8-chapter-text">
                <h3 className="v8-chapter-title">{p.title}</h3>
                <p className="v8-chapter-meta">
                  <b>{p.client}</b>
                  <span>{p.years}</span>
                </p>
                <p className="v8-chapter-summary">{p.intro.body[0]}</p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function Work() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4)
  return (
    <section id="work" data-nav="work" data-ground="sheet" tabIndex={-1} aria-labelledby="v8-work-title" className="v8-section v8-work">
      <div ref={ref} className={`v8-section-head v8-reveal ${inView ? 'is-in' : ''}`}>
        <h2 id="v8-work-title" className="v8-h2">
          What I’m proud of
        </h2>
      </div>
      <Featured />
      <Chapters />
    </section>
  )
}
