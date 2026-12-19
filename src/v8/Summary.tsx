import type { Project } from '@/data/content'

/** A project's summary line, with its client or product set in bold. */
export default function Summary({ project }: { project: Pick<Project, 'summary' | 'summaryStrong'> }) {
  const { summary, summaryStrong } = project
  const at = summaryStrong ? summary.indexOf(summaryStrong) : -1
  if (!summaryStrong || at < 0) return <>{summary}</>
  return (
    <>
      {summary.slice(0, at)}
      <b>{summaryStrong}</b>
      {summary.slice(at + summaryStrong.length)}
    </>
  )
}
