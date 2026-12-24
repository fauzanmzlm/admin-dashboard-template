import { NumberField } from '@base-ui/react/number-field'
import { MinusIcon, PlusIcon } from '@phosphor-icons/react'

type Props = { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; className?: string }

/** A number with buttons to change it by one. People can also type, or use the arrow keys. */
export function Stepper({ label, value, onChange, min = 1, max = 99, className }: Props) {
  const button = 'grid w-9 place-items-center rounded-md hover:bg-fill data-disabled:opacity-45'
  return (
    <NumberField.Root value={value} onValueChange={(v) => onChange(v ?? min)} min={min} max={max} className={className}>
      <NumberField.Group className="inline-flex h-10 items-stretch rounded-lg p-0.5 ring-1 ring-edge/70 ring-inset focus-within:ring-2 focus-within:ring-ink">
        <NumberField.Decrement aria-label={`One less, ${label}`} className={button}><MinusIcon aria-hidden /></NumberField.Decrement>
        <NumberField.Input aria-label={label} className="w-10 bg-transparent text-center font-[560] outline-none" />
        <NumberField.Increment aria-label={`One more, ${label}`} className={button}><PlusIcon aria-hidden /></NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  )
}
