import { CreditCardIcon } from '@phosphor-icons/react'
import { useRef } from 'react'
import { Tile, tiles } from '@/demo/tiles'
import { asTyped, code, slashed, spaced, useCard } from '@/lib/card'
import { money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { MaskedField } from '@/ui/field'
import { Panel } from '@/ui/panel'
import { toast } from '@/ui/toast'

const lines = [
  { tile: 'kinta', count: 60 },
  { tile: 'sireh', count: 30 },
] as const
const delivery = 40
const total = lines.reduce((sum, l) => sum + l.count * tiles[l.tile].price, delivery)

export function CardForm() {
  const { field, done, clear } = useCard()
  const form = useRef<HTMLFormElement>(null)
  return (
    <Panel title={tr('Pay by card')} className="h-full">
      <ul className="mb-3 grid gap-3">
        {lines.map((l) => (
          <li key={l.tile} className="flex items-center gap-3">
            <Tile id={l.tile} className="size-11 rounded-md" />
            <div className="flex-1">
              <p className="font-[560]">{tiles[l.tile].name}</p>
              <p className="text-[0.8125rem] text-ink-2">{tr('{count} tiles', { count: l.count })}</p>
            </div>
            <span>{money(l.count * tiles[l.tile].price)}</span>
          </li>
        ))}
      </ul>
      <dl className="mb-6 grid grid-cols-[1fr_auto] gap-y-1.5 border-t border-line pt-3">
        <dt className="text-ink-2">{tr('Delivery')}</dt><dd className="text-end">{money(delivery)}</dd>
        <dt className="font-[560]">{tr('Total')}</dt><dd className="text-end font-[560]">{money(total)}</dd>
      </dl>
      <form
        ref={form}
        noValidate
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (done()) {
            clear()
            toast(tr('Paid {total}', { total: money(total) }), { detail: tr('A demo, so no money moved.') })
          } else requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>('[aria-invalid=true]')?.focus())
        }}
      >
        <MaskedField label={tr('Card number')} hint={tr('This is a demo. Try 4242 4242 4242 4242.')} inputMode="numeric" autoComplete="off" before={<CreditCardIcon aria-hidden size={18} />} tidy={spaced} {...field('number')} />
        <MaskedField label={tr('Name on card')} autoComplete="off" tidy={asTyped} {...field('name')} />
        <div className="grid grid-cols-2 items-start gap-4">
          <MaskedField label={tr('Runs out')} placeholder="MM/YY" inputMode="numeric" autoComplete="off" tidy={slashed} {...field('expiry')} />
          <MaskedField label={tr('Security code')} inputMode="numeric" autoComplete="off" tidy={code} {...field('code')} />
        </div>
        <Button type="submit" size="large">{tr('Pay {total}', { total: money(total) })}</Button>
      </form>
    </Panel>
  )
}
