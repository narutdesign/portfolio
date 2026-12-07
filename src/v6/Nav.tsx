import { useEffect, useState } from 'react'
import { profile } from '@/data/content'

const LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#approach', label: 'Approach' },
  { href: '#testimonials', label: 'Testimonials' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`v6-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="v6-container flex h-14 items-center justify-between gap-6">
        <a href="#top" className="v6-brand" aria-label={`${profile.name}, back to top`}>
          <Mark />
          <span>{profile.name}</span>
        </a>
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a className="v6-navlink" href={l.href}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#contact" className="v6-btn v6-btn--ink v6-btn--sm">
          Get in touch
        </a>
      </div>
    </header>
  )
}

/** Monogram: four scattered squares resolved into an aligned grid. */
function Mark() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <rect width="22" height="22" rx="6" fill="#0A0A0B" />
      <rect x="5" y="5" width="5" height="5" rx="1.2" fill="#fff" />
      <rect x="12" y="5" width="5" height="5" rx="1.2" fill="#fff" opacity=".55" />
      <rect x="5" y="12" width="5" height="5" rx="1.2" fill="#fff" opacity=".55" />
      <rect x="12" y="12" width="5" height="5" rx="1.2" fill="var(--v6-accent-soft)" />
    </svg>
  )
}
