import { useState } from 'react'
import { limit, type Use, use } from '@/demo/assistant'
import { today } from '@/demo/data'
import { useAccess } from '@/lib/access'
import { costOf, models } from '@/lib/assistant'
import { addDays, monthName, shortDate, weekday } from '@/lib/dates'
import { count, day, price } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Alert } from '@/ui/alert'
import { Avatar } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { AxisChart } from '@/ui/charts/axes'
import { type Column, DataTable } from '@/ui/data-table'
import { Dialog } from '@/ui/dialog'
import { type Money, MoneyField, readMoney } from '@/ui/money-field'
import { Panel } from '@/ui/panel'
import { Progress } from '@/ui/progress'
import { Segments } from '@/ui/segments'
import { Switch } from '@/ui/switch'
import { Table, NumberCell, NumberHead } from '@/ui/table'
import { toast } from '@/ui/toast'
import { spentIn } from './talks'

const cost = (u: Use) => costOf(models.find((m) => m.id === u.model), u)
const total = (list: Use[]) => ({ questions: list.reduce((s, u) => s + u.questions, 0), tokens: list.reduce((s, u) => s + u.read + u.wrote, 0), cost: list.reduce((s, u) => s + cost(u), 0) })
const cents = (n: number) => Math.round(n * 100) / 100

type Person = { name: string } & ReturnType<typeof total>
const columns: Column<Person>[] = [
  { id: 'name', header: tr('Name'), width: 230, value: (p) => p.name, cell: (p) => <span className="flex items-center gap-3"><Avatar name={p.name} size="small" decorative />{p.name}</span> },
  { id: 'questions', header: tr('Questions'), width: 110, number: true, value: (p) => p.questions, sum: 'total' },
  { id: 'tokens', header: tr('Tokens'), width: 130, number: true, value: (p) => p.tokens, sum: 'total' },
  { id: 'each', header: tr('Each question'), width: 130, number: true, value: (p) => p.cost / p.questions, cell: (p) => price(p.cost / p.questions) },
  { id: 'cost', header: tr('Cost'), width: 110, number: true, value: (p) => p.cost, cell: (p) => price(p.cost), sum: 'total', write: (v) => price(Number(v)) },
]

function ChangeLimit({ close }: { close: () => void }) {
  const now = limit.get()
  const [most, setMost] = useState<Money>({ currency: 'MYR', amount: String(now.most) })
  const [stop, setStop] = useState(now.stop)
  const value = readMoney(most)
  const wrong = value === undefined || Number.isNaN(value) || value <= 0
  const save = () => {
    if (wrong) return
    limit.set(() => ({ most: value, stop }))
    close()
    toast(tr('Limit saved'), { undo: () => limit.set(() => now) })
  }
  return (
    <Dialog open onOpenChange={(open) => !open && close()} title={tr('Change the limit')} intro={tr('It counts from the first day of each month.')} actions={<><Button look="secondary" onClick={close}>{tr('Cancel')}</Button><Button disabled={wrong} onClick={save}>{tr('Save')}</Button></>}>
      <div className="grid gap-5 pb-1">
        <MoneyField label={tr('The most to spend in a month')} currencies={['MYR']} value={most} onChange={setMost} />
        <Switch checked={stop} onCheckedChange={setStop} hint={tr('When it\'s off, everyone can go on asking.')}>{tr('Stop answering at the limit')}</Switch>
      </div>
    </Dialog>
  )
}

export function AssistantUse() {
  const all = use.use()
  const { most, stop } = limit.use()
  const { can } = useAccess()
  const [days, setDays] = useState<'7' | '30' | '90'>('30')
  const [changing, setChanging] = useState(false)
  const from = addDays(today, 1 - Number(days))
  const shown = all.filter((u) => u.day >= from && u.day <= today)
  const sums = total(shown)
  const before = total(all.filter((u) => u.day < from && u.day >= addDays(from, -Number(days))))
  const month = spentIn(today.slice(0, 7))
  const part = (month / most) * 100

  // Ninety bars are too thin to read, so three months go by week.
  const start = (d: string) => (days === '90' ? addDays(d, -weekday(d)) : d)
  const bars = [...Map.groupBy(shown, (u) => start(u.day))].sort(([a], [b]) => a.localeCompare(b)).map(([d, list]) => ({ day: day(d), ...Object.fromEntries(models.map((m) => [m.id, cents(total(list.filter((u) => u.model === m.id)).cost)])) }))
  const people = [...Map.groupBy(shown, (u) => u.who)].map(([name, list]): Person => ({ name, ...total(list) }))
  // There are only 90 days of history, so only the shorter ones have something to compare with.
  const change = before.cost && days !== '90' ? Math.round((sums.cost / before.cost - 1) * 100) : undefined
  const figures = [[tr('Questions'), count(sums.questions)], [tr('Tokens'), count(sums.tokens)], [tr('Cost'), price(sums.cost)], [tr('Each question'), sums.questions ? price(sums.cost / sums.questions) : price(0)]] as const
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>{tr('Use and cost')}</h1>
          <p className="mt-1 text-ink-2">{tr('{from} to {today}', { from: shortDate(from), today: shortDate(today) })}{change !== undefined && tr(', {x} the {days} days before', { x: change === 0 ? tr('the same cost as') : tr('{Math}% {x} than', { Math: Math.abs(change), x: change > 0 ? tr('more') : tr('less') }), days })}.</p>
        </div>
        <Segments label={tr('Period')} value={days} onChange={setDays} options={[{ value: '7', label: tr('7 days') }, { value: '30', label: tr('30 days') }, { value: '90', label: tr('90 days') }]} />
      </div>
      {part >= 80 && <div className="mb-6"><Alert tone={part >= 100 ? 'bad' : 'warn'} title={part >= 100 ? tr('{today} is over the limit', { today: monthName(today) }) : tr('{Math}% of this month\'s limit is used', { Math: Math.round(part) })}>{part >= 100 ? (stop ? tr('The assistant answers again next month, or when you raise the limit.') : tr('People can still ask questions.')) : tr('You can raise it, or ask people to use the quick model.')}</Alert></div>}
      <dl className="grid grid-cols-2 gap-y-5 border-y border-line py-5 lg:grid-cols-4">
        {figures.map(([name, value]) => <div key={name}><dt className="text-ink-2">{name}</dt><dd className="text-xl font-[540] tracking-tight">{value}</dd></div>)}
      </dl>
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <Panel title={days === '90' ? tr('Cost each week, in ringgit') : tr('Cost each day, in ringgit')}>
          <AxisChart label={days === '90' ? tr('Cost each week') : tr('Cost each day')} data={bars} x="day" stacked format={price} bars={models.map((m) => ({ key: m.id, name: m.name }))} />
        </Panel>
        <div className="grid gap-6">
          <Panel title={monthName(today)} aside={can('use', 'change') && <Button look="secondary" size="small" onClick={() => setChanging(true)}>{tr('Change limit')}</Button>}>
            <Progress label={tr('Used so far')} value={Math.min(100, part)} detail={tr('{month} of {most}', { month: price(month), most: price(most) })} colour={part >= 100 ? 'var(--bad)' : undefined} />
            <p className="mt-3 text-ink-2">{stop ? tr('The assistant stops at the limit.') : tr('The assistant goes on after the limit.')}</p>
          </Panel>
          <Panel title={tr('Models')}>
            <Table caption={tr('What each model costs')} dense className="-mx-2.5 w-auto!">
              <thead><tr><th scope="col">{tr('Model')}</th><NumberHead>{tr('Reads')}</NumberHead><NumberHead>{tr('Writes')}</NumberHead></tr></thead>
              <tbody>{models.map((m) => <tr key={m.id}><th scope="row" className="font-[450]">{m.name}</th><NumberCell>{price(m.read)}</NumberCell><NumberCell>{price(m.write)}</NumberCell></tr>)}</tbody>
            </Table>
            <p className="mt-3 text-[0.8125rem] text-ink-2">{tr('Example prices for a million tokens. A token is a piece of a word, about four letters long.')}</p>
          </Panel>
        </div>
      </div>
      <h2 className="mt-10 mb-3">{tr('Who asks')}</h2>
      <DataTable key={days} label={tr('Who asks')} rows={people} columns={columns} getId={(p) => p.name} sort={{ id: 'cost', desc: true }} file="assistant-use" empty={tr('Nobody asked anything in this time.')} />
      {changing && <ChangeLimit close={() => setChanging(false)} />}
    </>
  )
}
