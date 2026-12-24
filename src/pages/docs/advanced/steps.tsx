import { useState } from 'react'
import { Button } from '@/ui/button'
import { Steps, StepsDown } from '@/ui/progress'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for three to five steps in a fixed order. It shows where someone is. For a full form in steps, see Step by step under Forms.',
  examples: [{ show: 'Across', title: 'Across', wide: true }, { show: 'Down', title: 'Down', note: 'The step you are on can hold a form or buttons.' }],
  options: [['label', 'Says what the steps are for.'], ['steps', 'Names. Going down, each can also have words and content.'], ['at', 'The step someone is on, counted from 0.']],
}

export function Across() {
  const steps = ['Tiles', 'Address', 'Delivery', 'Payment']
  const [at, setAt] = useState(2)
  return (
    <div className="grid w-full max-w-2xl gap-6">
      <Steps label="New order" steps={steps} at={at} />
      <div className="flex justify-center gap-2">
        <Button look="secondary" disabled={!at} onClick={() => setAt(at - 1)}>Back</Button>
        <Button disabled={at === steps.length} onClick={() => setAt(at + 1)}>{at < steps.length - 1 ? 'Next' : 'Finish'}</Button>
      </div>
    </div>
  )
}

export function Down() {
  const [at, setAt] = useState(1)
  const next = (name: string) => <Button size="small" onClick={() => setAt(at + 1)}>{name}</Button>
  return (
    <div className="w-full max-w-sm">
      <StepsDown label="Set up your shop" at={at} steps={[
        { name: 'Add your first tile', words: 'Alfama arc is on sale.' },
        { name: 'Say where you deliver', words: 'Pick countries and set a price for each.', children: next('Set up delivery') },
        { name: 'Connect a bank account', words: 'So you can get paid.', children: next('Connect') },
      ]} />
    </div>
  )
}
