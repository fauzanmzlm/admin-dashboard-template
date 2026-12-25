import { Fragment } from 'react'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { ChartFrame } from './frame'

type Props = { label: string; steps: { name: string; value: number }[]; format?: (n: number) => string; tools?: boolean }

/** How many are left after each step. The biggest loss is written darker, because that is the one to fix. */
export function Funnel({ label, steps, format = count, tools }: Props) {
  const first = steps[0]?.value || 1
  const share = (n: number, of: number) => `${Math.round((n / (of || 1)) * 100)}%`
  const kept = steps.map((s, i) => (i ? s.value / (steps[i - 1]?.value || 1) : 1))
  const worst = kept.indexOf(Math.min(...kept))
  return (
    <ChartFrame label={label} tools={tools} numbers={{ head: [tr('Step'), tr('Left'), tr('Of the step before'), tr('Of the start')], rows: steps.map((s, i) => [s.name, format(s.value), i ? share(s.value, steps[i - 1]?.value ?? 0) : '–', share(s.value, first)]) }}>
      <div className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)_auto] items-center gap-x-4">
        {steps.map((s, i) => {
          const before = steps[i - 1]
          const [a, b] = [((before?.value ?? 0) / first) * 100, (s.value / first) * 100]
          return (
            <Fragment key={s.name}>
              {before && (
                <>
                  <span />
                  <svg aria-hidden viewBox="0 0 100 10" preserveAspectRatio="none" className="h-8 w-full"><path d={`M${50 - a / 2} 0H${50 + a / 2}L${50 + b / 2} 10H${50 - b / 2}Z`} fill="var(--chart-1)" fillOpacity={0.14} /></svg>
                  <p className={i === worst ? 'text-end text-[0.8125rem] font-[560]' : 'text-end text-[0.8125rem] text-ink-2'}>{tr('{share} go on', { share: share(s.value, before.value) })}</p>
                </>
              )}
              <p className="leading-tight">{s.name}</p>
              <div className="mx-auto h-10 min-w-1 rounded-[5px] bg-chart-1" style={{ width: `${b}%` }} />
              <p className="text-end font-[560]">{format(s.value)}</p>
            </Fragment>
          )
        })}
      </div>
    </ChartFrame>
  )
}
