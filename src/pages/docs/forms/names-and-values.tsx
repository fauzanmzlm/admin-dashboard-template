import { useState } from 'react'
import { CodeBlock } from '@/ui/code-block'
import { newPair, PairsField, toRecord } from '@/ui/pairs-field'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when you can’t know the names beforehand, such as the facts about a product or the settings of an app. When you do know them, give each its own field.',
  examples: [
    { show: 'Facts', title: 'Facts about a tile', note: 'Drag them into the order that customers should see. A name that is used twice says so.', wide: true },
    { show: 'Settings', title: 'Settings for an app', note: 'Copy a few lines such as COLOUR=blue and paste them into the first box. Each line gets its own row.', wide: true },
  ],
  keys: [[['Tab'], 'Moves through the fields and buttons'], [['Space'], 'On the dots, picks a row up or drops it'], [['↑', '↓'], 'Moves the row that is picked up']],
  options: [
    ['pairs, onChange', 'The rows. Each has an id, a name and a value.'],
    ['one', 'What a pair is called, such as “setting”.', 'pair'],
    ['heads', 'The two headings.', 'Name and Value'],
    ['move', 'Lets people put them in order.', 'on'],
    ['toRecord', 'Turns the pairs into an object to store.'],
    ['readPairs', 'Reads lines with =, : or a tab between name and value.'],
  ],
}

export function Facts() {
  const [facts, setFacts] = useState(() => [newPair('Thickness', '8 mm'), newPair('Weight', '17 kg per m²'), newPair('Fired at', '980 °C')])
  return <div className="mx-auto max-w-xl"><PairsField label="Facts" one="fact" pairs={facts} onChange={setFacts} /></div>
}

export function Settings() {
  const [settings, setSettings] = useState(() => [newPair('SHOP_NAME', 'Metadata')])
  return (
    <div className="mx-auto grid max-w-xl gap-6">
      <PairsField label="Settings" one="setting" move={false} pairs={settings} onChange={setSettings} placeholders={['SHOP_NAME', '']} />
      <CodeBlock name="What you store" code={JSON.stringify(toRecord(settings), null, 2)} />
    </div>
  )
}
