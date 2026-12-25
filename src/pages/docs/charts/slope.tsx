import { shares } from '@/demo/charts'
import { Slope } from '@/ui/charts/slope'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it to compare two moments, when it matters who went up and who went down. For more than two moments, use a line.',
  examples: [
    { show: 'Patterns', title: 'One in colour', note: 'Colour the one your title is about. Point at any line to see another.', wide: true },
    { show: 'Kilns', title: 'All the same', wide: true },
  ],
  options: [['lines', 'A name, from and to for each. Add strong to colour one.'], ['heads', 'What the two sides are, such as two years.'], ['format', 'Writes the value for people.', '1,200']],
}

export function Patterns() {
  return <Slope label="Each pattern's share of tiles shipped" heads={['2025', '2026']} lines={shares} format={(n) => `${n}%`} />
}

export function Kilns() {
  return <Slope label="Gas for each firing, before and after new doors" heads={['Before', 'After']} height={240} lines={[{ name: 'Kiln 1', from: 412, to: 341 }, { name: 'Kiln 2', from: 398, to: 352 }, { name: 'Kiln 3', from: 455, to: 460 }, { name: 'Kiln 4', from: 371, to: 298 }]} />
}
