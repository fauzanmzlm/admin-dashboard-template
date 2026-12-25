import { Accordion as Base } from '@base-ui/react/accordion'
import { Collapsible } from '@base-ui/react/collapsible'
import { CaretDownIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

type Props = {
  items: { title: string; body: ReactNode; icon?: ReactNode; disabled?: boolean }[]
  /** Lets several stay open together. */
  many?: boolean
  boxed?: boolean
  /** Titles that start open. */
  open?: string[]
}

export function Accordion({ items, many, boxed, open }: Props) {
  return (
    <Base.Root multiple={many} defaultValue={open} hiddenUntilFound className={cx('w-full', boxed ? 'grid gap-2' : 'divide-y divide-line border-y border-line')}>
      {items.map((item) => (
        <Base.Item key={item.title} value={item.title} disabled={item.disabled} className={cx('data-disabled:opacity-45', boxed && 'rounded-xl bg-panel ring-1 ring-line')}>
          <Base.Header className="text-sm">
            <Base.Trigger className={cx('group flex min-h-12 w-full items-center gap-3 text-start font-[560] -outline-offset-2', boxed ? 'rounded-xl px-4' : 'rounded px-1')}>
              {item.icon}
              <span className="flex-1 py-2.5">{item.title}</span>
              <CaretDownIcon aria-hidden className="shrink-0 text-ink-3 transition-transform duration-200 group-data-panel-open:rotate-180" />
            </Base.Trigger>
          </Base.Header>
          <Base.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 [&[hidden]]:h-0">
            <div className={cx('pb-4 text-ink-2', boxed ? 'px-4' : 'px-1')}>{item.body}</div>
          </Base.Panel>
        </Base.Item>
      ))}
    </Base.Root>
  )
}

/** Keeps extra detail out of the way until someone asks for it. */
export function ShowMore({ more = tr('Show more'), less = tr('Show less'), children }: { more?: string; less?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <Collapsible.Root open={open} onOpenChange={setOpen}>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">{children}</Collapsible.Panel>
      <Collapsible.Trigger className="mt-1.5 inline-flex items-center gap-1 rounded font-[560] underline-offset-4 hover:underline">
        {open ? less : more}
        <CaretDownIcon aria-hidden className={cx('transition-transform duration-200', open && 'rotate-180')} />
      </Collapsible.Trigger>
    </Collapsible.Root>
  )
}
