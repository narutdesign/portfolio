/*
 * Crops for the Work images. Each project gets one frame, a single shape that fills the
 * image area. Every shape is sampled at the same angles from its centre, so the frame can
 * morph from one project's shape into the next with a plain clip-path transition.
 */

/** A rounded rectangle, sized as fractions of the frame, tilted by `rot` degrees. */
type Rect = {
  cx: number
  cy: number
  w: number
  h: number
  r: number
  rot: number
  radii?: [tl: number, tr: number, br: number, bl: number]
  /** Rounded bites out of corners (0 tl, 1 tr, 2 br, 3 bl), as fractions of the frame. */
  bites?: [corner: 0 | 1 | 2 | 3, w: number, h: number][]
  /** Pinches the sides in at the middle (positive) or bows them out (negative). */
  waist?: number
}
/** A radial shape: a circle of radius R (fraction of the frame's short side) rippled by harmonics. */
type Radial = { cx: number; cy: number; R: number; waves: [n: number, amp: number, phase: number][]; sx?: number; sy?: number }
export type Shape = ({ kind: 'rect' } & Rect) | ({ kind: 'radial' } & Radial) | null

// Steps stay clear of the centre: an edge that runs through it can't be traced from it.
const N = 240
const SLOTS = 1

const rc = (radii: [number, number, number, number], extra: Pick<Rect, 'bites' | 'waist'> = {}): Shape => ({ kind: 'rect', cx: 0.5, cy: 0.5, w: 1, h: 1, r: 0, rot: 0, radii, ...extra })
const cookie = (lobes: number, amp: number, phase = 0): Shape => ({ kind: 'radial', cx: 0.5, cy: 0.5, R: 0.5, waves: [[lobes, amp, phase]] })
const blob = (waves: Radial['waves'], sx = 1, sy = 1): Shape => ({ kind: 'radial', cx: 0.5, cy: 0.5, R: 0.5, waves, sx, sy })

export type Fill = 'evenodd' | 'nonzero'

/*
 * Business: a family of soft blocks, after the Copilot mark. Each fills the frame and mixes the
 * same few moves: a corner that swings round, a rounded step bitten out of a corner, and sides
 * that pinch or bow a touch. Structured, but no two alike.
 */
const t = 0.05
const R = 0.42
export const BUSINESS: Shape[][] = [
  [rc([0.18, 0.18, 0.18, 0.18], { bites: [[1, 0.34, 0.3]] })], // step
  [rc([0.18, 0.18, 0.18, 0.18], { bites: [[0, 0.4, 0.14]] })], // folder tab
  [rc([0.18, R, 0.18, 0.18], { bites: [[3, 0.2, 0.38]] })], // pillar
  [rc([0.16, 0.16, 0.16, 0.16], { bites: [[0, 0.28, 0.28], [2, 0.28, 0.28]] })], // zig
  [rc([R, t, 0.3, R], { waist: -0.04 })], // bowed D
  [rc([0.3, t, 0.3, t], { bites: [[1, 0.26, 0.34]] })], // leaf on a step
]

/** Pleasure: one soft cookie or blob, like the shapes on a Pixel. */
export const PLEASURE: Shape[][] = [
  [cookie(7, 0.05)],
  [blob([[2, 0.06, 0.6], [3, 0.035, 1.4]])],
  [cookie(4, 0.07, Math.PI / 4)],
  [cookie(9, 0.035, 0.2)],
]

const rad = (deg: number) => (deg * Math.PI) / 180

/** Distance from a rounded box's edge: negative inside. */
function boxSd(x: number, y: number, hw: number, hh: number, r: number) {
  const qx = Math.abs(x) - hw + r
  const qy = Math.abs(y) - hh + r
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
}

/** Smooth maximum, so a bite's edges round off where they meet the block. */
function smax(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.max(a, b) + (h * h * k) / 4
}

function rectSd(shape: Rect, x: number, y: number, hw: number, hh: number, r: number, W: number, H: number, S: number) {
  const wx = shape.waist ? x * (1 + shape.waist * (1 - Math.min((y / hh) ** 2, 1))) : x
  let d = boxSd(wx, y, hw, hh, r)
  for (const [c, bw, bh] of shape.bites ?? []) {
    const px = c === 1 || c === 2 ? hw : -hw
    const py = c >= 2 ? hh : -hh
    d = smax(d, -boxSd(x - px, y - py, bw * W, bh * H, Math.min(0.07 * S, bw * W, bh * H)), 0.1 * S)
  }
  return d
}

function points(shape: Shape, W: number, H: number): [number, number][] {
  const S = Math.min(W, H)
  const out: [number, number][] = []
  if (!shape) {
    // An empty slot rests as a point, so it can grow out of nothing.
    for (let i = 0; i < N; i++) out.push([W / 2, H / 2])
    return out
  }
  const cx = shape.cx * W
  const cy = shape.cy * H
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2 - Math.PI / 2
    const dx = Math.cos(t)
    const dy = Math.sin(t)
    let d: number
    if (shape.kind === 'rect') {
      // Walk the ray out to the tilted rounded box's edge.
      const a = -rad(shape.rot)
      const lx = dx * Math.cos(a) - dy * Math.sin(a)
      const ly = dx * Math.sin(a) + dy * Math.cos(a)
      const hw = (shape.w * W) / 2
      const hh = (shape.h * H) / 2
      const lim = Math.min(hw, hh)
      const rs = shape.radii ? shape.radii.map((v) => Math.min(v * S, lim)) : null
      const r0 = Math.min(shape.r * S, lim)
      let lo = 0
      let hi = Math.hypot(W, H)
      for (let k = 0; k < 22; k++) {
        const m = (lo + hi) / 2
        const r = rs ? rs[ly < 0 ? (lx < 0 ? 0 : 1) : lx < 0 ? 3 : 2] : r0
        if (rectSd(shape, lx * m, ly * m, hw, hh, r, W, H, S) < 0) lo = m
        else hi = m
      }
      d = lo
    } else {
      d = shape.R * S * (1 + shape.waves.reduce((s, [n, amp, ph]) => s + amp * Math.cos(n * t + ph), 0))
    }
    // On a wide, short frame the round shapes stretch a little so they still fill it.
    const sx = shape.kind === 'radial' ? (shape.sx ?? 1) * Math.min(Math.max(W / H, 1), 1.5) : 1
    const sy = shape.kind === 'radial' ? (shape.sy ?? 1) : 1
    out.push([cx + dx * d * sx, cy + dy * d * sy])
  }
  return out
}

/** The arrangement as a CSS clip-path, in pixels for a W×H frame. */
export function cropPath(shapes: Shape[], W: number, H: number, fill: Fill = 'evenodd') {
  const slots = Array.from({ length: SLOTS }, (_, k) => points(shapes[k] ?? null, W, H))
  // Shrink the whole arrangement about its centre if any edge would run past the frame.
  const all = slots.flat()
  const xs = all.map(([x]) => x)
  const ys = all.map(([, y]) => y)
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const mx = (x0 + x1) / 2
  const my = (y0 + y1) / 2
  const k = Math.min(1, W / (x1 - x0), H / (y1 - y0))
  const fit = ([x, y]: [number, number]) => [W / 2 + (x - mx) * k, H / 2 + (y - my) * k]
  const cx = x1 - x0 <= W ? (x: number) => x - Math.min(0, x0) - Math.max(0, x1 - W) : null
  const cy = y1 - y0 <= H ? (y: number) => y - Math.min(0, y0) - Math.max(0, y1 - H) : null
  const place = (pt: [number, number]) => (cx && cy ? [cx(pt[0]), cy(pt[1])] : fit(pt))
  // Then stretch it so it always reaches the frame's top and bottom.
  const placed = slots.map((p) => p.map(place))
  const py = placed.flat().map(([, y]) => y)
  const [t0, t1] = [Math.min(...py), Math.max(...py)]
  const sy = t1 > t0 ? H / (t1 - t0) : 1
  const d = placed
    .map((p) => `M${p.map(([x, y]) => [x, (y - t0) * sy].map((v) => v.toFixed(1)).join(' ')).join('L')}Z`)
    .join('')
  return `path(${fill}, '${d}')`
}
