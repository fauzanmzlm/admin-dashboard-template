import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { type ReactNode, useLayoutEffect, useRef } from 'react'
import { cx } from '@/lib/cx'
import { move } from '@/lib/motion'

type Props<T extends string> = {
  label: string
  options: { value: T; label: string; icon?: ReactNode }[]
  value: T
  onChange: (value: T) => void
  size?: 'small' | 'medium'
  /** Shows only the icons. The labels stay for screen readers. */
  icons?: boolean
  /** Takes the whole width, in equal parts. */
  wide?: boolean
  disabled?: boolean
}

/** Two to five ways to see the same thing, with one always on. */
export function Segments<T extends string>({ label, options, value, onChange, size = 'medium', icons, wide, disabled }: Props<T>) {
  const box = useRef<HTMLDivElement>(null)
  const was = useRef<{ left: number; width: number }>(undefined)
  // The white marker slides over from the last choice.
  useLayoutEffect(() => {
    const mark = box.current?.querySelector<HTMLElement>('[data-mark]')
    const on = mark?.parentElement
    if (!mark || !on) return
    const now = { left: on.offsetLeft, width: on.offsetWidth }
    if (was.current && was.current.left !== now.left) move(mark, [{ left: `${was.current.left - now.left}px`, width: `${was.current.width}px` }, { left: '0px', width: `${now.width}px` }])
    was.current = now
  }, [value])
  return (
    <RadioGroup ref={box} aria-label={label} value={value} onValueChange={(v) => onChange(v as T)} disabled={disabled} className={cx('relative isolate inline-flex max-w-full rounded-[calc(var(--radius-lg)+2px)] bg-fill p-0.5', wide && 'w-full', disabled && 'opacity-45')}>
      {options.map((o) => (
        <Radio.Root
          key={o.value}
          value={o.value}
          aria-label={icons ? o.label : undefined}
          title={icons ? o.label : undefined}
          className={cx(
            'relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg text-ink-2 hover:text-ink data-checked:font-[560] data-checked:text-ink data-disabled:cursor-default [&_svg]:size-4.5',
            size === 'small' ? 'h-[calc(var(--small)-0.25rem)]' : 'h-[calc(var(--medium)-0.25rem)]', icons ? 'aspect-square' : 'min-w-0 px-3', wide && 'flex-1',
          )}
        >
          {o.value === value && <i aria-hidden data-mark className="absolute inset-y-0 left-0 -z-1 w-full rounded-lg bg-panel shadow-[0_1px_2px_rgb(0_0_0/0.14)] dark:bg-fill-strong" />}
          {o.icon}
          {!icons && <span className="truncate">{o.label}</span>}
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
