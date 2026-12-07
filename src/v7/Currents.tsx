import { useEffect, useRef, type RefObject } from 'react'
import { reducedMotion } from './hooks'
import { lightRamp, useTheme } from './theme'

const HUES = 9
const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

/**
 * Two currents meeting. A warm stream flows in from the left and a violet one
 * from the right; each is a twisting ribbon of strands, and where they meet
 * they braid around each other, passing in front and behind, before
 * carrying on, each having taken on a little of the other's colour.
 */
export default function Currents({ lit, anchor }: { lit: boolean; anchor?: RefObject<HTMLElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const litRef = useRef(lit)
  useEffect(() => {
    litRef.current = lit
  }, [lit])

  const theme = useTheme()
  const paint = useRef({ colors: [] as string[], boost: 1, redraw: () => {} })
  useEffect(() => {
    const p = paint.current
    p.colors = lightRamp(canvasRef.current!, HUES)
    p.boost = theme === 'light' ? 1.5 : 1
    p.redraw()
  }, [theme])

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const still = reducedMotion()
    const K = 18
    let W = 0
    let H = 0
    let N = 0
    let B = new Uint8Array(0)
    let X = new Float32Array(0)
    let V = new Float32Array(0)
    let LN = new Float32Array(0)
    let PH = new Float32Array(0)
    let TX = new Float32Array(0)
    let TY = new Float32Array(0)
    let FR = new Uint8Array(0)
    let head = 0
    let raf = 0
    let visible = false
    let litAt = 0
    let t = 0
    // Where the currents meet: centred on the title, nudged by the pointer.
    const meet = { x: 0, y: 0, tx: 0, swell: 1, tswell: 1 }
    const quiet = { x: 0, y: 0, rx: 1, ry: 1 }
    const paths: Path2D[] = []

    const measure = () => {
      const c = canvas.getBoundingClientRect()
      const a = anchor?.current?.getBoundingClientRect()
      if (a && a.width) {
        quiet.x = a.left - c.left + a.width / 2
        quiet.y = a.top - c.top + a.height / 2
        quiet.rx = a.width * 0.55
        quiet.ry = a.height * 0.42
      } else {
        quiet.x = W / 2
        quiet.y = H * 0.4
        quiet.rx = W * 0.35
        quiet.ry = H * 0.1
      }
      meet.y = quiet.y
      meet.tx = quiet.x
      if (!meet.x) meet.x = meet.tx
    }

    // The y of strand i at horizontal position x.
    const yAt = (i: number, x: number, g: number) => {
      const b = B[i]
      const kx = (Math.PI * 2) / Math.max(520, W * 0.62)
      const d = (x - meet.x) / (W * 0.3)
      const bell = Math.exp(-d * d)
      // The two ribbons are half a turn apart, so they wind around each other.
      const ph = x * kx - t * 0.55 + b * Math.PI
      const amp = H * 0.11 * (0.22 + 0.78 * bell) * meet.swell
      // Each ribbon twists along its length: wide, then edge-on, then wide again.
      const width = H * (0.012 + 0.03 * bell) * Math.cos(x * kx * 0.5 - t * 0.35 + b * 1.7 + PH[i] * 0.15)
      const scatter = (1 - g) * H * 0.38 * LN[i] * (0.4 + 0.6 * Math.sin(PH[i] * 3 + x * 0.004))
      FR[i] = Math.cos(ph) > 0 ? 1 : 0
      return meet.y + amp * Math.sin(ph) + width * LN[i] + scatter
    }

    const fill = (i: number, g: number) => {
      const y = yAt(i, X[i], g)
      TX.fill(X[i], i * K, i * K + K)
      TY.fill(y, i * K, i * K + K)
    }

    const step = (g: number) => {
      head = (head + 1) % K
      meet.x += (meet.tx - meet.x) * 0.025
      meet.swell += (meet.tswell - meet.swell) * 0.03
      const pad = 60
      for (let i = 0; i < N; i++) {
        // Warm flows right, violet flows left.
        X[i] += B[i] ? -V[i] : V[i]
        if (X[i] > W + pad || X[i] < -pad) {
          X[i] = B[i] ? W + pad * Math.random() : -pad * Math.random()
          fill(i, g)
          continue
        }
        TX[i * K + head] = X[i]
        TY[i * K + head] = yAt(i, X[i], g)
      }
    }

    const draw = (g: number) => {
      ctx.clearRect(0, 0, W, H)
      for (let k = 0; k < HUES * 3; k++) paths[k] = new Path2D()
      for (let i = 0; i < N; i++) {
        const x = X[i]
        const u = Math.min(1, Math.max(0, x / W))
        // Each current drifts toward the other's colour as it travels.
        const hue = B[i] ? 1 - 0.55 * (1 - u) : 0.55 * u
        const h = Math.round(hue * (HUES - 1))
        const ex = (x - quiet.x) / quiet.rx
        const ey = (TY[i * K + head] - quiet.y) / quiet.ry
        const layer = ex * ex + ey * ey < 1 ? 2 : FR[i] ? 0 : 1
        const p = paths[h * 3 + layer]
        const o = i * K
        let j = (head + 1) % K
        p.moveTo(TX[o + j], TY[o + j])
        for (let n = 1; n < K; n++) {
          j = (j + 1) % K
          p.lineTo(TX[o + j], TY[o + j])
        }
      }
      const a = g * paint.current.boost
      ctx.lineWidth = 0.8
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      for (let h = 0; h < HUES; h++) {
        ctx.strokeStyle = paint.current.colors[h]
        ctx.globalAlpha = 0.38 * a
        ctx.stroke(paths[h * 3])
        ctx.globalAlpha = 0.13 * a
        ctx.stroke(paths[h * 3 + 1])
        ctx.globalAlpha = 0.08 * a
        ctx.stroke(paths[h * 3 + 2])
      }
      ctx.globalAlpha = 1
    }

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const r = canvas.getBoundingClientRect()
      if (!r.width || !r.height) return
      W = r.width
      H = r.height
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      measure()
      meet.x = meet.tx
      N = Math.min(1700, Math.round(W * 1.2))
      B = new Uint8Array(N)
      X = new Float32Array(N)
      V = new Float32Array(N)
      LN = new Float32Array(N)
      PH = new Float32Array(N)
      FR = new Uint8Array(N)
      TX = new Float32Array(N * K)
      TY = new Float32Array(N * K)
      for (let i = 0; i < N; i++) {
        B[i] = i % 2
        X[i] = Math.random() * W
        V[i] = 1.6 + Math.random() * 1.6
        LN[i] = Math.random() + Math.random() - 1
        PH[i] = Math.random() * Math.PI * 2
      }
      const g = still ? 1 : 0
      for (let i = 0; i < N; i++) fill(i, g)
      for (let k = 0; k < K; k++) step(g)
      if (still) draw(1)
    }

    const tick = (now: number) => {
      raf = 0
      if (!visible || !N) return
      if (litRef.current && !litAt) litAt = now
      const g = litAt ? smooth(0, 1, (now - litAt - 200) / 2800) : 0
      t += 1 / 60
      step(g)
      draw(g)
      raf = requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = canvas.getBoundingClientRect()
      const fx = (e.clientX - r.left) / r.width - 0.5
      const fy = (e.clientY - r.top) / r.height - 0.5
      meet.tx = quiet.x + fx * W * 0.3
      meet.tswell = 1 + Math.max(-0.25, Math.min(0.35, -fy * 0.6))
    }

    if (still) paint.current.redraw = () => draw(1)
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) measure()
      if (visible && !raf && !still) raf = requestAnimationFrame(tick)
    })
    io.observe(canvas)
    if (!still) window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [anchor])

  return <canvas ref={canvasRef} aria-hidden className={`v7-strands v7-currents ${lit ? 'is-lit' : ''}`} />
}
