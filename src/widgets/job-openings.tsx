import { BookmarkSimpleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { Fetched } from '@/ui/fetched'

export function JobOpenings() {
  const [saved, setSaved] = useState<string[]>([])
  return (
    <Fetched boxed path="/jobs" what={tr('The job openings')} empty={tr('Open jobs show up here.')} className="min-h-44">
      {(jobs) => (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => {
            const kept = saved.includes(job.id)
            return (
              <section key={job.id} aria-label={job.title} className="rounded-xl bg-panel p-5 ring-1 ring-line">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2>{job.title}</h2>
                    <p className="text-ink-2">{job.team}, {job.place}</p>
                  </div>
                  <Button look="quiet" icon className="-me-2 -mt-1.5" aria-label={tr('Save {title}', { title: job.title })} aria-pressed={kept} onClick={() => setSaved(kept ? saved.filter((id) => id !== job.id) : [...saved, job.id])}>
                    <BookmarkSimpleIcon weight={kept ? 'fill' : 'regular'} />
                  </Button>
                </div>
                <p className="mt-4">{job.pay}</p>
                <p className="text-ink-2">{tr('{hours}, apply by {closes}', { hours: job.hours, closes: day(job.closes) })}</p>
              </section>
            )
          })}
        </div>
      )}
    </Fetched>
  )
}
