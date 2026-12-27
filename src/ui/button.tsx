import { Button as Base } from '@base-ui/react/button'
import { CircleNotchIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from '@/lib/cx'

export const looks = {
  primary: 'bg-act text-on-act hover:bg-act-hover',
  secondary: 'bg-panel text-ink ring-1 ring-inset ring-line hover:bg-fill',
  quiet: 'text-ink hover:bg-fill',
  danger: 'bg-bad-fill text-bad hover:ring-1 hover:ring-inset hover:ring-bad',
  erase: 'bg-[#b3261e] text-white hover:bg-[#921c16]',
  success: 'bg-[#1c6b48] text-white hover:bg-[#145538]',
  'success-pale': 'bg-good/12 text-good hover:ring-1 hover:ring-inset hover:ring-good',
  warning: 'bg-[#f3bd3c] text-[#2b1d00] hover:bg-[#e2a81f]',
  'warning-pale': 'bg-warn/12 text-warn hover:ring-1 hover:ring-inset hover:ring-warn',
  info: 'bg-[#0a6c93] text-white hover:bg-[#085573]',
  'info-pale': 'bg-info/12 text-info hover:ring-1 hover:ring-inset hover:ring-info',
}
const sizes = { small: 'h-(--small) px-2.5 text-[0.8125rem]', medium: 'h-(--medium) px-3.5', large: 'h-(--large) px-5 text-[0.9375rem]' }

export type ButtonProps = Omit<ComponentProps<typeof Base>, 'className'> & {
  look?: keyof typeof looks
  size?: keyof typeof sizes
  /** Shows a spinner and ignores clicks, but keeps keyboard focus. */
  busy?: boolean
  /** Square, for a single icon. Give it an aria-label. */
  icon?: boolean
  className?: string
}

const shape = (look: keyof typeof looks, size: keyof typeof sizes, icon?: boolean, className?: string, off?: boolean) =>
  cx(
    'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-[560] whitespace-nowrap transition-[background-color,scale] duration-100 active:scale-[0.98] [&_svg]:size-[1.15em] [&_svg]:shrink-0',
    looks[look],
    sizes[size],
    icon && 'aspect-square px-0! [&_svg]:size-[1.125rem]',
    off && 'opacity-45',
    className,
  )

export function Button({ look = 'primary', size = 'medium', busy, icon, disabled, className, children, ...rest }: ButtonProps) {
  return (
    <Base disabled={disabled || busy} focusableWhenDisabled={busy} aria-busy={busy || undefined} className={shape(look, size, icon, className, disabled)} {...rest}>
      {busy && <CircleNotchIcon className="animate-spin" aria-hidden />}
      {children}
    </Base>
  )
}

/** Looks like a button and goes to a page, so it can open in a new tab. */
export function LinkButton({ look = 'primary', size = 'medium', icon, className, ...rest }: ComponentProps<typeof Link> & Pick<ButtonProps, 'look' | 'size' | 'icon'> & { className?: string }) {
  return <Link className={shape(look, size, icon, className)} {...rest} />
}

/** Joins related buttons into one block. */
export function ButtonGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="inline-flex -space-x-px *:rounded-none *:first:rounded-s-lg *:last:rounded-e-lg *:focus-visible:z-1 rtl:space-x-reverse">
      {children}
    </div>
  )
}
