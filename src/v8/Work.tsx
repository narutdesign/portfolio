import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { personalProjects, projects } from '@/data/content'
import { useInView } from './hooks'
import Summary from './Summary'
import { BUSINESS, PLEASURE, cropPath } from './shapes'

type Kind = 'work' | 'personal'
const KINDS: { id: Kind; label: string }[] = [
  { id: 'work', label: 'Business' },
  { id: 'personal', label: 'Pleasure' },
]
// One image per picture, so projects that share one don't swap it for itself.
const HEROES = [...new Set([...projects, ...personalProjects].map((p) => p.hero))]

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

  // The image wipes in from the direction of travel, over the one it replaces.
  const [prev, setPrev] = useState<{ hero: string; dir: 'down' | 'up' } | null>(null)
  const last = useRef({ hero: list[on].hero, i: on })
  useLayoutEffect(() => {
    const hero = list[on].hero
    if (hero === last.current.hero) {
      last.current.i = on
      return
    }
    setPrev({ hero: last.current.hero, dir: on >= last.current.i ? 'down' : 'up' })
    last.current = { hero, i: on }
  }, [list, on])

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

  // The frame grows past the screen when the list needs it; it then pins by its bottom edge.
  // Rows dip a few pixels mid-expand, so it keys off the tallest settled height to stay still.
  const pin = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = pin.current
    if (!el) return
    let tallest = 0
    const fit = () => {
      tallest = Math.max(tallest, el.offsetHeight)
      const over = Math.max(0, tallest - window.innerHeight)
      section.current?.style.setProperty('--pin-top', `${-over}px`)
    }
    const reset = () => {
      tallest = 0
      fit()
    }
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    window.addEventListener('resize', reset)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', reset)
    }
  }, [kind])

  // The image's crop changes shape with each project: rounded slabs for Business, soft
  // cookies and blobs for Pleasure. It's drawn in pixels, so it follows the frame's size.
  const media = useRef<HTMLDivElement>(null)
  const [frame, setFrame] = useState<[number, number] | null>(null)
  useLayoutEffect(() => {
    const el = media.current
    if (!el) return
    const ro = new ResizeObserver(() => setFrame([el.clientWidth, el.clientHeight]))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // Temporary: switch between the Business directions.
  const set = kind === 'personal' ? PLEASURE : BUSINESS
  const crop = frame ? cropPath(set[on % set.length], frame[0], frame[1]) : undefined

  const shown = list[on]

  return (
    <section ref={section} id="work" data-nav="work" data-ground={kind === 'personal' ? 'ink' : 'sheet'} data-mood={kind} tabIndex={-1} aria-labelledby="v8-work-title" className="v8-section v8-work">
      <div className="v8-lead">
        <div ref={pin} className="v8-lead-pin">
          <div ref={media} className="v8-work-media" style={{ clipPath: crop }} aria-hidden>
            {HEROES.map((hero) => (
              <img
                key={hero}
                src={hero}
                alt=""
                className={hero === shown.hero ? 'is-on' : hero === prev?.hero ? 'is-prev' : ''}
                data-dir={hero === shown.hero ? prev?.dir : undefined}
              />
            ))}
          </div>

          <div className="v8-work-panel">
            <div ref={head} className={`v8-section-head v8-work-head v8-reveal ${headIn ? 'is-in' : ''}`}>
              <h2 id="v8-work-title" className="v8-h2">
                What I am proud of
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

            <ol className="v8-work-list" key={kind}>
              {list.map((p, i) => (
                <li key={p.slug} className={`v8-work-row ${i === on ? 'is-on' : ''}`} style={{ '--i': i } as CSSProperties}>
                  <h3 className="v8-work-title">
                    <Link to={`/v8/work/${p.slug}`} onPointerMove={() => i !== on && setActive(i)} onFocus={() => setActive(i)}>
                      {p.title}
                    </Link>
                  </h3>
                  <div className="v8-work-more" inert={i !== on}>
                    <div>
                      <p className="v8-work-lede">
                        <Summary project={p} />
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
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
