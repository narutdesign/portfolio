import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { FluentProvider, Image, Link, Text, mergeClasses } from '@fluentui/react-components'
import { Navigate, useHref, useLinkClickHandler, useParams } from 'react-router'
import '@fontsource-variable/sora'
import { personalProjects, profile, projects, type CaseEvidence, type Project } from '@/data/content'
import '@/v8/v8.css'
import { Contact, Nav } from '@/v8/Sections'
import { scrollToId, useGround, useInView } from '@/v8/hooks'
import { caseMedia, sizeOf, type Plate } from '@/v8/cases'
import { caseTheme, useCaseStyles } from '@/v8/caseStyles'
import { placeholderCase } from '@/v8/placeholderCase'
import Summary from '@/v8/Summary'

function jumpToSection(event: MouseEvent<HTMLAnchorElement>, id: string) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  scrollToId(id)
  document.getElementById(id)?.focus({ preventScroll: true })
}

function Figure({ plate, eager = false, caption, className }: { plate: Plate; eager?: boolean; caption?: string; className?: string }) {
  const styles = useCaseStyles()
  const size = sizeOf(plate.src)
  return (
    <figure className={styles.figure}>
      <Image
        className={mergeClasses(styles.image, plate.tall && styles.tallImage, className)}
        src={plate.src}
        alt={plate.alt}
        width={size?.[0]}
        height={size?.[1]}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      {caption && <figcaption className={styles.caption}><Text>{caption}</Text></figcaption>}
    </figure>
  )
}

type From = 'up' | 'left' | 'right' | 'scale' | 'open'

/** Outer items arrive from their own side and meet in the middle; a lone or centre item rises. */
const side = (i: number, count: number): From => (count < 2 ? 'up' : i === 0 ? 'left' : i === count - 1 ? 'right' : 'up')

/** The landing page's slow rise, with pieces that converge from either side or open out of a smaller frame. */
function Reveal({ as: Tag = 'div', from = 'up', delay = 0, className, children }: { as?: 'div' | 'li'; from?: From; delay?: number; className?: string; children: ReactNode }) {
  const [ref, inView] = useInView<HTMLElement>(0.15)
  return (
    <Tag ref={ref as never} data-from={from} className={mergeClasses('v8-reveal', inView && 'is-in', className)} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </Tag>
  )
}

function SectionHeading({ id, pinned = false, children }: { id: string; pinned?: boolean; children: ReactNode }) {
  const styles = useCaseStyles()
  return (
    <Reveal from="left" className={pinned ? styles.pinned : undefined}>
      <Text as="h2" id={`${id}-title`} className={styles.sectionTitle}>{children}</Text>
    </Reveal>
  )
}

function Prose({ paragraphs }: { paragraphs?: string[] }) {
  const styles = useCaseStyles()
  if (!paragraphs?.length) return null
  return <div className={styles.prose}>{paragraphs.map((text) => <Text as="p" key={text}>{text}</Text>)}</div>
}

function Evidence({ evidence, context = false }: { evidence: CaseEvidence; context?: boolean }) {
  const styles = useCaseStyles()
  const hasEvidence = evidence.metrics?.length || evidence.image || evidence.quote || evidence.press?.length
  if (!hasEvidence) return null
  return (
    <div className={mergeClasses(styles.evidence, context && styles.contextEvidence)}>
      {!!evidence.metrics?.length && (
        <ul role="list" aria-label={context ? 'Challenge metrics' : 'Impact metrics'} className={mergeClasses(styles.metrics, context && styles.contextMetrics, evidence.metrics.length === 3 && styles.threeMetrics)}>
          {evidence.metrics.map((metric, i) => (
            <Reveal as="li" key={metric.label} from={side(i, evidence.metrics!.length)} delay={i * 120} className={mergeClasses(styles.frost, styles.ring)}>
              <Text as="p" className={mergeClasses(styles.metricValue, context ? styles.contextMetricValue : styles.impactMetricValue)}>{metric.value}</Text>
              <Text as="p" className={styles.metricLabel}>{metric.label}</Text>
            </Reveal>
          ))}
        </ul>
      )}
      {evidence.image && <Reveal from="open"><Figure plate={evidence.image} caption={evidence.image.caption} /></Reveal>}
      {evidence.quote && (
        <Reveal from="scale">
          <figure className={mergeClasses(styles.frost, styles.quote)}>
            <blockquote><Text as="p">“{evidence.quote.text}”</Text></blockquote>
            <figcaption>{evidence.quote.author}</figcaption>
          </figure>
        </Reveal>
      )}
      {evidence.press?.map((press) => (
        <Reveal key={press.href} from="scale" delay={150}>
          <article className={mergeClasses(styles.frost, styles.press)}>
            <Text>{press.publication}</Text>
            <Link href={press.href}>{press.title} <span aria-hidden>↗</span></Link>
            {press.excerpt && <Text as="p">{press.excerpt}</Text>}
          </article>
        </Reveal>
      ))}
    </div>
  )
}

// The final word picks up the landing page's warm-to-violet light.
function Lit({ text }: { text: string }) {
  const styles = useCaseStyles()
  const i = text.lastIndexOf(' ')
  return <>{text.slice(0, i + 1)}<span className={styles.lit}>{text.slice(i + 1)}</span></>
}

function CaseLink({ to, className, children }: { to: string; className: string; children: ReactNode }) {
  const href = useHref(to)
  const onClick = useLinkClickHandler(to)
  return <Link href={href} onClick={onClick} className={className}>{children}</Link>
}

export default function CaseV8() {
  const { slug } = useParams()
  const root = useRef<HTMLDivElement>(null)
  const section = useGround(root)
  const styles = useCaseStyles()
  const list = projects.some((p) => p.slug === slug) ? projects : personalProjects
  const index = list.findIndex((p) => p.slug === slug)
  const found: Project | undefined = list[index]
  const next = index >= 0 ? list[(index + 1) % list.length] : undefined
  // Projects without a write-up yet get a dummy case study that shows the full template.
  const dummy = found && !caseMedia[found.slug] ? placeholderCase(found, index) : undefined
  const project = dummy?.project ?? found
  const media = dummy?.media ?? (slug ? caseMedia[slug] : undefined)

  useEffect(() => {
    if (project) document.title = `${project.title} — ${profile.name}`
    const html = document.documentElement
    const prev = { bg: html.style.backgroundColor, scheme: html.style.colorScheme }
    html.style.backgroundColor = getComputedStyle(root.current ?? html).getPropertyValue('--paper')
    html.style.colorScheme = 'light'
    return () => {
      html.style.backgroundColor = prev.bg
      html.style.colorScheme = prev.scheme
    }
  }, [project])

  if (!project) return <Navigate to="/v8" replace />

  const challenge: CaseEvidence = {
    heading: project.intro.heading,
    body: project.intro.body,
    ...project.caseStudy?.challenge,
  }
  const impact: CaseEvidence = {
    metrics: project.metrics,
    quote: project.quote,
    ...project.caseStudy?.impact,
  }
  const hasImpact = impact.heading || impact.body?.length || impact.metrics?.length || impact.quote || impact.image || impact.press?.length
  const hero: Plate = media?.hero ?? { src: project.hero, alt: project.title }
  const facts = [
    ['Company', project.client],
    ['Year', project.years],
    ['Role', project.role],
  ]

  return (
    <FluentProvider theme={caseTheme} ref={root} id="top" tabIndex={-1} className={mergeClasses('v8', styles.root)} data-ground="paper">
      <Link href="#main" onClick={(event) => jumpToSection(event, 'main')} className="v8-skip">Skip to content</Link>
      <Nav section={section} away />
      <main id="main" tabIndex={-1}>
        <section data-ground="paper" className={mergeClasses(styles.section, styles.hero)} aria-labelledby="case-title">
          <CaseLink to="/v8#work" className={styles.back}><span aria-hidden>←</span> All projects</CaseLink>
          <header className={styles.heroHeader}>
            <Reveal>
              <Text as="h1" id="case-title" className={styles.title}><Lit text={project.title} /></Text>
              <Text as="p" className={styles.summary}><Summary project={project} /></Text>
            </Reveal>
            <Reveal from="scale" delay={150}>
              <dl className={mergeClasses(styles.frost, styles.facts)}>
                {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                <div>
                  <dt>Focus</dt>
                  <dd><ul role="list" className={styles.pills}>{project.disciplines.map((d) => <li key={d}>{d}</li>)}</ul></dd>
                </div>
              </dl>
            </Reveal>
          </header>
          <Reveal from="open" delay={300}><Figure plate={hero} eager className={styles.heroImage} /></Reveal>
        </section>

        <section id="challenge" tabIndex={-1} data-ground="sheet" className={mergeClasses(styles.section, styles.challenge)} aria-labelledby="challenge-title">
          <div className={styles.split}>
            <SectionHeading id="challenge" pinned>Challenge</SectionHeading>
            <Reveal className={styles.narrative}>
              {challenge.heading && <Text as="h3" className={styles.headline}>{challenge.heading}</Text>}
              <Prose paragraphs={challenge.body} />
              <Evidence evidence={challenge} context />
            </Reveal>
          </div>
        </section>

        {hasImpact && (
          <section id="impact" tabIndex={-1} data-ground="ink" className={mergeClasses(styles.section, styles.impact)} aria-labelledby="impact-title">
            <div className={styles.split}>
              <SectionHeading id="impact">Impact</SectionHeading>
              <Reveal className={styles.narrative}>
                {impact.heading && <Text as="h3" className={styles.headline}>{impact.heading}</Text>}
                <Prose paragraphs={impact.body} />
              </Reveal>
            </div>
            <Evidence evidence={impact} />
          </section>
        )}

        {project.sections.length > 0 && (
          <section id="features" tabIndex={-1} data-ground="paper" className={mergeClasses(styles.section, styles.features)} aria-labelledby="features-title">
            <SectionHeading id="features">Features</SectionHeading>
            <div className={styles.featureList}>
              {project.sections.map((feature, n) => {
                const chapter = media?.chapters[n]
                const lead = chapter?.lead ?? (feature.image ? { src: feature.image, alt: feature.heading } : undefined)
                return (
                  <article key={feature.heading} className={styles.feature} aria-labelledby={`feature-${n}`}>
                    <Reveal from="left" className={styles.featureCopy}>
                      <Text as="h3" id={`feature-${n}`} className={styles.featureTitle}>{feature.heading}</Text>
                      <Prose paragraphs={feature.body} />
                    </Reveal>
                    {(lead || !!chapter?.rows.length) && (
                      <div className={styles.featureMedia}>
                        {lead && <Reveal from="open"><Figure plate={lead} /></Reveal>}
                        {chapter?.rows.map((row, r) => (
                          <div key={r} className={styles.mediaRow}>
                            {row.map((plate, i) => <Reveal key={plate.src} from={side(i, row.length)} delay={i * 120}><Figure plate={plate} /></Reveal>)}
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          </section>
        )}

        {project.learnt.length > 0 && (
          <section id="learnings" tabIndex={-1} data-ground="lilac" className={mergeClasses(styles.section, styles.learnings)} aria-labelledby="learnings-title">
            <div className={styles.split}>
              <SectionHeading id="learnings" pinned>Learnings</SectionHeading>
              <Reveal from="scale" className={mergeClasses(styles.frost, styles.learningsCard)}><Prose paragraphs={project.learnt} /></Reveal>
            </div>
          </section>
        )}

        {next && next.slug !== project.slug && (
          <section data-ground="sheet" className={mergeClasses(styles.section, styles.next)} aria-label="Next project">
            <Reveal from="scale">
              <CaseLink to={`/v8/work/${next.slug}`} className={mergeClasses(styles.frost, styles.nextLink)}>
                <div className={styles.nextCopy}>
                  <div>
                    <Text className={styles.eyebrow}>Next project</Text>
                    <Text as="h2" className={styles.nextTitle}>{next.title}</Text>
                    <Text as="p" className={styles.nextSummary}><Summary project={next} /></Text>
                  </div>
                  <span className={styles.nextArrow} aria-hidden>→</span>
                </div>
                <div className={styles.nextFrame}>
                  <Image className={styles.nextImage} src={caseMedia[next.slug]?.hero.src ?? next.hero} alt="" loading="lazy" />
                </div>
              </CaseLink>
            </Reveal>
          </section>
        )}
        <Contact compact />
      </main>
    </FluentProvider>
  )
}
