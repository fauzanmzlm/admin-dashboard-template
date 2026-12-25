import { type KeyboardEvent, type ReactNode, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button, type ButtonProps } from './button'

type Props = Omit<ButtonProps, 'onClick' | 'children'> & {
  children: ReactNode
  /** Runs once the button has been held long enough. */
  onHold: () => void
  /** How long, in milliseconds. */
  time?: number
}

/** Fills up while it is held. Letting go early does nothing, so it stops slips without a dialog. */
export function HoldButton({ children, onHold, time = 1200, className, ...rest }: Props) {
  const [held, setHeld] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const start = () => {
    clearTimeout(timer.current)
    setHeld(true)
    timer.current = setTimeout(() => {
      setHeld(false)
      onHold()
    }, time)
  }
  const stop = () => {
    clearTimeout(timer.current)
    setHeld(false)
  }
  const key = (e: KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (!e.repeat) start()
  }
  return (
    <Button look="danger" {...rest} aria-description={tr('Press and hold to confirm')} onPointerDown={(e) => e.button === 0 && start()} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onKeyDown={key} onKeyUp={stop} onBlur={stop} onContextMenu={(e) => e.preventDefault()} className={cx('relative touch-manipulation overflow-hidden select-none', className)}>
      <i aria-hidden className="absolute inset-y-0 start-0 bg-current opacity-20" style={{ width: held ? '100%' : 0, transition: held ? `width ${time}ms linear` : 'width 150ms ease-out' }} />
      {children}
    </Button>
  )
}
