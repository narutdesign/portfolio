import { useEffect, useState } from 'react'
import { profile } from '@/data/content'
import { OpeningOrnament } from './Illustrations'

export default function Opening() {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setLoaded(true)))
    return () => cancelAnimationFrame(raf)
  }, [])

  const state = loaded ? 'is-loaded is-in' : ''

  return (
    <section id="top" aria-labelledby="v5-headline" className={`v5-opening ${state}`}>
      <div className="v5-wrap v5-grid">
        <h1 id="v5-headline" className="v5-headline">
          <span className="v5-line" style={{ ['--i' as string]: 0 }}>
            <span>Turn complexity</span>
          </span>
          <span className="v5-line v5-line--indent" style={{ ['--i' as string]: 1 }}>
            <span>
              into <em>clarity.</em>
            </span>
          </span>
        </h1>

        <OpeningOrnament className="v5-ornament" />

        <div className="v5-foreword v5-grid">
          <p className="v5-foreword__label v5-sans v5-fade" style={{ ['--d' as string]: 900 }}>
            Foreword
          </p>
          <div className="v5-foreword__text v5-fade" style={{ ['--d' as string]: 1100 }}>
            <p className="v5-dropcap">{profile.intro}</p>
            <p className="v5-byline">
              — <span className="v5-smcp">{profile.name}</span>, <em>{profile.title}</em>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
