import { useEffect, useRef, type CSSProperties, type RefObject } from 'react'
import { bridgesLines, clarityLines, laddersLines, qualityLines, type Line } from './Illustrations'
import { reducedMotion } from './hooks'

const PLATES = [
  { lines: clarityLines(), name: 'clarity' },
  { lines: laddersLines(), name: 'ladders' },
  { lines: qualityLines(), name: 'quality' },
  { lines: bridgesLines(), name: 'bridges' },
]
const [CLARITY, LADDERS, QUALITY] = PLATES.map((p) => p.lines)

/** Clarity's strings gather into the ground and the first ladder; the tallest ladder's rungs slide onto the page's rows. */
const FIRST_LADDER = LADDERS.flatMap((l, i) => (l.g === -1 || l.g === 0 ? [i] : []))
const GROWING = LADDERS.flatMap((l, i) => (l.g === 1 || l.g === 2 ? [i] : []))
const LAST_LADDER = LADDERS.flatMap((l, i) => (l.g === 2 ? [i] : []))
const MORPHS = Math.max(CLARITY.length, LAST_LADDER.length)

const nums = (d: string) => (d.match(/[\d.]+/g) ?? []).map(Number)
/** The page's rows, top to bottom. */
const ROWS = QUALITY.flatMap((l, i) => (l.g === 1 ? [i] : [])).sort((a, b) => nums(QUALITY[a].d)[1] - nums(QUALITY[b].d)[1])
/** The sheet's left and right halves, innermost pass first. */
const SIDES = [3, 4].map((g) => QUALITY.flatMap((l, i) => (l.g === g ? [i] : [])))
/** Each line of the last ladder and the line it slides onto: rungs keep their order down the page, rails bend into the sheet's sides. */
const RAILS = [0, 1].map((s) =>
  LAST_LADDER.filter((li) => {
    const [x0, , x1] = nums(LADDERS[li].d)
    return x0 === x1 && (x0 < 306) === (s === 0)
  }).sort((a, b) => (nums(LADDERS[a].d)[0] - nums(LADDERS[b].d)[0]) * (s === 0 ? -1 : 1)),
)
const SETTLE = LAST_LADDER.map((li) => {
  const [x0, y0, x1] = nums(LADDERS[li].d)
  if (x0 === x1) {
    const s = x0 < 306 ? 0 : 1
    return SIDES[s][Math.min(SIDES[s].length - 1, RAILS[s].indexOf(li))]
  }
  return ROWS[Math.round(((y0 - 58) / (318 - 58)) * (ROWS.length - 1))]
})
const SETTLED = new Set(SETTLE)
const DRAWN = QUALITY.flatMap((_, i) => (SETTLED.has(i) ? [] : [i]))

/** The page's button unrolls into the bridges' deck (4→396 at y 280). */
const QUALITY_EDGE = QUALITY.findIndex((l) => l.accent)
const BRIDGES_DECK = PLATES[3].lines.length - 1

const clamp = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x)
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
const span = (x: number, a: number, b: number) => ease((x - a) / (b - a))
/** Line i of n starts when x passes i/n; w is how much neighbouring lines overlap. */
const stagger = (x: number, at: number, w: number) => ease((x * (1 + w) - at) / w)
const tone = (l: Line, i: number, n: number) => l.t ?? i / Math.max(1, n - 1)

type Pt = [number, number]
const SAMPLES = 96
function sample(p: SVGPathElement): Pt[] {
  const len = p.getTotalLength()
  return Array.from({ length: SAMPLES + 1 }, (_, j) => {
    const q = p.getPointAtLength((len * j) / SAMPLES)
    return [q.x, q.y]
  })
}
/** Gaussian smoothing along a sequence, edges held; spreads tight corners into soft arcs. */
function soften<T extends number[]>(v: T[], sigma: number): T[] {
  if (sigma < 0.5) return v
  const r = Math.ceil(sigma * 2.5)
  const w = Array.from({ length: 2 * r + 1 }, (_, k) => Math.exp(-((k - r) ** 2) / (2 * sigma * sigma)))
  const sum = w.reduce((a, b) => a + b, 0)
  const n = v.length - 1
  // Past either end, the line carries on straight (point reflection), so ends stay put.
  const at = (i: number, c: number) =>
    i < 0 ? 2 * v[0][c] - v[Math.min(n, -i)][c] : i > n ? 2 * v[n][c] - v[Math.max(0, 2 * n - i)][c] : v[i][c]
  return v.map((_, i) => v[i].map((_, c) => w.reduce((acc, wk, k) => acc + wk * at(i + k - r, c), 0) / sum) as T)
}
const toD = (pts: Pt[]) => pts.map(([x, y], j) => `${j ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('')

/**
 * One continuous drawing, scrubbed by scroll: loose strings flow from the left into a clear line;
 * those strings gather into the first ladder and taller ladders grow beside it; the tallest slides
 * into the rows of a drafted page; the page's button unrolls into the bridge's deck.
 */
export default function Plates({ steps, visible }: { steps: RefObject<(HTMLElement | null)[]>; visible: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const seen = useRef(false)
  if (visible) seen.current = true

  useEffect(() => {
    const el = root.current
    if (!el) return
    const plates = [...el.querySelectorAll<HTMLElement>('.v8-plates > .v8-ill')].slice(0, PLATES.length)
    const paths = plates.map((p) => [...p.querySelectorAll<SVGPathElement>('.v8-lines path')])
    const link = el.querySelector<SVGPathElement>('.v8-link')!
    const morphs = [...el.querySelectorAll<SVGPathElement>('.v8-morph')]
    const still = reducedMotion()

    // Clarity: where each string reaches the pivot, as a share of its length, and how late it sets off.
    // Strings that start further right wait for the flow to reach them.
    const pivot = paths[0].map((p) => {
      const len = p.getTotalLength()
      let lo = 0
      let hi = len
      for (let k = 0; k < 24; k++) {
        const m = (lo + hi) / 2
        if (p.getPointAtLength(m).x < 205.5) lo = m
        else hi = m
      }
      return hi / len
    })
    const starts = CLARITY.map((l) => parseFloat(l.d.slice(1)))
    const x0 = Math.min(...starts)
    const x1 = Math.max(...starts)
    const delay = starts.map((x) => ((x - x0) / (x1 - x0 || 1)) * 0.45)

    const near = (a: Pt[], b: Pt[]) => {
      const d = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1])
      return d(a[0], b[0]) + d(a[SAMPLES], b[SAMPLES]) <= d(a[0], b[SAMPLES]) + d(a[SAMPLES], b[0]) ? b : [...b].reverse()
    }
    // Clarity → first ladder: the strings keep their order down the fan, so neighbours land together
    // on the same line, top lines on the top rungs, the lowest on the ground; none cross on the way.
    const meanY = (pts: Pt[]) => pts.reduce((s, p) => s + p[1], 0) / pts.length
    const meanX = (pts: Pt[]) => pts.reduce((s, p) => s + p[0], 0) / pts.length
    const firstPts = new Map(FIRST_LADDER.map((i) => [i, sample(paths[1][i])]))
    const firstOrder = [...FIRST_LADDER].sort(
      (a, b) => meanY(firstPts.get(a)!) - meanY(firstPts.get(b)!) || meanX(firstPts.get(a)!) - meanX(firstPts.get(b)!),
    )
    const gather = CLARITY.map((l, j) => {
      const to = firstOrder[Math.floor((j * firstOrder.length) / CLARITY.length)]
      const y = 148 + (j / (CLARITY.length - 1)) * 104
      // The clear state between: the tangle combed out into straight, parallel lines.
      const comb = Array.from({ length: SAMPLES + 1 }, (_, q) => [40 + (320 * q) / SAMPLES, y] as Pt)
      return {
        from: sample(paths[0][j]),
        comb,
        to: near(comb, firstPts.get(to)!),
        t: [tone(l, j, CLARITY.length), tone(LADDERS[to], to, LADDERS.length)],
      }
    })
    // Last ladder → page: each rung slides onto a row, each rail onto a margin.
    const settle = LAST_LADDER.map((li, j) => ({
      from: sample(paths[1][li]),
      // Each line bends the short way round, so its ends never cross over.
      to: near(sample(paths[1][li]), sample(paths[2][SETTLE[j]])),
      t: [tone(LADDERS[li], li, LADDERS.length), tone(QUALITY[SETTLE[j]], SETTLE[j], QUALITY.length)],
    }))
    // Page → bridge: the button's outline unwinds. Its turning is relaxed to nothing while it
    // stretches to the deck's length, so it opens like a loop of string pulled straight.
    // Walk the outline anticlockwise from its bottom-left, so it curls up towards the deck as it opens.
    const loop = sample(paths[2][QUALITY_EDGE]).slice(0, SAMPLES).reverse()
    const [bx, by] = [Math.min(...loop.map((p) => p[0])) + 13, Math.max(...loop.map((p) => p[1]))]
    const k0 = loop.reduce((m, p, k) => (Math.hypot(p[0] - bx, p[1] - by) < Math.hypot(loop[m][0] - bx, loop[m][1] - by) ? k : m), 0)
    const edge = [...loop.slice(k0), ...loop.slice(0, k0 + 1)]
    const segs = edge.slice(1).map(([x, y], k) => {
      const [px, py] = edge[k]
      return { len: Math.hypot(x - px, y - py), a: Math.atan2(y - py, x - px) }
    })
    for (let k = 1; k < segs.length; k++) {
      while (segs[k].a - segs[k - 1].a > Math.PI) segs[k].a -= 2 * Math.PI
      while (segs[k].a - segs[k - 1].a < -Math.PI) segs[k].a += 2 * Math.PI
    }
    // The same turning spread evenly along the loop, so it opens as one soft arc rather than at its corners.
    const softA = soften(segs.map((g) => [g.a - segs[0].a]), SAMPLES / 7).map(([a]) => a)
    const mid = edge.reduce<Pt>((m, p) => [m[0] + p[0] / edge.length, m[1] + p[1] / edge.length], [0, 0])
    // Shape first, then place it: its centre glides from the button to the middle of the deck.
    const unwind = (e: number) => {
      const out: Pt[] = [[0, 0]]
      const k = ease(e * 4)
      segs.forEach(({ len, a }, j) => {
        const l = len + (392 / SAMPLES - len) * e
        const h = (a - segs[0].a + (softA[j] - a + segs[0].a) * k) * (1 - e)
        const [x, y] = out[out.length - 1]
        out.push([x + Math.cos(h) * l, y + Math.sin(h) * l])
      })
      const c = out.reduce<Pt>((m, p) => [m[0] + p[0] / out.length, m[1] + p[1] / out.length], [0, 0])
      const [tx, ty] = [mid[0] + (200 - mid[0]) * e - c[0], mid[1] + (280 - mid[1]) * e - c[1]]
      return out.map(([x, y]) => [x + tx, y + ty] as Pt)
    }

    const target = () => {
      const mid = window.innerHeight * 0.55
      const c = (steps.current ?? []).map((s) => {
        const r = s?.getBoundingClientRect()
        return r ? r.top + r.height / 2 : 0
      })
      const gap = c[1] - c[0] || 1
      if (mid <= c[0]) return Math.max(-1, (mid - c[0]) / gap)
      for (let i = 0; i < c.length - 1; i++) if (mid < c[i + 1]) return i + (mid - c[i]) / (c[i + 1] - c[i])
      return c.length - 1
    }

    const set = (p: SVGPathElement, inn: number, out = 0) => {
      const len = Math.max(0, inn - out)
      p.style.strokeDasharray = `${len.toFixed(4)} 2`
      p.style.strokeDashoffset = (-out).toFixed(4)
      return len > 0
    }

    const draw = (pos: number) => {
      const at = Math.round(Math.min(3, Math.max(0, pos)))
      const on = (k: number) => +(still && at === k && pos > -0.5)
      // Clarity draws as the stage arrives; the joins sit between the ideas, with a hold on each.
      const C = span(pos, -0.6, 0.15)
      const A = still ? 0 : span(pos, 0.3, 0.85)
      const G = span(pos, 0.7, 1.12)
      const L = span(pos, 1.18, 1.55)
      const B = still ? 0 : span(pos, 1.22, 1.9)
      const Q = span(pos, 1.7, 2.05)
      const E = span(pos, 2.12, 2.62)
      const U = still ? +(pos > 2.5) : span(pos, 2.15, 2.85)
      const R = span(pos, 2.2, 2.88)
      const shown = [false, false, false, false]

      // Clarity: a flow moves left to right through the tangle, every string arrives at the pivot
      // together, then the bundle opens out to the right as one.
      const inflow = C / 0.62
      const outflow = span(C, 0.62, 1)
      paths[0].forEach((p, i) => {
        let inn: number
        if (still) inn = on(0)
        else if (A > 0) inn = 0
        else {
          const k = pivot[i]
          const reach = ease((inflow - delay[i]) / (1 - delay[i]))
          inn = outflow > 0 ? k + (1 - k) * outflow : k * reach
        }
        shown[0] = set(p, inn) || shown[0]
      })
      plates[0].classList.toggle('is-in', still ? !!on(0) : C >= 1 && A <= 0)

      // Ladders: the gathered strings become the first; the others climb from the ground up.
      paths[1].forEach((p, i) => {
        const g = LADDERS[i].g
        let inn: number
        if (still) inn = on(1)
        else if (g === -1 || g === 0) inn = A >= 1 ? 1 : 0
        else inn = g === 2 && B > 0 ? 0 : stagger(G, GROWING.indexOf(i) / GROWING.length, 0.35)
        const out = still || g === 2 ? 0 : stagger(L, FIRST_LADDER.concat(GROWING).indexOf(i) / LADDERS.length, 0.4)
        shown[1] = set(p, inn, out) || shown[1]
      })
      plates[1].classList.toggle('is-in', still ? !!on(1) : A >= 1 && G >= 1 && L <= 0)

      // Quality: the lines the ladder lands on appear as it lands; the rest draw in around them.
      paths[2].forEach((p, i) => {
        let inn = still ? on(2) : SETTLED.has(i) ? (B >= 1 ? 1 : 0) : stagger(Q, DRAWN.indexOf(i) / DRAWN.length, 0.4)
        let out = still ? 0 : stagger(E, i / paths[2].length, 0.4)
        // The button is carried away by the unrolling line rather than erased.
        if (i === QUALITY_EDGE) {
          inn = U > 0 ? 0 : inn
          out = 0
        }
        shown[2] = set(p, inn, out) || shown[2]
      })
      plates[2].classList.toggle('is-in', still ? !!on(2) : B >= 1 && Q >= 1 && E <= 0)

      const nb = paths[3].length
      paths[3].forEach((p, i) => {
        const inn = i === BRIDGES_DECK ? 0 : still ? on(3) : stagger(R, i / nb, 0.4)
        shown[3] = set(p, inn) || shown[3]
      })
      plates[3].classList.toggle('is-in', still ? !!on(3) : R >= 1)
      plates.forEach((p, k) => (p.style.visibility = shown[k] ? '' : 'hidden'))

      link.style.visibility = U > 0 ? '' : 'hidden'
      if (U > 0)
        link.setAttribute('d', toD(unwind(ease(U))))

      // The joins between drawings.
      morphs.forEach((m, j) => {
        let d = ''
        let t = 0
        let fade = 0
        if (A > 0 && A < 1) {
          const s = gather[j]
          const u = clamp(A * 1.3 - 0.3 * (j / gather.length))
          // First the tangle combs straight, then the straight lines fold onto the ladder. Each step is
          // softened most mid-way, so lines relax and bow rather than snap.
          const u1 = clamp(u / 0.5)
          const u2 = clamp((u - 0.5) / 0.5)
          const e1 = ease(u1)
          d = toD(
            soften(
              s.from.map(([x, y], q) => {
                const [cx, cy] = s.comb[q]
                const [mx, my] = [x + (cx - x) * e1, y + (cy - y) * e1]
                const e2 = ease(u2 * 1.15 - 0.15 * (q / SAMPLES))
                return [mx + (s.to[q][0] - mx) * e2, my + (s.to[q][1] - my) * e2] as Pt
              }),
              (Math.sin(Math.PI * u1) * 0.12 + Math.sin(Math.PI * u2) * 0.09) * SAMPLES,
            ),
          )
          t = s.t[0] + (s.t[1] - s.t[0]) * ease(u)
          fade = ease(u)
        } else if (B > 0 && B < 1 && j < settle.length) {
          const s = settle[j]
          const u = clamp(B * 1.3 - 0.3 * (j / settle.length))
          // The fold is softened most mid-way, so rails bow round rather than crease.
          d = toD(
            soften(
              s.from.map(([x, y], q) => {
                const e = ease(u * 1.08 - 0.08 * (q / SAMPLES))
                return [x + (s.to[q][0] - x) * e, y + (s.to[q][1] - y) * e] as Pt
              }),
              Math.sin(Math.PI * clamp(u)) * SAMPLES * 0.09,
            ),
          )
          t = s.t[0] + (s.t[1] - s.t[0]) * ease(u)
          fade = ease(u)
        }
        m.style.visibility = d ? '' : 'hidden'
        if (!d) return
        m.setAttribute('d', d)
        m.style.setProperty('--t', t.toFixed(3))
        // Several strings settle on each line, so they thin out as they land.
        m.style.opacity = (1 - 0.5 * fade).toFixed(3)
      })
    }

    let pos = -1
    let raf = 0
    const tick = () => {
      const goal = seen.current ? target() : -1
      pos = still ? goal : pos + (goal - pos) * 0.08
      if (Math.abs(goal - pos) < 0.0005) pos = goal
      draw(pos)
      raf = pos === goal ? 0 : requestAnimationFrame(tick)
    }
    draw(pos)
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [steps])

  // Wake the loop when the stage first comes into view.
  useEffect(() => {
    if (visible) window.dispatchEvent(new Event('scroll'))
  }, [visible])

  return (
    <div ref={root} className="v8-plates">
      {PLATES.map(({ lines, name }) => (
        <div key={name} aria-hidden className={`v8-ill v8-${name}`}>
          <svg viewBox="0 0 400 400" className="v8-strings" preserveAspectRatio="xMidYMid meet">
            <g className="v8-ghost">
              {lines.map((l, i) => (
                <path key={i} d={l.d} />
              ))}
            </g>
            <g className="v8-lines">
              {lines.map((l, i) => (
                <path
                  key={i}
                  d={l.d}
                  pathLength={1}
                  className={l.accent ? 'is-accent' : l.faint ? 'is-faint' : undefined}
                  style={{ '--i': i, '--t': tone(l, i, lines.length).toFixed(3) } as CSSProperties}
                />
              ))}
            </g>
          </svg>
        </div>
      ))}
      <div aria-hidden className="v8-ill">
        <svg viewBox="0 0 400 400" className="v8-strings" preserveAspectRatio="xMidYMid meet">
          <g className="v8-lines">
            {Array.from({ length: MORPHS }, (_, j) => (
              <path key={j} className="v8-morph" style={{ visibility: 'hidden' }} />
            ))}
            <path className="v8-link is-accent" style={{ visibility: 'hidden' }} />
          </g>
        </svg>
      </div>
    </div>
  )
}
