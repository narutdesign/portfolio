import { useMemo, type CSSProperties } from 'react'

type Props = { active: boolean }
/** t: the line's place on the tonal shift, clay (0) to ultramarine (1). */
/** g: which part of a drawing the line belongs to (e.g. which ladder), for joining drawings together. */
export type Line = { d: string; accent?: boolean; t?: number; g?: number }

/** Seeded so every visit draws the same composition. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

const f = (n: number) => n.toFixed(1)

/**
 * String art: many hairlines whose envelope makes the form. A drifting ghost copy
 * of the same lines sets up a slow moiré, so the drawing shimmers without blur or glow.
 */
function Strings({ lines, active, view = '0 0 400 400', className = '' }: { lines: Line[]; active: boolean; view?: string; className?: string }) {
  return (
    <div aria-hidden className={`v8-ill ${className} ${active ? 'is-in' : ''}`}>
      <svg viewBox={view} className="v8-strings" preserveAspectRatio="xMidYMid meet">
        <g className="v8-ghost">
          {lines.map((l, i) => (
            <path key={i} d={l.d} />
          ))}
        </g>
        <g className="v8-lines">
          {lines.map((l, i) => (
            <path key={i} d={l.d} pathLength={1} className={l.accent ? 'is-accent' : undefined} style={{ '--i': i, '--t': (l.t ?? i / Math.max(1, lines.length - 1)).toFixed(3) } as CSSProperties} />
          ))}
        </g>
      </svg>
    </div>
  )
}

/**
 * Drive clarity: loose strings wander in from the left, knot, are drawn through one point and
 * leave as ordered, parallel lines on the right.
 */
export function clarityLines(): Line[] {
  const r = rng(7)
  const n = 46
  return Array.from({ length: n }, (_, i) => {
    const sx = 24 + r() * 90
    const sy = 70 + r() * 260
    const c1x = 40 + r() * 150
    const c1y = 40 + r() * 320
    const y = 148 + (i / (n - 1)) * 104
    return { d: `M${f(sx)} ${f(sy)}C${f(c1x)} ${f(c1y)} 168 200 206 200C250 200 268 ${f(y)} 382 ${f(y)}`, accent: i === 23 }
  })
}

/** Build ladders: three ladders seen straight on, each reaching higher; rails and rungs are bundles of strings. */
export function laddersLines(): Line[] {
  const out: Line[] = []
  const base = 344
  const top = 48
  const tone = (y: number) => (base - y) / (base - top)
  out.push({ d: `M28 ${base}L372 ${base}`, t: 0, g: -1 })
  out.push({ d: `M40 ${base + 3}L360 ${base + 3}`, t: 0, g: -1 })
  const ladders = [
    { x: 64, h: 118 },
    { x: 170, h: 206 },
    { x: 276, h: 296 },
  ]
  ladders.forEach(({ x, h }, li) => {
    const w = 60
    const y0 = base - h
    for (const off of [-1.6, 0, 1.6]) {
      out.push({ d: `M${f(x + off)} ${base}L${f(x + off)} ${y0}`, t: tone(y0) * 0.9, g: li })
      out.push({ d: `M${f(x + w + off)} ${base}L${f(x + w + off)} ${y0}`, t: tone(y0) * 0.9, g: li })
    }
    const rungs: number[] = []
    for (let y = base - 26; y > y0 + 8; y -= 26) rungs.push(y)
    rungs.forEach((y, k) => {
      const last = li === ladders.length - 1 && k === rungs.length - 1
      for (const dy of [-1.4, 0, 1.4]) {
        out.push({ d: `M${x} ${f(y + dy)}L${x + w} ${f(y + dy)}`, t: tone(y), accent: last && dy === 0, g: li })
      }
    })
  })
  return out
}

/** Drive quality: a target, banded rings of string closing on one violet centre. */
export function qualityLines(): Line[] {
  const out: Line[] = []
  const c = 200
  const R = 178
  const ring = (r: number) => `M${f(c - r)} ${c}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`
  const tone = (r: number) => 1 - r / R
  for (const [r0, n] of [[146, 7], [98, 6], [52, 5]] as const) {
    for (let k = 0; k < n; k++) {
      const r = r0 + k * 2.2
      out.push({ d: ring(r), t: tone(r) })
    }
  }
  for (const off of [-1.4, 0, 1.4]) {
    out.push({ d: `M${c + off} 14L${c + off} 386`, t: 0.5 })
    out.push({ d: `M14 ${c + off}L386 ${c + off}`, t: 0.5 })
  }
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2
    const r2 = i % 18 === 0 ? 186 : i % 6 === 0 ? 178 : 172
    out.push({ d: `M${f(c + 164 * Math.cos(a))} ${f(c + 164 * Math.sin(a))}L${f(c + r2 * Math.cos(a))} ${f(c + r2 * Math.sin(a))}`, t: 0.05 })
  }
  out.push({ d: ring(22), accent: true })
  out.push({ d: ring(3), accent: true })
  return out
}

/** Build bridges: two towers each send a fan of cables; the fans meet and hold one deck. */
export function bridgesLines(): Line[] {
  const out: Line[] = []
  const n = 14
  const deck = 280
  for (const tx of [118, 282]) {
    for (let j = 0; j < n; j++) {
      const ty = 92 + j * 7
      const reach = 112 - j * 6.6
      out.push({ d: `M${tx} ${ty}L${f(tx - reach)} ${deck}`, t: (tx - reach) / 400 })
      out.push({ d: `M${tx} ${ty}L${f(tx + reach)} ${deck}`, t: (tx + reach) / 400 })
    }
    out.push({ d: `M${tx} 80L${tx} ${deck + 34}`, t: tx / 400 })
  }
  out.push({ d: `M4 ${deck}L396 ${deck}`, accent: true })
  return out
}

/** Flagship placeholder: a band of lines twists through itself, wide as the frame. */
export function Ribbon({ active }: Props) {
  const lines = useMemo(() => {
    const n = 84
    return Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1)
      const x1 = 140 + t * 1320
      const x2 = 140 + (1 - t) * 1320
      const bend = Math.sin(t * Math.PI) * 220
      return { d: `M${f(x1)} 190C${f(x1 + bend)} 420 ${f(x2 - bend)} 480 ${f(x2)} 710`, accent: i === 41 }
    })
  }, [])
  return <Strings lines={lines} active={active} view="0 0 1600 900" className="v8-ribbon" />
}
