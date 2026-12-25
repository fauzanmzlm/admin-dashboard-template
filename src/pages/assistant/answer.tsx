import { ArrowClockwiseIcon, CaretDownIcon, CheckIcon, PencilSimpleIcon, ThumbsDownIcon, ThumbsUpIcon } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { Link } from 'react-router'
import { type Message, models, settle } from '@/lib/assistant'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Spinner } from '@/ui/bits'
import { Button } from '@/ui/button'
import { AxisChart } from '@/ui/charts/axes'
import { CopyButton } from '@/ui/copy-button'
import { Markdown } from '@/ui/markdown'
import { NumberCell, NumberHead, Table } from '@/ui/table'
import { toast } from '@/ui/toast'
import { vote } from './talks'

/** What it looked at before it answered. Folds away once the answer is there. */
function Steps({ steps, busy }: { steps: string[]; busy: boolean }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  if (busy) return <p className="flex items-center gap-2 text-ink-2"><span aria-hidden className="size-2 animate-pulse rounded-full bg-ink-2" />{steps.at(-1)}</p>
  return (
    <div className="text-ink-2">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex items-center gap-1.5 rounded hover:text-ink">
        {tr('How I found this')}<CaretDownIcon size={13} aria-hidden className={cx('transition-transform duration-150', !open && '-rotate-90 rtl:rotate-90')} />
      </button>
      <ul id={id} hidden={!open} className="mt-2 grid gap-1">{steps.map((s) => <li key={s} className="flex items-center gap-2"><CheckIcon size={14} aria-hidden />{s}</li>)}</ul>
    </div>
  )
}

export function Answer({ m, talk, last, onAgain, onAsk }: { m: Message; talk: string; last: boolean; onAgain: () => void; onAsk: (question: string) => void }) {
  const writing = m.state === 'writing'
  const { table, chart } = m
  return (
    <div aria-busy={writing} className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {!!m.steps?.length && <Steps steps={m.steps} busy={writing && !m.text} />}
      {writing && !m.text && !m.steps?.length && <Spinner label={tr('Thinking')} />}
      {m.text && <Markdown top={3}>{writing ? settle(m.text) : m.text}</Markdown>}
      {table && (
        <Table caption={tr('The numbers in this answer')} dense>
          <thead><tr>{table.head.map((h, i) => (table.numbers?.includes(i) ? <NumberHead key={h}>{h}</NumberHead> : <th key={h} scope="col">{h}</th>))}</tr></thead>
          <tbody>{table.rows.map((r) => <tr key={r.join()}>{r.map((c, i) => (table.numbers?.includes(i) ? <NumberCell key={i}>{c}</NumberCell> : i ? <td key={i}>{c}</td> : <th key={i} scope="row" className="font-[450]">{c}</th>))}</tr>)}</tbody>
        </Table>
      )}
      {chart && <div className="rounded-xl p-4 ring-1 ring-line soft:bg-panel"><AxisChart label={chart.label} data={chart.rows} x="x" height={220} bars={[{ key: 'value', name: chart.name }]} /></div>}
      {m.state === 'failed' && <p role="alert" className="text-bad">{tr('The answer didn\'t arrive. Check your connection, then try again.')}</p>}
      {m.state === 'stopped' && <p className="text-ink-2">{tr('You stopped this answer.')}</p>}
      {!!m.sources?.length && (
        <ul aria-label={tr('Where this comes from')} className="flex flex-wrap gap-2">
          {m.sources.map((s) => <li key={s.to}><Link to={s.to} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-[0.8125rem] ring-1 ring-line hover:bg-fill"><span className="font-[560]">{s.name}</span>{s.about && <span className="text-ink-2">{s.about}</span>}</Link></li>)}
        </ul>
      )}
      {!writing && (
        <div className="-ms-1.5 flex items-center gap-0.5">
          {m.text && (
            <>
              <CopyButton text={m.text} name={tr('the answer')} />
              <Button look="quiet" size="small" icon className="text-ink-3! aria-pressed:text-ink!" aria-label={tr('Good answer')} aria-pressed={m.vote === 'good'} onClick={() => vote(talk, m.id, 'good')}><ThumbsUpIcon aria-hidden weight={m.vote === 'good' ? 'fill' : 'regular'} /></Button>
              <Button look="quiet" size="small" icon className="text-ink-3! aria-pressed:text-ink!" aria-label={tr('Bad answer')} aria-pressed={m.vote === 'bad'} onClick={() => { vote(talk, m.id, 'bad'); if (m.vote !== 'bad') toast(tr('Thank you'), { detail: tr('This helps to make the answers better.') }) }}><ThumbsDownIcon aria-hidden weight={m.vote === 'bad' ? 'fill' : 'regular'} /></Button>
            </>
          )}
          <Button look="quiet" size="small" icon={!!m.text} className="text-ink-3!" aria-label={m.text ? tr('Answer again') : undefined} onClick={onAgain}><ArrowClockwiseIcon aria-hidden />{!m.text && tr('Try again')}</Button>
          <span className="ms-2 text-[0.8125rem] text-ink-2">{models.find((x) => x.id === m.model)?.name}</span>
        </div>
      )}
      {last && !writing && !!m.next?.length && (
        <ul aria-label={tr('You could ask next')} className="mt-1 divide-y divide-line border-y border-line">
          {m.next.map((q) => <li key={q}><button type="button" onClick={() => onAsk(q)} className="w-full py-2.5 text-start text-ink-2 -outline-offset-2 hover:text-ink">{q}</button></li>)}
        </ul>
      )}
    </div>
  )
}

/** Your own question. Changing it asks again from that point. */
export function Asked({ m, onChange }: { m: Message; onChange: (text: string) => void }) {
  const [text, setText] = useState<string>()
  if (text !== undefined)
    return (
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) onChange(text.trim()); setText(undefined) }} className="grid gap-2">
        <textarea autoFocus aria-label={tr('Your question')} rows={2} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setText(undefined) }} className="field-sizing-content w-full resize-none rounded-2xl bg-panel px-4 py-3 ring-1 ring-edge/70 outline-none ring-inset focus:ring-2 focus:ring-ink" />
        <div className="flex flex-wrap items-center justify-end gap-2"><p className="me-auto text-[0.8125rem] text-ink-2">{tr('Everything below it is asked again.')}</p><Button look="secondary" size="small" onClick={() => setText(undefined)}>{tr('Cancel')}</Button><Button type="submit" size="small" disabled={!text.trim()}>{tr('Ask again')}</Button></div>
      </form>
    )
  return (
    <div className="group flex items-center justify-end gap-1">
      <Button look="quiet" size="small" icon className="text-ink-3! pointer-fine:opacity-0 group-hover:opacity-100 focus-visible:opacity-100" aria-label={tr('Change this question')} onClick={() => setText(m.text)}><PencilSimpleIcon aria-hidden /></Button>
      <p className="max-w-[min(34rem,85%)] rounded-2xl bg-fill px-4 py-2.5 [overflow-wrap:anywhere] whitespace-pre-wrap"><span className="sr-only">{tr('You asked:')} </span>{m.text}</p>
    </div>
  )
}
