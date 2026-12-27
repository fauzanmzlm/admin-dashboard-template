import { FilePdfIcon, PencilSimpleIcon, PrinterIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { type Application, applications, dueOn, kindOf, seats, step, tickCheck } from '@/demo/applications'
import { isOver, mayTake, needsWhy, type Step } from '@/lib/approvals'
import { longDate, shortDate } from '@/lib/dates'
import { money } from '@/lib/format'
import { time, tr } from '@/lib/i18n'
import { fileSize } from '@/lib/uploads'
import { Alert } from '@/ui/alert'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { Details } from '@/ui/details'
import { Dialog } from '@/ui/dialog'
import { TextArea } from '@/ui/field'
import { Steps } from '@/ui/progress'
import { Section } from '@/ui/section'
import { Timeline } from '@/ui/timeline'
import { toast } from '@/ui/toast'
import { dueWords, SeatPicker, StateBadge, stepWords, useSeat } from './parts'

/** Asks for a note, and for a reason where the step needs one. */
function TakeStep({ a, what, close }: { a: Application; what: Step; close: () => void }) {
  const { now } = useSeat()
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)
  const words = stepWords[what]
  const why = needsWhy(what)
  const error = tried && why && !note.trim() ? tr('Say why, so they know what to do.') : undefined
  const go = () => {
    setTried(true)
    if (why && !note.trim()) return
    step(a.id, what, now, note)
    close()
    toast(`${words.past}: ${a.title}`)
  }
  return (
    <Dialog
      open onOpenChange={(open) => !open && close()} title={words.ask ?? words.button}
      intro={what === 'withdraw' ? tr('Nobody will look at it any more. This can’t be undone.') : what === 'approve' || what === 'reject' ? tr('This is final. {name} gets a letter with your name on it.', { name: a.applicant }) : undefined}
      actions={<><Button look="secondary" onClick={close}>{tr('Cancel')}</Button><Button look={what === 'reject' || what === 'withdraw' ? 'danger' : what === 'approve' ? 'success' : 'primary'} onClick={go}>{words.button}</Button></>}
    >
      {words.label && <TextArea label={words.label} mark={why ? undefined : 'optional'} value={note} onChange={setNote} error={error} limit={400} />}
    </Dialog>
  )
}

export function ApplicationPage() {
  const { id } = useParams()
  const go = useNavigate()
  const { now } = useSeat()
  const [asking, setAsking] = useState<Step>()
  const a = applications.use().find((x) => x.id === id)
  if (!a) return <><h1>{tr('Application not found')}</h1><Empty title={tr('There is no application with this number')} action={<LinkButton to="/applications" look="secondary">{tr('See all applications')}</LinkButton>} /></>

  const kind = kindOf(a.kind)
  const who = seats[now].name
  const free = (['withdraw', 'return', 'pass', 'recheck', 'reject', 'approve'] as Step[]).filter((s) => mayTake(s, a, now, who))
  const checking = mayTake('pass', a, now, who)
  const unticked = kind.checks.filter((c) => !a.ticked.includes(c.id)).length
  const back = a.past.findLast((x) => x.step === 'return' || x.step === 'reject' || x.step === 'approve')
  const due = dueOn(a)
  const own = now !== 'applicant' && a.applicant === who
  const at = a.state === 'Being checked' ? 1 : a.state === 'Waiting for a decision' ? 2 : a.state === 'Approved' || a.state === 'Turned down' ? 3 : 0
  const canEdit = mayTake('send', a, now, who)

  return (
    <>
      <Breadcrumb items={[{ label: tr('Applications'), to: '/applications' }, { label: a.id }]} />
      <div className="mt-4 mb-6 flex flex-wrap items-start justify-between gap-4">
        <div><h1>{a.title || tr('No name yet')}</h1><p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1"><StateBadge state={a.state} />{due && !isOver(a.state) && a.state !== 'Sent back' && <span className={dueWords(a)?.late ? 'text-bad' : 'text-ink-2'}>{tr('Answer due {day}, {words}', { day: shortDate(due), words: (dueWords(a)?.words ?? '').toLowerCase() })}</span>}</p></div>
        <div className="flex flex-wrap items-center gap-4"><SeatPicker />{a.state === 'Draft' && canEdit && <LinkButton to={`/applications/${a.id}/edit`}><PencilSimpleIcon aria-hidden />{tr('Go on writing')}</LinkButton>}</div>
      </div>

      {a.state !== 'Withdrawn' && <div className="mb-7 max-w-2xl"><Steps label={tr('How far it is')} steps={[tr('Sent'), tr('Checked'), tr('Decided')]} at={at} /></div>}

      {back && (a.state === 'Sent back' || isOver(a.state)) && a.state !== 'Withdrawn' && (
        <div className="mb-6 max-w-4xl">
          <Alert
            tone={a.state === 'Approved' ? 'good' : a.state === 'Turned down' ? 'bad' : 'warn'}
            title={a.state === 'Approved' ? tr('Approved by {who}', { who: back.who }) : a.state === 'Turned down' ? tr('Turned down by {who}', { who: back.who }) : tr('{who} sent it back', { who: back.who })}
            actions={a.state === 'Sent back' ? canEdit && <Button size="small" onClick={() => void go(`/applications/${a.id}/edit`)}><PencilSimpleIcon aria-hidden />{tr('Change and send again')}</Button> : <LinkButton size="small" look="secondary" to={`/applications/${a.id}/letter`}><PrinterIcon aria-hidden />{tr('Open the letter')}</LinkButton>}
          >
            {back.note}
          </Alert>
        </div>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-8 gap-y-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="grid min-w-0 gap-6">
          <Section title={now === 'applicant' ? tr('What you ask for') : tr('What they ask for')}>
            <Details
              look="lines"
              items={[
                { name: tr('Kind'), value: kind.name }, { name: tr('Applicant'), value: `${a.applicant}, ${a.company}` }, { name: tr('Email'), value: a.email, copy: a.email }, { name: tr('Where'), value: a.place },
                ...(a.kind === 'space' ? [{ name: tr('First day'), value: a.from && longDate(a.from) }] : []), ...(a.kind === 'grant' ? [{ name: tr('Amount'), value: a.amount && money(a.amount) }] : []),
                { name: tr('Why'), value: a.why }, { name: tr('Fee'), value: kind.fee ? money(kind.fee) : tr('Free') },
              ]}
            />
          </Section>
          <Section title={tr('Files')}>
            <ul className="divide-y divide-line">
              {kind.files.map((f) => {
                const file = a.files.find((x) => x.id === f.id)
                return (
                  <li key={f.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <FilePdfIcon aria-hidden size={22} className={file ? 'shrink-0 text-ink-2' : 'shrink-0 text-ink-3 opacity-50'} />
                    <div className="min-w-0 flex-1"><p className="font-[560]">{f.name}</p><p className="truncate text-[0.8125rem] text-ink-2">{file ? `${file.name}, ${fileSize(file.size)}` : f.need ? tr('Missing') : tr('Not given, and not required')}</p></div>
                  </li>
                )
              })}
            </ul>
          </Section>
          {now !== 'applicant' && (
            <Section title={tr('Checks')} words={checking ? tr('Tick each one before you pass it on.') : undefined}>
              <div className="grid gap-3">{kind.checks.map((c) => <Checkbox key={c.id} checked={a.ticked.includes(c.id)} disabled={!checking} onCheckedChange={(on) => tickCheck(a.id, on ? [...a.ticked, c.id] : a.ticked.filter((t) => t !== c.id))}>{c.name}</Checkbox>)}</div>
            </Section>
          )}
        </div>
        <div className="grid min-w-0 gap-6">
          {(free.length > 0 || own) && (
            <Section title={now === 'applicant' ? tr('Changed your mind?') : tr('Your turn')} look="quiet">
              {own ? <p className="text-ink-2">{tr('You wrote this one, so somebody else has to look at it.')}</p> : (
                <div className="grid gap-2">
                  {checking && unticked > 0 && <p className="mb-1 text-ink-2">{unticked === 1 ? tr('1 check left to tick.') : tr('{n} checks left to tick.', { n: unticked })}</p>}
                  {[...free].reverse().map((s, i) => <Button key={s} look={s === 'approve' ? 'success' : i === 0 && now !== 'applicant' ? 'primary' : s === 'reject' ? 'danger' : 'secondary'} disabled={s === 'pass' && unticked > 0} onClick={() => setAsking(s)}>{stepWords[s].button}</Button>)}
                </div>
              )}
            </Section>
          )}
          <Section title={tr('History')} look="plain">
            {a.past.length ? <Timeline label={tr('History')} moments={[...a.past].reverse().map((x) => ({ title: tr('{what} by {who}', { what: stepWords[x.step].past, who: x.who }), when: `${shortDate(x.day)}, ${time(x.time)}`, mark: stepWords[x.step].icon, tone: x.step === 'reject' ? 'bad' : x.step === 'approve' ? 'strong' : 'plain', children: x.note }))} /> : <p className="text-ink-2">{tr('Nothing has happened yet.')}</p>}
          </Section>
        </div>
      </div>
      {asking && <TakeStep a={a} what={asking} close={() => setAsking(undefined)} />}
    </>
  )
}
