import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { personalProjects, projects } from '@/data/content'
import { useInView } from './hooks'

type Kind = 'work' | 'personal'
const KINDS: { id: Kind; label: string }[] = [
  { id: 'work', label: 'Work' },
  { id: 'personal', label: 'Personal' },
]
const ALL = [...projects, ...personalProjects]

/**
 * The same pinned frame as How I lead: the heading and list hold while scrolling moves
 * through the projects. The chosen one opens in the list and its image fills the right.
 * Hovering a title previews it too (pointer movement only, so the list resizing under a
 * still cursor can't set off a chain). Every title links to its case study.
 */
export default function Work() {
  const [head, headIn] = useInView<HTMLDivElement>(0.4)
  const [kind, setKind] = useState<Kind>('work')
  const [active, setActive] = useState(0)
  const marks = useRef<(HTMLElement | null)[]>([])
  const section = useRef<HTMLElement>(null)
  const wasPinned = useRef(false)
  const list = kind === 'personal' ? personalProjects : projects
  const on = Math.min(active, list.length - 1)

  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const mid = window.innerHeight * 0.55
      const c = marks.current.slice(0, list.length).map((el) => {
        const r = el?.getBoundingClientRect()
        return r ? r.top + r.height / 2 : 0
      })
      let k = 0
      c.forEach((y, i) => {
        if (Math.abs(y - mid) < Math.abs(c[k] - mid)) k = i
      })
      setActive(k)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [list.length])

  // Personal has fewer projects, so the track shortens. If the frame was pinned, keep it
  // pinned rather than letting the page land past the section's new end.
  useLayoutEffect(() => {
    if (!wasPinned.current) return
    wasPinned.current = false
    const r = section.current?.getBoundingClientRect()
    if (r && r.bottom < window.innerHeight) {
      window.scrollTo({ top: window.scrollY + r.bottom - window.innerHeight, behavior: 'instant' })
    }
  }, [kind])

  const shown = list[on]

  return (
    <section ref={section} id="work" data-nav="work" data-ground={kind === 'personal' ? 'ink' : 'sheet'} data-mood={kind} tabIndex={-1} aria-labelledby="v8-work-title" className="v8-section v8-work">
      <div className="v8-lead">
        <div className="v8-lead-pin">
          <div ref={head} className={`v8-section-head v8-work-head v8-reveal ${headIn ? 'is-in' : ''}`}>
            <h2 id="v8-work-title" className="v8-h2">
              What I’m proud of
            </h2>
            <div role="group" aria-label="Show projects" className="v8-toggle" data-on={kind}>
              {KINDS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={kind === id}
                  data-label={label}
                  onClick={() => {
                    const r = section.current?.getBoundingClientRect()
                    wasPinned.current = !!r && r.top <= 0 && r.bottom >= window.innerHeight
                    setKind(id)
                    window.dispatchEvent(new Event('scroll'))
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="v8-lead-card v8-work-card">
            <ol className="v8-work-list" key={kind}>
              {list.map((p, i) => (
                <li key={p.slug} className={`v8-work-row ${i === on ? 'is-on' : ''}`}>
                  <h3 className="v8-work-title">
                    <Link to={`/v8/work/${p.slug}`} onPointerMove={() => i !== on && setActive(i)} onFocus={() => setActive(i)}>
                      {p.title}
                    </Link>
                  </h3>
                  <div className="v8-work-more" inert={i !== on}>
                    <div>
                      {kind === 'work' && (
                        <p className="v8-work-meta">
                          <b>{p.client}</b>
                          <span aria-hidden> · </span>
                          {p.years}
                        </p>
                      )}
                      <p className="v8-work-lede">{p.summary}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <div className="v8-work-media" aria-hidden>
              {ALL.map((p) => (
                <img key={p.slug} src={p.hero} alt="" className={p.slug === shown.slug ? 'is-on' : ''} />
              ))}
            </div>
          </div>
        </div>

        <div className="v8-lead-track" aria-hidden>
          {list.map((p, i) => (
            <span
              key={p.slug}
              ref={(el) => {
                marks.current[i] = el
              }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
