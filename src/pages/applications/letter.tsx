import { PrinterIcon } from '@phosphor-icons/react'
import { useParams } from 'react-router'
import { applications, kindOf, seats, sentOn } from '@/demo/applications'
import { longDate, shortDate } from '@/lib/dates'
import { money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { Letter } from '@/ui/letter'

/** The answer on paper, for the applicant to keep. */
export function ApplicationLetter() {
  const { id } = useParams()
  const a = applications.use().find((x) => x.id === id)
  const end = a?.past.at(-1)
  if (!a || !end || (a.state !== 'Approved' && a.state !== 'Turned down'))
    return <><h1>{tr('No letter yet')}</h1><Empty title={tr('The letter comes with the decision')} action={<LinkButton look="secondary" to={a ? `/applications/${a.id}` : '/applications'}>{tr('Back')}</LinkButton>} /></>
  const kind = kindOf(a.kind)
  const yes = a.state === 'Approved'
  return (
    <>
      <div className="print:hidden">
        <Breadcrumb items={[{ label: tr('Applications'), to: '/applications' }, { label: a.id, to: `/applications/${a.id}` }, { label: tr('Letter') }]} />
        <div className="mt-4 mb-6 flex flex-wrap items-center justify-between gap-4"><h1>{tr('Letter for {name}', { name: a.applicant })}</h1><Button onClick={() => window.print()}><PrinterIcon aria-hidden />{tr('Print or save as PDF')}</Button></div>
      </div>
      <Letter
        label={tr('Letter')} title={yes ? tr('Your application is approved') : tr('Your application was turned down')} facts={[[tr('Number'), a.id], [tr('Date'), shortDate(end.day)]]}
        signers={[{ as: tr('Decided by'), name: end.who, job: seats.manager.job, day: shortDate(end.day) }]} end={tr('Keep this letter. Questions? Mention {id}.', { id: a.id })}
      >
        <div className="grid max-w-prose gap-4">
          <p>{a.applicant}<br />{a.company}</p>
          <p>{tr('On {day} you applied for a {kind}: {title}.', { day: longDate(sentOn(a) ?? end.day), kind: kind.name.toLowerCase(), title: a.title })}</p>
          <p>{yes ? tr('We are glad to say yes.') : tr('We are sorry to say no.')} {end.note}</p>
          {yes && a.amount && <p>{tr('You get {amount}, paid within 14 days.', { amount: money(a.amount) })}</p>}
          {yes && !a.amount && <p>{tr('It covers this place: {place}.', { place: a.place })}{a.from && ` ${tr('It starts on {day}.', { day: longDate(a.from) })}`}</p>}
          {!yes && <p>{tr('You can apply again at any time. If you disagree, write to us within 30 days.')}</p>}
        </div>
      </Letter>
    </>
  )
}
