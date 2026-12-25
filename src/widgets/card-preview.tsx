import { useRef, useState } from 'react'
import { asTyped, code, slashed, spaced, useCard } from '@/lib/card'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { MaskedField } from '@/ui/field'
import { Panel } from '@/ui/panel'
import { toast } from '@/ui/toast'

const side = 'absolute inset-0 overflow-hidden rounded-2xl bg-[#18202F] text-white ring-1 ring-white/15 ring-inset backface-hidden'

/** One tile shape, repeated along the end of the card. */
function Pattern() {
  return (
    <svg aria-hidden viewBox="0 0 80 200" className="absolute inset-y-0 end-0 h-full rtl:-scale-x-100">
      {Array.from({ length: 10 }, (_, i) => {
        const x = i % 2
        const y = Math.floor(i / 2)
        return <path key={i} d="M0 0h28a28 28 0 0 1-28 28zM40 40H26a14 14 0 0 1 14-14z" fill={y % 2 ? '#E3A72F' : '#1F3FB5'} stroke={y % 2 ? '#E3A72F' : '#1F3FB5'} strokeWidth={0.6} transform={`translate(${x * 40} ${y * 40}) rotate(${(x + (y % 2) * 2) * 90} 20 20)`} />
      })}
    </svg>
  )
}

export function CardPreview() {
  const { card, field, done, clear } = useCard()
  const [turned, setTurned] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const number = card.number || '•••• •••• •••• ••••'
  return (
    <Panel title={tr('Add a card')} className="h-full">
      <div aria-hidden className="mx-auto mb-6 aspect-[1.586] w-full max-w-80 perspective-[1000px]">
        <div className={cx('relative size-full transition-transform duration-500 ease-out transform-3d', turned && 'rotate-y-180')}>
          <div className={side}>
            <Pattern />
            <div className="relative flex h-full flex-col p-5">
              <span className="text-base font-[600]">{tr('Metadata Card')}</span>
              <span dir="ltr" className="mt-auto text-start text-lg tracking-wide">{number}</span>
              <span className="mt-2 flex max-w-[70%] justify-between gap-4 text-[0.8125rem]">
                <span className="truncate">{card.name || tr('Name on card')}</span>
                <span>{card.expiry || 'MM/YY'}</span>
              </span>
            </div>
          </div>
          <div className={cx(side, 'rotate-y-180')}>
            <div className="mt-6 h-10 bg-black" />
            <div className="mx-5 mt-5 flex h-9 items-center justify-end rounded bg-[#F6F5EF] px-3 text-[#18202F]">{card.code || '•••'}</div>
            <p className="mx-5 mt-2 text-end text-[0.8125rem]">{tr('Security code')}</p>
          </div>
        </div>
      </div>
      <form
        ref={form}
        noValidate
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          if (done()) {
            clear()
            toast(tr('Card added'), { detail: tr('A demo, so nothing was saved.') })
          } else requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>('[aria-invalid=true]')?.focus())
        }}
      >
        <MaskedField label={tr('Card number')} hint={tr('This is a demo. Try 4242 4242 4242 4242.')} inputMode="numeric" autoComplete="off" tidy={spaced} {...field('number')} />
        <MaskedField label={tr('Name on card')} autoComplete="off" tidy={asTyped} {...field('name')} />
        <div className="grid grid-cols-2 items-start gap-4">
          <MaskedField label={tr('Runs out')} placeholder="MM/YY" inputMode="numeric" autoComplete="off" tidy={slashed} {...field('expiry')} />
          <MaskedField label={tr('Security code')} inputMode="numeric" autoComplete="off" onFocus={() => setTurned(true)} onBlur={() => setTurned(false)} tidy={code} {...field('code')} />
        </div>
        <Button type="submit" size="large">{tr('Add card')}</Button>
      </form>
    </Panel>
  )
}
