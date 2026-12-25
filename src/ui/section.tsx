import { Collapsible } from '@base-ui/react/collapsible'
import { Fieldset as Base } from '@base-ui/react/fieldset'
import { CaretDownIcon } from '@phosphor-icons/react'
import { type ReactNode, useId, useState } from 'react'
import { cx } from '@/lib/cx'
import { useKept } from '@/lib/kept'
import { Wrong } from './wrong'

type Props = {
  title: string
  /** A line of help under the title. */
  words?: string
  icon?: ReactNode
  /** Buttons at the end of the title. */
  aside?: ReactNode
  /** Under a line at the bottom, for buttons or a note. */
  footer?: ReactNode
  /** `quiet` is grey, for something less important. `plain` has no box. */
  look?: 'boxed' | 'quiet' | 'plain'
  /** Puts the title at the side on wide screens. */
  beside?: boolean
  compact?: boolean
  /** Lets people fold it. `closed` starts folded. */
  fold?: 'open' | 'closed'
  /** A name to remember by, so it stays the way each person left it. */
  remember?: string
  /** How many answers inside need another look. It opens when there are some. */
  wrong?: number
  /** The heading level, to fit the page around it. */
  level?: 2 | 3
  children: ReactNode
  className?: string
}

/** One part of a page, with its title, its help and its buttons. */
export function Section({ title, words, icon, aside, footer, look = 'boxed', beside, compact, fold, remember, wrong = 0, level = 2, children, className }: Props) {
  const id = useId()
  const [open, setOpen] = useKept(fold && remember, fold !== 'closed')
  const [forced, setForced] = useState(false)
  const [was, setWas] = useState(0)
  if (wrong !== was) {
    setWas(wrong)
    // Opened for now, without changing what this person likes.
    if (wrong > was) setForced(true)
  }
  const shown = !fold || open || forced
  const Heading = `h${level}` as const
  const pad = look === 'plain' ? '' : compact ? 'px-4' : 'px-4 sm:px-5'
  const gap = compact ? 'py-3' : 'py-4'
  const name = <span id={id} className="min-w-0 [overflow-wrap:anywhere]">{title}</span>

  const top = (
    <div className={cx('flex flex-wrap items-start gap-x-4 gap-y-2', !beside && pad, !beside && (look === 'plain' ? 'pb-3' : gap))}>
      <div className="flex min-w-0 flex-1 gap-3">
        {icon && <span aria-hidden className="mt-0.5 shrink-0 text-ink-2 [&_svg]:size-5">{icon}</span>}
        <div className="min-w-0 flex-1">
          <Heading className={cx(level === 3 && 'font-[560]')}>
            {fold ? (
              <Collapsible.Trigger className="group flex max-w-full items-center gap-2 rounded text-start">
                {name}
                <Wrong count={wrong} />
                <CaretDownIcon aria-hidden size={14} weight="bold" className="shrink-0 text-ink-3 transition-transform duration-200 group-data-panel-open:rotate-180" />
              </Collapsible.Trigger>
            ) : (
              <span className="flex items-center gap-2">{name}<Wrong count={wrong} /></span>
            )}
          </Heading>
          {words && <p className="mt-0.5 text-ink-2">{words}</p>}
        </div>
      </div>
      {aside && <div className="flex shrink-0 flex-wrap items-center gap-2">{aside}</div>}
    </div>
  )
  const inside = (
    <>
      <div className={cx('min-w-0', !beside && look !== 'plain' && cx(pad, footer || compact ? 'pb-4' : 'pb-5'))}>{children}</div>
      {footer && <div className={cx('flex flex-wrap items-center justify-end gap-2 border-t border-line', beside ? 'mt-5 pt-4' : cx(pad, 'py-3', look === 'plain' && 'mt-4'))}>{footer}</div>}
    </>
  )
  return (
    <Collapsible.Root
      open={shown}
      onOpenChange={(next) => {
        setForced(false)
        setOpen(next)
      }}
      render={<section aria-labelledby={id} />}
      className={cx(
        'min-w-0',
        look === 'boxed' && 'rounded-xl bg-panel ring-1 ring-line', look === 'quiet' && 'rounded-xl bg-fill',
        beside && cx('grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-4 md:grid-cols-[13rem_minmax(0,1fr)]', look !== 'plain' && cx(pad, compact ? 'py-3' : 'py-5')),
        className,
      )}
    >
      {top}
      {/* Folded content stays in the page, so answers aren't lost and the browser's own search still finds them. */}
      {fold ? <Collapsible.Panel hiddenUntilFound className="h-(--collapsible-panel-height) min-w-0 overflow-hidden -mx-1 px-1 transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 [&[hidden]]:h-0">{inside}</Collapsible.Panel> : beside ? <div className="min-w-0">{inside}</div> : inside}
    </Collapsible.Root>
  )
}

/** A light frame around fields that answer one question together, such as an address. */
export function Fieldset({ title, hint, look = 'frame', disabled, children, className }: { title: string; hint?: string; look?: 'frame' | 'plain'; disabled?: boolean; children: ReactNode; className?: string }) {
  const id = useId()
  return (
    <Base.Root disabled={disabled} aria-describedby={hint && id} className={cx('min-w-0', look === 'frame' && 'rounded-xl border border-line px-4 pt-1 pb-4', className)}>
      <legend className={cx('font-[560]', look === 'frame' ? '-ms-1.5 px-1.5' : 'mb-2')}>{title}</legend>
      {hint && <p id={id} className="mb-3 text-[0.8125rem] text-ink-2">{hint}</p>}
      <div className={cx(disabled && 'opacity-50')}>{children}</div>
    </Base.Root>
  )
}
