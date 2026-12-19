import type { Project } from '@/data/content'
import type { CaseMedia, Plate } from '@/v8/cases'

const shot = (n: number, alt: string): Plate => ({
  src: `${import.meta.env.BASE_URL}images/placeholder-${((n - 1) % 5) + 1}.jpg`,
  alt,
})

/**
 * Dummy case study for projects that are not written up yet. It fills every
 * module of the template, so the page shows the full story shape.
 */
export function placeholderCase(project: Project, seed: number): { project: Project; media: CaseMedia } {
  const n = (k: number) => seed + k
  return {
    project: {
      ...project,
      caseStudy: {
        challenge: {
          heading: 'The problem, stated in one line.',
          body: [
            'Placeholder: describe the situation before the work began. Who was struggling, with what, and why it mattered to the business.',
            'Placeholder: name the constraint that made it hard, such as time, technology, organisation or trust.',
          ],
          metrics: [{ value: '00%', label: 'Placeholder baseline metric that frames the problem' }],
          image: { ...shot(n(1), 'Placeholder screenshot of the previous experience'), caption: 'Placeholder: the experience before the redesign' },
        },
        impact: {
          heading: 'The outcome, stated in one line.',
          body: ['Placeholder: summarise what changed for customers and the business once the work shipped.'],
          metrics: [
            { value: '0.0', label: 'Placeholder satisfaction score' },
            { value: '00%', label: 'Placeholder adoption uplift' },
            { value: '$0M', label: 'Placeholder revenue impact' },
          ],
          quote: { text: 'Placeholder quote from a leader or customer about the difference the work made.', author: 'Name Surname, Role' },
          press: [
            {
              publication: 'Publication',
              title: 'Placeholder press headline about the launch',
              href: 'https://example.com',
              excerpt: 'Placeholder excerpt from the coverage.',
            },
          ],
        },
      },
      sections: [
        { heading: 'First feature', body: ['Placeholder: what the feature does, the insight behind it and the decision that shaped it.'] },
        { heading: 'Second feature', body: ['Placeholder: how this feature builds on the first and what it unlocked for people.'] },
        { heading: 'Third feature', body: ['Placeholder: the detail or system that brought the experience together.'] },
      ],
      learnt: [
        'Placeholder: the most important lesson from the project, written as a short reflection.',
        'Placeholder: what you would do differently next time.',
      ],
    },
    media: {
      hero: { src: project.hero, alt: `${project.title} placeholder hero image` },
      chapters: [0, 1, 2].map((c) => ({
        lead: shot(n(c * 3 + 2), `Placeholder image for feature ${c + 1}`),
        rows: [[shot(n(c * 3 + 3), `Placeholder detail for feature ${c + 1}`), shot(n(c * 3 + 4), `Placeholder detail for feature ${c + 1}`)]],
      })),
    },
  }
}
