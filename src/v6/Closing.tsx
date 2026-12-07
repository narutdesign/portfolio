import { profile, testimonials, type Testimonial } from '@/data/content'
import { Arrow } from './Hero'
import { vars } from './hooks'

function Quote({ t }: { t: Testimonial }) {
  return (
    <figure className="v6-quote">
      <blockquote>
        <p>“{t.quote}”</p>
      </blockquote>
      <figcaption className="v6-quote__by">
        <img src={t.avatar} alt="" width={36} height={36} loading="lazy" decoding="async" />
        <span>
          <b>{t.name}</b>
          <small>{t.role.replace(' | ', ' · ')}</small>
        </span>
      </figcaption>
    </figure>
  )
}

export function Testimonials() {
  return (
    <section id="testimonials" aria-labelledby="v6-testimonials-title" className="v6-section v6-mesh v6-mesh--c">
      <div className="v6-container">
        <header className="v6-section-head">
          <h2 id="v6-testimonials-title" className="v6-h2" data-reveal>
            What colleagues say
          </h2>
          <p className="v6-lede max-w-md" data-reveal style={vars({ '--d': 1 })}>
            Principal designers, directors and CTOs on working alongside me.
          </p>
        </header>
      </div>
      <div className="v6-marquee" data-reveal style={vars({ '--d': 2 })}>
        <div className="v6-marquee__track">
          <ul className="v6-marquee__set">
            {testimonials.map((t) => (
              <li key={t.name}>
                <Quote t={t} />
              </li>
            ))}
          </ul>
          <ul className="v6-marquee__set v6-marquee__set--clone" aria-hidden="true">
            {testimonials.map((t) => (
              <li key={t.name}>
                <Quote t={t} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

const YEAR = new Date().getFullYear()

export function Contact() {
  return (
    <section id="contact" aria-labelledby="v6-contact-title" className="v6-dark">
      <div className="v6-dark__glow" aria-hidden="true" />
      <div className="v6-container relative flex flex-col items-center py-32 text-center md:py-44">
        <h2 id="v6-contact-title" className="v6-display v6-display--md" data-reveal>
          Let’s build what’s next.
        </h2>
        <p className="v6-lede v6-lede--dark mt-6 max-w-lg" data-reveal style={vars({ '--d': 1 })}>
          Have a complex problem, a team to grow, or a product that deserves better craft? I’d love to hear about it.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3" data-reveal style={vars({ '--d': 2 })}>
          <a href={`mailto:${profile.email}`} className="v6-btn v6-btn--light">
            {profile.email}
            <Arrow />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="v6-btn v6-btn--ghost-dark">
            LinkedIn
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
      <footer className="v6-container relative flex gap-6 border-t border-white/10 pt-8 pb-24 text-sm text-white/60 md:pb-10">
        <p>
          © {YEAR} {profile.name}
        </p>
        <a href="#top" className="v6-footlink">
          Back to top
        </a>
      </footer>
    </section>
  )
}
