import { BankIcon, CreditCardIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { Panel } from '@/ui/panel'
import { RadioPick } from '@/ui/radio'
import { toast } from '@/ui/toast'

const ways = [
  { value: 'work', label: tr('Work card'), note: tr('Ends in 4242, runs out 08/28'), art: <CreditCardIcon size={22} aria-hidden /> },
  { value: 'personal', label: tr('Personal card'), note: tr('Ends in 1881, runs out 03/27'), art: <CreditCardIcon size={22} aria-hidden /> },
  { value: 'bank', label: tr('Bank transfer'), note: tr('Ships when the money arrives'), art: <BankIcon size={22} aria-hidden /> },
]

export function PayWith() {
  const [way, setWay] = useState('work')
  const [busy, setBusy] = useState(false)
  const pay = () => {
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      toast(way === 'bank' ? tr('Bank details sent') : tr('Order paid'))
    }, 1200)
  }
  return (
    <Panel title={tr('Pay with')} className="flex h-full flex-col">
      <RadioPick hideLabel label={tr('Pay with')} options={ways} value={way} onChange={setWay} />
      <dl className="mt-5 grid grid-cols-[1fr_auto] gap-y-1.5">
        <dt className="text-ink-2">{tr('1,240 Kinta arc')}</dt><dd className="text-end">{money(6820)}</dd>
        <dt className="text-ink-2">{tr('Delivery to Tampines')}</dt><dd className="text-end">{money(340)}</dd>
        <dt className="font-[560]">{tr('Total')}</dt><dd className="text-end font-[560]">{money(7160)}</dd>
      </dl>
      <div className="mt-auto pt-5">
        <Button size="large" className="w-full" busy={busy} onClick={pay}>{way === 'bank' ? tr('Send me the bank details') : tr('Pay RM7,160')}</Button>
      </div>
    </Panel>
  )
}
