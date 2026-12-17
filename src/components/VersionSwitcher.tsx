import { NavLink } from 'react-router'

const VERSIONS = [
  { to: '/', label: 'Original' },
  { to: '/lab', label: 'Particles' },
  { to: '/v3', label: 'Chapters' },
  { to: '/v4', label: 'Blade Runner' },
  { to: '/v5', label: 'Editorial' },
  { to: '/v6', label: 'Product' },
  { to: '/v7', label: 'Afterglow' },
  { to: '/v8', label: 'Linework' },
]

/** Floating switcher for comparing the homepage directions. */
export default function VersionSwitcher() {
  return (
    <nav
      aria-label="Homepage versions"
      className="fixed transition-opacity duration-700 [html[data-intro]_&]:pointer-events-none [html[data-intro]_&]:opacity-0 right-3 bottom-3 z-50 flex items-center gap-1 rounded-full bg-[#16161A]/90 p-1 font-mono text-[10px] tracking-[0.12em] text-white uppercase shadow-lg backdrop-blur md:right-5 md:bottom-5"
    >
      {VERSIONS.map((v, i) => (
        <NavLink
          key={v.to}
          to={v.to}
          title={v.label}
          end
          className={({ isActive }) =>
            `rounded-full px-3 py-1.5 transition-colors ${isActive ? 'bg-white text-[#16161A]' : 'text-white/70 hover:text-white'}`
          }
        >
          {({ isActive }) => (
            <>
              V{i + 1}
              {isActive && <span className="hidden sm:inline"> · {v.label}</span>}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
