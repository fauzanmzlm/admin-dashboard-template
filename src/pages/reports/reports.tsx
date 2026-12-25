import { DownloadSimpleIcon, PrinterIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { brand, me } from '@/brand'
import { today } from '@/demo/data'
import { lastDay, monthly, report, type ReportId, reportNames } from '@/demo/reports'
import { seats } from '@/demo/applications'
import { record } from '@/lib/audit'
import { saveFile, toCsv } from '@/lib/csv'
import { shortDate } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { TextArea, TextField } from '@/ui/field'
import { Letter, type Signer } from '@/ui/letter'
import { PeriodField } from '@/ui/period-field'
import { Section } from '@/ui/section'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { NumberCell, NumberHead, Table } from '@/ui/table'

const ids = Object.keys(reportNames) as ReportId[]
const signersFor: Record<'0' | '1' | '2' | '3', Signer[]> = {
  0: [],
  1: [{ as: tr('Prepared by'), name: me.name, job: tr('Owner') }],
  2: [{ as: tr('Prepared by'), name: seats.officer.name, job: tr('Officer') }, { as: tr('Approved by'), name: me.name, job: tr('Owner') }],
  3: [{ as: tr('Prepared by'), name: seats.officer.name, job: tr('Officer') }, { as: tr('Checked by'), name: seats.manager.name, job: tr('Manager') }, { as: tr('Approved by') }],
}

/** Choose what goes on the paper at the side, and see it change. Printing leaves out everything but the paper. */
export function Reports() {
  const { kind } = useParams()
  const go = useNavigate()
  const id = ids.find((i) => i === kind) ?? 'sales'
  const [month, setMonth] = useState('2026-12-01')
  const [head, setHead] = useState(true)
  const [signs, setSigns] = useState<keyof typeof signersFor>('2')
  const [note, setNote] = useState('')
  const [number, setNumber] = useState('R-2026-118')
  const r = report(id, month)
  const log = (thing: string) => record({ day: today, time: '14:24', who: me.name, did: 'Downloaded', part: tr('Reports'), thing, to: `/reports/${id}` })
  const save = () => {
    saveFile(`${id}-${monthly(id) ? month.slice(0, 7) : today}.csv`, toCsv([r.heads, ...r.rows, ...(r.total ? [r.total] : [])]))
    log(r.title)
  }
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div><h1>{tr('Reports')}</h1><p className="mt-1 text-ink-2">{tr('Ready for paper, with your letterhead and room to sign.')}</p></div>
        <div className="flex flex-wrap gap-2"><Button look="secondary" onClick={save}><DownloadSimpleIcon aria-hidden />{tr('Numbers for Excel')}</Button><Button onClick={() => { log(r.title); window.print() }}><PrinterIcon aria-hidden />{tr('Print or save as PDF')}</Button></div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[18rem_minmax(0,1fr)]">
        <Section title={tr('On the paper')} className="print:hidden">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
            <Select<ReportId> label={tr('Report')} value={id} onChange={(next) => void go(`/reports/${next}`)} options={ids.map((i) => ({ value: i, label: reportNames[i] }))} />
            {monthly(id) && <PeriodField unit="month" label={tr('Month')} today={today} max={today} value={month} onChange={(m) => m && setMonth(m)} />}
            <TextField label={tr('Number')} autoComplete="off" value={number} onValueChange={setNumber} />
            <Select<keyof typeof signersFor> label={tr('Signatures')} value={signs} onChange={setSigns} options={[{ value: '0', label: tr('None') }, { value: '1', label: tr('One') }, { value: '2', label: tr('Two') }, { value: '3', label: tr('Three') }]} />
            <TextArea label={tr('Remarks')} mark="optional" value={note} onChange={setNote} rows={2} />
            <Switch checked={head} onCheckedChange={setHead} hint={tr('Turn it off for paper that has one printed on it.')}>{tr('Letterhead')}</Switch>
          </div>
        </Section>
        <Letter
          label={reportNames[id]} title={r.title} letterhead={head} signers={signersFor[signs]}
          facts={[...(number ? [[tr('Number'), number] as [string, string]] : []), [tr('Up to'), shortDate(monthly(id) ? lastDay(month) : today)], [tr('Made on'), shortDate(today)]]}
          end={tr('Made with {name} by {who}.', { name: brand.name, who: me.name })}
        >
          <p className="max-w-prose">{r.summary}</p>
          {r.rows.length > 0 && (
            <Table caption={r.title} dense className="mt-6">
              <thead><tr>{r.heads.map((h, i) => (i ? <NumberHead key={h}>{h}</NumberHead> : <th key={h} scope="col">{h}</th>))}</tr></thead>
              <tbody>{r.rows.map((row) => <tr key={row[0]} className="break-inside-avoid">{row.map((v, i) => (i ? <NumberCell key={i}>{v}</NumberCell> : <th key={i} scope="row" className="font-[450]">{v}</th>))}</tr>)}</tbody>
              {r.total && <tfoot><tr className="font-[560]">{r.total.map((v, i) => (i ? <NumberCell key={i}>{v}</NumberCell> : <th key={i} scope="row">{v}</th>))}</tr></tfoot>}
            </Table>
          )}
          {note.trim() && <div className="mt-6"><h3 className="font-[560]">{tr('Remarks')}</h3><p className="mt-1 max-w-prose whitespace-pre-line">{note}</p></div>}
        </Letter>
      </div>
    </>
  )
}
