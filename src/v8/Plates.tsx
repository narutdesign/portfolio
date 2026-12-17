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

/** Clarity's strings gather into the ground and the first ladder; the tallest ladder swirls into the target's rings. */
const FIRST_LADDER = LADDERS.flatMap((l, i) => (l.g === -1 || l.g === 0 ? [i] : []))
const GROWING = LADDERS.flatMap((l, i) => (l.g === 1 || l.g === 2 ? [i] : []))
const LAST_LADDER = LADDERS.flatMap((l, i) => (l.g === 2 ? [i] : []))
const RINGS = 18
const MORPHS = Math.max(CLARITY.length, LAST_LADDER.length)

/** Quality's inner ring (centre 200,200, r 22) uncoils into the bridges' deck (4→396 at y 280). */
const RING = 22
const DECK = { y: 280, len: 392 }
const QUALITY_RING = QUALITY.length - 2
const BRIDGES_DECK = PLATES[3].lines.length - 1

/** An arc of constant curvature, hanging from its midpoint: a full ring when k = 1/r, a straight line at k = 0. */
function uncoil(u: number) {
  const k = (1 - u) / RING
  const s = 2 * Math.PI * RING + (DECK.len - 2 * Math.PI * RING) * u
  const my = 200 + RING + (DECK.y - 200 - RING) * u
  let d = ''
  for (let j = 0; j <= 64; j++) {
    const a = s * (j / 64 - 0.5)
    const x = k ? Math.sin(k * a) / k : a
    const y = k ? -(1 - Math.cos(k * a)) / k : 0
    d += `${j ? 'L' : 'M'}${(200 + x).toFixed(2)} ${(my + y).toFixed(2)}`
  }
  return d
}

const clamp = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x)
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
const span = (x: number, a: number, b: number) => ease((x - a) / (b - a))
/** Line i of n starts when x passes i/n; w is how much neighbouring lines overlap. */
const stagger = (x: number, at: number, w: number) => ease((x * (1 + w) - at) / w)
const tone = (l: Line, i: number, n: number) => l.t ?? i / Math.max(1, n - 1)

type Pt = [number, number]
const SAMPLES = 56
function sample(p: SVGPathElement): Pt[] {
  const len = p.getTotalLength()
  return Array.from({ length: SAMPLES + 1 }, (_, j) => {
    const q = p.getPointAtLength((len * j) / SAMPLES)
    return [q.x, q.y]
  })
}
const toD = (pts: Pt[]) => pts.map(([x, y], j) => `${j ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('')

/** Angles around the target's centre, unwound so a line never jumps a full turn between neighbours. */
function polar(pts: Pt[]) {
  let prev = 0
  return pts.map(([x, y], j) => {
    let a = Math.atan2(y - 200, x - 200)
    if (j) a += Math.round((prev - a) / (2 * Math.PI)) * 2 * Math.PI
    prev = a
    return [Math.hypot(x - 200, y - 200), a] as Pt
  })
}

/**
 * One continuous drawing, scrubbed by scroll: loose strings flow from the left into a clear line;
 * those strings gather into the first ladder and taller ladders grow beside it; the tallest swirls
 * round into the target; the target's centre uncoils into the bridge's deck.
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

    // Clarity → first ladder: each string is pulled onto a ladder line, bowing a little as it goes.
    const gather = CLARITY.map((l, j) => {
      const to = FIRST_LADDER[j % FIRST_LADDER.length]
      return {
        from: sample(paths[0][j]),
        to: sample(paths[1][to]),
        t: [tone(l, j, CLARITY.length), tone(LADDERS[to], to, LADDERS.length)],
        bow: (((j * 0.618034) % 1) - 0.5) * 70,
      }
    })
    // Last ladder → target: each string winds round the centre onto a ring, at least half a turn.
    const swirl = LAST_LADDER.map((li, j) => {
      const from = polar(sample(paths[1][li]))
      const to = polar(sample(paths[2][j % RINGS]))
      const mean = (q: Pt[]) => q.reduce((s, p) => s + p[1], 0) / q.length
      const turn = Math.PI * 1.25 - (mean(to) - mean(from))
      const shift = Math.ceil(turn / (2 * Math.PI)) * 2 * Math.PI
      return {
        from,
        to: to.map(([r, a]) => [r, a + shift] as Pt),
        t: [tone(LADDERS[li], li, LADDERS.length), tone(QUALITY[j % RINGS], j % RINGS, QUALITY.length)],
      }
    })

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

      // Quality: the rings arrive by the swirl; the crosshair and ticks draw in around them.
      const nq = paths[2].length
      paths[2].forEach((p, i) => {
        let inn = still ? on(2) : i < RINGS ? (B >= 1 ? 1 : 0) : stagger(Q, (i - RINGS) / (nq - RINGS), 0.4)
        let out = still ? 0 : stagger(E, i / nq, 0.4)
        // The inner ring is carried away by the uncoiling line rather than erased.
        if (i === QUALITY_RING) {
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
      if (U > 0) link.setAttribute('d', uncoil(U))

      // The joins between drawings.
      morphs.forEach((m, j) => {
        let d = ''
        let t = 0
        let fade = 0
        if (A > 0 && A < 1) {
          const s = gather[j]
          const u = clamp(A * 1.4 - 0.4 * (j / gather.length))
          d = toD(
            s.from.map(([x, y], q) => {
              const e = ease(u * 1.6 - 0.6 * (q / SAMPLES))
              const [x1, y1] = s.to[q]
              return [x + (x1 - x) * e, y + (y1 - y) * e + Math.sin(Math.PI * e) * s.bow] as Pt
            }),
          )
          t = s.t[0] + (s.t[1] - s.t[0]) * ease(u)
          fade = ease(u)
        } else if (B > 0 && B < 1 && j < swirl.length) {
          const s = swirl[j]
          const u = clamp(B * 1.4 - 0.4 * (j / swirl.length))
          d = toD(
            s.from.map(([r, a], q) => {
              const e = ease(u * 1.6 - 0.6 * (q / SAMPLES))
              const [r1, a1] = s.to[q]
              const rr = r + (r1 - r) * e
              const aa = a + (a1 - a) * e
              return [200 + rr * Math.cos(aa), 200 + rr * Math.sin(aa)] as Pt
            }),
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
                  className={l.accent ? 'is-accent' : undefined}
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
