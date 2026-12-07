import { useEffect, useRef } from 'react'
import { useTone } from '@/v3/tone'

type Blob = { x: string; y: string; size: string; color: string; speed: number; halftone?: boolean }

const BLOBS: Record<'dark' | 'light', Blob[]> = {
  dark: [
    { x: '12%', y: '20%', size: '60vmax', color: 'rgba(63, 182, 200, 0.10)', speed: 0.12 },
    { x: '84%', y: '12%', size: '52vmax', color: 'rgba(92, 141, 255, 0.10)', speed: 0.22 },
    { x: '72%', y: '80%', size: '56vmax', color: 'rgba(255, 122, 69, 0.09)', speed: 0.32 },
    { x: '18%', y: '86%', size: '42vmax', color: 'rgba(63, 182, 200, 0.18)', speed: 0.42, halftone: true },
  ],
  light: [
    { x: '50%', y: '4%', size: '64vmax', color: 'rgba(255, 244, 222, 0.45)', speed: 0.08 },
    { x: '10%', y: '72%', size: '56vmax', color: 'rgba(180, 96, 42, 0.12)', speed: 0.2 },
    { x: '82%', y: '90%', size: '38vmax', color: 'rgba(138, 46, 12, 0.14)', speed: 0.45, halftone: true },
  ],
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

// Phosphor dot screen: blooms read as printed/CRT light rather than a smooth gradient.
const HALFTONE = 'radial-gradient(circle, #000 1.5px, transparent 2.3px)'

/** Fixed light-and-fog layers behind the page; each drifts at its own depth as you scroll. */
export default function Atmosphere() {
  const { theme, motion } = useTone()
  const refs = useRef<(HTMLDivElement | null)[]>([])
  const blobs = BLOBS[theme.dark ? 'dark' : 'light']

  useEffect(() => {
    if (!motion) return
    let raf = 0
    const apply = () => {
      raf = 0
      const y = window.scrollY
      const t = performance.now() / 1000
      refs.current.forEach((el, i) => {
        if (!el) return
        const b = blobs[i]
        const dx = Math.sin(t * 0.07 + i * 1.7) * 3
        el.style.transform = `translate(calc(-50% + ${dx}vw), calc(-50% - ${(y * b.speed).toFixed(1)}px))`
      })
      raf = requestAnimationFrame(apply)
    }
    raf = requestAnimationFrame(apply)
    return () => cancelAnimationFrame(raf)
  }, [blobs, motion])

  const base = theme.dark
    ? 'radial-gradient(120% 80% at 50% 0%, #241B38 0%, #15111F 60%, #100C18 100%)'
    : 'linear-gradient(180deg, #F3DDBB 0%, #EBCB9E 50%, #E2B985 100%)'

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden" style={{ background: base }}>
      {blobs.map((b, i) => (
        <div
          key={`${theme.dark}-${i}`}
          ref={(el) => {
            refs.current[i] = el
          }}
          className="absolute rounded-full transition-[background] duration-700"
          style={{
            left: b.x,
            top: b.y,
            width: b.size,
            height: b.size,
            transform: 'translate(-50%, -50%)',
            background: `radial-gradient(closest-side, ${b.color}, transparent)`,
            maskImage: b.halftone ? HALFTONE : undefined,
            maskSize: b.halftone ? '7px 7px' : undefined,
            mixBlendMode: theme.dark ? 'screen' : 'normal',
          }}
        />
      ))}
      {theme.dark && (
        <div
          className="absolute inset-0 opacity-25"
          style={{ background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.35) 0 1px, transparent 1px 3px)' }}
        />
      )}
      <div
        className={`absolute -inset-[120px] ${motion ? 'animate-[v4-grain_0.9s_steps(6)_infinite]' : ''}`}
        style={{ backgroundImage: GRAIN, opacity: theme.dark ? 0.08 : 0.1, mixBlendMode: 'overlay' }}
      />
    </div>
  )
}
