import { useParams } from 'react-router'
import { draftName, exams, isOpen, minutesOf, outcomeOf, scoreOf, tries } from '@/demo/exams'
import { hasDraft } from '@/lib/draft'
import { count, day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Breadcrumb, Empty } from '@/ui/bits'
import { LinkButton } from '@/ui/button'
import { TextLink } from '@/ui/text-link'
import { best } from './mine'
import { Mark } from './parts'

export const NoExam = ({ back = '/exams/mine' }: { back?: string }) => <><h1>{tr('Exam not found')}</h1><Empty title={tr('There is no exam at this address')} action={<LinkButton to={back} look="secondary">{tr('See all exams')}</LinkButton>}>{tr('It may have been deleted, or the link is wrong.')}</Empty></>

export function ExamIntro() {
  const { id } = useParams()
  const all = tries.use()
  const e = exams.use().find((x) => x.id === id && x.state !== 'Draft')
  if (!e) return <NoExam />
  const mine = best(e, all)
  const left = Math.max(0, e.tries - mine.length)
  const going = hasDraft(draftName(e.id))
  const long = e.questions.some((q) => q.kind === 'long')
  const facts: [string, string][] = [
    [tr('Questions'), tr('{n}, for {questions} points', { n: e.questions.length, questions: count(e.questions.reduce((s, q) => s + q.points, 0)) })], [tr('Time'), minutesOf(e)], [tr('To pass'), tr('{pass}% or more', { pass: e.pass })],
    [tr('Tries'), e.tries === 1 ? tr('One') : tr('{left} of {tries} left', { left, tries: e.tries })], ...(e.until ? [[isOpen(e) ? tr('Open until') : tr('Closed on'), day(e.until)] as [string, string]] : []),
  ]
  return (
    <div className="max-w-2xl">
      <Breadcrumb items={[{ label: tr('My exams'), to: '/exams/mine' }, { label: e.title }]} />
      <h1 className="mt-4">{e.title}</h1>
      <p className="mt-1 text-ink-2">{e.about}</p>
      <dl className="mt-7 divide-y divide-line border-y border-line">
        {facts.map(([name, value]) => <div key={name} className="grid grid-cols-[8rem_1fr] py-2.5"><dt className="text-ink-2">{name}</dt><dd>{value}</dd></div>)}
      </dl>
      {isOpen(e) && left > 0 ? (
        <>
          <h2 className="mt-9">{tr('Before you start')}</h2>
          <ul className="mt-3 grid list-disc gap-1.5 ps-5 marker:text-ink-3">
            {e.minutes > 0 && <li>{tr('The clock starts when you press the button, and keeps going if you close the page.')}</li>}
            <li>{tr('Answers are kept on this device as you go, so a reload loses nothing.')}</li>
            <li>{tr('You can skip a question, flag it and come back.')}</li>
            {long && <li>{tr('A person reads the written answers, so your result can take a day or two.')}</li>}
          </ul>
          <LinkButton size="large" className="mt-7" to={`/exams/mine/${e.id}/take`}>{going ? tr('Go on where you stopped') : tr('Start the exam')}</LinkButton>
        </>
      ) : <p className="mt-7">{isOpen(e) ? tr('You have used every try. Ask Suresh if you need another.') : tr('This exam is closed.')}</p>}
      {mine.length > 0 && (
        <section aria-labelledby="tries" className="mt-10">
          <h2 id="tries">{tr('Your tries')}</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {mine.toSorted((a, b) => b.day.localeCompare(a.day)).map((t) => <li key={t.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 py-3"><span className="w-16">{day(t.day)}</span><Mark is={outcomeOf(e, t)} /><span className="text-ink-2">{outcomeOf(e, t) !== 'To mark' && `${scoreOf(e, t).percent}%`}</span><TextLink className="ms-auto" to={`/exams/mine/results/${t.id}`}>{tr('See answers')}</TextLink></li>)}
          </ul>
        </section>
      )}
    </div>
  )
}
