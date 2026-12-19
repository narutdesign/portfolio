import sizes from './case-sizes.json'

const at = (slug: string) => (name: string) => `${import.meta.env.BASE_URL}images/cases/${slug}/${name}.webp`

/** Intrinsic size of a case image, so plates hold their space before they load. */
export const sizeOf = (src: string): [number, number] | undefined => {
  if (/images\/placeholder-\d+\.jpg$/.test(src)) return [1920, 1200]
  const m = src.match(/cases\/(.+)\.webp$/)
  return m ? (sizes as Record<string, number[]>)[m[1]] as [number, number] | undefined : undefined
}

/** A plate is one image; a row lays several side by side. */
export type Plate = { src: string; alt: string; tall?: boolean }
export type Chapter = { lead: Plate; rows: Plate[][] }
export type CaseMedia = { hero: Plate; chapters: Chapter[] }

const f = at('future-of-finance')
const l = at('lifecycle-of-growth')
const h = at('healthcare-revolution')
const b = at('newly-minted-bank')

export const caseMedia: Record<string, CaseMedia> = {
  'future-of-finance': {
    hero: { src: f('hero'), alt: 'Finance agents dashboard charting cash flow over time' },
    chapters: [
      {
        lead: { src: f('1'), alt: 'Department health dashboard run by a team of AI agents' },
        rows: [[{ src: f('agents'), alt: 'Timeline of agent user stories across a finance close' }]],
      },
      {
        lead: { src: f('2'), alt: 'Self-healing system proposing a new automated workflow' },
        rows: [[{ src: f('workflow'), alt: 'Agent workflow map from trigger to resolution' }]],
      },
      {
        lead: { src: f('3'), alt: 'Daily briefing with contextual questions on each data point' },
        rows: [[{ src: f('insights'), alt: 'Copilot what-if analysis on a forecast' }, { src: f('planning'), alt: 'Planning view with agent suggestions' }]],
      },
      {
        lead: { src: f('4'), alt: 'Agents proposing mitigations after a change in business status' },
        rows: [[{ src: f('tasks'), alt: 'VAT tasks handled by agents' }, { src: f('monitoring'), alt: 'Monitoring view of agent activity' }]],
      },
    ],
  },
  'lifecycle-of-growth': {
    hero: { src: l('hero'), alt: 'Microsoft 365 apps across devices' },
    chapters: [
      { lead: { src: l('1'), alt: 'Unified purchase flow built for experimentation' }, rows: [] },
      { lead: { src: l('2'), alt: 'Component structure for personalised value' }, rows: [] },
      { lead: { src: l('3'), alt: 'Onboarding that introduces the right apps' }, rows: [] },
      { lead: { src: l('4'), alt: 'Value shown after a peak moment in the app' }, rows: [] },
    ],
  },
  'healthcare-revolution': {
    hero: { src: h('hero'), alt: 'Unified health record across devices' },
    chapters: [
      {
        lead: { src: h('1'), alt: 'Unified health record at the centre of the patient journey' },
        rows: [],
      },
      { lead: { src: h('2'), alt: 'Patient app with test results, medication and treatment plans' }, rows: [] },
      { lead: { src: h('3'), alt: 'Consultants collaborating on a shared patient view' }, rows: [] },
      { lead: { src: h('4'), alt: 'Patients owning their health data across devices' }, rows: [] },
    ],
  },
  'newly-minted-bank': {
    hero: { src: b('hero'), alt: 'Willo banking app screens' },
    chapters: [
      {
        lead: { src: b('1'), alt: 'Value propositions mapped across the first 60 days' },
        rows: [[{ src: b('journey'), alt: 'Customer journey table by stage' }]],
      },
      { lead: { src: b('2'), alt: 'Map of how money flows between accounts' }, rows: [] },
      {
        lead: { src: b('3'), alt: 'Auto-savings and insights on a phone' },
        rows: [[{ src: b('components'), alt: 'Interface components for savings, budgets and payments' }]],
      },
      {
        lead: { src: b('4'), alt: 'Willo brand cover with values, cards and app' },
        rows: [],
      },
    ],
  },
}
