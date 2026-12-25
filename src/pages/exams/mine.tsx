import { me } from '@/brand'
import { draftName, type Exam, exams, isOpen, minutesOf, outcomeOf, scoreOf, type Try, tries } from '@/demo/exams'
import { today } from '@/demo/data'
import { daysBetween } from '@/lib/dates'
import { hasDraft } from '@/lib/draft'
import { day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Empty } from '@/ui/bits'
import { LinkButton } from '@/ui/button'
import { TextLink } from '@/ui/text-link'
import { Mark } from './parts'

export const best = (e: Exam, all: Try[]) => all.filter((t) => t.exam === e.id && t.person === me.name).sort((a, b) => scoreOf(e, b).percent - scoreOf(e, a).percent)

function Row({ exam: e, mine }: { exam: Exam; mine: Try[] }) {
  const top = mine[0]
  const left = e.tries - mine.length
  const going = hasDraft(draftName(e.id))
  const can = isOpen(e) && left > 0
  const days = e.until ? daysBetween(today, e.until) : 0
  return (
    <li className="flex flex-wrap items-center gap-x-8 gap-y-4 py-5">
      <div className="min-w-0 flex-1 basis-72">
        <h3 className="text-base font-[560]"><TextLink alone to={`/exams/mine/${e.id}`}>{e.title}</TextLink></h3>
        <p className="mt-0.5 max-w-prose text-ink-2">{e.about}</p>
        <p className="mt-2 text-[0.8125rem] text-ink-2">{tr('{n} questions, {e}, {pass}% to pass', { n: e.questions.length, e: minutesOf(e).toLowerCase(), pass: e.pass })}</p>
      </div>
      <div className="w-40">
        {top ? <><Mark is={outcomeOf(e, top)} /><p className="text-[0.8125rem] text-ink-2">{outcomeOf(e, top) === 'To mark' ? tr('Waiting for a person') : tr('{percent}% on {day}', { percent: scoreOf(e, top).percent, day: day(top.day) })}</p></> : going ? <><p className="font-[560]">{tr('Started')}</p><p className="text-[0.8125rem] text-ink-2">{tr('The clock is running')}</p></> : e.until && <><p>{tr('Until {until}', { until: day(e.until) })}</p><p className="text-[0.8125rem] text-ink-2">{tr('{days} days left', { days })}</p></>}
      </div>
      <div className="w-28 max-sm:w-full">
        {going && can ? <LinkButton to={`/exams/mine/${e.id}/take`} className="w-full" aria-label={tr('Go on, {title}', { title: e.title })}>{tr('Go on')}</LinkButton>
          : can && (!top || outcomeOf(e, top) === 'Not passed') ? <LinkButton to={`/exams/mine/${e.id}`} className="w-full" aria-label={`${top ? tr('Try again') : tr('Take it')}, ${e.title}`}>{top ? tr('Try again') : tr('Take it')}</LinkButton>
          : top && <LinkButton look="secondary" to={`/exams/mine/results/${top.id}`} className="w-full" aria-label={tr('See answers, {title}', { title: e.title })}>{tr('See answers')}</LinkButton>}
      </div>
    </li>
  )
}

export function MyExams() {
  const all = tries.use()
  const list = exams.use().filter((e) => e.state !== 'Draft').map((e) => ({ e, mine: best(e, all) }))
  const done = ({ e, mine }: (typeof list)[number]) => !!mine[0] && outcomeOf(e, mine[0]) !== 'Not passed'
  const todo = list.filter((x) => !done(x) && isOpen(x.e) && x.mine.length < x.e.tries)
  const rest = list.filter((x) => !todo.includes(x) && x.mine.length)
  return (
    <div className="max-w-5xl">
      <h1>{tr('My exams')}</h1>
      <p className="mt-1 text-ink-2">{todo.length ? tr('{n} to take.', { n: todo.length }) : tr('Nothing to take right now.')}</p>
      <section aria-labelledby="todo" className="mt-8">
        <h2 id="todo">{tr('To take')}</h2>
        {todo.length ? <ul className="mt-2 divide-y divide-line border-y border-line">{todo.map(({ e, mine }) => <Row key={e.id} exam={e} mine={mine} />)}</ul> : <Empty title={tr('You are up to date')}>{tr('New exams show up here, with the day they close.')}</Empty>}
      </section>
      {rest.length > 0 && (
        <section aria-labelledby="done" className="mt-10">
          <h2 id="done">{tr('Done')}</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">{rest.map(({ e, mine }) => <Row key={e.id} exam={e} mine={mine} />)}</ul>
        </section>
      )}
    </div>
  )
}
