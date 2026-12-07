import { useEffect, useRef } from 'react'
import { useTone, viewProgress } from '@/v3/tone'

const CELL = 10

/** Image that resolves from a halftone dot screen into the full photo as it scrolls into view. */
export default function HalftoneImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const ref = useRef<HTMLImageElement>(null)
  const { motion } = useTone()

  useEffect(() => {
    const el = ref.current!
    const update = () => {
      let t = viewProgress(el, 1, 0.7)
      if (!motion) t = 1
      // A dot of radius CELL·0.72 covers its whole cell, so the screen is gone at t = 1.
      if (t >= 1) {
        el.style.maskImage = 'none'
        return
      }
      const r = (CELL * 0.72 * t).toFixed(2)
      el.style.maskImage = `radial-gradient(circle, #000 ${r}px, transparent ${(+r + 0.6).toFixed(2)}px)`
      el.style.maskSize = `${CELL}px ${CELL}px`
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [motion])

  return <img ref={ref} src={src} alt={alt} loading="lazy" className={className} />
}
