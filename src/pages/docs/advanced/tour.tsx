import { useState } from 'react'
import { Button } from '@/ui/button'
import { TextField } from '@/ui/field'
import { Progress } from '@/ui/progress'
import { Tour } from '@/ui/tour'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it once, after a big change, with three stops at most. People came to do something, so always let them skip. If a screen needs a tour to make sense, change the screen first.',
  examples: [{ show: 'NewScreen', title: 'Three stops', note: 'Escape ends it at any time.', wide: true }],
  options: [
    ['stops', 'Each finds something on the page, and gives it a title and a sentence.'],
    ['at', 'Which stop is showing, counted from 0.', 'the tour is closed'],
    ['onChange', 'Gets the next stop, or nothing at the end. Remember there that the person has seen it.'],
  ],
}

export function NewScreen() {
  const [at, setAt] = useState<number>()
  return (
    <div className="w-full">
      <div className="grid items-end gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <div id="tour-search"><TextField label="Find an order" placeholder="Name or number" /></div>
        <div id="tour-kiln" className="pb-2"><Progress label="Kiln 4" value={62} detail="Ready at 21:30" /></div>
        <Button id="tour-new" look="secondary">New order</Button>
      </div>
      <div className="mt-8 flex justify-center"><Button onClick={() => setAt(0)}>Show me around</Button></div>
      <Tour at={at} onChange={setAt} stops={[
        { find: '#tour-search', title: 'Find anything', words: 'Search by name, order number or tile. You can leave out accents.' },
        { find: '#tour-kiln', title: 'See what is firing', words: 'The bar moves with the real kiln, so you know when to unload.' },
        { find: '#tour-new', title: 'Take an order', words: 'It takes four short steps, and saves as you go.' },
      ]} />
    </div>
  )
}
