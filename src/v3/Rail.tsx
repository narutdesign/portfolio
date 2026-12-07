import { useEffect, useState } from 'react'
import { useTone } from '@/v3/tone'

/** The hero's line, handed off: a hairline across the top of the viewport that fills as you read. */
export default function Rail() {
  const { theme, accent } = useTone()
  const [state, setState] = useState({ p: 0, show: false })

  useEffect(() => {
    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const y = window.scrollY
      setState({ p: max > 0 ? Math.min(1, y / max) : 0, show: y > window.innerHeight * 0.45 })
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', read)
    return () => {
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
    }
  }, [])

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-20 h-[2px] transition-opacity duration-500"
      style={{ opacity: state.show ? 1 : 0 }}
    >
      <div
        className="h-full"
        style={{
          background: theme.lineFill ?? accent,
          backgroundSize: '100vw 100%',
          width: `${state.p * 100}%`,
        }}
      />
    </div>
  )
}
