import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { profile } from '@/data/content'
import { prefersReducedMotion, THEMES, type ThemeKey } from '@/lab/palette'
import Approach from '@/v3/Approach'
import Chapters, { Clients } from '@/v3/Chapters'
import Hero from '@/v3/Hero'
import Rail from '@/v3/Rail'
import { textLink, mono, ToneContext, useTone } from '@/v3/tone'
import Voices from '@/v3/Voices'

export function Contact({ footnote = 'Many particles, one true line' }: { footnote?: string }) {
  const { theme, accent } = useTone()
  const lineRef = useRef<HTMLDivElement>(null)
  const [drawn, setDrawn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setDrawn(true), { rootMargin: '0px 0px -15% 0px' })
    io.observe(lineRef.current!)
    return () => io.disconnect()
  }, [])

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="flex min-h-svh flex-col justify-between px-6 pt-24 pb-28 md:px-[6vw] md:pt-32 md:pb-28"
    >
      <div>
        <p className={mono} style={{ color: theme.muted }}>
          Next chapter
        </p>
        <h2 id="contact-title" className="mt-4 text-[clamp(3.25rem,11vw,10.5rem)] leading-[0.85] font-medium tracking-[-0.045em]">
          Let’s talk.
        </h2>
        {/* The page's one line ends here, solid. */}
        <div
          ref={lineRef}
          className="mt-6 h-[3px] origin-left transition-transform duration-[1400ms] ease-out"
          style={{
            background: theme.lineFill ?? accent,
            transform: `scaleX(${drawn ? 1 : 0})`,
          }}
        ></div>
        <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-baseline md:justify-between">
          <a href={`mailto:${profile.email}`} className={`self-start text-2xl font-medium md:text-4xl ${textLink}`}>
            {profile.email}
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className={`self-start ${mono} ${textLink}`}>
            LinkedIn ↗
          </a>
        </div>
      </div>
      <footer className={`mt-24 flex justify-between ${mono}`} style={{ color: theme.muted }}>
        <span>© 2026 {profile.name}</span>
        <span>{footnote}</span>
      </footer>
    </section>
  )
}

export default function HomeV3() {
  const [themeKey, setThemeKey] = useState<ThemeKey>('paper')
  const [motion] = useState(() => !prefersReducedMotion())
  const theme = THEMES[themeKey]
  const accent = theme.accent
  const vars = {
    '--accent': accent,
    '--on-accent': theme.onAccent,
  } as CSSProperties

  useEffect(() => {
    document.title = `${profile.name} — ${profile.title}`
  }, [])

  return (
    <ToneContext.Provider value={{ theme, accent, motion }}>
      <div
        id="top"
        style={{ background: theme.bg, color: theme.fg, ...vars }}
        className="transition-colors duration-500 selection:bg-[var(--accent)] selection:text-[var(--on-accent)]"
      >
        <Hero
          onToggleTheme={() => setThemeKey((k) => (k === 'paper' ? 'ink' : 'paper'))}
          themeLabel={themeKey === 'paper' ? 'Ink' : 'Paper'}
        />
        <Rail />
        <main>
          <Chapters />
          <Clients />
          <Approach />
          <Voices />
          <Contact />
        </main>
      </div>
    </ToneContext.Provider>
  )
}
