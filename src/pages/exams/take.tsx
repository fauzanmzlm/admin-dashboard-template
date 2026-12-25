import { ArrowLeftIcon, ArrowRightIcon, FlagIcon, ListNumbersIcon, TimerIcon } from '@phosphor-icons/react'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Mark as Logo, me } from '@/brand'
import { today } from '@/demo/data'
import { draftName, type Exam, exams, isOpen, tries } from '@/demo/exams'
import { cx } from '@/lib/cx'
import { useDraft } from '@/lib/draft'
import { answered, type Replies, shuffle } from '@/lib/exam'
import { tr } from '@/lib/i18n'
import { Button, LinkButton } from '@/ui/button'
import { Dialog, DialogClose } from '@/ui/dialog'
import { Offcanvas } from '@/ui/offcanvas'
import { toast } from '@/ui/toast'
import { best } from './mine'
import { Ask, hints, Picture, pointsWord } from './parts'

type Sitting = { began: number; at: number; replies: Replies; flags: string[] }
const start: Sitting = { began: 0, at: 0, replies: {}, flags: [] }

/** Counts down to a moment, not by adding up seconds, so a sleeping laptop can't stop it. */
function Clock({ ends, onEnd }: { ends: number; onEnd: () => void }) {
  const [now, setNow] = useState(Date.now)
  const over = useEffectEvent(onEnd)
  useEffect(() => {
    const tick = () => {
      setNow(Date.now())
      if (Date.now() >= ends) over()
    }
    tick()
    const timer = setInterval(tick, 500)
    return () => clearInterval(timer)
  }, [ends])
  const left = Math.max(0, Math.ceil((ends - now) / 1000))
  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
  // Screen readers hear only two warnings, not every second.
  const warn = left <= 60 ? tr('One minute left') : left <= 300 ? tr('Five minutes left') : ''
  return (
    <>
      <span role="timer" aria-label={tr('Time left {time}', { time })} className={cx('flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-[560] tabular-nums', left <= 60 ? 'bg-bad-fill text-bad' : left <= 300 && 'bg-fill')}><TimerIcon aria-hidden size={18} />{time}</span>
      <span role="status" className="sr-only">{warn}</span>
    </>
  )
}

function Paper({ exam }: { exam: Exam }) {
  const go = useNavigate()
  const { value: s, set, clear, state } = useDraft(draftName(exam.id), start)
  const done = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const [asking, setAsking] = useState(false)
  const [listing, setListing] = useState(false)
  const begin = useEffectEvent(() => { if (!s.began) set({ began: Date.now() }) })
  useEffect(() => begin(), [])

  const seed = `${exam.id}${s.began}`
  const questions = exam.shuffle ? shuffle(exam.questions, seed) : exam.questions
  const at = Math.min(s.at, questions.length - 1)
  const q = questions[at]
  const open = questions.filter((x) => !answered(x, s.replies[x.id]))
  const flagged = questions.filter((x) => s.flags.includes(x.id))

  const move = (to: number) => {
    set({ at: to })
    setListing(false)
    setAsking(false)
    // The new question is read out, and the keyboard starts at the top of it.
    setTimeout(() => { heading.current?.focus({ preventScroll: true }); window.scrollTo(0, 0) })
  }
  const handIn = (late: boolean) => {
    if (done.current || !s.began) return
    done.current = true
    const id = `${exam.id}-${crypto.randomUUID().slice(0, 8)}`
    const minutes = Math.max(1, Math.round((Date.now() - s.began) / 60000))
    tries.set((all) => [...all, { id, exam: exam.id, person: me.name, day: today, minutes: exam.minutes ? Math.min(minutes, exam.minutes) : minutes, replies: s.replies, given: {}, notes: {} }])
    clear()
    if (late) toast(tr('Time is up'), { detail: tr('We handed in everything you had.') })
    void go(`/exams/mine/results/${id}`, { replace: true })
  }

  const numbers = (
    <nav aria-label={tr('Questions')}>
      <ol className="grid grid-cols-[repeat(auto-fill,2.5rem)] gap-2">
        {questions.map((x, i) => {
          const [has, flag] = [answered(x, s.replies[x.id]), s.flags.includes(x.id)]
          return (
            <li key={x.id}>
              <button type="button" aria-current={i === at ? 'step' : undefined} aria-label={tr('Question {i}, {x}{x2}', { i: i + 1, x: has ? tr('answered') : tr('not answered'), x2: flag ? tr(', flagged') : '' })} onClick={() => move(i)} className={cx('relative grid size-10 place-items-center rounded-lg font-[560] ring-inset', has ? 'bg-act text-on-act hover:bg-act-hover' : 'ring-1 ring-edge hover:bg-fill', i === at && 'outline-2 outline-offset-2 outline-ink')}>
                {i + 1}
                {flag && <FlagIcon aria-hidden weight="fill" size={14} className="absolute -end-1.5 -top-1.5 rounded-full bg-bg p-px text-warn" />}
              </button>
            </li>
          )
        })}
      </ol>
      <p className="mt-4 text-ink-2">{tr('{n} of {n2} answered', { n: questions.length - open.length, n2: questions.length })}</p>
    </nav>
  )
  const jump = (list: typeof questions) => <span className="inline-flex flex-wrap gap-x-2">{list.map((x) => <button key={x.id} type="button" onClick={() => move(questions.indexOf(x))} className="rounded font-[560] underline underline-offset-4">{questions.indexOf(x) + 1}</button>)}</span>

  if (!q) return null
  const flag = s.flags.includes(q.id)
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-bg">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:gap-3 sm:px-8">
          <span className="max-sm:hidden"><Logo /></span>
          <h1 className="me-auto truncate text-base font-[560] tracking-normal">{exam.title}</h1>
          {exam.minutes > 0 && s.began > 0 && <Clock ends={s.began + exam.minutes * 60000} onEnd={() => handIn(true)} />}
          <Offcanvas title={tr('Questions')} side="bottom" open={listing} onOpenChange={setListing} trigger={<Button look="secondary" icon aria-label={tr('All questions')} className="lg:hidden"><ListNumbersIcon /></Button>}>{numbers}</Offcanvas>
          <Button look="secondary" onClick={() => setAsking(true)}>{tr('Hand in')}</Button>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-x-16 px-4 pt-8 pb-28 sm:px-8 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_14rem]">
        <main className="w-full max-w-2xl min-w-0">
          <p className="flex justify-between gap-4 text-ink-2"><span>{tr('Question {at} of {n}', { at: at + 1, n: questions.length })}</span><span>{pointsWord(q.points)}</span></p>
          <h2 ref={heading} tabIndex={-1} className="mt-2 text-xl leading-snug font-[540] tracking-tight text-balance outline-none sm:text-2xl">{q.text}</h2>
          {hints[q.kind] && <p className="mt-2 text-ink-2">{hints[q.kind]}</p>}
          <div className="mt-6 grid gap-6">
            <Picture of={q.picture} />
            <div key={q.id}><Ask q={q} seed={seed} mix={exam.shuffle} reply={s.replies[q.id]} onReply={(r) => set({ replies: { ...s.replies, [q.id]: r } })} /></div>
          </div>
        </main>
        <aside aria-label={tr('Overview')} className="max-lg:hidden"><div className="sticky top-28">{numbers}{state === 'failed' && <p className="mt-3 text-warn">{tr('This browser won\'t keep your answers after a reload.')}</p>}</div></aside>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-bg">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="flex max-w-2xl items-center gap-2 py-3">
            <Button look="secondary" disabled={at === 0} onClick={() => move(at - 1)}><ArrowLeftIcon aria-hidden className="rtl:-scale-x-100" />{tr('Back')}</Button>
            <Button look="quiet" aria-pressed={flag} onClick={() => set({ flags: flag ? s.flags.filter((x) => x !== q.id) : [...s.flags, q.id] })}><FlagIcon aria-hidden weight={flag ? 'fill' : 'regular'} className={flag ? 'text-warn' : undefined} />{flag ? tr('Flagged') : tr('Flag')}</Button>
            {at < questions.length - 1 ? <Button className="ms-auto" onClick={() => move(at + 1)}>{tr('Next')}<ArrowRightIcon aria-hidden className="rtl:-scale-x-100" /></Button> : <Button className="ms-auto" onClick={() => setAsking(true)}>{tr('Finish')}</Button>}
          </div>
        </div>
      </div>
      <Dialog open={asking} onOpenChange={setAsking} title={tr('Hand in your answers?')} intro={tr('You can\'t change them afterwards.')} actions={<><DialogClose render={<Button look="secondary">{tr('Keep going')}</Button>} /><Button onClick={() => handIn(false)}>{tr('Hand in')}</Button></>}>
        <dl className="grid gap-2 pb-1">
          <div className="flex flex-wrap gap-x-3"><dt>{open.length ? tr('Not answered: {n}', { n: open.length }) : tr('Every question has an answer.')}</dt><dd>{jump(open)}</dd></div>
          {flagged.length > 0 && <div className="flex flex-wrap gap-x-3"><dt>{tr('Flagged: {n}', { n: flagged.length })}</dt><dd>{jump(flagged)}</dd></div>}
        </dl>
      </Dialog>
    </div>
  )
}

export function TakeExam() {
  const { id } = useParams()
  // Looked up once, so handing in the last try doesn't swap the page before it moves on.
  const [exam] = useState(() => exams.get().find((e) => e.id === id))
  const [allowed] = useState(() => !!exam && exam.questions.length > 0 && isOpen(exam) && best(exam, tries.get()).length < exam.tries)
  if (exam && allowed) return <Paper exam={exam} />
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-3 p-6 text-center">
      <Link to="/" aria-label={tr('Go to the dashboard')}><Logo size={36} /></Link>
      <h1 className="mt-2">{tr('You can\'t take this exam')}</h1>
      <p className="max-w-sm text-ink-2">{tr('It is closed, you have used every try, or the link is wrong.')}</p>
      <LinkButton look="secondary" className="mt-2" to="/exams/mine">{tr('Go to my exams')}</LinkButton>
    </main>
  )
}
