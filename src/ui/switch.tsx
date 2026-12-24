import { Switch as Base } from '@base-ui/react/switch'
import type { ComponentProps, ReactNode } from 'react'

type Props = Omit<ComponentProps<typeof Base.Root>, 'className' | 'children'> & { children: ReactNode; hint?: string }

export function Switch({ children, hint, ...rest }: Props) {
  return (
    <label className="flex items-start justify-between gap-6">
      <span className="grid gap-0.5">
        <span className="font-[560]">{children}</span>
        {hint && <span className="text-[0.8125rem] text-ink-3">{hint}</span>}
      </span>
      <Base.Root
        className="flex h-6 w-10 shrink-0 rounded-full bg-edge p-0.5 transition-colors data-checked:bg-act data-disabled:opacity-45"
        {...rest}
      >
        <Base.Thumb className="size-5 rounded-full bg-bg transition-transform duration-150 data-checked:translate-x-4 rtl:data-checked:-translate-x-4" />
      </Base.Root>
    </label>
  )
}
