import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { Link as FluentLink, Text, makeStyles, tokens } from '@fluentui/react-components'
import { Link } from 'react-router'
import { clients, profile, whatIDo } from '@/data/content'
import Field from './Field'
import Plates from './Plates'
import { OPEN_AT, OPEN_TO, openingProgress, reducedMotion, scrollToId, useInView } from './hooks'

const YEAR = new Date().getFullYear()

const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault()
  scrollToId(id)
  document.getElementById(id)?.focus({ preventScroll: true })
}

/** On the homepage the links scroll in place; elsewhere (`away`) they lead back to it. */
export function Nav({ section, away = false }: { section: string; away?: boolean }) {
  // The frost only shows while the page is moving; once it settles, the header clears.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    let t = 0
    // Inside a pinned stage nothing moves under the header, so it stays clear; it frosts only between sections.
    const pinned = () =>
      [...document.querySelectorAll<HTMLElement>('.v8-opening-stage, .v8-hero-pin, .v8-intro-pin, .v8-lead-pin, .v8-voices-pin')].some((el) => {
        const r = el.getBoundingClientRect()
        const top = parseFloat(getComputedStyle(el).top) || 0
        return Math.abs(r.top - top) < 2 && r.bottom > 76
      })
    const onScroll = () => {
      setScrolled(window.scrollY > 24 && !pinned())
      window.clearTimeout(t)
      t = window.setTimeout(() => setScrolled(false), 600)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
  const here = (id: string) => (section === id ? 'location' : undefined)

  return (
    <header className={`v8-nav ${scrolled ? 'is-scrolled' : ''}`}>
      {away ? (
        <Link to="/v8" className="v8-nav-name v8-pill" data-label="N" aria-label={`${profile.name}, home`}>
          N
        </Link>
      ) : (
        <a href="#top" onClick={go('top')} aria-current={here('')} className="v8-nav-name v8-pill" data-label="N" aria-label={profile.name}>
          N
        </a>
      )}
      <nav aria-label="Primary">
        <ul>
          {(['work', 'approach', 'contact'] as const).map((id) => (
            <li key={id}>
              {away && id !== 'contact' ? (
                <Link to={`/v8#${id}`} className="v8-pill" data-label={id[0].toUpperCase() + id.slice(1)}>
                  {id[0].toUpperCase() + id.slice(1)}
                </Link>
              ) : (
                <a href={`#${id}`} aria-current={here(id)} onClick={go(id)} className="v8-pill" data-label={id[0].toUpperCase() + id.slice(1)}>
                  {id[0].toUpperCase() + id.slice(1)}
                </a>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

/**
 * Two layers on one scroll value (--t on the opening, 0..1 over its pinned track).
 * Behind: strands gather into one line at a fixed height, hold, then the line opens into ink.
 * In front: the words change in the middle of the screen, then the name rises as the ink opens.
 */
export function Opening() {
  const ref = useRef<HTMLDivElement>(null)
  const [lit, setLit] = useState(false)
  useEffect(() => {
    const t = requestAnimationFrame(() => requestAnimationFrame(() => setLit(true)))
    return () => cancelAnimationFrame(t)
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const t = openingProgress(r)
      // The opening of the ink, eased so the name and the ink set off and land together.
      const k = Math.min(1, Math.max(0, (t - OPEN_AT) / (OPEN_TO - OPEN_AT)))
      const w = k * k * (3 - 2 * k)
      el.style.setProperty('--t', t.toFixed(4))
      el.style.setProperty('--w', w.toFixed(4))
      // Once the ink's top edge passes under the header, the header is over ink.
      const v8 = el.closest('.v8') as HTMLElement | null
      const rule = el.querySelector('.v8-hero-rule')
      if (rule && v8 && r.top <= 0 && r.bottom > 0) {
        const ink = w > 0 && rule.getBoundingClientRect().top * (1 - w) < 76
        v8.dataset.under = ink ? 'ink' : 'paper'
        document.documentElement.style.backgroundColor = ink ? '#17141F' : '#F1EBE3'
      }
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
    <>
      <div ref={ref} className="v8-opening">
        <div className="v8-opening-stage" aria-hidden>
          <Field lit={lit} />
          <span className="v8-hero-frost" />
          <span className="v8-hero-rule" />
          <span className="v8-hero-ink" />
        </div>
        <Hero lit={lit} />
      </div>
      <Intro />
    </>
  )
}


type Word = { text: string; lit?: boolean }

/** Splits lines into letters; each letter knows its place in the sweep (--d, 0..1). */
function Letters({ lines }: { lines: Word[][] }) {
  const label = lines.map((words) => words.map((w) => w.text).join(' ')).join(' ')
  const total = lines.flat().reduce((n, w) => n + w.text.length, 0)
  let i = 0
  return (
    <>
      {lines.map((words, li) => (
        <span key={li} className="v8-hero-line" aria-hidden="true">
          {words.map((w, wi) => (
            <span key={wi} className="v8-word">
              {[...w.text].map((ch, ci) => {
                const style = {
                  '--d': (i++ / Math.max(1, total - 1)).toFixed(3),
                  ...(w.lit ? { '--k': (ci / Math.max(1, w.text.length - 1)).toFixed(3) } : {}),
                } as CSSProperties
                return (
                  <span key={ci} className={`v8-ch ${w.lit ? 'is-lit' : ''}`} style={style}>
                    {ch}
                  </span>
                )
              })}
              {wi < words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </span>
      ))}
      <span className="sr-only">{label}</span>
    </>
  )
}

/**
 * The headline is pinned while the reader scrolls; its letters dissolve in a sweep
 * and resolve into the name, then the pin releases into the bio.
 */
function Hero({ lit }: { lit: boolean }) {
  return (
    <section className={`v8-hero ${lit ? 'is-lit' : ''}`} aria-labelledby="v8-hero-title">
      <div className="v8-hero-pin">
        <h1 id="v8-hero-title" className="v8-display v8-hero-a">
          <Letters lines={[[{ text: 'Turn' }, { text: 'complexity' }], [{ text: 'into' }, { text: 'clarity', lit: true }]]} />
        </h1>
        <p className="v8-display v8-hero-b">
          <Letters lines={[[{ text: profile.name }]]} />
        </p>
      </div>
    </section>
  )
}

/** The intro is lit word by word as the reader scrolls through it. */
function Intro() {
  const ref = useRef<HTMLDivElement>(null)
  const paras = profile.intro.split('\n\n').map((para) => para.split(' '))
  const words = paras.flat()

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
      // V6's statement: the words light in reading order while the paragraph is pinned.
      const p = (vh * 0.35 - r.top) / (Math.max(1, r.height - vh) + vh * 0.1)
      el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4))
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
    <section className="v8-section v8-intro" data-ground="ink" aria-label="Introduction">
      <div ref={ref} className="v8-intro-track" style={{ '--n': words.length } as CSSProperties}>
        <div className="v8-intro-pin">
          <div className="v8-intro-text">
            {paras.map((para, k) => {
              const start = paras.slice(0, k).reduce((n, p) => n + p.length, 0)
              return (
                <p key={k}>
                  {para.map((w, i) => (
                    <span key={i} style={{ '--i': start + i } as CSSProperties}>
                      {w}{' '}
                    </span>
                  ))}
                </p>
              )
            })}
          </div>
          <Clients />
        </div>
      </div>
    </section>
  )
}

/**
 * A pinned frame: the heading and a frosted card hold still while four invisible markers
 * scroll past behind them. The markers drive the drawing (Plates) and which idea is shown.
 */
export function Approach() {
  const [head, headIn] = useInView<HTMLDivElement>(0.4)
  const [stage, stageIn] = useInView<HTMLDivElement>(0.2, '0px')
  const steps = useRef<(HTMLElement | null)[]>([])
  const card = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const mid = window.innerHeight * 0.55
      const c = steps.current.map((el) => {
        const r = el?.getBoundingClientRect()
        return r ? r.top + r.height / 2 : 0
      })
      let k = 0
      c.forEach((y, i) => {
        if (Math.abs(y - mid) < Math.abs(c[k] - mid)) k = i
      })
      setActive(k)
      const p = (mid - c[0]) / (c[c.length - 1] - c[0] || 1)
      card.current?.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section id="approach" tabIndex={-1} aria-labelledby="v8-approach-title" data-ground="stone" data-nav="approach" className="v8-section v8-approach">
      <div className="v8-lead">
        <div className="v8-lead-pin">
          <div ref={head} className={`v8-section-head v8-reveal ${headIn ? 'is-in' : ''}`}>
            <h2 id="v8-approach-title" className="v8-h2">
              How I lead
            </h2>
          </div>
          <div ref={card} className="v8-lead-card">
            <div className="v8-lead-copy">
              {whatIDo.map((p, i) => (
                <article key={p.title} className={`v8-lead-step ${active === i ? 'is-on' : i < active ? 'is-past' : ''}`}>
                  <span className="v8-lead-num" aria-hidden>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="v8-pillar-title">{p.title}</h3>
                  {p.body.map((b) => (
                    <p key={b}>{b}</p>
                  ))}
                </article>
              ))}
            </div>
            <div ref={stage} className="v8-lead-stage">
              <Plates steps={steps} visible={stageIn} />
            </div>
          </div>
        </div>
        <div className="v8-lead-track" aria-hidden>
          {whatIDo.map((p, i) => (
            <span
              key={p.title}
              ref={(el) => {
                steps.current[i] = el
              }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

/** Client marks, set under the bio and lit in turn once the last word lands. */
function Clients() {
  return (
    <div className="v8-clients" style={{ '--m': clients.length } as CSSProperties}>
      <h2 className="v8-label">Companies I keep</h2>
      <svg width="0" height="0" aria-hidden className="v8-sr">
        <filter id="v8-ink" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 0.945  0 0 0 0 0.922  0 0 0 0 0.89  0 0 0 1 0" />
        </filter>
        <filter id="v8-knockout" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 0.945  0 0 0 0 0.922  0 0 0 0 0.89  1 1 1 0 -1.9" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id="v8-aldi" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 0.945  0 0 0 0 0.922  0 0 0 0 0.89  -1 1 3 0 -1.8" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </svg>
      <ul>
        {clients.map((c, j) => (
          <li key={c.logo} style={{ '--j': j } as CSSProperties}>
            <img
              src={c.logo}
              alt={c.name === 'Client' ? 'Client logo' : c.name}
              className={`v8-logo-${c.logo.replace(/^.*client-|\.\w+$/g, '')}`}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

const useContactStyles = makeStyles({
  // The full contact's ink and light, in a shorter band.
  compact: {
    '--tone-warm': '#f0a47c',
    '--tone-mid': '#f0673a',
    '--accent': '#9a8ff5',
    position: 'relative',
    isolation: 'isolate',
    paddingInline: 'calc(max(0px, (100% - var(--max)) / 2) + var(--gx))',
    paddingTop: 'clamp(40px, 5vw, 56px)',
    paddingBottom: tokens.spacingVerticalXXL,
    backgroundColor: tokens.colorNeutralBackgroundInverted,
    color: tokens.colorNeutralForegroundInverted,
    '::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      zIndex: -1,
      backgroundImage:
        'radial-gradient(50% 90% at 82% 30%, rgb(154 143 245 / 0.14), transparent 70%), radial-gradient(40% 80% at 10% 100%, rgb(240 103 58 / 0.08), transparent 70%)',
      pointerEvents: 'none',
      '@media (forced-colors: active)': { display: 'none' },
    },
    '& :focus-visible': { outlineColor: tokens.colorNeutralForegroundInverted },
    '@media (forced-colors: active)': {
      borderTop: `${tokens.strokeWidthThin} solid CanvasText`,
    },
  },
  // Outlined pills that take a faint wash on hover.
  pill: {
    display: 'inline-flex',
    alignItems: 'center',
    minHeight: '44px',
    paddingInline: tokens.spacingHorizontalXL,
    borderRadius: tokens.borderRadiusCircular,
    border: `${tokens.strokeWidthThin} solid rgb(241 235 227 / 0.22)`,
    color: 'inherit',
    fontSize: tokens.fontSizeBase300,
    lineHeight: 1.4,
    overflowWrap: 'anywhere',
    transitionProperty: 'background-color, border-color',
    transitionDuration: '200ms',
    ':hover': {
      color: 'inherit',
      textDecorationLine: 'none',
      backgroundColor: 'rgb(241 235 227 / 0.08)',
      borderTopColor: 'rgb(241 235 227 / 0.4)',
      borderRightColor: 'rgb(241 235 227 / 0.4)',
      borderBottomColor: 'rgb(241 235 227 / 0.4)',
      borderLeftColor: 'rgb(241 235 227 / 0.4)',
    },
    ':hover:active': { color: 'inherit' },
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: tokens.spacingHorizontalXXXL,
    rowGap: tokens.spacingVerticalL,
  },
  title: {
    fontSize: tokens.fontSizeBase600,
    fontWeight: tokens.fontWeightRegular,
    lineHeight: 1.25,
    letterSpacing: '-0.035em',
  },
  links: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalS,
    minWidth: 0,
  },
  footer: {
    marginTop: tokens.spacingVerticalXXL,
    color: 'rgb(241 235 227 / 0.6)',
    fontSize: tokens.fontSizeBase200,
    lineHeight: 1.6,
  },
})

export function Contact({ compact = false }: { compact?: boolean }) {
  const [ref, inView] = useInView<HTMLElement>(0.45)
  const styles = useContactStyles()
  if (compact) {
    return (
      <section ref={ref} id="contact" data-nav="contact" data-ground="ink" tabIndex={-1} aria-labelledby="v8-contact-title" className={styles.compact}>
        <div className={styles.row}>
          <Text as="h2" id="v8-contact-title" className={styles.title}>Let’s <span className="v8-contact-lit">talk.</span></Text>
          <div className={styles.links}>
            <FluentLink className={styles.pill} href={`mailto:${profile.email}`}>{profile.email}</FluentLink>
            <FluentLink className={styles.pill} href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn<span className="v8-sr"> (opens in a new tab)</span>
            </FluentLink>
          </div>
        </div>
        <footer className={styles.footer}>© {YEAR} {profile.name}</footer>
      </section>
    )
  }
  return (
    <section ref={ref} id="contact" data-nav="contact" data-ground="ink" tabIndex={-1} aria-labelledby="v8-contact-title" className={`v8-contact ${inView ? 'is-in' : ''}`}>
      <div className="v8-contact-inner">
        <h2 id="v8-contact-title" className="v8-display v8-contact-title">
          Let’s <span className="v8-contact-lit">talk.</span>
        </h2>
        <ul className="v8-contact-links">
          <li>
            <a className="v8-contact-link" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </li>
          <li>
            <a className="v8-contact-link" href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn<span className="v8-sr"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>
      <footer className="v8-footer">
        © {YEAR} {profile.name}
      </footer>
    </section>
  )
}
