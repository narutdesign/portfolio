import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { profile, whatIDo } from '@/data/content'
import { buildModes, LINE_Y, smoothstep, STOPS, tuningAt } from '@/lab/frequency'
import { startField } from '@/lab/engine'
import { ACCENTS, prefersReducedMotion, THEMES, type AccentKey, type ThemeKey } from '@/lab/palette'



export default function LabFrequency() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [p, setP] = useState(0)
  const [theme, setTheme] = useState<ThemeKey>('paper')
  const [accent, setAccent] = useState<AccentKey>('signal')
  const [motion, setMotion] = useState(() => !prefersReducedMotion())

  const live = useRef({ theme, accent, motion })
  useEffect(() => {
    live.current = { theme, accent, motion }
  }, [theme, accent, motion])

  useEffect(() => {
    let progress = 0
    const readScroll = () => {
      const r = sectionRef.current!.getBoundingClientRect()
      const span = r.height - window.innerHeight
      progress = Math.min(1, Math.max(0, -r.top / span))
      setP(Math.round(progress * 1000) / 1000)
    }
    readScroll()
    window.addEventListener('scroll', readScroll, { passive: true })
    const stop = startField({
      canvas: canvasRef.current!,
      stage: stageRef.current!,
      build: buildModes,
      getState: () => {
        const { accent: ak, motion: mo } = live.current
        return { ...tuningAt(progress), accent: ACCENTS[ak], motion: mo }
      },
    })
    return () => {
      stop()
      window.removeEventListener('scroll', readScroll)
    }
  }, [])

  const t = THEMES[theme]
  const a = ACCENTS[accent]
  const { mode, detune } = tuningAt(p)
  const status = detune < 0.1 ? 'Locked' : detune > 0.9 ? 'Noise' : 'Tuning'
  const hz = Math.round(110 + p * 440)
  const stageOpacity = (m: number) => (mode === m ? 1 - smoothstep(0.15, 0.55, detune) : 0)
  const introOpacity = 1 - smoothstep(0.02, 0.07, p)

  return (
    <div style={{ background: t.bg, color: t.fg }} className="transition-colors duration-500">
      <div ref={sectionRef} style={{ height: `${STOPS.length * 120 + 160}vh` }}>
        <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
          <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden />

          {/* Top bar: spec-style readout */}
          <header className="absolute inset-x-0 top-0 flex items-start justify-between p-6 font-mono text-[11px] tracking-[0.14em] uppercase md:p-8">
            <Link to="/" className="border-b border-dotted border-current pb-0.5 hover:border-solid">
              N. Byrne / Lab 01
            </Link>
            <div className="text-right tabular-nums" aria-live="polite">
              <div style={{ color: status === 'Locked' ? a : t.muted }}>
                {hz} Hz · {status}
              </div>
            </div>
          </header>

          {/* Intro */}
          <div
            className="pointer-events-none absolute bottom-[14vh] left-6 max-w-xl md:left-[6vw]"
            style={{ opacity: introOpacity }}
          >
            <p className="mb-4 font-mono text-[11px] tracking-[0.14em] uppercase" style={{ color: t.muted }}>
              {profile.name} — {profile.title}
            </p>
            <h1 className="text-5xl leading-[1.02] font-medium tracking-tight md:text-7xl">
              Every product begins as noise.
            </h1>
            <p className="mt-8 font-mono text-[11px] tracking-[0.14em] uppercase" style={{ color: t.muted }}>
              ↓ Scroll to find the frequency
            </p>
          </div>

          {/* Pillars */}
          {whatIDo.map((w, i) => (
            <div
              key={w.title}
              className="pointer-events-none absolute bottom-[14vh] left-6 max-w-md md:left-[6vw]"
              style={{ opacity: stageOpacity(i + 1) }}
            >
              <p className="mb-4 font-mono text-[11px] tracking-[0.14em] uppercase" style={{ color: a }}>
                0{i + 1} — Pillar
              </p>
              <h2 className="text-5xl leading-none font-medium tracking-tight md:text-6xl">{w.title}</h2>
              <p className="mt-5 text-base leading-relaxed md:text-lg" style={{ color: t.muted }}>
                {w.body[0]}
              </p>
            </div>
          ))}

          {/* Resolved: name sits on the line */}
          <div className="pointer-events-none absolute inset-y-0 inset-x-[6vw]" style={{ opacity: stageOpacity(STOPS.length) }}>
            <h2
              className="absolute left-0 pb-3 text-[clamp(3rem,10vw,9.5rem)] leading-[0.85] font-medium tracking-[-0.04em]"
              style={{ top: `${LINE_Y * 100}%`, transform: 'translateY(-100%)' }}
            >
              {profile.name}
            </h2>
            <div
              className="absolute left-0 flex w-full flex-wrap justify-between gap-4 pt-5 font-mono text-[11px] tracking-[0.14em] uppercase"
              style={{ top: `${LINE_Y * 100}%`, color: t.muted }}
            >
              <span>{profile.title} · London</span>
              <span>Many voices → one clear line</span>
            </div>
          </div>

          {/* Controls */}
          <div className="absolute bottom-16 left-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono xl:bottom-6 text-[11px] tracking-[0.14em] uppercase md:left-[6vw]">
            {(Object.keys(THEMES) as ThemeKey[]).map((k) => (
              <button
                key={k}
                onClick={() => setTheme(k)}
                className="border-b pb-0.5 uppercase"
                style={{ borderStyle: theme === k ? 'solid' : 'dotted', borderColor: theme === k ? a : 'currentColor' }}
              >
                {k}
              </button>
            ))}
            <span style={{ color: t.muted }}>|</span>
            {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
              <button
                key={k}
                onClick={() => setAccent(k)}
                className="flex items-center gap-2 border-b pb-0.5 uppercase"
                style={{ borderStyle: accent === k ? 'solid' : 'dotted', borderColor: accent === k ? a : 'currentColor' }}
              >
                <span className="inline-block size-2 rounded-full" style={{ background: ACCENTS[k] }} />
                {k}
              </button>
            ))}
            <span style={{ color: t.muted }}>|</span>
            <button
              onClick={() => setMotion((m) => !m)}
              aria-pressed={motion}
              className="border-b border-dotted border-current pb-0.5 uppercase hover:border-solid"
            >
              Motion {motion ? 'on' : 'off'}
            </button>
          </div>
        </div>
      </div>

      <section className="px-6 py-32 md:px-[6vw]">
        <p className="font-mono text-[11px] tracking-[0.14em] uppercase" style={{ color: t.muted }}>
          End of prototype
        </p>
        <Link to="/" className="mt-4 inline-block border-b border-dotted border-current text-2xl hover:border-solid">
          Back to the current site →
        </Link>
      </section>
    </div>
  )
}
