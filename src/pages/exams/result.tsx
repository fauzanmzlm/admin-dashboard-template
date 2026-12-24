import { ArrowRightIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { type Exam, exams, isOpen, outcomeOf, scoreOf, type Try, tries } from '@/demo/exams'
import { mark, type Question } from '@/lib/exam'
import { count, day } from '@/lib/format'
import { Alert } from '@/ui/alert'
import { Avatar } from '@/ui/avatar'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { TextArea } from '@/ui/field'
import { Ring } from '@/ui/progress'
import { RadioPick } from '@/ui/radio'
import { Segments } from '@/ui/segments'
import { toast } from '@/ui/toast'
import { NoExam } from './intro'
import { best } from './mine'
import { Mark, Picture, pointsWord, Reviewed } from './parts'

export const toMark = (e: Exam, all: Try[]) => all.filter((t) => t.exam === e.id && outcomeOf(e, t) === 'To mark')

function Marking({ q, t, onDone }: { q: Extract<Question, { kind: 'long' }>; t: Try; onDone: () => void }) {
  const [points, setPoints] = useState<string | undefined>(t.given[q.id] === undefined ? undefined : String(t.given[q.id]))
  const [note, setNote] = useState(t.notes[q.id] ?? '')
  const [tried, setTried] = useState(false)
  const first = t.person.split(' ')[0]
  return (
    <form
      className="mt-2 grid gap-4 rounded-xl bg-side p-4 ring-1 ring-line sm:p-5"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (points === undefined) return
        const before = tries.get()
        tries.set((all) => all.map((x) => (x.id === t.id ? { ...x, given: { ...x.given, [q.id]: Number(points) }, notes: { ...x.notes, [q.id]: note.trim() } } : x)))
        toast(`${pointsWord(Number(points))} for ${first}`, { undo: () => tries.set(() => before) })
        onDone()
      }}
    >
      <div><p className="font-[560]">A good answer</p><p className="mt-0.5 max-w-prose text-ink-2">{q.model}</p></div>
      <RadioPick label="Points" look="chips" value={points} onChange={setPoints} error={tried && points === undefined ? 'Choose how many points it earns' : undefined} options={Array.from({ length: q.points + 1 }, (_, i) => ({ value: String(i), label: String(i) }))} />
      <TextArea label={`Note to ${first}`} mark="optional" rows={2} value={note} onChange={setNote} />
      <Button type="submit" className="justify-self-start">Save points</Button>
    </form>
  )
}

/** One person's answers. `manage` adds the marking, and always shows the right answers. */
function Result({ manage }: { manage?: boolean }) {
  const { id, tryId } = useParams()
  const all = tries.use()
  const every = exams.use()
  const [show, setShow] = useState('all')
  const [again, setAgain] = useState<string>()
  const t = all.find((x) => x.id === tryId)
  const e = every.find((x) => x.id === t?.exam)
  if (!t || !e || (manage && e.id !== id)) return <NoExam back={manage ? '/exams/manage' : undefined} />
  const { points, most, percent, waiting } = scoreOf(e, t)
  const is = outcomeOf(e, t)
  const reveal = manage || e.reveal
  const got = (q: Question) => t.given[q.id] ?? mark(q, t.replies[q.id])
  const lost = e.questions.filter((q) => (got(q) ?? q.points) < q.points)
  const rows = show === 'all' ? e.questions : lost
  const next = toMark(e, all).find((x) => x.id !== t.id)
  const first = t.person.split(' ')[0]
  const canRetry = !manage && is === 'Not passed' && isOpen(e) && best(e, all).length < e.tries
  return (
    <div className="max-w-3xl">
      <Breadcrumb items={manage ? [{ label: 'Manage exams', to: '/exams/manage' }, { label: e.title, to: `/exams/manage/${e.id}` }, { label: t.person }] : [{ label: 'My exams', to: '/exams/mine' }, { label: e.title, to: `/exams/mine/${e.id}` }, { label: 'Your answers' }]} />
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
        {manage ? <Avatar name={t.person} decorative /> : !waiting.length && <Ring label="Your score" value={percent} colour={is === 'Passed' ? 'var(--good)' : 'var(--act)'} />}
        <div className="me-auto min-w-0">
          <h1>{manage ? t.person : waiting.length ? 'Handed in' : is === 'Passed' ? 'You passed' : 'Not passed yet'}</h1>
          <p className="mt-1 text-ink-2">{waiting.length ? `${count(points)} points so far` : `${count(points)} of ${pointsWord(most)}`}, {e.pass}% to pass. {day(t.day)}, in {t.minutes} {t.minutes === 1 ? 'minute' : 'minutes'}.</p>
          {manage && <p className="mt-2"><Mark is={is} words={is === 'To mark' ? undefined : `${is}, ${percent}%`} /></p>}
        </div>
        {canRetry && <LinkButton to={`/exams/mine/${e.id}`}>Try again</LinkButton>}
        {manage && next && <LinkButton look={waiting.length ? 'secondary' : 'primary'} to={`/exams/manage/${e.id}/${next.id}`}>Next to mark<ArrowRightIcon aria-hidden className="rtl:-scale-x-100" /></LinkButton>}
      </div>
      {!manage && waiting.length > 0 && <div className="mt-6"><Alert title={waiting.length === 1 ? 'One answer still has to be read' : `${waiting.length} answers still have to be read`}>Someone reads it by hand. The rest is marked already, and you can look at it below.</Alert></div>}
      <div className="mt-9 mb-2 flex flex-wrap items-center justify-between gap-3">
        <h2>{manage ? 'Answers' : 'Your answers'}</h2>
        {lost.length > 0 && lost.length < e.questions.length && <Segments size="small" label="Show" value={show} onChange={setShow} options={[{ value: 'all', label: 'All' }, { value: 'lost', label: 'Points lost' }]} />}
      </div>
      {!reveal && <p className="mb-3 text-ink-2">The right answers stay hidden, because others still take this exam.</p>}
      {rows.length ? (
        <ol className="divide-y divide-line border-y border-line">
          {rows.map((q) => {
            const p = got(q)
            return (
              <li key={q.id} className="grid gap-3 py-6">
                <div className="flex justify-between gap-6">
                  <h3 className="text-base font-[560] text-pretty"><span className="text-ink-3">{e.questions.indexOf(q) + 1}.</span> {q.text}</h3>
                  <p className="shrink-0 text-ink-2">{p === undefined ? 'To mark' : `${count(p)} of ${count(q.points)}`}</p>
                </div>
                <Picture of={q.picture} size={72} />
                <Reviewed q={q} reply={t.replies[q.id]} reveal={reveal} />
                {t.notes[q.id] && <p className="rounded-lg bg-fill px-3.5 py-2.5"><span className="font-[560]">Note: </span>{t.notes[q.id]}</p>}
                {manage && q.kind === 'long' && (p !== undefined && again !== q.id
                  ? <Button look="secondary" size="small" className="justify-self-start" onClick={() => setAgain(q.id)}>Change the points</Button>
                  : <Marking key={t.id} q={q} t={t} onDone={() => setAgain(undefined)} />)}
              </li>
            )
          })}
        </ol>
      ) : <Empty title={`${manage ? first : 'You'} lost no points`} />}
    </div>
  )
}
export const MyResult = () => <Result />
export const TheirResult = () => <Result manage />
