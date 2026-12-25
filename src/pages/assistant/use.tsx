import { useState } from 'react'
import { limit, type Use, use } from '@/demo/assistant'
import { today } from '@/demo/data'
import { useAccess } from '@/lib/access'
import { costOf, models } from '@/lib/assistant'
import { addDays, monthName, shortDate, weekday } from '@/lib/dates'
import { count, day, price } from '@/lib/format'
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
  { id: 'name', header: 'Name', width: 230, value: (p) => p.name, cell: (p) => <span className="flex items-center gap-3"><Avatar name={p.name} size="small" decorative />{p.name}</span> },
  { id: 'questions', header: 'Questions', width: 110, number: true, value: (p) => p.questions, sum: 'total' },
  { id: 'tokens', header: 'Tokens', width: 130, number: true, value: (p) => p.tokens, sum: 'total' },
  { id: 'each', header: 'Each question', width: 130, number: true, value: (p) => p.cost / p.questions, cell: (p) => price(p.cost / p.questions) },
  { id: 'cost', header: 'Cost', width: 110, number: true, value: (p) => p.cost, cell: (p) => price(p.cost), sum: 'total', write: (v) => price(Number(v)) },
]

function ChangeLimit({ close }: { close: () => void }) {
  const now = limit.get()
  const [most, setMost] = useState<Money>({ currency: 'EUR', amount: String(now.most) })
  const [stop, setStop] = useState(now.stop)
  const value = readMoney(most)
  const wrong = value === undefined || Number.isNaN(value) || value <= 0
  const save = () => {
    if (wrong) return
    limit.set(() => ({ most: value, stop }))
    close()
    toast('Limit saved', { undo: () => limit.set(() => now) })
  }
  return (
    <Dialog open onOpenChange={(open) => !open && close()} title="Change the limit" intro="It counts from the first day of each month." actions={<><Button look="secondary" onClick={close}>Cancel</Button><Button disabled={wrong} onClick={save}>Save</Button></>}>
      <div className="grid gap-5 pb-1">
        <MoneyField label="The most to spend in a month" currencies={['EUR']} value={most} onChange={setMost} />
        <Switch checked={stop} onCheckedChange={setStop} hint="When it's off, everyone can go on asking.">Stop answering at the limit</Switch>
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
  const figures = [['Questions', count(sums.questions)], ['Tokens', count(sums.tokens)], ['Cost', price(sums.cost)], ['Each question', sums.questions ? price(sums.cost / sums.questions) : price(0)]] as const
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>Use and cost</h1>
          <p className="mt-1 text-ink-2">{shortDate(from)} to {shortDate(today)}{change !== undefined && `, ${change === 0 ? 'the same cost as' : `${Math.abs(change)}% ${change > 0 ? 'more' : 'less'} than`} the ${days} days before`}.</p>
        </div>
        <Segments label="Period" value={days} onChange={setDays} options={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: '90', label: '90 days' }]} />
      </div>
      {part >= 80 && <div className="mb-6"><Alert tone={part >= 100 ? 'bad' : 'warn'} title={part >= 100 ? `${monthName(today)} is over the limit` : `${Math.round(part)}% of this month's limit is used`}>{part >= 100 ? (stop ? 'The assistant answers again next month, or when you raise the limit.' : 'People can still ask questions.') : 'You can raise it, or ask people to use the quick model.'}</Alert></div>}
      <dl className="grid grid-cols-2 gap-y-5 border-y border-line py-5 lg:grid-cols-4">
        {figures.map(([name, value]) => <div key={name}><dt className="text-ink-2">{name}</dt><dd className="text-xl font-[540] tracking-tight">{value}</dd></div>)}
      </dl>
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <Panel title={days === '90' ? 'Cost each week, in euros' : 'Cost each day, in euros'}>
          <AxisChart label={days === '90' ? 'Cost each week' : 'Cost each day'} data={bars} x="day" stacked format={price} bars={models.map((m) => ({ key: m.id, name: m.name }))} />
        </Panel>
        <div className="grid gap-6">
          <Panel title={monthName(today)} aside={can('use', 'change') && <Button look="secondary" size="small" onClick={() => setChanging(true)}>Change limit</Button>}>
            <Progress label="Used so far" value={Math.min(100, part)} detail={`${price(month)} of ${price(most)}`} colour={part >= 100 ? 'var(--bad)' : undefined} />
            <p className="mt-3 text-ink-2">{stop ? 'The assistant stops at the limit.' : 'The assistant goes on after the limit.'}</p>
          </Panel>
          <Panel title="Models">
            <Table caption="What each model costs" dense className="-mx-2.5 w-auto!">
              <thead><tr><th scope="col">Model</th><NumberHead>Reads</NumberHead><NumberHead>Writes</NumberHead></tr></thead>
              <tbody>{models.map((m) => <tr key={m.id}><th scope="row" className="font-[450]">{m.name}</th><NumberCell>{price(m.read)}</NumberCell><NumberCell>{price(m.write)}</NumberCell></tr>)}</tbody>
            </Table>
            <p className="mt-3 text-[0.8125rem] text-ink-2">Example prices for a million tokens. A token is a piece of a word, about four letters long.</p>
          </Panel>
        </div>
      </div>
      <h2 className="mt-10 mb-3">Who asks</h2>
      <DataTable key={days} label="Who asks" rows={people} columns={columns} getId={(p) => p.name} sort={{ id: 'cost', desc: true }} file="assistant-use" empty="Nobody asked anything in this time." />
      {changing && <ChangeLimit close={() => setChanging(false)} />}
    </>
  )
}
