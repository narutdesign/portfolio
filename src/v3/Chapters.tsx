import { Link } from 'react-router'
import { clients, projects } from '@/data/content'
import HalftoneImage from '@/v3/HalftoneImage'
import ParticleNumber from '@/v3/ParticleNumber'
import { textLink, mono, useTone } from '@/v3/tone'

export default function Chapters() {
  const { theme } = useTone()
  return (
    <section id="work" aria-labelledby="work-title" className="relative z-[1] -mt-[14svh] overflow-x-clip px-6 pt-12 transition-opacity duration-700 md:-mt-[24svh] md:px-[6vw] md:pt-16 [html[data-intro]_&]:opacity-0">
      <h2 id="work-title" className={`font-normal ${mono}`} style={{ color: theme.muted }}>
        Selected work
      </h2>

      {projects.map((pr, i) => {
        const num = String(i + 1).padStart(2, '0')
        const flip = i % 2 === 1
        return (
          <article
            key={pr.slug}
            id={`ch-${i + 1}`}
            className="grid scroll-mt-8 items-center gap-10 py-16 md:min-h-[80svh] md:grid-cols-12 md:gap-12 md:py-24"
          >
            <div className={`md:col-span-5 md:row-start-1 ${flip ? 'md:col-start-8' : ''}`}>
              <ParticleNumber text={num} className="h-28 w-full md:h-44" />
              <h3 className="mt-8 text-4xl leading-[1.02] font-medium tracking-tight md:text-6xl">
                <Link to={`/project/${pr.slug}`} className="hover:underline hover:decoration-[var(--accent)] hover:decoration-2 hover:underline-offset-8">
                  {pr.title}
                </Link>
              </h3>
              <p className="mt-5 max-w-md text-base leading-relaxed md:text-lg" style={{ color: theme.muted }}>
                {pr.intro.body[0]}
              </p>
              <Link to={`/project/${pr.slug}`} className={`mt-10 inline-block ${mono} ${textLink}`}>
                Read case study →
              </Link>
            </div>
            <Link
              to={`/project/${pr.slug}`}
              aria-label={`${pr.title} case study`}
              className={`chapter-media group relative block overflow-hidden rounded-xl md:col-span-7 ${flip ? 'md:col-start-1' : 'md:col-start-6'} md:row-start-1`}
            >
              <HalftoneImage
                src={pr.hero}
                alt=""
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
            </Link>
          </article>
        )
      })}
    </section>
  )
}

export function Clients() {
  const { theme } = useTone()
  const ink = theme.dark
  return (
    <section aria-label="Clients" className="px-6 py-16 md:px-[6vw] md:py-20">
      <p className={mono} style={{ color: theme.muted }}>
        Trusted by teams at
      </p>
      <ul className="mt-8 flex flex-wrap items-center gap-x-12 gap-y-8">
        {clients.map((c) => (
          <li key={c.logo}>
            <img
              src={c.logo}
              alt={c.name}
              className="h-7 w-auto opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0 md:h-8"
              style={{ filter: ink ? 'grayscale(1) invert(1)' : undefined, mixBlendMode: ink ? 'screen' : 'multiply' }}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
