import { Tabs as Base } from '@base-ui/react/tabs'
import { type ReactNode, useState } from 'react'
import { cx } from '@/lib/cx'
import { Wrong } from './wrong'

type Props = {
  tabs: { value: string; label: string; icon?: ReactNode; count?: number; /** How many answers in it need another look. */ wrong?: number; panel?: ReactNode }[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  look?: 'line' | 'fill'
  vertical?: boolean
  label: string
  /** Keeps a tab's content once it has been opened, so typed answers and loaded data stay. Without it, a tab starts fresh each time. */
  keep?: boolean
  /** One panel shared by every tab, for filters. */
  children?: ReactNode
}

export function Tabs({ tabs, value, defaultValue = tabs[0]?.value, onChange, look = 'line', vertical, label, keep, children }: Props) {
  const [own, setOwn] = useState(defaultValue)
  const open = value ?? own
  const [seen, setSeen] = useState([open])
  if (open !== undefined && !seen.includes(open)) setSeen([...seen, open])
  const line = look === 'line'
  return (
    <Base.Root orientation={vertical ? 'vertical' : 'horizontal'} className={vertical ? 'flex gap-6' : undefined} value={open} onValueChange={(next) => { setOwn(String(next)); onChange?.(String(next)) }}>
      <Base.List
        aria-label={label}
        className={cx(
          'relative isolate flex overflow-x-auto [scrollbar-width:none]',
          vertical ? 'shrink-0 flex-col gap-0.5' : line ? 'gap-5 shadow-[inset_0_-1px_var(--line)]' : 'w-fit max-w-full rounded-[10px] bg-fill p-1',
        )}
      >
        {tabs.map((t) => (
          <Base.Tab
            key={t.value}
            value={t.value}
            className={cx(
              'flex shrink-0 items-center gap-1.5 whitespace-nowrap text-ink-2 -outline-offset-2 hover:text-ink data-active:text-ink data-active:font-[560]',
              vertical ? 'h-9 rounded-lg px-3' : line ? 'h-10' : 'h-8 rounded-md px-3',
            )}
          >
            {t.icon}
            {t.label}
            {t.count !== undefined && <span className="text-[0.8125rem] font-[450] text-ink-3">{t.count}</span>}
            <Wrong count={t.wrong} />
          </Base.Tab>
        ))}
        <Base.Indicator
          className={cx(
            'absolute left-(--active-tab-left) -z-10 w-(--active-tab-width) transition-[left,top,width] duration-200 ease-out',
            vertical ? 'top-(--active-tab-top) h-9 rounded-lg bg-fill-strong' : line ? 'bottom-0 h-0.5 bg-ink' : 'top-1 h-8 rounded-md bg-panel shadow-[0_1px_2px_rgb(0_0_0/0.12)]',
          )}
        />
      </Base.List>
      {children
        ? tabs.map((t) => <Base.Panel key={t.value} value={t.value} tabIndex={-1} className="outline-none">{children}</Base.Panel>)
        : tabs.map((t) => t.panel && <Base.Panel key={t.value} value={t.value} keepMounted={keep && seen.includes(t.value)} className={vertical ? 'min-w-0 flex-1 py-1.5' : 'pt-4'}>{t.panel}</Base.Panel>)}
    </Base.Root>
  )
}
