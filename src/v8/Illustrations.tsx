import { useMemo, type CSSProperties } from 'react'

type Props = { active: boolean }
/** t: the line's place on the tonal shift, clay (0) to ultramarine (1). */
/** g: which part of a drawing the line belongs to (e.g. which ladder), for joining drawings together. */
/** faint: a supporting line (a grid, a guide) drawn at lower strength. */
export type Line = { d: string; accent?: boolean; faint?: boolean; t?: number; g?: number }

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

/**
 * Drive quality: a page on the drawing board. Layout drafted in hairlines, construction lines
 * running past the sheet, dimensions ticked off, and the button's corner set out with a compass.
 * g 1 marks the rows the last ladder's rungs slide onto; g 3 and g 4 are the sheet's halves its rails bend into.
 */
export function qualityLines(): Line[] {
  const out: Line[] = []
  const L = 70
  const R = 330
  const T = 46
  const B = 354
  const mx = 94
  const MX = 306
  const ring = (x: number, y: number, r: number) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`
  const rect = (x0: number, y0: number, x1: number, y1: number, r: number) =>
    `M${f(x0 + r)} ${f(y0)}H${f(x1 - r)}a${r} ${r} 0 0 1 ${r} ${r}V${f(y1 - r)}a${r} ${r} 0 0 1 ${-r} ${r}H${f(x0 + r)}a${r} ${r} 0 0 1 ${-r} ${-r}V${f(y0 + r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`

  // The rows: header rule, heading, body copy, and the image's top and bottom carried out as guides.
  out.push({ d: `M${L} 88H${R}`, t: 0.25, g: 1 })
  for (const [y, x1, t] of [[220, 262, 0.4], [234, 222, 0.42]] as const)
    for (const o of [-0.9, 0, 0.9]) out.push({ d: `M${mx} ${f(y + o)}H${x1}`, t, g: 1 })
  for (const [y, x1] of [[258, MX], [270, 296], [282, 238]] as const) out.push({ d: `M${mx} ${y}H${x1}`, t: 0.5, g: 1 })
  for (const y of [106, 198]) out.push({ d: `M30 ${y}H370`, t: 0.1, g: 1, faint: true })
  // The margins, carried past the sheet.
  for (const x of [mx, MX]) out.push({ d: `M${x} 370V30`, t: 0.1, g: 2, faint: true })

  // The sheet, a few passes of the pencil, drawn as left and right halves (g 3, g 4) so the ladder's rails can bend into them.
  const cx = (L + R) / 2
  ;[0, 1.6, 3.2].forEach((o, k) => {
    const r = 10 + o
    const [l, rr, t, b] = [L - o, R + o, T - o, B + o]
    out.push({ d: `M${f(cx)} ${f(t)}H${f(l + r)}a${f(r)} ${f(r)} 0 0 0 ${f(-r)} ${f(r)}V${f(b - r)}a${f(r)} ${f(r)} 0 0 0 ${f(r)} ${f(r)}H${f(cx)}`, t: 0.15 + k * 0.05, g: 3 })
    out.push({ d: `M${f(cx)} ${f(t)}H${f(rr - r)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)}V${f(b - r)}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(r)}H${f(cx)}`, t: 0.15 + k * 0.05, g: 4 })
  })
  // Logo, struck with a compass; the nav.
  out.push({ d: ring(mx + 8, 67, 8), t: 0.3 })
  out.push({ d: `M${mx + 8} 55V79M${mx - 4} 67H${mx + 20}`, t: 0.3, faint: true })
  for (const x of [232, 258, 284]) out.push({ d: `M${x} 67H${x + 18}`, t: 0.3 })
  // The image placeholder: a frame and its cross.
  ;[0, 1.4].forEach((o) => out.push({ d: rect(mx - o, 106 - o, MX + o, 198 + o, 4), t: 0.6 }))
  out.push({ d: `M${mx} 106L${MX} 198M${MX} 106L${mx} 198`, t: 0.65, faint: true })

  // Dimensions: the sheet's width above, the image's height beside.
  out.push({ d: `M${L} 26H${R}M${L} 20V32M${R} 20V32`, t: 0.85 })
  out.push({ d: `M352 106V198M346 106H358M346 198H358`, t: 0.85 })
  // The button's corner set out with a compass: centre, radius, the full swing.
  const by = 316
  const br = 13
  out.push({ d: ring(mx + br, by, br), t: 0.85, faint: true })
  out.push({ d: `M${mx + br - 4} ${by}H${mx + br + 4}M${mx + br} ${by - 4}V${by + 4}M${mx + br} ${by}L${f(mx + br - br / Math.SQRT2)} ${f(by - br / Math.SQRT2)}`, t: 0.9 })
  // The button: the accent, which unrolls into the bridge's deck.
  out.push({ d: rect(mx, by - br, mx + 92, by + br, br), accent: true })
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
