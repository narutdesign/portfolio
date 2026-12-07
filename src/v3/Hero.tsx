import { useEffect, useRef, useState, type ReactNode } from 'react'
import { profile } from '@/data/content'
import { startField } from '@/lab/engine'
import { buildHeroModes, smoothstep, tuningAt } from '@/lab/frequency'
import { clamp01, textLink, mono, useTone } from '@/v3/tone'

const HERO_STOPS = [0.4, 0.92]
// Auto-play timeline (seconds → progress): noise, settle on a Chladni pattern, then the line.
const KEYS: [number, number][] = [
  [1.4, 0],
  [2.8, 0.4],
  [4.1, 0.4],
  [5.5, 1],
]

function timeProgress(sec: number) {
  if (sec <= KEYS[0][0]) return 0
  for (let i = 1; i < KEYS.length; i++) {
    const [t1, p1] = KEYS[i]
    const [t0, p0] = KEYS[i - 1]
    if (sec <= t1) return p0 + ((p1 - p0) * (sec - t0)) / (t1 - t0)
  }
  return 1
}

const NAME_TYPE = 'text-[clamp(3.25rem,11vw,10.5rem)] leading-[0.85] font-medium tracking-[-0.045em]'

const lineY = (W: number) => (W < 768 ? 0.4 : 0.48)

type Props = {
  onToggleTheme: () => void
  themeLabel: string
  /** sessionStorage key that marks the intro as seen for this version. */
  seenKey?: string
  /** Scenery behind the grains, given the tuning progress (0–1). */
  backdrop?: (p: number) => ReactNode
}

export default function Hero({ onToggleTheme, themeLabel, seenKey = 'v3-hero-tuned', backdrop }: Props) {
  const tone = useTone()
  const live = useRef(tone)
  useEffect(() => {
    live.current = tone
  }, [tone])
  const sectionRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glowRef = useRef<HTMLCanvasElement>(null)
  const [p, setP] = useState(0)

  useEffect(() => {
    // Returning visitors (and reduced motion) skip straight to the resolved line.
    const skip = sessionStorage.getItem(seenKey) === '1' || !live.current.motion
    const t0 = performance.now()
    let progress = skip ? 1 : 0
    let raf = 0
    const loop = () => {
      const r = sectionRef.current!.getBoundingClientRect()
      const scrollP = clamp01(-r.top / Math.max(1, r.height - window.innerHeight))
      const timeP = timeProgress((performance.now() - t0) / 1000)
      // Scrolling can only speed the tuning up, never hold the reader back.
      progress = Math.max(progress, timeP, scrollP * 1.4)
      if (progress >= 1) sessionStorage.setItem(seenKey, '1')
      setP(Math.round(progress * 100) / 100)
      if (progress < 1) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    // Pointer position, eased, for depth parallax.
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 }
    const onMove = (e: PointerEvent) => {
      ptr.tx = (e.clientX / window.innerWidth) * 2 - 1
      ptr.ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    const stop = startField({
      canvas: canvasRef.current!,
      stage: stageRef.current!,
      glow: glowRef.current ?? undefined,
      build: (W, H, n) => buildHeroModes(W, H, n, lineY(W)),
      getState: () => {
        const { theme, accent, motion } = live.current
        ptr.x += (ptr.tx - ptr.x) * 0.05
        ptr.y += (ptr.ty - ptr.y) * 0.05
        return {
          ...tuningAt(progress, HERO_STOPS, 0.05, 0.14),
          accent,
          motion,
          spectrum: theme.spectrum,
          additive: theme.additive,
          parallax: theme.depth && motion ? ptr : undefined,
        }
      },
    })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      stop()
    }
  }, [])

  const { theme, accent } = tone
  const intro = 1 - smoothstep(0.2, 0.36, p)
  const resolved = smoothstep(0.8, 0.97, p)
  const locked = smoothstep(0.93, 1, p)
  // Everything except the name and its line waits until the tuning has locked.
  const done = p >= 1
  useEffect(() => {
    const html = document.documentElement
    if (done) delete html.dataset.intro
    else html.dataset.intro = ''
    return () => {
      delete html.dataset.intro
    }
  }, [done])
  const chrome = `transition-opacity duration-700 ${done ? 'opacity-100 delay-300' : 'pointer-events-none opacity-0'}`

  return (
    <div ref={sectionRef} className="h-svh">
      <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
        {backdrop?.(p)}
        {theme.glow ? (
          <canvas
            ref={glowRef}
            className="pointer-events-none absolute inset-0 size-full blur-2xl saturate-150"
            style={{
              opacity: theme.glow * (1 - locked * 0.7),
              mixBlendMode: theme.dark ? 'screen' : 'soft-light',
            }}
            aria-hidden
          />
        ) : null}
        <canvas ref={canvasRef} className="absolute inset-0 size-full" style={{ opacity: 1 - locked }} aria-hidden />

        <header
          aria-hidden={!done}
          className={`${chrome} absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-6 px-6 py-6 md:px-[6vw] md:py-8 ${mono}`}
        >
          <a href="#top" className={textLink}>
            N. Byrne
          </a>
          <nav className="flex gap-5" aria-label="Sections">
            <a href="#work" className={textLink}>
              Work
            </a>
            <a href="#approach" className={`hidden sm:inline ${textLink}`}>
              Approach
            </a>
            <a href="#voices" className={`hidden sm:inline ${textLink}`}>
              Voices
            </a>
            <a href="#contact" className={textLink}>
              Contact
            </a>
            <button onClick={onToggleTheme} className={`${textLink} uppercase`}>
              {themeLabel}
            </button>
          </nav>
        </header>

        {/* Noise: the opening line, set exactly where the name will land */}
        <div
          className="pointer-events-none absolute inset-x-6 top-1/2 -translate-y-1/2 md:inset-x-[6vw]"
          style={{ opacity: intro }}
          aria-hidden={intro < 0.5}
        >
          <p className={NAME_TYPE}>Turn complexity into clarity</p>
        </div>

        {/* Resolved: the name sits on the particle line */}
        <div className="pointer-events-none absolute inset-x-6 top-[40%] md:inset-x-[6vw] md:top-[48%]" style={{ opacity: resolved }}>
          {/* Once the grains lock, the line resolves into one solid, sharp-edged stroke. */}
          <div
            className="absolute inset-x-0 top-0 h-[3px] -translate-y-1/2"
            style={{
              background: theme.lineFill ?? accent,
              opacity: locked,
            }}
          ></div>
          <h1
            className={`absolute bottom-full left-0 pb-[0.3em] whitespace-nowrap ${NAME_TYPE}`}
            style={{ transform: `translateY(${(1 - resolved) * 12}px)` }}
          >
            {profile.name}
          </h1>
          <div className={`${chrome} flex flex-col gap-3 pt-5 md:flex-row md:items-start md:justify-between md:gap-12`}>
            <p className={mono} style={{ color: theme.muted }}>
              {profile.title} · London
            </p>
            <p className="max-w-md text-base leading-relaxed md:text-right md:text-lg" style={{ color: theme.muted }}>
              {profile.intro}
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
