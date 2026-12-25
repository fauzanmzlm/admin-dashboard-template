import { ArrowLineDownIcon, HandCoinsIcon, PaperPlaneTiltIcon, PiggyBankIcon, ReceiptIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { slug } from '@/demo/customers'
import { type Age, ages, cash, costs, type Owed, owed, SALES, toPay } from '@/demo/money'
import { cx } from '@/lib/cx'
import { day, money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { byRules } from '@/lib/paint'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { Change } from '@/ui/change'
import { AxisChart } from '@/ui/charts/axes'
import { type Column, DataTable } from '@/ui/data-table'
import { Panel } from '@/ui/panel'
import { SummaryCards } from '@/ui/summary-cards'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'

const spent = costs.reduce((sum, c) => sum + c.spent, 0)
const profit = SALES - spent

/** Starts with sales, takes each cost off, and ends with what is left. */
function Leftover() {
  let left = SALES
  const rows = [
    { name: tr('Sales'), from: 0, size: SALES, colour: 'var(--chart-1)', note: undefined as string | undefined },
    ...costs.map((c) => {
      left -= c.spent
      const over = c.spent - c.plan
      return { name: c.name, from: left, size: c.spent, colour: over > 1000 ? 'var(--chart-4)' : 'var(--edge)', note: over > 1000 ? tr('{over} over plan', { over: money(over) }) : undefined }
    }),
    { name: tr('Left over'), from: 0, size: profit, colour: 'var(--chart-3)', note: tr('{profit}% of sales', { profit: ((profit / SALES) * 100).toFixed(0) }) },
  ]
  return (
    <dl className="grid gap-y-4">
      {rows.map((r, i) => {
        const ends = i === 0 || i === rows.length - 1
        return (
          <div key={r.name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1">
            <dt className={ends ? 'font-[560]' : undefined}>{r.name}</dt>
            <dd className={cx('text-end', ends && 'font-[560]')}>{ends ? '' : '−'}{money(r.size)}</dd>
            <dd aria-hidden className="relative col-span-2 h-3">
              <i className="absolute inset-y-0 rounded-[3px]" style={{ insetInlineStart: `${(r.from / SALES) * 100}%`, width: `${(r.size / SALES) * 100}%`, background: r.colour }} />
            </dd>
            {r.note && <dd className="col-span-2 text-[0.8125rem] text-ink-2">{r.note}</dd>}
          </div>
        )
      })}
    </dl>
  )
}

const shades: Record<Age, string> = { 'On time': 'var(--fill-strong)', 'Up to 14 days late': 'color-mix(in oklab, var(--chart-4) 45%, var(--panel))', '15 to 30 days late': 'color-mix(in oklab, var(--chart-4) 72%, var(--panel))', 'Over 30 days late': 'var(--chart-4)' }

function MoneyOwed() {
  const [age, setAge] = useState<Age>()
  const [asked, setAsked] = useState<string[]>([])
  const groups = ages.map((a) => ({ age: a, list: owed.filter((o) => o.age === a) })).map((g) => ({ ...g, sum: g.list.reduce((s, o) => s + o.total, 0) }))
  const remind = (rows: Owed[], clear: () => void) => {
    const late = rows.filter((r) => r.days > 0).map((r) => r.id)
    clear()
    if (!late.length) return toast(tr('Nobody to remind'), { detail: tr('The ones you ticked are still on time.') })
    setAsked((all) => [...new Set([...all, ...late])])
    toast(late.length === 1 ? tr('Reminder sent') : tr('{n} reminders sent', { n: late.length }))
  }
  const columns: Column<Owed>[] = [
    { id: 'customer', header: tr('Customer'), width: 210, value: (o) => o.customer, cell: (o) => <TextLink alone to={`/customers/${slug(o.customer)}`}>{o.customer}</TextLink> },
    { id: 'order', header: tr('Order'), width: 80, value: (o) => o.id },
    { id: 'placed', header: tr('Placed'), width: 90, value: (o) => o.placed, cell: (o) => day(o.placed) },
    { id: 'days', header: tr('Late'), width: 170, value: (o) => o.days, paint: byRules([{ over: 30, as: 'bad', says: tr('Over 30 days late') }, { over: 14, as: 'warn', says: tr('15 to 30 days late') }]), cell: (o) => (o.days ? <span className="inline-flex items-center gap-2"><span>{o.days} {o.days === 1 ? tr('day') : tr('days')}</span>{asked.includes(o.id) && <Badge>{tr('Reminded')}</Badge>}</span> : <span className="text-ink-2">{tr('On time')}</span>) },
    { id: 'total', header: tr('Amount'), width: 100, number: true, value: (o) => o.total, cell: (o) => money(o.total) },
  ]
  return (
    <Panel title={tr('Money people owe you')} aside={<span className="text-ink-2">{tr('Before VAT, {groups}', { groups: money(groups.reduce((s, g) => s + g.sum, 0)) })}</span>}>
      <div role="group" aria-label={tr('How late')} className="mb-6">
        <div aria-hidden className="flex h-4 gap-0.5">{groups.filter((g) => g.sum).map((g) => <i key={g.age} className={cx('rounded-[3px] transition-opacity', age && age !== g.age && 'opacity-30')} style={{ flexGrow: g.sum, background: shades[g.age] }} />)}</div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {groups.map((g) => (
            <button key={g.age} type="button" aria-pressed={age === g.age} disabled={!g.list.length} onClick={() => setAge(age === g.age ? undefined : g.age)} className="rounded-lg p-2.5 text-start ring-1 ring-line ring-inset hover:bg-fill aria-pressed:ring-2 aria-pressed:ring-act disabled:opacity-45">
              <span className="flex items-center gap-1.5 text-[0.8125rem] text-ink-2"><i aria-hidden className="size-2.5 shrink-0 rounded-xs" style={{ background: shades[g.age] }} />{tr(g.age)}</span>
              <span className="mt-0.5 block font-[560]">{money(g.sum)}</span>
            </button>
          ))}
        </div>
      </div>
      <DataTable
        key={age ?? 'all'}
        label={tr('Money people owe you')}
        rows={age ? owed.filter((o) => o.age === age) : owed}
        columns={columns}
        getId={(o) => o.id}
        nameRow={(o) => tr('order {id}', { id: o.id })}
        sort={{ id: 'days', desc: true }}
        pageSize={8}
        search={tr('Customer or order')}
        file="money-owed"
        actions={(rows, clear) => <Button look="secondary" onClick={() => remind(rows, clear)}><PaperPlaneTiltIcon aria-hidden />{tr('Send reminder')}</Button>}
      />
    </Panel>
  )
}

export function Finance() {
  const [last, now] = cash.filter((c) => !c.expected).slice(-2)
  const left = SALES - costs.reduce((sum, c) => sum + c.spent, 0)
  const next = toPay.toSorted((a, b) => a.due.localeCompare(b.due))[0]
  const lowest = cash.filter((c) => c.expected).sort((a, b) => a.bank - b.bank)[0]
  const names: Record<string, string> = { 'Jan 27': tr('January'), 'Feb 27': tr('February'), 'Mar 27': tr('March') }
  return (
    <>
      <div className="mb-6">
        <h1>{tr('{bank} in the bank', { bank: money(now?.bank ?? 0) })}</h1>
        {lowest && <p className="mt-1 text-ink-2">{tr('It will dip to about {bank} in', { bank: money(lowest.bank) })} {names[lowest.month]}{tr(', when less is sold and the winter gas bill comes.')}</p>}
      </div>
      <SummaryCards
        className="mb-5" label={tr('At a glance')}
        items={[
          { name: tr('Came in'), value: money(now?.came ?? 0), note: now && last && <Change now={now.came} before={last.came} unit="money" good="up" than={tr('November')} />, icon: <ArrowLineDownIcon /> },
          { name: tr('Left over'), value: money(left), note: tr('{n}% of sales', { n: Math.round((left / SALES) * 100) }), icon: <PiggyBankIcon /> },
          { name: tr('Money owed to you'), value: money(owed.reduce((sum, o) => sum + o.total, 0)), note: tr('{n} orders are late', { n: owed.filter((o) => o.days > 0).length }), icon: <HandCoinsIcon /> },
          { name: tr('To pay soon'), value: money(toPay.reduce((sum, p) => sum + p.amount, 0)), note: next && tr('{what} on {day}', { what: next.what, day: day(next.due) }), icon: <ReceiptIcon /> },
        ]}
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="grid min-w-0 gap-5">
          <Panel title={tr('Money in, money out')} aside={<span className="text-[0.8125rem] text-ink-2">{tr('2027 is expected')}</span>}>
            <AxisChart tools label={tr('Money in, money out')} data={cash.slice(-9).map(({ month, came, went, bank }) => ({ month, came, went, bank }))} x="month" height={290} format={money} bars={[{ key: 'came', name: tr('Came in') }, { key: 'went', name: tr('Went out'), colour: 'var(--edge)' }]} lines={[{ key: 'bank', name: tr('In the bank'), colour: 'var(--chart-3)' }]} />
          </Panel>
          <MoneyOwed />
        </div>
        <div className="grid gap-5 max-xl:md:grid-cols-2">
          <Panel title={tr('To pay soon')}>
            <ul className="-my-2 divide-y divide-line">
              {toPay.map((p) => (
                <li key={p.what} className="flex items-baseline gap-3 py-3">
                  <div className="min-w-0 flex-1"><p className="font-[560]">{p.what}</p><p className="text-[0.8125rem] text-ink-2">{p.to}, {day(p.due)}</p></div>
                  <span>{money(p.amount)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex justify-between border-t border-line pt-4 font-[560]"><span>{tr('Together')}</span><span>{money(toPay.reduce((s, p) => s + p.amount, 0))}</span></p>
          </Panel>
          <Panel title={tr('What December leaves you')}><Leftover /></Panel>
        </div>
      </div>
    </>
  )
}
