import { Tabs as Base } from '@base-ui/react/tabs'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'

type Props = {
  tabs: { value: string; label: string; count?: number; panel?: ReactNode }[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  look?: 'line' | 'fill'
  label: string
  /** One panel shared by every tab, for filters. */
  children?: ReactNode
}

export function Tabs({ tabs, value, defaultValue = tabs[0]?.value, onChange, look = 'line', label, children }: Props) {
  const line = look === 'line'
  return (
    <Base.Root value={value} defaultValue={value === undefined ? defaultValue : undefined} onValueChange={(next) => onChange?.(String(next))}>
      <Base.List
        aria-label={label}
        className={cx(
          'relative isolate flex overflow-x-auto [scrollbar-width:none]',
          line ? 'gap-5 shadow-[inset_0_-1px_var(--line)]' : 'w-fit max-w-full rounded-[10px] bg-fill p-1',
        )}
      >
        {tabs.map((t) => (
          <Base.Tab
            key={t.value}
            value={t.value}
            className={cx(
              'flex shrink-0 items-center gap-1.5 whitespace-nowrap text-ink-2 -outline-offset-2 hover:text-ink data-active:text-ink data-active:font-[560]',
              line ? 'h-10' : 'h-8 rounded-md px-3',
            )}
          >
            {t.label}
            {t.count !== undefined && <span className="text-[0.8125rem] font-[450] text-ink-3">{t.count}</span>}
          </Base.Tab>
        ))}
        <Base.Indicator
          className={cx(
            'absolute left-(--active-tab-left) -z-10 w-(--active-tab-width) transition-[left,width] duration-200 ease-out',
            line ? 'bottom-0 h-0.5 bg-ink' : 'top-1 h-8 rounded-md bg-panel shadow-[0_1px_2px_rgb(0_0_0/0.12)]',
          )}
        />
      </Base.List>
      {children
        ? tabs.map((t) => <Base.Panel key={t.value} value={t.value} tabIndex={-1} className="outline-none">{children}</Base.Panel>)
        : tabs.map((t) => t.panel && <Base.Panel key={t.value} value={t.value} className="pt-4">{t.panel}</Base.Panel>)}
    </Base.Root>
  )
}
