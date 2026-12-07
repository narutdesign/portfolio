import type { Mode } from '@/lab/frequency'

export type FieldState = {
  mode: number
  detune: number
  accent: string
  motion: boolean
  spectrum?: readonly (readonly [number, string])[]
  additive?: boolean
  /** Pointer offset (-1…1); when set, loose grains sit on depth planes and parallax. */
  parallax?: { x: number; y: number }
}

type Options = {
  canvas: HTMLCanvasElement
  stage: HTMLElement
  build: (W: number, H: number, n: number) => Mode[]
  getState: () => FieldState
  /** Square pixels of canvas per particle. */
  density?: number
  max?: number
  /** Low-res canvas that mirrors the grains for a CSS-blurred light layer. */
  glow?: HTMLCanvasElement
}

/** Sand-on-a-plate particle field. Runs only while the stage is on screen. Returns a cleanup. */
export function startField({ canvas, stage, build, getState, density = 110, max = 7000, glow }: Options) {
  const ctx = canvas.getContext('2d')!
  let W = 0
  let H = 0
  let modes: Mode[] = []
  let N = 0
  let X = new Float32Array(0)
  let Y = new Float32Array(0)
  let VX = new Float32Array(0)
  let VY = new Float32Array(0)
  let C = new Uint8Array(0)
  let S = new Float32Array(0)
  let Z = new Float32Array(0)
  const gctx = glow?.getContext('2d') ?? null
  let grad: CanvasGradient | null = null
  let gradKey: unknown = null
  let raf = 0
  let visible = true

  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const nW = stage.clientWidth
    const nH = stage.clientHeight
    if (!nW || !nH) return
    canvas.width = nW * dpr
    canvas.height = nH * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const nN = Math.min(max, Math.round((nW * nH) / density))
    if (nN !== N) {
      const oX = X
      const oY = Y
      X = new Float32Array(nN)
      Y = new Float32Array(nN)
      VX = new Float32Array(nN)
      VY = new Float32Array(nN)
      C = new Uint8Array(nN)
      S = new Float32Array(nN)
      Z = new Float32Array(nN)
      for (let i = 0; i < nN; i++) {
        X[i] = i < N && W ? (oX[i] / W) * nW : Math.random() * nW
        Y[i] = i < N && H ? (oY[i] / H) * nH : Math.random() * nH
        C[i] = i % 5
        S[i] = 1.3 + Math.random() * 0.8
        Z[i] = Math.random() ** 1.6
      }
      N = nN
    } else if (W && H) {
      for (let i = 0; i < N; i++) {
        X[i] = (X[i] / W) * nW
        Y[i] = (Y[i] / H) * nH
      }
    }
    W = nW
    H = nH
    grad = null
    if (glow) {
      glow.width = Math.ceil(W / 4)
      glow.height = Math.ceil(H / 4)
    }
    modes = build(W, H, N)
  }

  const ACCENT_BUCKET = 5
  const GRAIN_ALPHA = [0.18, 0.28, 0.4, 0.54, 0.7]
  const tick = () => {
    raf = 0
    if (!visible || !N) return
    const { mode, detune, accent, motion: mo, spectrum, additive, parallax } = getState()
    const m = modes[mode] ?? modes[0]
    const active = m.kind !== 'noise'
    const pull = mo ? 0.16 * (1 - detune) : detune < 0.5 ? 1 : 0
    const ease = mo ? 0.075 * (1 - detune) : detune < 0.5 ? 1 : 0
    const jitter = mo ? 2.4 * detune : 0
    const drift = mo ? 0.12 * detune : 0

    for (let i = 0; i < N; i++) {
      let x = X[i]
      let y = Y[i]
      if (drift > 0) {
        VX[i] = VX[i] * 0.96 + (Math.random() - 0.5) * drift
        VY[i] = VY[i] * 0.96 + (Math.random() - 0.5) * drift
        x += VX[i]
        y += VY[i]
      } else {
        VX[i] *= 0.9
        VY[i] *= 0.9
      }
      let d = Infinity
      if (m.kind === 'field') {
        const f = m.f
        d = f(x, y)
        if (pull > 0 && d > 0.3) {
          const gx = f(x + 1, y) - f(x - 1, y)
          const gy = f(x, y + 1) - f(x, y - 1)
          const len = Math.hypot(gx, gy) || 1
          const step = Math.min(d * pull, 9)
          x -= (gx / len) * step
          y -= (gy / len) * step
        }
      } else if (m.kind === 'targets') {
        const dx = m.tx[i] - x
        const dy = m.ty[i] - y
        d = Math.hypot(dx, dy)
        // Ease in, capped so far particles travel at a steady, sand-like speed.
        const step = Math.min(d * ease, mo ? 14 : Infinity)
        if (d > 0.01) {
          x += (dx / d) * step
          y += (dy / d) * step
        }
      }
      // Antinodes keep vibrating: far-from-line sand shakes, settled sand is still.
      const vib = mo && active ? Math.min(d / 30, 1) * 1.3 * (1 - detune) : 0
      const amp = jitter + vib
      if (amp > 0) {
        x += (Math.random() - 0.5) * 2 * amp
        y += (Math.random() - 0.5) * 2 * amp
      }
      if (x < 0) x += W
      else if (x > W) x -= W
      if (y < 0) y += H
      else if (y > H) y -= H
      X[i] = x
      Y[i] = y
      C[i] = (C[i] % 5) + (active && d < 2.5 && detune < 0.6 ? ACCENT_BUCKET : 0)
    }

    // One hue (or one vertical spectrum): loose grains sit at varied opacities, settled grains are solid.
    ctx.clearRect(0, 0, W, H)
    if (spectrum) {
      if (gradKey !== spectrum || !grad) {
        grad = ctx.createLinearGradient(0, 0, 0, H)
        for (const [o, c] of spectrum) grad.addColorStop(o, c)
        gradKey = spectrum
      }
      ctx.fillStyle = grad
    } else ctx.fillStyle = accent
    ctx.globalCompositeOperation = additive ? 'lighter' : 'source-over'
    if (parallax) {
      // Depth planes: far grains are small, faint and slow; near grains are larger and move more.
      const px = parallax.x * 18
      const py = parallax.y * 12
      for (let i = 0; i < N; i++) {
        const b = C[i]
        if (b >= ACCENT_BUCKET) {
          ctx.globalAlpha = 1
          ctx.fillRect(X[i], Y[i], S[i], S[i])
        } else {
          const z = Z[i]
          const s = S[i] * (0.55 + z * 1.5)
          ctx.globalAlpha = GRAIN_ALPHA[b] * (0.45 + z * 0.75)
          ctx.fillRect(X[i] + px * (z - 0.4), Y[i] + py * (z - 0.4), s, s)
        }
      }
    } else {
      for (let b = 0; b < 10; b++) {
        ctx.globalAlpha = b >= ACCENT_BUCKET ? 1 : GRAIN_ALPHA[b]
        for (let i = 0; i < N; i++) {
          if (C[i] === b) ctx.fillRect(X[i], Y[i], S[i], S[i])
        }
      }
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    if (gctx && glow) {
      gctx.clearRect(0, 0, glow.width, glow.height)
      gctx.drawImage(canvas, 0, 0, glow.width, glow.height)
    }
    raf = requestAnimationFrame(tick)
  }

  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(stage)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible && !raf) raf = requestAnimationFrame(tick)
  })
  io.observe(stage)
  raf = requestAnimationFrame(tick)

  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
  }
}
