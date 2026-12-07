import { useEffect, useState, type CSSProperties } from 'react'
import { profile } from '@/data/content'
import { BR_THEMES, prefersReducedMotion, type BRThemeKey } from '@/lab/palette'
import { Contact } from '@/pages/HomeV3'
import Approach from '@/v3/Approach'
import Chapters, { Clients } from '@/v3/Chapters'
import Hero from '@/v3/Hero'
import Rail from '@/v3/Rail'
import { ToneContext } from '@/v3/tone'
import Voices from '@/v3/Voices'
import Atmosphere from '@/v4/Atmosphere'

/** V4 "Blade Runner": the V3 content, rebuilt with light, fog and depth. */
export default function HomeV4() {
  const [themeKey, setThemeKey] = useState<BRThemeKey>('signal')
  const [motion] = useState(() => !prefersReducedMotion())
  const theme = BR_THEMES[themeKey]
  const accent = theme.accent
  const vars = { '--accent': accent, '--on-accent': theme.onAccent } as CSSProperties

  useEffect(() => {
    document.title = `${profile.name} — ${profile.title}`
  }, [])

  return (
    <ToneContext.Provider value={{ theme, accent, motion }}>
      <div
        id="top"
        style={{ color: theme.fg, ...vars }}
        className={`v4 v4-${themeKey} relative transition-colors duration-500 selection:bg-[var(--accent)] selection:text-[var(--on-accent)]`}
      >
        <Atmosphere />
        <div className="relative z-[1]">
          <Hero
            seenKey="v4-hero-tuned"
            onToggleTheme={() => setThemeKey((k) => (k === 'signal' ? 'haze' : 'signal'))}
            themeLabel={themeKey === 'signal' ? 'Haze' : 'Signal'}
          />
          <Rail />
          <main>
            <Chapters />
            <Clients />
            <Approach />
            <Voices />
            <Contact footnote="More human than human" />
          </main>
        </div>
      </div>
    </ToneContext.Provider>
  )
}
