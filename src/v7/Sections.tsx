import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { clients, profile, whatIDo } from '@/data/content'
import Field from './Field'
import Currents from './Currents'
import { useTheme, type Theme } from './theme'
import { Bridges, Clarity, Ladders, Quality } from './Illustrations'
import { finePointer, reducedMotion, scrollToId, useInView } from './hooks'

const pillarArt = [Clarity, Ladders, Quality, Bridges]
const YEAR = new Date().getFullYear()

const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault()
  scrollToId(id)
  document.getElementById(id)?.focus({ preventScroll: true })
}

function ThemeToggle({ onToggle }: { onToggle: () => void }) {
  const theme = useTheme()
  const next: Theme = theme === 'dark' ? 'light' : 'dark'
  return (
    <button type="button" className="v7-theme" onClick={onToggle} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
      <svg viewBox="0 0 24 24" aria-hidden className="v7-theme-icon">
        <mask id="v7-theme-mask">
          <rect width="24" height="24" fill="#fff" />
          <circle className="v7-theme-cut" cx="16" cy="8" r="6" fill="#000" />
        </mask>
        <circle className="v7-theme-disc" cx="12" cy="12" r="7.5" mask="url(#v7-theme-mask)" />
        <g className="v7-theme-rays">
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1="12" y1="2.25" x2="12" y2="4.25" transform={`rotate(${i * 45} 12 12)`} />
          ))}
        </g>
      </svg>
    </button>
  )
}

export function Nav({ onToggleTheme }: { onToggleTheme: () => void }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`v7-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <a href="#top" onClick={go('top')} className="v7-nav-name">
        {profile.name}
      </a>
      <nav aria-label="Primary">
        <ul>
          <li>
            <a href="#work" onClick={go('work')}>Work</a>
          </li>
          <li>
            <a href="#approach" onClick={go('approach')}>Approach</a>
          </li>
          <li>
            <a href="#contact" onClick={go('contact')}>Contact</a>
          </li>
          <li>
            <ThemeToggle onToggle={onToggleTheme} />
          </li>
        </ul>
      </nav>
    </header>
  )
}

/**
 * Hero and intro share one pinned layer of light. The tangle sorts into a ribbon,
 * then, as the reader scrolls on, settles into quiet bands behind the bio.
 */
export function Opening() {
  const [lit, setLit] = useState(false)
  useEffect(() => {
    const t = requestAnimationFrame(() => requestAnimationFrame(() => setLit(true)))
    return () => cancelAnimationFrame(t)
  }, [])

  return (
    <div className="v7-opening">
      <div className="v7-opening-stage" aria-hidden>
        <div className={`v7-opening-air ${lit ? 'is-lit' : ''}`} />
        <Field lit={lit} />
      </div>
      <Hero lit={lit} />
      <Intro />
    </div>
  )
}

// Peach → ember → violet, sampled per letter from the theme's colours so gradient words survive being split.
function lightAt(t: number) {
  if (t <= 0.45) return `color-mix(in oklab, var(--peach), var(--ember) ${((t / 0.45) * 100).toFixed(1)}%)`
  return `color-mix(in oklab, var(--ember), var(--violet) ${(((t - 0.45) / 0.55) * 100).toFixed(1)}%)`
}

type Word = { text: string; lit?: boolean }

/** Splits lines into letters; each letter knows its place in the sweep (--d, 0..1). */
function Letters({ lines }: { lines: Word[][] }) {
  const total = lines.flat().reduce((n, w) => n + w.text.length, 0)
  let i = 0
  return (
    <>
      {lines.map((words, li) => (
        <span key={li} className="v7-hero-line">
          {words.map((w, wi) => (
            <span key={wi} className="v7-word">
              {[...w.text].map((ch, ci) => {
                const style = {
                  '--d': (i++ / Math.max(1, total - 1)).toFixed(3),
                  ...(w.lit ? { '--c': lightAt(ci / Math.max(1, w.text.length - 1)) } : {}),
                } as CSSProperties
                return (
                  <span key={ci} className={`v7-ch ${w.lit ? 'is-lit' : ''}`} style={style}>
                    {ch}
                  </span>
                )
              })}
              {wi < words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </span>
      ))}
    </>
  )
}

/**
 * The headline is pinned while the reader scrolls; its letters dissolve in a sweep
 * and resolve into the name, then the pin releases into the bio.
 */
function Hero({ lit }: { lit: boolean }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const span = r.height - window.innerHeight
      const t = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0
      el.style.setProperty('--t', t.toFixed(4))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section ref={ref} className={`v7-hero ${lit ? 'is-lit' : ''}`} aria-labelledby="v7-hero-title">
      <div className="v7-hero-pin">
        <h1 id="v7-hero-title" className="v7-display v7-hero-a">
          <Letters lines={[[{ text: 'Turn' }, { text: 'complexity' }], [{ text: 'into' }, { text: 'clarity', lit: true }]]} />
        </h1>
        <p className="v7-display v7-hero-b">
          <Letters lines={[[{ text: profile.name }], [{ text: profile.title, lit: true }]]} />
        </p>
      </div>
    </section>
  )
}

/** The intro is lit word by word as the reader scrolls through it. */
function Intro() {
  const ref = useRef<HTMLDivElement>(null)
  const words = profile.intro.split(/\s+/)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reducedMotion()) {
      el.style.setProperty('--p', '1')
      return
    }
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p = (vh * 0.88 - r.top) / (vh * 0.88 - vh * 0.38 + r.height * 0.4)
      el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section className="v7-section v7-intro" aria-label="Introduction">
      <div ref={ref} className="v7-intro-inner" style={{ '--n': words.length } as CSSProperties}>
        <p className="v7-intro-text">
          {words.map((w, i) => (
            <span key={i} style={{ '--i': i } as CSSProperties}>
              {w}{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}

function Pillar({ index }: { index: number }) {
  const [ref, inView] = useInView<HTMLElement>(0.35)
  const pillar = whatIDo[index]
  const Art = pillarArt[index]
  return (
    <article ref={ref} className={`v7-pillar ${inView ? 'is-in' : ''}`}>
      <Art active={inView} />
      <div className="v7-pillar-copy">
        <h3 className="v7-pillar-title">{pillar.title}</h3>
        {pillar.body.map((b) => (
          <p key={b}>{b}</p>
        ))}
      </div>
    </article>
  )
}

export function Approach() {
  const [ref, inView] = useInView<HTMLDivElement>(0.4)
  return (
    <section id="approach" tabIndex={-1} aria-labelledby="v7-approach-title" className="v7-section v7-approach">
      <div ref={ref} className={`v7-section-head v7-reveal ${inView ? 'is-in' : ''}`}>
        <h2 id="v7-approach-title" className="v7-h2">
          How I lead
        </h2>
      </div>
      <div className="v7-pillars">
        {whatIDo.map((p, i) => (
          <Pillar key={p.title} index={i} />
        ))}
      </div>
    </section>
  )
}

export function Clients() {
  const [ref, inView] = useInView<HTMLElement>(0.3)
  return (
    <section ref={ref} aria-labelledby="v7-clients-title" className={`v7-section v7-clients v7-reveal ${inView ? 'is-in' : ''}`}>
      <h2 id="v7-clients-title" className="v7-label">
        Teams I have designed with
      </h2>
      <svg width="0" height="0" aria-hidden className="v7-sr">
        <filter id="v7-knockout" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 1 1 0 -1.9" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id="v7-aldi" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1 1 3 0 -1.8" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </svg>
      <ul>
        {clients.map((c) => (
          <li key={c.logo}>
            <img
              src={c.logo}
              alt={c.name === 'Client' ? 'Client logo' : c.name}
              loading="lazy"
              className={`v7-logo-${c.logo.replace(/^.*client-|\.\w+$/g, '')}`}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Contact() {
  const [ref, inView] = useInView<HTMLElement>(0.45)
  const title = useRef<HTMLHeadingElement>(null)
  return (
    <section ref={ref} id="contact" tabIndex={-1} aria-labelledby="v7-contact-title" className={`v7-contact ${inView ? 'is-in' : ''}`}>
      <div className="v7-contact-copy">
        <h2 ref={title} id="v7-contact-title" className="v7-display v7-contact-title">
          Let’s talk.
        </h2>
        <a className="v7-email" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <a className="v7-linkedin" href={profile.linkedin} target="_blank" rel="noreferrer">
          LinkedIn<span className="v7-sr"> (opens in a new tab)</span>
        </a>
      </div>
      <Currents lit={inView} anchor={title} />
      <footer className="v7-footer">
        © {YEAR} {profile.name}
      </footer>
    </section>
  )
}

/** A faint warm light that trails the pointer on desktop. */
export function CursorLight() {
  const ref = useRef<HTMLDivElement>(null)
  const [enabled] = useState(() => finePointer() && !reducedMotion())

  useEffect(() => {
    if (!enabled) return
    const el = ref.current
    if (!el) return
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 3 }
    const pos = { ...target }
    let raf = 0
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.06
      pos.y += (target.y - pos.y) * 0.06
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`
      raf = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.2 ? requestAnimationFrame(tick) : 0
    }
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX
      target.y = e.clientY
      el.classList.add('is-on')
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onLeave = () => el.classList.remove('is-on')
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled])

  return enabled ? <div ref={ref} className="v7-cursor-light" aria-hidden /> : null
}
