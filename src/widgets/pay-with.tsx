import { BankIcon, CreditCardIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/ui/button'
import { Panel } from '@/ui/panel'
import { RadioPick } from '@/ui/radio'
import { toast } from '@/ui/toast'

const ways = [
  { value: 'work', label: 'Work card', note: 'Ends in 4242, runs out 08/28', art: <CreditCardIcon size={22} aria-hidden /> },
  { value: 'personal', label: 'Personal card', note: 'Ends in 1881, runs out 03/27', art: <CreditCardIcon size={22} aria-hidden /> },
  { value: 'bank', label: 'Bank transfer', note: 'Ships when the money arrives', art: <BankIcon size={22} aria-hidden /> },
]

export function PayWith() {
  const [way, setWay] = useState('work')
  const [busy, setBusy] = useState(false)
  const pay = () => {
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      toast(way === 'bank' ? 'Bank details sent' : 'Order paid')
    }, 1200)
  }
  return (
    <Panel title="Pay with" className="flex h-full flex-col">
      <RadioPick hideLabel label="Pay with" options={ways} value={way} onChange={setWay} />
      <dl className="mt-5 grid grid-cols-[1fr_auto] gap-y-1.5">
        <dt className="text-ink-2">1,240 Alfama arc</dt><dd className="text-end">€6,820</dd>
        <dt className="text-ink-2">Delivery to Bristol</dt><dd className="text-end">€340</dd>
        <dt className="font-[560]">Total</dt><dd className="text-end font-[560]">€7,160</dd>
      </dl>
      <div className="mt-auto pt-5">
        <Button size="large" className="w-full" busy={busy} onClick={pay}>{way === 'bank' ? 'Send me the bank details' : 'Pay €7,160'}</Button>
      </div>
    </Panel>
  )
}
