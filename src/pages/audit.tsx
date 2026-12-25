import { ArrowRightIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { today } from '@/demo/audit'
import { audit, type AuditEvent, type Did } from '@/lib/audit'
import { shortDate } from '@/lib/dates'
import { time, tr } from '@/lib/i18n'
import { Badge } from '@/ui/badge'
import { LinkButton } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Details } from '@/ui/details'
import { Offcanvas } from '@/ui/offcanvas'
import { Table } from '@/ui/table'

const tones: Partial<Record<Did, 'good' | 'bad' | 'warn'>> = { Refused: 'bad', Deleted: 'warn' }
const Mark = ({ did }: { did: Did }) => <Badge tone={tones[did]}>{tr(did)}</Badge>
const summary = (e: AuditEvent) => (e.changes?.length ? e.changes.map((c) => c.name).join(', ') : e.note)

/** One line of the log with the old and new values side by side. */
function Event({ e }: { e: AuditEvent }) {
  return (
    <div className="grid gap-6 pb-4">
      <Details items={[{ name: tr('When'), value: <bdi>{shortDate(e.day)}, {time(e.time)}</bdi> }, { name: tr('Who'), value: e.who }, { name: tr('What'), value: <Mark did={e.did} /> }, { name: tr('Part'), value: e.part }, { name: tr('Device'), value: e.device }, { name: tr('IP address'), value: e.ip, copy: e.ip }, { name: tr('Line'), value: e.id }]} />
      {e.changes && (
        <Table caption={tr('What changed')} showCaption dense>
          <thead><tr><th scope="col">{tr('Value')}</th><th scope="col">{tr('Before')}</th><th scope="col">{tr('After')}</th></tr></thead>
          <tbody>{e.changes.map((c) => <tr key={c.name}><th scope="row" className="font-[450]">{c.name}</th><td className="text-ink-2">{c.before ? <del>{c.before}</del> : tr('Nothing')}</td><td className="font-[560]">{c.after ? <ins className="no-underline">{c.after}</ins> : tr('Nothing')}</td></tr>)}</tbody>
        </Table>
      )}
      {e.note && <p>{e.note}</p>}
      {e.to && <LinkButton look="secondary" to={e.to} className="justify-self-start">{tr('Go to it')}<ArrowRightIcon aria-hidden className="rtl:-scale-x-100" /></LinkButton>}
    </div>
  )
}

export function AuditLog() {
  const events = audit.use()
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState<AuditEvent>()
  const show = (e: AuditEvent) => { setShown(e); setOpen(true) }
  const refused = events.filter((e) => e.did === 'Refused').length
  const columns: Column<AuditEvent>[] = [
    { id: 'when', header: tr('When'), width: 160, value: (e) => `${e.day} ${e.time}`, cell: (e) => <bdi className="whitespace-nowrap">{shortDate(e.day)}, {time(e.time)}</bdi>, filter: 'date', filterBy: (e) => e.day },
    { id: 'who', header: tr('Who'), width: 150, value: (e) => e.who, filter: 'choice' },
    { id: 'did', header: tr('What'), width: 120, value: (e) => tr(e.did), cell: (e) => <Mark did={e.did} />, filter: 'choice' },
    { id: 'thing', header: tr('To what'), width: 230, value: (e) => e.thing, cell: (e) => <button type="button" onClick={() => show(e)} className="rounded text-start font-[560] underline-offset-4 [overflow-wrap:anywhere] soft:text-link hover:underline">{e.thing}</button> },
    { id: 'part', header: tr('Part'), width: 120, value: (e) => e.part, filter: 'choice' },
    { id: 'changes', header: tr('Changed'), width: 210, value: (e) => summary(e) ?? '', cell: (e) => <span className="line-clamp-2 text-ink-2">{summary(e)}</span> },
    { id: 'device', header: tr('Device'), width: 150, value: (e) => e.device, hidden: true, filter: 'choice' },
    { id: 'ip', header: tr('IP address'), width: 130, value: (e) => e.ip, hidden: true },
  ]
  return (
    <>
      <div className="mb-6 max-w-prose">
        <h1>{tr('Audit log')}</h1>
        <p className="mt-1 text-ink-2">{tr('Who changed what, and when. Nobody can change or remove a line, not even an owner.')} {refused > 0 && tr('{n} attempts were refused lately.', { n: refused })}</p>
      </div>
      <DataTable
        label={tr('Audit log')} rows={events} columns={columns} getId={(e) => e.id} nameRow={(e) => e.thing} sort={{ id: 'when', desc: true }} pageSize={12} sizes={[12, 25, 50]} search={tr('Person, thing or value')} choose askExport file="audit-log" rules={{ today }}
        tint={(e) => (e.did === 'Refused' ? 'bad' : undefined)}
        card={(e) => <><p className="flex items-center justify-between gap-2"><Mark did={e.did} /><span className="text-[0.8125rem] text-ink-2"><bdi>{shortDate(e.day)}, {time(e.time)}</bdi></span></p><button type="button" onClick={() => show(e)} className="mt-2.5 rounded text-start font-[560] [overflow-wrap:anywhere] soft:text-link">{e.thing}</button><p className="text-ink-2">{e.who}</p></>}
      />
      <Offcanvas open={open} onOpenChange={setOpen} wide title={shown?.thing ?? ''}>{shown && <Event e={shown} />}</Offcanvas>
    </>
  )
}
