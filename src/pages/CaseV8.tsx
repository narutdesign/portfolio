import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import '@fontsource-variable/sora'
import { personalProjects, profile, projects, type Project } from '@/data/content'
import '@/v8/v8.css'
import '@/v8/case.css'
import { Contact, Nav } from '@/v8/Sections'
import Glow from '@/v8/Glow'
import { useGround, useInView } from '@/v8/hooks'
import Summary from '@/v8/Summary'
import { caseMedia, sizeOf, type Plate } from '@/v8/cases'

const pad = (n: number) => String(n).padStart(2, '0')

function Reveal({ children, className = '', as: Tag = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'figure' | 'header' }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.15)
  const El = Tag as 'div'
  return (
    <El ref={ref} className={`v8-reveal ${inView ? 'is-in' : ''} ${className}`}>
      {children}
    </El>
  )
}

function Figure({ plate, eager = false }: { plate: Plate; eager?: boolean }) {
  const [ref, inView] = useInView<HTMLElement>(0.1)
  const size = sizeOf(plate.src)
  return (
    <figure ref={ref} className={`v8-plate ${plate.tall ? 'is-tall' : ''} ${inView ? 'is-in' : ''}`}>
      <img src={plate.src} alt={plate.alt} width={size?.[0]} height={size?.[1]} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </figure>
  )
}

/** The last word of the title takes the intro's warm-to-violet light. */
function Lit({ text }: { text: string }) {
  const i = text.lastIndexOf(' ')
  if (i < 0) return <span className="v8-case-lit">{text}</span>
  return (
    <>
      {text.slice(0, i + 1)}
      <span className="v8-case-lit">{text.slice(i + 1)}</span>
    </>
  )
}

/** V8 case study: the homepage's grounds, type and plates, read top to bottom. */
export default function CaseV8() {
  const { slug } = useParams()
  const root = useRef<HTMLDivElement>(null)
  const section = useGround(root)

  const list = projects.some((p) => p.slug === slug) ? projects.filter((p) => !['flagship', 'frontier-design-teams'].includes(p.slug)) : personalProjects
  const i = list.findIndex((p) => p.slug === slug)
  const project: Project | undefined = list[i]
  const next = i >= 0 ? list[(i + 1) % list.length] : undefined
  const media = slug ? caseMedia[slug] : undefined

  useEffect(() => {
    if (project) document.title = `${project.title} — ${profile.name}`
    const html = document.documentElement
    const prev = { bg: html.style.backgroundColor, scheme: html.style.colorScheme }
    html.style.backgroundColor = '#F1EBE3'
    html.style.colorScheme = 'light'
    return () => {
      html.style.backgroundColor = prev.bg
      html.style.colorScheme = prev.scheme
    }
  }, [project])

  if (!project) return <Navigate to="/v8" replace />

  const hero: Plate = media?.hero ?? { src: project.hero, alt: project.title }
  const facts = [
    ['Role', project.role],
    ['Sector', project.sector],
    ['Focus', project.disciplines.join(', ')],
    ['Years', project.years],
  ]

  return (
    <div ref={root} id="top" tabIndex={-1} className="v8 v8-case" data-ground="paper">
      <a href="#main" className="v8-skip">
        Skip to content
      </a>
      <Glow />
      <Nav section={section} away />
      <main id="main">
        <section data-ground="paper" className="v8-case-hero" aria-labelledby="v8-case-title">
          <Reveal as="header" className="v8-case-head">
            <p className="v8-label v8-case-eyebrow">
              {project.client}
              <span aria-hidden> · </span>
              {project.years}
            </p>
            <h1 id="v8-case-title" className="v8-case-title">
              <Lit text={project.title} />
            </h1>
            <p className="v8-case-summary"><Summary project={project} /></p>
            <dl className="v8-case-facts">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Figure plate={hero} eager />
        </section>

        <section data-ground="sheet" className="v8-case-band v8-case-intro" aria-labelledby="v8-case-intro">
          <Reveal className="v8-case-split">
            <h2 id="v8-case-intro" className="v8-h2">
              {project.intro.heading}
            </h2>
            <div className="v8-case-prose">
              {project.intro.body.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </Reveal>
        </section>

        <section data-ground="paper" className="v8-case-chapters" aria-label="Chapters">
          {project.sections.map((s, n) => {
            const ch = media?.chapters[n]
            const lead = ch?.lead ?? (s.image ? { src: s.image, alt: s.heading } : undefined)
            return (
              <article key={s.heading} className="v8-case-chapter" aria-labelledby={`v8-ch-${n}`}>
                <Reveal className="v8-case-split">
                  <div className="v8-case-chapter-head">
                    <span className="v8-lead-num">{pad(n + 1)}</span>
                    <h3 id={`v8-ch-${n}`} className="v8-pillar-title">
                      {s.heading}
                    </h3>
                  </div>
                  {s.body.length > 0 && (
                    <div className="v8-case-prose">
                      {s.body.map((t) => (
                        <p key={t}>{t}</p>
                      ))}
                    </div>
                  )}
                </Reveal>
                {lead && <Figure plate={lead} />}
                {ch?.rows.map((row, r) => (
                  <div key={r} className="v8-case-row" style={{ '--n': row.length } as CSSProperties}>
                    {row.map((p) => (
                      <Figure key={p.src} plate={p} />
                    ))}
                  </div>
                ))}
              </article>
            )
          })}
        </section>

        {project.quote && (
          <section data-ground="lilac" className="v8-case-band v8-case-quote" aria-label="Quote">
            <Reveal>
              <blockquote>
                <p>“{project.quote.text}”</p>
                <footer>{project.quote.author}</footer>
              </blockquote>
            </Reveal>
          </section>
        )}

        {(project.metrics.length > 0 || project.learnt.length > 0) && (
          <section data-ground="stone" className="v8-case-band v8-case-outcome" aria-labelledby="v8-case-outcome">
            <Reveal>
              <h2 id="v8-case-outcome" className="v8-h2">
                Outcome
              </h2>
              {project.metrics.length > 0 && (
                <dl className="v8-case-metrics">
                  {project.metrics.map((m) => (
                    <div key={m.label}>
                      <dt>{m.label}</dt>
                      <dd>{m.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </Reveal>
            {project.learnt.length > 0 && (
              <Reveal className="v8-case-split v8-case-learnt">
                <h3 className="v8-pillar-title">What I learnt</h3>
                <div className="v8-case-prose">
                  {project.learnt.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                </div>
              </Reveal>
            )}
          </section>
        )}

        {next && next.slug !== project.slug && (
          <section data-ground="paper" className="v8-case-band v8-case-next" aria-label="Next project">
            <Link to={`/v8/work/${next.slug}`} className="v8-case-next-link">
              <span className="v8-label">Next project</span>
              <span className="v8-case-next-title">{next.title}</span>
              <span className="v8-case-next-lede"><Summary project={next} /></span>
              <span className="v8-case-next-media" aria-hidden>
                <img src={caseMedia[next.slug]?.hero.src ?? next.hero} alt="" loading="lazy" />
              </span>
            </Link>
          </section>
        )}

        <Contact />
      </main>
    </div>
  )
}
