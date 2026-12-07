// "Find the frequency": particles settle onto one shape per mode, like sand on a Chladni plate.
// Mode 1 is a true Chladni field (particles descend to its nodal lines).
// The other modes are drawn shapes; each particle gets an evenly spaced target along them.
export type Mode =
  | { kind: 'noise' }
  | { kind: 'field'; f: (x: number, y: number) => number }
  | { kind: 'targets'; tx: Float32Array; ty: Float32Array }

export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export const LINE_Y = 0.62
// Scroll positions (0–1) where each mode locks in. Mode 0 is pure noise.
export const STOPS = [0.17, 0.35, 0.53, 0.71, 0.9]

export function tuningAt(
  p: number,
  stops: number[] = STOPS,
  lock = 0.03,
  release = 0.085,
): { mode: number; detune: number } {
  if (p < stops[0] - 0.09) return { mode: 0, detune: 1 }
  let k = 0
  for (let i = 1; i < stops.length; i++) {
    if (Math.abs(p - stops[i]) < Math.abs(p - stops[k])) k = i
  }
  const last = k === stops.length - 1 && p > stops[k]
  const dist = last ? 0 : Math.abs(p - stops[k])
  return { mode: k + 1, detune: smoothstep(lock, release, dist) }
}

type Seg = [number, number, number, number]

// Spread n points evenly by arc length across all segments, with a hair of sand-like scatter.
function sample(segs: Seg[], n: number) {
  const lens = segs.map(([x0, y0, x1, y1]) => Math.hypot(x1 - x0, y1 - y0))
  const total = lens.reduce((a, b) => a + b, 0)
  const tx = new Float32Array(n)
  const ty = new Float32Array(n)
  let si = 0
  let acc = 0
  for (let k = 0; k < n; k++) {
    const l = ((k + 0.5 + (Math.random() - 0.5) * 0.9) / n) * total
    while (si < segs.length - 1 && l > acc + lens[si]) acc += lens[si++]
    const [x0, y0, x1, y1] = segs[si]
    const t = Math.min(1, Math.max(0, (l - acc) / (lens[si] || 1)))
    tx[k] = x0 + (x1 - x0) * t + (Math.random() - 0.5) * 1.2
    ty[k] = y0 + (y1 - y0) * t + (Math.random() - 0.5) * 1.2
  }
  // Shuffle so particles fly in from everywhere rather than sweeping in order.
  for (let k = n - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1))
    ;[tx[k], tx[j]] = [tx[j], tx[k]]
    ;[ty[k], ty[j]] = [ty[j], ty[k]]
  }
  return { kind: 'targets' as const, tx, ty }
}

function arc(cx: number, cy: number, r: number, a0: number, a1: number, steps = 64): Seg[] {
  const out: Seg[] = []
  for (let i = 0; i < steps; i++) {
    const t0 = a0 + ((a1 - a0) * i) / steps
    const t1 = a0 + ((a1 - a0) * (i + 1)) / steps
    out.push([cx + Math.cos(t0) * r, cy + Math.sin(t0) * r, cx + Math.cos(t1) * r, cy + Math.sin(t1) * r])
  }
  return out
}

// A true Chladni mode on a square plate covering the viewport; returns distance to the nodal lines.
export function chladniField(W: number, H: number) {
  const s = Math.max(W, H)
  const ox = (W - s) / 2
  const oy = (H - s) / 2
  const cn = 3
  const cm = 5
  const k = s / (Math.PI * (cn + cm))
  const chladni = (x: number, y: number) => {
    const u = ((x - ox) / s) * Math.PI
    const v = ((y - oy) / s) * Math.PI
    return Math.abs(Math.cos(cn * u) * Math.cos(cm * v) - Math.cos(cm * u) * Math.cos(cn * v)) * k
  }
  return chladni
}

export type Plate = { x0: number; x1: number; y0: number; y1: number }

// Plate = area (as fractions of the canvas) the drawn shapes live in.
// Default: right side on desktop, above the text on mobile.
export function buildModes(W: number, H: number, n: number, plate?: Plate): Mode[] {
  const chladni = chladniField(W, H)
  const compact = W < 768
  const pl = plate ?? (compact ? { x0: 0.08, x1: 0.92, y0: 0.14, y1: 0.6 } : { x0: 0.44, x1: 0.95, y0: 0.14, y1: 0.86 })
  const bx0 = W * pl.x0
  const bx1 = W * pl.x1
  const by0 = H * pl.y0
  const by1 = H * pl.y1
  const bw = bx1 - bx0
  const bh = by1 - by0

  // 2. Build ladders: three ladders, each taller than the last.
  const ladders: Seg[] = []
  const railW = Math.max(28, bw * 0.07)
  const gap = Math.max(18, bh * 0.055)
  for (const [cx, h] of [
    [0.18, 0.45],
    [0.5, 0.7],
    [0.82, 0.95],
  ]) {
    const x0 = bx0 + bw * cx - railW / 2
    const x1 = x0 + railW
    const top = by1 - bh * h
    ladders.push([x0, top, x0, by1], [x1, top, x1, by1])
    for (let y = top; y <= by1 + 0.1; y += gap) ladders.push([x0, y, x1, y])
  }

  // 3. Drive quality: a measured precision grid with an inscribed circle.
  const cell = Math.min(bw, bh) / 8
  const gcx = bx0 + bw / 2
  const gcy = by0 + bh / 2
  const grid: Seg[] = []
  for (let i = 0; i <= 8; i++) {
    const o = -cell * 4 + i * cell
    grid.push([gcx + o, gcy - cell * 4, gcx + o, gcy + cell * 4], [gcx - cell * 4, gcy + o, gcx + cell * 4, gcy + o])
  }
  grid.push(...arc(gcx, gcy, cell * 3, 0, Math.PI * 2, 96))

  // 4. Build bridges: a deck spanning a gap, an arch and its hangers.
  const deckY = by0 + bh * 0.78
  const ax0 = bx0 + bw * 0.12
  const ax1 = bx1 - bw * 0.12
  const half = (ax1 - ax0) / 2
  const mid = ax0 + half
  const sag = Math.min(bh * 0.55, half * 0.6)
  const R = (half * half + sag * sag) / (2 * sag)
  const acy = deckY - sag + R
  const aStart = Math.atan2(deckY - acy, ax0 - mid)
  const aEnd = Math.atan2(deckY - acy, ax1 - mid)
  const bridge: Seg[] = [
    [bx0, deckY, bx1, deckY],
    [ax0, deckY, ax0, by1],
    [ax1, deckY, ax1, by1],
    ...arc(mid, acy, R, aStart, aEnd + Math.PI * 2 * (aEnd < aStart ? 1 : 0)),
  ]
  const hangers = 13
  for (let i = 1; i < hangers; i++) {
    const hx = ax0 + ((ax1 - ax0) * i) / hangers
    const archY = acy - Math.sqrt(Math.max(0, R * R - (hx - mid) ** 2))
    bridge.push([hx, archY, hx, deckY])
  }

  // 5. One clear line.
  const line: Seg[] = [[W * 0.06, H * LINE_Y, W * 0.94, H * LINE_Y]]

  return [
    { kind: 'noise' },
    { kind: 'field', f: chladni },
    sample(ladders, n),
    sample(grid, n),
    sample(bridge, n),
    sample(line, n),
  ]
}

// Landing hero: noise → Chladni → one line (at lineY, as a fraction of height).
export function buildHeroModes(W: number, H: number, n: number, lineY: number): Mode[] {
  const x0 = W * 0.06
  return [
    { kind: 'noise' },
    { kind: 'field', f: chladniField(W, H) },
    sample([[x0, H * lineY, W - x0, H * lineY]], n),
  ]
}
