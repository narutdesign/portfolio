import { useEffect, useRef, useState } from 'react'
import { whatIDo } from '@/data/content'
import { useInView, useReducedMotion, vars } from './hooks'
import { BridgesArt, ClarityArt, LaddersArt, QualityArt } from './Vignettes'

const STATEMENT =
  'I lead design the way great products are built — driving clarity through shared vision, building ladders for every designer, pushing quality into every detail, and building bridges between design, product and engineering.'
const WORDS = STATEMENT.split(' ')

const ART = [ClarityArt, LaddersArt, QualityArt, BridgesArt]

export default function Approach() {
  return (
    <section id="approach" aria-labelledby="v6-approach-title" className="v6-mesh v6-mesh--b">
      <Statement />
      <div className="v6-container pb-28 md:pb-40">
        <ul className="v6-pillars">
          {whatIDo.map((p, i) => (
            <Pillar key={p.title} index={i} title={p.title} body={p.body} />
          ))}
        </ul>
      </div>
    </section>
  )
}

function Statement() {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [lit, setLit] = useState(0)

  useEffect(() => {
    if (reduced) return
    const el = ref.current
    if (!el) return
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const travel = Math.max(1, r.height - vh)
      // Start lighting slightly before the block pins so the first words are lit on arrival.
      const p = Math.min(1, Math.max(0, (vh * 0.35 - r.top) / (travel + vh * 0.1)))
      setLit(Math.round(p * WORDS.length))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reduced])

  const count = reduced ? WORDS.length : lit

  return (
    <div ref={ref} className={`v6-statement ${reduced ? 'is-static' : ''}`}>
      <div className="v6-statement__pin">
        <div className="v6-container">
          <h2 id="v6-approach-title" className="v6-caption">
            How I lead
          </h2>
          <p className="v6-statement__text">
            {WORDS.map((w, i) => (
              <span key={i} className={i < count ? 'is-lit' : undefined}>
                {w}{' '}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  )
}

function Pillar({ index, title, body }: { index: number; title: string; body: string[] }) {
  const [ref, live] = useInView<HTMLLIElement>(true, 0.45)
  const Art = ART[index]
  return (
    <li ref={ref} className="v6-pillar" data-reveal style={vars({ '--d': index % 2 })}>
      <div className={`v6-pillar__art ${live ? 'is-live' : ''}`}>
        <Art />
      </div>
      <div className="v6-pillar__copy">
        <h3 className="v6-h3">{title}</h3>
        {body.map((b) => (
          <p key={b} className="v6-muted mt-2">
            {b}
          </p>
        ))}
      </div>
    </li>
  )
}
