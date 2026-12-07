import { useEffect, useRef, useState } from 'react'
import { whatIDo } from '@/data/content'
import { startField } from '@/lab/engine'
import { buildModes, smoothstep } from '@/lab/frequency'
import { mono, useTone } from '@/v3/tone'

const PLATE = { x0: 0.1, x1: 0.84, y0: 0.12, y1: 0.88 }

/** The four leadership pillars: each one re-tunes the pinned plate into its own shape. */
export default function Approach() {
  const tone = useTone()
  const live = useRef(tone)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const blockRefs = useRef<(HTMLDivElement | null)[]>([])
  const [active, setActive] = useState(0)
  const tuning = useRef({ mode: 0, detune: 1 })

  useEffect(() => {
    live.current = tone
  }, [tone])

  useEffect(() => {
    const read = () => {
      const mid = window.innerHeight / 2
      let k = 0
      let best = Infinity
      blockRefs.current.forEach((el, i) => {
        if (!el) return
        const r = el.getBoundingClientRect()
        const d = Math.abs(r.top + r.height / 2 - mid)
        if (d < best) {
          best = d
          k = i
        }
      })
      tuning.current = { mode: k + 1, detune: smoothstep(0.18, 0.42, best / window.innerHeight) }
      setActive(k)
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    const stop = startField({
      canvas: canvasRef.current!,
      stage: stageRef.current!,
      build: (W, H, n) => buildModes(W, H, n, PLATE),
      getState: () => ({
        ...tuning.current,
        accent: live.current.accent,
        motion: live.current.motion,
        spectrum: live.current.theme.settled ?? live.current.theme.spectrum,
        additive: live.current.theme.additive,
      }),
      density: 90,
    })
    return () => {
      stop()
      window.removeEventListener('scroll', read)
    }
  }, [])

  const { theme } = tone
  return (
    <section id="approach" aria-labelledby="approach-title" className="pt-24 md:pt-32">
      <div className="px-6 md:px-[6vw]">
        <p className={mono} style={{ color: theme.muted }}>
          How I lead
        </p>
        <h2 id="approach-title" className="mt-4 max-w-3xl text-4xl leading-[1.05] font-medium tracking-tight md:text-6xl">
          Four frequencies I tune teams to.
        </h2>
      </div>

      <div className="mt-10 flex flex-col md:mt-0 md:flex-row-reverse">
        <div
          ref={stageRef}
          className={`sticky top-0 z-10 h-[42svh] w-full md:h-svh md:w-1/2 ${
            theme.panel ? 'max-md:bg-[var(--panel)] max-md:backdrop-blur-xl' : ''
          }`}
          style={theme.panel ? ({ '--panel': theme.panel } as React.CSSProperties) : { background: theme.bg }}
        >
          <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden />
        </div>
        <div className="px-6 md:w-1/2 md:pr-12 md:pl-[6vw]">
          {whatIDo.map((w, i) => (
            <div
              key={w.title}
              ref={(el) => {
                blockRefs.current[i] = el
              }}
              className="flex min-h-[56svh] flex-col justify-center py-10 transition-opacity duration-500 md:min-h-[78svh]"
              style={{ opacity: active === i ? 1 : 0.28 }}
            >
              <h3 className="text-4xl leading-none font-medium tracking-tight md:text-6xl">{w.title}</h3>
              {w.body.map((b) => (
                <p key={b} className="mt-5 max-w-md text-base leading-relaxed md:text-lg" style={{ color: theme.muted }}>
                  {b}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
