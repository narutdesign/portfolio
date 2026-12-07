import { useEffect } from 'react'
import '@fontsource-variable/newsreader/opsz.css'
import '@fontsource-variable/newsreader/opsz-italic.css'
import '@fontsource-variable/geist'
import '@/v5/v5.css'
import { profile } from '@/data/content'
import Masthead from '@/v5/Masthead'
import Opening from '@/v5/Opening'
import Work from '@/v5/Work'
import { Approach, Clients, Colophon, Voices } from '@/v5/Sections'

/** V5 · Editorial — the portfolio as a printed monograph. */
export default function HomeV5() {
  useEffect(() => {
    document.title = `${profile.name} — ${profile.title}`
  }, [])

  return (
    <div className="v5">
      <a href="#v5-main" className="v5-skip">
        Skip to content
      </a>
      <Masthead />
      <main id="v5-main">
        <Opening />
        <Work />
        <Approach />
        <Voices />
        <Clients />
      </main>
      <Colophon />
    </div>
  )
}
