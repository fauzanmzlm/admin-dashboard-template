import { PaperPlaneTiltIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { slug } from '@/demo/customers'
import { type Age, ages, cash, costs, type Owed, owed, SALES, toPay } from '@/demo/money'
import { cx } from '@/lib/cx'
import { day, money } from '@/lib/format'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { AxisChart } from '@/ui/charts/axes'
import { type Column, DataTable } from '@/ui/data-table'
import { Panel } from '@/ui/panel'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'

const spent = costs.reduce((sum, c) => sum + c.spent, 0)
const profit = SALES - spent

/** Starts with sales, takes each cost off, and ends with what is left. */
function Leftover() {
  let left = SALES
  const rows = [
    { name: 'Sales', from: 0, size: SALES, colour: 'var(--chart-1)', note: undefined as string | undefined },
    ...costs.map((c) => {
      left -= c.spent
      const over = c.spent - c.plan
      return { name: c.name, from: left, size: c.spent, colour: over > 1000 ? 'var(--chart-4)' : 'var(--edge)', note: over > 1000 ? `${money(over)} over plan` : undefined }
    }),
    { name: 'Left over', from: 0, size: profit, colour: 'var(--chart-3)', note: `${((profit / SALES) * 100).toFixed(0)}% of sales` },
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
    if (!late.length) return toast('Nobody to remind', { detail: 'The ones you ticked are still on time.' })
    setAsked((all) => [...new Set([...all, ...late])])
    toast(late.length === 1 ? 'Reminder sent' : `${late.length} reminders sent`)
  }
  const columns: Column<Owed>[] = [
    { id: 'customer', header: 'Customer', width: 210, value: (o) => o.customer, cell: (o) => <TextLink alone to={`/customers/${slug(o.customer)}`}>{o.customer}</TextLink> },
    { id: 'order', header: 'Order', width: 80, value: (o) => o.id },
    { id: 'placed', header: 'Placed', width: 90, value: (o) => o.placed, cell: (o) => day(o.placed) },
    { id: 'days', header: 'Late', width: 170, value: (o) => o.days, cell: (o) => (o.days ? <span className="inline-flex items-center gap-2"><span className="text-bad">{o.days} {o.days === 1 ? 'day' : 'days'}</span>{asked.includes(o.id) && <Badge>Reminded</Badge>}</span> : <span className="text-ink-2">On time</span>) },
    { id: 'total', header: 'Amount', width: 100, number: true, value: (o) => o.total, cell: (o) => money(o.total) },
  ]
  return (
    <Panel title="Money people owe you" aside={<span className="text-ink-2">Before VAT, {money(groups.reduce((s, g) => s + g.sum, 0))}</span>}>
      <div role="group" aria-label="How late" className="mb-6">
        <div aria-hidden className="flex h-4 gap-0.5">{groups.filter((g) => g.sum).map((g) => <i key={g.age} className={cx('rounded-[3px] transition-opacity', age && age !== g.age && 'opacity-30')} style={{ flexGrow: g.sum, background: shades[g.age] }} />)}</div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {groups.map((g) => (
            <button key={g.age} type="button" aria-pressed={age === g.age} disabled={!g.list.length} onClick={() => setAge(age === g.age ? undefined : g.age)} className="rounded-lg p-2.5 text-start ring-1 ring-line ring-inset hover:bg-fill aria-pressed:ring-2 aria-pressed:ring-act disabled:opacity-45">
              <span className="flex items-center gap-1.5 text-[0.8125rem] text-ink-2"><i aria-hidden className="size-2.5 shrink-0 rounded-xs" style={{ background: shades[g.age] }} />{g.age}</span>
              <span className="mt-0.5 block font-[560]">{money(g.sum)}</span>
            </button>
          ))}
        </div>
      </div>
      <DataTable
        key={age ?? 'all'}
        label="Money people owe you"
        rows={age ? owed.filter((o) => o.age === age) : owed}
        columns={columns}
        getId={(o) => o.id}
        nameRow={(o) => `order ${o.id}`}
        sort={{ id: 'days', desc: true }}
        pageSize={8}
        search="Customer or order"
        file="money-owed"
        actions={(rows, clear) => <Button look="secondary" onClick={() => remind(rows, clear)}><PaperPlaneTiltIcon aria-hidden />Send reminder</Button>}
      />
    </Panel>
  )
}

export function Finance() {
  const now = cash.filter((c) => !c.expected).at(-1)
  const lowest = cash.filter((c) => c.expected).sort((a, b) => a.bank - b.bank)[0]
  const names: Record<string, string> = { 'Jan 27': 'January', 'Feb 27': 'February', 'Mar 27': 'March' }
  return (
    <>
      <div className="mb-6">
        <h1>{money(now?.bank ?? 0)} in the bank</h1>
        {lowest && <p className="mt-1 text-ink-2">It will dip to about {money(lowest.bank)} in {names[lowest.month]}, when less is sold and the winter gas bill comes.</p>}
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="grid min-w-0 gap-5">
          <Panel title="Money in, money out" aside={<span className="text-[0.8125rem] text-ink-2">2027 is expected</span>}>
            <AxisChart label="Money in, money out" data={cash.slice(-9).map(({ month, came, went, bank }) => ({ month, came, went, bank }))} x="month" height={290} format={money} bars={[{ key: 'came', name: 'Came in' }, { key: 'went', name: 'Went out', colour: 'var(--edge)' }]} lines={[{ key: 'bank', name: 'In the bank', colour: 'var(--chart-3)' }]} />
          </Panel>
          <MoneyOwed />
        </div>
        <div className="grid gap-5 max-xl:md:grid-cols-2">
          <Panel title="To pay soon">
            <ul className="-my-2 divide-y divide-line">
              {toPay.map((p) => (
                <li key={p.what} className="flex items-baseline gap-3 py-3">
                  <div className="min-w-0 flex-1"><p className="font-[560]">{p.what}</p><p className="text-[0.8125rem] text-ink-2">{p.to}, {day(p.due)}</p></div>
                  <span>{money(p.amount)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex justify-between border-t border-line pt-4 font-[560]"><span>Together</span><span>{money(toPay.reduce((s, p) => s + p.amount, 0))}</span></p>
          </Panel>
          <Panel title="What December leaves you"><Leftover /></Panel>
        </div>
      </div>
    </>
  )
}
