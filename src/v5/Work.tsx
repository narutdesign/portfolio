import { Link } from 'react-router'
import { projects, type Project } from '@/data/content'
import { useInView } from './hooks'

const roman = (n: number) => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n - 1] ?? String(n)

const chapterId = (slug: string) => `chapter-${slug}`

function Contents() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.15 })
  return (
    <div ref={ref} className={`v5-wrap v5-grid v5-section ${inView ? 'is-in' : ''}`}>
      <div className="v5-contents__head">
        <h2 id="v5-work-title" className="v5-contents__title v5-fade">
          Contents
        </h2>
        <p className="v5-contents__note v5-fade" style={{ ['--d' as string]: 150 }}>
          Five chapters from fifteen years of turning complex problems into products people trust.
        </p>
      </div>
      <ol className="v5-contents__list">
        {projects.map((p, i) => (
          <li key={p.slug} className="v5-fade" style={{ ['--d' as string]: 200 + i * 90 }}>
            <a className="v5-entry" href={`#${chapterId(p.slug)}`}>
              <span className="v5-entry__num" aria-hidden="true">
                {roman(i + 1)}
              </span>
              <span className="v5-entry__main">
                <span className="v5-entry__title">
                  <span className="sr-only">Chapter {i + 1}: </span>
                  {p.title}
                </span>
                <span className="v5-entry__leader" aria-hidden="true" />
              </span>
              <span className="v5-entry__meta v5-sans">
                {p.years}
                <span className="v5-entry__client">{p.client}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  )
}

const LAYOUTS = ['cover', 'left', 'right', 'left', 'right'] as const

function Feature({ project, index }: { project: Project; index: number }) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.18 })
  const layout = LAYOUTS[index % LAYOUTS.length]
  const n = roman(index + 1)
  const titleId = `v5-ch-${project.slug}`
  const href = `/project/${project.slug}`

  const titleBlock = (
    <div className="v5-feature__titleblock">
      <span className="v5-feature__num v5-fade" aria-hidden="true">
        {n}.
      </span>
      <h3 id={titleId} className="v5-feature__title v5-fade" style={{ ['--d' as string]: 120 }}>
        {project.title}
      </h3>
    </div>
  )
  const body = (
    <div className="v5-feature__body">
      <p className="v5-standfirst v5-fade" style={{ ['--d' as string]: 260 }}>
        {project.intro.body[0]}
      </p>
      <Link to={href} className="v5-readlink v5-fade" style={{ ['--d' as string]: 380 }}>
        Read the chapter<span className="sr-only">: {project.title}</span> <span aria-hidden="true">→</span>
      </Link>
    </div>
  )

  return (
    <article
      ref={ref}
      id={chapterId(project.slug)}
      aria-labelledby={titleId}
      className={`v5-feature v5-feature--${layout} v5-wrap v5-grid ${inView ? 'is-in' : ''}`}
    >
      <figure className={`v5-plate ${layout === 'cover' ? 'v5-plate--wide' : 'v5-plate--std'}`}>
        <Link to={href} tabIndex={-1} aria-hidden="true" className="v5-plate__frame">
          <img src={project.hero} alt="" loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
        </Link>
        <figcaption className="v5-caption v5-sans">
          <b>Fig. {n}</b>
          <span>
            {project.sector}. {project.client}, {project.years}.
          </span>
        </figcaption>
      </figure>
      <div className="v5-feature__text">
        {titleBlock}
        {body}
      </div>
    </article>
  )
}

export default function Work() {
  return (
    <section id="work" aria-labelledby="v5-work-title">
      <Contents />
      {projects.map((p, i) => (
        <Feature key={p.slug} project={p} index={i} />
      ))}
    </section>
  )
}
