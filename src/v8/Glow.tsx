import { useEffect, useRef, useState } from 'react'
import { finePointer, reducedMotion } from './hooks'

/** V7's cursor light, re-tuned for paper: a soft ember-to-violet bloom that eases after the pointer. */
export default function Glow() {
  const ref = useRef<HTMLDivElement>(null)
  const [enabled] = useState(() => finePointer() && !reducedMotion())

  useEffect(() => {
    if (!enabled) return
    const el = ref.current
    if (!el) return
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 3 }
    const pos = { ...target }
    let raf = 0
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.06
      pos.y += (target.y - pos.y) * 0.06
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`
      raf = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.2 ? requestAnimationFrame(tick) : 0
    }
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX
      target.y = e.clientY
      el.classList.add('is-on')
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onLeave = () => el.classList.remove('is-on')
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled])

  return enabled ? <div ref={ref} className="v8-glow" aria-hidden /> : null
}
