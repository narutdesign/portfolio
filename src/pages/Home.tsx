import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { clients, profile, projects, testimonials, whatIDo } from '@/data/content'

export default function Home() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          {profile.name} · {profile.title}
        </p>
        <h1 className="max-w-4xl">{profile.intro}</h1>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link to="/#work">View work <ArrowRight /></Link>
          </Button>
        </div>
      </section>

      <section aria-label="Companies I keep" className="mx-auto max-w-6xl px-6 pb-20">
        <p className="mb-6 text-sm text-muted-foreground">Companies I keep</p>
        <ul className="flex flex-wrap items-center gap-x-12 gap-y-6">
          {clients.map((c) => (
            <li key={c.logo}>
              <img src={c.logo} alt={c.name} className="h-10 w-auto object-contain" />
            </li>
          ))}
        </ul>
      </section>

      <Separator />

      <section id="work" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
        <h2 className="mb-10">What I am proud of</h2>
        <div className="grid gap-8 md:grid-cols-2">
          {projects.map((p) => (
            <Link key={p.slug} to={`/project/${p.slug}`} className="group">
              <Card className="overflow-hidden pt-0 transition-shadow group-hover:shadow-lg">
                <img src={p.hero} alt="" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{p.client} | {p.years}</p>
                  <h3>{p.title}</h3>
                  <div className="flex flex-wrap gap-2">
                    {p.disciplines.map((d) => <Badge key={d} variant="secondary">{d}</Badge>)}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <Separator />

      <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
        <h2 className="mb-12">What I do</h2>
        <div className="space-y-20">
          {whatIDo.map((item, i) => (
            <div key={item.title} className="grid items-center gap-8 md:grid-cols-2">
              <div className={i % 2 ? 'md:order-2' : ''}>
                <h3 className="mb-4 text-2xl">{item.title}</h3>
                {item.body.map((b) => <p key={b} className="mb-3 text-muted-foreground">{b}</p>)}
              </div>
              <img src={item.image} alt="" className="w-full rounded-xl" />
            </div>
          ))}
        </div>
      </section>

      <Separator />

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="mb-10">Kind words by kind people</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <Card key={t.name}>
              <CardContent className="flex h-full flex-col gap-6">
                <blockquote className="flex-1 text-pretty">“{t.quote}”</blockquote>
                <div className="flex items-center gap-3">
                  <Avatar className="size-12">
                    <AvatarImage src={t.avatar} alt="" />
                    <AvatarFallback>{t.name.split(' ').map((n) => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    {t.linkedin ? (
                      <a href={t.linkedin} target="_blank" rel="noreferrer" className="font-semibold underline-offset-4 hover:underline">{t.name}</a>
                    ) : (
                      <p className="font-semibold">{t.name}</p>
                    )}
                    <p className="text-sm text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </>
  )
}
