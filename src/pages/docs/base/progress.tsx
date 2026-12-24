import { useEffect, useState } from 'react'
import { firings, now } from '@/demo/data'
import { tiles } from '@/demo/tiles'
import { clock } from '@/lib/format'
import { Button } from '@/ui/button'
import { Progress, Ring, Steps } from '@/ui/progress'
import { flag, type Page, pick, text } from '../types'

export const page: Page = {
  when: 'Use a bar when you know how much is done. If you only know that something is happening, leave out the value. For waits under a second, show nothing.',
  bench: {
    controls: [text('label', 'Label', 'Packing order 48209'), pick('value', 'Done', ['0', '25', '60', '100'], '60'), text('detail', 'Detail', ''), pick('size', 'Size', ['thin', 'thick']), flag('unknown', 'Unknown length')],
    show: (v) => <div className="w-full max-w-sm"><Progress label={String(v.label)} value={v.unknown ? undefined : Number(v.value)} detail={String(v.detail) || undefined} size={v.size as 'thin'} /></div>,
    code: (v) => `<Progress label="${v.label}"${v.unknown ? '' : ` value={${v.value}}`}${v.detail ? ` detail="${v.detail}"` : ''}${v.size === 'thick' ? ' size="thick"' : ''} />`,
  },
  examples: [
    { show: 'KilnsNow', title: 'Kilns right now', note: 'Each bar takes the colour of its tile.' },
    { show: 'Rings', title: 'Rings', note: 'For a target, where the whole matters as much as the part.' },
    { show: 'Checkout', title: 'Steps' },
    { show: 'Upload', title: 'Moving by itself' },
  ],
  states: [
    { name: 'Going', show: <Progress label="Firing" value={60} /> },
    { name: 'Not known', show: <Progress label="Firing" /> },
    { name: 'Done', show: <Progress label="Firing" value={100} /> },
  ],
  options: [
    ['label', 'What is being done.'],
    ['value', 'From 0 to 100.', 'a moving bar, for an unknown length'],
    ['detail', 'Words in place of the percentage.', 'the percentage'],
    ['size', 'thin or thick.', 'thin'],
    ['colour', 'Any theme colour.', 'the ink colour'],
    ['hideLabel', 'Keeps the label for screen readers only.'],
  ],
}

export function KilnsNow() {
  return (
    <div className="grid w-full max-w-md gap-5">
      {firings.filter((f) => f.start <= now && f.end > now).map((f) => (
        <Progress key={f.id} label={`Kiln ${f.kiln}, ${tiles[f.tile].name}`} value={((now - f.start) / (f.end - f.start)) * 100} detail={`Ready at ${clock(f.end)}`} colour={tiles[f.tile].ink} />
      ))}
    </div>
  )
}

export function Rings() {
  return (
    <div className="flex flex-wrap justify-center gap-10 text-center">
      {([['Sales target', 82, 'var(--act)'], ['Kiln use', 64, 'var(--chart-4)'], ['On-time delivery', 97, 'var(--chart-3)']] as const).map(([label, value, colour]) => (
        <div key={label} className="grid justify-items-center gap-2">
          <Ring label={label} value={value} colour={colour} />
          <span className="text-ink-2" aria-hidden>{label}</span>
        </div>
      ))}
    </div>
  )
}

export function Checkout() {
  const steps = ['Tiles', 'Delivery', 'Payment', 'Done']
  const [at, setAt] = useState(1)
  return (
    <div className="grid w-full max-w-lg justify-items-center gap-6">
      <Steps label="Checkout" steps={steps} at={at} />
      <div className="flex gap-2">
        <Button look="secondary" size="small" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</Button>
        <Button size="small" disabled={at === steps.length - 1} onClick={() => setAt(at + 1)}>Next step</Button>
      </div>
    </div>
  )
}

export function Upload() {
  const [done, setDone] = useState<number>()
  const busy = done !== undefined && done < 100
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => setDone(Math.min(100, done + 4 + (done % 7))), 180)
    return () => clearTimeout(timer)
  }, [done, busy])
  return (
    <div className="grid w-full max-w-sm justify-items-center gap-4">
      <Progress label="price-list.csv" value={done ?? 0} detail={done === 100 ? 'Uploaded' : undefined} />
      <Button look="secondary" size="small" disabled={busy} onClick={() => setDone(0)}>{done === 100 ? 'Upload again' : 'Upload'}</Button>
    </div>
  )
}
