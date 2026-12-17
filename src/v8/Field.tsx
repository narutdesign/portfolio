import { useEffect, useRef } from 'react'
import { reducedMotion } from './hooks'
import { lightRamp, useTheme } from './theme'

const HUES = 9
const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

type Props = {
  /** Starts the sorting from turbulence into the ribbon. */
  lit: boolean
  className?: string
  /** Overall strength of the light. */
  intensity?: number
}

/**
 * A long exposure of light strands. On the left they wander and cross in a tangle;
 * moving right they find their lane and sort into one calm ribbon of colour.
 */
export default function Field({ lit, className = '', intensity = 1 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const litRef = useRef(lit)
  useEffect(() => {
    litRef.current = lit
  }, [lit])

  // Colours come from the active theme; strands read a touch stronger on light paper.
  const theme = useTheme()
  const paint = useRef({ colors: [] as string[], boost: 1, redraw: () => {} })
  useEffect(() => {
    const p = paint.current
    p.colors = lightRamp(canvasRef.current!, HUES)
    p.boost = theme === 'light' ? 1.6 : 1
    p.redraw()
  }, [theme])

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const still = reducedMotion()
    let W = 0
    let H = 0
    let N = 0
    let X = new Float32Array(0)
    let Y = new Float32Array(0)
    // Each strand remembers its last K positions; that tail is the exposure.
    const K = 14
    let TX = new Float32Array(0)
    let TY = new Float32Array(0)
    let head = 0
    let L = new Float32Array(0)
    let LIFE = new Float32Array(0)
    let raf = 0
    let visible = false
    let litAt = 0
    let t = 0
    const ptr = { x: -1e4, y: -1e4, on: false }
    const paths: Path2D[] = []

    const spawn = (i: number, anywhere: boolean) => {
      X[i] = anywhere ? Math.random() * W : Math.random() * W * 0.45 - 10
      Y[i] = Math.random() * H
      TX.fill(X[i], i * K, i * K + K)
      TY.fill(Y[i], i * K, i * K + K)
      LIFE[i] = 200 + Math.random() * 500
    }

    // Scroll progress through the opening (hero → bio), 0..1.
    let prog = 0
    const root = canvas.closest('.v8-opening') as HTMLElement | null
    const readProgress = () => {
      if (!root) return 0
      const r = root.getBoundingClientRect()
      const span = r.height - window.innerHeight
      return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0
    }

    // The line under the name, in canvas space; the strands gather onto it.
    const rule = root?.querySelector('.v8-hero-rule') as HTMLElement | null
    let ruleY = 0
    const readRule = () => {
      if (!rule) return
      const r = rule.getBoundingClientRect()
      ruleY = r.top + r.height / 2 - canvas.getBoundingClientRect().top
    }

    const step = (tune: number) => {
      head = (head + 1) % K
      // The band holds its place through the headline change and only tightens into the line.
      const gather = smooth(0.16, 0.46, prog)
      const bandY = rule ? ruleY : H * 0.7
      const R = Math.min(W, H) * 0.16 * (1 - 0.7 * gather)
      for (let i = 0; i < N; i++) {
        const x = X[i]
        const y = Y[i]
        const c = Math.max(smooth(0.08, 0.62, x / W) * tune, gather)
        // Turbulence: a slow curling flow with a rightward drift.
        const a =
          (Math.sin(x * 0.0031 + t * 0.25) + Math.sin(y * 0.0047 - t * 0.2) + Math.sin((x - y) * 0.0023 + t * 0.1)) *
          1.7
        let vx = Math.cos(a) + 0.45
        let vy = Math.sin(a)
        // Order: steer into this strand's lane of the ribbon.
        const spread = H * ((0.035 + 0.22 * (1 - c)) * (1 - gather) + 0.002 * gather)
        const ty = bandY + L[i] * spread + Math.sin(x * 0.004 - t * 0.5) * H * 0.03 * (1 - gather)
        const lim = 1.2 * (1 - gather) + 2.4 * gather
        const oy = Math.max(-lim, Math.min(lim, (ty - y) * 0.05))
        vx = vx * (1 - c) + c
        vy = vy * (1 - c) + oy * c
        if (ptr.on) {
          const dx = x - ptr.x
          const dy = y - ptr.y
          const d2 = dx * dx + dy * dy
          if (d2 < R * R) {
            const s = (1 - Math.sqrt(d2) / R) * 2.2
            vx += (-dy / R) * s
            vy += (dx / R) * s
          }
        }
        const len = Math.hypot(vx, vy) || 1
        const sp = 1.5 + c * 3
        X[i] = x + (vx / len) * sp
        Y[i] = y + (vy / len) * sp
        if (--LIFE[i] < 0 || X[i] > W + 10 || X[i] < -20 || Y[i] < -20 || Y[i] > H + 20) spawn(i, false)
        else {
          TX[i * K + head] = X[i]
          TY[i * K + head] = Y[i]
        }
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      for (let k = 0; k < HUES * 2; k++) paths[k] = new Path2D()
      const cx = W / 2
      const cy = H * 0.47
      const qy = Math.max(H * 0.08, Math.min(H * 0.24, (rule ? ruleY : H * 0.7) - H * 0.05 - cy))
      for (let i = 0; i < N; i++) {
        // Quiet zone behind the words, stopping above the band so the band never changes.
        const ex = (X[i] - cx) / (W * 0.4)
        const ey = (Y[i] - cy) / qy
        const quiet = ex * ex + ey * ey < 1 ? 1 : 0
        const h = Math.round(((L[i] + 1) / 2) * (HUES - 1))
        const p = paths[h * 2 + quiet]
        const o = i * K
        let j = (head + 1) % K
        p.moveTo(TX[o + j], TY[o + j])
        for (let n = 1; n < K; n++) {
          j = (j + 1) % K
          p.lineTo(TX[o + j], TY[o + j])
        }
      }
      // Once gathered, the strands hand over to the solid line and leave it clean.
      const a = paint.current.boost * intensity * (1 - smooth(0.44, 0.56, prog))
      ctx.lineWidth = 0.8
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      for (let h = 0; h < HUES; h++) {
        ctx.strokeStyle = paint.current.colors[h]
        ctx.globalAlpha = 0.3 * a
        ctx.stroke(paths[h * 2])
        ctx.globalAlpha = 0.05 * a
        ctx.stroke(paths[h * 2 + 1])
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
      N = Math.min(2600, Math.round((W * H) / 520))
      X = new Float32Array(N)
      Y = new Float32Array(N)
      TX = new Float32Array(N * K)
      TY = new Float32Array(N * K)
      L = new Float32Array(N)
      LIFE = new Float32Array(N)
      for (let i = 0; i < N; i++) {
        L[i] = Math.random() * 2 - 1
        spawn(i, true)
        LIFE[i] *= Math.random()
      }
      if (still) {
        for (let k = 0; k < 260; k++) {
          t += 1 / 60
          step(1)
        }
        draw()
      }
    }

    const tick = (now: number) => {
      raf = 0
      if (!visible || !N) return
      if (litRef.current && !litAt) litAt = now
      // Tangle first, then the strands find their lanes over a few seconds.
      const tune = litAt ? smooth(0, 1, (now - litAt - 400) / 3200) : 0
      t += 1 / 60
      prog = readProgress()
      readRule()
      step(tune)
      draw()
      raf = requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      ptr.x = e.clientX - r.left
      ptr.y = e.clientY - r.top
      ptr.on = e.pointerType === 'mouse'
    }
    const onLeave = () => (ptr.on = false)

    if (still) paint.current.redraw = draw
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf && !still) raf = requestAnimationFrame(tick)
    })
    io.observe(canvas)
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
    }
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [intensity])

  return <canvas ref={canvasRef} aria-hidden className={`v8-strands ${lit ? 'is-lit' : ''} ${className}`} />
}
