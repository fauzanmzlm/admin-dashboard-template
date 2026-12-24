import { useState } from 'react'
import { count } from '@/lib/format'
import { Button } from '@/ui/button'
import { RadioPick } from '@/ui/radio'
import { Stepper } from '@/ui/stepper'
import { toast } from '@/ui/toast'

const glazes = [
  { value: 'cobalt', label: 'Cobalt', colour: '#1F3FB5' },
  { value: 'ochre', label: 'Ochre', colour: '#E3A72F' },
  { value: 'celadon', label: 'Celadon', colour: '#86B59C' },
  { value: 'iron', label: 'Iron', colour: '#8A3B22' },
]
/** `across` is how many tiles fit along the picture. */
const sizes = {
  small: { label: '10 cm', price: 3.1, box: 50, across: 6 },
  medium: { label: '14 cm', price: 5.5, box: 25, across: 4 },
  large: { label: '20 cm', price: 10.2, box: 12, across: 3 },
}
const arc = 'M0 0h28a28 28 0 0 1-28 28zM40 40H26a14 14 0 0 1 14-14z'

export function ProductPicker() {
  const [glaze, setGlaze] = useState('cobalt')
  const [size, setSize] = useState<keyof typeof sizes>('medium')
  const [boxes, setBoxes] = useState(2)
  const chosen = glazes.find((g) => g.value === glaze) ?? glazes[0]
  const { across, box, price } = sizes[size]
  const total = (boxes * box * price).toLocaleString('en-GB', { style: 'currency', currency: 'EUR' })

  return (
    <section aria-label="Alfama arc" className="flex h-full flex-col overflow-hidden rounded-xl bg-panel ring-1 ring-line">
      <svg viewBox={`0 0 ${across * 40} ${across * 20}`} role="img" aria-label={`Alfama arc in ${glaze}, ${sizes[size].label}`} className="block w-full bg-[#F6F5EF]">
        {Array.from({ length: across * Math.ceil(across / 2) }, (_, i) => {
          const x = i % across
          const y = Math.floor(i / across)
          return <path key={i} d={arc} fill={chosen?.colour} stroke={chosen?.colour} strokeWidth={0.6} transform={`translate(${x * 40} ${y * 40}) rotate(${((x % 2) + (y % 2) * 2) * 90} 20 20)`} />
        })}
      </svg>
      <div className="flex flex-1 flex-col gap-5 p-5">
        <div>
          <h2>Alfama arc</h2>
          <p className="text-ink-2">Glazed by hand, and safe outdoors.</p>
        </div>
        <RadioPick label="Glaze" look="swatches" options={glazes} value={glaze} onChange={setGlaze} />
        <RadioPick label="Size" look="chips" options={(Object.keys(sizes) as (keyof typeof sizes)[]).map((s) => ({ value: s, label: sizes[s].label }))} value={size} onChange={setSize} />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Stepper label="Boxes" value={boxes} onChange={setBoxes} />
          <span className="text-ink-2">{boxes === 1 ? 'box' : 'boxes'}, {count(boxes * box)} tiles</span>
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <output className="text-2xl font-[520] tracking-tight">{total}</output>
          <Button onClick={() => toast(`${boxes} ${boxes === 1 ? 'box' : 'boxes'} added`)}>Add to order</Button>
        </div>
      </div>
    </section>
  )
}
