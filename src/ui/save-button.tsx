import { CheckIcon, CircleNotchIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { tr } from '@/lib/i18n'
import { move } from '@/lib/motion'
import { Button, type ButtonProps } from './button'

type Props = Omit<ButtonProps, 'onClick' | 'children' | 'busy'> & {
  children?: string
  /** Waits for this. If it fails, the button says so and can be pressed again. */
  onSave: () => Promise<unknown>
}

/** Goes from "Save" to a spinner to "Saved", and changes its width smoothly. */
export function SaveButton({ children = tr('Save'), onSave, ...rest }: Props) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle')
  const box = useRef<HTMLSpanElement>(null)
  const width = useRef<number>(undefined)
  const words = { idle: children, busy: tr('Saving'), done: tr('Saved'), failed: tr('Try again') }[state]
  const icons: Record<typeof state, ReactNode> = { idle: null, busy: <CircleNotchIcon aria-hidden className="animate-spin" />, done: <CheckIcon aria-hidden weight="bold" />, failed: <WarningCircleIcon aria-hidden /> }

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const now = el.offsetWidth
    if (width.current && width.current !== now) move(el, [{ width: `${width.current}px` }, { width: `${now}px` }])
    width.current = now
  }, [state])
  useEffect(() => {
    if (state !== 'done') return
    const timer = setTimeout(() => setState('idle'), 1800)
    return () => clearTimeout(timer)
  }, [state])

  const save = async () => {
    if (state === 'busy') return
    setState('busy')
    try {
      await onSave()
      setState('done')
    } catch {
      setState('failed')
    }
  }
  return (
    <>
      <Button {...rest} aria-busy={state === 'busy' || undefined} onClick={() => void save()}>
        <span ref={box} className="inline-flex items-center gap-1.5 overflow-hidden">{icons[state]}{words}</span>
      </Button>
      <span role="status" className="sr-only">{state === 'idle' ? '' : words}</span>
    </>
  )
}
