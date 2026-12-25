import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { type Application, applications, blank, keep, type KindId, kindOf, kinds, seats, step } from '@/demo/applications'
import { today } from '@/demo/data'
import { pretend } from '@/demo/upload'
import { mayTake } from '@/lib/approvals'
import { addDays, longDate } from '@/lib/dates'
import { money } from '@/lib/format'
import { currencySign, tr } from '@/lib/i18n'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { DateField } from '@/ui/date-field'
import { Details } from '@/ui/details'
import { TextArea, TextField } from '@/ui/field'
import { FileSlots } from '@/ui/file-slots'
import { useLeaveGuard } from '@/ui/leave-guard'
import { Steps } from '@/ui/progress'
import { RadioPick } from '@/ui/radio'
import { toast } from '@/ui/toast'

type Problems = Partial<Record<'title' | 'place' | 'from' | 'amount' | 'why' | 'files' | 'true', string>>
const names = [tr('Kind'), tr('Details'), tr('Files'), tr('Check')]
const headings = [tr('What do you want to apply for?'), tr('Tell us about it'), tr('Add your files'), tr('Is everything right?')]

function problemsIn(at: number, a: Application, honest: boolean): Problems {
  if (at === 1)
    return {
      title: a.title.trim() ? undefined : tr('Give it a short name'), place: a.place.trim() ? undefined : tr('Say where it is'), why: a.why.trim() ? undefined : tr('Tell us why, in a sentence or two'),
      from: a.kind !== 'space' || a.from ? undefined : tr('Choose a day'), amount: a.kind !== 'grant' || (a.amount ?? 0) > 0 ? undefined : tr('Say how much you need'),
    }
  if (at === 2) return { files: kindOf(a.kind).files.every((f) => !f.need || a.files.some((x) => x.id === f.id)) ? undefined : tr('Add the files that are required') }
  if (at === 3) return { true: honest ? undefined : tr('Confirm this before you send') }
  return {}
}

/** Makes a new application, or changes one that was sent back. */
export function Apply() {
  const { id } = useParams()
  const old = applications.get().find((x) => x.id === id)
  if (id && (!old || !mayTake('send', old, 'applicant', seats.applicant.name)))
    return <><h1>{tr('This can’t be changed')}</h1><Empty title={tr('It is with someone who is reading it')} action={<LinkButton look="secondary" to={`/applications/${id}`}>{tr('Back to the application')}</LinkButton>} /></>
  return <Form old={old} />
}

function Form({ old }: { old?: Application }) {
  const go = useNavigate()
  const [start] = useState(() => old ?? blank('sign'))
  const [a, setA] = useState(start)
  const [at, setAt] = useState(old ? 1 : 0)
  const [problems, setProblems] = useState<Problems>({})
  const [honest, setHonest] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const moved = useRef(false)
  const { guard, letGo } = useLeaveGuard(a !== start)
  const kind = kindOf(a.kind)

  const set = (part: Partial<Application>) => { setA((now) => ({ ...now, ...part })); setProblems({}) }
  const move = (to: number) => { moved.current = true; setProblems({}); setAt(to) }
  // Tells screen reader users that the step has changed, and starts the keyboard at the top of it.
  useEffect(() => { if (moved.current) heading.current?.focus() }, [at])

  const next = () => {
    const found = problemsIn(at, a, honest)
    setProblems(found)
    if (Object.values(found).some(Boolean)) return void requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
    if (at < 3) return move(at + 1)
    keep(a)
    step(a.id, 'send', 'applicant')
    letGo()
    void go(`/applications/${a.id}`)
    toast(tr('Application sent'), { detail: tr('We answer within {n} working days.', { n: kind.days }) })
  }
  const later = () => {
    keep(a)
    letGo()
    void go('/applications')
    toast(tr('Draft kept'), { detail: tr('You find it in your applications.') })
  }

  return (
    <>
      {guard}
      <Breadcrumb items={[{ label: tr('Applications'), to: '/applications' }, { label: old ? old.id : tr('New') }]} />
      <h1 className="mt-4">{old ? tr('Change your application') : tr('New application')}</h1>
      <form ref={form} noValidate className="mt-7 grid max-w-2xl gap-8" onSubmit={(e) => { e.preventDefault(); next() }}>
        <Steps label={tr('Steps')} steps={names} at={at} />
        <div className="grid min-h-80 content-start gap-5 soft:rounded-xl soft:bg-panel soft:p-5 soft:ring-1 soft:ring-line soft:sm:p-6">
          <h2 ref={heading} tabIndex={-1} className="text-xl font-[540] tracking-tight outline-none">{headings[at]}</h2>
          {at === 0 && (
            <>
              <RadioPick<KindId> hideLabel label={tr('Kind')} value={a.kind} onChange={(k) => set({ kind: k, files: [] })} options={kinds.map((k) => ({ value: k.id, label: k.name, note: k.about }))} />
              <Details look="side" items={[{ name: tr('Fee'), value: kind.fee ? money(kind.fee) : tr('Free') }, { name: tr('Answer within'), value: tr('{n} working days', { n: kind.days }) }, { name: tr('Have ready'), value: kind.files.filter((f) => f.need).map((f) => f.name).join(', ') }]} />
            </>
          )}
          {at === 1 && (
            <>
              <TextField label={tr('Short name')} hint={tr('So you can find it again')} autoComplete="off" value={a.title} onValueChange={(title) => set({ title })} error={problems.title} />
              <TextField label={tr('Where')} autoComplete="off" value={a.place} onValueChange={(place) => set({ place })} error={problems.place} />
              {a.kind === 'space' && <DateField className="max-w-60" label={tr('First day')} hint={tr('At least three weeks from now')} today={today} min={addDays(today, 21)} value={a.from} onChange={(from) => set({ from })} error={problems.from} />}
              {a.kind === 'grant' && <TextField className="max-w-60" label={tr('Amount')} inputMode="numeric" before={currencySign} value={a.amount ? String(a.amount) : ''} onValueChange={(v) => set({ amount: Number(v.replace(/\D/g, '')) || undefined })} error={problems.amount} />}
              <TextArea label={tr('Why')} hint={tr('A sentence or two is enough')} value={a.why} onChange={(why) => set({ why })} error={problems.why} limit={600} />
            </>
          )}
          {at === 2 && (
            <>
              <FileSlots
                key={a.kind} label={kind.name} types={['.pdf', '.png', '.jpg']} limit={10} send={pretend} tried={!!problems.files}
                slots={kind.files.map((f) => { const have = a.files.find((x) => x.id === f.id); return { ...f, saved: have && [have] } })}
                onChange={(files) => set({ files: Object.entries(files).flatMap(([slot, f]) => (f ? [{ id: slot, name: f.name, size: f.size ?? 0 }] : [])) })}
              />
              {problems.files && <p role="alert" className="text-bad">{problems.files}</p>}
            </>
          )}
          {at === 3 && (
            <>
              <Details
                look="lines"
                items={[
                  { name: tr('Kind'), value: kind.name }, { name: tr('Short name'), value: a.title }, { name: tr('Where'), value: a.place }, ...(a.kind === 'space' ? [{ name: tr('First day'), value: a.from && longDate(a.from) }] : []),
                  ...(a.kind === 'grant' ? [{ name: tr('Amount'), value: a.amount && money(a.amount) }] : []), { name: tr('Why'), value: a.why }, { name: tr('Files'), value: a.files.map((f) => f.name).join(', ') }, { name: tr('Fee'), value: kind.fee ? money(kind.fee) : tr('Free') },
                ]}
              />
              <div>
                <Checkbox checked={honest} aria-invalid={!!problems.true} aria-describedby={problems.true ? 'honest-error' : undefined} onCheckedChange={(on) => { setHonest(on); setProblems({}) }}>{tr('Everything here is true, as far as I know.')}</Checkbox>
                {problems.true && <p id="honest-error" role="alert" className="mt-1.5 text-[0.8125rem] text-bad">{problems.true}</p>}
              </div>
            </>
          )}
        </div>
        <div className="flex flex-wrap justify-between gap-3">
          {at > 0 ? <Button look="secondary" onClick={() => move(at - 1)}>{tr('Back')}</Button> : <span />}
          <div className="flex gap-2">{!old || old.state === 'Draft' ? <Button look="quiet" disabled={!a.title.trim()} onClick={later}>{tr('Finish later')}</Button> : null}<Button type="submit">{at === 3 ? tr('Send') : tr('Continue')}</Button></div>
        </div>
      </form>
    </>
  )
}
