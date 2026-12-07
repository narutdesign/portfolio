import { useEffect, useRef } from 'react'
import { useTone, viewProgress } from '@/v3/tone'

const PAD = 64

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** A chapter number that assembles out of scattered sand as it scrolls into view. */
export default function ParticleNumber({ text, className }: { text: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glowRef = useRef<HTMLCanvasElement>(null)
  const tone = useTone()
  const fine = !!tone.theme.settled
  const live = useRef(tone)
  useEffect(() => {
    live.current = tone
  }, [tone])

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    let W = 0
    let H = 0
    let n = 0
    let tx = new Float32Array(0)
    let ty = new Float32Array(0)
    let sx = new Float32Array(0)
    let sy = new Float32Array(0)
    let delay = new Float32Array(0)
    let alpha = new Float32Array(0)
    let grain = new Float32Array(0)
    let rest = new Float32Array(0)
    let textW = 0
    let fillKey: unknown = null
    let fill: CanvasGradient | string = ''
    let raf = 0
    let visible = false
    let cancelled = false

    const build = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      // The canvas bleeds PAD past its layout box so the forming cloud is never clipped into a rectangle.
      W = canvas.clientWidth - 2 * PAD
      H = canvas.clientHeight - 2 * PAD
      if (W <= 0 || H <= 0) return
      canvas.width = (W + 2 * PAD) * dpr
      canvas.height = (H + 2 * PAD) * dpr
      ctx.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr)

      const off = document.createElement('canvas')
      off.width = W
      off.height = H
      const o = off.getContext('2d')!
      const family = getComputedStyle(canvas).fontFamily
      o.font = `600 100px ${family}`
      const m100 = o.measureText(text)
      const size = Math.min((H / (m100.actualBoundingBoxAscent + m100.actualBoundingBoxDescent)) * 100, (W / m100.width) * 100)
      o.font = `600 ${size}px ${family}`
      const m = o.measureText(text)
      o.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent)
      const img = o.getImageData(0, 0, W, H).data

      textW = m.width
      fillKey = null
      // Fine mode mirrors the field illustrations: denser, smaller grains at varied opacity.
      const step = fine ? Math.max(2, Math.sqrt((W * H) / 26000)) : Math.max(3, Math.round(Math.sqrt((W * H) / 9000)))
      const ptsX: number[] = []
      const ptsY: number[] = []
      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          if (img[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 128) {
            ptsX.push(x + (Math.random() - 0.5) * step * 0.6)
            ptsY.push(y + (Math.random() - 0.5) * step * 0.6)
          }
        }
      }
      n = ptsX.length
      tx = Float32Array.from(ptsX)
      ty = Float32Array.from(ptsY)
      sx = new Float32Array(n)
      sy = new Float32Array(n)
      delay = new Float32Array(n)
      alpha = new Float32Array(n)
      grain = new Float32Array(n)
      rest = new Float32Array(n)
      for (let i = 0; i < n; i++) {
        // Start as a loose cloud around each grain's target, so there's no canvas-shaped box of noise.
        const a = Math.random() * Math.PI * 2
        const r = H * (0.05 + Math.random() ** 2 * 0.32)
        sx[i] = tx[i] + Math.cos(a) * r * 1.3
        sy[i] = ty[i] + Math.sin(a) * r
        delay[i] = Math.random() * 0.45
        alpha[i] = 0.25 + Math.random() * 0.45
        grain[i] = fine ? 0.9 + Math.random() * 0.7 : 1.5 + Math.random() * 0.8
        rest[i] = fine ? 0.35 + Math.random() ** 0.6 * 0.65 : 1
      }
      const g = glowRef.current
      if (g) {
        g.width = Math.ceil((W + 2 * PAD) / 3)
        g.height = Math.ceil((H + 2 * PAD) / 3)
      }
    }

    const draw = () => {
      raf = 0
      if (!visible) return
      const { theme, motion } = live.current
      let t = viewProgress(canvas, 0.95, 0.55)
      if (!motion) t = t > 0.15 ? 1 : 0
      ctx.clearRect(-PAD, -PAD, W + 2 * PAD, H + 2 * PAD)
      ctx.globalCompositeOperation = theme.additive ? 'lighter' : 'source-over'
      const stops = theme.settled ?? theme.spectrum
      if (fillKey !== stops) {
        fillKey = stops
        if (stops) {
          // Settled palettes run diagonally across the digits themselves, like light falling across the field.
          const g = theme.settled ? ctx.createLinearGradient(0, 0, textW, H) : ctx.createLinearGradient(0, 0, 0, H)
          for (const [o, c] of stops) g.addColorStop(o, c)
          fill = g
        } else fill = theme.accent
      }
      ctx.fillStyle = theme.settled || theme.spectrum ? fill : theme.accent
      for (let i = 0; i < n; i++) {
        const e = easeInOut(Math.min(1, Math.max(0, (t - delay[i]) / 0.55)))
        const settled = e > 0.985
        const j = motion && !settled ? (1 - e) * 1.6 : 0
        const x = sx[i] + (tx[i] - sx[i]) * e + (Math.random() - 0.5) * j
        const y = sy[i] + (ty[i] - sy[i]) * e + (Math.random() - 0.5) * j
        // Grains fade in as they travel, then settle at their resting opacity.
        ctx.globalAlpha = settled ? rest[i] : Math.min(1, e * 2.2) * (alpha[i] + (rest[i] - alpha[i]) * e)
        ctx.fillRect(x, y, grain[i], grain[i])
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      const gc = glowRef.current
      if (gc) {
        const gx = gc.getContext('2d')!
        gx.clearRect(0, 0, gc.width, gc.height)
        if (theme.glow) gx.drawImage(canvas, 0, 0, gc.width, gc.height)
      }
      raf = requestAnimationFrame(draw)
    }

    document.fonts.ready.then(() => {
      if (cancelled) return
      build()
      if (visible && !raf) raf = requestAnimationFrame(draw)
    })
    const ro = new ResizeObserver(build)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(draw)
    })
    io.observe(canvas)
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [text, fine])

  const { theme } = tone
  return (
    <div className={`relative ${className ?? ''}`}>
      {/* Soft light: a blurred, low-res copy of the grains, so the glow carries their own colours. */}
      <canvas
        ref={glowRef}
        aria-hidden
        className="pointer-events-none absolute blur-[14px]"
        style={{
          inset: -PAD,
          width: `calc(100% + ${PAD * 2}px)`,
          height: `calc(100% + ${PAD * 2}px)`,
          opacity: theme.glow ?? 0,
          mixBlendMode: theme.additive ? 'screen' : 'normal',
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute font-sans"
        style={{ inset: -PAD, width: `calc(100% + ${PAD * 2}px)`, height: `calc(100% + ${PAD * 2}px)` }}
      />
    </div>
  )
}
