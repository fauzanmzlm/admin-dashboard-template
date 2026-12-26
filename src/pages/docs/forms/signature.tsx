import { useState } from 'react'
import { Button } from '@/ui/button'
import { isSigned, Signature, type Signed } from '@/ui/signature'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when someone has to sign for something in person, such as a delivery. To agree to terms, a tick box is enough. A drawn line proves little by itself, so ask a lawyer what counts where you sell.',
  examples: [
    { show: 'Delivery', title: 'Signing for a delivery', note: 'Anyone who cannot draw can type a name instead.' },
    { show: 'Typed', title: 'Starting with a typed name', note: 'Better on a computer, where drawing with a mouse is hard.' },
    { show: 'Kept', title: 'Showing it afterwards' },
  ],
  keys: [[['Tab', 'Enter'], 'Go to “Type it instead” and press it, then type a name'], [['Tab', 'Enter'], 'Undo the last line, or clear them all']],
  options: [
    ['value, onChange', 'The drawn lines, or a typed name.'],
    ['isSigned(value)', 'Says whether there is anything there.'],
    ['hint, error', 'The same as on a text field.'],
  ],
}

export function Delivery() {
  const [signed, setSigned] = useState<Signed>({ lines: [] })
  const [tried, setTried] = useState(false)
  return (
    <form
      className="grid w-full max-w-md gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!isSigned(signed)) return
        toast('Delivery signed for')
        setSigned({ lines: [] })
        setTried(false)
      }}
    >
      <p>I got <b className="font-[560]">4 boxes of Sireh leaf</b>, and none were broken.</p>
      <Signature label="Sign here" value={signed} onChange={setSigned} error={tried && !isSigned(signed) ? 'Sign, or type your name instead' : undefined} />
      <Button type="submit" className="justify-self-start">Finish delivery</Button>
    </form>
  )
}

export function Typed() {
  const [signed, setSigned] = useState<Signed>({ name: 'Adam Yusof' })
  return <Signature label="Sign the quote" value={signed} onChange={setSigned} />
}

export function Kept() {
  const line = 'M60 96C80 40 104 30 100 84C98 112 82 108 92 86C108 52 130 66 128 92C140 60 160 62 156 94C176 58 196 70 190 96C214 74 232 84 262 78'
  return (
    <figure className="w-full max-w-xs">
      <svg role="img" aria-label="Signature of Adam Yusof" viewBox="40 20 260 110" className="w-full rounded-lg ring-1 ring-line"><path d={line} fill="none" strokeWidth="2.5" strokeLinecap="round" className="stroke-ink" /></svg>
      <figcaption className="mt-2 text-ink-2">Adam Yusof, 24 December 2026 at 14:10</figcaption>
    </figure>
  )
}
