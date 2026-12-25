import { BellIcon, CheckIcon, FileTextIcon, PaperPlaneTiltIcon, PencilSimpleIcon, PrinterIcon, TrashIcon } from '@phosphor-icons/react'
import { useNavigate, useParams } from 'react-router'
import { change, customerPath, invoices, nameOf, send, standingOf } from '@/demo/invoices'
import { useAccess } from '@/lib/access'
import { shortDate } from '@/lib/dates'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { TextLink } from '@/ui/text-link'
import { type Moment, Timeline } from '@/ui/timeline'
import { toast } from '@/ui/toast'
import { Paper } from './paper'
import { InvoiceMark, sendReminders, settle } from './parts'

export function InvoicePage() {
  // The Ready pages menu shows this one as an example.
  const { id = '2026-0912' } = useParams()
  const go = useNavigate()
  const { can } = useAccess()
  const i = invoices.use().find((x) => x.id === id)
  if (!i) return <><h1>Invoice not found</h1><Empty title="There is no invoice with this number" action={<LinkButton to="/invoices" look="secondary">See all invoices</LinkButton>}>It may have been a draft that was sent or deleted.</Empty></>
  const draft = i.state === 'Draft'
  const standing = standingOf(i)
  const story: Moment[] = [
    ...(i.paid ? [{ title: 'Paid', when: shortDate(i.paid), mark: <CheckIcon weight="bold" />, tone: 'strong' as const }] : []),
    ...i.reminded.map((d) => ({ title: 'Reminder sent', when: shortDate(d), mark: <BellIcon /> })).reverse(),
    ...(draft ? [] : [{ title: `Sent to ${i.customer}`, when: shortDate(i.day), mark: <PaperPlaneTiltIcon /> }]),
    { title: draft ? 'Draft started' : 'Written', when: shortDate(i.day), mark: <FileTextIcon />, children: i.order && `From order ${i.order}` },
  ]
  return (
    <>
      <div className="print:hidden">
        <Breadcrumb items={[{ label: 'Invoices', to: '/invoices' }, { label: draft ? 'Draft' : i.id }]} />
        <div className="mt-4 mb-6 flex flex-wrap items-center gap-2">
          <div className="me-auto"><h1>{nameOf(i)}</h1><p className="mt-1.5"><InvoiceMark invoice={i} /></p></div>
          <Button look="secondary" onClick={() => window.print()}><PrinterIcon aria-hidden />Print or save</Button>
          {draft && (
            <>
              {can('invoices', 'delete') && <Button look="danger" onClick={() => { const undo = change((all) => all.filter((x) => x.id !== i.id)); void go('/invoices'); toast('Draft deleted', { undo }) }}><TrashIcon aria-hidden />Delete</Button>}
              {can('invoices', 'change') && <><LinkButton look="secondary" to={`/invoices/${i.id}/edit`}><PencilSimpleIcon aria-hidden />Change</LinkButton>
              <Button onClick={() => { const number = send(i.id); void go(`/invoices/${number}`, { replace: true }); toast(`Invoice ${number} sent to ${i.customer}`) }}><PaperPlaneTiltIcon aria-hidden />Send</Button></>}
            </>
          )}
          {i.state === 'Sent' && can('invoices', 'change') && (
            <>
              <Button look={standing === 'Late' ? 'primary' : 'secondary'} onClick={() => sendReminders([i])}><BellIcon aria-hidden />Send reminder</Button>
              <Button look={standing === 'Late' ? 'secondary' : 'primary'} onClick={() => settle([i])}><CheckIcon aria-hidden />Mark as paid</Button>
            </>
          )}
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,56rem)_16rem]">
        <Paper invoice={i} />
        <aside aria-label="What happened" className="print:hidden">
          <h2 className="mb-4">What happened</h2>
          <Timeline label="What happened" moments={story} />
          <p className="mt-6 border-t border-line pt-4"><TextLink to={customerPath(i.customer)}>See {i.customer}</TextLink></p>
        </aside>
      </div>
    </>
  )
}
