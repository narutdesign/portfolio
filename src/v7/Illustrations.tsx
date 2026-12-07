import { useId } from 'react'

type Props = { active: boolean }

const useIds = (...names: string[]) => {
  const base = useId().replace(/:/g, '')
  return Object.fromEntries(names.map((n) => [n, `${base}-${n}`])) as Record<string, string>
}

/** Drive clarity — a soft, out-of-focus orb pulls into a crisp circle. */
export function Clarity({ active }: Props) {
  const id = useIds('orb', 'halo', 'ring')
  return (
    <div aria-hidden className={`v7-ill v7-clarity ${active ? 'is-in' : ''}`}>
      <svg viewBox="0 0 400 400" className="v7-ill-layer v7-clarity-halo">
        <defs>
          <radialGradient id={id.halo}>
            <stop offset="0" style={{ stopColor: 'var(--ember)' }} stopOpacity="0.32" />
            <stop offset="0.5" style={{ stopColor: 'var(--violet)' }} stopOpacity="0.1" />
            <stop offset="1" style={{ stopColor: 'var(--violet)' }} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="200" fill={`url(#${id.halo})`} />
      </svg>
      <svg viewBox="0 0 400 400" className="v7-ill-layer v7-clarity-orb">
        <defs>
          <radialGradient id={id.orb} cx="0.4" cy="0.36" r="0.72">
            <stop offset="0" style={{ stopColor: 'var(--spark)' }} />
            <stop offset="0.3" style={{ stopColor: 'var(--peach)' }} />
            <stop offset="0.62" style={{ stopColor: 'var(--ember)' }} />
            <stop offset="1" style={{ stopColor: 'var(--violet)' }} />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="92" fill={`url(#${id.orb})`} />
      </svg>
      <svg viewBox="0 0 400 400" className="v7-ill-layer v7-clarity-ring">
        <circle cx="200" cy="200" r="128" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.75" pathLength="1" />
      </svg>
    </div>
  )
}

/** Build ladders — ledges of light stepping upward, each brighter than the last. */
export function Ladders({ active }: Props) {
  const id = useIds('glow', 'line')
  const steps = [0, 1, 2, 3, 4]
  const colors = ['var(--violet)', 'color-mix(in oklab, var(--violet), var(--ember) 40%)', 'color-mix(in oklab, var(--violet), var(--ember) 75%)', 'var(--ember)', 'var(--peach)']
  return (
    <div aria-hidden className={`v7-ill v7-ladders ${active ? 'is-in' : ''}`}>
      <svg viewBox="0 0 400 400" className="v7-ill-layer">
        <defs>
          {steps.map((i) => (
            <radialGradient key={i} id={`${id.glow}-${i}`} cx="0.5" cy="1" r="1" fy="1">
              <stop offset="0" style={{ stopColor: colors[i] }} stopOpacity={0.3 + i * 0.07} />
              <stop offset="0.22" style={{ stopColor: colors[i] }} stopOpacity={0.08 + i * 0.03} />
              <stop offset="0.5" style={{ stopColor: colors[i] }} stopOpacity="0" />
            </radialGradient>
          ))}
          {steps.map((i) => (
            <linearGradient key={i} id={`${id.line}-${i}`} x1="0" x2="1">
              <stop offset="0" style={{ stopColor: colors[i] }} stopOpacity="0" />
              <stop offset="0.5" style={{ stopColor: colors[i] }} />
              <stop offset="1" style={{ stopColor: colors[i] }} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {steps.map((i) => {
          const x = 40 + i * 58
          const y = 328 - i * 58
          return (
            <g key={i} className="v7-step" style={{ ['--i' as string]: i }}>
              <rect
                className="v7-step-glow"
                x={x - 20}
                y={y - 90 - i * 12}
                width="140"
                height={90 + i * 12}
                fill={`url(#${id.glow}-${i})`}
                style={{ transformOrigin: `${x + 50}px ${y}px` }}
              />
              <rect
                className="v7-step-line"
                x={x}
                y={y - 0.75}
                width="100"
                height="1.5"
                fill={`url(#${id.line}-${i})`}
                style={{ transformOrigin: `${x + 50}px ${y}px` }}
              />
            </g>
          )
        })}
        <circle className="v7-step-point" cx="322" cy="96" r="3" style={{ fill: 'var(--spark)' }} />
      </svg>
    </div>
  )
}

/** Drive quality — a precise hairline ring, one bright point travelling to rest. */
export function Quality({ active }: Props) {
  const id = useIds('ring', 'point')
  return (
    <div aria-hidden className={`v7-ill v7-quality ${active ? 'is-in' : ''}`}>
      <svg viewBox="0 0 400 400" className="v7-ill-layer">
        <defs>
          <linearGradient id={id.ring} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--peach)' }} />
            <stop offset="0.5" style={{ stopColor: 'var(--ember)' }} />
            <stop offset="1" style={{ stopColor: 'var(--violet)' }} />
          </linearGradient>
          <radialGradient id={id.point}>
            <stop offset="0" style={{ stopColor: 'var(--peach)' }} stopOpacity="0.9" />
            <stop offset="0.35" style={{ stopColor: 'var(--ember)' }} stopOpacity="0.28" />
            <stop offset="1" style={{ stopColor: 'var(--ember)' }} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse
          className="v7-q-ellipse"
          cx="200"
          cy="200"
          rx="136"
          ry="44"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="0.75"
          pathLength="1"
          transform="rotate(-16 200 200)"
        />
        <circle
          className="v7-q-ring"
          cx="200"
          cy="200"
          r="136"
          fill="none"
          stroke={`url(#${id.ring})`}
          strokeWidth="1.25"
          pathLength="1"
          transform="rotate(-90 200 200)"
        />
        <g className="v7-q-orbit">
          <circle className="v7-q-halo" cx="200" cy="64" r="34" fill={`url(#${id.point})`} />
          <circle cx="200" cy="64" r="3.5" style={{ fill: 'var(--spark)' }} />
        </g>
      </svg>
    </div>
  )
}

/** Build bridges — two separate lights, joined by an arc. */
export function Bridges({ active }: Props) {
  const id = useIds('arc', 'left', 'right', 'blur')
  const arc = 'M 92 252 Q 200 52 308 252'
  return (
    <div aria-hidden className={`v7-ill v7-bridges ${active ? 'is-in' : ''}`}>
      <svg viewBox="0 0 400 400" className="v7-ill-layer">
        <defs>
          <linearGradient id={id.arc} x1="92" y1="0" x2="308" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: 'var(--violet)' }} />
            <stop offset="0.5" style={{ stopColor: 'var(--peach)' }} />
            <stop offset="1" style={{ stopColor: 'var(--ember)' }} />
          </linearGradient>
          <radialGradient id={id.left}>
            <stop offset="0" style={{ stopColor: 'var(--spark-cool)' }} />
            <stop offset="0.25" style={{ stopColor: 'var(--violet)' }} stopOpacity="0.8" />
            <stop offset="1" style={{ stopColor: 'var(--violet)' }} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id.right}>
            <stop offset="0" style={{ stopColor: 'var(--spark)' }} />
            <stop offset="0.25" style={{ stopColor: 'var(--ember)' }} stopOpacity="0.8" />
            <stop offset="1" style={{ stopColor: 'var(--ember)' }} stopOpacity="0" />
          </radialGradient>
          <filter id={id.blur} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <path className="v7-b-arc" d={arc} fill="none" stroke={`url(#${id.arc})`} strokeWidth="7" opacity="0.45" filter={`url(#${id.blur})`} pathLength="1" />
        <path className="v7-b-arc" d={arc} fill="none" stroke={`url(#${id.arc})`} strokeWidth="1.25" pathLength="1" />
        <circle className="v7-b-orb v7-b-left" cx="92" cy="252" r="46" fill={`url(#${id.left})`} />
        <circle className="v7-b-orb v7-b-right" cx="308" cy="252" r="46" fill={`url(#${id.right})`} />
      </svg>
    </div>
  )
}
