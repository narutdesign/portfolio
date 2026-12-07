import { useEffect, useRef } from 'react'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@/v6/v6.css'
import { profile } from '@/data/content'
import Nav from '@/v6/Nav'
import Hero from '@/v6/Hero'
import Work, { Clients } from '@/v6/Work'
import Approach from '@/v6/Approach'
import { Contact, Testimonials } from '@/v6/Closing'
import { useReveals } from '@/v6/hooks'

/** V6 · Product — a light, precise, product-marketing take on the portfolio. */
export default function HomeV6() {
  const root = useRef<HTMLDivElement>(null)
  useReveals(root)

  useEffect(() => {
    document.title = `${profile.name} — ${profile.title}`
  }, [])

  // Feed each mesh section its position relative to the viewport (−1..1) so the folds slide as you scroll.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = Array.from(root.current?.querySelectorAll<HTMLElement>('.v6-mesh') ?? [])
    let raf = 0
    const update = () => {
      raf = 0
      const vh = innerHeight
      for (const el of els) {
        const r = el.getBoundingClientRect()
        if (r.bottom < -vh || r.top > vh * 2) continue
        const p = (r.top + r.height / 2 - vh / 2) / ((r.height + vh) / 2)
        el.style.setProperty('--mp', Math.max(-1, Math.min(1, p)).toFixed(3))
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div ref={root} className="v6">
      <a href="#main" className="v6-skip">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Clients />
        <Work />
        <Approach />
        <Testimonials />
        <Contact />
      </main>
    </div>
  )
}
