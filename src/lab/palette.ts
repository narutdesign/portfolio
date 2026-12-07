export type Theme = {
  dark: boolean
  bg: string
  fg: string
  muted: string
  accent: string
  onAccent: string
  particles: readonly string[]
  /** Vertical colour ramp for particles: [offset 0–1, colour]. Falls back to the accent. */
  spectrum?: readonly (readonly [number, string])[]
  /** Quieter gradient for everything after the intro (numerals, approach). Falls back to spectrum. */
  settled?: readonly (readonly [number, string])[]
  /** Additive light: dense grains bloom towards white. */
  additive?: boolean
  /** Opacity of the soft light layer behind the grains (0 = off). */
  glow?: number
  /** Loose grains sit on near/far planes and drift with the pointer. */
  depth?: boolean
  /** Fill for the resolved line (can be a gradient); defaults to the accent. */
  lineFill?: string
  /** Background for pinned panels; translucent panels get frosted. */
  panel?: string
}

export const THEMES = {
  paper: {
    dark: false,
    bg: '#F3F0E9',
    fg: '#16161A',
    muted: '#6E6A62',
    accent: '#EC5B6E',
    onAccent: '#FFFFFF',
    particles: ['#9C8F7A', '#7F94A8', '#B3866F', '#8FA38A', '#A58FB0'],
  },
  ink: {
    dark: true,
    bg: '#1B1C2B',
    fg: '#ECEBF2',
    muted: '#9493A8',
    accent: '#A8EBDF',
    onAccent: '#1B1C2B',
    particles: ['#5A5B78', '#4F6A80', '#6B5E82', '#4E7370', '#706A8C'],
  },
} satisfies Record<string, Theme>

/** V4 "Blade Runner": Signal (night, spectral light) and Haze (amber fog). */
export const BR_THEMES = {
  signal: {
    dark: true,
    bg: '#15111F',
    fg: '#F1ECF6',
    muted: '#9C93B0',
    accent: '#FF8A4C',
    onAccent: '#15111F',
    particles: [],
    spectrum: [
      [0, '#C2502E'],
      [0.38, '#FF7A45'],
      [0.48, '#FFE3C4'],
      [0.58, '#5C8DFF'],
      [1, '#3FB6C8'],
    ],
    // Once the noise resolves, the page keeps a restrained ember duotone rather than the full spectrum.
    settled: [
      [0, '#FFC7A3'],
      [0.45, '#FF6A3D'],
      [1, '#7A6CF0'],
    ],
    additive: true,
    glow: 0.55,
    depth: true,
    lineFill: 'linear-gradient(in oklab 90deg, #FFC7A3 0%, #FF6A3D 30%, #FF6A3D 58%, #7A6CF0 100%)',
    panel: 'rgba(21, 17, 31, 0.55)',
  },
  haze: {
    dark: false,
    bg: '#EBCB9E',
    fg: '#2B1409',
    muted: '#5E3216',
    accent: '#A8360F',
    onAccent: '#FFF3E0',
    particles: [],
    spectrum: [
      [0, '#C98A4E'],
      [0.3, '#B4602A'],
      [0.46, '#8A2E0C'],
      [0.48, '#A8360F'],
      [0.52, '#7A2A0C'],
      [1, '#C8692A'],
    ],
    glow: 0.2,
    depth: true,
    panel: 'rgba(240, 214, 176, 0.6)',
  },
} satisfies Record<string, Theme>

export const ACCENTS = {
  signal: '#FF5A1F',
  cobalt: '#3550FF',
  acid: '#B8E62E',
  violet: '#5B4FE0',
  mist: '#A8EBDF',
  coral: '#EC5B6E',
} as const

export type ThemeKey = keyof typeof THEMES
export type BRThemeKey = keyof typeof BR_THEMES
export type AccentKey = keyof typeof ACCENTS

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
