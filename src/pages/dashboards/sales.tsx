import { FileTextIcon, MapPinIcon, TargetIcon, TrophyIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { bestCityMonth, byCity, cityMonths, type CitySales } from '@/demo/by-city'
import { customers, standing } from '@/demo/customers'
import { today } from '@/demo/data'
import { pace, type Quote, quotes, SALES, SALES_BEFORE, SALES_GOAL, sellers, stages } from '@/demo/money'
import { Tile } from '@/demo/tiles'
import { regions } from '@/demo/widgets'
import { daysBetween } from '@/lib/dates'
import { money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { byAmount } from '@/lib/paint'
import { Avatar } from '@/ui/avatar'
import { Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { AxisChart } from '@/ui/charts/axes'
import { type Column, DataTable } from '@/ui/data-table'
import { Panel } from '@/ui/panel'
import { Progress } from '@/ui/progress'
import { Select } from '@/ui/select'
import { SummaryCards } from '@/ui/summary-cards'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'

const ago = (days: number) => (days === 0 ? 'today' : days === 1 ? 'yesterday' : tr('{days} days ago', { days }))

function Quotes({ open, close }: { open: Quote[]; close: (q: Quote, won: boolean) => void }) {
  const [who, setWho] = useState('everyone')
  const shown = open.filter((q) => who === 'everyone' || q.who === who)
  const likely = shown.reduce((sum, q) => sum + (q.value * q.chance) / 100, 0)
  return (
    <Panel title={tr('Open quotes')} aside={<Select hideLabel label={tr('Whose quotes')} className="w-40" value={who} onChange={setWho} options={[{ value: 'everyone', label: tr('Everyone') }, ...sellers.map((s) => ({ value: s.name, label: s.name }))]} />}>
      <p className="mb-5 text-ink-2">{tr('Worth {shown} together. About {likely} is likely to come in.', { shown: money(shown.reduce((sum, q) => sum + q.value, 0)), likely: money(likely) })}</p>
      {!shown.length && <Empty title={tr('No open quotes')}>{tr('New ones show up here as soon as they are sent.')}</Empty>}
      <div className="grid gap-6">
        {stages.toReversed().map((stage) => {
          const list = shown.filter((q) => q.stage === stage).sort((a, b) => b.value - a.value)
          return list.length > 0 && (
            <section key={stage} aria-label={tr(stage)}>
              <h3 className="flex justify-between border-b border-line pb-2 text-[0.8125rem] text-ink-2"><span>{tr(stage)}</span><span>{money(list.reduce((sum, q) => sum + q.value, 0))}</span></h3>
              <ul className="divide-y divide-line">
                {list.map((q) => (
                  <li key={q.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3">
                    <Tile id={q.tile} size={40} className="rounded-md" />
                    <div className="min-w-0"><p className="truncate font-[560]">{q.customer}</p><p className="truncate text-[0.8125rem] text-ink-2">{tr('{what}, sent {sent}', { what: q.what, sent: ago(daysBetween(q.sent, today)) })}</p></div>
                    <div className="text-end"><p>{money(q.value)}</p><p className="text-[0.8125rem] text-ink-2">{tr('{chance}% likely', { chance: q.chance })}</p></div>
                    <div className="col-start-2 col-end-4 flex gap-2">
                      <Button look="secondary" size="small" aria-label={tr('Won, {customer}', { customer: q.customer })} onClick={() => close(q, true)}>{tr('Won')}</Button>
                      <Button look="quiet" size="small" aria-label={tr('Lost, {customer}', { customer: q.customer })} onClick={() => close(q, false)}>{tr('Lost')}</Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </Panel>
  )
}

const shade = byAmount<CitySales>({ from: 0, to: bestCityMonth, skip: (c) => !!c.rest })
const cityColumns: Column<CitySales>[] = [
  { id: 'city', header: tr('City'), width: 130, value: (c) => c.city },
  ...cityMonths.map((month, i): Column<CitySales> => ({ id: `m${i}`, header: month, width: 88, number: true, value: (c) => c.sales[i] ?? 0, write: (v) => money(Number(v)), cell: (c) => money(c.sales[i] ?? 0), sum: 'total', paint: shade })).slice(-4),
]

const bestCity = byCity.filter((c) => !c.rest).toSorted((a, b) => (b.sales.at(-1) ?? 0) - (a.sales.at(-1) ?? 0))[0]

export function Sales() {
  const [open, setOpen] = useState(quotes)
  const [won, setWon] = useState<Quote[]>([])
  const everyone = customers.use()
  const sold = SALES + won.reduce((sum, q) => sum + q.value, 0)
  const left = SALES_GOAL - sold
  // A quote won today lifts today's point on the line.
  const line = pace.map((p) => (p.day === '24' ? { ...p, now: sold } : p))
  const best = everyone.map((c) => ({ ...c, ...standing(c.name) })).sort((a, b) => b.spent - a.spent).slice(0, 5)
  const top = sellers.map((s) => ({ name: s.name, total: s.sold + won.filter((q) => q.who === s.name).reduce((sum, q) => sum + q.value, 0) })).sort((a, b) => b.total - a.total)[0]
  const most = Math.max(...regions.map((r) => r.sales))

  const close = (q: Quote, win: boolean) => {
    setOpen((all) => all.filter((x) => x.id !== q.id))
    if (win) setWon((all) => [...all, q])
    toast(win ? tr('{customer} won, {value} added', { customer: q.customer, value: money(q.value) }) : tr('{customer} marked as lost', { customer: q.customer }), {
      undo: () => {
        setOpen((all) => [...all, q])
        setWon((all) => all.filter((x) => x.id !== q.id))
      },
    })
  }

  return (
    <>
      <div className="mb-6">
        <h1>{sold >= SALES_GOAL ? tr('December has reached its goal') : tr('December has passed November')}</h1>
        <p className="mt-1 text-ink-2">{tr('{sold} so far, {sold2} more than all of November. {x}', { sold: money(sold), sold2: money(sold - SALES_BEFORE), x: left > 0 ? tr('{left} to go for the goal.', { left: money(left) }) : tr('{x} above the goal.', { x: money(-left) }) })}</p>
      </div>
      <SummaryCards
        className="mb-5" label={tr('At a glance')}
        items={[
          { name: tr('Goal reached'), value: `${Math.floor((sold / SALES_GOAL) * 100)}%`, note: tr('of {goal}', { goal: money(SALES_GOAL) }), icon: <TargetIcon /> },
          { name: tr('Open quotes'), value: money(open.reduce((sum, q) => sum + q.value, 0)), note: tr('{n} waiting for an answer', { n: open.length }), icon: <FileTextIcon /> },
          { name: tr('Best seller'), value: top?.name ?? '', note: money(top?.total ?? 0), icon: <TrophyIcon /> },
          { name: tr('Best city'), value: bestCity?.city ?? '', note: tr('{value} in December', { value: money(bestCity?.sales.at(-1) ?? 0) }), icon: <MapPinIcon /> },
        ]}
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_25rem]">
        <div className="grid min-w-0 gap-5">
          <Panel title={tr('Sales, added up day by day')}>
            <AxisChart tools label={tr('Sales, added up day by day')} data={line} x="day" height={300} format={money} range={[0, Math.max(400_000, sold)]} goal={{ value: SALES_GOAL, name: tr('Goal') }} lines={[{ key: 'now', name: tr('December') }, { key: 'before', name: tr('November'), colour: 'var(--ink-3)', dashed: true }]} />
          </Panel>
          <div className="grid gap-5 md:grid-cols-2">
            <Panel title={tr('Who sold it')}>
              <ul className="grid gap-5">
                {sellers.map((s) => {
                  const total = s.sold + won.filter((q) => q.who === s.name).reduce((sum, q) => sum + q.value, 0)
                  return (
                    <li key={s.name} className="flex items-center gap-3">
                      <Avatar name={s.name} decorative />
                      <div className="flex-1"><Progress label={s.name} detail={money(total)} value={Math.min(100, (total / s.goal) * 100)} /><p className="mt-1.5 text-[0.8125rem] text-ink-2">{total >= s.goal ? tr('{total} over the goal', { total: money(total - s.goal) }) : tr('{goal} to go', { goal: money(s.goal - total) })}</p></div>
                    </li>
                  )
                })}
              </ul>
            </Panel>
            <Panel title={tr('Where it went')}>
              <dl className="grid gap-4">
                {regions.map((r) => (
                  <div key={r.name} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5">
                    <dt>{r.name}</dt><dd>{money(r.sales)}</dd>
                    <dd aria-hidden className="col-span-2 h-1.5"><i className="block h-full rounded-full bg-chart-1" style={{ width: `${(r.sales / most) * 100}%` }} /></dd>
                  </div>
                ))}
              </dl>
            </Panel>
          </div>
          <Panel title={tr('Sales by city')} aside={<span className="text-[0.8125rem] text-ink-2">{tr('December so far')}</span>}>
            <DataTable label={tr('Sales by city')} rows={byCity} columns={cityColumns} getId={(c) => c.city} height="compact" look="plain" frame="open" />
          </Panel>
          <Panel title={tr('Best customers')} aside={<TextLink alone to="/customers">{tr('See all customers')}</TextLink>}>
            <ol className="-mb-2 divide-y divide-line">
              {best.map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-2.5">
                  {c.favourite && <Tile id={c.favourite} size={36} className="shrink-0 rounded-md" />}
                  <div className="min-w-0 flex-1"><TextLink alone to={`/customers/${c.id}`} className="block truncate">{c.name}</TextLink><p className="truncate text-[0.8125rem] text-ink-2">{tr('{city}, {orders} orders since November', { city: c.city, orders: c.orders })}</p></div>
                  <span>{money(c.spent)}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
        <div className="grid gap-5">
          <Quotes open={open} close={close} />
          <LinkButton look="secondary" to="/mail/drafts?to=">{tr('Write a new quote')}</LinkButton>
        </div>
      </div>
    </>
  )
}
