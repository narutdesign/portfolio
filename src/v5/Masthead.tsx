import { useEffect, useState } from 'react'
import { profile } from '@/data/content'
import { useActiveSection } from './hooks'

const NAV = [
  { id: 'work', label: 'Work' },
  { id: 'approach', label: 'Approach' },
  { id: 'voices', label: 'Voices' },
  { id: 'contact', label: 'Contact' },
]

/** The nameplate doubles as the single navigation system; it condenses once reading begins. */
export default function Masthead() {
  const [condensed, setCondensed] = useState(false)
  const active = useActiveSection(NAV.map((n) => n.id))

  useEffect(() => {
    const onScroll = () => setCondensed(window.scrollY > 48)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="v5-masthead" data-condensed={condensed}>
      <div className="v5-wrap">
        <div className="v5-masthead__row">
          <a href="#top" className="v5-nameplate" aria-label={`${profile.name}, back to top`}>
            Narut <em>Byrne</em>
          </a>
          <p className="v5-dateline v5-sans" aria-hidden={condensed}>
            Vol. XV — Fifteen years of design leadership
          </p>
          <nav aria-label="Primary" className="v5-nav v5-sans">
            <ul>
              {NAV.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} aria-current={active === n.id ? 'true' : undefined}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  )
}
