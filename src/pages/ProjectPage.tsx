import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { personalProjects, projects as work, type Section } from '@/data/content'

function Body({ section }: { section: Section }) {
  return section.body.map((b) => <p key={b} className="mb-4 text-lg text-muted-foreground">{b}</p>)
}

export default function ProjectPage() {
  const { slug } = useParams()
  const projects = work.some((p) => p.slug === slug) ? work : personalProjects
  const index = projects.findIndex((p) => p.slug === slug)
  if (index < 0) return <Navigate to="/" replace />
  const p = projects[index]
  const prev = projects[index - 1]
  const next = projects[index + 1]

  return (
    <article>
      <header className="mx-auto max-w-6xl px-6 pt-20 pb-12">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted-foreground">{p.sector}</p>
        <h1 className="mb-6">{p.title}</h1>
        <div className="flex flex-wrap gap-2">
          {p.disciplines.map((d) => <Badge key={d} variant="secondary">{d}</Badge>)}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6"><img src={p.hero} alt="" className="w-full rounded-xl" /></div>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-[1fr_2fr]">
        <dl className="space-y-6">
          <img src={p.logo} alt={p.client} className="h-12 w-auto object-contain" />
          <div>
            <dt className="text-sm text-muted-foreground">Sector</dt>
            <dd className="text-lg font-semibold">{p.sector}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Role</dt>
            <dd className="text-lg font-semibold">{p.role}</dd>
          </div>
        </dl>
        <div>
          <h2 className="mb-6">{p.intro.heading}</h2>
          <Body section={p.intro} />
        </div>
      </section>

      {p.sections.map((s) => (
        <section key={s.heading} className="mx-auto max-w-6xl px-6 pb-20">
          {s.image && <img src={s.image} alt="" className="mb-10 w-full rounded-xl" />}
          <div className="max-w-3xl">
            <h3 className="mb-4 text-2xl">{s.heading}</h3>
            <Body section={s} />
          </div>
        </section>
      ))}

      {p.quote && (
        <figure className="mx-auto max-w-4xl px-6 pb-20">
          <blockquote className="text-2xl font-semibold text-balance">“{p.quote.text}”</blockquote>
          <figcaption className="mt-4 text-muted-foreground">— {p.quote.author}</figcaption>
        </figure>
      )}

      {p.metrics.length > 0 && (
        <section className="bg-muted">
          <dl className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-3">
            {p.metrics.map((m) => (
              <div key={m.label}>
                <dd className="text-5xl font-bold">{m.value}</dd>
                <dt className="mt-2 text-muted-foreground">{m.label}</dt>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="mx-auto max-w-3xl px-6 py-20">
        <h2 className="mb-6">What I learnt</h2>
        {p.learnt.map((l) => <p key={l} className="mb-4 text-lg text-muted-foreground">{l}</p>)}
      </section>

      <Separator className="mx-auto max-w-6xl" />

      <nav className="mx-auto flex max-w-6xl justify-between gap-4 px-6 py-12">
        {prev ? (
          <Button variant="ghost" size="lg" asChild>
            <Link to={`/project/${prev.slug}`}><ArrowLeft /> {prev.title}</Link>
          </Button>
        ) : <span />}
        {next && (
          <Button variant="ghost" size="lg" asChild>
            <Link to={`/project/${next.slug}`}>{next.title} <ArrowRight /></Link>
          </Button>
        )}
      </nav>
    </article>
  )
}
