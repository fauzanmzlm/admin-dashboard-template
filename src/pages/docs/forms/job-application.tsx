import { useRef, useState } from 'react'
import { pretend } from '@/demo/upload'
import { useDraft } from '@/lib/draft'
import { goToFirstProblem } from '@/lib/first-problem'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { TextArea, TextField } from '@/ui/field'
import { FileSlots } from '@/ui/file-slots'
import { RadioPick } from '@/ui/radio'
import { RowsField } from '@/ui/rows-field'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Ask only what you need to decide on a first talk. Keep what people write, because few finish in one go. Say how long you keep their details.',
  examples: [{ show: 'Apply', title: 'Glaze painter, Porto', note: 'The answers stay on this device until they are sent. Files have to be added again after a reload.', wide: true }],
}

type Job = { id: string; what: string; where: string; years: string }
const start = { name: '', email: '', jobs: [{ id: 'first', what: '', where: '', years: '' }] as Job[], begin: '', why: '' }

export function Apply() {
  const form = useRef<HTMLFormElement>(null)
  const { value: a, set, state, clear } = useDraft('job-application', start)
  const [cv, setCv] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [tried, setTried] = useState(false)
  // Starts the file box afresh once everything is sent.
  const [round, setRound] = useState(0)
  const missing = {
    name: a.name.trim() ? undefined : 'Enter your name',
    email: /^\S+@\S+\.\S+$/.test(a.email) ? undefined : 'Enter an email address, so we can answer',
    cv: cv ? undefined : 'Add your CV',
    begin: a.begin ? undefined : 'Choose when you could start',
    agreed: agreed ? undefined : 'Tick the box so we may read it',
  }
  const row = 'grid gap-x-10 gap-y-4 py-7 first:pt-0 md:grid-cols-[13rem_minmax(0,1fr)]'

  return (
    <form
      ref={form}
      noValidate
      className="divide-y divide-line"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (Object.values(missing).some(Boolean)) return goToFirstProblem(form.current)
        clear()
        setAgreed(false)
        setCv(false)
        setTried(false)
        setRound(round + 1)
        toast('Application sent', { detail: 'We answer everyone within two weeks.' })
      }}
    >
      <section className={row}>
        <h3 className="text-base font-[560]">About you</h3>
        <div className="grid max-w-md gap-4">
          <TextField label="Name" autoComplete="name" value={a.name} onValueChange={(name) => set({ name })} error={tried ? missing.name : undefined} />
          <TextField label="Email" type="email" autoComplete="email" value={a.email} onValueChange={(email) => set({ email })} error={tried ? missing.email : undefined} />
        </div>
      </section>
      <section className={row}>
        <div><h3 className="text-base font-[560]">Your work</h3><p className="text-ink-2">Newest first. A course or a hobby counts too.</p></div>
        <div className="grid max-w-xl gap-6">
          <RowsField<Job> label="Jobs" one="job" min={0} max={5} rows={a.jobs} onChange={(jobs) => set({ jobs })} blank={() => ({ id: crypto.randomUUID(), what: '', where: '', years: '' })}>
            {(job, change) => (
              <div className="grid gap-3 sm:grid-cols-[1fr_1fr_7rem]">
                <TextField label="What" autoComplete="off" value={job.what} onValueChange={(what) => change({ what })} />
                <TextField label="Where" autoComplete="off" value={job.where} onValueChange={(where) => change({ where })} />
                <TextField label="Years" autoComplete="off" placeholder="2021 to 2024" value={job.years} onValueChange={(years) => change({ years })} />
              </div>
            )}
          </RowsField>
          <FileSlots
            key={round} label="Your files" types={['.pdf', '.jpg', '.png']} limit={10} send={pretend} tried={tried} onChange={(files) => setCv(!!files.cv)}
            slots={[{ id: 'cv', name: 'CV', need: true, types: ['.pdf'], hint: 'A PDF, up to 10 MB' }, { id: 'work', name: 'Photo of your work', hint: 'Something you painted, on any surface' }, { id: 'letter', name: 'Reference letter' }]}
          />
        </div>
      </section>
      <section className={row}>
        <h3 className="text-base font-[560]">The job</h3>
        <div className="grid max-w-md gap-5">
          <RadioPick label="When could you start?" look="chips" value={a.begin || undefined} onChange={(begin) => set({ begin })} error={tried ? missing.begin : undefined} options={[{ value: 'now', label: 'At once' }, { value: 'month', label: 'In a month' }, { value: 'later', label: 'Later' }]} />
          <TextArea label="Why painting tiles?" mark="optional" hint="A few lines are plenty" rows={4} value={a.why} onChange={(why) => set({ why })} />
          <div>
            <Checkbox checked={agreed} onCheckedChange={setAgreed} aria-invalid={tried && !agreed} aria-describedby={tried && !agreed ? 'agree-error' : undefined}>Keep my details for six months</Checkbox>
            {tried && missing.agreed && <p id="agree-error" className="mt-1.5 text-[0.8125rem] text-bad">{missing.agreed}</p>}
          </div>
        </div>
      </section>
      <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-3 pt-6">
        <p role="status" className="me-auto text-[0.8125rem] text-ink-2">{{ untouched: '', restored: 'We kept what you wrote last time', saving: 'Saving', saved: 'Saved on this device', failed: "This browser won't let us save your answers" }[state]}</p>
        {state !== 'untouched' && <Button look="quiet" onClick={clear}>Start over</Button>}
        <Button type="submit">Send application</Button>
      </div>
    </form>
  )
}
