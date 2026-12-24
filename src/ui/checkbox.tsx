import { Checkbox as Base } from '@base-ui/react/checkbox'
import { CheckIcon, MinusIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { cx } from '@/lib/cx'

type Props = Omit<ComponentProps<typeof Base.Root>, 'className' | 'children'> & { children?: ReactNode }

export function Checkbox({ children, ...rest }: Props) {
  const box = (
    <Base.Root
      className="grid size-[1.125rem] shrink-0 place-items-center rounded-[5px] bg-panel text-on-act ring-1 ring-inset ring-edge transition-colors aria-invalid:ring-bad data-checked:bg-act data-checked:ring-act data-indeterminate:bg-act data-indeterminate:ring-act data-disabled:opacity-45"
      {...rest}
    >
      <Base.Indicator>
        {rest.indeterminate ? <MinusIcon size={12} weight="bold" /> : <CheckIcon size={12} weight="bold" />}
      </Base.Indicator>
    </Base.Root>
  )
  if (!children) return box
  return <label className={cx('flex min-h-6 items-center gap-2.5', rest.disabled && 'text-ink-3')}>{box}{children}</label>
}
