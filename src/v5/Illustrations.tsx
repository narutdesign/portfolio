import { useId, type CSSProperties, type ReactNode } from 'react'

/**
 * Hand-authored ink-line engravings. Every stroke uses pathLength=1 so the
 * `.v5-draw` CSS can draw it with a 0→1 dash offset; `--d` staggers strokes.
 */

const INK = 'currentColor'
const SPOT = 'var(--spot-bright)'

const d = (delay: number, dur?: number) =>
  ({ '--d': delay, ...(dur ? { '--dur': `${dur}ms` } : {}) }) as CSSProperties

const common = {
  fill: 'none',
  stroke: INK,
  strokeWidth: 1.1,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  vectorEffect: 'non-scaling-stroke' as const,
  pathLength: 1,
}

function Svg({ children, label, viewBox = '0 0 240 240', className }: { children: ReactNode; label: string; viewBox?: string; className?: string }) {
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMinYMid slice" role="img" aria-label={label} className={`v5-draw ${className ?? ''}`}>
      {children}
    </svg>
  )
}

const fmt = (n: number) => n.toFixed(1)

/* ───────── Opening ornament: tangled strands resolving into one true line ───────── */

function strand(R: number, w: number, phase: number, off: number, T: number, end: number) {
  const pts: string[] = []
  for (let t = 24; t <= end; t += 2) {
    const k = t < T ? (1 - t / T) ** 2 : 0
    const r = R * k
    const th = t * w + phase
    const x = t - r * Math.sin(th)
    const y = 70 - r * Math.cos(th) + off * k
    pts.push(`${pts.length ? 'L' : 'M'}${fmt(x)} ${fmt(y)}`)
  }
  return pts.join('')
}

export function OpeningOrnament({ className }: { className?: string }) {
  const T = 460
  return (
    <Svg viewBox="0 0 1200 140" label="Tangled lines resolving into a single straight rule" className={className}>
      <path {...common} d={strand(36, 0.08, 0, -14, T, 1200)} style={d(500, 3400)} />
      <path {...common} d={strand(26, 0.105, 2, 18, T, T + 6)} style={d(650, 2600)} opacity={0.6} />
      <path {...common} d={strand(20, 0.066, 4.2, -4, T, T + 6)} style={d(800, 2600)} opacity={0.4} />
      <circle className="v5-fill" cx={T} cy={70} r={3.2} fill={SPOT} style={d(2600)} />
    </Svg>
  )
}

/* ───────── I. Drive clarity — tangled lines pass a lens and leave parallel ───────── */

function tangle(target: number, a: number, f: number, p: number, b: number, f2: number, p2: number) {
  const pts: string[] = []
  const x0 = 14
  const x1 = 126
  for (let x = x0; x <= x1; x += 1.5) {
    const u = (x - x0) / (x1 - x0)
    const k = (1 - u) ** 1.6
    const y = target + k * (a * Math.sin(f * x + p) + b * Math.sin(f2 * x + p2))
    pts.push(`${pts.length ? 'L' : 'M'}${fmt(x)} ${fmt(y)}`)
  }
  pts.push(`L226 ${target}`)
  return pts.join('')
}

export function ClarityArt() {
  const lines: [number, number, number, number, number, number, number][] = [
    [96, 34, 0.09, 0.4, 16, 0.21, 2],
    [108, 28, 0.12, 2.6, 20, 0.05, 1],
    [120, 40, 0.07, 4.1, 12, 0.26, 0.3],
    [132, 30, 0.1, 1.2, 22, 0.17, 3.4],
    [144, 36, 0.06, 5.3, 14, 0.23, 2.2],
  ]
  return (
    <Svg label="Tangled lines pass through a lens and emerge parallel">
      {lines.map((l, i) => (
        <path key={i} {...common} d={tangle(...l)} style={d(i * 120, 2600)} />
      ))}
      <path {...common} stroke={SPOT} strokeWidth={1.4} d="M128 60 Q160 120 128 180 Q96 120 128 60Z" style={d(200, 1800)} />
    </Svg>
  )
}

/* ───────── II. Build ladders — three ladders, each reaching higher ───────── */

function Ladder({ x, h, delay, accent }: { x: number; h: number; delay: number; accent?: boolean }) {
  const base = 212
  const top = base - h
  const w = 26
  const rungs: number[] = []
  for (let y = base - 16; y > top + 6; y -= 17) rungs.push(y)
  return (
    <g>
      <line {...common} x1={x} y1={base} x2={x} y2={top} style={d(delay, 1400)} />
      <line {...common} x1={x + w} y1={base} x2={x + w} y2={top} style={d(delay + 80, 1400)} />
      {rungs.map((y, i) => (
        <line
          key={y}
          {...common}
          x1={x}
          x2={x + w}
          y1={y}
          y2={y}
          stroke={accent && i === rungs.length - 1 ? SPOT : INK}
          strokeWidth={accent && i === rungs.length - 1 ? 1.6 : 1.1}
          style={d(delay + 500 + i * 110, 600)}
        />
      ))}
    </g>
  )
}

export function LaddersArt() {
  return (
    <Svg label="Three ladders, each rising higher than the last">
      <line {...common} x1={14} y1={212} x2={226} y2={212} style={d(0, 1600)} />
      <Ladder x={36} h={74} delay={200} />
      <Ladder x={106} h={128} delay={450} />
      <Ladder x={176} h={192} delay={700} accent />
    </Svg>
  )
}

/* ───────── III. Drive quality — a printer's registration mark coming into register ───────── */

export function QualityArt() {
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2
    const long = i % 12 === 0
    const r1 = 78
    const r2 = long ? 94 : i % 4 === 0 ? 86 : 82
    return { x1: 120 + r1 * Math.cos(a), y1: 120 + r1 * Math.sin(a), x2: 120 + r2 * Math.cos(a), y2: 120 + r2 * Math.sin(a) }
  })
  return (
    <Svg label="A registration mark with a vermilion ring settling into perfect alignment">
      <circle {...common} cx={120} cy={120} r={72} style={d(0, 2000)} />
      <line {...common} x1={120} y1={14} x2={120} y2={226} style={d(300, 1400)} />
      <line {...common} x1={14} y1={120} x2={226} y2={120} style={d(400, 1400)} />
      <circle {...common} cx={120} cy={120} r={40} style={d(500, 1600)} />
      {ticks.map((t, i) => (
        <line key={i} {...common} {...t} strokeWidth={0.9} style={d(900 + i * 18, 300)} />
      ))}
      <g className="v5-register">
        <circle {...common} cx={120} cy={120} r={40} stroke={SPOT} strokeWidth={1.4} style={d(800, 1600)} />
        <circle className="v5-fill" cx={120} cy={120} r={3} fill={SPOT} style={d(1800)} />
      </g>
    </Svg>
  )
}

/* ───────── IV. Build bridges — an arch joining two separate banks ───────── */

export function BridgesArt() {
  const id = useId().replace(/:/g, '')
  const arch = (t: number) => 200 - 256 * t * (1 - t)
  const hangers = Array.from({ length: 8 }, (_, i) => {
    const x = 66 + 12 * (i + 1) + (i >= 4 ? 12 : 0)
    return { x, y: arch((x - 66) / 108) }
  }).filter((h) => h.y - 124 > 4)
  const hatches = Array.from({ length: 14 }, (_, i) => i * 9)
  return (
    <Svg label="An arch bridge joining two separate banks">
      <defs>
        <clipPath id={`${id}l`}>
          <rect x={14} y={124} width={52} height={90} />
        </clipPath>
        <clipPath id={`${id}r`}>
          <rect x={174} y={124} width={52} height={90} />
        </clipPath>
      </defs>
      <path {...common} d="M14 124 H66 V214" style={d(0, 1200)} />
      <path {...common} d="M226 124 H174 V214" style={d(0, 1200)} />
      <g clipPath={`url(#${id}l)`} opacity={0.45}>
        {hatches.map((o, i) => (
          <line key={o} {...common} strokeWidth={0.8} x1={14 + o - 60} y1={214} x2={14 + o + 30} y2={124} style={d(300 + i * 40, 700)} />
        ))}
      </g>
      <g clipPath={`url(#${id}r)`} opacity={0.45}>
        {hatches.map((o, i) => (
          <line key={o} {...common} strokeWidth={0.8} x1={174 + o - 60} y1={214} x2={174 + o + 30} y2={124} style={d(300 + i * 40, 700)} />
        ))}
      </g>
      <path {...common} d="M66 200 Q120 72 174 200" style={d(800, 1800)} />
      {hangers.map((h, i) => (
        <line key={h.x} {...common} strokeWidth={0.9} x1={h.x} y1={124} x2={h.x} y2={h.y} style={d(1500 + i * 70, 500)} />
      ))}
      <line {...common} stroke={SPOT} strokeWidth={1.6} x1={66} y1={124} x2={174} y2={124} style={d(1300, 1400)} />
      <line {...common} strokeWidth={0.8} x1={84} y1={218} x2={156} y2={218} style={d(1900, 900)} opacity={0.5} />
      <line {...common} strokeWidth={0.8} x1={100} y1={226} x2={140} y2={226} style={d(2000, 900)} opacity={0.35} />
    </Svg>
  )
}
