import { useState } from 'react'
import { tr } from '@/lib/i18n'
import { Fetched } from '@/ui/fetched'
import { Panel } from '@/ui/panel'

const opens = 8
const hour = (i: number) => `${String(i + opens).padStart(2, '0')}:00`
const shade = (share: number) => (share ? `color-mix(in oklab, var(--chart-1) ${Math.round(12 + share * 88)}%, var(--panel))` : 'var(--fill)')
const orders = (n: number) => (n === 1 ? tr('1 order') : tr('{n} orders', { n }))

export function BusyTimes() {
  const [at, setAt] = useState<{ day: number; hour: number }>()
  return (
    <Panel title={tr('Busy times')} className="h-full">
      <Fetched path="/busy" what={tr('The busy times chart')} empty={tr('A pattern shows up here after a week of orders.')} className="h-80">
        {(days) => {
          const most = Math.max(...days.flatMap((d) => d.hours))
          const peak = days.flatMap((d) => d.hours.map((n, i) => ({ n, day: d.day, i }))).reduce((a, b) => (b.n > a.n ? b : a))
          const row = at && days[at.day]
          return (
            <>
              <p className="-mt-2 min-h-10 text-ink-2 sm:min-h-6">
                {row ? tr('{day} at {hour}: {hours}', { day: row.day, hour: hour(at.hour), hours: orders(row.hours[at.hour] ?? 0) }) : tr('Most orders come in on {day} at {i}.', { day: peak.day, i: hour(peak.i) })}
              </p>
              <table className="mt-3 w-full table-fixed border-separate border-spacing-0.5" onPointerLeave={() => setAt(undefined)}>
                <caption className="sr-only">{tr('Orders by weekday and hour')}</caption>
                <thead>
                  <tr className="text-[0.75rem] text-ink-2">
                    <th className="w-10"><span className="sr-only">{tr('Day')}</span></th>
                    {days[0]?.hours.map((_, i) => <th key={i} scope="col" className="overflow-visible font-[450]"><span className={i % 3 ? 'sr-only' : ''}>{i + opens}</span></th>)}
                  </tr>
                </thead>
                <tbody>
                  {days.map((d, y) => (
                    <tr key={d.day}>
                      <th scope="row" className="text-start text-[0.8125rem] font-[450] text-ink-2"><span aria-hidden>{d.day.slice(0, 3)}</span><span className="sr-only">{d.day}</span></th>
                      {d.hours.map((n, x) => (
                        <td key={x} onPointerEnter={() => setAt({ day: y, hour: x })} className="h-8 rounded-[3px] p-0 hover:ring-2 hover:ring-ink" style={{ background: shade(n / most) }}><span className="sr-only">{n}</span></td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div aria-hidden className="mt-4 flex items-center justify-end gap-2 text-[0.8125rem] text-ink-2">
                {tr('None')}
                <span className="flex gap-0.5">{[0, 0.1, 0.35, 0.65, 1].map((s) => <i key={s} className="size-4 rounded-[3px]" style={{ background: shade(s) }} />)}</span>
                {orders(most)}
              </div>
            </>
          )
        }}
      </Fetched>
    </Panel>
  )
}
