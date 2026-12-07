import { useReducedMotion } from './hooks'

/* Live UI illustrations for the four leadership pillars. All motion is driven by
   the parent `.is-live` class so it plays once the card scrolls into view. */

export function ClarityArt() {
  const rows = [
    { t: 'Stakeholder requests', s: '37 open threads' },
    { t: 'Competing priorities', s: 'Q3 · Q4 · ???' },
    { t: 'Design vision', s: 'One direction for every team', focus: true },
    { t: 'Legacy constraints', s: '12 systems' },
    { t: 'Backlog', s: '214 items' },
  ]
  return (
    <div className="v6-art v6-art--clarity" aria-hidden="true">
      {rows.map((r, i) => (
        <div key={r.t} className={`v6-row ${r.focus ? 'is-focus' : ''}`} style={{ ['--k' as string]: i }}>
          <span className="v6-row__icon">
            {r.focus ? (
              <svg width="12" height="12" viewBox="0 0 12 12">
                <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : null}
          </span>
          <span className="v6-row__text">
            <b>{r.t}</b>
            <small>{r.s}</small>
          </span>
        </div>
      ))}
    </div>
  )
}

export function LaddersArt() {
  const steps = [
    { h: 28, l: 'Junior' },
    { h: 46, l: 'Mid' },
    { h: 64, l: 'Senior' },
    { h: 82, l: 'Lead' },
  ]
  return (
    <div className="v6-art v6-art--ladders" aria-hidden="true">
      <div className="v6-steps">
        {steps.map((s, i) => (
          <div key={s.l} className="v6-step" style={{ ['--h' as string]: `${s.h}%`, ['--k' as string]: i }}>
            <span className={`v6-step__avatar ${i === 3 ? 'is-accent' : ''}`} />
            <span className="v6-step__bar" />
            <span className="v6-step__label v6-mono">{s.l}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function QualityArt() {
  return (
    <div className="v6-art v6-art--quality" aria-hidden="true">
      <div className="v6-spec">
        <div className="v6-spec__field">
          <span>Email address</span>
        </div>
        <div className="v6-spec__btn">Continue</div>

        <span className="v6-red v6-red--h v6-red--width">
          <em className="v6-mono">320</em>
        </span>
        <span className="v6-red v6-red--v v6-red--gap">
          <em className="v6-mono">16</em>
        </span>
        <span className="v6-red v6-red--v v6-red--pad">
          <em className="v6-mono">40</em>
        </span>
      </div>
      <div className="v6-loupe">
        <div className="v6-loupe__corner" />
        <div className="v6-loupe__grid" />
        <span className="v6-loupe__label v6-mono">r 10</span>
      </div>
    </div>
  )
}

const BR_COLS = [
  { x: 24, label: 'Design' },
  { x: 152, label: 'Product' },
  { x: 280, label: 'Engineering' },
]
const BR_ROWS = [92, 140, 188]
const BR_LINKS: [number, number, number, number][] = [
  [0, 0, 1, 1],
  [1, 1, 2, 0],
  [0, 2, 1, 1],
  [1, 1, 2, 2],
]

export function BridgesArt() {
  const reduced = useReducedMotion()
  const W = 96
  const path = ([c1, r1, c2, r2]: [number, number, number, number]) => {
    const x1 = BR_COLS[c1].x + W
    const y1 = BR_ROWS[r1] + 14
    const x2 = BR_COLS[c2].x
    const y2 = BR_ROWS[r2] + 14
    const mx = (x1 + x2) / 2
    return `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`
  }
  return (
    <div className="v6-art v6-art--bridges" aria-hidden="true">
      <svg viewBox="0 0 400 250" className="h-full w-full">
        {BR_COLS.map((c, ci) => (
          <g key={c.label}>
            <text x={c.x + W / 2} y={60} textAnchor="middle" className="v6-br-head">
              {c.label}
            </text>
            {BR_ROWS.map((y, ri) => {
              const linked = BR_LINKS.some(([a, b, d, e]) => (a === ci && b === ri) || (d === ci && e === ri))
              return (
                <g key={y} className={`v6-br-node ${linked ? 'is-linked' : ''}`} style={{ ['--k' as string]: ci * 3 + ri }}>
                  <rect x={c.x} y={y} width={W} height={28} rx={8} />
                  <rect x={c.x + 10} y={y + 11} width={ri === 1 ? 52 : 38} height={6} rx={3} className="v6-br-line" />
                </g>
              )
            })}
          </g>
        ))}
        {BR_LINKS.map((l, i) => (
          <g key={i}>
            <path id={`v6-br-${i}`} d={path(l)} pathLength={1} className="v6-br-link" style={{ ['--k' as string]: i }} />
            {!reduced && (
              <circle r={3} className="v6-br-pulse">
                <animateMotion dur={`${2.4 + i * 0.35}s`} begin={`${i * 0.6}s`} repeatCount="indefinite">
                  <mpath href={`#v6-br-${i}`} />
                </animateMotion>
              </circle>
            )}
          </g>
        ))}
      </svg>
    </div>
  )
}
